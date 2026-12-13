/// <reference lib="webworker" />

export type UpscalerEngine = 'esrgan-photo' | 'esrgan-anime' | 'turbo-wasm';
export type EnhancementPreset = 'balanced' | 'high-detail' | 'photo' | 'artwork' | 'text';

export interface UpscaleRequest {
  type: 'upscale';
  jobId: string;
  imageBitmap: ImageBitmap;
  engine: UpscalerEngine;
  scale: 2 | 3 | 4;
  preset: EnhancementPreset;
  sharpen: number; // 0..100
  denoise: number; // 0..100
  contrast: number; // 0..100
  origin: string;
}

export interface CancelRequest {
  type: 'cancel';
  jobId?: string;
}

export interface ClearCacheRequest {
  type: 'clear-cache';
}

type WorkerCommand = UpscaleRequest | CancelRequest | ClearCacheRequest;

interface WasmDspExports {
  memory: WebAssembly.Memory;
  alloc: (len: number) => number;
  dealloc: (ptr: number, len: number) => void;
  lanczos3_resize_rgba: (
    srcPtr: number,
    srcW: number,
    srcH: number,
    dstPtr: number,
    dstW: number,
    dstH: number
  ) => void;
  enhance_dsp_rgba: (
    rgbaPtr: number,
    width: number,
    height: number,
    denoiseStrength: number,
    sharpenStrength: number,
    contrastBoost: number
  ) => void;
  blend_tile_rgb_f32: (
    accumPtr: number,
    weightPtr: number,
    outW: number,
    outH: number,
    tileRgbPtr: number,
    tileW: number,
    tileH: number,
    dstX: number,
    dstY: number,
    feather: number,
    fadeLeft: number,
    fadeRight: number,
    fadeTop: number,
    fadeBottom: number
  ) => void;
  finalize_tile_accum_rgba: (
    accumPtr: number,
    weightPtr: number,
    outRgbaPtr: number,
    pixelCount: number
  ) => void;
  estimate_noise_score: (rgbaPtr: number, width: number, height: number) => number;
}

interface ModelSpec {
  id: 'esrgan-photo' | 'esrgan-anime';
  label: string;
  urls: string[];
  approxSizeMb: number;
  nativeScale: 4;
}

const MODEL_CACHE_NAME = 'nexus-ai-upscaler-models-v1';
const ORT_WASM_CDN = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.27.0/dist/';

const MODELS: Record<'esrgan-photo' | 'esrgan-anime', ModelSpec> = {
  'esrgan-photo': {
    id: 'esrgan-photo',
    label: 'Real-ESRGAN General v3 (4x)',
    urls: [
      'https://huggingface.co/Heliosoph/realesrgan-onnx/resolve/main/realesr-general-x4v3.onnx',
    ],
    approxSizeMb: 4.65,
    nativeScale: 4,
  },
  'esrgan-anime': {
    id: 'esrgan-anime',
    label: 'Real-ESRGAN Anime 6B (4x)',
    urls: [
      'https://huggingface.co/julienkay/Real-ESRGAN-onnx/resolve/main/onnx/RealESRGAN_x4plus_anime_6B.onnx',
      'https://huggingface.co/deepghs/imgutils-models/resolve/main/real_esrgan/RealESRGAN_x4plus_anime_6B.onnx',
    ],
    approxSizeMb: 8.61,
    nativeScale: 4,
  },
};

let wasmExports: WasmDspExports | null = null;
let wasmLoadPromise: Promise<WasmDspExports | null> | null = null;

type OrtModule = typeof import('onnxruntime-web/webgpu');
let ortModule: OrtModule | null = null;

interface CachedSession {
  session: import('onnxruntime-web/webgpu').InferenceSession;
  backend: 'WebGPU GPU' | 'WASM SIMD CPU';
  inputName: string;
  outputName: string;
}

const sessionCache = new Map<string, CachedSession>();
const cancelledJobs = new Set<string>();
let activeJobId: string | null = null;

function postProgress(
  jobId: string,
  stage: 'wasm' | 'downloading' | 'initializing' | 'upscaling' | 'enhancing' | 'encoding',
  percent: number,
  detail: string,
  backend?: string
) {
  self.postMessage({
    type: 'progress',
    jobId,
    stage,
    percent: Math.max(0, Math.min(100, Math.round(percent))),
    detail,
    backend,
  });
}

