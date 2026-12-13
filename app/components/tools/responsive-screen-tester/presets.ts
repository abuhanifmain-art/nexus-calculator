export type DeviceCategory = 'accessibility' | 'mobile' | 'tablet' | 'laptop' | 'desktop';

export interface DevicePreset {
  id: string;
  name: string;
  shortName: string;
  width: number;
  height: number;
  type: DeviceCategory;
  pixelRatio: number;
  tag?: string;
}

export interface CustomPreset {
  id: string;
  name: string;
  width: number;
  height: number;
}

export type BreakpointFrameworkId = 'tailwind' | 'bootstrap' | 'material3';

export interface BreakpointDef {
  key: string;
  label: string;
  minWidth: number;
}

export interface BreakpointFramework {
  id: BreakpointFrameworkId;
  name: string;
  baseLabel: string;
  breakpoints: BreakpointDef[];
}

export type VisionFilterId =
  | 'none'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'achromatopsia'
  | 'high-contrast'
  | 'greyscale'
  | 'invert';

export interface VisionFilterDef {
  id: VisionFilterId;
  label: string;
  group: 'standard' | 'color-vision' | 'contrast';
  cssFilter: string;
  matrixValues?: string;
  description: string;
}

export const MIN_VIEWPORT_PX = 240;
export const MAX_VIEWPORT_PX = 4096;
export const MIN_ZOOM_PERCENT = 20;
export const MAX_ZOOM_PERCENT = 150;

export const DEFAULT_DEVICES: DevicePreset[] = [
  // Accessibility Reflow Baseline
  {
    id: 'wcag-320',
    name: 'WCAG 1.4.10 Reflow',
    shortName: 'WCAG 320',
    width: 320,
    height: 568,
    type: 'accessibility',
    pixelRatio: 2,
    tag: 'WCAG AA',
  },
  // Modern Mobile (2025/2026)
  { id: 'samsung-s25', name: 'Samsung Galaxy S25', shortName: 'Galaxy S25', width: 360, height: 780, type: 'mobile', pixelRatio: 3 },
  { id: 'iphone-se', name: 'iPhone SE', shortName: 'iPhone SE', width: 375, height: 667, type: 'mobile', pixelRatio: 2 },
  { id: 'iphone-16', name: 'iPhone 16 / 16 Pro', shortName: 'iPhone 16', width: 393, height: 852, type: 'mobile', pixelRatio: 3 },
  { id: 'pixel-9', name: 'Google Pixel 9', shortName: 'Pixel 9', width: 412, height: 915, type: 'mobile', pixelRatio: 3 },
  { id: 'iphone-16-pm', name: 'iPhone 16 Pro Max', shortName: '16 Pro Max', width: 440, height: 956, type: 'mobile', pixelRatio: 3 },
  { id: 'galaxy-fold', name: 'Galaxy Z Fold (Open)', shortName: 'Z Fold', width: 717, height: 512, type: 'mobile', pixelRatio: 3, tag: 'Foldable' },
  // Tablet
  { id: 'ipad-mini', name: 'iPad Mini', shortName: 'iPad Mini', width: 768, height: 1024, type: 'tablet', pixelRatio: 2 },
  { id: 'samsung-tab', name: 'Galaxy Tab S9', shortName: 'Tab S9', width: 800, height: 1280, type: 'tablet', pixelRatio: 2 },
  { id: 'ipad-air', name: 'iPad Air 11"', shortName: 'iPad Air', width: 820, height: 1180, type: 'tablet', pixelRatio: 2 },
  { id: 'ipad-pro', name: 'iPad Pro 13"', shortName: 'iPad Pro', width: 1024, height: 1366, type: 'tablet', pixelRatio: 2 },
  // Laptop
  { id: 'macbook-air-13', name: 'MacBook Air 13"', shortName: 'Laptop 13"', width: 1280, height: 800, type: 'laptop', pixelRatio: 2 },
  { id: 'laptop-1366', name: 'Standard Laptop', shortName: '1366×768', width: 1366, height: 768, type: 'laptop', pixelRatio: 1 },
  { id: 'macbook-air-15', name: 'MacBook Air 15"', shortName: 'MacBook 15"', width: 1440, height: 900, type: 'laptop', pixelRatio: 2 },
  { id: 'macbook-pro-16', name: 'MacBook Pro 16"', shortName: 'MacBook 16"', width: 1728, height: 1117, type: 'laptop', pixelRatio: 2 },
  // Desktop
  { id: 'monitor-hd', name: 'Full HD 1080p', shortName: '1080p HD', width: 1920, height: 1080, type: 'desktop', pixelRatio: 1 },
  { id: 'monitor-2k', name: '2K QHD Monitor', shortName: '2K QHD', width: 2560, height: 1440, type: 'desktop', pixelRatio: 1 },
  { id: 'monitor-4k', name: '4K UHD Monitor', shortName: '4K UHD', width: 3840, height: 2160, type: 'desktop', pixelRatio: 1 },
];

