import { NextRequest, NextResponse } from '../../../nextCompat';
import { lookupAllIps } from '../../../../lib/utils/dohLookup';
import { findMimeByExtension, findMimeByType } from '../../../../lib/utils/mimeDb';
import { detectMimeFromBytes, extractExtension, DetectionMatch } from '../../../../lib/utils/mimeDetector';

interface WorkerAssetsEnv {
  ASSETS?: { fetch: (input: Request | string) => Promise<Response> };
}

interface RedirectHop {
  url: string;
  status: number;
  location: string;
}

interface SecurityCheckItem {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

// Memory-based rate limiter (30 requests/minute per IP with bounded cleanup)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const LIMIT = 30;
const WINDOW_MS = 60 * 1000;
const MAX_REDIRECTS = 5;
const MAX_SNIFF_BYTES = 4096;

function rateLimit(ip: string): boolean {
  const now = Date.now();
  if (rateLimitMap.size > 500) {
    for (const [k, v] of rateLimitMap.entries()) {
      if (now > v.resetTime) rateLimitMap.delete(k);
    }
  }

  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + WINDOW_MS });
    return true;
  }

  if (record.count >= LIMIT) {
    return false;
  }

  record.count += 1;
  return true;
}

function isIpPrivateOrLoopback(ip: string): boolean {
  let cleanIp = ip.trim().replace(/^\[|\]$/g, '');

  if (cleanIp.toLowerCase().startsWith('::ffff:')) {
    cleanIp = cleanIp.slice(7);
  }

  // IPv4 validation
  if (/^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$/.test(cleanIp)) {
    const parts = cleanIp.split('.').map(Number);
    if (parts.some((n) => isNaN(n) || n < 0 || n > 255) || parts.length !== 4) return true;

    const [p0, p1, p2, p3] = parts;
    if (p0 === 127) return true; // Loopback 127.0.0.0/8
    if (p0 === 10) return true; // RFC 1918 10.0.0.0/8
    if (p0 === 172 && p1 >= 16 && p1 <= 31) return true; // RFC 1918 172.16.0.0/12
    if (p0 === 192 && p1 === 168) return true; // RFC 1918 192.168.0.0/16
    if (p0 === 169 && p1 === 254) return true; // Link-local / Cloud metadata 169.254.0.0/16
    if (p0 === 100 && p1 >= 64 && p1 <= 127) return true; // CGNAT RFC 6598 100.64.0.0/10
    if (p0 === 0) return true; // Unspecified 0.0.0.0/8
    if (p0 >= 224) return true; // Multicast & Reserved 224.0.0.0/4+
    if (p0 === 192 && p1 === 0 && p2 === 2) return true; // TEST-NET-1
    if (p0 === 198 && p1 === 51 && p2 === 100) return true; // TEST-NET-2
    if (p0 === 203 && p1 === 0 && p2 === 113) return true; // TEST-NET-3
    if (p0 === 198 && (p1 === 18 || p1 === 19)) return true; // Benchmarking RFC 2544
    if (p0 === 255 && p1 === 255 && p2 === 255 && p3 === 255) return true;
    return false;
  }

  // IPv6 validation
  if (cleanIp.includes(':')) {
    const normalized = cleanIp.toLowerCase();
    if (
      normalized === '::' ||
      normalized === '::1' ||
      normalized === '::0' ||
      normalized === '0:0:0:0:0:0:0:0' ||
      normalized === '0:0:0:0:0:0:0:1'
    ) {
      return true;
    }
    if (/^fe[89ab][0-9a-f]:/.test(normalized) || normalized.startsWith('fe80:')) return true; // Link-local fe80::/10
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true; // ULA fc00::/7
    if (normalized.startsWith('ff')) return true; // Multicast ff00::/8
    if (normalized.startsWith('2001:db8')) return true; // Documentation
    if (normalized.includes('::ffff:')) return true; // Hex-encoded IPv4-mapped IPv6
    return false;
  }

  return true;
}

const SAME_ZONE_HOSTS = new Set(['www.nexuscalculator.net', 'nexuscalculator.net']);

