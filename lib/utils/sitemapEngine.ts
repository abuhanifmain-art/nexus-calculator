export type SitemapMode = 'standard' | 'index';
export type XmlFormatMode = 'beautify' | 'minify';
export type SitemapExportTab = 'xml' | 'nextjs' | 'robots' | 'csv';
export type ChangeFreq = 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never' | 'none';
export type PriorityVal = '1.0' | '0.9' | '0.8' | '0.7' | '0.6' | '0.5' | '0.4' | '0.3' | '0.2' | '0.1' | '0.0' | 'none';
export type EntryType = 'standard' | 'image' | 'video' | 'news';

export interface ImageMeta {
  loc: string;
  title?: string;
  caption?: string;
}

export interface VideoMeta {
  thumbnail_loc: string;
  title: string;
  description: string;
  content_loc?: string;
  player_loc?: string;
  duration?: string;
  publication_date?: string;
}

export interface NewsMeta {
  publicationName: string;
  publicationLanguage: string;
  publicationDate: string;
  title: string;
}

export interface HreflangAlternate {
  hreflang: string; // e.g. 'en', 'es', 'de', 'x-default'
  href: string;
}

export interface SitemapUrlEntry {
  id: string;
  loc: string;
  lastmod: string;
  changefreq: ChangeFreq;
  priority: PriorityVal;
  type: EntryType;
  images?: ImageMeta[];
  video?: VideoMeta;
  news?: NewsMeta;
  alternates?: HreflangAlternate[];
}

export interface IndexEntry {
  id: string;
  loc: string;
  lastmod?: string;
}

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warn' | 'pass' | 'info';
  message: string;
  badge?: string;
}

export interface SitemapAuditReport {
  byteSize: number;
  urlCount: number;
  errorCount: number;
  warningCount: number;
  issues: ValidationIssue[];
  namespacesUsed: string[];
}

export interface SitemapInspectPayload {
  success: true;
  requestedUrl: string;
  finalUrl: string;
  httpStatus: number;
  contentType: string | null;
  methodUsed: string;
  responseTimeMs: number;
  bytesInspected: number;
  truncated: boolean;
  redirectChain: Array<{ url: string; status: number; location: string }>;
  detectedKind: 'urlset' | 'sitemapindex' | 'robots' | 'unknown';
  discoveredRobotsSitemaps: string[];
  rawUnescapedAmpCount: number;
  parsedHost: string;
  parsedMode: SitemapMode;
  parsedUrls: SitemapUrlEntry[];
  parsedIndexUrls: IndexEntry[];
  audit: SitemapAuditReport;
}

export const MAX_URLS_PER_SITEMAP = 50_000;
export const SAFE_PARTITION_CHUNK_SIZE = 45_000;
export const MAX_SITEMAP_BYTES = 52_428_800; // 50 MB uncompressed
export const MAX_URL_LENGTH = 2_048;

