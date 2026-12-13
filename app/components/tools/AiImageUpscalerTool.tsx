'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Upload,
  Download,
  Maximize,
  Zap,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Wand2,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Trash2,
  Plus,
  X,
  Cpu,
  SlidersHorizontal,
  Eye,
  Archive,
  CheckCircle2,
  Info,
  MoveHorizontal,
  Image as ImageIcon,
} from 'lucide-react';
import type { UpscalerEngine, EnhancementPreset } from '@/app/workers/image-upscaler.worker';

interface ProcessedMeta {
  width: number;
  height: number;
  scale: 2 | 3 | 4;
  engine: UpscalerEngine;
  engineLabel: string;
  backend: string;
  elapsedMs: number;
  tilesProcessed: number;
  noiseBefore: number;
  noiseAfter: number;
  hasAlpha: boolean;
  pngSize: number;
  modelCached?: boolean;
}

interface QueueItem {
  id: string;
  file: File;
  originalUrl: string;
  originalWidth: number;
  originalHeight: number;
  enhancedUrl: string | null;
  enhancedBlob: Blob | null;
  meta: ProcessedMeta | null;
  status: 'idle' | 'processing' | 'done' | 'error';
  error?: string;
}

interface ProgressState {
  stage: string;
  percent: number;
  detail: string;
  backend?: string;
}

const MAX_QUEUE_FILES = 10;
const MAX_UPLOAD_MP = 25;
const MAX_NEURAL_INPUT_MP = 4;

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

async function generateSampleFile(kind: 'photo' | 'logo'): Promise<File> {
  const canvas = document.createElement('canvas');
  if (kind === 'photo') {
    canvas.width = 240;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 110);
    sky.addColorStop(0, '#1e3a8a');
    sky.addColorStop(0.6, '#f97316');
    sky.addColorStop(1, '#fde047');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 240, 160);
    // Sun
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(178, 52, 18, 0, Math.PI * 2);
    ctx.fill();
    // Distant mountains
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(0, 115);
    ctx.lineTo(52, 55);
    ctx.lineTo(108, 98);
    ctx.lineTo(162, 46);
    ctx.lineTo(240, 112);
    ctx.lineTo(240, 160);
    ctx.lineTo(0, 160);
    ctx.closePath();
    ctx.fill();
    // Foreground ridge & pine silhouettes
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.lineTo(80, 96);
    ctx.lineTo(160, 120);
    ctx.lineTo(240, 102);
    ctx.lineTo(240, 160);
    ctx.lineTo(0, 160);
    ctx.closePath();
    ctx.fill();
    // Cabin & windows
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(36, 114, 34, 24);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(42, 121, 8, 8);
    ctx.fillRect(56, 121, 8, 8);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(32, 115);
    ctx.lineTo(53, 100);
    ctx.lineTo(74, 115);
    ctx.closePath();
    ctx.fill();
    // Water reflection
    ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
    for (let y = 142; y < 158; y += 3) {
      ctx.fillRect(156 + ((y * 7) % 10), y, 36 - (y - 142), 1.5);
    }
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((b) => resolve(b!), 'image/jpeg', 0.52)
    );
    return new File([blob], 'sample-lowres-sunset.jpg', { type: 'image/jpeg' });
  }

  // Crisp low-res transparent logo & typography sample
  canvas.width = 260;
  canvas.height = 140;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 260, 140);
  // Emblem badge
  const grad = ctx.createLinearGradient(20, 20, 96, 116);
  grad.addColorStop(0, '#518231');
  grad.addColorStop(1, '#10b981');
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(18, 28, 76, 76, 18);
  } else {
    ctx.rect(18, 28, 76, 76);
  }
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(38, 84);
  ctx.lineTo(56, 46);
  ctx.lineTo(74, 84);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('NEXUS', 108, 66);
  ctx.fillStyle = '#518231';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('4K SUPER-RES', 110, 88);
  ctx.fillStyle = '#64748b';
  ctx.font = '11px sans-serif';
  ctx.fillText('Transparent PNG Test', 110, 105);

  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b!), 'image/png')
  );
  return new File([blob], 'sample-logo-transparent.png', { type: 'image/png' });
}

async function convertBlobFormat(
  sourceBlob: Blob,
  format: 'image/png' | 'image/jpeg' | 'image/webp',
  quality: number
): Promise<Blob> {
  if (format === 'image/png') return sourceBlob;
  const bitmap = await createImageBitmap(sourceBlob);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    // Fill white background before drawing transparent PNG to JPG (prevents black background!)
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(bitmap, 0, 0);
    const out = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, format, quality)
    );
    if (!out) throw new Error('Image format conversion failed.');
    return out;
  } finally {
    bitmap.close();
  }
}

