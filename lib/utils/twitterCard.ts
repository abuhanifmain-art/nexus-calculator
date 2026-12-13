export type TwitterCardType = 'summary' | 'summary_large_image' | 'app' | 'player';
export type OgType = 'website' | 'article' | 'product' | 'video.other';
export type CodeExportFormat = 'html' | 'nextjs' | 'nuxt' | 'helmet' | 'json';

export interface TwitterCardState {
  cardType: TwitterCardType;
  title: string;
  description: string;
  url: string;
  image: string;
  imageAlt: string;
  imageWidth: string;
  imageHeight: string;
  site: string;
  creator: string;
  // App card fields (full X spec)
  appCountry: string;
  appNameIphone: string;
  appIdIphone: string;
  appUrlIphone: string;
  appNameIpad: string;
  appIdIpad: string;
  appUrlIpad: string;
  appNameGooglePlay: string;
  appIdGooglePlay: string;
  appUrlGooglePlay: string;
  // Player card fields (full X spec)
  playerUrl: string;
  playerWidth: string;
  playerHeight: string;
  playerStream: string;
  playerStreamContentType: string;
  // Open Graph Sync
  syncOg: boolean;
  ogType: OgType;
  ogSiteName: string;
}

export interface ImageMetrics {
  width: number;
  height: number;
  aspectRatio: number;
  fileSizeBytes?: number;
  mimeType?: string;
  source: 'upload' | 'url';
}

export interface ValidationItem {
  id: string;
  type: 'success' | 'warn' | 'error' | 'info';
  msg: string;
  tip?: string;
  badge?: string;
}

export interface QualityReport {
  score: number;
  checklist: ValidationItem[];
  ogFallbackMap: Array<{
    field: string;
    twitterTag: string;
    ogFallbackTag: string;
    status: 'explicit' | 'og-synced' | 'missing';
    effectiveValue: string;
  }>;
}

export interface ParsedRemoteCardData {
  rawTwitterTags: Record<string, string>;
  rawOgTags: Record<string, string>;
  nonStandardPropertyTwitterTags: string[];
  htmlTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  resolved: {
    cardType: TwitterCardType | null;
    title: { value: string; source: 'twitter:title' | 'og:title' | 'title' | 'missing' };
    description: { value: string; source: 'twitter:description' | 'og:description' | 'meta:description' | 'missing' };
    image: { value: string; source: 'twitter:image' | 'og:image' | 'missing' };
    imageAlt: { value: string; source: 'twitter:image:alt' | 'og:image:alt' | 'missing' };
    url: { value: string; source: 'og:url' | 'canonical' | 'final-url' };
    site: string;
    creator: string;
  };
  suggestedState: TwitterCardState;
}

export interface RemoteInspectPayload {
  success: true;
  requestedUrl: string;
  finalUrl: string;
  httpStatus: number;
  contentType: string | null;
  methodUsed: string;
  responseTimeMs: number;
  bytesInspected: number;
  redirectChain: Array<{ url: string; status: number; location: string }>;
  parsed: ParsedRemoteCardData;
  audit: QualityReport;
}

export const EMPTY_TWITTER_CARD_STATE: TwitterCardState = {
  cardType: 'summary_large_image',
  title: '',
  description: '',
  url: '',
  image: '',
  imageAlt: '',
  imageWidth: '',
  imageHeight: '',
  site: '',
  creator: '',
  appCountry: '',
  appNameIphone: '',
  appIdIphone: '',
  appUrlIphone: '',
  appNameIpad: '',
  appIdIpad: '',
  appUrlIpad: '',
  appNameGooglePlay: '',
  appIdGooglePlay: '',
  appUrlGooglePlay: '',
  playerUrl: '',
  playerWidth: '',
  playerHeight: '',
  playerStream: '',
  playerStreamContentType: '',
  syncOg: true,
  ogType: 'website',
  ogSiteName: '',
};

