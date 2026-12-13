export interface FramePolicyResult {
  embeddable: boolean;
  status: 'allowed' | 'blocked' | 'restricted';
  blockingHeader: string | null;
  reason: string;
  xFrameOptions: string | null;
  cspFrameAncestors: string | null;
}

export interface ViewportAnalysis {
  present: boolean;
  raw: string | null;
  hasDeviceWidth: boolean;
  initialScale: number | null;
  disablesZoom: boolean;
  fixedWidthPx: number | null;
  viewportFitCover: boolean;
  directives: Record<string, string>;
}

export interface HtmlResponsiveSignals {
  title: string | null;
  metaDescription: string | null;
  charset: string | null;
  lang: string | null;
  canonical: string | null;
  viewport: ViewportAnalysis;
  themeColor: string | null;
  hasManifest: boolean;
  hasAppleTouchIcon: boolean;
  hasResponsiveImages: boolean;
  hasInlineMediaOrContainerQueries: boolean;
}

export interface ResponsiveAuditCheck {
  id: string;
  label: string;
  category: 'security' | 'viewport' | 'accessibility' | 'seo' | 'pwa';
  status: 'pass' | 'warn' | 'fail' | 'info';
  detail: string;
  evidence?: string;
}

export interface ResponsiveAuditPayload {
  success: true;
  requestedUrl: string;
  finalUrl: string;
  httpStatus: number;
  contentType: string | null;
  methodUsed: string;
  responseTimeMs: number;
  bytesInspected: number;
  isHttps: boolean;
  hasHsts: boolean;
  redirectChain: Array<{ url: string; status: number; location: string }>;
  framePolicy: FramePolicyResult;
  signals: HtmlResponsiveSignals;
  score: number;
  checks: ResponsiveAuditCheck[];
}

function normalizeOrigin(originOrUrl: string): string {
  try {
    return new URL(originOrUrl).origin.toLowerCase();
  } catch {
    return originOrUrl.trim().toLowerCase().replace(/\/+$/, '');
  }
}

function matchesCspSource(token: string, viewerOrigin: string, targetOrigin: string): boolean {
  const clean = token.trim().toLowerCase();
  if (!clean || clean === "'none'") return false;
  if (clean === '*') return true;
  if (clean === "'self'") return viewerOrigin === targetOrigin;

  let viewerUrl: URL | null = null;
  try {
    viewerUrl = new URL(viewerOrigin);
  } catch {
    return false;
  }

  // Scheme source e.g. "https:"
  if (/^[a-z][a-z0-9+.-]*:$/.test(clean)) {
    return viewerUrl.protocol.toLowerCase() === clean;
  }

  // Host or origin source with optional wildcard subdomain e.g. "https://*.example.com", "*.example.com", "https://www.example.com"
  let expectedScheme: string | null = null;
  let hostPart = clean;
  const schemeMatch = clean.match(/^([a-z][a-z0-9+.-]*):\/\/(.*)$/);
  if (schemeMatch) {
    expectedScheme = `${schemeMatch[1]}:`;
    hostPart = schemeMatch[2];
  }

  // Strip path if any
  hostPart = hostPart.split('/')[0];
  let expectedPort: string | null = null;
  const portIdx = hostPart.lastIndexOf(':');
  if (portIdx > -1 && !hostPart.endsWith(']')) {
    expectedPort = hostPart.slice(portIdx + 1);
    hostPart = hostPart.slice(0, portIdx);
  }

  if (expectedScheme && viewerUrl.protocol.toLowerCase() !== expectedScheme) {
    return false;
  }
  if (expectedPort && expectedPort !== '*') {
    const actualPort = viewerUrl.port || (viewerUrl.protocol === 'https:' ? '443' : '80');
    if (actualPort !== expectedPort) return false;
  }

  const viewerHost = viewerUrl.hostname.toLowerCase();
  if (hostPart.startsWith('*.')) {
    const suffix = hostPart.slice(1); // ".example.com"
    return viewerHost.endsWith(suffix) && viewerHost.length > suffix.length;
  }
  return viewerHost === hostPart;
}

/**
 * Evaluates W3C CSP `frame-ancestors` (takes precedence over XFO in modern browsers)
 * and `X-Frame-Options` to determine whether a third-party viewer origin can iframe `targetOrigin`.
 */