export const MATRIX_WALL_PRESET_IDS = ['iphone-16', 'ipad-mini', 'macbook-air-13', 'monitor-hd'] as const;

export const BREAKPOINT_FRAMEWORKS: Record<BreakpointFrameworkId, BreakpointFramework> = {
  tailwind: {
    id: 'tailwind',
    name: 'Tailwind CSS',
    baseLabel: 'base (<640px)',
    breakpoints: [
      { key: 'sm', label: 'sm', minWidth: 640 },
      { key: 'md', label: 'md', minWidth: 768 },
      { key: 'lg', label: 'lg', minWidth: 1024 },
      { key: 'xl', label: 'xl', minWidth: 1280 },
      { key: '2xl', label: '2xl', minWidth: 1536 },
    ],
  },
  bootstrap: {
    id: 'bootstrap',
    name: 'Bootstrap 5',
    baseLabel: 'xs (<576px)',
    breakpoints: [
      { key: 'sm', label: 'sm', minWidth: 576 },
      { key: 'md', label: 'md', minWidth: 768 },
      { key: 'lg', label: 'lg', minWidth: 992 },
      { key: 'xl', label: 'xl', minWidth: 1200 },
      { key: 'xxl', label: 'xxl', minWidth: 1400 },
    ],
  },
  material3: {
    id: 'material3',
    name: 'Material 3',
    baseLabel: 'Compact (<600px)',
    breakpoints: [
      { key: 'medium', label: 'Medium', minWidth: 600 },
      { key: 'expanded', label: 'Expanded', minWidth: 840 },
      { key: 'large', label: 'Large', minWidth: 1200 },
      { key: 'xlarge', label: 'Extra-Large', minWidth: 1600 },
    ],
  },
};

export const VISION_FILTERS: VisionFilterDef[] = [
  {
    id: 'none',
    label: 'Normal Vision',
    group: 'standard',
    cssFilter: '',
    description: 'Default unmodified color rendering.',
  },
  {
    id: 'protanopia',
    label: 'Protanopia (Red-Blind)',
    group: 'color-vision',
    cssFilter: 'url(#rst-vision-protanopia)',
    matrixValues: '0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0',
    description: 'Simulates reduced sensitivity to red wavelengths (L-cone deficiency).',
  },
  {
    id: 'deuteranopia',
    label: 'Deuteranopia (Green-Blind)',
    group: 'color-vision',
    cssFilter: 'url(#rst-vision-deuteranopia)',
    matrixValues: '0.625 0.375 0 0 0  0.700 0.300 0 0 0  0 0.300 0.700 0 0  0 0 0 1 0',
    description: 'Simulates the most common form of red-green color blindness (M-cone deficiency).',
  },
  {
    id: 'tritanopia',
    label: 'Tritanopia (Blue-Blind)',
    group: 'color-vision',
    cssFilter: 'url(#rst-vision-tritanopia)',
    matrixValues: '0.950 0.050 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0',
    description: 'Simulates blue-yellow color blindness (S-cone deficiency).',
  },
  {
    id: 'achromatopsia',
    label: 'Achromatopsia (Monochrome)',
    group: 'color-vision',
    cssFilter: 'url(#rst-vision-achromatopsia)',
    matrixValues: '0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0',
    description: 'Simulates total color vision absence using Rec.601 luminance weights.',
  },
  {
    id: 'high-contrast',
    label: 'High Contrast (175%)',
    group: 'contrast',
    cssFilter: 'contrast(175%) brightness(103%)',
    description: 'Boosts visual contrast to inspect border visibility and hierarchy.',
  },
  {
    id: 'greyscale',
    label: 'Greyscale Hierarchy',
    group: 'contrast',
    cssFilter: 'grayscale(100%)',
    description: 'Checks whether buttons, alerts, and links remain distinguishable without color.',
  },
  {
    id: 'invert',
    label: 'Inverted Colors',
    group: 'contrast',
    cssFilter: 'invert(1)',
    description: 'Simulates OS-level smart-invert / color-inversion accessibility modes.',
  },
];

export const QUICK_TEST_URLS = [
  { label: 'example.com', url: 'https://example.com', note: 'Embeddable' },
  { label: 'localhost:3000', url: 'http://localhost:3000', note: 'Next.js / React' },
  { label: 'localhost:5173', url: 'http://localhost:5173', note: 'Vite' },
  { label: 'localhost:8080', url: 'http://localhost:8080', note: 'Dev Server' },
];

export function clampViewportDimension(value: number): number {
  if (!Number.isFinite(value)) return MIN_VIEWPORT_PX;
  return Math.max(MIN_VIEWPORT_PX, Math.min(MAX_VIEWPORT_PX, Math.round(value)));
}

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 80;
  return Math.max(MIN_ZOOM_PERCENT, Math.min(MAX_ZOOM_PERCENT, Math.round(zoom)));
}