export const TWITTER_CARD_PRESETS: Array<{
  id: string;
  label: string;
  tagline: string;
  state: Partial<TwitterCardState>;
}> = [
  {
    id: 'saas',
    label: 'SaaS Launch',
    tagline: 'Large Image (1200×628)',
    state: {
      cardType: 'summary_large_image',
      title: 'MetricsFlow — Real-Time Edge Analytics for Engineering Teams',
      description: 'Monitor Core Web Vitals, API latency, and conversion funnels in sub-50ms with zero third-party cookies. Free tier up to 100k events/mo.',
      url: 'https://metricsflow.example.com/launch',
      image: 'https://placehold.co/1200x628/0f172a/34d399.png?text=MetricsFlow+2.0',
      imageAlt: 'MetricsFlow real-time edge analytics dashboard with latency graphs',
      imageWidth: '1200',
      imageHeight: '628',
      site: '@metricsflow',
      creator: '@alexdev',
      syncOg: true,
      ogType: 'website',
      ogSiteName: 'MetricsFlow',
    },
  },
  {
    id: 'blog',
    label: 'Engineering Blog',
    tagline: 'Article + Author',
    state: {
      cardType: 'summary_large_image',
      title: 'Zero-Downtime PostgreSQL Migrations at 50k Writes/Sec',
      description: 'A step-by-step production playbook covering expand-contract schemas, lock_timeout guards, and concurrent index creation without blocking traffic.',
      url: 'https://engineering.example.com/postgres-zero-downtime',
      image: 'https://placehold.co/1200x628/1e293b/38bdf8.png?text=Zero-Downtime+Postgres',
      imageAlt: 'Diagram illustrating expand-and-contract PostgreSQL migration phases',
      imageWidth: '1200',
      imageHeight: '628',
      site: '@engblog',
      creator: '@janedoedev',
      syncOg: true,
      ogType: 'article',
      ogSiteName: 'Engineering Blog',
    },
  },
  {
    id: 'summary',
    label: 'Docs / Profile',
    tagline: 'Square Summary (1:1)',
    state: {
      cardType: 'summary',
      title: 'Alex Rivera — Staff Frontend Architect & Design Systems',
      description: 'Writing about accessible web components, WebAssembly image pipelines, and high-craft developer tools.',
      url: 'https://alexrivera.example.dev',
      image: 'https://placehold.co/600x600/1e1b4b/c084fc.png?text=AR',
      imageAlt: 'Alex Rivera studio monogram avatar',
      imageWidth: '600',
      imageHeight: '600',
      site: '@alexriveradev',
      creator: '@alexriveradev',
      syncOg: true,
      ogType: 'website',
      ogSiteName: 'Alex Rivera',
    },
  },
  {
    id: 'app',
    label: 'Mobile App Card',
    tagline: 'iOS + Google Play',
    state: {
      cardType: 'app',
      title: 'FocusPulse — Offline Pomodoro & Deep Work Timer',
      description: 'Block distractions, track weekly focus streaks, and sync sessions securely across iPhone, iPad, and Android.',
      url: 'https://focuspulse.example.app',
      site: '@focuspulseapp',
      creator: '@focuspulseapp',
      appCountry: 'US',
      appNameIphone: 'FocusPulse Timer',
      appIdIphone: '1589234011',
      appUrlIphone: 'focuspulse://start',
      appNameIpad: 'FocusPulse HD',
      appIdIpad: '1589234011',
      appUrlIpad: 'focuspulse://start',
      appNameGooglePlay: 'FocusPulse: Deep Work',
      appIdGooglePlay: 'app.focuspulse.timer',
      appUrlGooglePlay: 'focuspulse://start',
      syncOg: false,
      ogType: 'website',
      ogSiteName: 'FocusPulse',
    },
  },
  {
    id: 'player',
    label: 'Video / Podcast Player',
    tagline: 'HTTPS Embed Player',
    state: {
      cardType: 'player',
      title: 'Episode 42: Inside Cloudflare Workers & Edge Caching',
      description: 'Listen directly in the X timeline as we break down V8 isolates, stale-while-revalidate headers, and zero-cold-start APIs.',
      url: 'https://podcast.example.fm/episodes/42',
      image: 'https://placehold.co/1280x720/09090b/10b981.png?text=Episode+42+Player',
      imageAlt: 'Episode 42 audio waveform poster graphic',
      imageWidth: '1280',
      imageHeight: '720',
      site: '@edgecastfm',
      creator: '@hostdev',
      playerUrl: 'https://podcast.example.fm/embed/42',
      playerWidth: '640',
      playerHeight: '360',
      playerStream: 'https://cdn.example.fm/episodes/42.mp4',
      playerStreamContentType: 'video/mp4',
      syncOg: true,
      ogType: 'video.other',
      ogSiteName: 'EdgeCast FM',
    },
  },
];

export function createStarterTwitterCardState(): TwitterCardState {
  return {
    ...EMPTY_TWITTER_CARD_STATE,
    ...TWITTER_CARD_PRESETS[0].state,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// STRICT ESCAPING & URL / HANDLE HELPERS
// ─────────────────────────────────────────────────────────────────────────────

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\r?\n/g, ' ')
    .trim();
}

export function extractDomainName(urlString: string): string {
  if (!urlString.trim()) return 'example.com';
  try {
    const parsed = new URL(urlString.trim());
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return (
      urlString
        .trim()
        .replace(/^https?:\/\//i, '')
        .split('/')[0]
        .replace(/^www\./i, '') || 'example.com'
    );
  }
}

export function isValidHttpsUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'https:' && Boolean(u.hostname);
  } catch {
    return false;
  }
}

export function isValidHttpOrHttpsUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return (u.protocol === 'https:' || u.protocol === 'http:') && Boolean(u.hostname);
  } catch {
    return false;
  }
}