export function analyzeFramePolicy(
  xFrameOptionsHeader: string | null,
  cspHeader: string | null,
  targetOriginRaw: string,
  viewerOriginRaw = 'https://www.nexuscalculator.net'
): FramePolicyResult {
  const xfo = xFrameOptionsHeader?.trim() || null;
  const targetOrigin = normalizeOrigin(targetOriginRaw);
  const viewerOrigin = normalizeOrigin(viewerOriginRaw);

  // Extract all `frame-ancestors` directives across comma-separated CSP headers
  const frameAncestorDirectives: string[] = [];
  if (cspHeader) {
    const policies = cspHeader.split(',');
    for (const policy of policies) {
      const directives = policy.split(';');
      for (const directive of directives) {
        const trimmed = directive.trim();
        if (/^frame-ancestors(?:\s|$)/i.test(trimmed)) {
          frameAncestorDirectives.push(trimmed);
        }
      }
    }
  }

  const cspFrameAncestors = frameAncestorDirectives.length > 0 ? frameAncestorDirectives.join(' ; ') : null;

  // Per CSP Level 3, if frame-ancestors is present, it supersedes X-Frame-Options.
  // If multiple CSP policies specify frame-ancestors, ALL of them must permit the viewer origin.
  if (frameAncestorDirectives.length > 0) {
    for (const dir of frameAncestorDirectives) {
      const tokens = dir
        .replace(/^frame-ancestors/i, '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);

      if (tokens.length === 0 || tokens.some((t) => t.toLowerCase() === "'none'")) {
        return {
          embeddable: false,
          status: 'blocked',
          blockingHeader: `Content-Security-Policy: ${dir}`,
          reason: `Target sends "${dir}", which blocks all iframe embedding as clickjacking protection.`,
          xFrameOptions: xfo,
          cspFrameAncestors,
        };
      }

      const permitted = tokens.some((token) => matchesCspSource(token, viewerOrigin, targetOrigin));
      if (!permitted) {
        return {
          embeddable: false,
          status: 'blocked',
          blockingHeader: `Content-Security-Policy: ${dir}`,
          reason: `Target restricts iframe framing via "${dir}", which does not permit external preview domains.`,
          xFrameOptions: xfo,
          cspFrameAncestors,
        };
      }
    }

    return {
      embeddable: true,
      status: 'allowed',
      blockingHeader: null,
      reason: `CSP "${cspFrameAncestors}" permits iframe embedding.`,
      xFrameOptions: xfo,
      cspFrameAncestors,
    };
  }

  // Fallback to X-Frame-Options when CSP frame-ancestors is absent
  if (xfo) {
    const tokens = xfo
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    for (const token of tokens) {
      const upper = token.toUpperCase();
      if (upper === 'DENY') {
        return {
          embeddable: false,
          status: 'blocked',
          blockingHeader: `X-Frame-Options: ${xfo}`,
          reason: 'Target sends "X-Frame-Options: DENY", blocking all cross-origin and same-origin iframes.',
          xFrameOptions: xfo,
          cspFrameAncestors: null,
        };
      }
      if (upper === 'SAMEORIGIN') {
        if (viewerOrigin !== targetOrigin) {
          return {
            embeddable: false,
            status: 'blocked',
            blockingHeader: `X-Frame-Options: ${xfo}`,
            reason: 'Target sends "X-Frame-Options: SAMEORIGIN", allowing framing only on its own origin.',
            xFrameOptions: xfo,
            cspFrameAncestors: null,
          };
        }
      }
      if (upper.startsWith('ALLOW-FROM')) {
        const allowed = token.slice(10).trim();
        if (normalizeOrigin(allowed) !== viewerOrigin) {
          return {
            embeddable: false,
            status: 'restricted',
            blockingHeader: `X-Frame-Options: ${xfo}`,
            reason: `Target sends legacy "${xfo}" (ignored by modern browsers and restricted to ${allowed || 'another origin'}).`,
            xFrameOptions: xfo,
            cspFrameAncestors: null,
          };
        }
      }
    }
  }

  return {
    embeddable: true,
    status: 'allowed',
    blockingHeader: null,
    reason: 'No X-Frame-Options or CSP frame-ancestors restrictions detected — iframe preview is allowed.',
    xFrameOptions: xfo,
    cspFrameAncestors: null,
  };
}

function decodeBasicEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseTagAttributes(attrStr: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(attrStr)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[key] = val;
  }
  return attrs;
}