async function loadWasmDsp(origin: string): Promise<WasmDspExports | null> {
  if (wasmExports) return wasmExports;
  if (wasmLoadPromise) return wasmLoadPromise;

  wasmLoadPromise = (async () => {
    try {
      const url = `${origin.replace(/\/$/, '')}/wasm/image_upscaler_dsp.wasm`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const bytes = await res.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(bytes, {});
      wasmExports = instance.exports as unknown as WasmDspExports;
      return wasmExports;
    } catch {
      return null;
    }
  })();

  return wasmLoadPromise;
}

async function getOrt(): Promise<OrtModule> {
  if (ortModule) return ortModule;
  const ort = await import('onnxruntime-web/webgpu');
  ort.env.wasm.wasmPaths = ORT_WASM_CDN;
  ort.env.wasm.proxy = false;
  ort.env.wasm.numThreads =
    typeof SharedArrayBuffer !== 'undefined' && self.crossOriginIsolated
      ? Math.min(4, navigator.hardwareConcurrency || 2)
      : 1;
  ortModule = ort;
  return ort;
}

async function fetchModelWithCache(
  spec: ModelSpec,
  jobId: string
): Promise<{ bytes: Uint8Array; cached: boolean }> {
  let cache: Cache | null = null;
  try {
    if (typeof caches !== 'undefined') {
      cache = await caches.open(MODEL_CACHE_NAME);
    }
  } catch {
    cache = null;
  }

  // Check browser Cache API first
  if (cache) {
    for (const url of spec.urls) {
      try {
        const hit = await cache.match(url);
        if (hit && hit.ok) {
          postProgress(jobId, 'downloading', 100, `Loaded ${spec.label} from local browser cache`);
          const ab = await hit.arrayBuffer();
          return { bytes: new Uint8Array(ab), cached: true };
        }
      } catch {
        // continue
      }
    }
  }

  let lastError = 'Failed to download AI model weights.';
  for (const url of spec.urls) {
    if (cancelledJobs.has(jobId)) throw new Error('CANCELLED');
    try {
      postProgress(
        jobId,
        'downloading',
        2,
        `Downloading ${spec.label} (~${spec.approxSizeMb.toFixed(1)} MB, cached after 1st run)...`
      );
      const response = await fetch(url, { mode: 'cors' });
      if (!response.ok) {
        lastError = `Model server returned HTTP ${response.status}`;
        continue;
      }

      const contentLength = Number(response.headers.get('content-length') || 0);
      if (!response.body) {
        const ab = await response.arrayBuffer();
        const bytes = new Uint8Array(ab);
        if (cache) {
          try {
            await cache.put(url, new Response(bytes, { headers: { 'Content-Type': 'application/octet-stream' } }));
          } catch {
            // ignore quota errors
          }
        }
        return { bytes, cached: false };
      }

      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let received = 0;
      let lastReport = 0;

      while (true) {
        if (cancelledJobs.has(jobId)) {
          await reader.cancel();
          throw new Error('CANCELLED');
        }
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.byteLength;
          const now = performance.now();
          if (now - lastReport > 100) {
            lastReport = now;
            const totalMb = contentLength > 0 ? contentLength / 1048576 : spec.approxSizeMb;
            const recvMb = received / 1048576;
            const pct = contentLength > 0 ? Math.min(99, (received / contentLength) * 100) : Math.min(95, (recvMb / totalMb) * 100);
            postProgress(
              jobId,
              'downloading',
              pct,
              `Downloading ${spec.label}: ${recvMb.toFixed(1)} / ${totalMb.toFixed(1)} MB`
            );
          }
        }
      }

      const merged = new Uint8Array(received);
      let off = 0;
      for (const c of chunks) {
        merged.set(c, off);
        off += c.byteLength;
      }

      if (cache) {
        try {
          await cache.put(
            url,
            new Response(merged, {
              headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(merged.byteLength) },
            })
          );
        } catch {
          // ignore cache storage limits
        }
      }

      postProgress(jobId, 'downloading', 100, `Model ready (${(received / 1048576).toFixed(1)} MB)`);
      return { bytes: merged, cached: false };
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'CANCELLED') throw err;
      lastError = err instanceof Error ? err.message : 'Network error while fetching model';
    }
  }

  throw new Error(lastError);
}