export function isLikelySvgUrl(urlStr: string): boolean {
  const clean = urlStr.trim().toLowerCase();
  if (!clean) return false;
  if (/\.svg(?:$|[?#])/i.test(clean)) return true;
  if (clean.startsWith('data:image/svg')) return true;
  // placehold.co without raster format extension defaults to image/svg+xml
  if (/^https?:\/\/placehold\.co\/\d+x\d+(?:\/[^.?#]+)*(?:$|\?)/i.test(clean) && !/\.(?:png|jpg|jpeg|webp|gif)(?:$|\?)/i.test(clean)) {
    return true;
  }
  return false;
}

export function isValidXHandle(handle: string): boolean {
  return /^@[A-Za-z0-9_]{1,15}$/.test(handle.trim());
}

export function sanitizeFilenameSegment(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'export';
}

// ─────────────────────────────────────────────────────────────────────────────
// 5 ESCAPED CODE COMPILERS (HTML, NEXT.JS APP ROUTER, NUXT, REACT HELMET, JSON)
// ─────────────────────────────────────────────────────────────────────────────

export function generateHtmlMetaTags(fields: TwitterCardState): string {
  const lines: string[] = [];
  const pushName = (name: string, val: string) => {
    const v = val.trim();
    if (v) lines.push(`<meta name="${name}" content="${escapeHtmlAttr(v)}" />`);
  };
  const pushProp = (prop: string, val: string) => {
    const v = val.trim();
    if (v) lines.push(`<meta property="${prop}" content="${escapeHtmlAttr(v)}" />`);
  };

  lines.push('<!-- X (Twitter) Card Meta Tags -->');
  pushName('twitter:card', fields.cardType);
  pushName('twitter:site', fields.site);
  pushName('twitter:creator', fields.creator);
  pushName('twitter:title', fields.title);
  pushName('twitter:description', fields.description);

  // Only emit twitter:image for non-app cards (App Cards pull store artwork automatically)
  if (fields.cardType !== 'app') {
    pushName('twitter:image', fields.image);
    pushName('twitter:image:alt', fields.imageAlt);
  }

  if (fields.cardType === 'app') {
    pushName('twitter:app:country', fields.appCountry);
    pushName('twitter:app:name:iphone', fields.appNameIphone);
    pushName('twitter:app:id:iphone', fields.appIdIphone);
    pushName('twitter:app:url:iphone', fields.appUrlIphone);
    pushName('twitter:app:name:ipad', fields.appNameIpad);
    pushName('twitter:app:id:ipad', fields.appIdIpad);
    pushName('twitter:app:url:ipad', fields.appUrlIpad);
    pushName('twitter:app:name:googleplay', fields.appNameGooglePlay);
    pushName('twitter:app:id:googleplay', fields.appIdGooglePlay);
    pushName('twitter:app:url:googleplay', fields.appUrlGooglePlay);
  }

  if (fields.cardType === 'player') {
    pushName('twitter:player', fields.playerUrl);
    pushName('twitter:player:width', fields.playerWidth);
    pushName('twitter:player:height', fields.playerHeight);
    pushName('twitter:player:stream', fields.playerStream);
    pushName('twitter:player:stream:content_type', fields.playerStreamContentType);
  }

  if (fields.syncOg) {
    lines.push('');
    lines.push('<!-- Open Graph Tags (Facebook, LinkedIn, Slack, Discord & X Fallback) -->');
    pushProp('og:type', fields.ogType || 'website');
    pushProp('og:site_name', fields.ogSiteName);
    pushProp('og:url', fields.url);
    pushProp('og:title', fields.title);
    pushProp('og:description', fields.description);
    if (fields.cardType !== 'app') {
      pushProp('og:image', fields.image);
      pushProp('og:image:alt', fields.imageAlt);
      if (fields.image.trim() && fields.imageWidth.trim()) pushProp('og:image:width', fields.imageWidth);
      if (fields.image.trim() && fields.imageHeight.trim()) pushProp('og:image:height', fields.imageHeight);
    }
  }

  return lines.join('\n');
}

export function generateNextJsMetadata(fields: TwitterCardState): string {
  const twitterObj: Record<string, unknown> = {
    card: fields.cardType,
  };
  if (fields.title.trim()) twitterObj.title = fields.title.trim();
  if (fields.description.trim()) twitterObj.description = fields.description.trim();
  if (fields.site.trim()) twitterObj.site = fields.site.trim();
  if (fields.creator.trim()) twitterObj.creator = fields.creator.trim();

  if (fields.cardType !== 'app' && fields.image.trim()) {
    const imgObj: Record<string, unknown> = { url: fields.image.trim() };
    if (fields.imageAlt.trim()) imgObj.alt = fields.imageAlt.trim();
    if (Number(fields.imageWidth) > 0) imgObj.width = Number(fields.imageWidth);
    if (Number(fields.imageHeight) > 0) imgObj.height = Number(fields.imageHeight);
    twitterObj.images = [imgObj];
  }

  if (fields.cardType === 'app') {
    const appObj: Record<string, unknown> = {
      name: fields.appNameIphone.trim() || fields.appNameGooglePlay.trim() || fields.title.trim() || 'My App',
      id: {
        ...(fields.appIdIphone.trim() ? { iphone: fields.appIdIphone.trim() } : {}),
        ...(fields.appIdIpad.trim() ? { ipad: fields.appIdIpad.trim() } : {}),
        ...(fields.appIdGooglePlay.trim() ? { googleplay: fields.appIdGooglePlay.trim() } : {}),
      },
    };
    const urls: Record<string, string> = {};
    if (fields.appUrlIphone.trim()) urls.iphone = fields.appUrlIphone.trim();
    if (fields.appUrlIpad.trim()) urls.ipad = fields.appUrlIpad.trim();
    if (fields.appUrlGooglePlay.trim()) urls.googleplay = fields.appUrlGooglePlay.trim();
    if (Object.keys(urls).length > 0) appObj.url = urls;
    twitterObj.app = appObj;
  }

  if (fields.cardType === 'player' && fields.playerUrl.trim()) {
    twitterObj.players = [
      {
        playerUrl: fields.playerUrl.trim(),
        streamUrl: fields.playerStream.trim() || fields.playerUrl.trim(),
        width: Number(fields.playerWidth) || 640,
        height: Number(fields.playerHeight) || 360,
      },
    ];
  }

  const rootObj: Record<string, unknown> = {};
  if (fields.title.trim()) rootObj.title = fields.title.trim();
  if (fields.description.trim()) rootObj.description = fields.description.trim();

  if (fields.syncOg) {
    const ogObj: Record<string, unknown> = {
      type: fields.ogType || 'website',
    };
    if (fields.ogSiteName.trim()) ogObj.siteName = fields.ogSiteName.trim();
    if (fields.url.trim()) ogObj.url = fields.url.trim();
    if (fields.title.trim()) ogObj.title = fields.title.trim();
    if (fields.description.trim()) ogObj.description = fields.description.trim();
    if (fields.cardType !== 'app' && fields.image.trim()) {
      const imgObj: Record<string, unknown> = { url: fields.image.trim() };
      if (fields.imageAlt.trim()) imgObj.alt = fields.imageAlt.trim();
      if (Number(fields.imageWidth) > 0) imgObj.width = Number(fields.imageWidth);
      if (Number(fields.imageHeight) > 0) imgObj.height = Number(fields.imageHeight);
      ogObj.images = [imgObj];
    }
    rootObj.openGraph = ogObj;
  }

  rootObj.twitter = twitterObj;

  if (fields.cardType === 'app' && fields.appCountry.trim()) {
    rootObj.other = { 'twitter:app:country': fields.appCountry.trim().toUpperCase() };
  }

  return `import type { Metadata } from 'next';\n\nexport const metadata: Metadata = ${JSON.stringify(rootObj, null, 2)};`;
}

export function generateNuxtSeoMeta(fields: TwitterCardState): string {
  const entries: Record<string, string | number> = {
    twitterCard: fields.cardType,
  };
  if (fields.title.trim()) entries.twitterTitle = fields.title.trim();
  if (fields.description.trim()) entries.twitterDescription = fields.description.trim();
  if (fields.site.trim()) entries.twitterSite = fields.site.trim();
  if (fields.creator.trim()) entries.twitterCreator = fields.creator.trim();
  if (fields.cardType !== 'app' && fields.image.trim()) entries.twitterImage = fields.image.trim();
  if (fields.cardType !== 'app' && fields.imageAlt.trim()) entries.twitterImageAlt = fields.imageAlt.trim();

  if (fields.cardType === 'app') {
    if (fields.appCountry.trim()) entries.twitterAppCountry = fields.appCountry.trim().toUpperCase();
    if (fields.appNameIphone.trim()) entries.twitterAppNameIphone = fields.appNameIphone.trim();
    if (fields.appIdIphone.trim()) entries.twitterAppIdIphone = fields.appIdIphone.trim();
    if (fields.appUrlIphone.trim()) entries.twitterAppUrlIphone = fields.appUrlIphone.trim();
    if (fields.appNameGooglePlay.trim()) entries.twitterAppNameGoogleplay = fields.appNameGooglePlay.trim();
    if (fields.appIdGooglePlay.trim()) entries.twitterAppIdGoogleplay = fields.appIdGooglePlay.trim();
    if (fields.appUrlGooglePlay.trim()) entries.twitterAppUrlGoogleplay = fields.appUrlGooglePlay.trim();
  }

  if (fields.cardType === 'player') {
    if (fields.playerUrl.trim()) entries.twitterPlayer = fields.playerUrl.trim();
    if (Number(fields.playerWidth) > 0) entries.twitterPlayerWidth = Number(fields.playerWidth);
    if (Number(fields.playerHeight) > 0) entries.twitterPlayerHeight = Number(fields.playerHeight);
    if (fields.playerStream.trim()) entries.twitterPlayerStream = fields.playerStream.trim();
  }

  if (fields.syncOg) {
    entries.ogType = fields.ogType || 'website';
    if (fields.ogSiteName.trim()) entries.ogSiteName = fields.ogSiteName.trim();
    if (fields.url.trim()) entries.ogUrl = fields.url.trim();
    if (fields.title.trim()) entries.ogTitle = fields.title.trim();
    if (fields.description.trim()) entries.ogDescription = fields.description.trim();
    if (fields.cardType !== 'app' && fields.image.trim()) entries.ogImage = fields.image.trim();
    if (fields.cardType !== 'app' && fields.imageAlt.trim()) entries.ogImageAlt = fields.imageAlt.trim();
  }

  return `// Nuxt 3 / Vue (@unhead/vue)\nuseSeoMeta(${JSON.stringify(entries, null, 2)});`;
}

export function generateReactHelmetCode(fields: TwitterCardState): string {
  const tags: Array<{ attr: 'name' | 'property'; key: string; val: string }> = [];
  const add = (attr: 'name' | 'property', key: string, val: string) => {
    if (val.trim()) tags.push({ attr, key, val: val.trim() });
  };

  add('name', 'twitter:card', fields.cardType);
  add('name', 'twitter:site', fields.site);
  add('name', 'twitter:creator', fields.creator);
  add('name', 'twitter:title', fields.title);
  add('name', 'twitter:description', fields.description);

  if (fields.cardType !== 'app') {
    add('name', 'twitter:image', fields.image);
    add('name', 'twitter:image:alt', fields.imageAlt);
  }
  if (fields.cardType === 'app') {
    add('name', 'twitter:app:country', fields.appCountry);
    add('name', 'twitter:app:name:iphone', fields.appNameIphone);
    add('name', 'twitter:app:id:iphone', fields.appIdIphone);
    add('name', 'twitter:app:url:iphone', fields.appUrlIphone);
    add('name', 'twitter:app:name:ipad', fields.appNameIpad);
    add('name', 'twitter:app:id:ipad', fields.appIdIpad);
    add('name', 'twitter:app:url:ipad', fields.appUrlIpad);
    add('name', 'twitter:app:name:googleplay', fields.appNameGooglePlay);
    add('name', 'twitter:app:id:googleplay', fields.appIdGooglePlay);
    add('name', 'twitter:app:url:googleplay', fields.appUrlGooglePlay);
  }
  if (fields.cardType === 'player') {
    add('name', 'twitter:player', fields.playerUrl);
    add('name', 'twitter:player:width', fields.playerWidth);
    add('name', 'twitter:player:height', fields.playerHeight);
    add('name', 'twitter:player:stream', fields.playerStream);
    add('name', 'twitter:player:stream:content_type', fields.playerStreamContentType);
  }
  if (fields.syncOg) {
    add('property', 'og:type', fields.ogType || 'website');
    add('property', 'og:site_name', fields.ogSiteName);
    add('property', 'og:url', fields.url);
    add('property', 'og:title', fields.title);
    add('property', 'og:description', fields.description);
    if (fields.cardType !== 'app') {
      add('property', 'og:image', fields.image);
      add('property', 'og:image:alt', fields.imageAlt);
      if (fields.image.trim() && fields.imageWidth.trim()) add('property', 'og:image:width', fields.imageWidth);
      if (fields.image.trim() && fields.imageHeight.trim()) add('property', 'og:image:height', fields.imageHeight);
    }
  }

  const jsxMetaLines = tags
    .map((t) => `      <meta ${t.attr}=${JSON.stringify(t.key)} content=${JSON.stringify(t.val)} />`)
    .join('\n');

  return `import React from 'react';\nimport { Helmet } from 'react-helmet-async';\n\nexport function SocialMetaHead() {\n  return (\n    <Helmet>\n${jsxMetaLines}\n    </Helmet>\n  );\n}`;
}

export function compileTwitterCardExport(fields: TwitterCardState, format: CodeExportFormat): string {
  switch (format) {
    case 'html':
      return generateHtmlMetaTags(fields);
    case 'nextjs':
      return generateNextJsMetadata(fields);
    case 'nuxt':
      return generateNuxtSeoMeta(fields);
    case 'helmet':
      return generateReactHelmetCode(fields);
    case 'json':
      return JSON.stringify(fields, null, 2);
  }
}

export function getExportFormatMeta(format: CodeExportFormat): { ext: string; mime: string } {
  switch (format) {
    case 'html':
      return { ext: 'html', mime: 'text/html;charset=utf-8' };
    case 'nextjs':
    case 'nuxt':
      return { ext: 'ts', mime: 'text/plain;charset=utf-8' };
    case 'helmet':
      return { ext: 'tsx', mime: 'text/plain;charset=utf-8' };
    case 'json':
      return { ext: 'json', mime: 'application/json;charset=utf-8' };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ACCURATE 100-POINT X / TWITTERBOT CARD VALIDATOR
// ─────────────────────────────────────────────────────────────────────────────

export function analyzeTwitterCard(
  fields: TwitterCardState,
  imageMetrics?: ImageMetrics | null
): QualityReport {
  let earned = 0;
  let possible = 0;
  const checklist: ValidationItem[] = [];

  const addScored = (weight: number, ratio: number, item: ValidationItem) => {
    possible += weight;
    earned += Math.round(weight * Math.max(0, Math.min(1, ratio)));
    checklist.push(item);
  };

  // 1) Title (20 pts)
  const titleLen = fields.title.trim().length;
  if (titleLen === 0) {
    addScored(20, 0, {
      id: 'title',
      type: 'error',
      msg: 'Missing twitter:title.',
      tip: 'Add a clear headline (<= 70 chars) so X renders an engaging card title.',
      badge: 'Required',
    });
  } else if (titleLen <= 70) {
    addScored(20, 1, {
      id: 'title',
      type: 'success',
      msg: `Headline length optimal (${titleLen}/70 chars).`,
      badge: `${titleLen}/70`,
    });
  } else {
    addScored(20, 0.5, {
      id: 'title',
      type: 'warn',
      msg: `Title is ${titleLen} chars (exceeds 70-char X limit).`,
      tip: 'X truncates long headlines with an ellipsis on mobile and desktop feeds.',
      badge: `${titleLen}/70`,
    });
  }

  // 2) Description (15 pts)
  const descLen = fields.description.trim().length;
  if (descLen === 0) {
    addScored(15, 0, {
      id: 'description',
      type: 'error',
      msg: 'Missing twitter:description.',
      tip: 'Provide a concise summary (<= 200 chars) for Summary, App, and Open Graph cards.',
      badge: 'Missing',
    });
  } else if (descLen <= 200) {
    addScored(15, 1, {
      id: 'description',
      type: 'success',
      msg: `Description length optimal (${descLen}/200 chars).`,
      badge: `${descLen}/200`,
    });
  } else {
    addScored(15, 0.5, {
      id: 'description',
      type: 'warn',
      msg: `Description is ${descLen} chars (exceeds 200-char limit).`,
      tip: 'Trim under 200 characters so key messaging stays visible.',
      badge: `${descLen}/200`,
    });
  }

  // 3) Image & Alt Text (25 pts for summary / large / player; NOT penalized on App Card!)
  if (fields.cardType !== 'app') {
    const imgRaw = fields.image.trim();
    if (!imgRaw) {
      addScored(18, 0, {
        id: 'image',
        type: 'error',
        msg: 'Missing twitter:image.',
        tip:
          fields.cardType === 'summary'
            ? 'Provide an HTTPS 1:1 image (min 144×144 px, JPEG/PNG/WebP/GIF).'
            : 'Provide an HTTPS 1.91:1 image (recommended 1200×628 px, JPEG/PNG/WebP/GIF).',
        badge: 'Required',
      });
    } else if (!isValidHttpsUrl(imgRaw)) {
      const isHttp = /^http:\/\//i.test(imgRaw);
      addScored(18, 0.2, {
        id: 'image',
        type: 'error',
        msg: isHttp
          ? 'Image URL uses insecure http:// — X requires HTTPS.'
          : 'Image URL must be an absolute https:// URL (not a relative path).',
        tip: 'Twitterbot silently ignores relative paths and non-HTTPS image URLs.',
        badge: isHttp ? 'HTTP Blocked' : 'Invalid URL',
      });
    } else if (isLikelySvgUrl(imgRaw)) {
      addScored(18, 0.2, {
        id: 'image',
        type: 'error',
        msg: 'SVG image URL detected — X (Twitterbot) does NOT support SVG cards.',
        tip: 'Convert your banner to PNG, JPEG, or WebP (< 5 MB) so X renders the thumbnail.',
        badge: 'SVG Unsupported',
      });
    } else {
      addScored(18, 1, {
        id: 'image',
        type: 'success',
        msg: 'Image URL is absolute HTTPS raster format.',
        badge: 'HTTPS',
      });
    }

    // Alt text (7 pts, enforces 420-char official limit)
    const altLen = fields.imageAlt.trim().length;
    if (altLen === 0) {
      addScored(7, 0, {
        id: 'image-alt',
        type: 'warn',
        msg: 'Missing twitter:image:alt.',
        tip: 'Add descriptive alt text (<= 420 chars) for screen readers and broken-image fallback.',
        badge: 'A11y',
      });
    } else if (altLen > 420) {
      addScored(7, 0.4, {
        id: 'image-alt',
        type: 'warn',
        msg: `twitter:image:alt is ${altLen} chars (exceeds 420-char X limit).`,
        badge: `${altLen}/420`,
      });
    } else {
      addScored(7, 1, {
        id: 'image-alt',
        type: 'success',
        msg: `Accessible image alt text set (${altLen}/420 chars).`,
        badge: 'WCAG Pass',
      });
    }

    // Real Image Dimension & File Size Checks (when analyzed via upload or loaded preview)
    if (imageMetrics && imageMetrics.width > 0 && imageMetrics.height > 0) {
      const { width, height, fileSizeBytes, mimeType } = imageMetrics;
      const minW = fields.cardType === 'summary' ? 144 : fields.cardType === 'player' ? 262 : 300;
      const minH = fields.cardType === 'summary' ? 144 : fields.cardType === 'player' ? 262 : 157;
      const ratio = width / height;

      if (mimeType && mimeType.includes('svg')) {
        checklist.push({
          id: 'img-mime',
          type: 'error',
          msg: 'Uploaded file is SVG — X requires JPEG, PNG, WebP, or GIF.',
          badge: 'SVG',
        });
      }
      if (width < minW || height < minH || width > 4096 || height > 4096) {
        checklist.push({
          id: 'img-dims',
          type: 'error',
          msg: `Image dimensions (${width}×${height}px) violate X bounds (min ${minW}×${minH}px, max 4096×4096px).`,
          badge: `${width}×${height}`,
        });
      } else if (fields.cardType === 'summary_large_image' && (ratio < 1.5 || ratio > 2.2)) {
        checklist.push({
          id: 'img-ratio',
          type: 'warn',
          msg: `Aspect ratio ${ratio.toFixed(2)}:1 will be cropped on X Large Image cards (ideal 1.91:1 / 1200×628).`,
          badge: `${ratio.toFixed(2)}:1`,
        });
      } else if (fields.cardType === 'summary' && (ratio < 0.85 || ratio > 1.15)) {
        checklist.push({
          id: 'img-ratio',
          type: 'warn',
          msg: `Aspect ratio ${ratio.toFixed(2)}:1 will be center-cropped to 1:1 square on Summary cards.`,
          badge: `${ratio.toFixed(2)}:1`,
        });
      } else {
        checklist.push({
          id: 'img-dims',
          type: 'success',
          msg: `Image geometry validated: ${width}×${height}px (${ratio.toFixed(2)}:1 ratio).`,
          badge: `${width}×${height}`,
        });
      }

      if (fileSizeBytes !== undefined) {
        const mb = fileSizeBytes / (1024 * 1024);
        if (mb > 5) {
          checklist.push({
            id: 'img-size',
            type: 'error',
            msg: `Image size (${mb.toFixed(2)} MB) exceeds X's strict 5 MB crawler limit.`,
            badge: '> 5 MB',
          });
        } else if (mb > 1) {
          checklist.push({
            id: 'img-size',
            type: 'warn',
            msg: `Image size is ${mb.toFixed(2)} MB (under 5 MB limit, but < 300 KB loads faster on mobile).`,
            badge: `${mb.toFixed(2)} MB`,
          });
        } else {
          checklist.push({
            id: 'img-size',
            type: 'success',
            msg: `Image size is ${(fileSizeBytes / 1024).toFixed(0)} KB (fast crawler & timeline load).`,
            badge: `${(fileSizeBytes / 1024).toFixed(0)} KB`,
          });
        }
      }
    }
  } else {
    checklist.push({
      id: 'app-artwork',
      type: 'info',
      msg: 'App Cards pull icon & metadata directly from Apple App Store / Google Play (twitter:image omitted).',
      badge: 'App Spec',
    });
  }

  // 4) @site & @creator handles (15 pts)
  const siteRaw = fields.site.trim();
  if (!siteRaw) {
    addScored(10, 0, {
      id: 'site-handle',
      type: 'warn',
      msg: 'Missing twitter:site handle.',
      tip: 'Add your brand @username (e.g. @yourbrand) for X attribution & analytics.',
    });
  } else if (isValidXHandle(siteRaw)) {
    addScored(10, 1, {
      id: 'site-handle',
      type: 'success',
      msg: `Valid publisher handle: ${siteRaw}`,
      badge: siteRaw,
    });
  } else {
    addScored(10, 0.3, {
      id: 'site-handle',
      type: 'error',
      msg: `Invalid twitter:site handle "${siteRaw}".`,
      tip: 'Must start with @ followed by 1–15 letters, numbers, or underscores.',
    });
  }

  const creatorRaw = fields.creator.trim();
  if (!creatorRaw) {
    addScored(5, 0.5, {
      id: 'creator-handle',
      type: 'info',
      msg: 'Optional twitter:creator handle not set (recommended for articles/blogs).',
    });
  } else if (isValidXHandle(creatorRaw)) {
    addScored(5, 1, {
      id: 'creator-handle',
      type: 'success',
      msg: `Valid author handle: ${creatorRaw}`,
      badge: creatorRaw,
    });
  } else {
    addScored(5, 0.2, {
      id: 'creator-handle',
      type: 'error',
      msg: `Invalid twitter:creator handle "${creatorRaw}".`,
      tip: 'Must start with @ followed by 1–15 alphanumeric/underscore characters.',
    });
  }

  // 5) Canonical Page URL (10 pts)
  const urlRaw = fields.url.trim();
  if (!urlRaw) {
    addScored(10, 0.3, {
      id: 'page-url',
      type: 'warn',
      msg: 'Canonical Page URL not set (used for domain preview and og:url).',
    });
  } else if (isValidHttpsUrl(urlRaw)) {
    addScored(10, 1, {
      id: 'page-url',
      type: 'success',
      msg: `Valid HTTPS canonical URL (${extractDomainName(urlRaw)}).`,
      badge: 'HTTPS',
    });
  } else if (isValidHttpOrHttpsUrl(urlRaw)) {
    addScored(10, 0.6, {
      id: 'page-url',
      type: 'warn',
      msg: 'Page URL uses HTTP — migrate to HTTPS for reliable social unfurling.',
    });
  } else {
    addScored(10, 0, {
      id: 'page-url',
      type: 'error',
      msg: 'Invalid Page URL format. Use an absolute https:// URL.',
    });
  }

  // 6) Card-specific requirements (15 pts — 40 pts for App Cards since image is excluded!)
  if (fields.cardType === 'app') {
    const hasIos = Boolean(fields.appIdIphone.trim());
    const hasAndroid = Boolean(fields.appIdGooglePlay.trim());
    const iosValid = !hasIos || /^\d+$/.test(fields.appIdIphone.trim());
    const androidValid = !hasAndroid || /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(fields.appIdGooglePlay.trim());

    if (!hasIos && !hasAndroid) {
      addScored(40, 0, {
        id: 'app-ids',
        type: 'error',
        msg: 'App Card requires at least one Store ID (iPhone numeric App Store ID or Google Play package).',
        badge: 'Required',
      });
    } else if (!iosValid || !androidValid) {
      addScored(40, 0.4, {
        id: 'app-ids',
        type: 'error',
        msg: !iosValid
          ? 'iPhone App Store ID must be numeric (e.g. 1589234011).'
          : 'Google Play ID should be a reverse-domain package name (e.g. com.example.app).',
        badge: 'Format Error',
      });
    } else {
      addScored(40, 1, {
        id: 'app-ids',
        type: 'success',
        msg: `Valid App Store metadata (${[hasIos ? 'iOS' : '', hasAndroid ? 'Google Play' : ''].filter(Boolean).join(' + ')}).`,
        badge: 'Valid IDs',
      });
    }
  } else if (fields.cardType === 'player') {
    const pUrl = fields.playerUrl.trim();
    const pW = Number(fields.playerWidth);
    const pH = Number(fields.playerHeight);
    if (!pUrl || !isValidHttpsUrl(pUrl)) {
      addScored(15, 0, {
        id: 'player-spec',
        type: 'error',
        msg: 'Player Card requires a valid HTTPS twitter:player iframe URL.',
        tip: 'X strictly rejects http:// player iframes for mixed-content security.',
        badge: 'HTTPS Required',
      });
    } else if (!Number.isFinite(pW) || pW <= 0 || !Number.isFinite(pH) || pH <= 0) {
      addScored(15, 0.4, {
        id: 'player-spec',
        type: 'error',
        msg: 'Player Card requires positive numeric twitter:player:width and twitter:player:height (e.g. 640 × 360).',
        badge: 'Dims Needed',
      });
    } else {
      addScored(15, 1, {
        id: 'player-spec',
        type: 'success',
        msg: `HTTPS Player endpoint configured (${pW}×${pH}px).`,
        badge: `${pW}×${pH}`,
      });
    }
  } else {
    addScored(15, 1, {
      id: 'card-type',
      type: 'success',
      msg: `Explicit twitter:card="${fields.cardType}" declared (no OG fallback exists for card type).`,
      badge: fields.cardType,
    });
  }

  const score = possible > 0 ? Math.min(100, Math.round((earned / possible) * 100)) : 0;

  const ogFallbackMap: QualityReport['ogFallbackMap'] = [
    {
      field: 'Card Type',
      twitterTag: 'twitter:card',
      ogFallbackTag: 'None (Required)',
      status: 'explicit',
      effectiveValue: fields.cardType,
    },
    {
      field: 'Headline',
      twitterTag: 'twitter:title',
      ogFallbackTag: 'og:title',
      status: fields.title.trim() ? (fields.syncOg ? 'og-synced' : 'explicit') : 'missing',
      effectiveValue: fields.title.trim() || '—',
    },
    {
      field: 'Summary',
      twitterTag: 'twitter:description',
      ogFallbackTag: 'og:description',
      status: fields.description.trim() ? (fields.syncOg ? 'og-synced' : 'explicit') : 'missing',
      effectiveValue: fields.description.trim() || '—',
    },
    {
      field: 'Preview Image',
      twitterTag: 'twitter:image',
      ogFallbackTag: 'og:image',
      status:
        fields.cardType === 'app'
          ? 'explicit'
          : fields.image.trim()
            ? fields.syncOg
              ? 'og-synced'
              : 'explicit'
            : 'missing',
      effectiveValue: fields.cardType === 'app' ? 'App Store / Google Play Artwork' : fields.image.trim() || '—',
    },
    {
      field: 'Image Alt Text',
      twitterTag: 'twitter:image:alt',
      ogFallbackTag: 'og:image:alt',
      status:
        fields.cardType === 'app'
          ? 'explicit'
          : fields.imageAlt.trim()
            ? fields.syncOg
              ? 'og-synced'
              : 'explicit'
            : 'missing',
      effectiveValue: fields.cardType === 'app' ? 'N/A for App Card' : fields.imageAlt.trim() || '—',
    },
  ];

  return { score, checklist, ogFallbackMap };
}

// ─────────────────────────────────────────────────────────────────────────────
// LIVE HTML <HEAD> TWITTERBOT + OPEN GRAPH FALLBACK PARSER
// ─────────────────────────────────────────────────────────────────────────────

function decodeHtmlEntitiesBasic(input: string): string {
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

function parseMetaAttributes(attrStr: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const regex = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(attrStr)) !== null) {
    attrs[m[1].toLowerCase()] = decodeHtmlEntitiesBasic(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return attrs;
}

function resolveMaybeRelativeUrl(raw: string, baseUrl: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    return new URL(trimmed, baseUrl).toString();
  } catch {
    return trimmed;
  }
}

/**
 * Simulates Twitterbot's deterministic meta tag extraction + Open Graph fallback chain
 * from a bounded HTML <head> document chunk.
 */
export function parseTwitterAndOgFromHtml(html: string, finalUrl: string): ParsedRemoteCardData {
  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');

  const rawTwitterTags: Record<string, string> = {};
  const rawOgTags: Record<string, string> = {};
  const nonStandardPropertyTwitterTags: string[] = [];
  let metaDescription: string | null = null;

  const metaRegex = /<meta\b([^>]*?)\/?\s*>/gi;
  let match: RegExpExecArray | null;
  while ((match = metaRegex.exec(cleaned)) !== null) {
    const attrs = parseMetaAttributes(match[1]);
    const name = (attrs['name'] || '').toLowerCase();
    const prop = (attrs['property'] || '').toLowerCase();
    const content = attrs['content'] ?? '';

    if (name.startsWith('twitter:')) {
      if (!(name in rawTwitterTags)) rawTwitterTags[name] = content;
    } else if (prop.startsWith('twitter:')) {
      nonStandardPropertyTwitterTags.push(prop);
      if (!(prop in rawTwitterTags)) rawTwitterTags[prop] = content;
    }

    if (prop.startsWith('og:')) {
      if (!(prop in rawOgTags)) rawOgTags[prop] = content;
    } else if (name.startsWith('og:') && !(name in rawOgTags)) {
      rawOgTags[name] = content;
    }

    if (name === 'description' && content && !metaDescription) {
      metaDescription = content;
    }
  }

  const titleMatch = cleaned.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const htmlTitle = titleMatch ? decodeHtmlEntitiesBasic(titleMatch[1]) : null;

  let canonicalUrl: string | null = null;
  const linkRegex = /<link\b([^>]*?)\/?\s*>/gi;
  let lm: RegExpExecArray | null;
  while ((lm = linkRegex.exec(cleaned)) !== null) {
    const attrs = parseMetaAttributes(lm[1]);
    const rels = (attrs['rel'] || '').toLowerCase().split(/\s+/);
    if (rels.includes('canonical') && attrs['href']) {
      canonicalUrl = resolveMaybeRelativeUrl(attrs['href'], finalUrl);
      break;
    }
  }

  const rawCard = (rawTwitterTags['twitter:card'] || '').toLowerCase();
  const cardType: TwitterCardType | null =
    rawCard === 'summary' || rawCard === 'summary_large_image' || rawCard === 'app' || rawCard === 'player'
      ? rawCard
      : null;

  const title = rawTwitterTags['twitter:title']
    ? { value: rawTwitterTags['twitter:title'], source: 'twitter:title' as const }
    : rawOgTags['og:title']
      ? { value: rawOgTags['og:title'], source: 'og:title' as const }
      : htmlTitle
        ? { value: htmlTitle, source: 'title' as const }
        : { value: '', source: 'missing' as const };

  const description = rawTwitterTags['twitter:description']
    ? { value: rawTwitterTags['twitter:description'], source: 'twitter:description' as const }
    : rawOgTags['og:description']
      ? { value: rawOgTags['og:description'], source: 'og:description' as const }
      : metaDescription
        ? { value: metaDescription, source: 'meta:description' as const }
        : { value: '', source: 'missing' as const };

  const rawImg = rawTwitterTags['twitter:image'] || rawTwitterTags['twitter:image:src'] || '';
  const image = rawImg
    ? { value: resolveMaybeRelativeUrl(rawImg, finalUrl), source: 'twitter:image' as const }
    : rawOgTags['og:image']
      ? { value: resolveMaybeRelativeUrl(rawOgTags['og:image'], finalUrl), source: 'og:image' as const }
      : { value: '', source: 'missing' as const };

  const imageAlt = rawTwitterTags['twitter:image:alt']
    ? { value: rawTwitterTags['twitter:image:alt'], source: 'twitter:image:alt' as const }
    : rawOgTags['og:image:alt']
      ? { value: rawOgTags['og:image:alt'], source: 'og:image:alt' as const }
      : { value: '', source: 'missing' as const };

  const url = rawOgTags['og:url']
    ? { value: resolveMaybeRelativeUrl(rawOgTags['og:url'], finalUrl), source: 'og:url' as const }
    : canonicalUrl
      ? { value: canonicalUrl, source: 'canonical' as const }
      : { value: finalUrl, source: 'final-url' as const };

  const ogTypeRaw = (rawOgTags['og:type'] || 'website').toLowerCase();
  const ogType: OgType =
    ogTypeRaw === 'article' || ogTypeRaw === 'product' || ogTypeRaw === 'video.other' ? ogTypeRaw : 'website';

  const suggestedState: TwitterCardState = {
    ...EMPTY_TWITTER_CARD_STATE,
    cardType: cardType || 'summary_large_image',
    title: title.value,
    description: description.value,
    url: url.value,
    image: image.value,
    imageAlt: imageAlt.value,
    imageWidth: rawOgTags['og:image:width'] || '',
    imageHeight: rawOgTags['og:image:height'] || '',
    site: rawTwitterTags['twitter:site'] || '',
    creator: rawTwitterTags['twitter:creator'] || '',
    appCountry: rawTwitterTags['twitter:app:country'] || '',
    appNameIphone: rawTwitterTags['twitter:app:name:iphone'] || '',
    appIdIphone: rawTwitterTags['twitter:app:id:iphone'] || '',
    appUrlIphone: rawTwitterTags['twitter:app:url:iphone'] || '',
    appNameIpad: rawTwitterTags['twitter:app:name:ipad'] || '',
    appIdIpad: rawTwitterTags['twitter:app:id:ipad'] || '',
    appUrlIpad: rawTwitterTags['twitter:app:url:ipad'] || '',
    appNameGooglePlay: rawTwitterTags['twitter:app:name:googleplay'] || '',
    appIdGooglePlay: rawTwitterTags['twitter:app:id:googleplay'] || '',
    appUrlGooglePlay: rawTwitterTags['twitter:app:url:googleplay'] || '',
    playerUrl: rawTwitterTags['twitter:player'] || '',
    playerWidth: rawTwitterTags['twitter:player:width'] || '',
    playerHeight: rawTwitterTags['twitter:player:height'] || '',
    playerStream: rawTwitterTags['twitter:player:stream'] || '',
    playerStreamContentType: rawTwitterTags['twitter:player:stream:content_type'] || '',
    syncOg: Object.keys(rawOgTags).length > 0,
    ogType,
    ogSiteName: rawOgTags['og:site_name'] || '',
  };

  return {
    rawTwitterTags,
    rawOgTags,
    nonStandardPropertyTwitterTags,
    htmlTitle,
    metaDescription,
    canonicalUrl,
    resolved: {
      cardType,
      title,
      description,
      image,
      imageAlt,
      url,
      site: rawTwitterTags['twitter:site'] || '',
      creator: rawTwitterTags['twitter:creator'] || '',
    },
    suggestedState,
  };
}
