import { NextRequest, NextResponse } from '../../../nextCompat';
import { lookupAllIps } from '../../../../lib/utils/dohLookup';
import {
  RemoteInspectPayload,
  analyzeTwitterCard,
  parseTwitterAndOgFromHtml,
} from '../../../../lib/utils/twitterCard';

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
const MAX_HEAD_BYTES = 48 * 1024; // Bounded 48 KB read for full <head> tags

const SAME_ZONE_HOSTS = new Set(['www.nexuscalculator.net', 'nexuscalculator.net']);
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

const CRAWLER_HEADERS: Record<string, string> = {
  // Standard browser-compatible UA with Twitterbot transparency
  'User-Agent': 'Twitterbot/1.0 (compatible; NexusCardValidator/2.0; +https://www.nexuscalculator.net)',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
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
    if (p0 === 127) return true;
    if (p0 === 10) return true;
    if (p0 === 172 && p1 >= 16 && p1 <= 31) return true;
    if (p0 === 192 && p1 === 168) return true;
    if (p0 === 169 && p1 === 254) return true;
    if (p0 === 100 && p1 >= 64 && p1 <= 127) return true;
    if (p0 === 0) return true;
    if (p0 >= 224) return true;
    if (p0 === 192 && p1 === 0 && p2 === 2) return true;
    if (p0 === 198 && p1 === 51 && p2 === 100) return true;
    if (p0 === 203 && p1 === 0 && p2 === 113) return true;
    if (p0 === 198 && (p1 === 18 || p1 === 19)) return true;
    if (p0 === 255 && p1 === 255 && p2 === 255 && p3 === 255) return true;
    return false;
  }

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
    if (/^fe[89ab][0-9a-f]:/.test(normalized) || normalized.startsWith('fe80:')) return true;
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
    if (normalized.startsWith('ff')) return true;
    if (normalized.startsWith('2001:db8')) return true;
    if (normalized.includes('::ffff:')) return true;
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

  if (SAME_ZONE_HOSTS.has(hostname)) {
    return parsed;
  }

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
    // Gracefully return captured prefix
  } finally {
    try {
      await reader.cancel();
    } catch {
      // ignore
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
    let methodUsed = 'Twitterbot Edge GET (<=48KB)';
    let htmlBytes: Uint8Array = new Uint8Array(0);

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
            if (assetRes.status === 404 && parsedUrl.pathname === '/') {
              const enTarget = new URL('/en', parsedUrl.origin).toString();
              redirectChain.push({ url: currentUrl, status: 301, location: enTarget });
              currentUrl = enTarget;
              continue;
            }
            response = assetRes;
            htmlBytes = await readUpToBytes(assetRes, MAX_HEAD_BYTES);
            break;
          }
        }

        const res = await fetch(currentUrl, {
          method: 'GET',
          headers: CRAWLER_HEADERS,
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
        htmlBytes = await readUpToBytes(res, MAX_HEAD_BYTES);
        break;
      }
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response) {
      return NextResponse.json({ success: false, error: 'No response received from target server.' }, { status: 502 });
    }

    const decodedHtml = new TextDecoder('utf-8', { fatal: false }).decode(htmlBytes);
    const parsed = parseTwitterAndOgFromHtml(decodedHtml, currentUrl);
    const audit = analyzeTwitterCard(parsed.suggestedState);

    // Augment live audit with real crawler findings
    if (!parsed.resolved.cardType) {
      audit.score = Math.max(0, audit.score - 20);
      audit.checklist.unshift({
        id: 'missing-twitter-card',
        type: 'error',
        msg: 'Missing <meta name="twitter:card"> tag on live page.',
        tip: 'X has no Open Graph fallback for twitter:card. Add summary or summary_large_image explicitly.',
        badge: 'Critical',
      });
    }
    if (parsed.nonStandardPropertyTwitterTags.length > 0) {
      audit.checklist.push({
        id: 'non-standard-property-attr',
        type: 'warn',
        msg: `Found non-standard property="..." on ${parsed.nonStandardPropertyTwitterTags.join(', ')}.`,
        tip: 'Twitter Card spec requires name="twitter:*", not property="twitter:*".',
        badge: 'Spec Warning',
      });
    }

    const payload: RemoteInspectPayload = {
      success: true,
      requestedUrl,
      finalUrl: currentUrl,
      httpStatus: response.status,
      contentType: response.headers.get('content-type'),
      methodUsed,
      responseTimeMs: Date.now() - startedAt,
      bytesInspected: htmlBytes.byteLength,
      redirectChain,
      parsed,
      audit,
    };

    return NextResponse.json(payload);
  } catch (err: unknown) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    const message = isAbort
      ? 'Target server timed out after 7 seconds.'
      : err instanceof Error
        ? err.message
        : 'Live card inspection failed.';
    return NextResponse.json({ success: false, error: message }, { status: isAbort ? 504 : 500 });
  }
}
