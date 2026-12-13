"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import {
  Upload,
  Trash2,
  Download,
  RefreshCw,
  Sliders,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  X,
  Info,
  FileDown,
  Play,
  Copy,
  Columns,
  Layers,
  Maximize,
  FileCode,
  Palette,
  ZoomIn,
  ZoomOut,
  Save,
  Check,
  FileImage,
  ShieldCheck,
  Wand2,
} from "lucide-react";
import Editor from "@monaco-editor/react";
import { useTheme } from "next-themes";
import JSZip from "jszip";
import { Link, resolveIntlHref } from "@/i18n/routing";
import { ImageTracer, TraceOptions, TraceStats } from "@/lib/utils/imageTracer";

interface QueueItem {
  id: string;
  file?: File;
  name: string;
  size: number;
  originalUrl: string;
  status: "idle" | "converting" | "success" | "error";
  progress: number;
  width: number | null;
  height: number | null;
  svgCode: string | null;
  stats: TraceStats | null;
  tracedSig: string | null;
  errorMsg?: string;
}

const PRESETS = [
  { id: "logo", name: "Logo Vector", desc: "Sharp corners, flat colors, clean paths." },
  { id: "icon", name: "App Icon", desc: "Simplified geometry, ultra-lightweight." },
  { id: "illustration", name: "Illustration", desc: "16-color layered artwork with curves." },
  { id: "lineart", name: "Line Art / CNC", desc: "Clean single-pass outlines for laser/vinyl." },
  { id: "monochrome", name: "Monochrome", desc: "Single-ink silhouette with custom tint." },
  { id: "detailed", name: "Full Color", desc: "32-color detailed tracing, low despeckle." },
] as const;

type PresetId = (typeof PRESETS)[number]["id"];

function triggerBlobDownload(content: string, filename: string, mime = "image/svg+xml;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates synthetic raster sample files on Canvas so visitors can test real tracing in 1 click.
 */
async function createSampleImageFile(kind: "logo" | "icon" | "sketch"): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 480;
  const ctx = canvas.getContext("2d")!;

  if (kind === "logo") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 480, 480);

    // Outer emerald hexagon badge
    ctx.fillStyle = "#166534";
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      const x = 240 + Math.cos(a) * 185;
      const y = 240 + Math.sin(a) * 185;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    // Inner bright leaf diamond
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.moveTo(240, 105);
    ctx.lineTo(340, 240);
    ctx.lineTo(240, 375);
    ctx.lineTo(140, 240);
    ctx.closePath();
    ctx.fill();

    // Interior white cutout circle (verifies border-BFS keeps interior white intact!)
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(240, 240, 56, 0, Math.PI * 2);
    ctx.fill();

    // Accent navy core
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(240, 240, 24, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "icon") {
    // Transparent PNG rounded app icon
    ctx.clearRect(0, 0, 480, 480);
    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.roundRect(48, 48, 384, 384, 84);
    ctx.fill();

    // Stylized lightning bolt in white + gold accent
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(268, 104);
    ctx.lineTo(148, 260);
    ctx.lineTo(238, 260);
    ctx.lineTo(212, 376);
    ctx.lineTo(336, 212);
    ctx.lineTo(246, 212);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(348, 132, 32, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // High-contrast sketch / star emblem for Line Art / CNC
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 480, 480);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 18;
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.arc(240, 240, 175, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 125 : 54;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const x = 240 + Math.cos(a) * r;
      const y = 240 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Canvas export failed"))), "image/png");
  });
  return new File([blob], `sample-${kind}.png`, { type: "image/png" });
}

