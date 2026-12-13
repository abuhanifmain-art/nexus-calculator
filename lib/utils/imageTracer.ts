export interface TraceOptions {
  mode: 'logo' | 'icon' | 'illustration' | 'lineart' | 'monochrome' | 'bw' | 'detailed';
  quality: 'fast' | 'balanced' | 'high' | 'ultra';
  colorCount: number;
  colorMode: 'color' | 'grayscale' | 'monochrome' | 'bw';
  simplify: number; // 0 (none) to 5 (max)
  smoothing: number; // 0 (sharp) to 100 (smooth)
  removeBackground: boolean;
  edgeSensitivity: number; // 10 to 90 (higher = tighter color tolerance)
  cornerPrecision: number; // 0 (round all) to 100 (preserve sharp corners)
  strokeColor?: string;
  strokeWidth?: number;
  /** Minimum pixel area for isolated color speckles (default 4) */
  despeckle?: number;
  /** Luminance cutoff 0..255 for bw, monochrome & lineart modes (default 145) */
  bwThreshold?: number;
  /** Custom hex ink color for monochrome mode (default #111827) */
  monochromeColor?: string;
  /** Adds subtle 0.4px same-color stroke bleed to prevent anti-aliasing seams between adjacent layers */
  antiGap?: boolean;
  /** Outputs tightly minified SVG markup */
  minify?: boolean;
  /** Optional solid background backdrop hex (ignored when transparent) */
  backgroundFill?: string | null;
}

export interface TraceStats {
  pathCount: number;
  colorCount: number;
  fileSize: number;
  optimizationScore: number;
  nodeCount?: number;
  removedSpeckles?: number;
  paletteHex?: string[];
  minifiedSize?: number;
}

type RGB = [number, number, number];
type Point = [number, number];

