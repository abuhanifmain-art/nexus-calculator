import { NextRequest, NextResponse } from '../../../nextCompat';
import { lookupAllIps } from '../../../../lib/utils/dohLookup';
import {
  analyzeFramePolicy,
  buildResponsiveAuditChecks,
  parseHtmlResponsiveSignals,
  ResponsiveAuditPayload,
} from '../../../../lib/utils/responsiveAudit';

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
const MAX_HTML_BYTES = 32 * 1024; // Bounded 32 KB <head> + top-body inspection

const SAME_ZONE_HOSTS = new Set(['www.nexuscalculator.net', 'nexuscalculator.net']);
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

const REQUEST_HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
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

  // Block raw private IPs directly before DNS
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
    // Return bytes captured before stream abort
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
    const viewerOrigin = req.headers.get('origin') || 'https://www.nexuscalculator.net';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    const redirectChain: RedirectHop[] = [];
    let response: Response | null = null;
    let methodUsed = 'Edge GET (<=32KB Head)';
    let htmlBytes: Uint8Array = new Uint8Array(0);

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

        // Same-zone Cloudflare Worker self-fetch protection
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
            const assetRes = await env.ASSETS.fetch(new Request(parsed.toString(), { method: 'GET' }));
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
            htmlBytes = await readUpToBytes(assetRes, MAX_HTML_BYTES);
            break;
          }
        }

        const res = await fetch(currentUrl, {
          method: 'GET',
          headers: REQUEST_HEADERS,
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
        htmlBytes = await readUpToBytes(res, MAX_HTML_BYTES);
        break;
      }
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response) {
      return NextResponse.json({ success: false, error: 'No response received from target server.' }, { status: 502 });
    }

    const finalParsed = new URL(currentUrl);
    const contentType = response.headers.get('content-type');
    const xFrameOptions = response.headers.get('x-frame-options');
    const cspHeader = response.headers.get('content-security-policy');
    const hasHsts = Boolean(response.headers.get('strict-transport-security'));
    const isHttps = finalParsed.protocol === 'https:';

    const framePolicy = analyzeFramePolicy(xFrameOptions, cspHeader, finalParsed.origin, viewerOrigin);

    const decodedHtml = new TextDecoder('utf-8', { fatal: false }).decode(htmlBytes);
    const signals = parseHtmlResponsiveSignals(decodedHtml);

    const { score, checks } = buildResponsiveAuditChecks({
      isHttps,
      hasHsts,
      httpStatus: response.status,
      redirectCount: redirectChain.length,
      framePolicy,
      signals,
    });

    const payload: ResponsiveAuditPayload = {
      success: true,
      requestedUrl,
      finalUrl: currentUrl,
      httpStatus: response.status,
      contentType,
      methodUsed,
      responseTimeMs: Date.now() - startedAt,
      bytesInspected: htmlBytes.byteLength,
      isHttps,
      hasHsts,
      redirectChain,
      framePolicy,
      signals,
      score,
      checks,
    };

    return NextResponse.json(payload);
  } catch (err: unknown) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    const message = isAbort
      ? 'Target server timed out after 7 seconds.'
      : err instanceof Error
        ? err.message
        : 'Audit request failed.';
    return NextResponse.json({ success: false, error: message }, { status: isAbort ? 504 : 500 });
  }
}