export function ConvertToSvgTool() {
  const { resolvedTheme } = useTheme();
  const monacoTheme = resolvedTheme === "dark" ? "vs-dark" : "light";

  // Queue state
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);

  // Tracing Settings
  const [presetMode, setPresetMode] = useState<PresetId>("logo");
  const [quality, setQuality] = useState<"fast" | "balanced" | "high" | "ultra">("balanced");
  const [colorMode, setColorMode] = useState<"color" | "grayscale" | "monochrome" | "bw">("color");
  const [colorCount, setColorCount] = useState<number>(8);
  const [simplify, setSimplify] = useState<number>(2); // 0-5
  const [smoothing, setSmoothing] = useState<number>(45); // 0-100
  const [cornerPrecision, setCornerPrecision] = useState<number>(60); // 0-100
  const [despeckle, setDespeckle] = useState<number>(4); // 0-32
  const [bwThreshold, setBwThreshold] = useState<number>(145); // 30-230
  const [monochromeColor, setMonochromeColor] = useState<string>("#111827");
  const [removeBackground, setRemoveBackground] = useState<boolean>(true);
  const [antiGap, setAntiGap] = useState<boolean>(true);
  const [minifyOutput, setMinifyOutput] = useState<boolean>(false);
  const [edgeSensitivity, setEdgeSensitivity] = useState<number>(55); // 10-90
  const [strokeColor, setStrokeColor] = useState<string>("#0f172a");
  const [strokeWidth, setStrokeWidth] = useState<number>(2);

  // Previewer View Settings
  const [viewMode, setViewMode] = useState<"side-by-side" | "split" | "vector">("side-by-side");
  const [backdrop, setBackdrop] = useState<"checker" | "light" | "dark">("checker");
  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [splitPos, setSplitPos] = useState<number>(50);
  const [customSvgCode, setCustomSvgCode] = useState<string | null>(null);

  // Workspace UI States
  const [editorTab, setEditorTab] = useState<"preview" | "code" | "stats">("preview");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [savedConfigs, setSavedConfigs] = useState<{ id: string; name: string; settings: Record<string, unknown> }[]>([]);
  const [newConfigName, setNewConfigName] = useState<string>("");
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeItem = useMemo(
    () => queue.find((item) => item.id === activeItemId) || null,
    [queue, activeItemId]
  );

  // Signature of current trace settings so UI knows when user edited sliders after last trace
  const currentSettingsSig = useMemo(
    () =>
      JSON.stringify({
        presetMode,
        quality,
        colorMode,
        colorCount,
        simplify,
        smoothing,
        cornerPrecision,
        despeckle,
        bwThreshold,
        monochromeColor,
        removeBackground,
        antiGap,
        minifyOutput,
        edgeSensitivity,
        strokeColor,
        strokeWidth,
      }),
    [
      presetMode,
      quality,
      colorMode,
      colorCount,
      simplify,
      smoothing,
      cornerPrecision,
      despeckle,
      bwThreshold,
      monochromeColor,
      removeBackground,
      antiGap,
      minifyOutput,
      edgeSensitivity,
      strokeColor,
      strokeWidth,
    ]
  );

  const isActiveStale = Boolean(
    activeItem && activeItem.status === "success" && activeItem.tracedSig !== currentSettingsSig
  );

  // Sandboxed Blob URL for active SVG preview (completely eliminates DOM XSS from raw SVG!)
  const [svgPreviewUrl, setSvgPreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!activeItem?.svgCode) {
      setSvgPreviewUrl(null);
      return;
    }
    const safeSvg = ImageTracer.sanitizeSvg(activeItem.svgCode);
    const blob = new Blob([safeSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    setSvgPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [activeItem?.svgCode]);

  // Load saved presets
  useEffect(() => {
    const saved = localStorage.getItem("calc_hub_convert_to_svg_presets");
    if (saved) {
      try {
        setSavedConfigs(JSON.parse(saved));
      } catch {
        // ignore invalid storage
      }
    }
  }, []);

  // Apply preset defaults cleanly
  const applyPresetMode = (nextPreset: PresetId) => {
    setPresetMode(nextPreset);
    switch (nextPreset) {
      case "logo":
        setColorMode("color");
        setColorCount(8);
        setSimplify(2);
        setSmoothing(40);
        setCornerPrecision(70);
        setDespeckle(4);
        setEdgeSensitivity(55);
        setAntiGap(true);
        break;
      case "icon":
        setColorMode("color");
        setColorCount(4);
        setSimplify(3);
        setSmoothing(55);
        setCornerPrecision(65);
        setDespeckle(6);
        setEdgeSensitivity(45);
        setAntiGap(true);
        break;
      case "illustration":
        setColorMode("color");
        setColorCount(16);
        setSimplify(1);
        setSmoothing(35);
        setCornerPrecision(45);
        setDespeckle(4);
        setEdgeSensitivity(60);
        setAntiGap(true);
        break;
      case "lineart":
        setColorMode("bw");
        setColorCount(2);
        setSimplify(2);
        setSmoothing(40);
        setCornerPrecision(55);
        setDespeckle(4);
        setBwThreshold(150);
        setEdgeSensitivity(65);
        setAntiGap(false);
        break;
      case "monochrome":
        setColorMode("monochrome");
        setColorCount(2);
        setSimplify(2);
        setSmoothing(35);
        setCornerPrecision(60);
        setDespeckle(4);
        setBwThreshold(145);
        setEdgeSensitivity(55);
        setAntiGap(false);
        break;
      case "detailed":
        setColorMode("color");
        setColorCount(32);
        setSimplify(1);
        setSmoothing(20);
        setCornerPrecision(40);
        setDespeckle(1);
        setEdgeSensitivity(75);
        setAntiGap(true);
        break;
    }
  };

  useEffect(() => {
    setCustomSvgCode(activeItem?.svgCode ?? null);
  }, [activeItemId, activeItem?.svgCode]);

  const buildTraceOptions = useCallback((): TraceOptions => ({
    mode: presetMode,
    quality,
    colorCount,
    colorMode,
    simplify,
    smoothing,
    removeBackground,
    edgeSensitivity,
    cornerPrecision,
    strokeColor,
    strokeWidth,
    despeckle,
    bwThreshold,
    monochromeColor,
    antiGap,
    minify: minifyOutput,
  }), [
    presetMode,
    quality,
    colorCount,
    colorMode,
    simplify,
    smoothing,
    removeBackground,
    edgeSensitivity,
    cornerPrecision,
    strokeColor,
    strokeWidth,
    despeckle,
    bwThreshold,
    monochromeColor,
    antiGap,
    minifyOutput,
  ]);

  const processItem = useCallback(
    async (item: QueueItem, optsOverride?: TraceOptions, sigOverride?: string): Promise<QueueItem> => {
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: "converting", progress: 10, errorMsg: undefined } : q))
      );

      let heicTempUrl: string | null = null;
      try {
        let srcUrl = item.originalUrl;

        if (item.name.toLowerCase().endsWith(".heic") && item.file) {
          const heic2any = (await import("heic2any")).default;
          const decodedBlob = await heic2any({ blob: item.file, toType: "image/png" });
          const finalBlob = Array.isArray(decodedBlob) ? decodedBlob[0] : decodedBlob;
          heicTempUrl = URL.createObjectURL(finalBlob);
          srcUrl = heicTempUrl;
        }

        const img = new Image();
        img.src = srcUrl;
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = () => reject(new Error("Could not decode image file."));
        });

        const originalWidth = img.naturalWidth;
        const originalHeight = img.naturalHeight;

        const opts = optsOverride ?? buildTraceOptions();
        const sig = sigOverride ?? currentSettingsSig;

        const maxDimMap = { fast: 180, balanced: 360, high: 680, ultra: 1200 };
        const targetMaxDim = maxDimMap[opts.quality];

        let w = originalWidth;
        let h = originalHeight;
        if (w > targetMaxDim || h > targetMaxDim) {
          if (w > h) {
            h = Math.max(1, Math.round((h * targetMaxDim) / w));
            w = targetMaxDim;
          } else {
            w = Math.max(1, Math.round((w * targetMaxDim) / h));
            h = targetMaxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Could not initialize 2D canvas context.");

        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);

        const result = await ImageTracer.convert(imgData, opts, (percent) => {
          setQueue((prev) => prev.map((q) => (q.id === item.id ? { ...q, progress: percent } : q)));
        });

        return {
          ...item,
          status: "success",
          progress: 100,
          width: originalWidth,
          height: originalHeight,
          svgCode: result.svg,
          stats: result.stats,
          tracedSig: sig,
        };
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Vectorization failed.";
        return {
          ...item,
          status: "error",
          progress: 0,
          errorMsg: msg,
        };
      } finally {
        if (heicTempUrl) URL.revokeObjectURL(heicTempUrl);
      }
    },
    [buildTraceOptions, currentSettingsSig]
  );

  // Add files & auto-vectorize immediately for snappy UX
  const handleFiles = useCallback(
    async (files: FileList | File[], autoTrace = true, presetOverride?: PresetId) => {
      const newList: QueueItem[] = [];
      setErrorMsg(null);
      const allowed = [".png", ".jpg", ".jpeg", ".webp", ".bmp", ".gif", ".heic"];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const dotIdx = file.name.lastIndexOf(".");
        const ext = dotIdx >= 0 ? file.name.substring(dotIdx).toLowerCase() : "";
        if (!allowed.includes(ext)) {
          setErrorMsg("Unsupported image type. Please upload PNG, JPG, WEBP, BMP, GIF, or HEIC.");
          continue;
        }
        if (file.size > 20 * 1024 * 1024) {
          setErrorMsg("Large images over 20 MB may be slow to trace in the browser.");
        }

        const id = `item-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        newList.push({
          id,
          file,
          name: file.name,
          size: file.size,
          originalUrl: URL.createObjectURL(file),
          status: "idle",
          progress: 0,
          width: null,
          height: null,
          svgCode: null,
          stats: null,
          tracedSig: null,
        });
      }

      if (newList.length === 0) return;

      setQueue((prev) => [...prev, ...newList]);
      setActiveItemId(newList[0].id);

      if (autoTrace && newList.length <= 3) {
        setIsProcessing(true);
        const baseOpts = buildTraceOptions();
        if (presetOverride === "lineart") {
          baseOpts.mode = "lineart";
          baseOpts.colorMode = "bw";
          baseOpts.colorCount = 2;
          baseOpts.antiGap = false;
        } else if (presetOverride === "logo") {
          baseOpts.mode = "logo";
          baseOpts.colorMode = "color";
          baseOpts.colorCount = 8;
          baseOpts.cornerPrecision = 70;
          baseOpts.antiGap = true;
        } else if (presetOverride === "icon") {
          baseOpts.mode = "icon";
          baseOpts.colorMode = "color";
          baseOpts.colorCount = 4;
          baseOpts.cornerPrecision = 65;
          baseOpts.antiGap = true;
        }
        for (const item of newList) {
          const updated = await processItem(item, baseOpts);
          setQueue((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
        }
        setIsProcessing(false);
        setSuccessMsg("Vectorization complete!");
      }
    },
    [buildTraceOptions, processItem]
  );

  // One-click built-in sample graphics
  const handleLoadSample = async (kind: "logo" | "icon" | "sketch") => {
    try {
      const targetPreset: PresetId = kind === "sketch" ? "lineart" : kind;
      applyPresetMode(targetPreset);
      const sampleFile = await createSampleImageFile(kind);
      await handleFiles([sampleFile], true, targetPreset);
    } catch {
      setErrorMsg("Could not generate sample graphic.");
    }
  };

  // Drag & Drop + Clipboard Paste
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (e.clipboardData && e.clipboardData.files.length > 0) {
        handleFiles(e.clipboardData.files);
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [handleFiles]);

  const removeQueueItem = (id: string) => {
    setQueue((prev) => {
      const target = prev.find((q) => q.id === id);
      if (target) URL.revokeObjectURL(target.originalUrl);
      const next = prev.filter((q) => q.id !== id);
      if (activeItemId === id) {
        setActiveItemId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const clearQueue = () => {
    queue.forEach((item) => URL.revokeObjectURL(item.originalUrl));
    setQueue([]);
    setActiveItemId(null);
    setCustomSvgCode(null);
  };

  // Fixed Re-Vectorize / Vectorize All (NEVER silently skips already-traced items!)
  const runVectorization = async (scope: "active" | "all") => {
    if (queue.length === 0 || isProcessing) return;
    setIsProcessing(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const targets = scope === "active" && activeItem ? [activeItem] : queue;
    let okCount = 0;
    for (const item of targets) {
      const updated = await processItem(item);
      setQueue((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
      if (updated.status === "success") okCount++;
    }

    setIsProcessing(false);
    if (okCount > 0) {
      setSuccessMsg(
        okCount === 1 ? "Vector SVG updated with your current settings!" : `Vectorized ${okCount} images!`
      );
    } else {
      setErrorMsg("Vectorization failed. Please check the image format and try again.");
    }
  };

  // Batch ZIP Export
  const exportAllAsZip = async () => {
    const successItems = queue.filter((q) => q.status === "success" && q.svgCode);
    if (successItems.length === 0) {
      setErrorMsg("No vectorized items ready to export.");
      return;
    }
    try {
      const zip = new JSZip();
      successItems.forEach((item) => {
        const baseName = item.name.replace(/\.[^.]+$/, "") || item.name;
        const content = minifyOutput ? ImageTracer.minifySvg(item.svgCode!) : item.svgCode!;
        zip.file(`${baseName}.svg`, content);
      });
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `vector-studio-${Date.now()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSuccessMsg(`Exported ${successItems.length} SVGs as ZIP!`);
    } catch {
      setErrorMsg("Failed to generate ZIP archive.");
    }
  };

  // Preset Save/Load
  const savePreset = () => {
    if (!newConfigName.trim()) return;
    const newPreset = {
      id: `preset-${Date.now()}`,
      name: newConfigName.trim(),
      settings: {
        presetMode,
        quality,
        colorMode,
        colorCount,
        simplify,
        smoothing,
        cornerPrecision,
        despeckle,
        bwThreshold,
        monochromeColor,
        removeBackground,
        antiGap,
        minifyOutput,
        edgeSensitivity,
        strokeColor,
        strokeWidth,
      },
    };
    const updated = [...savedConfigs, newPreset];
    setSavedConfigs(updated);
    localStorage.setItem("calc_hub_convert_to_svg_presets", JSON.stringify(updated));
    setNewConfigName("");
    setShowConfigModal(false);
    setSuccessMsg("Custom preset saved locally!");
  };

  const loadPreset = (preset: { name: string; settings: Record<string, unknown> }) => {
    const s = preset.settings;
    if (typeof s.presetMode === "string") setPresetMode(s.presetMode as PresetId);
    if (typeof s.quality === "string") setQuality(s.quality as typeof quality);
    if (typeof s.colorMode === "string") setColorMode(s.colorMode as typeof colorMode);
    if (typeof s.colorCount === "number") setColorCount(s.colorCount);
    if (typeof s.simplify === "number") setSimplify(s.simplify);
    if (typeof s.smoothing === "number") setSmoothing(s.smoothing);
    if (typeof s.cornerPrecision === "number") setCornerPrecision(s.cornerPrecision);
    if (typeof s.despeckle === "number") setDespeckle(s.despeckle);
    if (typeof s.bwThreshold === "number") setBwThreshold(s.bwThreshold);
    if (typeof s.monochromeColor === "string") setMonochromeColor(s.monochromeColor);
    if (typeof s.removeBackground === "boolean") setRemoveBackground(s.removeBackground);
    if (typeof s.antiGap === "boolean") setAntiGap(s.antiGap);
    if (typeof s.minifyOutput === "boolean") setMinifyOutput(s.minifyOutput);
    if (typeof s.edgeSensitivity === "number") setEdgeSensitivity(s.edgeSensitivity);
    if (typeof s.strokeColor === "string") setStrokeColor(s.strokeColor);
    if (typeof s.strokeWidth === "number") setStrokeWidth(s.strokeWidth);
    setSuccessMsg(`Loaded preset: ${preset.name} — click Re-Vectorize to apply.`);
  };

  const deletePreset = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedConfigs.filter((c) => c.id !== id);
    setSavedConfigs(updated);
    localStorage.setItem("calc_hub_convert_to_svg_presets", JSON.stringify(updated));
  };

  const saveCustomCodeChanges = () => {
    if (activeItem && customSvgCode) {
      const safe = ImageTracer.sanitizeSvg(customSvgCode);
      const size = new TextEncoder().encode(safe).length;
      setQueue((prev) =>
        prev.map((q) =>
          q.id === activeItem.id
            ? {
                ...q,
                svgCode: safe,
                stats: q.stats ? { ...q.stats, fileSize: size, minifiedSize: new TextEncoder().encode(ImageTracer.minifySvg(safe)).length } : null,
              }
            : q
        )
      );
      setCustomSvgCode(safe);
      setSuccessMsg("Sanitized SVG code saved to preview!");
    }
  };

  const copyToClipboard = (text: string, msg = "Copied to clipboard!") => {
    navigator.clipboard.writeText(text).then(() => setSuccessMsg(msg));
  };

  // Zoom & Pan
  const handleWheel = (e: React.WheelEvent) => {
    if (viewMode === "split") return;
    e.preventDefault();
    setZoom((z) => (e.deltaY < 0 ? Math.min(20, +(z + 0.2).toFixed(2)) : Math.max(0.5, +(z - 0.2).toFixed(2))));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (viewMode === "split") return;
    setIsPanning(true);
    setPanStart({ x: e.clientX - panX, y: e.clientY - panY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning || viewMode === "split") return;
    setPanX(e.clientX - panStart.x);
    setPanY(e.clientY - panStart.y);
  };

  const resetZoomPan = () => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
  };

  const optimizationSuggestions = useMemo(() => {
    if (!activeItem?.stats) return [];
    const sug: { id: string; text: string }[] = [];
    const stats = activeItem.stats;
    if (stats.pathCount > 250 && simplify < 4) {
      sug.push({
        id: "simplify",
        text: "High path count detected. Increase Simplify (RDP) or Despeckle to prune excess nodes by 30–50%.",
      });
    }
    if (stats.colorCount > 12 && colorMode === "color") {
      sug.push({
        id: "colors",
        text: `Reducing palette count from ${stats.colorCount} to 6–8 colors will significantly shrink SVG size.`,
      });
    }
    if (!minifyOutput && stats.minifiedSize && stats.minifiedSize < stats.fileSize * 0.9) {
      sug.push({
        id: "minify",
        text: `Enabling Minify SVG cuts output from ${(stats.fileSize / 1024).toFixed(1)} KB to ${(stats.minifiedSize / 1024).toFixed(1)} KB.`,
      });
    }
    return sug;
  }, [activeItem, simplify, colorMode, minifyOutput]);

  const reactCodeSnippet = useMemo(() => {
    if (!activeItem?.svgCode) return "";
    const baseName = (activeItem.name.replace(/\.[^.]+$/, "") || "VectorIcon")
      .replace(/[^A-Za-z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join("");
    return ImageTracer.buildReactComponent(activeItem.svgCode, `${baseName}Icon`);
  }, [activeItem]);

  const pictureCodeSnippet = useMemo(() => {
    if (!activeItem) return "";
    const name = activeItem.name.replace(/\.[^.]+$/, "") || activeItem.name;
    return `<picture>\n  <source type="image/svg+xml" srcSet="/assets/vectors/${name}.svg" />\n  <img src="/assets/images/${activeItem.name}" alt="${name}" loading="lazy" />\n</picture>`;
  }, [activeItem]);

  const backdropClass =
    backdrop === "dark"
      ? "bg-slate-950"
      : backdrop === "light"
      ? "bg-white"
      : "checkerboard-bg bg-slate-100 dark:bg-slate-900";

  // Accurate size delta label (never prints "-245% smaller"!)
  const sizeDeltaInfo = useMemo(() => {
    if (!activeItem?.stats || activeItem.size <= 0) return null;
    const pct = Math.round(((activeItem.size - activeItem.stats.fileSize) / activeItem.size) * 100);
    if (pct >= 0) {
      return { text: `${pct}% smaller`, positive: true };
    }
    return { text: `+${Math.abs(pct)}% larger`, positive: false };
  }, [activeItem]);

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-5 px-3 sm:px-4 rounded-3xl">
      <div className="max-w-[1440px] mx-auto flex flex-col gap-5">
        {/* Topical SVG & Image Hub Bar */}
        <div className="bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between overflow-x-auto gap-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-3 flex items-center gap-1.5 shrink-0">
            <Layers size={14} className="text-[#518231]" />
            Vector &amp; Image Suite
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <span className="px-3 py-1.5 bg-[#518231] text-white rounded-xl text-xs font-bold shadow-sm">
              Convert to SVG
            </span>
            {[
              { slug: "png-to-svg", label: "PNG to SVG" },
              { slug: "svg-optimizer", label: "SVG Optimizer" },
              { slug: "svg-to-png", label: "SVG to PNG" },
              { slug: "image-converter", label: "Image Converter" },
              { slug: "ai-image-upscaler", label: "AI Upscaler" },
            ].map((item) => (
              <Link
                key={item.slug}
                href={resolveIntlHref(`/tools/${item.slug}`)}
                className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Studio Header (Uses H2 to avoid duplicate page H1!) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight flex flex-wrap items-center gap-2">
              <Sparkles className="text-[#518231]" size={22} />
              Image to SVG Vector Studio
              <span className="text-xs font-bold py-0.5 px-2.5 bg-[#518231]/15 text-[#518231] dark:text-emerald-400 rounded-full">
                100% Local Engine
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              True K-Means++ raster-to-vector path tracing with BFS background removal, despeckling, corner-preserving Bézier curves &amp; SVG minification.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowConfigModal(true)}
              className="flex items-center gap-1.5 py-2 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              <Save size={15} />
              Save Preset
            </button>
            {queue.length > 0 && (
              <button
                type="button"
                onClick={clearQueue}
                className="flex items-center gap-1.5 py-2 px-3 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/30 dark:hover:bg-red-950/50 border border-red-200 dark:border-red-900/50 rounded-xl text-xs font-bold transition-all"
              >
                <Trash2 size={15} />
                Clear Queue
              </button>
            )}
          </div>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-3.5 rounded-xl flex items-start gap-3">
            <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
            <div className="text-xs sm:text-sm font-medium text-red-800 dark:text-red-300">{errorMsg}</div>
            <button type="button" onClick={() => setErrorMsg(null)} className="ml-auto text-red-500 font-bold">
              ×
            </button>
          </div>
        )}
        {successMsg && (
          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 p-3.5 rounded-xl flex items-start gap-3">
            <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={18} />
            <div className="text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300">{successMsg}</div>
            <button type="button" onClick={() => setSuccessMsg(null)} className="ml-auto text-emerald-500 font-bold">
              ×
            </button>
          </div>
        )}

        {/* Main Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT: Trace Controls (4 cols) */}
          <div className="xl:col-span-4 flex flex-col gap-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Sliders size={17} className="text-[#518231]" />
                  Vectorizing Settings
                </h3>
                {isActiveStale && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                    Settings modified
                  </span>
                )}
              </div>

              {/* Presets */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Preset Mode
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPresetMode(p.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                        presetMode === p.id
                          ? "border-[#518231] bg-[#518231]/10 text-slate-900 dark:text-white"
                          : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <span className="font-bold text-xs">{p.name}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {p.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Saved Local Presets */}
              {savedConfigs.length > 0 && (
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    Saved Presets
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {savedConfigs.map((cfg) => (
                      <button
                        key={cfg.id}
                        type="button"
                        onClick={() => loadPreset(cfg)}
                        className="flex items-center gap-1.5 py-1 px-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold rounded-lg"
                      >
                        {cfg.name}
                        <span
                          onClick={(e) => deletePreset(cfg.id, e)}
                          className="text-slate-400 hover:text-red-500 font-bold ml-1"
                        >
                          ×
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quality */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  Trace Resolution
                </label>
                <div className="grid grid-cols-4 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  {(["fast", "balanced", "high", "ultra"] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuality(q)}
                      className={`py-1.5 text-xs font-bold capitalize rounded-lg transition-all ${
                        quality === q
                          ? "bg-[#518231] text-white shadow-sm"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Mode & Palette */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Color Mode
                  </label>
                  <div className="grid grid-cols-4 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                    {(["color", "grayscale", "monochrome", "bw"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setColorMode(m)}
                        className={`py-1.5 text-xs font-bold capitalize rounded-lg transition-all ${
                          colorMode === m
                            ? "bg-[#518231] text-white shadow-sm"
                            : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        {m === "bw" ? "B&W" : m === "monochrome" ? "Mono" : m}
                      </button>
                    ))}
                  </div>
                </div>

                {(colorMode === "color" || colorMode === "grayscale") && presetMode !== "lineart" && (
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Max Palette Colors</span>
                      <span className="text-[#518231] dark:text-emerald-400 font-bold">{colorCount} Colors</span>
                    </div>
                    <input
                      type="range"
                      min="2"
                      max="48"
                      value={colorCount}
                      onChange={(e) => setColorCount(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg accent-[#518231]"
                    />
                  </div>
                )}

                {(colorMode === "bw" || colorMode === "monochrome" || presetMode === "lineart") && (
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Ink Luminance Cutoff</span>
                      <span className="text-[#518231] dark:text-emerald-400 font-bold">{bwThreshold} / 255</span>
                    </div>
                    <input
                      type="range"
                      min="30"
                      max="235"
                      value={bwThreshold}
                      onChange={(e) => setBwThreshold(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg accent-[#518231]"
                    />
                  </div>
                )}

                {colorMode === "monochrome" && presetMode !== "lineart" && (
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-xs font-bold">Monochrome Ink Tint</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={monochromeColor}
                        onChange={(e) => setMonochromeColor(e.target.value)}
                        className="w-8 h-8 rounded cursor-pointer border border-slate-200 dark:border-slate-700 bg-transparent"
                      />
                      <span className="text-xs font-mono font-bold text-slate-500">{monochromeColor}</span>
                    </div>
                  </div>
                )}

                {presetMode === "lineart" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold block mb-1">Stroke Color</label>
                      <div className="flex gap-1.5">
                        <input
                          type="color"
                          value={strokeColor}
                          onChange={(e) => setStrokeColor(e.target.value)}
                          className="w-8 h-8 rounded cursor-pointer border border-slate-200 dark:border-slate-700 bg-transparent"
                        />
                        <input
                          type="text"
                          value={strokeColor}
                          onChange={(e) => setStrokeColor(e.target.value)}
                          className="w-full text-xs font-mono py-1 px-2 border border-slate-200 dark:border-slate-800 rounded-lg bg-transparent"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span>Stroke Width</span>
                        <span>{strokeWidth}px</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="8"
                        step="0.5"
                        value={strokeWidth}
                        onChange={(e) => setStrokeWidth(Number(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg accent-[#518231]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Path & Geometry Sliders */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3.5">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Simplify Curves (RDP)</span>
                    <span className="text-[#518231] dark:text-emerald-400 font-bold">Level {simplify}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={simplify}
                    onChange={(e) => setSimplify(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg accent-[#518231]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Bézier Smoothing</span>
                    <span className="text-[#518231] dark:text-emerald-400 font-bold">{smoothing}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={smoothing}
                    onChange={(e) => setSmoothing(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg accent-[#518231]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Sharp Corner Preservation</span>
                    <span className="text-[#518231] dark:text-emerald-400 font-bold">{cornerPrecision}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={cornerPrecision}
                    onChange={(e) => setCornerPrecision(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg accent-[#518231]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Despeckle Noise Filter</span>
                    <span className="text-[#518231] dark:text-emerald-400 font-bold">{despeckle} px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="32"
                    value={despeckle}
                    onChange={(e) => setDespeckle(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg accent-[#518231]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Edge Background Tolerance</span>
                    <span className="text-[#518231] dark:text-emerald-400 font-bold">{edgeSensitivity}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="90"
                    value={edgeSensitivity}
                    onChange={(e) => setEdgeSensitivity(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg accent-[#518231]"
                  />
                </div>
              </div>

              {/* Clean Toggles */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3 text-xs">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <div>
                    <span className="font-bold block">Remove Outer Background (BFS)</span>
                    <span className="text-[11px] text-slate-400">Edge flood-fill preserves interior white shapes</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={removeBackground}
                    onChange={(e) => setRemoveBackground(e.target.checked)}
                    className="w-4 h-4 accent-[#518231]"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <div>
                    <span className="font-bold block">Anti-Seam Layer Bleed</span>
                    <span className="text-[11px] text-slate-400">Eliminates sub-pixel white cracks between colors</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={antiGap}
                    onChange={(e) => setAntiGap(e.target.checked)}
                    className="w-4 h-4 accent-[#518231]"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <div>
                    <span className="font-bold block">Minify SVG Output</span>
                    <span className="text-[11px] text-slate-400">Strips whitespace, `.0` decimals &amp; shortens hex</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={minifyOutput}
                    onChange={(e) => setMinifyOutput(e.target.checked)}
                    className="w-4 h-4 accent-[#518231]"
                  />
                </label>
              </div>

              {/* Fixed Re-Vectorize & Batch Action Buttons */}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  disabled={!activeItem || isProcessing}
                  onClick={() => runVectorization("active")}
                  className="w-full flex items-center justify-center gap-2 bg-[#518231] hover:bg-[#436a28] disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md active:scale-[0.99]"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="animate-spin" size={17} />
                      Tracing Vector Paths...
                    </>
                  ) : activeItem?.status === "success" ? (
                    <>
                      <RefreshCw size={16} />
                      Re-Vectorize Active Image
                    </>
                  ) : (
                    <>
                      <Play size={16} />
                      Vectorize Active Image
                    </>
                  )}
                </button>

                {queue.length > 1 && (
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => runVectorization("all")}
                    className="w-full flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all"
                  >
                    <Layers size={15} />
                    Re-Vectorize Entire Queue ({queue.length})
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex gap-3 items-center">
              <ShieldCheck className="text-[#518231] shrink-0" size={20} />
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-bold text-slate-800 dark:text-slate-200 block mb-0.5">
                  Zero-Upload Client-Side Privacy
                </span>
                All K-Means clustering, contour tracing, and SVG export run inside your browser memory. Files are never uploaded.
              </div>
            </div>
          </div>

          {/* RIGHT: Upload, Samples, Queue, Secure Preview & Code (8 cols) */}
          <div className="xl:col-span-8 flex flex-col gap-5">
            {/* Upload Dropzone + Instant Sample Buttons */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-6 sm:p-8 flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${
                  dragActive
                    ? "border-[#518231] bg-[#518231]/5"
                    : "border-slate-300 dark:border-slate-700 hover:border-[#518231] bg-slate-50/70 dark:bg-slate-950/60"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,.heic"
                  onChange={(e) => {
                    if (e.target.files) handleFiles(e.target.files);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
                <div className="p-3 bg-white dark:bg-slate-900 rounded-full text-[#518231] border border-slate-200 dark:border-slate-800 shadow-sm">
                  <Upload size={26} />
                </div>
                <div className="text-center">
                  <p className="font-bold text-sm">Drag &amp; drop images here, paste (Ctrl+V), or click to browse</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    PNG, JPG, JPEG, WEBP, BMP, GIF &amp; HEIC (auto-traces immediately)
                  </p>
                </div>
              </div>

              {/* 1-Click Sample Graphics */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Wand2 size={14} className="text-[#518231]" />
                  No image handy? Try a 1-click sample:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "logo" as const, label: "Geometric Logo (White BG)" },
                    { id: "icon" as const, label: "Transparent App Icon" },
                    { id: "sketch" as const, label: "Line Art / CNC Emblem" },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleLoadSample(s.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-[#518231] hover:text-white text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Queue List */}
            {queue.length > 0 && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-sm font-bold flex items-center gap-1.5">
                    <Layers size={16} className="text-[#518231]" />
                    Queue ({queue.length})
                  </h3>
                  <button
                    type="button"
                    onClick={exportAllAsZip}
                    disabled={queue.filter((q) => q.status === "success").length === 0}
                    className="flex items-center gap-1.5 py-1.5 px-3 bg-[#518231]/10 hover:bg-[#518231]/20 text-[#518231] dark:text-emerald-400 disabled:opacity-40 rounded-lg text-xs font-bold"
                  >
                    <FileDown size={14} />
                    Export All as ZIP
                  </button>
                </div>

                <div className="max-h-[150px] overflow-y-auto flex flex-col gap-2">
                  {queue.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setActiveItemId(item.id)}
                      className={`flex items-center justify-between p-2 rounded-xl border cursor-pointer transition-all ${
                        activeItemId === item.id
                          ? "border-[#518231] bg-[#518231]/5"
                          : "border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.originalUrl} alt={item.name} className="object-cover w-full h-full" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate max-w-[220px]">{item.name}</p>
                          <p className="text-[10px] text-slate-400">
                            {(item.size / 1024).toFixed(1)} KB
                            {item.width ? ` • ${item.width}×${item.height}` : ""}
                            {item.stats ? ` • ${item.stats.pathCount} paths` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {item.status === "converting" && (
                          <span className="text-[10px] font-bold text-[#518231]">{item.progress}%</span>
                        )}
                        {item.status === "success" && (
                          <span className="text-[10px] font-bold py-0.5 px-2 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center gap-1">
                            <Check size={10} strokeWidth={3} /> Ready
                          </span>
                        )}
                        {item.status === "error" && (
                          <span className="text-[10px] font-bold py-0.5 px-2 bg-red-500/15 text-red-600 rounded-full">
                            Error
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeQueueItem(item.id);
                          }}
                          className="p-1 text-slate-400 hover:text-red-500"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Active Workspace Tabs */}
            {activeItem && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 px-4">
                  <div className="flex gap-1">
                    {[
                      { id: "preview" as const, icon: Eye, label: "Visual Preview" },
                      { id: "code" as const, icon: FileCode, label: "SVG Code Editor" },
                      { id: "stats" as const, icon: Info, label: "Stats & Dev Export" },
                    ].map(({ id, icon: Icon, label }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setEditorTab(id)}
                        className={`flex items-center gap-1.5 py-3 px-3.5 text-xs font-bold border-b-2 transition-all ${
                          editorTab === id
                            ? "border-[#518231] text-[#518231] dark:text-emerald-400"
                            : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        <Icon size={14} />
                        {label}
                      </button>
                    ))}
                  </div>

                  {activeItem.status === "success" && activeItem.svgCode && (
                    <div className="flex items-center gap-1.5 py-2">
                      <button
                        type="button"
                        onClick={() => {
                          const base = activeItem.name.replace(/\.[^.]+$/, "") || activeItem.name;
                          triggerBlobDownload(activeItem.svgCode!, `${base}.svg`);
                        }}
                        className="flex items-center gap-1 py-1.5 px-3 bg-[#518231] hover:bg-[#436a28] text-white rounded-lg text-xs font-bold shadow-sm"
                      >
                        <Download size={13} />
                        Download SVG
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const base = activeItem.name.replace(/\.[^.]+$/, "") || activeItem.name;
                          triggerBlobDownload(ImageTracer.minifySvg(activeItem.svgCode!), `${base}.min.svg`);
                        }}
                        className="flex items-center gap-1 py-1.5 px-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold"
                      >
                        <FileDown size={13} />
                        Minified
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-5">
                  {/* TAB 1: SECURE VISUAL PREVIEW */}
                  {editorTab === "preview" && (
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                          {[
                            { id: "side-by-side" as const, icon: Columns, label: "Side-by-Side" },
                            { id: "split" as const, icon: Maximize, label: "Split Swipe" },
                            { id: "vector" as const, icon: FileImage, label: "Vector Only" },
                          ].map(({ id, icon: Icon, label }) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => setViewMode(id)}
                              className={`py-1 px-2.5 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
                                viewMode === id
                                  ? "bg-white dark:bg-slate-900 text-[#518231] shadow-sm"
                                  : "text-slate-500"
                              }`}
                            >
                              <Icon size={12} />
                              {label}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-3 flex-wrap">
                          {/* Backdrop toggle */}
                          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-[10px] font-bold">
                            {(["checker", "light", "dark"] as const).map((bg) => (
                              <button
                                key={bg}
                                type="button"
                                onClick={() => setBackdrop(bg)}
                                className={`px-2 py-0.5 rounded capitalize ${
                                  backdrop === bg
                                    ? "bg-white dark:bg-slate-900 text-[#518231] shadow-sm"
                                    : "text-slate-500"
                                }`}
                              >
                                {bg}
                              </button>
                            ))}
                          </div>

                          {viewMode !== "split" && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                              >
                                <ZoomOut size={15} />
                              </button>
                              <span className="text-xs font-bold font-mono w-11 text-center">
                                {Math.round(zoom * 100)}%
                              </span>
                              <button
                                type="button"
                                onClick={() => setZoom((z) => Math.min(20, +(z + 0.25).toFixed(2)))}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                              >
                                <ZoomIn size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={resetZoomPan}
                                className="text-xs font-bold px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                              >
                                Reset
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Viewport */}
                      <div
                        onWheel={handleWheel}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={() => setIsPanning(false)}
                        onMouseLeave={() => setIsPanning(false)}
                        className={`h-[420px] relative rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden select-none ${
                          viewMode === "split" ? "cursor-ew-resize" : isPanning ? "cursor-grabbing" : "cursor-grab"
                        }`}
                      >
                        {viewMode === "side-by-side" && (
                          <div className="grid grid-cols-2 h-full divide-x divide-slate-200 dark:divide-slate-800">
                            <div className={`h-full relative overflow-hidden flex items-center justify-center p-4 ${backdropClass}`}>
                              <span className="absolute top-2.5 left-2.5 z-10 text-[10px] font-bold uppercase py-0.5 px-2 bg-slate-900/80 text-white rounded">
                                Original Raster
                              </span>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={activeItem.originalUrl}
                                alt="Original raster"
                                style={{
                                  transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
                                  transition: isPanning ? "none" : "transform 0.1s ease-out",
                                }}
                                className="max-h-[340px] max-w-full object-contain pointer-events-none"
                              />
                            </div>

                            <div className={`h-full relative overflow-hidden flex items-center justify-center p-4 ${backdropClass}`}>
                              <span className="absolute top-2.5 left-2.5 z-10 text-[10px] font-bold uppercase py-0.5 px-2 bg-[#518231] text-white rounded">
                                Vector SVG
                              </span>
                              {svgPreviewUrl ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={svgPreviewUrl}
                                  alt="Vectorized SVG preview"
                                  style={{
                                    transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
                                    transition: isPanning ? "none" : "transform 0.1s ease-out",
                                  }}
                                  className="max-h-[340px] max-w-full object-contain pointer-events-none"
                                />
                              ) : (
                                <div className="text-slate-400 text-xs flex flex-col items-center gap-2">
                                  {activeItem.status === "converting" ? (
                                    <>
                                      <Loader2 className="animate-spin text-[#518231]" />
                                      Tracing paths...
                                    </>
                                  ) : (
                                    <span>Click Vectorize to trace this image</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Pixel-Aligned CSS clip-path Split Swipe */}
                        {viewMode === "split" && (
                          <div className={`h-full w-full relative overflow-hidden ${backdropClass}`}>
                            <span className="absolute top-2.5 left-2.5 z-10 text-[10px] font-bold uppercase py-0.5 px-2 bg-slate-900/80 text-white rounded">
                              Original
                            </span>
                            <span className="absolute top-2.5 right-2.5 z-10 text-[10px] font-bold uppercase py-0.5 px-2 bg-[#518231] text-white rounded">
                              Vector SVG
                            </span>

                            {/* Bottom layer: Original */}
                            <div className="absolute inset-0 flex items-center justify-center p-4">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={activeItem.originalUrl}
                                alt="Original comparison"
                                className="max-h-[360px] max-w-full object-contain pointer-events-none"
                              />
                            </div>

                            {/* Top layer: Vector clipped identically via clip-path */}
                            {svgPreviewUrl && (
                              <div
                                className={`absolute inset-0 flex items-center justify-center p-4 ${backdropClass}`}
                                style={{ clipPath: `inset(0 0 0 ${splitPos}%)` }}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={svgPreviewUrl}
                                  alt="Vector comparison"
                                  className="max-h-[360px] max-w-full object-contain pointer-events-none"
                                />
                              </div>
                            )}

                            {/* Divider */}
                            <div
                              className="absolute inset-y-0 w-0.5 bg-[#518231] z-20 flex items-center justify-center shadow"
                              style={{ left: `${splitPos}%` }}
                            >
                              <div className="w-7 h-7 rounded-full bg-white dark:bg-slate-900 border-2 border-[#518231] text-[#518231] flex items-center justify-center text-xs font-black shadow-md">
                                ↔
                              </div>
                            </div>

                            <input
                              aria-label="Split comparison position"
                              type="range"
                              min="0"
                              max="100"
                              value={splitPos}
                              onChange={(e) => setSplitPos(Number(e.target.value))}
                              className="absolute inset-0 opacity-0 cursor-ew-resize z-30 w-full h-full"
                            />
                          </div>
                        )}

                        {viewMode === "vector" && (
                          <div className={`h-full relative overflow-hidden flex items-center justify-center p-4 ${backdropClass}`}>
                            <span className="absolute top-2.5 left-2.5 z-10 text-[10px] font-bold uppercase py-0.5 px-2 bg-[#518231] text-white rounded">
                              Vector SVG Preview
                            </span>
                            {svgPreviewUrl ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={svgPreviewUrl}
                                alt="Vector preview"
                                style={{
                                  transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
                                  transition: isPanning ? "none" : "transform 0.1s ease-out",
                                }}
                                className="max-h-[360px] max-w-full object-contain pointer-events-none"
                              />
                            ) : (
                              <span className="text-slate-400 text-xs">No vector generated yet.</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: MONACO SVG CODE EDITOR */}
                  {editorTab === "code" && (
                    <div className="flex flex-col gap-3">
                      {activeItem.svgCode ? (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                              Inspect or edit raw SVG XML below (scripts are automatically sanitized on save).
                            </span>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={saveCustomCodeChanges}
                                className="py-1.5 px-3 bg-[#518231] hover:bg-[#436a28] text-white rounded-lg text-xs font-bold"
                              >
                                Apply Code Edits
                              </button>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(customSvgCode || activeItem.svgCode || "", "SVG XML copied!")}
                                className="flex items-center gap-1 py-1.5 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold rounded-lg"
                              >
                                <Copy size={12} />
                                Copy SVG
                              </button>
                            </div>
                          </div>
                          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden h-[360px]">
                            <Editor
                              height="100%"
                              defaultLanguage="xml"
                              theme={monacoTheme}
                              value={customSvgCode || activeItem.svgCode}
                              onChange={(v) => v !== undefined && setCustomSvgCode(v)}
                              options={{
                                minimap: { enabled: false },
                                fontSize: 13,
                                lineNumbers: "on",
                                scrollBeyondLastLine: false,
                                automaticLayout: true,
                              }}
                            />
                          </div>
                        </>
                      ) : (
                        <div className="h-[240px] flex items-center justify-center text-slate-400 text-xs">
                          Vectorize an image first to inspect its SVG XML code.
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 3: METRICS, EXTRACTED PALETTE & DEV EXPORTS */}
                  {editorTab === "stats" && (
                    <div className="flex flex-col gap-5">
                      {activeItem.stats ? (
                        <>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="bg-slate-50 dark:bg-slate-950/60 p-4 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
                              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-2">
                                Vector Telemetry
                              </h4>
                              <div className="grid grid-cols-2 gap-3 text-xs">
                                <div>
                                  <span className="text-slate-400 block">SVG Size</span>
                                  <span className="font-bold font-mono text-sm">
                                    {(activeItem.stats.fileSize / 1024).toFixed(2)} KB
                                  </span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">vs. Source Raster</span>
                                  {sizeDeltaInfo && (
                                    <span
                                      className={`font-bold text-sm ${
                                        sizeDeltaInfo.positive ? "text-[#518231] dark:text-emerald-400" : "text-amber-500"
                                      }`}
                                    >
                                      {sizeDeltaInfo.text}
                                    </span>
                                  )}
                                </div>
                                <div>
                                  <span className="text-slate-400 block">Traced Paths / Nodes</span>
                                  <span className="font-bold font-mono text-sm">
                                    {activeItem.stats.pathCount} / {activeItem.stats.nodeCount ?? "—"}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">Active Colors / Despeckled</span>
                                  <span className="font-bold font-mono text-sm">
                                    {activeItem.stats.colorCount} / {activeItem.stats.removedSpeckles ?? 0} px
                                  </span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">Minified Size</span>
                                  <span className="font-bold font-mono text-sm text-[#518231] dark:text-emerald-400">
                                    {((activeItem.stats.minifiedSize ?? activeItem.stats.fileSize) / 1024).toFixed(2)} KB
                                  </span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">Optimization Score</span>
                                  <span className="font-bold font-mono text-sm text-[#518231] dark:text-emerald-400">
                                    {activeItem.stats.optimizationScore}/100
                                  </span>
                                </div>
                              </div>

                              {/* Extracted Palette Swatches */}
                              {activeItem.stats.paletteHex && activeItem.stats.paletteHex.length > 0 && (
                                <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1.5">
                                    Extracted Color Layers (click to copy hex)
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {activeItem.stats.paletteHex.map((hex) => (
                                      <button
                                        key={hex}
                                        type="button"
                                        onClick={() => copyToClipboard(hex, `Copied ${hex}`)}
                                        className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-mono font-bold hover:border-[#518231]"
                                      >
                                        <span className="w-3 h-3 rounded-sm border border-black/10" style={{ backgroundColor: hex }} />
                                        {hex}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="space-y-2.5">
                              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                                Optimization Suggestions
                              </h4>
                              {optimizationSuggestions.length > 0 ? (
                                optimizationSuggestions.map((sug) => (
                                  <div
                                    key={sug.id}
                                    className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 p-3 rounded-xl flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300"
                                  >
                                    <Info size={14} className="shrink-0 mt-0.5 text-amber-500" />
                                    <span>{sug.text}</span>
                                  </div>
                                ))
                              ) : (
                                <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 p-4 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800 dark:text-emerald-300">
                                  <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
                                  <span>Lean vector paths and balanced color palette ready for production web or print use.</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Developer Snippets */}
                          <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-3">
                            <h4 className="font-bold text-sm flex items-center gap-1.5">
                              <Palette size={15} className="text-[#518231]" />
                              Developer Code Snippets
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-2.5">
                                <span className="font-bold text-xs">Responsive HTML &lt;picture&gt; Tag</span>
                                <pre className="text-[10px] p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto max-h-[84px]">
                                  <code>{pictureCodeSnippet}</code>
                                </pre>
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard(pictureCodeSnippet, "HTML snippet copied!")}
                                  className="py-1.5 px-3 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5"
                                >
                                  <Copy size={12} /> Copy HTML
                                </button>
                              </div>

                              <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-2.5">
                                <span className="font-bold text-xs">React TypeScript Component (Valid JSX)</span>
                                <pre className="text-[10px] p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto max-h-[84px]">
                                  <code>{reactCodeSnippet}</code>
                                </pre>
                                <button
                                  type="button"
                                  disabled={!reactCodeSnippet}
                                  onClick={() => copyToClipboard(reactCodeSnippet, "React TSX component copied!")}
                                  className="py-1.5 px-3 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 disabled:opacity-50"
                                >
                                  <Copy size={12} /> Copy React TSX
                                </button>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="h-[140px] flex items-center justify-center text-slate-400 text-xs">
                          Vectorize an image first to inspect telemetry and developer snippets.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save Preset Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl max-w-sm w-full flex flex-col gap-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base">Save Custom Preset</h3>
              <button type="button" onClick={() => setShowConfigModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <div>
              <label className="text-xs text-slate-400 font-bold block mb-1">Preset Profile Name</label>
              <input
                type="text"
                placeholder="e.g. Crisp 6-Color Logo"
                value={newConfigName}
                onChange={(e) => setNewConfigName(e.target.value)}
                className="w-full text-xs py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-[#518231]"
              />
            </div>
            <button
              type="button"
              onClick={savePreset}
              className="py-2.5 px-4 bg-[#518231] hover:bg-[#436a28] text-white text-xs font-bold rounded-xl shadow-md"
            >
              Save Preset Locally
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
