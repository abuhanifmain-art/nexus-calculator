import { NextRequest, NextResponse } from '../../../nextCompat';
import { lookupAllIps } from '../../../../lib/utils/dohLookup';
import {
  SitemapInspectPayload,
  countUnescapedXmlAmpersands,
  extractRobotsSitemaps,
  parseSitemapXmlDocument,
  validateSitemap,
} from '../../../../lib/utils/sitemapEngine';

interface WorkerAssetsEnv {
  ASSETS?: { fetch: (input: Request | string) => Promise<Response> };
}

interface RedirectHop {
  url: string;
  status: number;
  location: string;
}

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const LIMIT = 30;
const WINDOW_MS = 60 * 1000;
const MAX_REDIRECTS = 5;
const MAX_INSPECT_BYTES = 512 * 1024; // Bounded 512 KB stream read

const SAME_ZONE_HOSTS = new Set(['www.nexuscalculator.net', 'nexuscalculator.net']);
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

const FETCH_HEADERS: Record<string, string> = {
  'User-Agent': 'NexusSitemapValidator/2.0 (+https://www.nexuscalculator.net/en/tools/sitemap-xml-generator)',
  Accept: 'application/xml,text/xml,text/plain;q=0.9,*/*;q=0.8',
};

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
  if (record.count >= LIMIT) return false;
  record.count += 1;
  return true;
}