export function getScaledBoxSize(width: number, height: number, zoomPercent: number): {
  scale: number;
  scaledWidth: number;
  scaledHeight: number;
} {
  const safeW = clampViewportDimension(width);
  const safeH = clampViewportDimension(height);
  const safeZoom = clampZoom(zoomPercent);
  const scale = safeZoom / 100;
  return {
    scale,
    scaledWidth: Math.round(safeW * scale),
    scaledHeight: Math.round(safeH * scale),
  };
}

export function computeAutoFitZoom(
  contentWidth: number,
  availableStageWidth: number,
  paddingPx = 64,
  maxAutoZoom = 100
): number {
  const usable = Math.max(200, availableStageWidth - paddingPx);
  const safeContent = Math.max(MIN_VIEWPORT_PX, contentWidth);
  const rawPercent = Math.floor((usable / safeContent) * 100);
  return Math.max(MIN_ZOOM_PERCENT, Math.min(maxAutoZoom, rawPercent));
}

export function getActiveBreakpointLabel(width: number, frameworkId: BreakpointFrameworkId): string {
  const fw = BREAKPOINT_FRAMEWORKS[frameworkId];
  let matched = fw.baseLabel;
  for (const bp of fw.breakpoints) {
    if (width >= bp.minWidth) {
      matched = `${bp.label} (>=${bp.minWidth}px)`;
    }
  }
  return matched;
}

export function buildCssMediaQuerySnippet(width: number, height: number, frameworkId: BreakpointFrameworkId): string {
  const fw = BREAKPOINT_FRAMEWORKS[frameworkId];
  const active = getActiveBreakpointLabel(width, frameworkId);
  const orientation = width > height ? 'landscape' : 'portrait';
  return [
    `/* Target viewport: ${width}px × ${height}px (${orientation}) · ${fw.name}: ${active} */`,
    `@media (min-width: ${width}px) {`,
    `  .container {`,
    `    /* Styles for >= ${width}px */`,
    `  }`,
    `}`,
    ``,
    `/* CSS Media Queries Level 4 range syntax */`,
    `@media (width <= ${width}px) {`,
    `  .container {`,
    `    /* Mobile/downward overrides */`,
    `  }`,
    `}`,
  ].join('\n');
}

export type NormalizedUrlResult =
  | {
      ok: true;
      url: string;
      hostname: string;
      isLocalhost: boolean;
      isMixedContentHttp: boolean;
      isSelfOrigin: boolean;
    }
  | { ok: false; error: string };

const BLOCKED_SCHEMES = /^(?:javascript|data|vbscript|file|blob|about):/i;

export function normalizeTargetUrl(rawInput: string, currentPageProtocol = 'https:'): NormalizedUrlResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please enter a website URL or localhost address.' };
  }
  if (BLOCKED_SCHEMES.test(trimmed)) {
    return { ok: false, error: 'Unsupported URL scheme. Only http:// and https:// URLs are allowed.' };
  }

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    const looksLocal = /^(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?::\d+)?(?:\/|$)/i.test(candidate);
    candidate = (looksLocal ? 'http://' : 'https://') + candidate;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: 'Malformed URL. Example: https://example.com or http://localhost:3000' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only http:// and https:// protocols are supported.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || (!host.includes('.') && host !== 'localhost' && host !== '::1' && !host.startsWith('['))) {
    return { ok: false, error: `Invalid hostname "${host}". Include a valid domain (e.g. example.com) or localhost.` };
  }

  const isLocalhost =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '[::1]' ||
    host === '::1' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local');

  const isMixedContentHttp = currentPageProtocol === 'https:' && parsed.protocol === 'http:' && !isLocalhost;
  const isSelfOrigin = host === 'www.nexuscalculator.net' || host === 'nexuscalculator.net';

  return {
    ok: true,
    url: parsed.toString(),
    hostname: host,
    isLocalhost,
    isMixedContentHttp,
    isSelfOrigin,
  };
}

export function buildCombinedIframeFilter(visionId: VisionFilterId, simulateDark: boolean): string | undefined {
  const parts: string[] = [];
  if (simulateDark) {
    parts.push('invert(0.92) hue-rotate(180deg)');
  }
  const vision = VISION_FILTERS.find((v) => v.id === visionId);
  if (vision && vision.cssFilter) {
    parts.push(vision.cssFilter);
  }
  return parts.length > 0 ? parts.join(' ') : undefined;
}

export function openSizedPopoutWindow(url: string, width: number, height: number): Window | null {
  if (typeof window === 'undefined') return null;
  const safeW = Math.min(clampViewportDimension(width), window.screen.availWidth || 1920);
  const safeH = Math.min(clampViewportDimension(height), window.screen.availHeight || 1080);
  const left = Math.max(0, Math.round(((window.screen.availWidth || 1440) - safeW) / 2));
  const top = Math.max(0, Math.round(((window.screen.availHeight || 900) - safeH) / 2));
  return window.open(
    url,
    '_blank',
    `popup=yes,width=${safeW},height=${safeH},left=${left},top=${top},resizable=yes,scrollbars=yes`
  );
}