async function getNeuralSession(
  spec: ModelSpec,
  jobId: string
): Promise<{ cachedSession: CachedSession; modelCached: boolean }> {
  const existing = sessionCache.get(spec.id);
  if (existing) {
    return { cachedSession: existing, modelCached: true };
  }

  const { bytes, cached } = await fetchModelWithCache(spec, jobId);
  if (cancelledJobs.has(jobId)) throw new Error('CANCELLED');

  postProgress(jobId, 'initializing', 5, `Initializing ONNX Runtime (${spec.label})...`);
  const ort = await getOrt();

  // Prefer WebGPU if adapter is available; gracefully fall back to WASM SIMD
  let canWebGpu = false;
  try {
    const nav = navigator as Navigator & { gpu?: { requestAdapter: () => Promise<unknown> } };
    if (nav.gpu) {
      const adapter = await nav.gpu.requestAdapter();
      canWebGpu = Boolean(adapter);
    }
  } catch {
    canWebGpu = false;
  }

  let session: import('onnxruntime-web/webgpu').InferenceSession | null = null;
  let backend: 'WebGPU GPU' | 'WASM SIMD CPU' = 'WASM SIMD CPU';

  if (canWebGpu) {
    try {
      postProgress(jobId, 'initializing', 45, `Compiling ${spec.label} shaders on WebGPU GPU...`, 'WebGPU GPU');
      session = await ort.InferenceSession.create(bytes, {
        executionProviders: ['webgpu'],
        graphOptimizationLevel: 'all',
      });
      backend = 'WebGPU GPU';
    } catch {
      session = null;
    }
  }

  if (!session) {
    postProgress(jobId, 'initializing', 65, `Loading ${spec.label} on WebAssembly SIMD CPU...`, 'WASM SIMD CPU');
    session = await ort.InferenceSession.create(bytes, {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    });
    backend = 'WASM SIMD CPU';
  }

  const cachedSession: CachedSession = {
    session,
    backend,
    inputName: session.inputNames[0],
    outputName: session.outputNames[0],
  };

  // Keep memory footprint lean if user switches between Photo & Anime models
  if (sessionCache.size >= 1) {
    for (const [k, old] of sessionCache.entries()) {
      if (k !== spec.id) {
        try {
          await old.session.release();
        } catch {
          // ignore
        }
        sessionCache.delete(k);
      }
    }
  }

  sessionCache.set(spec.id, cachedSession);
  return { cachedSession, modelCached: cached };
}

function detectHasAlpha(rgba: Uint8ClampedArray): boolean {
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] < 255) return true;
  }
  return false;
}

function wasmLanczosResize(
  wasm: WasmDspExports | null,
  src: Uint8Array,
  sw: number,
  sh: number,
  dw: number,
  dh: number
): Uint8ClampedArray {
  if (sw === dw && sh === dh) {
    return new Uint8ClampedArray(src);
  }
  if (!wasm) {
    // Clean OffscreenCanvas fallback
    const srcCanvas = new OffscreenCanvas(sw, sh);
    const sctx = srcCanvas.getContext('2d')!;
    const imgData = new ImageData(new Uint8ClampedArray(src), sw, sh);
    sctx.putImageData(imgData, 0, 0);
    const dstCanvas = new OffscreenCanvas(dw, dh);
    const dctx = dstCanvas.getContext('2d')!;
    dctx.imageSmoothingEnabled = true;
    dctx.imageSmoothingQuality = 'high';
    dctx.drawImage(srcCanvas, 0, 0, dw, dh);
    return dctx.getImageData(0, 0, dw, dh).data;
  }

  const srcBytes = sw * sh * 4;
  const dstBytes = dw * dh * 4;
  const srcPtr = wasm.alloc(srcBytes);
  const dstPtr = wasm.alloc(dstBytes);
  if (!srcPtr || !dstPtr) {
    if (srcPtr) wasm.dealloc(srcPtr, srcBytes);
    if (dstPtr) wasm.dealloc(dstPtr, dstBytes);
    throw new Error('Out of WebAssembly memory during Lanczos-3 resampling. Try a smaller scale or image.');
  }

  try {
    new Uint8Array(wasm.memory.buffer, srcPtr, srcBytes).set(src);
    wasm.lanczos3_resize_rgba(srcPtr, sw, sh, dstPtr, dw, dh);
    return new Uint8ClampedArray(new Uint8Array(wasm.memory.buffer, dstPtr, dstBytes).slice());
  } finally {
    wasm.dealloc(srcPtr, srcBytes);
    wasm.dealloc(dstPtr, dstBytes);
  }
}

function wasmEstimateNoise(wasm: WasmDspExports | null, rgba: Uint8Array, w: number, h: number): number {
  if (!wasm || w < 4 || h < 4) return 0;
  const len = w * h * 4;
  const ptr = wasm.alloc(len);
  if (!ptr) return 0;
  try {
    new Uint8Array(wasm.memory.buffer, ptr, len).set(rgba);
    return wasm.estimate_noise_score(ptr, w, h);
  } finally {
    wasm.dealloc(ptr, len);
  }
}