export function parseViewportContent(raw: string | null): ViewportAnalysis {
  if (!raw || !raw.trim()) {
    return {
      present: false,
      raw: null,
      hasDeviceWidth: false,
      initialScale: null,
      disablesZoom: false,
      fixedWidthPx: null,
      viewportFitCover: false,
      directives: {},
    };
  }

  const directives: Record<string, string> = {};
  const parts = raw.split(/[,;]/);
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) {
      directives[trimmed.toLowerCase()] = '';
    } else {
      const k = trimmed.slice(0, eqIdx).trim().toLowerCase();
      const v = trimmed.slice(eqIdx + 1).trim().toLowerCase();
      if (k) directives[k] = v;
    }
  }

  const widthVal = directives['width'] || '';
  const hasDeviceWidth = widthVal === 'device-width';
  let fixedWidthPx: number | null = null;
  if (widthVal && !hasDeviceWidth) {
    const parsedW = Number(widthVal.replace(/px$/i, ''));
    if (Number.isFinite(parsedW) && parsedW > 0) {
      fixedWidthPx = Math.round(parsedW);
    }
  }

  const initialScaleRaw = directives['initial-scale'];
  const initialScaleNum = initialScaleRaw !== undefined ? Number(initialScaleRaw) : NaN;
  const initialScale = Number.isFinite(initialScaleNum) ? initialScaleNum : null;

  const userScalable = directives['user-scalable'];
  const maxScaleRaw = directives['maximum-scale'];
  const maxScaleNum = maxScaleRaw !== undefined ? Number(maxScaleRaw) : NaN;
  const disablesZoom =
    userScalable === 'no' ||
    userScalable === '0' ||
    userScalable === 'false' ||
    (Number.isFinite(maxScaleNum) && maxScaleNum > 0 && maxScaleNum < 2);

  const viewportFitCover = directives['viewport-fit'] === 'cover';

  return {
    present: true,
    raw: raw.trim(),
    hasDeviceWidth,
    initialScale,
    disablesZoom,
    fixedWidthPx,
    viewportFitCover,
    directives,
  };
}

/**
 * Extracts verified mobile-readiness, viewport, accessibility, SEO, and responsive markup
 * signals from an HTML document (or bounded `<head>` + top body chunk).
 */