function rgbToHex(rgb: RGB): string {
  return (
    '#' +
    rgb
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

function hexToRgb(hex: string, fallback: RGB = [17, 24, 39]): RGB {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  } else if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return fallback;
}

function fmtCoord(v: number, decimals = 1): string {
  const s = v.toFixed(decimals);
  return decimals > 0 ? s.replace(/\.0+$/, '').replace(/(\.\d*?[1-9])0+$/, '$1') : s;
}

export class ImageTracer {
  private static colorDistSq(c1: RGB, c2: RGB): number {
    const dr = c1[0] - c2[0];
    const dg = c1[1] - c2[1];
    const db = c1[2] - c2[2];
    return dr * dr + dg * dg + db * db;
  }

  /**
   * Defense-in-depth SVG sanitizer stripping scripts, event handlers & dangerous elements.
   */
  public static sanitizeSvg(svg: string): string {
    if (!svg) return '';
    return svg
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|xlink:href)\s*=\s*["']\s*javascript:[^"']*["']/gi, '');
  }

  /**
   * Pure-JS SVG minifier (works in browser, Node.js, and Web Workers).
   */
  public static minifySvg(svg: string): string {
    if (!svg) return '';
    return svg
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .replace(/(\d+)\.0(?=\D|$)/g, '$1')
      .replace(/#([0-9a-fA-F])\1([0-9a-fA-F])\2([0-9a-fA-F])\3\b/g, '#$1$2$3')
      .trim();
  }

  /**
   * Generates a valid React TypeScript SVG component without duplicate width/height attributes.
   */
  public static buildReactComponent(svgCode: string, componentName = 'VectorGraphic'): string {
    if (!svgCode) return '';
    const safe = this.sanitizeSvg(svgCode);
    const cleaned = safe
      .replace(/<svg\b([^>]*)>/i, (_full, attrs: string) => {
        const stripped = attrs
          .replace(/\s+width\s*=\s*["'][^"']*["']/gi, '')
          .replace(/\s+height\s*=\s*["'][^"']*["']/gi, '')
          .replace(/\s+xmlns\s*=\s*["'][^"']*["']/gi, '');
        return `<svg width={size} height={size}${stripped} {...props}>`;
      })
      .replace(/\bfill-rule=/g, 'fillRule=')
      .replace(/\bclip-rule=/g, 'clipRule=')
      .replace(/\bstroke-width=/g, 'strokeWidth=')
      .replace(/\bstroke-linecap=/g, 'strokeLinecap=')
      .replace(/\bstroke-linejoin=/g, 'strokeLinejoin=')
      .replace(/\bstroke-miterlimit=/g, 'strokeMiterlimit=')
      .replace(/\bfill-opacity=/g, 'fillOpacity=')
      .replace(/\bstroke-opacity=/g, 'strokeOpacity=');

    const safeName = componentName.replace(/[^A-Za-z0-9_]/g, '') || 'VectorGraphic';
    return `import React from 'react';

export interface ${safeName}Props extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

export const ${safeName}: React.FC<${safeName}Props> = ({ size = 256, ...props }) => (
  ${cleaned}
);

export default ${safeName};`;
  }

  /**
   * Border-seeded 4-corner BFS flood-fill background detector.
   * - If image already has transparent corners (e.g., transparent PNG logo), ONLY alpha < 128 pixels
   *   are treated as background, preserving interior white logos/text 100% intact.
   * - If corners are opaque, flood-fills strictly from image edges so enclosed interior white regions stay untouched.
   */
  private static buildBackgroundMask(
    pixels: Uint8ClampedArray,
    W: number,
    H: number,
    removeBackground: boolean,
    threshold: number
  ): Uint8Array {
    const mask = new Uint8Array(W * H); // 1 = background/transparent, 0 = foreground

    // Always mark natively transparent pixels as background
    for (let i = 0; i < W * H; i++) {
      if (pixels[i * 4 + 3] < 128) mask[i] = 1;
    }
    if (!removeBackground) return mask;

    // Sample the 4 corners to determine if this is an opaque-backdrop image vs transparent PNG
    const cornerCoords: [number, number][] = [
      [0, 0],
      [W - 1, 0],
      [0, H - 1],
      [W - 1, H - 1],
    ];
    let transparentCorners = 0;
    const opaqueCorners: RGB[] = [];
    for (const [cx, cy] of cornerCoords) {
      const idx = (cy * W + cx) * 4;
      if (pixels[idx + 3] < 128) {
        transparentCorners++;
      } else {
        opaqueCorners.push([pixels[idx], pixels[idx + 1], pixels[idx + 2]]);
      }
    }

    // Transparent PNG/WebP: preserve ALL opaque interior pixels (including interior white!)
    if (transparentCorners >= 2 || opaqueCorners.length === 0) {
      return mask;
    }

    // Find the dominant corner color (most corners agreeing within threshold)
    const threshSq = threshold * threshold;
    let bgRef: RGB = opaqueCorners[0];
    let bestSupport = 0;
    for (const cand of opaqueCorners) {
      let support = 0;
      for (const other of opaqueCorners) {
        if (this.colorDistSq(cand, other) <= threshSq * 1.5) support++;
      }
      if (support > bestSupport) {
        bestSupport = support;
        bgRef = cand;
      }
    }

    // Seed BFS from all 4 image edges that match bgRef within threshold
    const queue = new Int32Array(W * H);
    let head = 0;
    let tail = 0;

    const trySeed = (x: number, y: number) => {
      const p = y * W + x;
      if (mask[p] === 1) return;
      const idx = p * 4;
      const c: RGB = [pixels[idx], pixels[idx + 1], pixels[idx + 2]];
      if (this.colorDistSq(c, bgRef) <= threshSq) {
        mask[p] = 1;
        queue[tail++] = p;
      }
    };

    for (let x = 0; x < W; x++) {
      trySeed(x, 0);
      trySeed(x, H - 1);
    }
    for (let y = 1; y < H - 1; y++) {
      trySeed(0, y);
      trySeed(W - 1, y);
    }

    // Flood-fill 4-connected border background only
    while (head < tail) {
      const p = queue[head++];
      const x = p % W;
      const y = (p - x) / W;

      if (x > 0) trySeed(x - 1, y);
      if (x < W - 1) trySeed(x + 1, y);
      if (y > 0) trySeed(x, y - 1);
      if (y < H - 1) trySeed(x, y + 1);
    }

    return mask;
  }

  /**
   * K-Means++ palette quantization (deduplicates by RGB value, skips background pixels).
   */
  private static quantizeColors(
    pixels: Uint8ClampedArray,
    bgMask: Uint8Array,
    maxColors: number,
    colorMode: TraceOptions['colorMode'],
    monochromeColor = '#111827'
  ): RGB[] {
    if (colorMode === 'bw') {
      return [[0, 0, 0]];
    }
    if (colorMode === 'monochrome') {
      return [hexToRgb(monochromeColor, [17, 24, 39])];
    }
    if (colorMode === 'grayscale') {
      const n = Math.max(2, Math.min(32, maxColors));
      const palette: RGB[] = [];
      for (let i = 0; i < n; i++) {
        const val = Math.round((i / (n - 1)) * 235); // cap near-white nicely
        palette.push([val, val, val]);
      }
      return palette;
    }

    const totalPx = bgMask.length;
    const stride = Math.max(1, Math.floor(totalPx / 3500));
    const samples: RGB[] = [];
    const colorCounts = new Map<number, number>();

    for (let p = 0; p < totalPx; p += stride) {
      if (bgMask[p] === 1) continue;
      const idx = p * 4;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];
      samples.push([r, g, b]);
      // Bucket to 5-bit per channel (32^3) for fast distinct color discovery
      const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      colorCounts.set(key, (colorCounts.get(key) || 0) + 1);
    }

    if (samples.length === 0) return [[0, 0, 0]];

    const uniqueColors = Array.from(colorCounts.entries())
      .map(([key, count]) => ({
        key,
        color: [
          ((key >> 10) & 31) * 8 + 4,
          ((key >> 5) & 31) * 8 + 4,
          (key & 31) * 8 + 4,
        ] as RGB,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    const k = Math.max(1, Math.min(maxColors, uniqueColors.length));
    const centroids: RGB[] = [uniqueColors[0].color];
    const usedKeys = new Set<number>([uniqueColors[0].key]);

    // Deterministic K-Means++ weighted farthest-point seeding (captures rare brand accent colors!)
    while (centroids.length < k) {
      let bestScore = -1;
      let bestCand: (typeof uniqueColors)[number] | null = null;
      const searchPool = uniqueColors.slice(0, Math.min(uniqueColors.length, 400));

      for (const uc of searchPool) {
        if (usedKeys.has(uc.key)) continue;
        let minDist = Infinity;
        for (const c of centroids) {
          const d = this.colorDistSq(uc.color, c);
          if (d < minDist) minDist = d;
        }
        // Balance perceptual distance and pixel frequency
        const score = minDist * Math.sqrt(uc.count);
        if (score > bestScore) {
          bestScore = score;
          bestCand = uc;
        }
      }

      if (!bestCand) break;
      centroids.push(bestCand.color);
      usedKeys.add(bestCand.key);
    }

    // 6 K-Means refinement iterations
    for (let iter = 0; iter < 6; iter++) {
      const sums = centroids.map(() => [0, 0, 0]);
      const counts = new Int32Array(centroids.length);

      for (const sample of samples) {
        let minDist = Infinity;
        let bestIdx = 0;
        for (let i = 0; i < centroids.length; i++) {
          const dist = this.colorDistSq(sample, centroids[i]);
          if (dist < minDist) {
            minDist = dist;
            bestIdx = i;
          }
        }
        sums[bestIdx][0] += sample[0];
        sums[bestIdx][1] += sample[1];
        sums[bestIdx][2] += sample[2];
        counts[bestIdx]++;
      }

      for (let i = 0; i < centroids.length; i++) {
        if (counts[i] > 0) {
          centroids[i] = [
            Math.round(sums[i][0] / counts[i]),
            Math.round(sums[i][1] / counts[i]),
            Math.round(sums[i][2] / counts[i]),
          ];
        }
      }
    }

    // Deduplicate final centroids by exact RGB value
    const dedup: RGB[] = [];
    const seen = new Set<string>();
    for (const c of centroids) {
      const key = `${c[0]},${c[1]},${c[2]}`;
      if (!seen.has(key)) {
        seen.add(key);
        dedup.push(c);
      }
    }
    return dedup.length > 0 ? dedup : [[0, 0, 0]];
  }

  /**
   * Removes tiny isolated pixel islands (< minArea px²) by merging them into their dominant neighbor.
   */
  private static despeckleGrid(grid: Int16Array, W: number, H: number, minArea: number): number {
    if (minArea <= 1) return 0;
    const visited = new Uint8Array(W * H);
    const queue = new Int32Array(W * H);
    let removedCount = 0;

    for (let start = 0; start < W * H; start++) {
      if (visited[start] || grid[start] === -1) continue;
      const targetColor = grid[start];

      let head = 0;
      let tail = 0;
      queue[tail++] = start;
      visited[start] = 1;

      const neighborCounts = new Map<number, number>();

      while (head < tail) {
        const p = queue[head++];
        const x = p % W;
        const y = (p - x) / W;

        const neighbors = [
          x > 0 ? p - 1 : -1,
          x < W - 1 ? p + 1 : -1,
          y > 0 ? p - W : -1,
          y < H - 1 ? p + W : -1,
        ];

        for (const np of neighbors) {
          if (np < 0) continue;
          const nc = grid[np];
          if (nc === targetColor) {
            if (!visited[np]) {
              visited[np] = 1;
              queue[tail++] = np;
            }
          } else {
            neighborCounts.set(nc, (neighborCounts.get(nc) || 0) + 1);
          }
        }
      }

      if (tail < minArea) {
        // Replace tiny speckle with most common adjacent color (or -1 background)
        let replacement = -1;
        let maxN = -1;
        for (const [col, cnt] of neighborCounts) {
          if (cnt > maxN) {
            maxN = cnt;
            replacement = col;
          }
        }
        for (let i = 0; i < tail; i++) {
          grid[queue[i]] = replacement;
        }
        removedCount++;
      }
    }

    return removedCount;
  }

  /**
   * Collapses consecutive collinear vertices along a closed loop before RDP simplification.
   */
  private static mergeCollinear(loop: Point[]): Point[] {
    const n = loop.length;
    if (n <= 3) return loop;
    const out: Point[] = [];
    for (let i = 0; i < n; i++) {
      const prev = loop[(i - 1 + n) % n];
      const curr = loop[i];
      const next = loop[(i + 1) % n];
      const cross = (curr[0] - prev[0]) * (next[1] - curr[1]) - (curr[1] - prev[1]) * (next[0] - curr[0]);
      if (Math.abs(cross) > 1e-6) {
        out.push(curr);
      }
    }
    return out.length >= 3 ? out : loop;
  }

  /**
   * Closed-loop Ramer-Douglas-Peucker polyline simplification.
   */
  private static simplifyDP(points: Point[], tolerance: number): Point[] {
    if (points.length <= 3 || tolerance <= 0) return points;
    const sqTolerance = tolerance * tolerance;

    // Split closed loop at vertex farthest from points[0]
    let maxSqDist = -1;
    let splitIdx = -1;
    const p0 = points[0];
    for (let i = 1; i < points.length; i++) {
      const dx = points[i][0] - p0[0];
      const dy = points[i][1] - p0[1];
      const sqDist = dx * dx + dy * dy;
      if (sqDist > maxSqDist) {
        maxSqDist = sqDist;
        splitIdx = i;
      }
    }

    if (splitIdx === -1 || maxSqDist <= sqTolerance) return points.slice(0, 3);

    const result: Point[] = [];
    const simplifyStep = (first: number, last: number) => {
      let maxSqSegDist = sqTolerance;
      let index = -1;
      const p1 = points[first];
      const p2 = points[last];
      const dx = p2[0] - p1[0];
      const dy = p2[1] - p1[1];
      const lenSq = dx * dx + dy * dy;

      for (let i = first + 1; i < last; i++) {
        const p = points[i];
        let sqSegDist: number;
        if (lenSq === 0) {
          sqSegDist = (p[0] - p1[0]) ** 2 + (p[1] - p1[1]) ** 2;
        } else {
          const t = Math.max(0, Math.min(1, ((p[0] - p1[0]) * dx + (p[1] - p1[1]) * dy) / lenSq));
          const projX = p1[0] + dx * t;
          const projY = p1[1] + dy * t;
          sqSegDist = (p[0] - projX) ** 2 + (p[1] - projY) ** 2;
        }
        if (sqSegDist > maxSqSegDist) {
          index = i;
          maxSqSegDist = sqSegDist;
        }
      }

      if (index > -1) {
        simplifyStep(first, index);
        result.push(points[index]);
        simplifyStep(index, last);
      }
    };

    // Simplify closed ring as two arcs: [0..splitIdx] and [splitIdx..0]
    result.push(points[0]);
    simplifyStep(0, splitIdx);
    result.push(points[splitIdx]);

    const secondArc = [...points.slice(splitIdx), points[0]];
    const simplifySecond = (first: number, last: number) => {
      let maxSqSegDist = sqTolerance;
      let index = -1;
      const p1 = secondArc[first];
      const p2 = secondArc[last];
      const dx = p2[0] - p1[0];
      const dy = p2[1] - p1[1];
      const lenSq = dx * dx + dy * dy;

      for (let i = first + 1; i < last; i++) {
        const p = secondArc[i];
        let sqSegDist: number;
        if (lenSq === 0) {
          sqSegDist = (p[0] - p1[0]) ** 2 + (p[1] - p1[1]) ** 2;
        } else {
          const t = Math.max(0, Math.min(1, ((p[0] - p1[0]) * dx + (p[1] - p1[1]) * dy) / lenSq));
          const projX = p1[0] + dx * t;
          const projY = p1[1] + dy * t;
          sqSegDist = (p[0] - projX) ** 2 + (p[1] - projY) ** 2;
        }
        if (sqSegDist > maxSqSegDist) {
          index = i;
          maxSqSegDist = sqSegDist;
        }
      }

      if (index > -1) {
        simplifySecond(first, index);
        result.push(secondArc[index]);
        simplifySecond(index, last);
      }
    };
    simplifySecond(0, secondArc.length - 1);

    return result;
  }

  /**
   * Computes vertex corner sharpness: returns cosine of interior angle (1 = straight, 0 = 90°, -1 = 180° hairpin).
   */
  private static vertexCosAngle(prev: Point, curr: Point, next: Point): number {
    const v1x = curr[0] - prev[0];
    const v1y = curr[1] - prev[1];
    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];
    const l1 = Math.hypot(v1x, v1y);
    const l2 = Math.hypot(v2x, v2y);
    if (l1 < 1e-6 || l2 < 1e-6) return 1;
    return (v1x * v2x + v1y * v2y) / (l1 * l2);
  }

  /**
   * Core raster-to-vector tracing pipeline.
   */
  public static async convert(
    imgData: ImageData,
    options: TraceOptions,
    onProgress?: (percent: number, status: string) => void
  ): Promise<{ svg: string; stats: TraceStats }> {
    const W = imgData.width;
    const H = imgData.height;
    const pixels = imgData.data;

    if (onProgress) onProgress(5, 'Detecting background & quantizing palette...');
    await new Promise((r) => setTimeout(r, 0));

    const bgThreshold = 10 + (100 - options.edgeSensitivity) * 0.85;
    const bgMask = this.buildBackgroundMask(pixels, W, H, options.removeBackground, bgThreshold);

    const effectiveColorMode: TraceOptions['colorMode'] =
      options.mode === 'lineart'
        ? 'bw'
        : options.mode === 'monochrome'
        ? 'monochrome'
        : options.mode === 'bw'
        ? 'bw'
        : options.colorMode;

    const palette = this.quantizeColors(
      pixels,
      bgMask,
      options.colorCount,
      effectiveColorMode,
      options.monochromeColor
    );

    if (onProgress) onProgress(15, 'Mapping indexed pixel layers...');
    await new Promise((r) => setTimeout(r, 0));

    const bwCut = options.bwThreshold ?? 145;
    const grid = new Int16Array(W * H);
    const isBinaryMode =
      effectiveColorMode === 'bw' ||
      effectiveColorMode === 'monochrome' ||
      options.mode === 'lineart';

    for (let p = 0; p < W * H; p++) {
      if (bgMask[p] === 1) {
        grid[p] = -1;
        continue;
      }
      const idx = p * 4;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];

      if (isBinaryMode) {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        grid[p] = lum < bwCut ? 0 : -1;
      } else {
        const color: RGB = [r, g, b];
        let minDist = Infinity;
        let bestIdx = 0;
        for (let i = 0; i < palette.length; i++) {
          const dist = this.colorDistSq(color, palette[i]);
          if (dist < minDist) {
            minDist = dist;
            bestIdx = i;
          }
        }
        grid[p] = bestIdx;
      }
    }

    // Despeckle noisy isolated 1-3px islands
    const minSpeckleArea = options.despeckle ?? (options.mode === 'detailed' ? 1 : 4);
    const removedSpeckles = this.despeckleGrid(grid, W, H, minSpeckleArea);

    // Count pixel area per layer so largest shapes render beneath smaller accent layers
    const layerAreas = new Int32Array(palette.length);
    for (let p = 0; p < W * H; p++) {
      const c = grid[p];
      if (c >= 0 && c < layerAreas.length) layerAreas[c]++;
    }

    const sortedLayers = Array.from({ length: palette.length }, (_, i) => i)
      .filter((i) => layerAreas[i] > 0)
      .sort((a, b) => layerAreas[b] - layerAreas[a]);

    const pathElements: string[] = [];
    const activePaletteHex: string[] = [];
    let totalPaths = 0;
    let totalNodes = 0;

    // Overflow-proof coordinate encoding: node = y * stride + x
    const stride = W + 1;
    // Corner preservation threshold: higher cornerPrecision => preserves wider corners as crisp L joints
    // cornerPrecision 0 -> never sharp (cosThr = -1.1), 50 -> sharp <= ~105 deg (cosThr = 0.25), 100 -> sharp <= ~145 deg (cosThr = 0.82)
    const cornerCosThreshold =
      options.cornerPrecision <= 0 ? -1.1 : -0.5 + (options.cornerPrecision / 100) * 1.32;
    const antiGap = options.antiGap ?? (sortedLayers.length > 1 && options.mode !== 'lineart');

    for (let lIdx = 0; lIdx < sortedLayers.length; lIdx++) {
      const cIdx = sortedLayers[lIdx];
      if (onProgress) {
        const pct = 20 + Math.round(((lIdx + 1) / Math.max(1, sortedLayers.length)) * 68);
        onProgress(pct, `Tracing layer ${lIdx + 1} of ${sortedLayers.length}...`);
      }
      await new Promise((r) => setTimeout(r, 0));

      const adj = new Map<number, number[]>();
      const addEdge = (u: number, v: number) => {
        let list = adj.get(u);
        if (!list) {
          list = [];
          adj.set(u, list);
        }
        list.push(v);
      };

      for (let y = 0; y < H; y++) {
        const rowOff = y * W;
        for (let x = 0; x < W; x++) {
          if (grid[rowOff + x] !== cIdx) continue;
          if (y === 0 || grid[rowOff - W + x] !== cIdx) {
            addEdge(y * stride + x, y * stride + (x + 1));
          }
          if (x === W - 1 || grid[rowOff + x + 1] !== cIdx) {
            addEdge(y * stride + (x + 1), (y + 1) * stride + (x + 1));
          }
          if (y === H - 1 || grid[rowOff + W + x] !== cIdx) {
            addEdge((y + 1) * stride + (x + 1), (y + 1) * stride + x);
          }
          if (x === 0 || grid[rowOff + x - 1] !== cIdx) {
            addEdge((y + 1) * stride + x, y * stride + x);
          }
        }
      }

      // Extract non-self-intersecting closed loops
      const loops: Point[][] = [];
      for (const [startNode, edges] of adj) {
        while (edges.length > 0) {
          const tracePath: number[] = [startNode];
          const traceSet = new Set<number>([startNode]);
          let curr = startNode;

          while (true) {
            const nextList = adj.get(curr);
            if (!nextList || nextList.length === 0) break;
            const next = nextList.pop()!;

            if (traceSet.has(next)) {
              const cycleStart = tracePath.indexOf(next);
              const cycleNodes = tracePath.slice(cycleStart);
              const coords: Point[] = cycleNodes.map((node) => [node % stride, Math.floor(node / stride)]);
              loops.push(coords);

              for (let i = cycleStart; i < tracePath.length; i++) {
                traceSet.delete(tracePath[i]);
              }
              tracePath.length = cycleStart;
              if (tracePath.length === 0) break;
              curr = tracePath[tracePath.length - 1];
            } else {
              tracePath.push(next);
              traceSet.add(next);
              curr = next;
            }
          }
        }
      }

      if (loops.length === 0) continue;

      const dpTolerance = options.simplify * 0.55;
      const cleanedLoops = loops
        .map((loop) => this.mergeCollinear(loop))
        .map((loop) => (dpTolerance > 0 ? this.simplifyDP(loop, dpTolerance) : loop))
        .filter((loop) => loop.length >= 3);

      if (cleanedLoops.length === 0) continue;

      const tension = Math.max(0, Math.min(1, options.smoothing / 100));
      let pathData = '';

      for (const loop of cleanedLoops) {
        if (
          loop.length > 1 &&
          loop[0][0] === loop[loop.length - 1][0] &&
          loop[0][1] === loop[loop.length - 1][1]
        ) {
          loop.pop();
        }
        const N = loop.length;
        if (N < 3) continue;

        totalNodes += N;
        pathData += `M${fmtCoord(loop[0][0])} ${fmtCoord(loop[0][1])}`;

        if (tension === 0) {
          for (let i = 1; i < N; i++) {
            pathData += `L${fmtCoord(loop[i][0])} ${fmtCoord(loop[i][1])}`;
          }
        } else {
          // Determine sharp corner flags per vertex using cornerPrecision
          const isSharp = new Uint8Array(N);
          for (let i = 0; i < N; i++) {
            const cosA = this.vertexCosAngle(loop[(i - 1 + N) % N], loop[i], loop[(i + 1) % N]);
            // Note: cosA = dot(v1, v2) / (|v1||v2|); 1 = collinear, 0 = 90° turn, -1 = 180° reversal
            if (cosA < cornerCosThreshold) isSharp[i] = 1;
          }

          for (let i = 0; i < N; i++) {
            const p = loop[i];
            const nextIdx = (i + 1) % N;
            const pNext = loop[nextIdx];

            // Keep crisp straight segment when BOTH endpoints are sharp corners (e.g., rectangle/logo edges!)
            if (isSharp[i] && isSharp[nextIdx]) {
              pathData += `L${fmtCoord(pNext[0])} ${fmtCoord(pNext[1])}`;
              continue;
            }

            const pPrev = loop[(i - 1 + N) % N];
            const pNext2 = loop[(i + 2) % N];
            const segLen = Math.hypot(pNext[0] - p[0], pNext[1] - p[1]);
            const scale = (tension / 3.0) * segLen;

            let cp1X = p[0];
            let cp1Y = p[1];
            if (!isSharp[i]) {
              const dx1 = pNext[0] - pPrev[0];
              const dy1 = pNext[1] - pPrev[1];
              const len1 = Math.hypot(dx1, dy1) || 0.001;
              cp1X = p[0] + (dx1 / len1) * scale;
              cp1Y = p[1] + (dy1 / len1) * scale;
            }

            let cp2X = pNext[0];
            let cp2Y = pNext[1];
            if (!isSharp[nextIdx]) {
              const dx2 = pNext2[0] - p[0];
              const dy2 = pNext2[1] - p[1];
              const len2 = Math.hypot(dx2, dy2) || 0.001;
              cp2X = pNext[0] - (dx2 / len2) * scale;
              cp2Y = pNext[1] - (dy2 / len2) * scale;
            }

            pathData += `C${fmtCoord(cp1X)} ${fmtCoord(cp1Y)},${fmtCoord(cp2X)} ${fmtCoord(cp2Y)},${fmtCoord(pNext[0])} ${fmtCoord(pNext[1])}`;
          }
        }
        pathData += 'Z';
        totalPaths++;
      }

      if (pathData) {
        const hex = rgbToHex(palette[cIdx]);
        activePaletteHex.push(hex);

        if (options.mode === 'lineart') {
          const sCol = options.strokeColor || '#000000';
          const sWid = options.strokeWidth || 2;
          pathElements.push(
            `<path d="${pathData}" fill="none" stroke="${sCol}" stroke-width="${sWid}" stroke-linecap="round" stroke-linejoin="round" />`
          );
        } else if (antiGap) {
          pathElements.push(
            `<path d="${pathData}" fill="${hex}" stroke="${hex}" stroke-width="0.4" stroke-linejoin="round" />`
          );
        } else {
          pathElements.push(`<path d="${pathData}" fill="${hex}" />`);
        }
      }
    }

    if (onProgress) onProgress(92, 'Assembling & optimizing SVG document...');
    await new Promise((r) => setTimeout(r, 0));

    const backdropRect =
      options.backgroundFill && !options.removeBackground
        ? `<rect width="${W}" height="${H}" fill="${options.backgroundFill}" />\n  `
        : '';

    const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill-rule="evenodd" clip-rule="evenodd">\n  ${backdropRect}${pathElements.join('\n  ')}\n</svg>`;
    const minifiedSvg = this.minifySvg(rawSvg);
    const finalSvg = options.minify ? minifiedSvg : rawSvg;

    const finalSize = new TextEncoder().encode(finalSvg).length;
    const minifiedSize = new TextEncoder().encode(minifiedSvg).length;

    const densityPenalty = Math.min(80, Math.round((totalNodes / Math.max(1, W * H)) * 600));
    const optScore = Math.max(15, Math.min(100, 100 - densityPenalty + Math.round(options.simplify * 4)));

    if (onProgress) onProgress(100, 'Done!');

    return {
      svg: finalSvg,
      stats: {
        pathCount: totalPaths,
        colorCount: activePaletteHex.length,
        fileSize: finalSize,
        optimizationScore: optScore,
        nodeCount: totalNodes,
        removedSpeckles,
        paletteHex: activePaletteHex,
        minifiedSize,
      },
    };
  }
}