function wasmEnhanceDsp(
  wasm: WasmDspExports | null,
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  denoiseStrength: number,
  sharpenStrength: number,
  contrastBoost: number
): Uint8ClampedArray {
  if (!wasm || (denoiseStrength <= 0.02 && sharpenStrength <= 0.02 && contrastBoost <= 0.01)) {
    return rgba;
  }
  const len = w * h * 4;
  const ptr = wasm.alloc(len);
  if (!ptr) return rgba;
  try {
    new Uint8Array(wasm.memory.buffer, ptr, len).set(rgba);
    wasm.enhance_dsp_rgba(ptr, w, h, denoiseStrength, sharpenStrength, contrastBoost);
    return new Uint8ClampedArray(new Uint8Array(wasm.memory.buffer, ptr, len).slice());
  } finally {
    wasm.dealloc(ptr, len);
  }
}

/**
 * Pure-JS raised-cosine fallback tile blender if Rust WASM wasn't loaded
 */
function jsBlendTile(
  accum: Float32Array,
  weights: Float32Array,
  ow: number,
  oh: number,
  tile: Float32Array,
  tw: number,
  th: number,
  dx: number,
  dy: number,
  feather: number,
  fadeLeft: boolean,
  fadeRight: boolean,
  fadeTop: boolean,
  fadeBottom: boolean
) {
  const f = Math.max(1, feather);
  const wx = new Float32Array(tw).fill(1);
  const wy = new Float32Array(th).fill(1);
  if (fadeLeft) for (let x = 0; x < Math.min(f, tw); x++) wx[x] *= 0.5 - 0.5 * Math.cos((Math.PI * (x + 0.5)) / f);
  if (fadeRight) for (let k = 0; k < Math.min(f, tw); k++) wx[tw - 1 - k] *= 0.5 - 0.5 * Math.cos((Math.PI * (k + 0.5)) / f);
  if (fadeTop) for (let y = 0; y < Math.min(f, th); y++) wy[y] *= 0.5 - 0.5 * Math.cos((Math.PI * (y + 0.5)) / f);
  if (fadeBottom) for (let k = 0; k < Math.min(f, th); k++) wy[th - 1 - k] *= 0.5 - 0.5 * Math.cos((Math.PI * (k + 0.5)) / f);

  const plane = tw * th;
  for (let ty = 0; ty < th; ty++) {
    const oy = dy + ty;
    if (oy >= oh) break;
    const wty = wy[ty];
    const tRow = ty * tw;
    const oRow = oy * ow;
    for (let tx = 0; tx < tw; tx++) {
      const ox = dx + tx;
      if (ox >= ow) break;
      const w = Math.max(1e-5, wx[tx] * wty);
      const ti = tRow + tx;
      const r = Math.min(1, Math.max(0, tile[ti])) * 255;
      const g = Math.min(1, Math.max(0, tile[plane + ti])) * 255;
      const b = Math.min(1, Math.max(0, tile[plane * 2 + ti])) * 255;
      const pi = oRow + ox;
      const ai = pi * 3;
      accum[ai] += r * w;
      accum[ai + 1] += g * w;
      accum[ai + 2] += b * w;
      weights[pi] += w;
    }
  }
}

function getPresetBaseParams(preset: EnhancementPreset): { denoise: number; sharpen: number; contrast: number } {
  switch (preset) {
    case 'high-detail':
      return { denoise: 0.12, sharpen: 1.05, contrast: 0.14 };
    case 'photo':
      return { denoise: 0.42, sharpen: 0.52, contrast: 0.08 };
    case 'artwork':
      return { denoise: 0.55, sharpen: 0.85, contrast: 0.10 };
    case 'text':
      return { denoise: 0.25, sharpen: 1.45, contrast: 0.20 };
    case 'balanced':
    default:
      return { denoise: 0.28, sharpen: 0.78, contrast: 0.10 };
  }
}

interface TileBox {
  x: number;
  y: number;
  w: number;
  h: number;
  fadeLeft: boolean;
  fadeRight: boolean;
  fadeTop: boolean;
  fadeBottom: boolean;
}