export function parseHtmlResponsiveSignals(html: string): HtmlResponsiveSignals {
  // Remove comments and script blocks to prevent false positives
  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ');

  // Detect inline @media / @container inside <style> blocks
  let hasInlineMediaOrContainerQueries = false;
  const styleRegex = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let styleMatch: RegExpExecArray | null;
  while ((styleMatch = styleRegex.exec(cleaned)) !== null) {
    if (/@(?:media|container)\b/i.test(styleMatch[1])) {
      hasInlineMediaOrContainerQueries = true;
      break;
    }
  }

  const noStyles = cleaned.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');

  // <html lang="...">
  let lang: string | null = null;
  const htmlTagMatch = noStyles.match(/<html\b([^>]*)>/i);
  if (htmlTagMatch) {
    const htmlAttrs = parseTagAttributes(htmlTagMatch[1]);
    if (htmlAttrs['lang']?.trim()) lang = htmlAttrs['lang'].trim();
  }

  // <title>...</title>
  let title: string | null = null;
  const titleMatch = noStyles.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch && titleMatch[1].trim()) {
    title = decodeBasicEntities(titleMatch[1]);
  }

  // <meta ...> tags
  let viewportRaw: string | null = null;
  let metaDescription: string | null = null;
  let charset: string | null = null;
  let themeColor: string | null = null;

  const metaRegex = /<meta\b([^>]*?)\/?\s*>/gi;
  let metaMatch: RegExpExecArray | null;
  while ((metaMatch = metaRegex.exec(noStyles)) !== null) {
    const attrs = parseTagAttributes(metaMatch[1]);
    if (attrs['charset'] && !charset) {
      charset = attrs['charset'].trim().toUpperCase();
    }
    const httpEquiv = (attrs['http-equiv'] || '').toLowerCase();
    if (httpEquiv === 'content-type' && attrs['content'] && !charset) {
      const cs = attrs['content'].match(/charset\s*=\s*([^\s;]+)/i);
      if (cs) charset = cs[1].trim().toUpperCase();
    }
    const name = (attrs['name'] || '').toLowerCase();
    const content = attrs['content'];
    if (name === 'viewport' && content && viewportRaw === null) {
      viewportRaw = content.trim();
    } else if (name === 'description' && content && metaDescription === null) {
      metaDescription = decodeBasicEntities(content);
    } else if (name === 'theme-color' && content && themeColor === null) {
      themeColor = content.trim();
    }
  }

  // <link ...> tags
  let canonical: string | null = null;
  let hasManifest = false;
  let hasAppleTouchIcon = false;
  let hasMediaAttrStylesheet = false;

  const linkRegex = /<link\b([^>]*?)\/?\s*>/gi;
  let linkMatch: RegExpExecArray | null;
  while ((linkMatch = linkRegex.exec(noStyles)) !== null) {
    const attrs = parseTagAttributes(linkMatch[1]);
    const relTokens = (attrs['rel'] || '')
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (relTokens.includes('canonical') && attrs['href'] && !canonical) {
      canonical = attrs['href'].trim();
    }
    if (relTokens.includes('manifest')) {
      hasManifest = true;
    }
    if (relTokens.some((r) => r.startsWith('apple-touch-icon'))) {
      hasAppleTouchIcon = true;
    }
    if (relTokens.includes('stylesheet') && attrs['media'] && attrs['media'].toLowerCase() !== 'all') {
      hasMediaAttrStylesheet = true;
    }
  }

  // Responsive image primitives (<picture>, srcset=, sizes=)
  const hasResponsiveImages =
    /<picture\b/i.test(noStyles) ||
    /<(?:img|source)\b[^>]*\bsrcset\s*=/i.test(noStyles);

  return {
    title,
    metaDescription,
    charset,
    lang,
    canonical,
    viewport: parseViewportContent(viewportRaw),
    themeColor,
    hasManifest,
    hasAppleTouchIcon,
    hasResponsiveImages,
    hasInlineMediaOrContainerQueries: hasInlineMediaOrContainerQueries || hasMediaAttrStylesheet,
  };
}

export interface BuildChecksInput {
  isHttps: boolean;
  hasHsts: boolean;
  httpStatus: number;
  redirectCount: number;
  framePolicy: FramePolicyResult;
  signals: HtmlResponsiveSignals;
  isLocalSnippet?: boolean;
}

/**
 * Generates an honest, evidence-backed Mobile-Readiness & Accessibility audit checklist.
 * Never penalizes strict clickjacking headers (X-Frame-Options: DENY is good security!).
 */