let uidCounter = 1;
export function nextSitemapId(prefix = 'url'): string {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}-${Math.random().toString(36).slice(2, 6)}`;
}

export function todayIsoDate(): string {
  return new Date().toISOString().split('T')[0];
}

// ─────────────────────────────────────────────────────────────────────────────
// STRICT XML 1.0 ESCAPING & URL NORMALIZATION
// ─────────────────────────────────────────────────────────────────────────────

export function escapeXml(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function unescapeXml(raw: string): string {
  return String(raw ?? '')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&')
    .trim();
}

export function normalizeHostUrl(host: string): string {
  const clean = host.trim().replace(/\/+$/, '');
  return clean || 'https://example.com';
}

export function buildAbsoluteSitemapUrl(pathOrUrl: string, hostUrl: string): string {
  const cleanHost = normalizeHostUrl(hostUrl);
  let cleanPath = (pathOrUrl || '').trim();
  if (!cleanPath) return `${cleanHost}/`;
  if (/^https?:\/\//i.test(cleanPath)) return cleanPath;
  if (!cleanPath.startsWith('/')) cleanPath = `/${cleanPath}`;
  return `${cleanHost}${cleanPath}`;
}

export function stripMatchingHost(rawUrl: string, hostUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '/';
  const cleanHost = normalizeHostUrl(hostUrl);
  if (trimmed.toLowerCase().startsWith(cleanHost.toLowerCase())) {
    const rest = trimmed.slice(cleanHost.length);
    if (!rest) return '/';
    if (rest.startsWith('/') || rest.startsWith('?') || rest.startsWith('#')) {
      return rest.startsWith('/') ? rest : `/${rest}`;
    }
  }
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

export function isValidW3cDatetime(raw: string): boolean {
  const s = raw.trim();
  if (!s) return true; // optional field
  // Accepts YYYY, YYYY-MM, YYYY-MM-DD, or full ISO-8601 datetime with Z or ±HH:MM offset
  return /^\d{4}(?:-\d{2}(?:-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?)?)?$/.test(s);
}

export function getUtf8ByteLength(str: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str).byteLength;
  }
  return str.length;
}

// ─────────────────────────────────────────────────────────────────────────────
// UNIFIED SITEMAP XML COMPILER (USED BY LIVE VIEW, .XML, .XML.GZ, & 45K ZIP!)
// ─────────────────────────────────────────────────────────────────────────────

export function detectActiveNamespaces(entries: SitemapUrlEntry[]): {
  hasImages: boolean;
  hasVideos: boolean;
  hasNews: boolean;
  hasXhtml: boolean;
  list: string[];
} {
  const hasImages = entries.some((u) => u.type === 'image' && Boolean(u.images?.length));
  const hasVideos = entries.some((u) => u.type === 'video' && Boolean(u.video));
  const hasNews = entries.some((u) => u.type === 'news' && Boolean(u.news));
  const hasXhtml = entries.some((u) => Boolean(u.alternates?.some((a) => a.hreflang.trim() && a.href.trim())));

  const list = ['sitemap/0.9'];
  if (hasImages) list.push('image/1.1');
  if (hasVideos) list.push('video/1.1');
  if (hasNews) list.push('news/0.9');
  if (hasXhtml) list.push('xhtml (hreflang)');
  return { hasImages, hasVideos, hasNews, hasXhtml, list };
}

export function generateUrlsetXml(
  entries: SitemapUrlEntry[],
  hostUrl: string,
  format: XmlFormatMode = 'beautify'
): string {
  const isBeautify = format === 'beautify';
  const ind = isBeautify ? '  ' : '';
  const nl = isBeautify ? '\n' : '';
  const nsSep = isBeautify ? '\n        ' : ' ';

  const { hasImages, hasVideos, hasNews, hasXhtml } = detectActiveNamespaces(entries);

  const nsAttrs = [`xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"`];
  if (hasImages) nsAttrs.push(`xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"`);
  if (hasVideos) nsAttrs.push(`xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"`);
  if (hasNews) nsAttrs.push(`xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"`);
  if (hasXhtml) nsAttrs.push(`xmlns:xhtml="http://www.w3.org/1999/xhtml"`);

  const parts: string[] = [];
  parts.push(`<?xml version="1.0" encoding="UTF-8"?>${nl}`);
  parts.push(`<urlset ${nsAttrs.join(nsSep)}>${nl}`);

  for (const entry of entries) {
    const fullLoc = buildAbsoluteSitemapUrl(entry.loc, hostUrl);
    parts.push(`${ind}<url>${nl}`);
    parts.push(`${ind}${ind}<loc>${escapeXml(fullLoc)}</loc>${nl}`);

    if (entry.lastmod?.trim()) {
      parts.push(`${ind}${ind}<lastmod>${escapeXml(entry.lastmod.trim())}</lastmod>${nl}`);
    }
    if (entry.changefreq && entry.changefreq !== 'none') {
      parts.push(`${ind}${ind}<changefreq>${escapeXml(entry.changefreq)}</changefreq>${nl}`);
    }
    if (entry.priority && entry.priority !== 'none') {
      parts.push(`${ind}${ind}<priority>${escapeXml(entry.priority)}</priority>${nl}`);
    }

    // International SEO: Hreflang xhtml:link alternates
    if (entry.alternates && entry.alternates.length > 0) {
      for (const alt of entry.alternates) {
        if (!alt.hreflang.trim() || !alt.href.trim()) continue;
        const altHref = buildAbsoluteSitemapUrl(alt.href, hostUrl);
        parts.push(
          `${ind}${ind}<xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang.trim())}" href="${escapeXml(altHref)}" />${nl}`
        );
      }
    }

    // Google Image 1.1 extension
    if (entry.type === 'image' && entry.images && entry.images.length > 0) {
      for (const img of entry.images) {
        if (!img.loc.trim()) continue;
        const fullImg = buildAbsoluteSitemapUrl(img.loc, hostUrl);
        parts.push(`${ind}${ind}<image:image>${nl}`);
        parts.push(`${ind}${ind}${ind}<image:loc>${escapeXml(fullImg)}</image:loc>${nl}`);
        if (img.title?.trim()) {
          parts.push(`${ind}${ind}${ind}<image:title>${escapeXml(img.title.trim())}</image:title>${nl}`);
        }
        if (img.caption?.trim()) {
          parts.push(`${ind}${ind}${ind}<image:caption>${escapeXml(img.caption.trim())}</image:caption>${nl}`);
        }
        parts.push(`${ind}${ind}</image:image>${nl}`);
      }
    }

    // Google Video 1.1 extension
    if (entry.type === 'video' && entry.video) {
      const v = entry.video;
      parts.push(`${ind}${ind}<video:video>${nl}`);
      if (v.thumbnail_loc?.trim()) {
        parts.push(
          `${ind}${ind}${ind}<video:thumbnail_loc>${escapeXml(buildAbsoluteSitemapUrl(v.thumbnail_loc, hostUrl))}</video:thumbnail_loc>${nl}`
        );
      }
      if (v.title?.trim()) {
        parts.push(`${ind}${ind}${ind}<video:title>${escapeXml(v.title.trim())}</video:title>${nl}`);
      }
      if (v.description?.trim()) {
        parts.push(`${ind}${ind}${ind}<video:description>${escapeXml(v.description.trim())}</video:description>${nl}`);
      }
      if (v.content_loc?.trim()) {
        parts.push(
          `${ind}${ind}${ind}<video:content_loc>${escapeXml(buildAbsoluteSitemapUrl(v.content_loc, hostUrl))}</video:content_loc>${nl}`
        );
      }
      if (v.player_loc?.trim()) {
        parts.push(
          `${ind}${ind}${ind}<video:player_loc>${escapeXml(buildAbsoluteSitemapUrl(v.player_loc, hostUrl))}</video:player_loc>${nl}`
        );
      }
      if (v.duration?.trim() && /^\d+$/.test(v.duration.trim())) {
        parts.push(`${ind}${ind}${ind}<video:duration>${v.duration.trim()}</video:duration>${nl}`);
      }
      if (v.publication_date?.trim()) {
        parts.push(
          `${ind}${ind}${ind}<video:publication_date>${escapeXml(v.publication_date.trim())}</video:publication_date>${nl}`
        );
      }
      parts.push(`${ind}${ind}</video:video>${nl}`);
    }

    // Google News 0.9 extension
    if (entry.type === 'news' && entry.news) {
      const n = entry.news;
      parts.push(`${ind}${ind}<news:news>${nl}`);
      parts.push(`${ind}${ind}${ind}<news:publication>${nl}`);
      parts.push(`${ind}${ind}${ind}${ind}<news:name>${escapeXml(n.publicationName.trim())}</news:name>${nl}`);
      parts.push(
        `${ind}${ind}${ind}${ind}<news:language>${escapeXml((n.publicationLanguage || 'en').trim())}</news:language>${nl}`
      );
      parts.push(`${ind}${ind}${ind}</news:publication>${nl}`);
      parts.push(
        `${ind}${ind}${ind}<news:publication_date>${escapeXml(n.publicationDate.trim())}</news:publication_date>${nl}`
      );
      parts.push(`${ind}${ind}${ind}<news:title>${escapeXml(n.title.trim())}</news:title>${nl}`);
      parts.push(`${ind}${ind}</news:news>${nl}`);
    }

    parts.push(`${ind}</url>${nl}`);
  }

  parts.push(`</urlset>`);
  return parts.join('');
}