function computeTileGrid(srcW: number, srcH: number, tileSize: number, overlap: number): TileBox[] {
  const step = Math.max(16, tileSize - overlap);
  const xs: number[] = [];
  const ys: number[] = [];

  if (srcW <= tileSize) {
    xs.push(0);
  } else {
    for (let x = 0; x < srcW; x += step) {
      if (x + tileSize >= srcW) {
        xs.push(Math.max(0, srcW - tileSize));
        break;
      }
      xs.push(x);
    }
  }

  if (srcH <= tileSize) {
    ys.push(0);
  } else {
    for (let y = 0; y < srcH; y += step) {
      if (y + tileSize >= srcH) {
        ys.push(Math.max(0, srcH - tileSize));
        break;
      }
      ys.push(y);
    }
  }

  const tiles: TileBox[] = [];
  for (let yi = 0; yi < ys.length; yi++) {
    const y = ys[yi];
    const h = Math.min(tileSize, srcH - y);
    for (let xi = 0; xi < xs.length; xi++) {
      const x = xs[xi];
      const w = Math.min(tileSize, srcW - x);
      tiles.push({
        x,
        y,
        w,
        h,
        fadeLeft: xi > 0,
        fadeRight: xi < xs.length - 1,
        fadeTop: yi > 0,
        fadeBottom: yi < ys.length - 1,
      });
    }
  }
  return tiles;
}