function isIpPrivateOrLoopback(ip: string): boolean {
  let cleanIp = ip.trim().replace(/^\[|\]$/g, '');
  if (cleanIp.toLowerCase().startsWith('::ffff:')) {
    cleanIp = cleanIp.slice(7);
  }
  if (/^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$/.test(cleanIp)) {
    const parts = cleanIp.split('.').map(Number);
    if (parts.some((n) => isNaN(n) || n < 0 || n > 255) || parts.length !== 4) return true;
    const [p0, p1, p2, p3] = parts;
    if (p0 === 127 || p0 === 10 || p0 === 0 || p0 >= 224) return true;
    if (p0 === 172 && p1 >= 16 && p1 <= 31) return true;
    if (p0 === 192 && p1 === 168) return true;
    if (p0 === 169 && p1 === 254) return true;
    if (p0 === 100 && p1 >= 64 && p1 <= 127) return true;
    if (p0 === 192 && p1 === 0 && p2 === 2) return true;
    if (p0 === 198 && p1 === 51 && p2 === 100) return true;
    if (p0 === 203 && p1 === 0 && p2 === 113) return true;
    if (p0 === 198 && (p1 === 18 || p1 === 19)) return true;
    if (p0 === 255 && p1 === 255 && p2 === 255 && p3 === 255) return true;
    return false;
  }
  if (cleanIp.includes(':')) {
    const n = cleanIp.toLowerCase();
    if (
      n === '::' ||
      n === '::1' ||
      n === '::0' ||
      n === '0:0:0:0:0:0:0:0' ||
      n === '0:0:0:0:0:0:0:1' ||
      /^fe[89ab][0-9a-f]:/.test(n) ||
      n.startsWith('fe80:') ||
      n.startsWith('fc') ||
      n.startsWith('fd') ||
      n.startsWith('ff') ||
      n.startsWith('2001:db8') ||
      n.includes('::ffff:')
    ) {
      return true;
    }
    return false;
  }
  return true;
}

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
    throw new Error(`Private/local hostname (${hostname}) cannot be inspected from the cloud edge.`);
  }
  if (SAME_ZONE_HOSTS.has(hostname)) return parsed;
  if (/^[0-9.]+$/.test(hostname) || hostname.includes(':')) {
    if (isIpPrivateOrLoopback(hostname)) {
      throw new Error(`Access blocked to private network destination: ${hostname}`);
    }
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

async function readUpToBytes(response: Response, maxBytes: number): Promise<{ bytes: Uint8Array; truncated: boolean }> {
  if (!response.body) return { bytes: new Uint8Array(0), truncated: false };
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let truncated = false;

  try {
    while (total <= maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      if (total + value.byteLength > maxBytes) {
        const needed = maxBytes - total;
        if (needed > 0) chunks.push(value.subarray(0, needed));
        total = maxBytes;
        truncated = true;
        break;
      }
      chunks.push(value);
      total += value.byteLength;
    }
  } catch {
    // Return captured prefix
  } finally {
    try {
      await reader.cancel();
    } catch {
      // ignore
    }
  }

  if (chunks.length === 0) return { bytes: new Uint8Array(0), truncated };
  if (chunks.length === 1) return { bytes: chunks[0], truncated };
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return { bytes: merged, truncated };
}

export async function POST(req: NextRequest, env?: WorkerAssetsEnv) {
  const ip = req.headers.get('cf-connecting-ip') || req.ip || 'unknown';
  if (!rateLimit(ip)) {
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded (30 requests/min). Please try again shortly.' },
      { status: 429 }
    );
  }

  const startedAt = Date.now();
  try {
    const body = (await req.json().catch(() => ({}))) as { url?: unknown };
    const rawUrl = body.url;

    if (!rawUrl || typeof rawUrl !== 'string') {
      return NextResponse.json({ success: false, error: 'Valid sitemap or robots.txt URL is required.' }, { status: 400 });
    }

    let currentUrl = rawUrl.trim();
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(currentUrl) && !/^(?:file|javascript|data|ftp|gopher):/i.test(currentUrl)) {
      currentUrl = 'https://' + currentUrl;
    }
    const requestedUrl = currentUrl;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const redirectChain: RedirectHop[] = [];
    let response: Response | null = null;
    let methodUsed = 'Edge GET (<=512KB)';
    let rawBytes: Uint8Array = new Uint8Array(0);
    let truncated = false;

    try {
      for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
        let parsedUrl: URL;
        try {
          parsedUrl = await validateUrlHost(currentUrl);
        } catch (err: unknown) {
          clearTimeout(timeoutId);
          const msg = err instanceof Error ? err.message : 'Host validation failed';
          return NextResponse.json({ success: false, error: msg }, { status: 403 });
        }

        if (SAME_ZONE_HOSTS.has(parsedUrl.hostname.toLowerCase())) {
          if (parsedUrl.hostname.toLowerCase() === 'nexuscalculator.net') {
            const canonical = new URL(parsedUrl.toString());
            canonical.hostname = 'www.nexuscalculator.net';
            redirectChain.push({ url: currentUrl, status: 301, location: canonical.toString() });
            currentUrl = canonical.toString();
            continue;
          }
          if (env?.ASSETS) {
            methodUsed = 'CF Edge Assets';
            const assetRes = await env.ASSETS.fetch(new Request(parsedUrl.toString(), { method: 'GET' }));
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
            response = assetRes;
            const resRead = await readUpToBytes(assetRes, MAX_INSPECT_BYTES);
            rawBytes = resRead.bytes;
            truncated = resRead.truncated;
            break;
          }
        }

        const res = await fetch(currentUrl, {
          method: 'GET',
          headers: FETCH_HEADERS,
          redirect: 'manual',
          signal: controller.signal,
        });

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
              { status: 502 }
            );
          }
          const nextUrl = new URL(loc, currentUrl).toString();
          redirectChain.push({ url: currentUrl, status: res.status, location: nextUrl });
          currentUrl = nextUrl;
          continue;
        }

        response = res;
        const resRead = await readUpToBytes(res, MAX_INSPECT_BYTES);
        rawBytes = resRead.bytes;
        truncated = resRead.truncated;
        break;
      }
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response) {
      return NextResponse.json({ success: false, error: 'No response received from target server.' }, { status: 502 });
    }

    const contentType = response.headers.get('content-type');
    const text = new TextDecoder('utf-8', { fatal: false }).decode(rawBytes);
    const finalOrigin = new URL(currentUrl).origin;

    const xmlParsed = parseSitemapXmlDocument(text);
    const robotsSitemaps = xmlParsed.kind === 'unknown' ? extractRobotsSitemaps(text) : [];
    const detectedKind: SitemapInspectPayload['detectedKind'] =
      xmlParsed.kind !== 'unknown'
        ? xmlParsed.kind
        : robotsSitemaps.length > 0 || /robots\.txt$/i.test(new URL(currentUrl).pathname)
          ? 'robots'
          : 'unknown';

    const parsedHost = xmlParsed.detectedHost || finalOrigin;
    const parsedMode = detectedKind === 'sitemapindex' ? 'index' : 'standard';
    const rawUnescapedAmpCount =
      detectedKind === 'urlset' || detectedKind === 'sitemapindex' ? countUnescapedXmlAmpersands(text) : 0;

    const audit = validateSitemap({
      mode: parsedMode,
      hostUrl: parsedHost,
      urls: xmlParsed.urls,
      indexUrls: xmlParsed.indexUrls,
      xmlString: text,
    });

    if (response.status !== 200) {
      audit.issues.unshift({
        id: 'http-status',
        severity: 'error',
        message: `Live endpoint returned HTTP ${response.status} instead of 200 OK.`,
        badge: `HTTP ${response.status}`,
      });
      audit.errorCount += 1;
    }

    if (
      (detectedKind === 'urlset' || detectedKind === 'sitemapindex') &&
      contentType &&
      !/xml|text\/plain/i.test(contentType)
    ) {
      audit.issues.unshift({
        id: 'bad-content-type',
        severity: 'warn',
        message: `Content-Type is "${contentType}" — sitemaps should serve application/xml or text/xml.`,
        badge: 'MIME Warn',
      });
      audit.warningCount += 1;
    }

    if (rawUnescapedAmpCount > 0) {
      audit.issues.unshift({
        id: 'unescaped-xml-amp',
        severity: 'error',
        message: `Detected ${rawUnescapedAmpCount} raw unescaped "&" character(s) in XML! Use "&amp;" or Search Console will fail XML parsing.`,
        badge: 'XML Error',
      });
      audit.errorCount += 1;
    }

    const payload: SitemapInspectPayload = {
      success: true,
      requestedUrl,
      finalUrl: currentUrl,
      httpStatus: response.status,
      contentType,
      methodUsed,
      responseTimeMs: Date.now() - startedAt,
      bytesInspected: rawBytes.byteLength,
      truncated,
      redirectChain,
      detectedKind,
      discoveredRobotsSitemaps: robotsSitemaps,
      rawUnescapedAmpCount,
      parsedHost,
      parsedMode,
      parsedUrls: xmlParsed.urls.slice(0, 2000),
      parsedIndexUrls: xmlParsed.indexUrls.slice(0, 2000),
      audit,
    };

    return NextResponse.json(payload);
  } catch (err: unknown) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    const message = isAbort
      ? 'Target server timed out after 8 seconds.'
      : err instanceof Error
        ? err.message
        : 'Sitemap inspection failed.';
    return NextResponse.json({ success: false, error: message }, { status: isAbort ? 504 : 500 });
  }
}