export function generateSitemapIndexXml(
  indexEntries: IndexEntry[],
  hostUrl: string,
  format: XmlFormatMode = 'beautify'
): string {
  const isBeautify = format === 'beautify';
  const ind = isBeautify ? '  ' : '';
  const nl = isBeautify ? '\n' : '';

  const parts: string[] = [];
  parts.push(`<?xml version="1.0" encoding="UTF-8"?>${nl}`);
  parts.push(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${nl}`);

  for (const entry of indexEntries) {
    const fullLoc = buildAbsoluteSitemapUrl(entry.loc, hostUrl);
    parts.push(`${ind}<sitemap>${nl}`);
    parts.push(`${ind}${ind}<loc>${escapeXml(fullLoc)}</loc>${nl}`);
    if (entry.lastmod?.trim()) {
      parts.push(`${ind}${ind}<lastmod>${escapeXml(entry.lastmod.trim())}</lastmod>${nl}`);
    }
    parts.push(`${ind}</sitemap>${nl}`);
  }

  parts.push(`</sitemapindex>`);
  return parts.join('');
}

/**
 * Generates partitioned child sitemaps + root sitemap-index.xml preserving 100% of
 * Image, Video, News, and Hreflang extensions and honoring Beautify/Minify mode!
 */
export function buildPartitionedSitemapBundle(
  entries: SitemapUrlEntry[],
  hostUrl: string,
  format: XmlFormatMode = 'beautify',
  chunkSize = SAFE_PARTITION_CHUNK_SIZE
): Array<{ filename: string; content: string }> {
  if (entries.length <= chunkSize) {
    return [{ filename: 'sitemap.xml', content: generateUrlsetXml(entries, hostUrl, format) }];
  }

  const files: Array<{ filename: string; content: string }> = [];
  const childIndexEntries: IndexEntry[] = [];
  const today = todayIsoDate();

  for (let i = 0; i < entries.length; i += chunkSize) {
    const partNum = Math.floor(i / chunkSize) + 1;
    const filename = `sitemap-part-${partNum}.xml`;
    const chunk = entries.slice(i, i + chunkSize);
    files.push({
      filename,
      content: generateUrlsetXml(chunk, hostUrl, format),
    });
    childIndexEntries.push({
      id: `part-${partNum}`,
      loc: `/${filename}`,
      lastmod: today,
    });
  }

  files.unshift({
    filename: 'sitemap-index.xml',
    content: generateSitemapIndexXml(childIndexEntries, hostUrl, format),
  });

  return files;
}

// ─────────────────────────────────────────────────────────────────────────────
// ADDITIONAL EXPORTERS: NEXT.JS app/sitemap.ts, ROBOTS.TXT, & CSV
// ─────────────────────────────────────────────────────────────────────────────

export function generateNextJsSitemapTs(entries: SitemapUrlEntry[], hostUrl: string): string {
  const items = entries.map((u) => {
    const obj: Record<string, unknown> = {
      url: buildAbsoluteSitemapUrl(u.loc, hostUrl),
    };
    if (u.lastmod?.trim()) obj.lastModified = u.lastmod.trim();
    if (u.changefreq && u.changefreq !== 'none') obj.changeFrequency = u.changefreq;
    if (u.priority && u.priority !== 'none') obj.priority = Number(u.priority);
    if (u.alternates && u.alternates.length > 0) {
      const langs: Record<string, string> = {};
      for (const a of u.alternates) {
        if (a.hreflang.trim() && a.href.trim()) {
          langs[a.hreflang.trim()] = buildAbsoluteSitemapUrl(a.href, hostUrl);
        }
      }
      if (Object.keys(langs).length > 0) obj.alternates = { languages: langs };
    }
    if (u.type === 'image' && u.images?.length) {
      obj.images = u.images
        .filter((img) => img.loc.trim())
        .map((img) => buildAbsoluteSitemapUrl(img.loc, hostUrl));
    }
    return obj;
  });

  return [
    `import type { MetadataRoute } from 'next';`,
    ``,
    `// Place this file at app/sitemap.ts (Next.js App Router)`,
    `export default function sitemap(): MetadataRoute.Sitemap {`,
    `  return ${JSON.stringify(items, null, 2).replace(/\n/g, '\n  ')};`,
    `}`,
  ].join('\n');
}