async function runNeuralUpscale(
  req: UpscaleRequest,
  srcRgba: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  hasAlpha: boolean,
  wasm: WasmDspExports | null
): Promise<{
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
  backend: string;
  engineLabel: string;
  tilesProcessed: number;
  modelCached: boolean;
}> {
  const spec = MODELS[req.engine as 'esrgan-photo' | 'esrgan-anime'];
  const { cachedSession, modelCached } = await getNeuralSession(spec, req.jobId);
  const ort = await getOrt();
  const { session, backend, inputName, outputName } = cachedSession;

  const nativeScale = spec.nativeScale; // 4x
  const nativeW = srcW * nativeScale;
  const nativeH = srcH * nativeScale;
  const nativePixels = nativeW * nativeH;

  // Choose safe tile size based on hardware accelerator
  const tileSize = backend === 'WebGPU GPU' ? 192 : 96;
  const overlap = backend === 'WebGPU GPU' ? 16 : 12;
  const featherOut = overlap * nativeScale;
  const tiles = computeTileGrid(srcW, srcH, tileSize, overlap);

  // Allocate accumulation buffers (prefer Rust WASM memory if available for speed)
  const useWasmBlend = Boolean(wasm);
  let accumPtr = 0;
  let weightPtr = 0;
  let outPtr = 0;
  let jsAccum: Float32Array | null = null;
  let jsWeights: Float32Array | null = null;

  if (useWasmBlend && wasm) {
    accumPtr = wasm.alloc(nativePixels * 3 * 4);
    weightPtr = wasm.alloc(nativePixels * 4);
    outPtr = wasm.alloc(nativePixels * 4);
    if (!accumPtr || !weightPtr || !outPtr) {
      if (accumPtr) wasm.dealloc(accumPtr, nativePixels * 3 * 4);
      if (weightPtr) wasm.dealloc(weightPtr, nativePixels * 4);
      if (outPtr) wasm.dealloc(outPtr, nativePixels * 4);
      accumPtr = 0;
      weightPtr = 0;
      outPtr = 0;
    } else {
      new Uint8Array(wasm.memory.buffer, accumPtr, nativePixels * 3 * 4).fill(0);
      new Uint8Array(wasm.memory.buffer, weightPtr, nativePixels * 4).fill(0);
    }
  }

  const wasmActive = accumPtr !== 0 && weightPtr !== 0 && outPtr !== 0 && wasm !== null;
  if (!wasmActive) {
    jsAccum = new Float32Array(nativePixels * 3);
    jsWeights = new Float32Array(nativePixels);
  }

  const startLoop = performance.now();

  try {
    for (let idx = 0; idx < tiles.length; idx++) {
      if (cancelledJobs.has(req.jobId)) {
        throw new Error('CANCELLED');
      }

      const tile = tiles[idx];
      const plane = tile.w * tile.h;
      const inputData = new Float32Array(plane * 3);

      // Extract tile RGBA -> planar NCHW float32 [0..1]
      for (let ty = 0; ty < tile.h; ty++) {
        const srcRow = (tile.y + ty) * srcW;
        const dstRow = ty * tile.w;
        for (let tx = 0; tx < tile.w; tx++) {
          const sIdx = (srcRow + tile.x + tx) * 4;
          const dIdx = dstRow + tx;
          inputData[dIdx] = srcRgba[sIdx] * (1 / 255);
          inputData[plane + dIdx] = srcRgba[sIdx + 1] * (1 / 255);
          inputData[plane * 2 + dIdx] = srcRgba[sIdx + 2] * (1 / 255);
        }
      }

      const inputTensor = new ort.Tensor('float32', inputData, [1, 3, tile.h, tile.w]);
      let outputTensor: import('onnxruntime-web/webgpu').Tensor | null = null;
      try {
        const results = await session.run({ [inputName]: inputTensor });
        outputTensor = results[outputName];
        const outData = (await outputTensor.getData()) as Float32Array;
        const outTw = tile.w * nativeScale;
        const outTh = tile.h * nativeScale;

        if (wasmActive && wasm) {
          const tileBytes = outData.byteLength;
          const tilePtr = wasm.alloc(tileBytes);
          if (tilePtr) {
            try {
              new Float32Array(wasm.memory.buffer, tilePtr, outData.length).set(outData);
              wasm.blend_tile_rgb_f32(
                accumPtr,
                weightPtr,
                nativeW,
                nativeH,
                tilePtr,
                outTw,
                outTh,
                tile.x * nativeScale,
                tile.y * nativeScale,
                featherOut,
                tile.fadeLeft ? 1 : 0,
                tile.fadeRight ? 1 : 0,
                tile.fadeTop ? 1 : 0,
                tile.fadeBottom ? 1 : 0
              );
            } finally {
              wasm.dealloc(tilePtr, tileBytes);
            }
          }
        } else if (jsAccum && jsWeights) {
          jsBlendTile(
            jsAccum,
            jsWeights,
            nativeW,
            nativeH,
            outData,
            outTw,
            outTh,
            tile.x * nativeScale,
            tile.y * nativeScale,
            featherOut,
            tile.fadeLeft,
            tile.fadeRight,
            tile.fadeTop,
            tile.fadeBottom
          );
        }
      } finally {
        try {
          inputTensor.dispose();
        } catch {
          // ignore
        }
        try {
          outputTensor?.dispose();
        } catch {
          // ignore
        }
      }

      const doneCount = idx + 1;
      const elapsedSec = (performance.now() - startLoop) / 1000;
      const avgPerTile = elapsedSec / doneCount;
      const etaSec = Math.max(0, Math.round(avgPerTile * (tiles.length - doneCount)));
      const pct = (doneCount / tiles.length) * 85;
      postProgress(
        req.jobId,
        'upscaling',
        pct,
        `Neural tile ${doneCount} / ${tiles.length}${etaSec > 0 ? ` · ~${etaSec}s left` : ''} (${backend})`,
        backend
      );
    }

    // Finalize feathered RGB into 4x RGBA buffer
    let nativeRgba: Uint8ClampedArray;
    if (wasmActive && wasm) {
      const outInit = new Uint8Array(wasm.memory.buffer, outPtr, nativePixels * 4);
      for (let i = 3; i < outInit.length; i += 4) outInit[i] = 255;
      wasm.finalize_tile_accum_rgba(accumPtr, weightPtr, outPtr, nativePixels);
      nativeRgba = new Uint8ClampedArray(new Uint8Array(wasm.memory.buffer, outPtr, nativePixels * 4).slice());
    } else {
      nativeRgba = new Uint8ClampedArray(nativePixels * 4);
      for (let i = 0; i < nativePixels; i++) {
        const w = jsWeights![i];
        const ai = i * 3;
        const oi = i * 4;
        if (w > 1e-6) {
          const inv = 1 / w;
          nativeRgba[oi] = Math.min(255, Math.max(0, Math.round(jsAccum![ai] * inv)));
          nativeRgba[oi + 1] = Math.min(255, Math.max(0, Math.round(jsAccum![ai + 1] * inv)));
          nativeRgba[oi + 2] = Math.min(255, Math.max(0, Math.round(jsAccum![ai + 2] * inv)));
        }
        nativeRgba[oi + 3] = 255;
      }
    }

    // Preserve razor-sharp transparent Alpha channel via Rust WASM Lanczos-3
    if (hasAlpha) {
      postProgress(req.jobId, 'enhancing', 88, 'Reconstructing alpha transparency channel (Lanczos-3)...', backend);
      const alphaSrc = wasmLanczosResize(wasm, new Uint8Array(srcRgba.buffer, srcRgba.byteOffset, srcRgba.byteLength), srcW, srcH, nativeW, nativeH);
      for (let i = 3; i < nativeRgba.length; i += 4) {
        nativeRgba[i] = alphaSrc[i];
      }
    }

    // If user requested 2x or 3x, supersample cleanly down from 4x Real-ESRGAN via Rust WASM Lanczos-3!
    const targetW = srcW * req.scale;
    const targetH = srcH * req.scale;
    let finalRgba = nativeRgba;
    if (req.scale !== nativeScale) {
      postProgress(
        req.jobId,
        'enhancing',
        92,
        `Supersampling 4x neural output down to crisp ${req.scale}x via Rust WASM Lanczos-3...`,
        backend
      );
      finalRgba = wasmLanczosResize(
        wasm,
        new Uint8Array(nativeRgba.buffer, nativeRgba.byteOffset, nativeRgba.byteLength),
        nativeW,
        nativeH,
        targetW,
        targetH
      );
    }

    // Optional subtle post-polish from user fine-tuning sliders (only if > 0)
    const polishDenoise = (req.denoise / 100) * 0.45;
    const polishSharpen = (req.sharpen / 100) * 0.85;
    const polishContrast = (req.contrast / 100) * 0.16;
    if (polishDenoise > 0.02 || polishSharpen > 0.02 || polishContrast > 0.01) {
      postProgress(req.jobId, 'enhancing', 95, 'Applying luminance-safe finish polish...', backend);
      finalRgba = wasmEnhanceDsp(wasm, finalRgba, targetW, targetH, polishDenoise, polishSharpen, polishContrast);
    }

    return {
      rgba: finalRgba,
      width: targetW,
      height: targetH,
      backend,
      engineLabel: spec.label,
      tilesProcessed: tiles.length,
      modelCached,
    };
  } finally {
    if (wasmActive && wasm) {
      wasm.dealloc(accumPtr, nativePixels * 3 * 4);
      wasm.dealloc(weightPtr, nativePixels * 4);
      wasm.dealloc(outPtr, nativePixels * 4);
    }
  }
}

