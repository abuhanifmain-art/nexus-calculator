import { MIME_DATABASE, MimeRecord, findMimeByExtension } from './mimeDb';

export interface DetectionMatch {
  extension: string;
  mime: string;
  confidence: 'high' | 'medium' | 'low';
  method: 'magic-bytes' | 'container-inspection' | 'text-heuristic' | 'empty';
  signatureLabel: string;
  matchedByteRange?: [number, number];
  containerFormat?: string;
  containerEntries?: string[];
  bom?: string;
  warnings?: string[];
}

export interface FileValidationOutput {
  status: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  extension: string;
  expectedRecord: MimeRecord | null;
  detectedMatch: DetectionMatch | null;
  detectedRecord: MimeRecord | null;
  mismatch: boolean;
  securityAlerts: string[];
  isEmpty: boolean;
}

function matchAt(buf: Uint8Array, offset: number, sig: number[]): boolean {
  if (offset < 0 || buf.length < offset + sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (buf[offset + i] !== sig[i]) return false;
  }
  return true;
}

function readAscii(buf: Uint8Array, start: number, len: number): string {
  const end = Math.min(buf.length, start + len);
  let out = '';
  for (let i = start; i < end; i++) {
    out += String.fromCharCode(buf[i]);
  }
  return out;
}

function findAsciiIndex(buf: Uint8Array, needle: string, fromIndex = 0, maxEnd = buf.length): number {
  const end = Math.min(buf.length, maxEnd) - needle.length;
  if (end < fromIndex) return -1;
  const first = needle.charCodeAt(0);
  outer: for (let i = fromIndex; i <= end; i++) {
    if (buf[i] !== first) continue;
    for (let j = 1; j < needle.length; j++) {
      if (buf[i + j] !== needle.charCodeAt(j)) continue outer;
    }
    return i;
  }
  return -1;
}

function findAsciiIndexCI(buf: Uint8Array, needleLower: string, maxEnd = buf.length): number {
  const end = Math.min(buf.length, maxEnd) - needleLower.length;
  if (end < 0) return -1;
  outer: for (let i = 0; i <= end; i++) {
    for (let j = 0; j < needleLower.length; j++) {
      let c = buf[i + j];
      if (c >= 65 && c <= 90) c += 32;
      if (c !== needleLower.charCodeAt(j)) continue outer;
    }
    return i;
  }
  return -1;
}

function findUtf16LeIndex(buf: Uint8Array, needle: string, maxEnd = buf.length): number {
  const byteLen = needle.length * 2;
  const end = Math.min(buf.length, maxEnd) - byteLen;
  if (end < 0) return -1;
  outer: for (let i = 0; i <= end; i++) {
    for (let j = 0; j < needle.length; j++) {
      if (buf[i + j * 2] !== needle.charCodeAt(j) || buf[i + j * 2 + 1] !== 0) {
        continue outer;
      }
    }
    return i;
  }
  return -1;
}

function decodeUtf8(buf: Uint8Array, start = 0, end = buf.length): string {
  const slice = buf.subarray(start, Math.min(buf.length, end));
  if (typeof TextDecoder !== 'undefined') {
    try {
      return new TextDecoder('utf-8', { fatal: false }).decode(slice);
    } catch {
      // fall through
    }
  }
  let out = '';
  for (let i = 0; i < slice.length; i++) {
    out += String.fromCharCode(slice[i]);
  }
  return out;
}