export function generateRobotsIntegrationSnippet(hostUrl: string, mode: SitemapMode): string {
  const cleanHost = normalizeHostUrl(hostUrl);
  const sitemapPath = mode === 'index' ? `${cleanHost}/sitemap-index.xml` : `${cleanHost}/sitemap.xml`;
  return [
    `# Add this directive to your root /robots.txt file:`,
    `User-agent: *`,
    `Allow: /`,
    ``,
    `Sitemap: ${sitemapPath}`,
    ``,
    `# Verify HTTP 200 and XML Content-Type after deployment:`,
    `# curl -sI "${sitemapPath}" | grep -iE "HTTP/|content-type|content-encoding"`,
  ].join('\n');
}

export function generateSitemapCsv(entries: SitemapUrlEntry[], hostUrl: string): string {
  const esc = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = ['"URL","LastMod","ChangeFreq","Priority","Type","HreflangCount","MediaCount"'];
  for (const u of entries) {
    const mediaCount =
      u.type === 'image' ? u.images?.length ?? 0 : u.type === 'video' && u.video ? 1 : u.type === 'news' && u.news ? 1 : 0;
    lines.push(
      [
        esc(buildAbsoluteSitemapUrl(u.loc, hostUrl)),
        esc(u.lastmod || ''),
        esc(u.changefreq === 'none' ? '' : u.changefreq),
        esc(u.priority === 'none' ? '' : u.priority),
        esc(u.type),
        String(u.alternates?.length ?? 0),
        String(mediaCount),
      ].join(',')
    );
  }
  return lines.join('\n');
}

// ─────────────────────────────────────────────────────────────────────────────
// STRICT SITEMAPS 0.9 & GOOGLE EXTENSIONS VALIDATOR
// ─────────────────────────────────────────────────────────────────────────────