async function runTurboWasmUpscale(
  req: UpscaleRequest,
  srcRgba: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  wasm: WasmDspExports | null
): Promise<{
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
  backend: string;
  engineLabel: string;
  tilesProcessed: number;
  modelCached: boolean;
}> {
  const targetW = srcW * req.scale;
  const targetH = srcH * req.scale;
  const backend = wasm ? 'Rust WebAssembly DSP' : 'Canvas Bicubic Fallback';

  postProgress(req.jobId, 'upscaling', 25, `Running separable Lanczos-3 resampling (${req.scale}x)...`, backend);
  const resized = wasmLanczosResize(
    wasm,
    new Uint8Array(srcRgba.buffer, srcRgba.byteOffset, srcRgba.byteLength),
    srcW,
    srcH,
    targetW,
    targetH
  );

  if (cancelledJobs.has(req.jobId)) throw new Error('CANCELLED');

  const base = getPresetBaseParams(req.preset);
  // Blend preset baseline with user fine-tuning sliders (50 = preset default)
  const denoiseMult = req.denoise / 50;
  const sharpenMult = req.sharpen / 50;
  const contrastMult = req.contrast / 50;

  const finalDenoise = Math.min(1, base.denoise * denoiseMult);
  const finalSharpen = Math.min(1.9, base.sharpen * sharpenMult);
  const finalContrast = Math.min(0.32, base.contrast * contrastMult);

  postProgress(
    req.jobId,
    'enhancing',
    65,
    'Applying YCbCr bilateral denoise & halo-guarded edge sharpening...',
    backend
  );
  const enhanced = wasmEnhanceDsp(wasm, resized, targetW, targetH, finalDenoise, finalSharpen, finalContrast);

  return {
    rgba: enhanced,
    width: targetW,
    height: targetH,
    backend,
    engineLabel: 'Turbo Rust-WASM Lanczos-3 + YCbCr DSP',
    tilesProcessed: 1,
    modelCached: true,
  };
}