async function validateUrlHost(urlStr: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(urlStr);
  } catch {
    throw new Error('Malformed URL format.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Forbidden protocol: ${parsed.protocol}`);
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new Error(`Access blocked to private network hostname: ${hostname}`);
  }

  // Allow own site domain to be routed safely via ASSETS binding without external DoH check
  if (SAME_ZONE_HOSTS.has(hostname)) {
    return parsed;
  }

  let resolvedIps: string[] = [];
  try {
    resolvedIps = await lookupAllIps(hostname);
    if (resolvedIps.length === 0) throw new Error('No DNS records');
  } catch {
    throw new Error(`Failed to resolve DNS hostname: ${hostname}`);
  }

  for (const ipAddr of resolvedIps) {
    if (isIpPrivateOrLoopback(ipAddr)) {
      throw new Error(`Access blocked to private network destination: ${ipAddr}`);
    }
  }

  return parsed;
}

async function readUpToBytes(response: Response, maxBytes: number): Promise<Uint8Array> {
  if (!response.body) return new Uint8Array(0);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      const needed = maxBytes - total;
      if (value.byteLength > needed) {
        chunks.push(value.subarray(0, needed));
        total += needed;
        break;
      }
      chunks.push(value);
      total += value.byteLength;
    }
  } catch {
    // Gracefully return whatever bytes were read before stream abort
  } finally {
    try {
      await reader.cancel();
    } catch {
      // Ignore cancel errors
    }
  }

  if (chunks.length === 0) return new Uint8Array(0);
  if (chunks.length === 1) return chunks[0];
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return merged;
}

function parseTotalContentLength(response: Response): number | null {
  const contentRange = response.headers.get('content-range');
  if (contentRange) {
    const m = contentRange.match(/\/(\d+)$/);
    if (m) {
      const parsed = Number(m[1]);
      if (Number.isFinite(parsed) && parsed >= 0) return parsed;
    }
  }
  const cl = response.headers.get('content-length');
  if (cl && /^\d+$/.test(cl.trim())) {
    const parsed = Number(cl.trim());
    if (Number.isFinite(parsed) && parsed >= 0) return parsed;
  }
  return null;
}

const REQUEST_HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: '*/*',
};

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