export function validateSitemap(params: {
  mode: SitemapMode;
  hostUrl: string;
  urls: SitemapUrlEntry[];
  indexUrls: IndexEntry[];
  xmlString: string;
  nowMs?: number;
}): SitemapAuditReport {
  const { mode, hostUrl, urls, indexUrls, xmlString, nowMs = Date.now() } = params;
  const byteSize = getUtf8ByteLength(xmlString);
  const issues: ValidationIssue[] = [];
  const nsInfo = mode === 'standard' ? detectActiveNamespaces(urls) : { list: ['sitemap/0.9'] };

  // 1) Host HTTPS check
  if (!/^https:\/\//i.test(hostUrl.trim())) {
    issues.push({
      id: 'host-https',
      severity: 'error',
      message: 'Target Domain URL is not HTTPS. Search engines expect secure https:// canonical sitemaps.',
      badge: 'HTTPS',
    });
  } else {
    issues.push({
      id: 'host-https',
      severity: 'pass',
      message: `Canonical host uses HTTPS (${normalizeHostUrl(hostUrl)}).`,
      badge: 'HTTPS',
    });
  }

  // 2) Size limit (50 MB uncompressed)
  if (byteSize > MAX_SITEMAP_BYTES) {
    issues.push({
      id: 'size-cap',
      severity: 'error',
      message: `XML size (${(byteSize / 1024 / 1024).toFixed(2)} MB) exceeds the 50 MB Sitemaps 0.9 limit. Use Partitioned ZIP export.`,
      badge: '> 50 MB',
    });
  } else {
    issues.push({
      id: 'size-cap',
      severity: 'pass',
      message: `Uncompressed XML size is ${(byteSize / 1024).toFixed(2)} KB (well within 50 MB ceiling).`,
      badge: `${(byteSize / 1024).toFixed(1)} KB`,
    });
  }

  if (mode === 'standard') {
    const count = urls.length;
    if (count === 0) {
      issues.push({
        id: 'empty-list',
        severity: 'error',
        message: 'URL list is empty. Add paths, apply a preset, or import an existing sitemap.',
        badge: 'Empty',
      });
    } else if (count > MAX_URLS_PER_SITEMAP) {
      issues.push({
        id: 'url-cap',
        severity: 'error',
        message: `${count.toLocaleString()} URLs exceed the 50,000-URL single-file cap. Export via Partitioned ZIP (45k chunks + index).`,
        badge: '> 50k URLs',
      });
    } else {
      issues.push({
        id: 'url-cap',
        severity: 'pass',
        message: `${count.toLocaleString()} / 50,000 URL limit used.`,
        badge: `${count.toLocaleString()} URLs`,
      });
    }

    // Homepage check
    const cleanHost = normalizeHostUrl(hostUrl).toLowerCase();
    const hasHome = urls.some((u) => {
      const full = buildAbsoluteSitemapUrl(u.loc, hostUrl).toLowerCase().replace(/\/+$/, '');
      return full === cleanHost;
    });
    if (count > 0 && !hasHome) {
      issues.push({
        id: 'homepage',
        severity: 'warn',
        message: 'Root homepage ("/") not detected in this sitemap. Include your canonical root page if this is your primary sitemap.',
        badge: 'Advisory',
      });
    }

    // Duplicates, query strings, long URLs, bad lastmod, HTTP locs, extension specs
    const seen = new Set<string>();
    let duplicateCount = 0;
    let queryCount = 0;
    let overLenCount = 0;
    let badDateCount = 0;
    let httpLocCount = 0;
    let newsCount = 0;
    let staleNewsCount = 0;
    let incompleteVideoCount = 0;
    let emptyImageCount = 0;
    let incompleteNewsCount = 0;

    for (const u of urls) {
      const full = buildAbsoluteSitemapUrl(u.loc, hostUrl);
      const norm = full.toLowerCase();
      if (seen.has(norm)) duplicateCount += 1;
      seen.add(norm);

      if (full.includes('?')) queryCount += 1;
      if (full.length > MAX_URL_LENGTH) overLenCount += 1;
      if (/^http:\/\//i.test(full)) httpLocCount += 1;
      if (u.lastmod && !isValidW3cDatetime(u.lastmod)) badDateCount += 1;

      if (u.type === 'image' && (!u.images || u.images.filter((im) => im.loc.trim()).length === 0)) {
        emptyImageCount += 1;
      }

      if (u.type === 'video') {
        const v = u.video;
        const hasMedia = Boolean(v?.content_loc?.trim() || v?.player_loc?.trim());
        if (!v || !v.thumbnail_loc?.trim() || !v.title?.trim() || !v.description?.trim() || !hasMedia) {
          incompleteVideoCount += 1;
        }
      }

      if (u.type === 'news') {
        newsCount += 1;
        const n = u.news;
        if (!n || !n.publicationName?.trim() || !n.title?.trim() || !n.publicationDate?.trim()) {
          incompleteNewsCount += 1;
        } else {
          const parsedTime = Date.parse(n.publicationDate);
          if (Number.isFinite(parsedTime)) {
            const ageHours = (nowMs - parsedTime) / (1000 * 60 * 60);
            if (ageHours > 48) staleNewsCount += 1;
          }
        }
      }
    }

    if (duplicateCount > 0) {
      issues.push({
        id: 'duplicates',
        severity: 'error',
        message: `${duplicateCount} duplicate URL${duplicateCount > 1 ? 's' : ''} detected. Click "Remove Duplicates" to clean your crawl budget.`,
        badge: `${duplicateCount} Dup`,
      });
    }
    if (queryCount > 0) {
      issues.push({
        id: 'query-params',
        severity: 'warn',
        message: `${queryCount} URL${queryCount > 1 ? 's contain' : ' contains'} query parameters (?...). Exclude tracking or faceted params where possible.`,
        badge: `${queryCount} Param`,
      });
    }
    if (overLenCount > 0) {
      issues.push({
        id: 'url-length',
        severity: 'error',
        message: `${overLenCount} URL${overLenCount > 1 ? 's exceed' : ' exceeds'} the 2,048-character Sitemaps 0.9 specification maximum.`,
        badge: '> 2048ch',
      });
    }
    if (httpLocCount > 0) {
      issues.push({
        id: 'http-locs',
        severity: 'warn',
        message: `${httpLocCount} URL entry uses insecure http:// instead of https://.`,
        badge: 'HTTP',
      });
    }
    if (badDateCount > 0) {
      issues.push({
        id: 'bad-lastmod',
        severity: 'error',
        message: `${badDateCount} entry has an invalid <lastmod> W3C Datetime (expected YYYY-MM-DD or ISO-8601).`,
        badge: 'Invalid Date',
      });
    }
    if (emptyImageCount > 0) {
      issues.push({
        id: 'image-ext',
        severity: 'warn',
        message: `${emptyImageCount} Image entry has no <image:loc> attached.`,
        badge: 'Image',
      });
    }
    if (incompleteVideoCount > 0) {
      issues.push({
        id: 'video-ext',
        severity: 'error',
        message: `${incompleteVideoCount} Video entry is missing mandatory fields (thumbnail, title, description, AND either content_loc or player_loc).`,
        badge: 'Video Spec',
      });
    }
    if (incompleteNewsCount > 0) {
      issues.push({
        id: 'news-ext',
        severity: 'error',
        message: `${incompleteNewsCount} News entry is missing publication name, date, or title.`,
        badge: 'News Spec',
      });
    }
    if (staleNewsCount > 0) {
      issues.push({
        id: 'news-48h',
        severity: 'warn',
        message: `${staleNewsCount} Google News URL${staleNewsCount > 1 ? 's are' : ' is'} older than 48 hours. Google News sitemaps should only contain articles published within the last 48h.`,
        badge: '> 48h Old',
      });
    }
    if (newsCount > 1000) {
      issues.push({
        id: 'news-cap',
        severity: 'error',
        message: `Google News sitemap contains ${newsCount} articles (Google News hard cap is 1,000 URLs per news sitemap).`,
        badge: '> 1,000 News',
      });
    }
  } else {
    // Sitemap Index validation
    const count = indexUrls.length;
    if (count === 0) {
      issues.push({
        id: 'empty-index',
        severity: 'error',
        message: 'Sitemap Index has no child sitemaps. Add at least one child <sitemap> URL.',
        badge: 'Empty',
      });
    } else if (count > MAX_URLS_PER_SITEMAP) {
      issues.push({
        id: 'index-cap',
        severity: 'error',
        message: `${count.toLocaleString()} child sitemaps exceed the 50,000-child Sitemaps 0.9 limit.`,
        badge: '> 50k',
      });
    } else {
      issues.push({
        id: 'index-count',
        severity: 'pass',
        message: `Sitemap Index references ${count} child sitemap${count > 1 ? 's' : ''}.`,
        badge: `${count} Files`,
      });
    }

    const seenIdx = new Set<string>();
    let dupIdx = 0;
    let badIdxDate = 0;
    for (const item of indexUrls) {
      const full = buildAbsoluteSitemapUrl(item.loc, hostUrl).toLowerCase();
      if (seenIdx.has(full)) dupIdx += 1;
      seenIdx.add(full);
      if (item.lastmod && !isValidW3cDatetime(item.lastmod)) badIdxDate += 1;
    }
    if (dupIdx > 0) {
      issues.push({
        id: 'index-dups',
        severity: 'error',
        message: `${dupIdx} duplicate child sitemap URL${dupIdx > 1 ? 's' : ''} in index.`,
        badge: `${dupIdx} Dup`,
      });
    }
    if (badIdxDate > 0) {
      issues.push({
        id: 'index-dates',
        severity: 'error',
        message: `${badIdxDate} child sitemap has an invalid W3C <lastmod> date.`,
        badge: 'Invalid Date',
      });
    }
  }

  return {
    byteSize,
    urlCount: mode === 'standard' ? urls.length : indexUrls.length,
    errorCount: issues.filter((i) => i.severity === 'error').length,
    warningCount: issues.filter((i) => i.severity === 'warn').length,
    issues,
    namespacesUsed: nsInfo.list,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// UNIVERSAL XML / ROBOTS.TXT / BULK URL IMPORTER + 1-CLICK HYGIENE TRANSFORMS
// ─────────────────────────────────────────────────────────────────────────────

function readSingleTag(block: string, tagName: string): string {
  const m = block.match(new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i'));
  return m ? unescapeXml(m[1]) : '';
}

export function countUnescapedXmlAmpersands(xml: string): number {
  const matches = xml.match(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g);
  return matches ? matches.length : 0;
}

export function parseSitemapXmlDocument(rawXml: string): {
  kind: 'urlset' | 'sitemapindex' | 'unknown';
  detectedHost: string | null;
  urls: SitemapUrlEntry[];
  indexUrls: IndexEntry[];
} {
  const cleaned = rawXml.replace(/<!--[\s\S]*?-->/g, '');

  // Check <sitemapindex>
  if (/<sitemapindex\b/i.test(cleaned)) {
    const indexUrls: IndexEntry[] = [];
    let detectedHost: string | null = null;
    const smRegex = /<sitemap\b[^>]*>([\s\S]*?)<\/sitemap>/gi;
    let m: RegExpExecArray | null;
    while ((m = smRegex.exec(cleaned)) !== null && indexUrls.length < 5000) {
      const loc = readSingleTag(m[1], 'loc');
      const lastmod = readSingleTag(m[1], 'lastmod');
      if (!loc) continue;
      if (!detectedHost) {
        try {
          detectedHost = new URL(loc).origin;
        } catch {
          // ignore
        }
      }
      indexUrls.push({
        id: nextSitemapId('idx'),
        loc: detectedHost ? stripMatchingHost(loc, detectedHost) : loc,
        lastmod: lastmod || undefined,
      });
    }
    return { kind: 'sitemapindex', detectedHost, urls: [], indexUrls };
  }

  // Check <urlset> or standalone <url> entries
  if (/<urlset\b|<url\b/i.test(cleaned)) {
    const urls: SitemapUrlEntry[] = [];
    let detectedHost: string | null = null;
    const urlRegex = /<url\b[^>]*>([\s\S]*?)<\/url>/gi;
    let m: RegExpExecArray | null;
    while ((m = urlRegex.exec(cleaned)) !== null && urls.length < 10000) {
      const block = m[1];
      const loc = readSingleTag(block, 'loc');
      if (!loc) continue;
      if (!detectedHost) {
        try {
          detectedHost = new URL(loc).origin;
        } catch {
          // ignore
        }
      }

      const lastmod = readSingleTag(block, 'lastmod');
      const cfRaw = readSingleTag(block, 'changefreq').toLowerCase();
      const changefreq: ChangeFreq =
        cfRaw === 'always' ||
        cfRaw === 'hourly' ||
        cfRaw === 'daily' ||
        cfRaw === 'weekly' ||
        cfRaw === 'monthly' ||
        cfRaw === 'yearly' ||
        cfRaw === 'never'
          ? cfRaw
          : 'none';

      const prioRaw = readSingleTag(block, 'priority');
      const prioNum = Number(prioRaw);
      const priority: PriorityVal =
        prioRaw && Number.isFinite(prioNum) && prioNum >= 0 && prioNum <= 1
          ? (prioNum.toFixed(1) as PriorityVal)
          : 'none';

      // Extract <xhtml:link rel="alternate" ...>
      const alternates: HreflangAlternate[] = [];
      const xhtmlRegex = /<xhtml:link\b([^>]*?)\/?\s*>/gi;
      let xm: RegExpExecArray | null;
      while ((xm = xhtmlRegex.exec(block)) !== null) {
        const hreflang = xm[1].match(/hreflang\s*=\s*["']([^"']+)["']/i)?.[1];
        const href = xm[1].match(/href\s*=\s*["']([^"']+)["']/i)?.[1];
        if (hreflang && href) {
          alternates.push({
            hreflang: unescapeXml(hreflang),
            href: detectedHost ? stripMatchingHost(unescapeXml(href), detectedHost) : unescapeXml(href),
          });
        }
      }

      // Extract extensions
      const images: ImageMeta[] = [];
      const imgRegex = /<image:image\b[^>]*>([\s\S]*?)<\/image:image>/gi;
      let im: RegExpExecArray | null;
      while ((im = imgRegex.exec(block)) !== null) {
        const iLoc = readSingleTag(im[1], 'image:loc');
        if (iLoc) {
          images.push({
            loc: iLoc,
            title: readSingleTag(im[1], 'image:title') || undefined,
            caption: readSingleTag(im[1], 'image:caption') || undefined,
          });
        }
      }

      let video: VideoMeta | undefined;
      const vidMatch = block.match(/<video:video\b[^>]*>([\s\S]*?)<\/video:video>/i);
      if (vidMatch) {
        video = {
          thumbnail_loc: readSingleTag(vidMatch[1], 'video:thumbnail_loc'),
          title: readSingleTag(vidMatch[1], 'video:title'),
          description: readSingleTag(vidMatch[1], 'video:description'),
          content_loc: readSingleTag(vidMatch[1], 'video:content_loc') || undefined,
          player_loc: readSingleTag(vidMatch[1], 'video:player_loc') || undefined,
          duration: readSingleTag(vidMatch[1], 'video:duration') || undefined,
          publication_date: readSingleTag(vidMatch[1], 'video:publication_date') || undefined,
        };
      }

      let news: NewsMeta | undefined;
      const newsMatch = block.match(/<news:news\b[^>]*>([\s\S]*?)<\/news:news>/i);
      if (newsMatch) {
        news = {
          publicationName: readSingleTag(newsMatch[1], 'news:name'),
          publicationLanguage: readSingleTag(newsMatch[1], 'news:language') || 'en',
          publicationDate: readSingleTag(newsMatch[1], 'news:publication_date'),
          title: readSingleTag(newsMatch[1], 'news:title'),
        };
      }

      const type: EntryType = news ? 'news' : video ? 'video' : images.length > 0 ? 'image' : 'standard';

      urls.push({
        id: nextSitemapId('url'),
        loc: detectedHost ? stripMatchingHost(loc, detectedHost) : loc,
        lastmod,
        changefreq,
        priority,
        type,
        images: images.length > 0 ? images : undefined,
        video,
        news,
        alternates: alternates.length > 0 ? alternates : undefined,
      });
    }

    return { kind: 'urlset', detectedHost, urls, indexUrls: [] };
  }

  return { kind: 'unknown', detectedHost: null, urls: [], indexUrls: [] };
}

export function extractRobotsSitemaps(robotsText: string): string[] {
  const found: string[] = [];
  for (const line of robotsText.split(/\r?\n/)) {
    const m = line.match(/^\s*Sitemap:\s*(\S+)/i);
    if (m && m[1]) found.push(m[1].trim());
  }
  return Array.from(new Set(found));
}

export function parseBulkInput(
  rawText: string,
  hostUrl: string,
  opts: { deduplicate?: boolean; stripQueries?: boolean; defaultLastmod?: string } = {}
): {
  mode: SitemapMode;
  detectedHost: string | null;
  urls: SitemapUrlEntry[];
  indexUrls: IndexEntry[];
  detectedFormat: string;
} {
  const trimmed = rawText.trim();
  const today = opts.defaultLastmod ?? todayIsoDate();

  // 1) Existing XML sitemap / sitemapindex paste
  if (/<(?:urlset|sitemapindex|url)\b/i.test(trimmed)) {
    const parsed = parseSitemapXmlDocument(trimmed);
    if (parsed.kind === 'sitemapindex') {
      return {
        mode: 'index',
        detectedHost: parsed.detectedHost,
        urls: [],
        indexUrls: parsed.indexUrls,
        detectedFormat: 'Sitemap Index XML',
      };
    }
    if (parsed.kind === 'urlset') {
      let imported = parsed.urls;
      if (opts.stripQueries) {
        imported = imported.map((u) => ({ ...u, loc: u.loc.split('?')[0] || '/' }));
      }
      if (opts.deduplicate) {
        imported = deduplicateUrls(imported, parsed.detectedHost || hostUrl);
      }
      return {
        mode: 'standard',
        detectedHost: parsed.detectedHost,
        urls: imported,
        indexUrls: [],
        detectedFormat: 'Sitemap XML',
      };
    }
  }

  // 2) Newline / CSV URL list
  const entries: SitemapUrlEntry[] = [];
  let detectedHost: string | null = null;
  for (const rawLine of trimmed.split(/\r?\n/)) {
    // Support CSV rows where URL is the first column
    const firstCol = rawLine.split(',')[0]?.trim().replace(/^["']|["']$/g, '') || '';
    if (!firstCol || /^url$|^loc$|^path$/i.test(firstCol)) continue;
    if (!detectedHost && /^https?:\/\//i.test(firstCol)) {
      try {
        detectedHost = new URL(firstCol).origin;
      } catch {
        // ignore
      }
    }
    let cleanLoc = stripMatchingHost(firstCol, detectedHost || hostUrl);
    if (opts.stripQueries) cleanLoc = cleanLoc.split('?')[0] || '/';
    entries.push({
      id: nextSitemapId('url'),
      loc: cleanLoc,
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.7',
      type: 'standard',
    });
  }

  const finalUrls = opts.deduplicate ? deduplicateUrls(entries, detectedHost || hostUrl) : entries;
  return {
    mode: 'standard',
    detectedHost,
    urls: finalUrls,
    indexUrls: [],
    detectedFormat: 'URL List / CSV',
  };
}

export function deduplicateUrls(entries: SitemapUrlEntry[], hostUrl: string): SitemapUrlEntry[] {
  const seen = new Set<string>();
  const out: SitemapUrlEntry[] = [];
  for (const entry of entries) {
    const key = buildAbsoluteSitemapUrl(entry.loc, hostUrl).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(entry);
  }
  return out;
}

export function stripQueryParamsFromUrls(entries: SitemapUrlEntry[]): SitemapUrlEntry[] {
  return entries.map((e) => ({
    ...e,
    loc: e.loc.split('?')[0] || '/',
  }));
}

export function normalizeTrailingSlashes(entries: SitemapUrlEntry[], addSlash: boolean): SitemapUrlEntry[] {
  return entries.map((e) => {
    const [base, query] = e.loc.split('?');
    let nextBase = base;
    if (nextBase !== '/' && !/\.[a-z0-9]{2,5}$/i.test(nextBase)) {
      nextBase = addSlash
        ? nextBase.endsWith('/')
          ? nextBase
          : `${nextBase}/`
        : nextBase.replace(/\/+$/, '') || '/';
    }
    return { ...e, loc: query !== undefined ? `${nextBase}?${query}` : nextBase };
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// PRESETS (Including Rich Media & Multilingual Hreflang!)
// ─────────────────────────────────────────────────────────────────────────────

export const SITEMAP_PRESETS: Array<{
  id: string;
  name: string;
  desc: string;
  urls: () => SitemapUrlEntry[];
}> = [
  {
    id: 'nextjs',
    name: 'Next.js App Router',
    desc: 'Canonical routes ready for sitemap.xml or app/sitemap.ts',
    urls: () => {
      const today = todayIsoDate();
      return [
        { id: nextSitemapId(), loc: '/', lastmod: today, changefreq: 'daily', priority: '1.0', type: 'standard' },
        { id: nextSitemapId(), loc: '/pricing', lastmod: today, changefreq: 'weekly', priority: '0.9', type: 'standard' },
        { id: nextSitemapId(), loc: '/docs/getting-started', lastmod: today, changefreq: 'weekly', priority: '0.8', type: 'standard' },
        { id: nextSitemapId(), loc: '/blog', lastmod: today, changefreq: 'daily', priority: '0.8', type: 'standard' },
        { id: nextSitemapId(), loc: '/about', lastmod: today, changefreq: 'monthly', priority: '0.6', type: 'standard' },
        { id: nextSitemapId(), loc: '/privacy-policy', lastmod: today, changefreq: 'yearly', priority: '0.3', type: 'standard' },
      ];
    },
  },
  {
    id: 'ecommerce',
    name: 'E-Commerce + Images',
    desc: 'Product catalog with Google Image 1.1 extension',
    urls: () => {
      const today = todayIsoDate();
      return [
        { id: nextSitemapId(), loc: '/', lastmod: today, changefreq: 'daily', priority: '1.0', type: 'standard' },
        { id: nextSitemapId(), loc: '/collections/featured', lastmod: today, changefreq: 'daily', priority: '0.9', type: 'standard' },
        {
          id: nextSitemapId(),
          loc: '/products/ergonomic-desk-pro',
          lastmod: today,
          changefreq: 'weekly',
          priority: '0.8',
          type: 'image',
          images: [
            { loc: '/images/ergonomic-desk-front.webp', title: 'Ergonomic Desk Pro' },
            { loc: '/images/ergonomic-desk-setup.webp', title: 'Home Office Setup' },
          ],
        },
        { id: nextSitemapId(), loc: '/deals', lastmod: today, changefreq: 'daily', priority: '0.8', type: 'standard' },
        { id: nextSitemapId(), loc: '/shipping-returns', lastmod: today, changefreq: 'monthly', priority: '0.4', type: 'standard' },
      ];
    },
  },
  {
    id: 'multilingual',
    name: 'Multilingual (Hreflang)',
    desc: 'International SEO with xhtml:link alternates',
    urls: () => {
      const today = todayIsoDate();
      return [
        {
          id: nextSitemapId(),
          loc: '/en',
          lastmod: today,
          changefreq: 'daily',
          priority: '1.0',
          type: 'standard',
          alternates: [
            { hreflang: 'en', href: '/en' },
            { hreflang: 'es', href: '/es' },
            { hreflang: 'fr', href: '/fr' },
            { hreflang: 'de', href: '/de' },
            { hreflang: 'x-default', href: '/en' },
          ],
        },
        {
          id: nextSitemapId(),
          loc: '/es',
          lastmod: today,
          changefreq: 'daily',
          priority: '0.9',
          type: 'standard',
          alternates: [
            { hreflang: 'en', href: '/en' },
            { hreflang: 'es', href: '/es' },
            { hreflang: 'fr', href: '/fr' },
            { hreflang: 'de', href: '/de' },
            { hreflang: 'x-default', href: '/en' },
          ],
        },
      ];
    },
  },
  {
    id: 'media',
    name: 'Video & News Media',
    desc: 'Compliant Google Video 1.1 + Google News 0.9 entries',
    urls: () => {
      const today = todayIsoDate();
      return [
        { id: nextSitemapId(), loc: '/', lastmod: today, changefreq: 'hourly', priority: '1.0', type: 'standard' },
        {
          id: nextSitemapId(),
          loc: '/videos/edge-architecture-walkthrough',
          lastmod: today,
          changefreq: 'weekly',
          priority: '0.8',
          type: 'video',
          video: {
            thumbnail_loc: '/media/edge-thumb.jpg',
            title: 'Cloudflare Workers Edge Architecture Walkthrough',
            description: 'Deep dive into zero-cold-start edge routing, static asset caching, and global deployment.',
            player_loc: 'https://player.example.com/embed/edge-walkthrough',
            duration: '642',
            publication_date: today,
          },
        },
        {
          id: nextSitemapId(),
          loc: '/news/breaking-web-performance-benchmark',
          lastmod: today,
          changefreq: 'hourly',
          priority: '0.9',
          type: 'news',
          news: {
            publicationName: 'Tech Engineering Daily',
            publicationLanguage: 'en',
            publicationDate: new Date().toISOString(),
            title: '2026 Global Edge Web Performance Benchmark Released',
          },
        },
      ];
    },
  },
];