self.onmessage = async (e: MessageEvent<WorkerCommand>) => {
  const msg = e.data;

  if (msg.type === 'cancel') {
    if (msg.jobId) cancelledJobs.add(msg.jobId);
    if (activeJobId) cancelledJobs.add(activeJobId);
    return;
  }

  if (msg.type === 'clear-cache') {
    try {
      if (typeof caches !== 'undefined') {
        await caches.delete(MODEL_CACHE_NAME);
      }
      for (const s of sessionCache.values()) {
        try {
          await s.session.release();
        } catch {
          // ignore
        }
      }
      sessionCache.clear();
      self.postMessage({ type: 'cache-cleared' });
    } catch {
      self.postMessage({ type: 'cache-cleared' });
    }
    return;
  }

  if (msg.type !== 'upscale') return;

  const { jobId, imageBitmap, scale, origin } = msg;
  activeJobId = jobId;
  cancelledJobs.delete(jobId);
  const t0 = performance.now();

  try {
    const srcW = imageBitmap.width;
    const srcH = imageBitmap.height;
    const dstW = srcW * scale;
    const dstH = srcH * scale;

    // Hard browser canvas & neural intermediate safety check before allocation
    if (dstW > 16384 || dstH > 16384 || dstW * dstH > 67_108_864) {
      throw new Error(
        `Target resolution (${dstW} × ${dstH}, ${((dstW * dstH) / 1e6).toFixed(1)} MP) exceeds safe browser memory limits (max 64 MP / 16,384 px edge). Try 2x scale or resize first.`
      );
    }
    if (msg.engine !== 'turbo-wasm' && (srcW * 4 > 12000 || srcH * 4 > 12000 || srcW * srcH > 4_000_000)) {
      throw new Error(
        `Source image (${srcW} × ${srcH}, ${((srcW * srcH) / 1e6).toFixed(1)} MP) is too large for 4x Neural Real-ESRGAN in browser RAM (max 4 MP input -> 64 MP output). Switch to Turbo Rust-WASM DSP for huge photos, or downscale below 2000px first.`
      );
    }

    // Extract source pixels and release ImageBitmap VRAM immediately!
    const srcCanvas = new OffscreenCanvas(srcW, srcH);
    const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
    if (!srcCtx) throw new Error('Could not acquire 2D context on OffscreenCanvas.');
    srcCtx.drawImage(imageBitmap, 0, 0);
    imageBitmap.close();

    const srcData = srcCtx.getImageData(0, 0, srcW, srcH).data;
    const hasAlpha = detectHasAlpha(srcData);

    postProgress(jobId, 'wasm', 5, 'Loading Rust WebAssembly DSP core...');
    const wasm = await loadWasmDsp(origin);
    const noiseBefore = wasmEstimateNoise(wasm, new Uint8Array(srcData.buffer, srcData.byteOffset, srcData.byteLength), srcW, srcH);

    let result: {
      rgba: Uint8ClampedArray;
      width: number;
      height: number;
      backend: string;
      engineLabel: string;
      tilesProcessed: number;
      modelCached: boolean;
    };

    if (msg.engine === 'turbo-wasm') {
      result = await runTurboWasmUpscale(msg, srcData, srcW, srcH, wasm);
    } else {
      result = await runNeuralUpscale(msg, srcData, srcW, srcH, hasAlpha, wasm);
    }

    if (cancelledJobs.has(jobId)) {
      throw new Error('CANCELLED');
    }

    const noiseAfter = wasmEstimateNoise(
      wasm,
      new Uint8Array(result.rgba.buffer, result.rgba.byteOffset, result.rgba.byteLength),
      result.width,
      result.height
    );

    postProgress(jobId, 'encoding', 97, 'Encoding lossless PNG output...', result.backend);
    const outCanvas = new OffscreenCanvas(result.width, result.height);
    const outCtx = outCanvas.getContext('2d', { alpha: true });
    if (!outCtx) throw new Error('Could not acquire output 2D context.');
    const outImageData = new ImageData(new Uint8ClampedArray(result.rgba), result.width, result.height);
    outCtx.putImageData(outImageData, 0, 0);

    const blob = await outCanvas.convertToBlob({ type: 'image/png' });
    const elapsedMs = Math.round(performance.now() - t0);

    self.postMessage({
      type: 'success',
      jobId,
      blob,
      width: result.width,
      height: result.height,
      backend: result.backend,
      engineLabel: result.engineLabel,
      elapsedMs,
      tilesProcessed: result.tilesProcessed,
      noiseBefore: Number(noiseBefore.toFixed(1)),
      noiseAfter: Number(noiseAfter.toFixed(1)),
      hasAlpha,
      modelCached: result.modelCached,
    });
  } catch (err: unknown) {
    try {
      imageBitmap.close();
    } catch {
      // already closed
    }
    if (err instanceof Error && err.message === 'CANCELLED') {
      self.postMessage({ type: 'cancelled', jobId });
    } else {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred during upscaling.';
      self.postMessage({ type: 'error', jobId, error: message });
    }
  } finally {
    if (activeJobId === jobId) activeJobId = null;
    cancelledJobs.delete(jobId);
  }
};