export function buildResponsiveAuditChecks(input: BuildChecksInput): {
  score: number;
  checks: ResponsiveAuditCheck[];
} {
  const { isHttps, hasHsts, httpStatus, redirectCount, framePolicy, signals, isLocalSnippet } = input;
  const checks: ResponsiveAuditCheck[] = [];
  let earned = 0;
  let possible = 0;

  const addScoredCheck = (weight: number, item: ResponsiveAuditCheck) => {
    possible += weight;
    if (item.status === 'pass') earned += weight;
    else if (item.status === 'warn') earned += Math.round(weight * 0.5);
    checks.push(item);
  };

  // 1. HTTPS Transport (Live URLs only)
  if (!isLocalSnippet) {
    if (isHttps) {
      addScoredCheck(20, {
        id: 'https',
        label: 'HTTPS Transport Security',
        category: 'security',
        status: 'pass',
        detail: hasHsts
          ? `Served over HTTPS (HTTP ${httpStatus}) with HSTS enabled${redirectCount > 0 ? ` after ${redirectCount} redirect(s)` : ''}.`
          : `Served over HTTPS (HTTP ${httpStatus})${redirectCount > 0 ? ` after ${redirectCount} redirect(s)` : ''}.`,
        evidence: hasHsts ? 'HTTPS + Strict-Transport-Security' : 'HTTPS',
      });
    } else {
      addScoredCheck(20, {
        id: 'https',
        label: 'HTTPS Transport Security',
        category: 'security',
        status: 'fail',
        detail: 'Page is served over unencrypted HTTP. Modern browsers block mixed-content iframes and mark HTTP forms insecure.',
        evidence: 'HTTP (insecure)',
      });
    }
  }

  // 2. Viewport Meta Tag (Critical for Mobile-First Indexing)
  const vp = signals.viewport;
  if (!vp.present) {
    addScoredCheck(30, {
      id: 'viewport-meta',
      label: 'Mobile Viewport Meta Tag',
      category: 'viewport',
      status: 'fail',
      detail: 'Missing <meta name="viewport"> tag. Mobile browsers will synthesize a ~980px desktop canvas and shrink text down.',
      evidence: 'Not found in HTML <head>',
    });
  } else if (vp.fixedWidthPx !== null) {
    addScoredCheck(30, {
      id: 'viewport-meta',
      label: 'Mobile Viewport Meta Tag',
      category: 'viewport',
      status: 'fail',
      detail: `Viewport declares a fixed width (${vp.fixedWidthPx}px) instead of width=device-width, breaking responsive breakpoints.`,
      evidence: vp.raw || undefined,
    });
  } else if (!vp.hasDeviceWidth) {
    addScoredCheck(30, {
      id: 'viewport-meta',
      label: 'Mobile Viewport Meta Tag',
      category: 'viewport',
      status: 'warn',
      detail: 'Viewport meta tag is present but omits width=device-width. Add width=device-width, initial-scale=1 for reliable CSS pixels.',
      evidence: vp.raw || undefined,
    });
  } else {
    addScoredCheck(30, {
      id: 'viewport-meta',
      label: 'Mobile Viewport Meta Tag',
      category: 'viewport',
      status: 'pass',
      detail: `Properly configures width=device-width${vp.initialScale !== null ? ` with initial-scale=${vp.initialScale}` : ''}${vp.viewportFitCover ? ' and viewport-fit=cover' : ''}.`,
      evidence: vp.raw || undefined,
    });
  }

  // 3. WCAG 1.4.4 Pinch-to-Zoom Accessibility
  if (!vp.present) {
    addScoredCheck(20, {
      id: 'wcag-zoom',
      label: 'Pinch-to-Zoom Scaling (WCAG 1.4.4)',
      category: 'accessibility',
      status: 'warn',
      detail: 'No viewport meta tag to inspect scaling directives; add width=device-width, initial-scale=1 without user-scalable=no.',
    });
  } else if (vp.disablesZoom) {
    addScoredCheck(20, {
      id: 'wcag-zoom',
      label: 'Pinch-to-Zoom Scaling (WCAG 1.4.4)',
      category: 'accessibility',
      status: 'fail',
      detail: 'Viewport restricts pinch-zoom via user-scalable=no or maximum-scale < 2, violating WCAG 2.1 SC 1.4.4 (Resize Text).',
      evidence: vp.raw || undefined,
    });
  } else {
    addScoredCheck(20, {
      id: 'wcag-zoom',
      label: 'Pinch-to-Zoom Scaling (WCAG 1.4.4)',
      category: 'accessibility',
      status: 'pass',
      detail: 'Does not block pinch-to-zoom (no user-scalable=no or maximum-scale=1 lock detected).',
      evidence: vp.raw || undefined,
    });
  }

  // 4. Document Language & UTF-8 Encoding
  const hasLang = Boolean(signals.lang);
  const hasUtf8 = signals.charset === 'UTF-8' || signals.charset === 'UTF8';
  if (hasLang && hasUtf8) {
    addScoredCheck(15, {
      id: 'lang-charset',
      label: 'Document Language & UTF-8 Charset',
      category: 'accessibility',
      status: 'pass',
      detail: `Declares lang="${signals.lang}" for mobile screen readers and ${signals.charset} text encoding.`,
      evidence: `<html lang="${signals.lang}"> · ${signals.charset}`,
    });
  } else if (hasLang || hasUtf8) {
    addScoredCheck(15, {
      id: 'lang-charset',
      label: 'Document Language & UTF-8 Charset',
      category: 'accessibility',
      status: 'warn',
      detail: !hasLang
        ? `UTF-8 charset is set, but <html lang="..."> is missing (needed by screen readers & translation).`
        : `<html lang="${signals.lang}"> is set, but <meta charset="UTF-8"> was not detected in the top head chunk.`,
      evidence: `lang=${signals.lang ?? 'missing'} · charset=${signals.charset ?? 'missing'}`,
    });
  } else {
    addScoredCheck(15, {
      id: 'lang-charset',
      label: 'Document Language & UTF-8 Charset',
      category: 'accessibility',
      status: 'fail',
      detail: 'Both <html lang="..."> and <meta charset="UTF-8"> are missing in the inspected document head.',
    });
  }

  // 5. Mobile SEO Basics (Title + Description + Canonical)
  const seoHits = [Boolean(signals.title), Boolean(signals.metaDescription), Boolean(signals.canonical)].filter(Boolean).length;
  if (seoHits === 3) {
    addScoredCheck(15, {
      id: 'mobile-seo',
      label: 'Mobile-First Indexing Metadata',
      category: 'seo',
      status: 'pass',
      detail: 'Page declares <title>, meta description, and canonical URL for single-URL mobile-first indexing.',
      evidence: signals.title ? signals.title.slice(0, 70) : undefined,
    });
  } else if (seoHits >= 1) {
    const missing: string[] = [];
    if (!signals.title) missing.push('<title>');
    if (!signals.metaDescription) missing.push('meta description');
    if (!signals.canonical && !isLocalSnippet) missing.push('canonical link');
    addScoredCheck(15, {
      id: 'mobile-seo',
      label: 'Mobile-First Indexing Metadata',
      category: 'seo',
      status: missing.length === 0 ? 'pass' : 'warn',
      detail:
        missing.length === 0
          ? 'Core title and description tags are present.'
          : `Missing ${missing.join(', ')} in the inspected HTML head.`,
      evidence: signals.title ? signals.title.slice(0, 70) : undefined,
    });
  } else {
    addScoredCheck(15, {
      id: 'mobile-seo',
      label: 'Mobile-First Indexing Metadata',
      category: 'seo',
      status: 'fail',
      detail: 'No <title>, meta description, or canonical tag detected in the HTML head.',
    });
  }

  // 6. Informational — Iframe Framing Policy (never hurts Mobile-Readiness score!)
  if (!isLocalSnippet) {
    checks.push({
      id: 'iframe-policy',
      label: 'Iframe Embedding Policy (XFO / CSP)',
      category: 'security',
      status: framePolicy.embeddable ? 'pass' : 'info',
      detail: framePolicy.embeddable
        ? framePolicy.reason
        : `${framePolicy.reason} Use the "Sized Popout Window" button to inspect this URL at exact device dimensions.`,
      evidence: framePolicy.blockingHeader || 'No blocking frame headers',
    });
  }

  // 7. Informational — Mobile UX & PWA Signals
  const pwaSignals: string[] = [];
  if (signals.themeColor) pwaSignals.push(`theme-color (${signals.themeColor})`);
  if (signals.hasAppleTouchIcon) pwaSignals.push('apple-touch-icon');
  if (signals.hasManifest) pwaSignals.push('web manifest');
  if (signals.hasResponsiveImages) pwaSignals.push('responsive srcset/picture');
  if (signals.hasInlineMediaOrContainerQueries) pwaSignals.push('CSS @media/@container');

  checks.push({
    id: 'mobile-signals',
    label: 'Mobile UX & Responsive Signals',
    category: 'pwa',
    status: pwaSignals.length > 0 ? 'pass' : 'info',
    detail:
      pwaSignals.length > 0
        ? `Detected mobile enhancements: ${pwaSignals.join(', ')}.`
        : 'No theme-color, apple-touch-icon, manifest, or inline srcset/media tags found in the initial HTML chunk (external CSS stylesheets are not fetched).',
    evidence: pwaSignals.length > 0 ? `${pwaSignals.length} signal(s) found` : 'Basic HTML head',
  });

  const score = possible > 0 ? Math.round((earned / possible) * 100) : 100;
  return { score, checks };
}