export async function POST(req: NextRequest, env?: WorkerAssetsEnv) {
  const ip = req.headers.get('cf-connecting-ip') || req.ip || 'unknown';
  if (!rateLimit(ip)) {
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded (30 requests/min). Please try again shortly.' },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json().catch(() => ({}))) as { url?: unknown };
    const rawUrl = body.url;

    if (!rawUrl || typeof rawUrl !== 'string') {
      return NextResponse.json({ success: false, error: 'Valid URL is required.' }, { status: 400 });
    }

    let currentUrl = rawUrl.trim();
    if (!/^https?:\/\//i.test(currentUrl)) {
      currentUrl = 'https://' + currentUrl;
    }
    const requestedUrl = currentUrl;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    const redirectChain: RedirectHop[] = [];
    let response: Response | null = null;
    let methodUsed = 'GET (Range 0–4KB)';
    let sniffedBytes: Uint8Array = new Uint8Array(0);

    try {
      for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
        let parsed: URL;
        try {
          parsed = await validateUrlHost(currentUrl);
        } catch (err: unknown) {
          clearTimeout(timeoutId);
          const msg = err instanceof Error ? err.message : 'Host validation failed';
          return NextResponse.json({ success: false, error: msg }, { status: 403 });
        }

        // Same-zone Cloudflare Worker self-fetch protection (prevents CF Error 522!)
        if (SAME_ZONE_HOSTS.has(parsed.hostname.toLowerCase())) {
          if (parsed.hostname.toLowerCase() === 'nexuscalculator.net') {
            const canonical = new URL(parsed.toString());
            canonical.hostname = 'www.nexuscalculator.net';
            redirectChain.push({ url: currentUrl, status: 301, location: canonical.toString() });
            currentUrl = canonical.toString();
            continue;
          }
          if (env?.ASSETS) {
            methodUsed = 'CF Edge Assets';
            const assetReq = new Request(parsed.toString(), { method: 'GET' });
            const assetRes = await env.ASSETS.fetch(assetReq);
            if (REDIRECT_STATUSES.has(assetRes.status)) {
              const loc = assetRes.headers.get('location');
              try {
                await assetRes.body?.cancel();
              } catch {
                // ignore
              }
              if (loc && hop < MAX_REDIRECTS) {
                const nextUrl = new URL(loc, currentUrl).toString();
                redirectChain.push({ url: currentUrl, status: assetRes.status, location: nextUrl });
                currentUrl = nextUrl;
                continue;
              }
            }
            if (assetRes.status === 404 && parsed.pathname === '/') {
              const enTarget = new URL('/en', parsed.origin).toString();
              redirectChain.push({ url: currentUrl, status: 301, location: enTarget });
              currentUrl = enTarget;
              continue;
            }
            response = assetRes;
            sniffedBytes = await readUpToBytes(assetRes, MAX_SNIFF_BYTES);
            break;
          }
        }

        // Primary fetch: GET with Range: bytes=0-4095 + manual redirects so every hop is SSRF-validated
        let res = await fetch(currentUrl, {
          method: 'GET',
          headers: {
            ...REQUEST_HEADERS,
            Range: `bytes=0-${MAX_SNIFF_BYTES - 1}`,
          },
          redirect: 'manual',
          signal: controller.signal,
        });

        // Follow redirects hop-by-hop with SSRF validation on each destination
        if (REDIRECT_STATUSES.has(res.status)) {
          const loc = res.headers.get('location');
          try {
            await res.body?.cancel();
          } catch {
            // ignore
          }
          if (!loc) {
            response = res;
            break;
          }
          if (hop === MAX_REDIRECTS) {
            clearTimeout(timeoutId);
            return NextResponse.json(
              { success: false, error: `Too many redirects (exceeded ${MAX_REDIRECTS} hops).` },
              { status: 400 }
            );
          }
          const nextUrl = new URL(loc, currentUrl).toString();
          redirectChain.push({ url: currentUrl, status: res.status, location: nextUrl });
          currentUrl = nextUrl;
          continue;
        }

        // If origin rejects Range header (416 empty/invalid range, 400, 501), retry clean GET & cap stream at 4KB
        if (res.status === 416 || res.status === 501) {
          try {
            await res.body?.cancel();
          } catch {
            // ignore
          }
          methodUsed = 'GET (Stream 4KB)';
          res = await fetch(currentUrl, {
            method: 'GET',
            headers: REQUEST_HEADERS,
            redirect: 'manual',
            signal: controller.signal,
          });
        } else if (res.status === 405) {
          // Rare origin allowing only HEAD
          try {
            await res.body?.cancel();
          } catch {
            // ignore
          }
          methodUsed = 'HEAD';
          res = await fetch(currentUrl, {
            method: 'HEAD',
            headers: REQUEST_HEADERS,
            redirect: 'manual',
            signal: controller.signal,
          });
        } else if (res.status === 200) {
          methodUsed = 'GET (Stream 4KB)';
        }

        response = res;
        if (methodUsed !== 'HEAD') {
          sniffedBytes = await readUpToBytes(res, MAX_SNIFF_BYTES);
        }
        break;
      }
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      const isAbort = err instanceof Error && err.name === 'AbortError';
      const msg = isAbort
        ? 'Connection timed out after 7 seconds while waiting for the remote server.'
        : err instanceof Error
          ? err.message
          : 'Network error';
      return NextResponse.json({ success: false, error: `Connection failed: ${msg}` }, { status: 502 });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response) {
      return NextResponse.json({ success: false, error: 'No HTTP response received from remote host.' }, { status: 502 });
    }

    // Normalize 206 Partial Content status display (keeps actual HTTP status visible while marking OK)
    const status = response.status;
    const statusText = response.statusText || (status === 206 ? 'Partial Content' : status === 200 ? 'OK' : '');
    const isHttpError = status >= 400;

    // Extract headers cleanly
    const contentTypeHeader = response.headers.get('content-type') || '';
    const contentDispositionRaw = response.headers.get('content-disposition');
    const contentDisposition = contentDispositionRaw || 'Not set (defaults to inline)';
    const contentEncoding = response.headers.get('content-encoding') || 'none';
    const cacheControl = response.headers.get('cache-control') || 'none';
    const xContentTypeOptions = response.headers.get('x-content-type-options') || 'none';
    const contentLength = parseTotalContentLength(response);

    // Parse Content-Type media type & charset (stripping optional quotes)
    let mimeType = 'missing';
    let charset = 'not specified';
    if (contentTypeHeader) {
      const parts = contentTypeHeader.split(';');
      mimeType = parts[0].trim().toLowerCase() || 'missing';
      const charsetPart = parts.find((p) => p.trim().toLowerCase().startsWith('charset='));
      if (charsetPart) {
        const rawCharset = charsetPart.split('=').slice(1).join('=').trim();
        charset = rawCharset.replace(/^["']|["']$/g, '') || 'not specified';
      }
    }

    const headersObj = Object.fromEntries(response.headers.entries());

    // Build first 32 bytes Hex & ASCII preview for UI
    const previewLen = Math.min(sniffedBytes.length, 32);
    const sniffedHex: string[] = [];
    const sniffedAscii: string[] = [];
    for (let i = 0; i < previewLen; i++) {
      const b = sniffedBytes[i];
      sniffedHex.push(b.toString(16).toUpperCase().padStart(2, '0'));
      sniffedAscii.push(b >= 32 && b <= 126 ? String.fromCharCode(b) : '.');
    }

    // Detect actual remote binary signature using shared deep engine
    const finalParsed = new URL(currentUrl);
    const urlExtension = extractExtension(finalParsed.pathname);
    const expectedExtRecord = urlExtension ? findMimeByExtension(urlExtension) || null : null;
    const headerMimeLookup = mimeType !== 'missing' ? findMimeByType(mimeType) : undefined;
    const detectedByteMatch: DetectionMatch | null =
      !isHttpError && sniffedBytes.length > 0
        ? detectMimeFromBytes(sniffedBytes, { filename: finalParsed.pathname })
        : null;

    // 3-Way Integrity Verdict: URL Extension vs HTTP Content-Type vs Remote Magic Bytes
    let integrityVerdict: 'aligned' | 'alias' | 'mismatch' | 'spoofing' | 'http-error' | 'unverified' = 'unverified';
    let integritySummary = 'Remote bytes could not be matched to a fixed binary signature (normal for plain text, CSS, or JS).';

    if (isHttpError) {
      integrityVerdict = 'http-error';
      integritySummary = `Remote server returned HTTP ${status} ${statusText}. The Content-Type (${mimeType}) describes the error response rather than the requested resource.`;
    } else if (mimeType === 'missing') {
      integrityVerdict = 'mismatch';
      integritySummary = detectedByteMatch
        ? `Missing Content-Type header! Actual remote bytes identify this resource as ${detectedByteMatch.mime} (${detectedByteMatch.extension}).`
        : 'Server omitted the Content-Type header completely, forcing browsers into unpredictable MIME sniffing.';
    } else if (detectedByteMatch) {
      const headerLower = mimeType.toLowerCase();
      const detectedLower = detectedByteMatch.mime.toLowerCase();
      const detectedRecord = findMimeByExtension(detectedByteMatch.extension);

      const exactHeaderByteMatch =
        headerLower === detectedLower ||
        (detectedLower === 'image/vnd.microsoft.icon' && headerLower === 'image/x-icon') ||
        (detectedLower === 'application/vnd.microsoft.portable-executable' && headerLower === 'application/x-msdownload');
      const aliasHeaderByteMatch =
        Boolean(detectedRecord?.alternatives?.some((a) => a.toLowerCase() === headerLower)) ||
        (headerMimeLookup?.isAlias && headerMimeLookup.record.mime.toLowerCase() === detectedLower);
      // ZIP-based remote doc where 4KB prefix only saw generic ZIP header
      const zipFamilyMatch =
        detectedByteMatch.extension === '.zip' &&
        Boolean(
          expectedExtRecord &&
            ['.docx', '.xlsx', '.pptx', '.epub', '.odt', '.ods', '.odp', '.jar', '.apk'].includes(expectedExtRecord.extension) &&
            expectedExtRecord.mime.toLowerCase() === headerLower
        );

      if (exactHeaderByteMatch || zipFamilyMatch) {
        if (expectedExtRecord && expectedExtRecord.mime.toLowerCase() !== headerLower && !expectedExtRecord.alternatives?.includes(headerLower)) {
          integrityVerdict = 'mismatch';
          integritySummary = `Header (${mimeType}) matches the actual file bytes (${detectedByteMatch.extension}), but disagrees with the URL extension '${urlExtension}' (expected ${expectedExtRecord.mime}).`;
        } else {
          integrityVerdict = 'aligned';
          integritySummary = `3-Way Verified: HTTP Content-Type (${mimeType}) matches the actual remote magic bytes (${detectedByteMatch.signatureLabel}).`;
        }
      } else if (aliasHeaderByteMatch) {
        integrityVerdict = 'alias';
        integritySummary = `Legacy Alias Detected: Actual bytes are ${detectedByteMatch.extension} (${detectedByteMatch.mime}), while the server sent legacy alias '${mimeType}'.`;
      } else {
        const isHighRiskSpoof =
          detectedRecord?.riskLevel === 'high' ||
          detectedByteMatch.extension === '.html' ||
          detectedByteMatch.extension === '.svg' ||
          detectedByteMatch.extension === '.exe';
        integrityVerdict = isHighRiskSpoof ? 'spoofing' : 'mismatch';
        integritySummary = `Header vs. Bytes Mismatch: Server claims '${mimeType}', but remote magic bytes identify ${detectedByteMatch.extension} (${detectedByteMatch.mime}) via ${detectedByteMatch.signatureLabel}.`;
      }
    } else if (headerMimeLookup?.isAlias) {
      integrityVerdict = 'alias';
      integritySummary = `Server sent legacy/non-standard MIME alias '${mimeType}'. Recommended canonical RFC type is '${headerMimeLookup.record.mime}'.`;
    } else if (expectedExtRecord) {
      if (
        expectedExtRecord.mime.toLowerCase() === mimeType ||
        expectedExtRecord.alternatives?.some((a) => a.toLowerCase() === mimeType)
      ) {
        integrityVerdict = expectedExtRecord.mime.toLowerCase() === mimeType ? 'aligned' : 'alias';
        integritySummary =
          integrityVerdict === 'aligned'
            ? `HTTP Content-Type (${mimeType}) aligns with the URL extension '${urlExtension}'.`
            : `Server sent legacy alias '${mimeType}' for '${urlExtension}'; canonical type is '${expectedExtRecord.mime}'.`;
      } else {
        integrityVerdict = 'mismatch';
        integritySummary = `URL extension '${urlExtension}' normally maps to '${expectedExtRecord.mime}', but server responded with '${mimeType}'.`;
      }
    } else {
      integrityVerdict = 'aligned';
      integritySummary = `Server returned Content-Type '${mimeType}' with HTTP ${status}.`;
    }

    // Build accurate, low-noise Security Checklist + Warnings
    const securityChecks: SecurityCheckItem[] = [];
    const securityWarnings: string[] = [];

    if (isHttpError) {
      securityChecks.push({
        id: 'http-status',
        label: `HTTP Status (${status})`,
        status: 'fail',
        detail: `Server returned error status HTTP ${status} ${statusText}. Verify URL accessibility before auditing asset headers.`,
      });
      securityWarnings.push(`Target URL returned HTTP ${status} ${statusText} — header audit reflects the error page, not the intended file.`);
    } else {
      securityChecks.push({
        id: 'http-status',
        label: `HTTP Status (${status})`,
        status: 'pass',
        detail: `Resource reachable${redirectChain.length > 0 ? ` after ${redirectChain.length} redirect hop(s)` : ''}.`,
      });
    }

    // 1. Content-Type presence & canonical check
    if (mimeType === 'missing') {
      securityChecks.push({
        id: 'content-type',
        label: 'Content-Type Header',
        status: 'fail',
        detail: 'Missing Content-Type header. Browsers will fall back to heuristic MIME sniffing.',
      });
      securityWarnings.push('Missing Content-Type header. Always declare an explicit IANA media type.');
    } else if (headerMimeLookup?.isAlias) {
      securityChecks.push({
        id: 'content-type',
        label: 'Canonical IANA Type',
        status: 'warn',
        detail: `'${mimeType}' is a legacy/non-standard alias. Prefer '${headerMimeLookup.record.mime}'.`,
      });
      securityWarnings.push(`Legacy MIME alias '${mimeType}' used instead of canonical '${headerMimeLookup.record.mime}'.`);
    } else {
      securityChecks.push({
        id: 'content-type',
        label: 'Content-Type Header',
        status: 'pass',
        detail: `Declared cleanly as ${mimeType}${charset !== 'not specified' ? ` (charset=${charset})` : ''}.`,
      });
    }

    // 2. X-Content-Type-Options: nosniff
    if (xContentTypeOptions.toLowerCase().includes('nosniff')) {
      securityChecks.push({
        id: 'nosniff',
        label: 'X-Content-Type-Options: nosniff',
        status: 'pass',
        detail: 'MIME sniffing protection is enabled.',
      });
    } else {
      securityChecks.push({
        id: 'nosniff',
        label: 'X-Content-Type-Options: nosniff',
        status: 'warn',
        detail: 'Header missing. Adding "X-Content-Type-Options: nosniff" prevents browser MIME-sniffing XSS attacks.',
      });
      securityWarnings.push('Missing X-Content-Type-Options: nosniff header. Browsers may sniff response bytes and misinterpret the file type.');
    }

    // 3. Remote Magic Bytes vs Header Integrity
    if (detectedByteMatch) {
      if (integrityVerdict === 'spoofing' || integrityVerdict === 'mismatch') {
        securityChecks.push({
          id: 'byte-integrity',
          label: 'Magic Bytes vs. Content-Type',
          status: integrityVerdict === 'spoofing' ? 'fail' : 'warn',
          detail: integritySummary,
        });
        securityWarnings.push(integritySummary);
      } else {
        securityChecks.push({
          id: 'byte-integrity',
          label: 'Magic Bytes vs. Content-Type',
          status: 'pass',
          detail: `Remote bytes match ${detectedByteMatch.signatureLabel}.`,
        });
      }
      if (detectedByteMatch.warnings?.length) {
        for (const w of detectedByteMatch.warnings) {
          securityWarnings.push(w);
        }
      }
    }

    // 4. Context-aware Inline Execution Check (NO false alarm on ordinary HTML webpages!)
    const isAttachment = (contentDispositionRaw || '').toLowerCase().includes('attachment');
    const dangerousExecMimes = new Set([
      'application/x-msdownload',
      'application/vnd.microsoft.portable-executable',
      'application/x-msi',
      'application/x-sh',
      'application/x-bat',
      'application/x-httpd-php',
    ]);

    if (!isHttpError && !isAttachment) {
      if (dangerousExecMimes.has(mimeType)) {
        const msg = `Executable MIME type (${mimeType}) served without Content-Disposition: attachment.`;
        securityChecks.push({ id: 'inline-exec', label: 'Inline Execution Safety', status: 'fail', detail: msg });
        securityWarnings.push(msg);
      } else if (mimeType === 'image/svg+xml') {
        const msg = 'SVG served inline: safe for trusted brand icons, but untrusted user-uploaded SVGs can execute embedded <script> XSS.';
        securityChecks.push({ id: 'inline-exec', label: 'SVG Inline Advisory', status: 'warn', detail: msg });
      } else if (
        mimeType === 'text/html' &&
        expectedExtRecord &&
        !['.html', '.htm', '.xhtml', '.php'].includes(expectedExtRecord.extension)
      ) {
        const msg = `URL ends in '${urlExtension}' (expected ${expectedExtRecord.mime}) but server returned inline text/html — check for broken asset routing or XSS risk.`;
        securityChecks.push({ id: 'inline-exec', label: 'Inline Execution Safety', status: 'fail', detail: msg });
        securityWarnings.push(msg);
      } else {
        securityChecks.push({
          id: 'inline-exec',
          label: 'Inline Execution Safety',
          status: 'pass',
          detail: isAttachment ? 'Served as downloadable attachment.' : 'No dangerous executable inline delivery detected.',
        });
      }
    }

    return NextResponse.json({
      success: true,
      url: requestedUrl,
      finalUrl: currentUrl,
      redirectChain,
      status,
      statusText,
      isHttpError,
      methodUsed,
      mimeType,
      charset,
      contentTypeHeader,
      contentDisposition,
      contentDispositionRaw,
      contentEncoding,
      cacheControl,
      xContentTypeOptions,
      contentLength,
      urlExtension: urlExtension || null,
      sniffedByteCount: sniffedBytes.length,
      sniffedHex,
      sniffedAscii,
      detectedByteMatch,
      integrityVerdict,
      integritySummary,
      securityChecks,
      securityWarnings,
      rawHeaders: headersObj,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