function inspectZipContainer(buf: Uint8Array, tailBuf?: Uint8Array): DetectionMatch {
  const entries: string[] = [];
  const seen = new Set<string>();
  let storedMimetype: string | null = null;

  const pushEntry = (raw: string) => {
    const clean = raw.replace(/\0+$/, '').trim();
    if (!clean || seen.has(clean) || entries.length >= 60) return;
    seen.add(clean);
    entries.push(clean);
  };

  // 1. Parse Local File Headers (PK\x03\x04) in leading slice
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let pos = 0;
  let steps = 0;
  while (pos + 30 <= buf.length && steps < 80) {
    steps++;
    if (!matchAt(buf, pos, [0x50, 0x4b, 0x03, 0x04])) {
      // Scan forward for next PK\x03\x04 (handles data descriptor gaps)
      const next = findAsciiIndex(buf, 'PK\x03\x04', pos + 1);
      if (next === -1) break;
      pos = next;
      continue;
    }

    const flags = dv.getUint16(pos + 6, true);
    const compression = dv.getUint16(pos + 8, true);
    const compSize = dv.getUint32(pos + 18, true);
    const nameLen = dv.getUint16(pos + 26, true);
    const extraLen = dv.getUint16(pos + 28, true);

    if (nameLen === 0 || nameLen > 512 || pos + 30 + nameLen > buf.length) {
      pos += 4;
      continue;
    }

    const name = decodeUtf8(buf, pos + 30, pos + 30 + nameLen);
    pushEntry(name);

    const dataStart = pos + 30 + nameLen + extraLen;
    if (name === 'mimetype' && compression === 0 && compSize > 0 && compSize < 128 && dataStart + compSize <= buf.length) {
      storedMimetype = readAscii(buf, dataStart, compSize).trim();
    }

    if ((flags & 0x08) !== 0 || compSize === 0xffffffff) {
      // Data descriptor used; scan forward for next local header
      const next = findAsciiIndex(buf, 'PK\x03\x04', dataStart);
      if (next === -1) break;
      pos = next;
    } else {
      const nextPos = dataStart + compSize;
      if (nextPos <= pos || nextPos + 30 > buf.length) {
        const next = findAsciiIndex(buf, 'PK\x03\x04', Math.min(buf.length, dataStart));
        if (next === -1) break;
        pos = next;
      } else {
        pos = nextPos;
      }
    }
  }

  // 2. Also parse Central Directory Headers (PK\x01\x02) from tail slice (or full buf if small)
  const cdSource = tailBuf && tailBuf.length >= 46 ? tailBuf : buf;
  const cdDv = new DataView(cdSource.buffer, cdSource.byteOffset, cdSource.byteLength);
  let cdPos = findAsciiIndex(cdSource, 'PK\x01\x02', 0);
  let cdSteps = 0;
  while (cdPos !== -1 && cdPos + 46 <= cdSource.length && cdSteps < 80) {
    cdSteps++;
    const nameLen = cdDv.getUint16(cdPos + 28, true);
    const extraLen = cdDv.getUint16(cdPos + 30, true);
    const commentLen = cdDv.getUint16(cdPos + 32, true);
    if (nameLen > 0 && nameLen <= 512 && cdPos + 46 + nameLen <= cdSource.length) {
      const name = decodeUtf8(cdSource, cdPos + 46, cdPos + 46 + nameLen);
      pushEntry(name);
    }
    const nextCd = cdPos + 46 + nameLen + extraLen + commentLen;
    if (nextCd > cdPos && nextCd + 46 <= cdSource.length && matchAt(cdSource, nextCd, [0x50, 0x4b, 0x01, 0x02])) {
      cdPos = nextCd;
    } else {
      cdPos = findAsciiIndex(cdSource, 'PK\x01\x02', cdPos + 4);
    }
  }

  const lowerEntries = entries.map((e) => e.toLowerCase());
  const hasEntry = (pred: (e: string) => boolean) => lowerEntries.some(pred);
  const sampleEntries = entries.slice(0, 8);

  // Classify specific ZIP-based formats
  if (storedMimetype === 'application/epub+zip' || hasEntry((e) => e === 'meta-inf/container.xml')) {
    return {
      extension: '.epub',
      mime: 'application/epub+zip',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP container with EPUB mimetype/container.xml',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / EPUB',
      containerEntries: sampleEntries,
    };
  }
  if (storedMimetype === 'application/vnd.oasis.opendocument.text') {
    return {
      extension: '.odt',
      mime: 'application/vnd.oasis.opendocument.text',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP container with OpenDocument Text mimetype',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / OpenDocument',
      containerEntries: sampleEntries,
    };
  }
  if (storedMimetype === 'application/vnd.oasis.opendocument.spreadsheet') {
    return {
      extension: '.ods',
      mime: 'application/vnd.oasis.opendocument.spreadsheet',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP container with OpenDocument Spreadsheet mimetype',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / OpenDocument',
      containerEntries: sampleEntries,
    };
  }
  if (storedMimetype === 'application/vnd.oasis.opendocument.presentation') {
    return {
      extension: '.odp',
      mime: 'application/vnd.oasis.opendocument.presentation',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP container with OpenDocument Presentation mimetype',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / OpenDocument',
      containerEntries: sampleEntries,
    };
  }
  if (hasEntry((e) => e === 'androidmanifest.xml' || e === 'classes.dex' || e === 'resources.arsc')) {
    return {
      extension: '.apk',
      mime: 'application/vnd.android.package-archive',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP container with AndroidManifest.xml / classes.dex',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / Android APK',
      containerEntries: sampleEntries,
      warnings: ['Installable Android APK package detected inside ZIP container.'],
    };
  }
  if (hasEntry((e) => e.startsWith('payload/') && e.includes('.app/'))) {
    return {
      extension: '.ipa',
      mime: 'application/octet-stream',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP container with iOS Payload/*.app bundle',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / Apple IPA',
      containerEntries: sampleEntries,
      warnings: ['iOS application package detected inside ZIP container.'],
    };
  }
  if (hasEntry((e) => e.startsWith('word/'))) {
    return {
      extension: '.docx',
      mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP/OOXML container containing word/ document XML',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / OOXML Word',
      containerEntries: sampleEntries,
    };
  }
  if (hasEntry((e) => e.startsWith('xl/'))) {
    return {
      extension: '.xlsx',
      mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP/OOXML container containing xl/ workbook XML',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / OOXML Excel',
      containerEntries: sampleEntries,
    };
  }
  if (hasEntry((e) => e.startsWith('ppt/'))) {
    return {
      extension: '.pptx',
      mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP/OOXML container containing ppt/ slides XML',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / OOXML PowerPoint',
      containerEntries: sampleEntries,
    };
  }
  if (hasEntry((e) => e.startsWith('web-inf/'))) {
    return {
      extension: '.war',
      mime: 'application/java-archive',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP container containing WEB-INF/ Java web app',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / Java WAR',
      containerEntries: sampleEntries,
      warnings: ['Executable Java Web Archive (WAR) detected.'],
    };
  }
  if (hasEntry((e) => e === 'meta-inf/manifest.mf')) {
    return {
      extension: '.jar',
      mime: 'application/java-archive',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP container containing META-INF/MANIFEST.MF',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / Java JAR',
      containerEntries: sampleEntries,
      warnings: ['Executable Java Archive (JAR) detected.'],
    };
  }
  if (hasEntry((e) => e.endsWith('.usdc') || e.endsWith('.usda'))) {
    return {
      extension: '.usdz',
      mime: 'model/vnd.usdz+zip',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'ZIP container holding USD 3D scene (.usdc/.usda)',
      matchedByteRange: [0, 4],
      containerFormat: 'ZIP / Apple USDZ',
      containerEntries: sampleEntries,
    };
  }

  return {
    extension: '.zip',
    mime: 'application/zip',
    confidence: 'high',
    method: 'container-inspection',
    signatureLabel: matchAt(buf, 0, [0x50, 0x4b, 0x05, 0x06])
      ? 'ZIP Empty Archive (PK\\x05\\x06)'
      : 'ZIP Archive Header (50 4B 03 04)',
    matchedByteRange: [0, 4],
    containerFormat: 'ZIP Archive',
    containerEntries: sampleEntries,
  };
}

function inspectOle2Container(buf: Uint8Array): DetectionMatch {
  const entries: string[] = [];
  let isMsiClsid = false;

  // MSI CLSID {000C1084-0000-0000-C000-000000000046}
  const msiClsid = [0x84, 0x10, 0x0c, 0x00, 0x00, 0x00, 0x00, 0x00, 0xc0, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x46];

  if (buf.length >= 512) {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    const sectorShift = dv.getUint16(30, true);
    const sectorSize = sectorShift === 12 ? 4096 : 512;
    const firstDirSector = dv.getUint32(48, true);
    const dirOffset = (firstDirSector + 1) * sectorSize;

    if (dirOffset >= 512 && dirOffset + 128 <= buf.length) {
      if (matchAt(buf, dirOffset + 80, msiClsid)) {
        isMsiClsid = true;
      }

      const maxEntries = Math.min(64, Math.floor((buf.length - dirOffset) / 128));
      for (let i = 0; i < maxEntries; i++) {
        const entryOff = dirOffset + i * 128;
        const objType = buf[entryOff + 66];
        if (objType === 0) continue;
        const nameBytes = dv.getUint16(entryOff + 64, true);
        if (nameBytes < 2 || nameBytes > 64) continue;
        let name = '';
        for (let b = 0; b < nameBytes - 2; b += 2) {
          const code = dv.getUint16(entryOff + b, true);
          if (code >= 32 && code <= 126) name += String.fromCharCode(code);
        }
        if (name && entries.length < 16) entries.push(name);
      }
    }
  }

  // Fallback UTF-16LE marker scan inside loaded buffer
  const hasWord = entries.includes('WordDocument') || findUtf16LeIndex(buf, 'WordDocument') !== -1;
  const hasExcel = entries.includes('Workbook') || entries.includes('Book') || findUtf16LeIndex(buf, 'Workbook') !== -1;
  const hasPpt = entries.includes('PowerPoint Document') || findUtf16LeIndex(buf, 'PowerPoint Document') !== -1;
  const hasMsi =
    isMsiClsid ||
    entries.some((e) => e.includes('_StringData') || e.includes('_StringPool') || e.includes('_Tables')) ||
    findUtf16LeIndex(buf, '_StringPool') !== -1;

  if (hasMsi) {
    return {
      extension: '.msi',
      mime: 'application/x-msi',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'OLE2 Compound File with Windows Installer (MSI) CLSID/streams',
      matchedByteRange: [0, 8],
      containerFormat: 'OLE2 / Windows Installer MSI',
      containerEntries: entries.slice(0, 8),
      warnings: ['Executable Windows Installer (MSI) database detected!'],
    };
  }
  if (hasWord) {
    return {
      extension: '.doc',
      mime: 'application/msword',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'OLE2 Compound File containing WordDocument stream',
      matchedByteRange: [0, 8],
      containerFormat: 'OLE2 / Microsoft Word',
      containerEntries: entries.slice(0, 8),
    };
  }
  if (hasExcel) {
    return {
      extension: '.xls',
      mime: 'application/vnd.ms-excel',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'OLE2 Compound File containing Workbook stream',
      matchedByteRange: [0, 8],
      containerFormat: 'OLE2 / Microsoft Excel',
      containerEntries: entries.slice(0, 8),
    };
  }
  if (hasPpt) {
    return {
      extension: '.ppt',
      mime: 'application/vnd.ms-powerpoint',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'OLE2 Compound File containing PowerPoint Document stream',
      matchedByteRange: [0, 8],
      containerFormat: 'OLE2 / Microsoft PowerPoint',
      containerEntries: entries.slice(0, 8),
    };
  }

  return {
    extension: '.doc',
    mime: 'application/msword',
    confidence: 'medium',
    method: 'container-inspection',
    signatureLabel: 'OLE2 Compound File Binary Header (D0 CF 11 E0 A1 B1 1A E1)',
    matchedByteRange: [0, 8],
    containerFormat: 'OLE2 Compound File (Legacy Office / MSI)',
    containerEntries: entries.slice(0, 8),
  };
}

function inspectIsoBmff(buf: Uint8Array): DetectionMatch {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const boxSize = Math.min(buf.length, dv.getUint32(0, false) || 32, 128);
  const majorBrand = buf.length >= 12 ? readAscii(buf, 8, 4) : '';
  const brands: string[] = [];
  if (majorBrand) brands.push(majorBrand);
  for (let i = 16; i + 4 <= boxSize; i += 4) {
    brands.push(readAscii(buf, i, 4));
  }

  const brandSet = new Set(brands);
  const brandSummary = `ftyp major="${majorBrand.trim()}"${brands.length > 1 ? ` [${brands.slice(1, 5).map((b) => b.trim()).join(', ')}]` : ''}`;

  if (majorBrand === 'avif' || majorBrand === 'avis' || (majorBrand === 'mif1' && brandSet.has('avif'))) {
    return {
      extension: '.avif',
      mime: 'image/avif',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: `ISO BMFF ${brandSummary}`,
      matchedByteRange: [4, 12],
      containerFormat: 'ISO Base Media (AVIF)',
    };
  }
  if (['heic', 'heix', 'hevc', 'hevx'].includes(majorBrand) || (majorBrand === 'mif1' && brandSet.has('heic'))) {
    return {
      extension: '.heic',
      mime: 'image/heic',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: `ISO BMFF ${brandSummary}`,
      matchedByteRange: [4, 12],
      containerFormat: 'ISO Base Media (HEIC)',
    };
  }
  if (['mif1', 'msf1', 'heif'].includes(majorBrand)) {
    return {
      extension: '.heif',
      mime: 'image/heif',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: `ISO BMFF ${brandSummary}`,
      matchedByteRange: [4, 12],
      containerFormat: 'ISO Base Media (HEIF)',
    };
  }
  if (majorBrand === 'qt  ') {
    return {
      extension: '.mov',
      mime: 'video/quicktime',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: `ISO BMFF ${brandSummary}`,
      matchedByteRange: [4, 12],
      containerFormat: 'QuickTime Movie (ftyp qt)',
    };
  }
  if (majorBrand === 'M4A ' || majorBrand === 'M4B ') {
    return {
      extension: '.m4a',
      mime: 'audio/mp4',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: `ISO BMFF ${brandSummary}`,
      matchedByteRange: [4, 12],
      containerFormat: 'ISO Base Media (M4A Audio)',
    };
  }
  if (majorBrand === 'M4V ') {
    return {
      extension: '.m4v',
      mime: 'video/x-m4v',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: `ISO BMFF ${brandSummary}`,
      matchedByteRange: [4, 12],
      containerFormat: 'ISO Base Media (M4V Video)',
    };
  }
  if (majorBrand.startsWith('3gp') || majorBrand.startsWith('3g2')) {
    return {
      extension: '.3gp',
      mime: 'video/3gpp',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: `ISO BMFF ${brandSummary}`,
      matchedByteRange: [4, 12],
      containerFormat: 'ISO Base Media (3GPP)',
    };
  }

  return {
    extension: '.mp4',
    mime: 'video/mp4',
    confidence: 'high',
    method: 'container-inspection',
    signatureLabel: `ISO BMFF ${brandSummary}`,
    matchedByteRange: [4, 12],
    containerFormat: 'ISO Base Media (MP4)',
  };
}

function checkImagePolyglotWarnings(buf: Uint8Array): string[] {
  const warnings: string[] = [];
  if (findAsciiIndexCI(buf, '<?php', 8192) !== -1) {
    warnings.push('Suspicious PHP tag (<?php) found embedded inside image bytes — possible polyglot payload!');
  }
  if (findAsciiIndexCI(buf, '<script', 8192) !== -1) {
    warnings.push('Suspicious <script tag found embedded inside image bytes — enforce X-Content-Type-Options: nosniff!');
  }
  return warnings;
}

export function detectMimeFromBytes(
  buf: Uint8Array,
  options?: { tailBuf?: Uint8Array; filename?: string }
): DetectionMatch | null {
  if (!buf || buf.length === 0) {
    return null;
  }

  // ==================== PRIORITY 1: UNAMBIGUOUS BINARY SIGNATURES ====================

  // PNG (8 bytes)
  if (matchAt(buf, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    const warnings = checkImagePolyglotWarnings(buf);
    return {
      extension: '.png',
      mime: 'image/png',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'PNG Signature (89 50 4E 47 0D 0A 1A 0A)',
      matchedByteRange: [0, 8],
      warnings: warnings.length ? warnings : undefined,
    };
  }

  // SQLite 3 (16 bytes)
  if (matchAt(buf, 0, [0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x20, 0x66, 0x6f, 0x72, 0x6d, 0x61, 0x74, 0x20, 0x33, 0x00])) {
    return {
      extension: '.sqlite',
      mime: 'application/vnd.sqlite3',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'SQLite 3 Database Header ("SQLite format 3\\0")',
      matchedByteRange: [0, 16],
    };
  }

  // GIF87a / GIF89a (6 bytes)
  if (
    matchAt(buf, 0, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61]) ||
    matchAt(buf, 0, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61])
  ) {
    const label = readAscii(buf, 0, 6);
    const warnings = checkImagePolyglotWarnings(buf);
    return {
      extension: '.gif',
      mime: 'image/gif',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: `GIF Image Header (${label})`,
      matchedByteRange: [0, 6],
      warnings: warnings.length ? warnings : undefined,
    };
  }

  // 7-Zip (6 bytes)
  if (matchAt(buf, 0, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) {
    return {
      extension: '.7z',
      mime: 'application/x-7z-compressed',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: '7-Zip Archive Header (37 7A BC AF 27 1C)',
      matchedByteRange: [0, 6],
    };
  }

  // XZ (6 bytes)
  if (matchAt(buf, 0, [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00])) {
    return {
      extension: '.xz',
      mime: 'application/x-xz',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'XZ Compressed Stream (FD 37 7A 58 5A 00)',
      matchedByteRange: [0, 6],
    };
  }

  // RAR5 / RAR4
  if (matchAt(buf, 0, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x01, 0x00])) {
    return {
      extension: '.rar',
      mime: 'application/vnd.rar',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'RAR5 Archive Header (52 61 72 21 1A 07 01 00)',
      matchedByteRange: [0, 8],
    };
  }
  if (matchAt(buf, 0, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x00])) {
    return {
      extension: '.rar',
      mime: 'application/vnd.rar',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'RAR4 Archive Header (52 61 72 21 1A 07 00)',
      matchedByteRange: [0, 7],
    };
  }

  // Debian .deb (Unix ar + debian-binary)
  if (matchAt(buf, 0, [0x21, 0x3c, 0x61, 0x72, 0x63, 0x68, 0x3e, 0x0a]) && findAsciiIndex(buf, 'debian-binary', 8, 64) !== -1) {
    return {
      extension: '.deb',
      mime: 'application/vnd.debian.binary-package',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'Debian Package (ar archive + debian-binary)',
      matchedByteRange: [0, 8],
      containerFormat: 'Unix ar / Debian DEB',
      warnings: ['Linux installer package (.deb) detected.'],
    };
  }

  // RPM
  if (matchAt(buf, 0, [0xed, 0xab, 0xee, 0xdb])) {
    return {
      extension: '.rpm',
      mime: 'application/x-rpm',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'RPM Package Header (ED AB EE DB)',
      matchedByteRange: [0, 4],
      warnings: ['Linux installer package (.rpm) detected.'],
    };
  }

  // WebAssembly (.wasm)
  if (matchAt(buf, 0, [0x00, 0x61, 0x73, 0x6d])) {
    return {
      extension: '.wasm',
      mime: 'application/wasm',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'WebAssembly Binary Module (\\0asm)',
      matchedByteRange: [0, 4],
    };
  }

  // PDF (%PDF-)
  if (matchAt(buf, 0, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return {
      extension: '.pdf',
      mime: 'application/pdf',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: `PDF Document Header (${readAscii(buf, 0, Math.min(8, buf.length)).trim()})`,
      matchedByteRange: [0, 5],
    };
  }

  // PostScript / EPS
  if (matchAt(buf, 0, [0xc5, 0xd0, 0xd3, 0xc6])) {
    return {
      extension: '.eps',
      mime: 'application/postscript',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Binary DOS EPS Header (C5 D0 D3 C6)',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x25, 0x21, 0x50, 0x53, 0x2d])) {
    const isEps = findAsciiIndex(buf, 'EPSF', 0, 64) !== -1;
    return {
      extension: isEps ? '.eps' : '.ps',
      mime: 'application/postscript',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: isEps ? 'Encapsulated PostScript (%!PS-Adobe-... EPSF)' : 'PostScript Header (%!PS-)',
      matchedByteRange: [0, 5],
    };
  }

  // JPEG XL (ISOBMFF container or raw codestream)
  if (matchAt(buf, 0, [0x00, 0x00, 0x00, 0x0c, 0x4a, 0x58, 0x4c, 0x20, 0x0d, 0x0a, 0x87, 0x0a])) {
    return {
      extension: '.jxl',
      mime: 'image/jxl',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'JPEG XL Container Signature',
      matchedByteRange: [0, 12],
    };
  }
  if (matchAt(buf, 0, [0xff, 0x0a]) && buf.length >= 4) {
    return {
      extension: '.jxl',
      mime: 'image/jxl',
      confidence: 'medium',
      method: 'magic-bytes',
      signatureLabel: 'JPEG XL Codestream Signature (FF 0A)',
      matchedByteRange: [0, 2],
    };
  }

  // JPEG 2000
  if (matchAt(buf, 0, [0x00, 0x00, 0x00, 0x0c, 0x6a, 0x50, 0x20, 0x20, 0x0d, 0x0a, 0x87, 0x0a])) {
    return {
      extension: '.jp2',
      mime: 'image/jp2',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'JPEG 2000 Signature Box',
      matchedByteRange: [0, 12],
    };
  }

  // JPEG (FF D8 FF)
  if (matchAt(buf, 0, [0xff, 0xd8, 0xff])) {
    const warnings = checkImagePolyglotWarnings(buf);
    return {
      extension: '.jpg',
      mime: 'image/jpeg',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'JPEG SOI + Marker (FF D8 FF)',
      matchedByteRange: [0, 3],
      warnings: warnings.length ? warnings : undefined,
    };
  }

  // Photoshop PSD (8BPS)
  if (matchAt(buf, 0, [0x38, 0x42, 0x50, 0x53])) {
    return {
      extension: '.psd',
      mime: 'image/vnd.adobe.photoshop',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Adobe Photoshop Header ("8BPS")',
      matchedByteRange: [0, 4],
    };
  }

  // Fonts: WOFF2, WOFF, OTF, TTF, EOT
  if (matchAt(buf, 0, [0x77, 0x4f, 0x46, 0x32])) {
    return {
      extension: '.woff2',
      mime: 'font/woff2',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'WOFF2 Font Header ("wOF2")',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x77, 0x4f, 0x46, 0x46])) {
    return {
      extension: '.woff',
      mime: 'font/woff',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'WOFF Font Header ("wOFF")',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x4f, 0x54, 0x54, 0x4f])) {
    return {
      extension: '.otf',
      mime: 'font/otf',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'OpenType Font Header ("OTTO")',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x00, 0x01, 0x00, 0x00, 0x00])) {
    return {
      extension: '.ttf',
      mime: 'font/ttf',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'TrueType Font Header (00 01 00 00 00)',
      matchedByteRange: [0, 5],
    };
  }

  // ICO / CUR
  if (matchAt(buf, 0, [0x00, 0x00, 0x01, 0x00]) && buf.length >= 6 && (buf[4] > 0 || buf[5] > 0)) {
    return {
      extension: '.ico',
      mime: 'image/vnd.microsoft.icon',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Windows Icon Header (00 00 01 00)',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x00, 0x00, 0x02, 0x00]) && buf.length >= 6 && (buf[4] > 0 || buf[5] > 0)) {
    return {
      extension: '.cur',
      mime: 'image/x-win-bitmap',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Windows Cursor Header (00 00 02 00)',
      matchedByteRange: [0, 4],
    };
  }

  // TIFF (Little-Endian II*\0 or Big-Endian MM\0*)
  if (matchAt(buf, 0, [0x49, 0x49, 0x2a, 0x00]) || matchAt(buf, 0, [0x4d, 0x4d, 0x00, 0x2a])) {
    const endian = buf[0] === 0x49 ? 'Little-Endian II*' : 'Big-Endian MM*';
    return {
      extension: '.tiff',
      mime: 'image/tiff',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: `TIFF Header (${endian})`,
      matchedByteRange: [0, 4],
    };
  }

  // BMP (BM + reserved bytes 6..9 === 00 00 00 00)
  if (matchAt(buf, 0, [0x42, 0x4d]) && buf.length >= 14 && matchAt(buf, 6, [0x00, 0x00, 0x00, 0x00])) {
    return {
      extension: '.bmp',
      mime: 'image/bmp',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Windows Bitmap Header ("BM" + zeroed reserved fields)',
      matchedByteRange: [0, 2],
    };
  }

  // FLAC, MIDI, GLB, Parquet, CAB, FLV, AMR, CRX
  if (matchAt(buf, 0, [0x66, 0x4c, 0x61, 0x43])) {
    return {
      extension: '.flac',
      mime: 'audio/flac',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'FLAC Audio Stream ("fLaC")',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x4d, 0x54, 0x68, 0x64])) {
    return {
      extension: '.mid',
      mime: 'audio/midi',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'MIDI Sequence Header ("MThd")',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x67, 0x6c, 0x54, 0x46])) {
    return {
      extension: '.glb',
      mime: 'model/gltf-binary',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Binary glTF 2.0 3D Model ("glTF")',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x50, 0x41, 0x52, 0x31])) {
    return {
      extension: '.parquet',
      mime: 'application/vnd.apache.parquet',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Apache Parquet Header ("PAR1")',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x4d, 0x53, 0x43, 0x46])) {
    return {
      extension: '.cab',
      mime: 'application/vnd.ms-cab-compressed',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Microsoft Cabinet Archive ("MSCF")',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x46, 0x4c, 0x56, 0x01])) {
    return {
      extension: '.flv',
      mime: 'video/x-flv',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Flash Video Header ("FLV\\x01")',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x23, 0x21, 0x41, 0x4d, 0x52, 0x0a])) {
    return {
      extension: '.amr',
      mime: 'audio/amr',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'AMR Speech Audio ("#!AMR\\n")',
      matchedByteRange: [0, 6],
    };
  }
  if (matchAt(buf, 0, [0x43, 0x72, 0x32, 0x34])) {
    return {
      extension: '.crx',
      mime: 'application/x-chrome-extension',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Chrome Extension Package ("Cr24")',
      matchedByteRange: [0, 4],
      warnings: ['Signed Chrome browser extension package detected.'],
    };
  }

  // Compression: GZIP, BZIP2, Zstd, LZ4
  if (matchAt(buf, 0, [0x1f, 0x8b])) {
    return {
      extension: '.gz',
      mime: 'application/gzip',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Gzip Compressed Stream (1F 8B)',
      matchedByteRange: [0, 2],
    };
  }
  if (matchAt(buf, 0, [0x42, 0x5a, 0x68]) && buf.length >= 4 && buf[3] >= 0x31 && buf[3] <= 0x39) {
    return {
      extension: '.bz2',
      mime: 'application/x-bzip2',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: `Bzip2 Compressed Stream ("BZh${String.fromCharCode(buf[3])}")`,
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x28, 0xb5, 0x2f, 0xfd])) {
    return {
      extension: '.zst',
      mime: 'application/zstd',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Zstandard Frame Magic (28 B5 2F FD)',
      matchedByteRange: [0, 4],
    };
  }
  if (matchAt(buf, 0, [0x04, 0x22, 0x4d, 0x18])) {
    return {
      extension: '.lz4',
      mime: 'application/x-lz4',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'LZ4 Frame Magic (04 22 4D 18)',
      matchedByteRange: [0, 4],
    };
  }

  // Executables: ELF, Mach-O / Java Class, Windows PE/MZ
  if (matchAt(buf, 0, [0x7f, 0x45, 0x4c, 0x46])) {
    let isShared = false;
    if (buf.length >= 18) {
      const littleEndian = buf[5] !== 2;
      const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
      const eType = dv.getUint16(16, littleEndian);
      if (eType === 3) isShared = true;
    }
    return {
      extension: isShared ? '.so' : '.elf',
      mime: isShared ? 'application/x-sharedlib' : 'application/x-elf',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: isShared ? 'ELF Shared Object / PIE Binary (\\x7fELF)' : 'ELF Native Executable (\\x7fELF)',
      matchedByteRange: [0, 4],
      warnings: ['Native Linux/Unix ELF executable binary detected!'],
    };
  }

  // CA FE BA BE: Java .class vs Mach-O Fat Universal Binary
  if (matchAt(buf, 0, [0xca, 0xfe, 0xba, 0xbe]) && buf.length >= 8) {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    const nfat = dv.getUint32(4, false);
    const major = dv.getUint16(6, false);
    if (nfat >= 1 && nfat <= 20) {
      return {
        extension: '.macho',
        mime: 'application/x-mach-binary',
        confidence: 'high',
        method: 'magic-bytes',
        signatureLabel: `Mach-O Universal Fat Binary (CA FE BA BE, ${nfat} arch)`,
        matchedByteRange: [0, 4],
        warnings: ['Native macOS/iOS Mach-O executable binary detected!'],
      };
    }
    if (major >= 45 && major <= 80) {
      return {
        extension: '.class',
        mime: 'application/java-vm',
        confidence: 'high',
        method: 'magic-bytes',
        signatureLabel: `Java Bytecode Class (CA FE BA BE, major v${major})`,
        matchedByteRange: [0, 4],
        warnings: ['Compiled Java bytecode executable detected.'],
      };
    }
  }

  // Mach-O 32/64-bit
  if (
    matchAt(buf, 0, [0xfe, 0xed, 0xfa, 0xce]) ||
    matchAt(buf, 0, [0xce, 0xfa, 0xed, 0xfe]) ||
    matchAt(buf, 0, [0xfe, 0xed, 0xfa, 0xcf]) ||
    matchAt(buf, 0, [0xcf, 0xfa, 0xed, 0xfe])
  ) {
    return {
      extension: '.macho',
      mime: 'application/x-mach-binary',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Mach-O Native Executable Binary',
      matchedByteRange: [0, 4],
      warnings: ['Native macOS/iOS Mach-O executable binary detected!'],
    };
  }

  // Windows PE / MZ Executable (4D 5A)
  if (matchAt(buf, 0, [0x4d, 0x5a])) {
    let confirmedPe = false;
    let isDll = false;
    let looksLikeDosHeader = false;

    if (buf.length >= 64) {
      const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
      const peOffset = dv.getUint32(60, true);
      if (peOffset >= 0x40 && peOffset + 24 <= buf.length && matchAt(buf, peOffset, [0x50, 0x45, 0x00, 0x00])) {
        confirmedPe = true;
        const characteristics = dv.getUint16(peOffset + 22, true);
        if ((characteristics & 0x2000) !== 0) isDll = true;
      } else if (peOffset >= 0x40 && peOffset <= 0x1000 && buf[2] <= 0x90 && buf[3] <= 0x02) {
        looksLikeDosHeader = true;
      }
    } else if (buf.length >= 2) {
      // Short snippet or synthetic MZ stub: ensure byte 2 isn't regular ASCII word continuation
      looksLikeDosHeader = buf.length === 2 || buf[2] < 0x20 || buf[2] >= 0x7f || buf[2] === 0x90;
    }

    if (confirmedPe || looksLikeDosHeader) {
      return {
        extension: isDll ? '.dll' : '.exe',
        mime: 'application/vnd.microsoft.portable-executable',
        confidence: confirmedPe ? 'high' : 'medium',
        method: 'magic-bytes',
        signatureLabel: confirmedPe
          ? isDll
            ? 'Windows PE Dynamic Link Library (MZ + PE\\0\\0 DLL)'
            : 'Windows PE Executable (MZ + PE\\0\\0)'
          : 'DOS / Windows MZ Executable Header (4D 5A)',
        matchedByteRange: [0, 2],
        warnings: ['Native Windows PE/MZ executable detected — block from standard media/doc upload pipelines!'],
      };
    }
  }

  // Windows ASF / WMV / WMA (16-byte GUID)
  if (matchAt(buf, 0, [0x30, 0x26, 0xb2, 0x75, 0x8e, 0x66, 0xcf, 0x11, 0xa6, 0xd9, 0x00, 0xaa, 0x00, 0x62, 0xce, 0x6c])) {
    const extHint = options?.filename?.toLowerCase().endsWith('.wma') ? '.wma' : '.wmv';
    return {
      extension: extHint,
      mime: extHint === '.wma' ? 'audio/x-ms-wma' : 'video/x-ms-wmv',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Microsoft ASF Container GUID (30 26 B2 75 8E 66 CF 11)',
      matchedByteRange: [0, 16],
    };
  }

  // RTF ({\rtf1) — checked BEFORE JSON '{'
  if (matchAt(buf, 0, [0x7b, 0x5c, 0x72, 0x74, 0x66, 0x31])) {
    return {
      extension: '.rtf',
      mime: 'application/rtf',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'Rich Text Format Header ("{\\rtf1")',
      matchedByteRange: [0, 6],
    };
  }

  // MP3 (ID3v2 or raw MPEG Audio Layer III frame sync) & AAC (ADTS)
  if (matchAt(buf, 0, [0x49, 0x44, 0x33]) && buf.length >= 6 && buf[3] < 0xff && buf[4] < 0xff) {
    return {
      extension: '.mp3',
      mime: 'audio/mpeg',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: `MP3 Audio with ID3v2.${buf[3]} Tag (49 44 33)`,
      matchedByteRange: [0, 3],
    };
  }
  if (
    matchAt(buf, 0, [0xff, 0xfb]) ||
    matchAt(buf, 0, [0xff, 0xf3]) ||
    matchAt(buf, 0, [0xff, 0xf2]) ||
    matchAt(buf, 0, [0xff, 0xfa])
  ) {
    return {
      extension: '.mp3',
      mime: 'audio/mpeg',
      confidence: 'medium',
      method: 'magic-bytes',
      signatureLabel: `Raw MPEG Layer III Frame Sync (FF ${buf[1].toString(16).toUpperCase()})`,
      matchedByteRange: [0, 2],
    };
  }
  if (matchAt(buf, 0, [0xff, 0xf1]) || matchAt(buf, 0, [0xff, 0xf9])) {
    return {
      extension: '.aac',
      mime: 'audio/aac',
      confidence: 'medium',
      method: 'magic-bytes',
      signatureLabel: `AAC ADTS Frame Sync (FF ${buf[1].toString(16).toUpperCase()})`,
      matchedByteRange: [0, 2],
    };
  }

  // MPEG-1/2 Program Stream
  if (matchAt(buf, 0, [0x00, 0x00, 0x01, 0xba]) || matchAt(buf, 0, [0x00, 0x00, 0x01, 0xb3])) {
    return {
      extension: '.mpeg',
      mime: 'video/mpeg',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'MPEG Program Stream Start Code (00 00 01 BA/B3)',
      matchedByteRange: [0, 4],
    };
  }

  // ==================== PRIORITY 2: CONTAINER PARSERS ====================

  // RIFF (WEBP, WAV, AVI)
  if (matchAt(buf, 0, [0x52, 0x49, 0x46, 0x46]) && buf.length >= 12) {
    const fourcc = readAscii(buf, 8, 4);
    if (fourcc === 'WEBP') {
      return {
        extension: '.webp',
        mime: 'image/webp',
        confidence: 'high',
        method: 'container-inspection',
        signatureLabel: 'RIFF Container + FourCC "WEBP" at offset 8',
        matchedByteRange: [0, 12],
        containerFormat: 'RIFF (WebP Image)',
      };
    }
    if (fourcc === 'WAVE') {
      return {
        extension: '.wav',
        mime: 'audio/wav',
        confidence: 'high',
        method: 'container-inspection',
        signatureLabel: 'RIFF Container + FourCC "WAVE" at offset 8',
        matchedByteRange: [0, 12],
        containerFormat: 'RIFF (WAV Audio)',
      };
    }
    if (fourcc === 'AVI ') {
      return {
        extension: '.avi',
        mime: 'video/x-msvideo',
        confidence: 'high',
        method: 'container-inspection',
        signatureLabel: 'RIFF Container + FourCC "AVI " at offset 8',
        matchedByteRange: [0, 12],
        containerFormat: 'RIFF (AVI Video)',
      };
    }
  }

  // IFF FORM (AIFF / AIFC)
  if (matchAt(buf, 0, [0x46, 0x4f, 0x52, 0x4d]) && buf.length >= 12) {
    const fourcc = readAscii(buf, 8, 4);
    if (fourcc === 'AIFF' || fourcc === 'AIFC') {
      return {
        extension: '.aiff',
        mime: 'audio/aiff',
        confidence: 'high',
        method: 'container-inspection',
        signatureLabel: `IFF FORM Container + "${fourcc}" at offset 8`,
        matchedByteRange: [0, 12],
        containerFormat: 'IFF (AIFF Audio)',
      };
    }
  }

  // ISO Base Media (ftyp box at offset 4: MP4, MOV, M4A, M4V, HEIC, HEIF, AVIF, 3GP)
  if (buf.length >= 12 && matchAt(buf, 4, [0x66, 0x74, 0x79, 0x70])) {
    return inspectIsoBmff(buf);
  }
  // Legacy QuickTime MOV without leading ftyp atom
  if (
    buf.length >= 8 &&
    (matchAt(buf, 4, [0x6d, 0x6f, 0x6f, 0x76]) ||
      matchAt(buf, 4, [0x77, 0x69, 0x64, 0x65]) ||
      matchAt(buf, 4, [0x6d, 0x64, 0x61, 0x74]))
  ) {
    return {
      extension: '.mov',
      mime: 'video/quicktime',
      confidence: 'medium',
      method: 'container-inspection',
      signatureLabel: `QuickTime Atom "${readAscii(buf, 4, 4)}" at offset 4`,
      matchedByteRange: [4, 8],
      containerFormat: 'QuickTime Movie',
    };
  }

  // EBML (WebM vs Matroska MKV)
  if (matchAt(buf, 0, [0x1a, 0x45, 0xdf, 0xa3])) {
    const isMatroska = findAsciiIndex(buf, 'matroska', 4, 96) !== -1;
    const isWebm = findAsciiIndex(buf, 'webm', 4, 96) !== -1;
    if (isMatroska && !isWebm) {
      return {
        extension: '.mkv',
        mime: 'video/x-matroska',
        confidence: 'high',
        method: 'container-inspection',
        signatureLabel: 'EBML Header (1A 45 DF A3) + DocType "matroska"',
        matchedByteRange: [0, 4],
        containerFormat: 'EBML / Matroska',
      };
    }
    return {
      extension: '.webm',
      mime: 'video/webm',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'EBML Header (1A 45 DF A3) + DocType "webm"',
      matchedByteRange: [0, 4],
      containerFormat: 'EBML / WebM',
    };
  }

  // Ogg Container (Opus vs Theora OGV vs Vorbis OGG)
  if (matchAt(buf, 0, [0x4f, 0x67, 0x67, 0x53])) {
    if (findAsciiIndex(buf, 'OpusHead', 24, 96) !== -1) {
      return {
        extension: '.opus',
        mime: 'audio/opus',
        confidence: 'high',
        method: 'container-inspection',
        signatureLabel: 'OggS Container + "OpusHead" Packet',
        matchedByteRange: [0, 4],
        containerFormat: 'Ogg / Opus',
      };
    }
    if (findAsciiIndex(buf, '\x80theora', 24, 96) !== -1) {
      return {
        extension: '.ogv',
        mime: 'video/ogg',
        confidence: 'high',
        method: 'container-inspection',
        signatureLabel: 'OggS Container + Theora Video Header',
        matchedByteRange: [0, 4],
        containerFormat: 'Ogg / Theora',
      };
    }
    return {
      extension: '.ogg',
      mime: 'audio/ogg',
      confidence: 'high',
      method: 'container-inspection',
      signatureLabel: 'Ogg Container Header ("OggS")',
      matchedByteRange: [0, 4],
      containerFormat: 'Ogg Media',
    };
  }

  // ZIP Container (DOCX, XLSX, PPTX, EPUB, ODT, ODS, ODP, APK, IPA, JAR, WAR, USDZ, ZIP)
  if (
    matchAt(buf, 0, [0x50, 0x4b, 0x03, 0x04]) ||
    matchAt(buf, 0, [0x50, 0x4b, 0x05, 0x06]) ||
    matchAt(buf, 0, [0x50, 0x4b, 0x07, 0x08])
  ) {
    return inspectZipContainer(buf, options?.tailBuf);
  }

  // OLE2 Compound File Binary Format (DOC, XLS, PPT, MSI)
  if (matchAt(buf, 0, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
    return inspectOle2Container(buf);
  }

  // ==================== PRIORITY 2B: OFFSET-BASED BINARY SIGNATURES ====================

  // EOT Font (LP at offset 34)
  if (buf.length >= 36 && matchAt(buf, 34, [0x4c, 0x50]) && (buf[8] === 0x00 || buf[8] === 0x01 || buf[8] === 0x02)) {
    return {
      extension: '.eot',
      mime: 'application/vnd.ms-fontobject',
      confidence: 'medium',
      method: 'magic-bytes',
      signatureLabel: 'Embedded OpenType Font ("LP" at offset 34)',
      matchedByteRange: [34, 36],
    };
  }

  // POSIX TAR ("ustar" at offset 257)
  if (buf.length >= 263 && matchAt(buf, 257, [0x75, 0x73, 0x74, 0x61, 0x72])) {
    return {
      extension: '.tar',
      mime: 'application/x-tar',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'POSIX TAR Archive ("ustar" at offset 257)',
      matchedByteRange: [257, 262],
    };
  }

  // ISO 9660 ("CD001" at offset 32769)
  if (buf.length >= 32774 && matchAt(buf, 32769, [0x43, 0x44, 0x30, 0x30, 0x31])) {
    return {
      extension: '.iso',
      mime: 'application/x-iso9660-image',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'ISO 9660 Volume Descriptor ("CD001" at offset 32769)',
      matchedByteRange: [32769, 32774],
      warnings: ['Mountable ISO disc image detected.'],
    };
  }

  // MPEG-2 Transport Stream (.ts): 0x47 sync byte repeating at 0, 188, and 376!
  if (buf.length >= 377 && buf[0] === 0x47 && buf[188] === 0x47 && buf[376] === 0x47) {
    return {
      extension: '.ts',
      mime: 'video/mp2t',
      confidence: 'high',
      method: 'magic-bytes',
      signatureLabel: 'MPEG-2 Transport Stream (0x47 sync at offsets 0, 188, 376)',
      matchedByteRange: [0, 1],
    };
  }

  // ==================== PRIORITY 3: TEXT, MARKUP & STRUCTURED HEURISTICS ====================

  let textStart = 0;
  let bom: string | undefined;
  if (matchAt(buf, 0, [0xef, 0xbb, 0xbf])) {
    textStart = 3;
    bom = 'UTF-8 BOM';
  } else if (matchAt(buf, 0, [0xff, 0xfe])) {
    textStart = 2;
    bom = 'UTF-16 LE BOM';
  } else if (matchAt(buf, 0, [0xfe, 0xff])) {
    textStart = 2;
    bom = 'UTF-16 BE BOM';
  }

  // Verify whether slice is text (unless UTF-16 BOM where NUL bytes are expected)
  if (!bom || bom === 'UTF-8 BOM') {
    const sampleLen = Math.min(buf.length, textStart + 2048);
    let controlCount = 0;
    for (let i = textStart; i < sampleLen; i++) {
      const b = buf[i];
      if (b === 0) {
        // NUL byte inside non-UTF16 data => binary payload, skip text heuristics
        return null;
      }
      if (b < 0x09 || (b > 0x0d && b < 0x20)) {
        controlCount++;
      }
    }
    if (sampleLen > textStart && controlCount / (sampleLen - textStart) > 0.08) {
      return null;
    }
  }

  const textSample = decodeUtf8(buf, textStart, Math.min(buf.length, textStart + 4096));
  const trimmed = textSample.trimStart();
  const trimmedLower = trimmed.toLowerCase();

  // Shebang scripts (#!)
  if (trimmed.startsWith('#!')) {
    const firstLine = trimmedLower.split(/\r?\n/, 1)[0];
    if (firstLine.includes('python')) {
      return {
        extension: '.py',
        mime: 'text/x-python',
        confidence: 'high',
        method: 'text-heuristic',
        signatureLabel: `Python Shebang (${trimmed.split(/\r?\n/, 1)[0].slice(0, 40)})`,
        matchedByteRange: [textStart, textStart + 2],
        bom,
      };
    }
    if (firstLine.includes('node')) {
      return {
        extension: '.js',
        mime: 'text/javascript',
        confidence: 'high',
        method: 'text-heuristic',
        signatureLabel: `Node.js Shebang (${trimmed.split(/\r?\n/, 1)[0].slice(0, 40)})`,
        matchedByteRange: [textStart, textStart + 2],
        bom,
      };
    }
    return {
      extension: '.sh',
      mime: 'application/x-sh',
      confidence: 'high',
      method: 'text-heuristic',
      signatureLabel: `Unix Shell Shebang (${trimmed.split(/\r?\n/, 1)[0].slice(0, 40)})`,
      matchedByteRange: [textStart, textStart + 2],
      bom,
      warnings: ['Executable shell script (#!) detected.'],
    };
  }

  // PEM Certificate / Key
  if (trimmed.startsWith('-----BEGIN ')) {
    const isPrivateKey = /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/.test(trimmed);
    return {
      extension: '.pem',
      mime: 'application/x-pem-file',
      confidence: 'high',
      method: 'text-heuristic',
      signatureLabel: 'PEM Armored Cryptographic Block ("-----BEGIN ...")',
      bom,
      warnings: isPrivateKey ? ['PRIVATE KEY material detected inside PEM file! Never expose publicly.'] : undefined,
    };
  }

  // WebVTT, HLS M3U8, iCalendar, vCard, PHP
  if (trimmed.startsWith('WEBVTT')) {
    return {
      extension: '.vtt',
      mime: 'text/vtt',
      confidence: 'high',
      method: 'text-heuristic',
      signatureLabel: 'WebVTT Caption Header ("WEBVTT")',
      bom,
    };
  }
  if (trimmed.startsWith('#EXTM3U')) {
    return {
      extension: '.m3u8',
      mime: 'application/vnd.apple.mpegurl',
      confidence: 'high',
      method: 'text-heuristic',
      signatureLabel: 'HLS Extended M3U Playlist ("#EXTM3U")',
      bom,
    };
  }
  if (trimmed.startsWith('BEGIN:VCALENDAR')) {
    return {
      extension: '.ics',
      mime: 'text/calendar',
      confidence: 'high',
      method: 'text-heuristic',
      signatureLabel: 'iCalendar Payload ("BEGIN:VCALENDAR")',
      bom,
    };
  }
  if (trimmed.startsWith('BEGIN:VCARD')) {
    return {
      extension: '.vcf',
      mime: 'text/vcard',
      confidence: 'high',
      method: 'text-heuristic',
      signatureLabel: 'vCard Contact Payload ("BEGIN:VCARD")',
      bom,
    };
  }
  if (trimmedLower.startsWith('<?php')) {
    return {
      extension: '.php',
      mime: 'application/x-httpd-php',
      confidence: 'high',
      method: 'text-heuristic',
      signatureLabel: 'PHP Server Script Tag ("<?php")',
      matchedByteRange: [textStart, textStart + 5],
      bom,
      warnings: ['Server-side PHP script detected — high RCE risk if uploaded to webroot!'],
    };
  }

  // SVG (direct <svg or XML/comment preamble followed by <svg)
  if (
    trimmedLower.startsWith('<svg') ||
    ((trimmedLower.startsWith('<?xml') || trimmedLower.startsWith('<!--') || trimmedLower.startsWith('<!doctype svg')) &&
      /<svg[\s>]/i.test(trimmed.slice(0, 2048)))
  ) {
    const svgWarnings: string[] = [];
    if (/<script[\s>]/i.test(textSample) || /\son[a-z]+\s*=/i.test(textSample) || /javascript:/i.test(textSample)) {
      svgWarnings.push('Active JavaScript / event handler detected inside SVG markup (Stored XSS risk if rendered inline)!');
    }
    return {
      extension: '.svg',
      mime: 'image/svg+xml',
      confidence: 'high',
      method: 'text-heuristic',
      signatureLabel: 'SVG Vector XML Markup (<svg>)',
      bom,
      warnings: svgWarnings.length ? svgWarnings : undefined,
    };
  }

  // HTML (case-insensitive <!doctype html, <html, <head, <body)
  if (
    /^<!doctype\s+html\b/i.test(trimmed) ||
    /^<html[\s>]/i.test(trimmed) ||
    /^<head[\s>]/i.test(trimmed) ||
    /^<body[\s>]/i.test(trimmed)
  ) {
    return {
      extension: '.html',
      mime: 'text/html',
      confidence: 'high',
      method: 'text-heuristic',
      signatureLabel: 'HTML Document Markup (<!DOCTYPE html> / <html>)',
      bom,
    };
  }

  // XML family (RSS, Atom, XHTML, DASH MPD, Generic XML)
  if (trimmedLower.startsWith('<?xml')) {
    if (/<rss[\s>]/i.test(trimmed.slice(0, 1024))) {
      return {
        extension: '.rss',
        mime: 'application/rss+xml',
        confidence: 'high',
        method: 'text-heuristic',
        signatureLabel: 'RSS Syndication XML Feed (<rss>)',
        bom,
      };
    }
    if (/<feed[\s>]/i.test(trimmed.slice(0, 1024)) && trimmedLower.includes('w3.org/2005/atom')) {
      return {
        extension: '.atom',
        mime: 'application/atom+xml',
        confidence: 'high',
        method: 'text-heuristic',
        signatureLabel: 'Atom Syndication XML Feed (<feed>)',
        bom,
      };
    }
    if (/<mpd[\s>]/i.test(trimmed.slice(0, 1024))) {
      return {
        extension: '.mpd',
        mime: 'application/dash+xml',
        confidence: 'high',
        method: 'text-heuristic',
        signatureLabel: 'MPEG-DASH Manifest (<MPD>)',
        bom,
      };
    }
    if (/<html[\s>]/i.test(trimmed.slice(0, 1024)) && trimmedLower.includes('xhtml')) {
      return {
        extension: '.xhtml',
        mime: 'application/xhtml+xml',
        confidence: 'high',
        method: 'text-heuristic',
        signatureLabel: 'XHTML Document (<?xml + xhtml)',
        bom,
      };
    }
    return {
      extension: '.xml',
      mime: 'application/xml',
      confidence: 'high',
      method: 'text-heuristic',
      signatureLabel: 'XML Declaration Header (<?xml)',
      matchedByteRange: [textStart, textStart + 5],
      bom,
    };
  }

  // JSON object / array heuristic (avoid false positives on CSS/JS code!)
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    let isValidJson = false;
    try {
      JSON.parse(textSample);
      isValidJson = true;
    } catch {
      // Truncated large JSON file: validate strict JSON opening syntax
      if (
        /^\{\s*("[^"\\]*(?:\\.[^"\\]*)*"\s*:|\})/.test(trimmed) ||
        /^\[\s*(\{|\[|"|-?\d|true\b|false\b|null\b|\])/.test(trimmed)
      ) {
        isValidJson = true;
      }
    }
    if (isValidJson) {
      return {
        extension: '.json',
        mime: 'application/json',
        confidence: 'medium',
        method: 'text-heuristic',
        signatureLabel: trimmed.startsWith('[') ? 'JSON Array Structure ([...])' : 'JSON Object Structure ({...})',
        bom,
      };
    }
  }

  return null;
}

/**
 * Compatible extension/MIME families so valid format aliases don't produce false spoofing alerts.
 */
const COMPATIBLE_EXTENSION_GROUPS: string[][] = [
  ['.jpg', '.jpeg'],
  ['.tif', '.tiff'],
  ['.html', '.htm', '.xhtml'],
  ['.json', '.jsonld', '.webmanifest', '.map', '.gltf', '.jsonl', '.ndjson'],
  ['.xml', '.rss', '.atom', '.mpd', '.xhtml', '.svg'],
  ['.mp4', '.m4v', '.m4a'],
  ['.heic', '.heif'],
  ['.pem', '.crt', '.cer'],
  ['.webm', '.weba'],
  ['.ogg', '.opus', '.ogv'],
  ['.wmv', '.wma'],
  ['.exe', '.dll'],
  ['.elf', '.so'],
  ['.ps', '.eps'],
  ['.js', '.mjs', '.cjs'],
  ['.yaml', '.yml'],
  ['.ico', '.cur'],
];

const ZIP_DERIVED_EXTENSIONS = new Set([
  '.zip', '.docx', '.xlsx', '.pptx', '.odt', '.ods', '.odp', '.epub', '.apk', '.ipa', '.jar', '.war', '.usdz',
]);

const OLE2_DERIVED_EXTENSIONS = new Set(['.doc', '.xls', '.ppt', '.msi']);

function areExtensionsCompatible(extA: string, extB: string): boolean {
  const a = extA.toLowerCase();
  const b = extB.toLowerCase();
  if (a === b) return true;
  return COMPATIBLE_EXTENSION_GROUPS.some((g) => g.includes(a) && g.includes(b));
}

export function extractExtension(filename: string): string {
  const base = filename.split(/[\\/]/).pop() || filename;
  const dot = base.lastIndexOf('.');
  if (dot <= 0 || dot === base.length - 1) return '';
  return base.slice(dot).toLowerCase();
}

export function validateFileHeader(
  filename: string,
  browserMime: string,
  buf: Uint8Array,
  totalSize: number,
  tailBuf?: Uint8Array
): FileValidationOutput {
  const fileExt = extractExtension(filename);
  const expectedRecord = fileExt ? findMimeByExtension(fileExt) || null : null;

  // Handle 0-byte empty files cleanly
  if (totalSize === 0 || buf.length === 0) {
    return {
      status: 'warning',
      title: 'Empty File (0 Bytes)',
      message: 'This file is 0 bytes long and contains no binary header or magic bytes to verify.',
      extension: fileExt,
      expectedRecord,
      detectedMatch: null,
      detectedRecord: null,
      mismatch: Boolean(expectedRecord?.magicBytes?.length),
      securityAlerts: [],
      isEmpty: true,
    };
  }

  const detectedMatch = detectMimeFromBytes(buf, { tailBuf, filename });
  const detectedRecord = detectedMatch ? findMimeByExtension(detectedMatch.extension) || null : null;
  const securityAlerts: string[] = [...(detectedMatch?.warnings || [])];

  // 1. No expected extension in DB (either extensionless or uncommon)
  if (!expectedRecord) {
    if (detectedMatch) {
      return {
        status: securityAlerts.length > 0 || detectedRecord?.riskLevel === 'high' ? 'error' : 'info',
        title: fileExt ? 'Format Identified from Binary Header' : 'Extensionless File Identified',
        message: fileExt
          ? `Extension '${fileExt}' is not in the core registry, but binary analysis identified this file as ${detectedMatch.extension} (${detectedMatch.mime}) via ${detectedMatch.signatureLabel}.`
          : `This file has no extension, but binary analysis identified it as ${detectedMatch.extension} (${detectedMatch.mime}) via ${detectedMatch.signatureLabel}.`,
        extension: fileExt,
        expectedRecord: null,
        detectedMatch,
        detectedRecord,
        mismatch: false,
        securityAlerts,
        isEmpty: false,
      };
    }

    return {
      status: 'info',
      title: 'No Known Binary Signature Found',
      message: fileExt
        ? `Neither extension '${fileExt}' nor the leading bytes matched a registered binary signature. The file may be plain text or a proprietary binary format.`
        : 'This file has no extension and did not match a registered binary magic-byte signature.',
      extension: fileExt,
      expectedRecord: null,
      detectedMatch: null,
      detectedRecord: null,
      mismatch: false,
      securityAlerts,
      isEmpty: false,
    };
  }

  // 2. Both expectedRecord and detectedMatch exist
  if (detectedMatch) {
    const exactMimeMatch =
      detectedMatch.mime.toLowerCase() === expectedRecord.mime.toLowerCase() ||
      Boolean(expectedRecord.alternatives?.some((a) => a.toLowerCase() === detectedMatch.mime.toLowerCase()));
    const familyMatch = areExtensionsCompatible(fileExt, detectedMatch.extension);

    // Special case: generic .zip detected when only a partial slice was inspected for a known ZIP-derived doc (e.g. .docx)
    const partialZipMatch =
      detectedMatch.extension === '.zip' &&
      ZIP_DERIVED_EXTENSIONS.has(fileExt) &&
      (!detectedMatch.containerEntries || detectedMatch.containerEntries.length === 0 || buf.length < totalSize);

    // Special case: generic OLE2 (.doc medium confidence) when stream wasn't in small buffer for .xls/.ppt
    const partialOleMatch =
      detectedMatch.containerFormat?.startsWith('OLE2') &&
      detectedMatch.confidence === 'medium' &&
      OLE2_DERIVED_EXTENSIONS.has(fileExt) &&
      fileExt !== '.msi';

    if (exactMimeMatch || familyMatch) {
      if (securityAlerts.length > 0) {
        return {
          status: 'warning',
          title: 'Format Verified — Active Content Warning',
          message: `Headers match ${expectedRecord.extension} (${expectedRecord.mime}) via ${detectedMatch.signatureLabel}, but active/suspicious payload markers were detected inside the file.`,
          extension: fileExt,
          expectedRecord,
          detectedMatch,
          detectedRecord,
          mismatch: false,
          securityAlerts,
          isEmpty: false,
        };
      }
      return {
        status: 'success',
        title: 'Validation Passed — Authentic File Header',
        message: `Verified: Binary header matches ${expectedRecord.extension} (${expectedRecord.mime}) via ${detectedMatch.signatureLabel}.`,
        extension: fileExt,
        expectedRecord,
        detectedMatch,
        detectedRecord,
        mismatch: false,
        securityAlerts,
        isEmpty: false,
      };
    }

    if (partialZipMatch || partialOleMatch) {
      return {
        status: 'success',
        title: 'Container Signature Verified',
        message: `Verified valid ${detectedMatch.containerFormat} container header compatible with ${expectedRecord.extension} (${expectedRecord.mime}).`,
        extension: fileExt,
        expectedRecord,
        detectedMatch: {
          ...detectedMatch,
          extension: expectedRecord.extension,
          mime: expectedRecord.mime,
        },
        detectedRecord: expectedRecord,
        mismatch: false,
        securityAlerts,
        isEmpty: false,
      };
    }

    // Genuine mismatch / extension spoofing!
    const isDangerous =
      detectedRecord?.riskLevel === 'high' ||
      detectedRecord?.category === 'binary' ||
      securityAlerts.length > 0 ||
      ['.exe', '.dll', '.msi', '.elf', '.so', '.macho', '.apk', '.jar', '.war', '.sh', '.php', '.svg', '.html'].includes(
        detectedMatch.extension
      );

    return {
      status: isDangerous ? 'error' : 'warning',
      title: isDangerous ? 'Extension Spoofing Security Alert' : 'Extension & Header Mismatch',
      message: `Mismatch detected: File is named '${fileExt}' (expected ${expectedRecord.mime}), but its actual bytes identify it as ${detectedMatch.extension} (${detectedMatch.mime}) via ${detectedMatch.signatureLabel}.`,
      extension: fileExt,
      expectedRecord,
      detectedMatch,
      detectedRecord,
      mismatch: true,
      securityAlerts,
      isEmpty: false,
    };
  }

  // 3. Expected record exists, but no binary signature matched
  const requiresBinaryMagic =
    Boolean(expectedRecord.magicBytes && expectedRecord.magicBytes.length > 0) &&
    expectedRecord.category !== 'text' &&
    !['.xml', '.json', '.svg', '.html', '.htm', '.php', '.vtt'].includes(expectedRecord.extension);

  if (requiresBinaryMagic) {
    // Special friendly case: .ts is officially MPEG-2 TS (video/mp2t) in IANA, but developers commonly drop TypeScript text files
    if (fileExt === '.ts') {
      const sampleLen = Math.min(buf.length, 1024);
      let hasNul = false;
      for (let i = 0; i < sampleLen; i++) {
        if (buf[i] === 0) {
          hasNul = true;
          break;
        }
      }
      if (!hasNul) {
        return {
          status: 'info',
          title: 'TypeScript Text Source Detected (.ts)',
          message:
            'No MPEG-2 Transport Stream sync bytes (0x47 every 188 bytes) were found, and the file is valid UTF-8 text. This appears to be a TypeScript source file (text/x-typescript) rather than a video/mp2t stream.',
          extension: fileExt,
          expectedRecord,
          detectedMatch: null,
          detectedRecord: expectedRecord,
          mismatch: false,
          securityAlerts,
          isEmpty: false,
        };
      }
    }

    // Check if the file is actually plain ASCII/UTF-8 text disguised with a binary extension
    return {
      status: 'warning',
      title: 'Missing Expected Binary Signature',
      message: `This file is named '${fileExt}', but does not contain the expected ${expectedRecord.extension} header (${expectedRecord.magicNote || expectedRecord.magicBytes?.join(' ')}). It may be corrupted, truncated, or renamed from plain text.`,
      extension: fileExt,
      expectedRecord,
      detectedMatch: null,
      detectedRecord: null,
      mismatch: true,
      securityAlerts,
      isEmpty: false,
    };
  }

  // Text/code extension without rigid magic bytes (e.g. .txt, .css, .js, .csv, .md, .yaml, .ts)
  // Still verify it isn't actually a raw NUL-filled binary disguised as .txt/.css!
  const sampleLen = Math.min(buf.length, 1024);
  let hasNul = false;
  const hasUtf16Bom = matchAt(buf, 0, [0xff, 0xfe]) || matchAt(buf, 0, [0xfe, 0xff]);
  if (!hasUtf16Bom) {
    for (let i = 0; i < sampleLen; i++) {
      if (buf[i] === 0) {
        hasNul = true;
        break;
      }
    }
  }

  if (hasNul && expectedRecord.category === 'text') {
    return {
      status: 'warning',
      title: 'Binary Data Inside Text Extension',
      message: `File has text extension '${fileExt}' (${expectedRecord.mime}), but contains NUL (0x00) binary bytes suggesting it is an unrecognized binary file rather than UTF-8 text.`,
      extension: fileExt,
      expectedRecord,
      detectedMatch: null,
      detectedRecord: null,
      mismatch: true,
      securityAlerts,
      isEmpty: false,
    };
  }

  return {
    status: 'success',
    title: 'Text Format Check Passed',
    message: `Valid UTF-8/text structure for '${fileExt}' (${expectedRecord.mime}). No spoofed binary headers or hidden executables detected.`,
    extension: fileExt,
    expectedRecord,
    detectedMatch: null,
    detectedRecord: expectedRecord,
    mismatch: false,
    securityAlerts,
    isEmpty: false,
  };
}

export function lookupRecordForMime(mime: string): MimeRecord | undefined {
  const clean = mime.split(';')[0].trim().toLowerCase();
  return (
    MIME_DATABASE.find((r) => r.mime.toLowerCase() === clean) ||
    MIME_DATABASE.find((r) => r.alternatives?.some((a) => a.toLowerCase() === clean))
  );
}