export default function AiImageUpscalerTool() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Engine & Parameters
  const [engine, setEngine] = useState<UpscalerEngine>('esrgan-photo');
  const [scale, setScale] = useState<2 | 3 | 4>(2);
  const [preset, setPreset] = useState<EnhancementPreset>('balanced');
  const [sharpen, setSharpen] = useState<number>(0); // 0 in neural mode (pure ESRGAN), 50 in turbo mode
  const [denoise, setDenoise] = useState<number>(0);
  const [contrast, setContrast] = useState<number>(0);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Export Settings
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [exportQuality, setExportQuality] = useState<number>(0.92);
  const [exporting, setExporting] = useState(false);
  const [zipExporting, setZipExporting] = useState(false);

  // Processing & Progress State
  const [isProcessing, setIsProcessing] = useState(false);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [cacheNotice, setCacheNotice] = useState<string | null>(null);

  // Viewer & Slider State
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [zoom, setZoom] = useState<number>(1); // 1 = Fit, 2 = 200%, 3 = 300%, 4 = 400%
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [holdingOriginal, setHoldingOriginal] = useState(false);
  const isDraggingSliderRef = useRef(false);
  const isPanningRef = useRef(false);
  const panStartRef = useRef<{ x: number; y: number; origX: number; origY: number }>({
    x: 0,
    y: 0,
    origX: 0,
    origY: 0,
  });

  const viewportRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const workerRef = useRef<Worker | null>(null);
  const pendingJobResolveRef = useRef<((ok: boolean) => void) | null>(null);
  const activeJobIdRef = useRef<string | null>(null);
  const batchAbortRef = useRef(false);
  const allocatedUrlsRef = useRef<Set<string>>(new Set());

  const activeItem = useMemo(
    () => queue.find((item) => item.id === activeId) || queue[0] || null,
    [queue, activeId]
  );

  // Track & cleanly revoke object URLs
  const createTrackedUrl = useCallback((blob: Blob): string => {
    const url = URL.createObjectURL(blob);
    allocatedUrlsRef.current.add(url);
    return url;
  }, []);

  const revokeTrackedUrl = useCallback((url: string | null | undefined) => {
    if (!url) return;
    if (allocatedUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      allocatedUrlsRef.current.delete(url);
    }
  }, []);

  // Initialize Web Worker cleanly with full error recovery
  const initWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
    }
    const worker = new Worker(
      new URL('../../workers/image-upscaler.worker.ts', import.meta.url),
      { type: 'module' }
    );

    worker.onmessage = (e: MessageEvent) => {
      const data = e.data;
      if (data.type === 'cache-cleared') {
        setCacheNotice('Cached AI model weights cleared from browser storage.');
        setTimeout(() => setCacheNotice(null), 4000);
        return;
      }

      if (data.type === 'progress') {
        setProgress({
          stage: data.stage,
          percent: data.percent,
          detail: data.detail,
          backend: data.backend,
        });
        return;
      }

      if (data.type === 'success') {
        const enhancedUrl = createTrackedUrl(data.blob);
        setQueue((prev) =>
          prev.map((item) => {
            if (item.id !== data.jobId) return item;
            if (item.enhancedUrl) revokeTrackedUrl(item.enhancedUrl);
            return {
              ...item,
              enhancedUrl,
              enhancedBlob: data.blob,
              status: 'done',
              error: undefined,
              meta: {
                width: data.width,
                height: data.height,
                scale: Math.round(data.width / item.originalWidth) as 2 | 3 | 4,
                engine: data.engineLabel.includes('Anime')
                  ? 'esrgan-anime'
                  : data.engineLabel.includes('ESRGAN')
                    ? 'esrgan-photo'
                    : 'turbo-wasm',
                engineLabel: data.engineLabel,
                backend: data.backend,
                elapsedMs: data.elapsedMs,
                tilesProcessed: data.tilesProcessed,
                noiseBefore: data.noiseBefore,
                noiseAfter: data.noiseAfter,
                hasAlpha: data.hasAlpha,
                pngSize: data.blob.size,
                modelCached: data.modelCached,
              },
            };
          })
        );
        setIsProcessing(false);
        setProgress(null);
        activeJobIdRef.current = null;
        pendingJobResolveRef.current?.(true);
        pendingJobResolveRef.current = null;
        return;
      }

      if (data.type === 'cancelled') {
        setQueue((prev) =>
          prev.map((item) => (item.id === data.jobId ? { ...item, status: item.enhancedUrl ? 'done' : 'idle' } : item))
        );
        setIsProcessing(false);
        setProgress(null);
        activeJobIdRef.current = null;
        pendingJobResolveRef.current?.(false);
        pendingJobResolveRef.current = null;
        return;
      }

      if (data.type === 'error') {
        const msg = data.error || 'Upscaling failed unexpectedly.';
        setQueue((prev) =>
          prev.map((item) => (item.id === data.jobId ? { ...item, status: 'error', error: msg } : item))
        );
        setGlobalError(msg);
        setIsProcessing(false);
        setProgress(null);
        activeJobIdRef.current = null;
        pendingJobResolveRef.current?.(false);
        pendingJobResolveRef.current = null;
      }
    };

    worker.onerror = (err) => {
      const msg = err.message || 'The local processing worker encountered a memory or runtime error. Try Turbo Rust-WASM or 2x scale.';
      setGlobalError(msg);
      setIsProcessing(false);
      setIsBatchRunning(false);
      setProgress(null);
      if (activeJobIdRef.current) {
        const failedId = activeJobIdRef.current;
        setQueue((prev) =>
          prev.map((item) => (item.id === failedId ? { ...item, status: 'error', error: msg } : item))
        );
        activeJobIdRef.current = null;
      }
      pendingJobResolveRef.current?.(false);
      pendingJobResolveRef.current = null;
    };

    workerRef.current = worker;
  }, [createTrackedUrl, revokeTrackedUrl]);

  useEffect(() => {
    initWorker();
    const urls = allocatedUrlsRef.current;
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
      for (const u of urls) {
        URL.revokeObjectURL(u);
      }
      urls.clear();
    };
  }, [initWorker]);

  // Reset sensible fine-tuning slider defaults when switching between Neural & Turbo DSP
  const handleEngineChange = (nextEngine: UpscalerEngine) => {
    setEngine(nextEngine);
    if (nextEngine === 'turbo-wasm') {
      if (sharpen === 0 && denoise === 0 && contrast === 0) {
        setSharpen(50);
        setDenoise(50);
        setContrast(50);
      }
    } else {
      setSharpen(0);
      setDenoise(0);
      setContrast(0);
    }
  };

  // Add one or multiple image files safely
  const ingestFiles = useCallback(
    async (fileList: FileList | File[]) => {
      setGlobalError(null);
      const rawFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
      if (rawFiles.length === 0) {
        setGlobalError('Please select valid image files (JPG, PNG, WebP, AVIF, BMP).');
        return;
      }

      const remainingSlots = Math.max(0, MAX_QUEUE_FILES - queue.length);
      if (remainingSlots === 0) {
        setGlobalError(`Queue limit reached (${MAX_QUEUE_FILES} images). Remove an image to add more.`);
        return;
      }

      const toLoad = rawFiles.slice(0, remainingSlots);
      const loaded: QueueItem[] = [];

      for (const file of toLoad) {
        try {
          const bitmap = await createImageBitmap(file);
          const w = bitmap.width;
          const h = bitmap.height;
          bitmap.close(); // Release GPU texture immediately!

          if (w * h > MAX_UPLOAD_MP * 1_000_000) {
            setGlobalError(
              `"${file.name}" (${w}×${h}, ${((w * h) / 1e6).toFixed(1)} MP) exceeds the ${MAX_UPLOAD_MP} MP browser safety cap.`
            );
            continue;
          }

          const originalUrl = createTrackedUrl(file);
          loaded.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            file,
            originalUrl,
            originalWidth: w,
            originalHeight: h,
            enhancedUrl: null,
            enhancedBlob: null,
            meta: null,
            status: 'idle',
          });
        } catch {
          setGlobalError(`Could not decode "${file.name}". The file may be corrupted or an unsupported format.`);
        }
      }

      if (loaded.length > 0) {
        // Auto-select Turbo Rust-WASM if user uploads a giant >4MP camera photo so they never hit neural OOM
        const first = loaded[0];
        if (first.originalWidth * first.originalHeight > MAX_NEURAL_INPUT_MP * 1_000_000 && engine !== 'turbo-wasm') {
          setEngine('turbo-wasm');
          setSharpen(50);
          setDenoise(50);
          setContrast(50);
        }
        setQueue((prev) => [...prev, ...loaded]);
        setActiveId(first.id);
        setSliderPos(50);
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    },
    [queue.length, createTrackedUrl, engine]
  );

  // Global Ctrl+V Clipboard Paste support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const files: File[] = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const f = items[i].getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length > 0) {
        e.preventDefault();
        void ingestFiles(files);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [ingestFiles]);

  // Run single upscale job in Worker (returns promise for sequential batch execution)
  const runUpscaleForItem = useCallback(
    async (item: QueueItem): Promise<boolean> => {
      if (!workerRef.current) initWorker();
      const worker = workerRef.current;
      if (!worker) return false;

      // Smart pre-check before sending to worker
      const targetW = item.originalWidth * scale;
      const targetH = item.originalHeight * scale;
      if (targetW > 16384 || targetH > 16384 || targetW * targetH > 67_108_864) {
        const msg = `Target output (${targetW}×${targetH}) exceeds browser 64 MP / 16,384 px limit. Choose 2x scale.`;
        setGlobalError(msg);
        setQueue((prev) => prev.map((q) => (q.id === item.id ? { ...q, status: 'error', error: msg } : q)));
        return false;
      }

      if (engine !== 'turbo-wasm' && item.originalWidth * item.originalHeight > MAX_NEURAL_INPUT_MP * 1_000_000) {
        const msg = `Image is ${((item.originalWidth * item.originalHeight) / 1e6).toFixed(1)} MP. Neural Real-ESRGAN supports up to ${MAX_NEURAL_INPUT_MP} MP input in browser RAM — switch to Turbo Rust-WASM DSP for huge photos.`;
        setGlobalError(msg);
        setQueue((prev) => prev.map((q) => (q.id === item.id ? { ...q, status: 'error', error: msg } : q)));
        return false;
      }

      setGlobalError(null);
      setIsProcessing(true);
      activeJobIdRef.current = item.id;
      setProgress({ stage: 'wasm', percent: 2, detail: 'Preparing image buffer...' });
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'processing', error: undefined } : q))
      );

      try {
        const freshBitmap = await createImageBitmap(item.file);
        return await new Promise<boolean>((resolve) => {
          pendingJobResolveRef.current = resolve;
          worker.postMessage(
            {
              type: 'upscale',
              jobId: item.id,
              imageBitmap: freshBitmap,
              engine,
              scale,
              preset,
              sharpen,
              denoise,
              contrast,
              origin: window.location.origin,
            },
            [freshBitmap]
          );
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to decode image for worker.';
        setGlobalError(msg);
        setIsProcessing(false);
        setProgress(null);
        activeJobIdRef.current = null;
        return false;
      }
    },
    [engine, scale, preset, sharpen, denoise, contrast, initWorker]
  );

  const handleUpscaleActive = async () => {
    if (!activeItem || isProcessing) return;
    await runUpscaleForItem(activeItem);
  };

  const handleUpscaleAllBatch = async () => {
    if (isProcessing || queue.length === 0) return;
    batchAbortRef.current = false;
    setIsBatchRunning(true);
    const pending = queue.filter((q) => q.status !== 'done');
    const targets = pending.length > 0 ? pending : queue;
    for (const item of targets) {
      if (batchAbortRef.current) break;
      setActiveId(item.id);
      const ok = await runUpscaleForItem(item);
      if (!ok && batchAbortRef.current) break;
    }
    setIsBatchRunning(false);
  };

  const handleCancel = () => {
    batchAbortRef.current = true;
    setIsBatchRunning(false);
    if (workerRef.current && activeJobIdRef.current) {
      workerRef.current.postMessage({ type: 'cancel', jobId: activeJobIdRef.current });
    }
  };

  const handleRemoveItem = (id: string) => {
    setQueue((prev) => {
      const target = prev.find((q) => q.id === id);
      if (target) {
        revokeTrackedUrl(target.originalUrl);
        revokeTrackedUrl(target.enhancedUrl);
      }
      const next = prev.filter((q) => q.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id || null);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    handleCancel();
    for (const item of queue) {
      revokeTrackedUrl(item.originalUrl);
      revokeTrackedUrl(item.enhancedUrl);
    }
    setQueue([]);
    setActiveId(null);
    setGlobalError(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleLoadSample = async (kind: 'photo' | 'logo') => {
    const file = await generateSampleFile(kind);
    if (kind === 'logo') {
      setEngine('esrgan-anime');
      setSharpen(0);
      setDenoise(0);
      setContrast(0);
    } else {
      setEngine('esrgan-photo');
      setSharpen(0);
      setDenoise(0);
      setContrast(0);
    }
    setScale(4);
    await ingestFiles([file]);
  };

  // Single image download (with proper white background compositing for JPG!)
  const handleDownloadActive = async () => {
    if (!activeItem?.enhancedBlob || !activeItem.meta) return;
    setExporting(true);
    setGlobalError(null);
    try {
      const outBlob = await convertBlobFormat(activeItem.enhancedBlob, exportFormat, exportQuality);
      const ext = exportFormat === 'image/jpeg' ? 'jpg' : exportFormat === 'image/webp' ? 'webp' : 'png';
      const baseName = activeItem.file.name.replace(/\.[^.]+$/, '') || 'image';
      const url = URL.createObjectURL(outBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${baseName}_${activeItem.meta.scale}x_upscaled.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err: unknown) {
      setGlobalError(err instanceof Error ? err.message : 'Failed to export enhanced image.');
    } finally {
      setExporting(false);
    }
  };

  // Batch ZIP export
  const handleDownloadAllZip = async () => {
    const completed = queue.filter((q) => q.enhancedBlob && q.meta);
    if (completed.length === 0) return;
    setZipExporting(true);
    setGlobalError(null);
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      const ext = exportFormat === 'image/jpeg' ? 'jpg' : exportFormat === 'image/webp' ? 'webp' : 'png';

      for (let i = 0; i < completed.length; i++) {
        const item = completed[i];
        const outBlob = await convertBlobFormat(item.enhancedBlob!, exportFormat, exportQuality);
        const baseName = item.file.name.replace(/\.[^.]+$/, '') || `image-${i + 1}`;
        zip.file(`${baseName}_${item.meta!.scale}x.${ext}`, outBlob);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `nexus-upscaled-batch-${completed.length}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err: unknown) {
      setGlobalError(err instanceof Error ? err.message : 'Failed to build batch ZIP archive.');
    } finally {
      setZipExporting(false);
    }
  };

  // Unified Drag & Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void ingestFiles(e.dataTransfer.files);
    }
  };

  // Pixel-Perfect Pointer Controls for Slider & Zoom Pan
  const updateSliderFromClientX = useCallback((clientX: number) => {
    if (!viewportRef.current) return;
    const rect = viewportRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, pct)));
  }, []);

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activeItem?.enhancedUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (zoom > 1) {
      isPanningRef.current = true;
      panStartRef.current = { x: e.clientX, y: e.clientY, origX: pan.x, origY: pan.y };
    } else {
      isDraggingSliderRef.current = true;
      updateSliderFromClientX(e.clientX);
    }
  };

  const handleSliderHandlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingSliderRef.current = true;
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDraggingSliderRef.current) {
      updateSliderFromClientX(e.clientX);
    } else if (isPanningRef.current && zoom > 1) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      setPan({ x: panStartRef.current.origX + dx, y: panStartRef.current.origY + dy });
    }
  };

  const handlePointerUp = () => {
    isDraggingSliderRef.current = false;
    isPanningRef.current = false;
  };

  const adjustZoom = (nextZoom: number) => {
    const clamped = Math.max(1, Math.min(4, nextZoom));
    setZoom(clamped);
    if (clamped === 1) setPan({ x: 0, y: 0 });
  };

  const completedCount = queue.filter((q) => q.status === 'done').length;
  const settingsChangedSinceRun = Boolean(
    activeItem?.meta && (activeItem.meta.scale !== scale || activeItem.meta.engine !== engine)
  );
  const activeTargetW = activeItem ? activeItem.originalWidth * scale : 0;
  const activeTargetH = activeItem ? activeItem.originalHeight * scale : 0;
  const activeTargetMp = (activeTargetW * activeTargetH) / 1_000_000;
  const neuralInputTooBig = Boolean(
    activeItem && engine !== 'turbo-wasm' && activeItem.originalWidth * activeItem.originalHeight > MAX_NEURAL_INPUT_MP * 1_000_000
  );

  return (
    <div
      className="space-y-6"
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/avif,image/bmp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            void ingestFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {/* Studio Header Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-[#518231] dark:text-[#6fa844]" />
            <span>Dual-Engine AI Upscaler Studio</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Real-ESRGAN Neural Super-Resolution (WebGPU / ONNX WASM) + Rust WebAssembly Lanczos-3 DSP — 100% local, zero uploads.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 px-3 py-1 rounded-full">
            <Zap className="w-3.5 h-3.5" />
            <span>Zero Cloud Uploads</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1 rounded-full">
            <Cpu className="w-3.5 h-3.5 text-[#518231] dark:text-[#6fa844]" />
            <span>ONNX + Rust WASM</span>
          </span>
        </div>
      </div>

      {/* Error & Notice Banners */}
      {globalError && (
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-4 rounded-xl flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-800 dark:text-red-300 font-medium">{globalError}</p>
          </div>
          <button
            type="button"
            onClick={() => setGlobalError(null)}
            className="text-red-500 hover:text-red-700 p-0.5 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {cacheNotice && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-3.5 rounded-xl flex items-center gap-2.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 size={16} />
          <span>{cacheNotice}</span>
        </div>
      )}

      {/* ==================== EMPTY UPLOAD ZONE ==================== */}
      {queue.length === 0 ? (
        <div className="space-y-4">
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`flex flex-col items-center justify-center w-full min-h-[300px] p-8 border-2 border-dashed rounded-2xl cursor-pointer transition-all text-center ${
              dragActive
                ? 'border-[#518231] bg-[#518231]/10 scale-[1.01]'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 hover:border-[#518231] dark:hover:border-[#6fa844]'
            }`}
          >
            <div className="w-16 h-16 mb-4 rounded-2xl bg-[#518231]/10 dark:bg-[#518231]/20 flex items-center justify-center">
              <Upload className="w-8 h-8 text-[#518231] dark:text-[#6fa844]" />
            </div>
            <p className="mb-1.5 text-lg sm:text-xl font-extrabold text-slate-800 dark:text-slate-100">
              {dragActive ? 'Drop images to upscale locally' : 'Drop images, click to browse, or press Ctrl+V'}
            </p>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md">
              Supports PNG (with transparency), JPG, WebP, AVIF, BMP · Up to {MAX_QUEUE_FILES} files batch queue · 100% browser-local
            </p>
            <span className="mt-5 px-5 py-2.5 bg-[#518231] hover:bg-[#436c29] text-white font-bold text-xs rounded-xl shadow-sm">
              Select Images
            </span>
          </div>

          {/* 1-Click Built-In Sample Images */}
          <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
              <Sparkles size={15} className="text-[#518231]" />
              <span>Want to test Real-ESRGAN immediately? Load a built-in low-res sample:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleLoadSample('photo')}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:border-[#518231] text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ImageIcon size={13} className="text-[#518231]" />
                <span>Low-Res Photo (240×160 JPG)</span>
              </button>
              <button
                type="button"
                onClick={() => void handleLoadSample('logo')}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:border-[#518231] text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Sparkles size={13} className="text-[#518231]" />
                <span>Transparent Logo &amp; Text (PNG)</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== STUDIO WORKSPACE ==================== */
        <div className="space-y-5">
          {/* Batch Queue Strip */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
              {queue.map((item) => {
                const selected = item.id === activeItem?.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setActiveId(item.id);
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                    }}
                    className={`relative group shrink-0 flex items-center gap-2 pl-1.5 pr-7 py-1.5 rounded-xl border cursor-pointer transition-all ${
                      selected
                        ? 'border-[#518231] bg-[#518231]/10 dark:bg-[#518231]/20'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-slate-400'
                    }`}
                  >
                    <img
                      src={item.enhancedUrl || item.originalUrl}
                      alt={item.file.name}
                      className="w-9 h-9 rounded-lg object-cover bg-slate-200 dark:bg-slate-800 shrink-0"
                    />
                    <div className="min-w-0 max-w-[115px]">
                      <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">
                        {item.file.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <span>
                          {item.originalWidth}×{item.originalHeight}
                        </span>
                        {item.status === 'done' && (
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                            · {item.meta?.scale}x
                          </span>
                        )}
                        {item.status === 'processing' && (
                          <span className="text-amber-600 font-bold">· ...</span>
                        )}
                        {item.status === 'error' && (
                          <span className="text-red-500 font-bold">· err</span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveItem(item.id);
                      }}
                      className="absolute top-1 right-1 p-0.5 rounded text-slate-400 hover:text-red-500 cursor-pointer"
                      aria-label={`Remove ${item.file.name}`}
                    >
                      <X size={12} />
                    </button>
                  </div>
                );
              })}

              {queue.length < MAX_QUEUE_FILES && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="shrink-0 h-12 px-3 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#518231] text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Add</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {queue.length > 1 && (
                <button
                  type="button"
                  onClick={() => void handleUpscaleAllBatch()}
                  disabled={isProcessing}
                  className="px-3 py-1.5 rounded-xl bg-[#518231] hover:bg-[#436c29] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles size={13} />
                  <span>Upscale All ({queue.length})</span>
                </button>
              )}
              {completedCount > 1 && (
                <button
                  type="button"
                  onClick={() => void handleDownloadAllZip()}
                  disabled={zipExporting}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Archive size={13} />
                  <span>{zipExporting ? 'Zipping...' : `ZIP (${completedCount})`}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleClearAll}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-red-100 dark:hover:bg-red-950/60 text-slate-600 dark:text-slate-300 hover:text-red-600 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Main 2-Column Studio Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* LEFT PANEL: Pixel-Perfect Comparison Viewport + Telemetry */}
            <div className="lg:col-span-2 space-y-4">
              {/* Zoom & View Toolbar */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-500 dark:text-slate-400 mr-1">Zoom:</span>
                  {[1, 2, 3, 4].map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => adjustZoom(z)}
                      className={`px-2.5 py-1 rounded-lg font-mono font-bold transition-colors cursor-pointer ${
                        zoom === z
                          ? 'bg-[#518231] text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {z === 1 ? 'Fit' : `${z * 100}%`}
                    </button>
                  ))}
                  {zoom > 1 && (
                    <button
                      type="button"
                      onClick={() => adjustZoom(1)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#518231] cursor-pointer"
                      title="Reset zoom & pan"
                    >
                      <RotateCcw size={13} />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {activeItem?.enhancedUrl && (
                    <button
                      type="button"
                      onPointerDown={() => setHoldingOriginal(true)}
                      onPointerUp={() => setHoldingOriginal(false)}
                      onPointerLeave={() => setHoldingOriginal(false)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold flex items-center gap-1 select-none cursor-pointer"
                    >
                      <Eye size={13} />
                      <span>Hold for Original</span>
                    </button>
                  )}
                  <div className="hidden sm:flex items-center gap-1 text-slate-400">
                    <ZoomOut size={13} />
                    <span>{zoom > 1 ? 'Drag image to pan · Drag divider to compare' : 'Drag divider to compare'}</span>
                    <ZoomIn size={13} />
                  </div>
                </div>
              </div>

              {/* Pixel-Aligned clip-path Viewport */}
              {activeItem && (
                <div
                  ref={viewportRef}
                  onPointerDown={handleViewportPointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{
                    backgroundImage:
                      'linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)',
                    backgroundSize: '20px 20px',
                    backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                    backgroundColor: '#0f172a',
                  }}
                  className={`relative w-full h-[380px] sm:h-[480px] rounded-2xl overflow-hidden touch-none select-none shadow-lg border border-slate-200 dark:border-slate-700 ${
                    activeItem.enhancedUrl
                      ? zoom > 1
                        ? 'cursor-grab active:cursor-grabbing'
                        : 'cursor-ew-resize'
                      : 'cursor-default'
                  }`}
                >
                  {/* Layer 1: Original Full-Size Aligned */}
                  <img
                    src={activeItem.originalUrl}
                    alt="Original"
                    draggable={false}
                    style={{
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                      transformOrigin: 'center center',
                      imageRendering: zoom >= 2 ? 'pixelated' : 'auto',
                    }}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />

                  {/* Layer 2: Enhanced Full-Size Identical Transform + Exact Screen-Space clip-path */}
                  {activeItem.enhancedUrl && !holdingOriginal && (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}
                    >
                      <img
                        src={activeItem.enhancedUrl}
                        alt="Enhanced"
                        draggable={false}
                        style={{
                          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                          transformOrigin: 'center center',
                        }}
                        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                      />
                    </div>
                  )}

                  {/* Interactive Divider Line & Accessible Handle */}
                  {activeItem.enhancedUrl && !holdingOriginal && (
                    <div
                      role="slider"
                      tabIndex={0}
                      aria-label="Before and after comparison split"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(sliderPos)}
                      onPointerDown={handleSliderHandlePointerDown}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowLeft') {
                          e.preventDefault();
                          setSliderPos((p) => Math.max(0, p - 2));
                        } else if (e.key === 'ArrowRight') {
                          e.preventDefault();
                          setSliderPos((p) => Math.min(100, p + 2));
                        }
                      }}
                      style={{ left: `${sliderPos}%` }}
                      className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.8)] z-10 cursor-ew-resize focus:outline-none"
                    >
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 bg-white rounded-full shadow-xl flex items-center justify-center border-2 border-[#518231] hover:scale-110 transition-transform">
                        <MoveHorizontal className="w-4 h-4 text-[#518231]" />
                      </div>
                    </div>
                  )}

                  {/* Corner Badges */}
                  <div className="absolute top-3 left-3 bg-slate-950/75 text-white text-[11px] px-2.5 py-1 rounded-full font-bold backdrop-blur-md z-10 pointer-events-none">
                    Original ({activeItem.originalWidth}×{activeItem.originalHeight})
                  </div>
                  {activeItem.enhancedUrl && activeItem.meta && (
                    <div className="absolute top-3 right-3 bg-[#518231]/90 text-white text-[11px] px-2.5 py-1 rounded-full font-bold backdrop-blur-md z-10 pointer-events-none flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>
                        {holdingOriginal
                          ? 'Previewing Original'
                          : `${activeItem.meta.scale}x Enhanced (${activeItem.meta.width}×${activeItem.meta.height})`}
                      </span>
                    </div>
                  )}

                  {/* Live Processing Progress Overlay */}
                  {isProcessing && activeItem.status === 'processing' && (
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-20 text-center">
                      <div className="w-12 h-12 border-4 border-[#6fa844]/30 border-t-[#6fa844] rounded-full animate-spin mb-4" />
                      <h3 className="text-base sm:text-lg font-extrabold text-white mb-1">
                        {progress?.stage === 'downloading'
                          ? 'Downloading AI Model (Cached Locally)'
                          : progress?.stage === 'initializing'
                            ? 'Initializing Neural Runtime'
                            : 'Upscaling Locally on Your Device'}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 mb-4 max-w-md">
                        {progress?.detail || 'Preparing pixels...'}
                      </p>
                      <div className="w-full max-w-sm bg-slate-800 rounded-full h-2.5 overflow-hidden mb-2">
                        <div
                          className="bg-[#6fa844] h-full transition-all duration-200"
                          style={{ width: `${Math.max(4, progress?.percent || 5)}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-400 font-mono mb-4">
                        <span>{progress?.percent ?? 0}%</span>
                        {progress?.backend && <span>· {progress.backend}</span>}
                      </div>
                      <button
                        type="button"
                        onClick={handleCancel}
                        className="px-4 py-1.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Cancel Job
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Live Telemetry Bar */}
              {activeItem && (
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <div className="flex flex-wrap items-center gap-2 font-mono">
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {activeItem.originalWidth} × {activeItem.originalHeight}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                      {activeItem.meta ? (
                        <span className="font-extrabold text-[#518231] dark:text-[#6fa844]">
                          {activeItem.meta.width} × {activeItem.meta.height} ({activeItem.meta.scale}x)
                        </span>
                      ) : (
                        <span className="font-bold text-slate-500 dark:text-slate-400">
                          Target: {activeTargetW} × {activeTargetH} ({activeTargetMp.toFixed(1)} MP)
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      Input: {formatBytes(activeItem.file.size)}
                      {activeItem.meta ? ` → Output PNG: ${formatBytes(activeItem.meta.pngSize)}` : ''}
                    </span>
                  </div>

                  {activeItem.meta && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">
                        <span className="text-slate-400 block">Hardware Backend</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{activeItem.meta.backend}</span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">
                        <span className="text-slate-400 block">Time / Tiles</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                          {formatDuration(activeItem.meta.elapsedMs)} · {activeItem.meta.tilesProcessed} tile
                          {activeItem.meta.tilesProcessed > 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">
                        <span className="text-slate-400 block">Noise Metric (Immerkaer)</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                          {activeItem.meta.noiseBefore} → {activeItem.meta.noiseAfter}
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">
                        <span className="text-slate-400 block">Alpha / Cache</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {activeItem.meta.hasAlpha ? 'Transparent RGBA' : 'Opaque RGB'}
                          {activeItem.meta.modelCached ? ' · Cached' : ''}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT PANEL: Engine, Scale, Polish & Export Controls */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-5">
              {/* Engine Selector */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#518231]" />
                  <span>AI Model &amp; Engine</span>
                </h3>
                <div className="space-y-2">
                  {[
                    {
                      id: 'esrgan-photo' as UpscalerEngine,
                      name: 'Real-ESRGAN General v3',
                      badge: '4.6 MB AI',
                      desc: 'True neural super-resolution for photos, portraits, products & screenshots',
                    },
                    {
                      id: 'esrgan-anime' as UpscalerEngine,
                      name: 'Real-ESRGAN Anime 6B',
                      badge: '8.6 MB AI',
                      desc: '6-block RRDB neural model for anime, illustrations, logos & AI art',
                    },
                    {
                      id: 'turbo-wasm' as UpscalerEngine,
                      name: 'Turbo Rust-WASM DSP',
                      badge: 'Instant · 0 MB',
                      desc: 'Separable Lanczos-3 + YCbCr bilateral denoise & halo-safe unsharp (up to 64 MP)',
                    },
                  ].map((opt) => {
                    const selected = engine === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleEngineChange(opt.id)}
                        className={`w-full text-left p-3 rounded-xl border-2 transition-all cursor-pointer ${
                          selected
                            ? 'border-[#518231] bg-[#518231]/5 dark:bg-[#518231]/15'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-extrabold text-xs ${
                              selected ? 'text-[#518231] dark:text-[#6fa844]' : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {opt.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300 shrink-0">
                            {opt.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>

                {neuralInputTooBig && (
                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
                    <Info size={14} className="shrink-0 mt-0.5" />
                    <span>
                      This image is &gt;4 MP. Switch to <strong>Turbo Rust-WASM DSP</strong> for instant large-photo upscaling without browser RAM limits.
                    </span>
                  </div>
                )}
              </div>

              {/* Upscale Factor */}
              <div className="space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Maximize className="w-3.5 h-3.5 text-[#518231]" />
                  <span>Upscale Factor</span>
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {([2, 3, 4] as const).map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setScale(val)}
                      className={`py-2.5 rounded-xl border-2 font-mono font-extrabold text-sm transition-all cursor-pointer ${
                        scale === val
                          ? 'border-[#518231] bg-[#518231]/10 text-[#518231] dark:text-[#6fa844]'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}
                    >
                      {val}x
                    </button>
                  ))}
                </div>
                {activeTargetMp > 24 && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <Info size={12} />
                    <span>Output is {activeTargetMp.toFixed(1)} MP — uses higher memory &amp; processing time.</span>
                  </p>
                )}
              </div>

              {/* Turbo Preset Picker (when Turbo Rust-WASM is selected) */}
              {engine === 'turbo-wasm' && (
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    DSP Tuning Preset
                  </h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'balanced', label: 'Balanced' },
                        { id: 'high-detail', label: 'High Detail' },
                        { id: 'photo', label: 'Portrait / Photo' },
                        { id: 'artwork', label: 'Artwork / Logo' },
                        { id: 'text', label: 'Text & Screenshot' },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPreset(p.id)}
                        className={`px-2.5 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          preset === p.id
                            ? 'border-[#518231] bg-[#518231]/10 text-[#518231] dark:text-[#6fa844]'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional Fine-Tuning Sliders */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((s) => !s)}
                  className="w-full flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#518231] cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <SlidersHorizontal size={13} />
                    <span>{engine === 'turbo-wasm' ? 'Fine-Tune DSP Sliders' : 'Optional Post-Polish Sliders'}</span>
                  </span>
                  <span>{showAdvanced ? 'Hide' : 'Show'}</span>
                </button>

                {showAdvanced && (
                  <div className="space-y-3 pt-3 text-xs">
                    {[
                      { label: 'Luminance Sharpen', val: sharpen, set: setSharpen },
                      { label: 'Bilateral Denoise', val: denoise, set: setDenoise },
                      { label: 'Micro-Contrast', val: contrast, set: setContrast },
                    ].map((s) => (
                      <div key={s.label}>
                        <div className="flex justify-between font-bold text-slate-600 dark:text-slate-400 mb-1">
                          <span>{s.label}</span>
                          <span className="font-mono">{s.val}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={s.val}
                          onChange={(e) => s.set(Number(e.target.value))}
                          className="w-full accent-[#518231] cursor-pointer"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Primary Upscale / Re-Upscale & Export Actions */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                {settingsChangedSinceRun && (
                  <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-900">
                    Settings changed — click Re-Upscale to apply {scale}x.
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void handleUpscaleActive()}
                  disabled={isProcessing || !activeItem || neuralInputTooBig}
                  className="w-full py-3.5 rounded-xl font-extrabold text-sm text-white bg-[#518231] hover:bg-[#436c29] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{isBatchRunning ? 'Running Batch...' : 'Upscaling Locally...'}</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      <span>{activeItem?.enhancedUrl ? `Re-Upscale (${scale}x)` : `Upscale Image (${scale}x)`}</span>
                    </>
                  )}
                </button>

                {activeItem?.enhancedBlob && (
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="export-format-select" className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1 block">
                          Export Format
                        </label>
                        <select
                          id="export-format-select"
                          value={exportFormat}
                          onChange={(e) => setExportFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')}
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-lg p-2 text-slate-800 dark:text-white"
                        >
                          <option value="image/png">PNG (Lossless)</option>
                          <option value="image/webp">WebP (Compact)</option>
                          <option value="image/jpeg">JPG (White BG)</option>
                        </select>
                      </div>

                      {exportFormat !== 'image/png' && (
                        <div>
                          <label htmlFor="export-quality-range" className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1 block">
                            Quality: {Math.round(exportQuality * 100)}%
                          </label>
                          <input
                            id="export-quality-range"
                            type="range"
                            min={0.5}
                            max={1}
                            step={0.01}
                            value={exportQuality}
                            onChange={(e) => setExportQuality(parseFloat(e.target.value))}
                            className="w-full accent-[#518231] mt-2 cursor-pointer"
                          />
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleDownloadActive()}
                      disabled={exporting}
                      className="w-full py-3 rounded-xl font-extrabold text-sm text-white bg-slate-900 dark:bg-white dark:text-slate-900 hover:opacity-90 transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>{exporting ? 'Encoding...' : 'Download Enhanced Image'}</span>
                    </button>
                  </div>
                )}

                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => workerRef.current?.postMessage({ type: 'clear-cache' })}
                    className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 underline cursor-pointer"
                  >
                    Clear cached AI models
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
