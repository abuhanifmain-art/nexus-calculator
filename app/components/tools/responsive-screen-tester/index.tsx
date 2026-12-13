"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Laptop,
  Tablet,
  Smartphone,
  Monitor,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  ExternalLink,
  Grid,
  Ruler,
  Eye,
  Shield,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Info,
  Plus,
  Trash2,
  Sliders,
  HelpCircle,
  Layout,
  Sun,
  Moon,
  Globe,
  Code2,
  Sparkles,
  Copy,
  Check,
  Maximize2,
  Link2,
  Columns2,
  LayoutGrid,
  Square,
  Frame,
  Accessibility,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { addToHistory as addToGlobalHistory } from "../../../../lib/hooks/useToolHistory";
import {
  ResponsiveAuditPayload,
  buildResponsiveAuditChecks,
  parseHtmlResponsiveSignals,
} from "../../../../lib/utils/responsiveAudit";
import {
  BREAKPOINT_FRAMEWORKS,
  BreakpointFrameworkId,
  CustomPreset,
  DEFAULT_DEVICES,
  DevicePreset,
  MATRIX_WALL_PRESET_IDS,
  MAX_VIEWPORT_PX,
  MAX_ZOOM_PERCENT,
  MIN_VIEWPORT_PX,
  MIN_ZOOM_PERCENT,
  QUICK_TEST_URLS,
  VISION_FILTERS,
  VisionFilterId,
  buildCombinedIframeFilter,
  buildCssMediaQuerySnippet,
  clampViewportDimension,
  clampZoom,
  computeAutoFitZoom,
  getActiveBreakpointLabel,
  normalizeTargetUrl,
  openSizedPopoutWindow,
} from "./presets";
import {
  SANDBOX_STARTER_TEMPLATES,
  buildInteractiveDemoHtml,
  prepareSandboxHtml,
} from "./mockTemplates";
import { DeviceViewportFrame, SourceMode } from "./DeviceViewportFrame";

type WorkspaceMode = "single" | "comparison" | "matrix";

interface SlotState {
  presetId: string | null;
  name: string;
  width: number;
  height: number;
  pixelRatio: number;
  isRotated: boolean;
}

function createSlotFromPreset(preset: DevicePreset): SlotState {
  return {
    presetId: preset.id,
    name: preset.name,
    width: preset.width,
    height: preset.height,
    pixelRatio: preset.pixelRatio,
    isRotated: false,
  };
}

function findDevice(id: string): DevicePreset {
  return DEFAULT_DEVICES.find((d) => d.id === id) || DEFAULT_DEVICES[3];
}

export function ResponsiveScreenTesterTool() {
  // Source & URL State (default to 0ms real <iframe srcDoc> Interactive Demo — never broken on load!)
  const [sourceMode, setSourceMode] = useState<SourceMode>("demo");
  const [urlInput, setUrlInput] = useState<string>("https://example.com");
  const [activeUrl, setActiveUrl] = useState<string>("https://example.com");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [urlMeta, setUrlMeta] = useState<{
    isLocalhost: boolean;
    isMixedContentHttp: boolean;
    isSelfOrigin: boolean;
  }>({ isLocalhost: false, isMixedContentHttp: false, isSelfOrigin: false });

  // Sandbox HTML/CSS Code State
  const [sandboxHtml, setSandboxHtml] = useState<string>(SANDBOX_STARTER_TEMPLATES[0].html);
  const [activeTemplateId, setActiveTemplateId] = useState<string>(SANDBOX_STARTER_TEMPLATES[0].id);

  // Workspace Layout & Zoom State
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>("single");
  const [activeSlotIndex, setActiveSlotIndex] = useState<1 | 2>(1);
  const [zoom, setZoom] = useState<number>(85);
  const [autoFitEnabled, setAutoFitEnabled] = useState<boolean>(true);
  const [reloadKey, setReloadKey] = useState<number>(0);

  // Device Slots
  const [slot1, setSlot1] = useState<SlotState>(() => createSlotFromPreset(findDevice("iphone-16")));
  const [slot2, setSlot2] = useState<SlotState>(() => createSlotFromPreset(findDevice("ipad-mini")));
  const [matrixSlots, setMatrixSlots] = useState<SlotState[]>(() =>
    MATRIX_WALL_PRESET_IDS.map((id) => createSlotFromPreset(findDevice(id)))
  );

  // Custom Dimension Inputs (string-backed so editing never collapses to 0px mid-keystroke)
  const [customWText, setCustomWText] = useState<string>("393");
  const [customHText, setCustomHText] = useState<string>("852");

  // Saved Custom Presets
  const [customPresets, setCustomPresets] = useState<CustomPreset[]>([]);
  const [newPresetName, setNewPresetName] = useState<string>("");
  const [deviceSearch, setDeviceSearch] = useState<string>("");

  // Visual Overlays, Breakpoints & Accessibility Controls
  const [frameworkId, setFrameworkId] = useState<BreakpointFrameworkId>("tailwind");
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [gridCols, setGridCols] = useState<"auto" | "12" | "4">("auto");
  const [showRuler, setShowRuler] = useState<boolean>(true);
  const [showBezel, setShowBezel] = useState<boolean>(true);
  const [simulateDark, setSimulateDark] = useState<boolean>(false);
  const [visionFilter, setVisionFilter] = useState<VisionFilterId>("none");
  const [fontScalePercent, setFontScalePercent] = useState<number>(100);
  const [syncScrollEnabled, setSyncScrollEnabled] = useState<boolean>(true);
  const [syncScrollBlocked, setSyncScrollBlocked] = useState<boolean>(false);

  // Edge Audit State
  const [auditLoading, setAuditLoading] = useState<boolean>(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [edgeAudit, setEdgeAudit] = useState<ResponsiveAuditPayload | null>(null);

  // Clipboard Feedback
  const [copiedCss, setCopiedCss] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  // Refs
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState<number>(860);
  const iframeRef1 = useRef<HTMLIFrameElement | null>(null);
  const iframeRef2 = useRef<HTMLIFrameElement | null>(null);
  const scrollLockRef = useRef<boolean>(false);
  const scrollCleanupsRef = useRef<Array<() => void>>([]);
  const auditAbortRef = useRef<AbortController | null>(null);

  // Active target slot in Single / Side-by-Side
  const activeSlot = workspaceMode === "comparison" && activeSlotIndex === 2 ? slot2 : slot1;

  // Keep custom width/height text synced when switching slot/preset
  useEffect(() => {
    setCustomWText(String(activeSlot.width));
    setCustomHText(String(activeSlot.height));
  }, [activeSlot.width, activeSlot.height, activeSlotIndex, workspaceMode]);

  // Run Edge Audit via Cloudflare Worker API
  const runEdgeAudit = useCallback(async (targetUrl: string, isLocalhost: boolean) => {
    if (auditAbortRef.current) {
      auditAbortRef.current.abort();
    }
    if (isLocalhost) {
      setAuditLoading(false);
      setAuditError(null);
      setEdgeAudit(null);
      return;
    }

    const controller = new AbortController();
    auditAbortRef.current = controller;
    setAuditLoading(true);
    setAuditError(null);

    try {
      const res = await fetch("/api/tools/responsive-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setEdgeAudit(null);
        setAuditError(data?.error || `Audit failed with HTTP ${res.status}`);
      } else {
        setEdgeAudit(data as ResponsiveAuditPayload);
        setAuditError(null);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      setEdgeAudit(null);
      setAuditError("Could not reach the Edge Audit API. The live iframe still loads directly in your browser.");
    } finally {
      if (auditAbortRef.current === controller) {
        setAuditLoading(false);
      }
    }
  }, []);

  // Mount: history, localStorage presets, and shareable URL query state
  useEffect(() => {
    addToGlobalHistory({
      slug: "responsive-screen-tester",
      title: "Responsive Screen Tester",
      type: "tool",
    });

    try {
      const saved = localStorage.getItem("responsive_custom_presets");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid: CustomPreset[] = parsed
            .filter((p) => p && typeof p.name === "string" && Number(p.width) > 0 && Number(p.height) > 0)
            .map((p) => ({
              id: String(p.id || `custom-${Math.random()}`),
              name: p.name.slice(0, 40),
              width: clampViewportDimension(Number(p.width)),
              height: clampViewportDimension(Number(p.height)),
            }));
          setCustomPresets(valid);
        }
      }
    } catch {
      // Ignore malformed storage
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const qMode = params.get("mode");
      if (qMode === "single" || qMode === "comparison" || qMode === "matrix") {
        setWorkspaceMode(qMode);
      }
      const qFw = params.get("fw");
      if (qFw === "tailwind" || qFw === "bootstrap" || qFw === "material3") {
        setFrameworkId(qFw);
      }
      const qW1 = Number(params.get("w1"));
      const qH1 = Number(params.get("h1"));
      if (qW1 >= MIN_VIEWPORT_PX && qH1 >= MIN_VIEWPORT_PX) {
        setSlot1({
          presetId: null,
          name: "Shared Viewport",
          width: clampViewportDimension(qW1),
          height: clampViewportDimension(qH1),
          pixelRatio: 2,
          isRotated: false,
        });
      }
      const qW2 = Number(params.get("w2"));
      const qH2 = Number(params.get("h2"));
      if (qW2 >= MIN_VIEWPORT_PX && qH2 >= MIN_VIEWPORT_PX) {
        setSlot2({
          presetId: null,
          name: "Shared Viewport 2",
          width: clampViewportDimension(qW2),
          height: clampViewportDimension(qH2),
          pixelRatio: 2,
          isRotated: false,
        });
      }
      const qUrl = params.get("url");
      if (qUrl) {
        const norm = normalizeTargetUrl(qUrl, window.location.protocol);
        if (norm.ok) {
          setUrlInput(norm.url);
          setActiveUrl(norm.url);
          setUrlMeta({
            isLocalhost: norm.isLocalhost,
            isMixedContentHttp: norm.isMixedContentHttp,
            isSelfOrigin: norm.isSelfOrigin,
          });
          setSourceMode("url");
          runEdgeAudit(norm.url, norm.isLocalhost);
        }
      }
    }
  }, [runEdgeAudit]);

  // Stage container ResizeObserver for true Auto-Fit Zoom
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setStageWidth(Math.floor(entry.contentRect.width));
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Recompute Auto-Fit Zoom whenever stage width, workspace mode, or frame widths change
  const computeTargetFitZoom = useCallback(() => {
    const rulerOverhead = showRuler ? 28 : 0;
    if (workspaceMode === "single") {
      return computeAutoFitZoom(slot1.width + rulerOverhead + 24, stageWidth, 64, 100);
    }
    if (workspaceMode === "comparison") {
      const combined = slot1.width + slot2.width + rulerOverhead * 2 + 56;
      return computeAutoFitZoom(combined, stageWidth, 64, 100);
    }
    // Matrix Wall: size nicely so 2 cards fit cleanly per row or widest card fits comfortably
    const widest = Math.max(...matrixSlots.map((s) => s.width));
    return computeAutoFitZoom(widest + rulerOverhead + 24, Math.max(360, stageWidth / 2 - 20), 40, 75);
  }, [workspaceMode, slot1.width, slot2.width, matrixSlots, showRuler, stageWidth]);

  useEffect(() => {
    if (autoFitEnabled) {
      setZoom(computeTargetFitZoom());
    }
  }, [autoFitEnabled, computeTargetFitZoom]);

  // Real Synchronized Scrolling between Device 1 and Device 2 in Comparison mode
  const attachScrollSyncListeners = useCallback(() => {
    for (const cleanup of scrollCleanupsRef.current) cleanup();
    scrollCleanupsRef.current = [];
    setSyncScrollBlocked(false);

    if (workspaceMode !== "comparison" || !syncScrollEnabled) return;
    if (sourceMode === "sandbox") {
      // Sandbox iframes intentionally omit allow-same-origin for XSS isolation
      setSyncScrollBlocked(true);
      return;
    }

    const bindPair = (
      srcRef: React.RefObject<HTMLIFrameElement | null>,
      dstRef: React.RefObject<HTMLIFrameElement | null>
    ) => {
      try {
        const srcWin = srcRef.current?.contentWindow;
        const dstWin = dstRef.current?.contentWindow;
        if (!srcWin || !dstWin) return;
        // Access document to verify same-origin availability
        void srcWin.document.documentElement;
        void dstWin.document.documentElement;

        const onScroll = () => {
          if (scrollLockRef.current) return;
          scrollLockRef.current = true;
          try {
            const srcDoc = srcWin.document.documentElement;
            const dstDoc = dstWin.document.documentElement;
            const maxSrcY = Math.max(1, srcDoc.scrollHeight - srcWin.innerHeight);
            const maxDstY = Math.max(0, dstDoc.scrollHeight - dstWin.innerHeight);
            const ratio = srcWin.scrollY / maxSrcY;
            dstWin.scrollTo({ top: Math.round(ratio * maxDstY), left: srcWin.scrollX });
          } catch {
            setSyncScrollBlocked(true);
          } finally {
            requestAnimationFrame(() => {
              scrollLockRef.current = false;
            });
          }
        };

        srcWin.addEventListener("scroll", onScroll, { passive: true });
        scrollCleanupsRef.current.push(() => {
          try {
            srcWin.removeEventListener("scroll", onScroll);
          } catch {
            // ignore
          }
        });
      } catch {
        setSyncScrollBlocked(true);
      }
    };

    bindPair(iframeRef1, iframeRef2);
    bindPair(iframeRef2, iframeRef1);
  }, [workspaceMode, syncScrollEnabled, sourceMode]);

  useEffect(() => {
    return () => {
      for (const cleanup of scrollCleanupsRef.current) cleanup();
      scrollCleanupsRef.current = [];
    };
  }, []);

  useEffect(() => {
    attachScrollSyncListeners();
  }, [attachScrollSyncListeners, reloadKey]);

  // Handlers
  const loadTargetUrl = useCallback(
    (raw: string) => {
      const pageProto = typeof window !== "undefined" ? window.location.protocol : "https:";
      const norm = normalizeTargetUrl(raw, pageProto);
      if (!norm.ok) {
        setUrlError(norm.error);
        return;
      }
      setUrlError(null);
      setUrlInput(norm.url);
      setActiveUrl(norm.url);
      setUrlMeta({
        isLocalhost: norm.isLocalhost,
        isMixedContentHttp: norm.isMixedContentHttp,
        isSelfOrigin: norm.isSelfOrigin,
      });
      setSourceMode("url");
      setReloadKey((k) => k + 1);
      runEdgeAudit(norm.url, norm.isLocalhost);
    },
    [runEdgeAudit]
  );

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadTargetUrl(urlInput);
  };

  const applyPresetToActiveSlot = (preset: DevicePreset, forceSlot?: 1 | 2) => {
    const target = forceSlot ?? (workspaceMode === "comparison" ? activeSlotIndex : 1);
    const next = createSlotFromPreset(preset);
    if (target === 2) setSlot2(next);
    else setSlot1(next);
  };

  const applyCustomDimensions = (w: number, h: number, label = "Custom Viewport", forceSlot?: 1 | 2) => {
    const target = forceSlot ?? (workspaceMode === "comparison" ? activeSlotIndex : 1);
    const clampedW = clampViewportDimension(w);
    const clampedH = clampViewportDimension(h);
    const updater = (prev: SlotState): SlotState => ({
      ...prev,
      presetId: null,
      name: label,
      width: clampedW,
      height: clampedH,
      isRotated: false,
    });
    if (target === 2) setSlot2(updater);
    else setSlot1(updater);
  };

  const rotateSlot = (slotNum: 1 | 2) => {
    const swap = (prev: SlotState): SlotState => ({
      ...prev,
      width: prev.height,
      height: prev.width,
      isRotated: !prev.isRotated,
    });
    if (slotNum === 2) setSlot2(swap);
    else setSlot1(swap);
  };

  const rotateMatrixSlot = (idx: number) => {
    setMatrixSlots((prev) =>
      prev.map((s, i) =>
        i === idx ? { ...s, width: s.height, height: s.width, isRotated: !s.isRotated } : s
      )
    );
  };

  const updateMatrixSlotPreset = (idx: number, preset: DevicePreset) => {
    setMatrixSlots((prev) => prev.map((s, i) => (i === idx ? createSlotFromPreset(preset) : s)));
  };

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newPresetName.trim();
    if (!cleanName) return;
    // Always capture LIVE active slot dimensions (fixes stale dimension bug!)
    const entry: CustomPreset = {
      id: `custom-${Date.now()}`,
      name: cleanName.slice(0, 40),
      width: clampViewportDimension(activeSlot.width),
      height: clampViewportDimension(activeSlot.height),
    };
    const updated = [...customPresets, entry];
    setCustomPresets(updated);
    try {
      localStorage.setItem("responsive_custom_presets", JSON.stringify(updated));
    } catch {
      // ignore quota errors
    }
    setNewPresetName("");
  };

  const handleDeletePreset = (id: string) => {
    const updated = customPresets.filter((p) => p.id !== id);
    setCustomPresets(updated);
    try {
      localStorage.setItem("responsive_custom_presets", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleCopyMediaQuery = async () => {
    const snippet = buildCssMediaQuerySnippet(activeSlot.width, activeSlot.height, frameworkId);
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedCss(true);
      setTimeout(() => setCopiedCss(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleCopyShareLink = async () => {
    if (typeof window === "undefined") return;
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set("mode", workspaceMode);
    shareUrl.searchParams.set("fw", frameworkId);
    shareUrl.searchParams.set("w1", String(slot1.width));
    shareUrl.searchParams.set("h1", String(slot1.height));
    if (workspaceMode === "comparison") {
      shareUrl.searchParams.set("w2", String(slot2.width));
      shareUrl.searchParams.set("h2", String(slot2.height));
    } else {
      shareUrl.searchParams.delete("w2");
      shareUrl.searchParams.delete("h2");
    }
    if (sourceMode === "url" && activeUrl) {
      shareUrl.searchParams.set("url", activeUrl);
    } else {
      shareUrl.searchParams.delete("url");
    }

    try {
      await navigator.clipboard.writeText(shareUrl.toString());
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // ignore
    }
  };

  // Generated srcDoc HTML for Interactive Demo or Sandbox
  const demoHtml = useMemo(
    () => buildInteractiveDemoHtml({ dark: simulateDark, fontScalePercent }),
    [simulateDark, fontScalePercent]
  );

  const preparedSandboxHtml = useMemo(
    () => prepareSandboxHtml(sandboxHtml, fontScalePercent),
    [sandboxHtml, fontScalePercent]
  );

  const activeSrcDoc = sourceMode === "demo" ? demoHtml : preparedSandboxHtml;

  // CSS Filter string (in Interactive Demo, dark mode is genuine CSS theming so don't invert it twice!)
  const iframeFilter = useMemo(
    () => buildCombinedIframeFilter(visionFilter, sourceMode === "demo" ? false : simulateDark),
    [visionFilter, simulateDark, sourceMode]
  );

  // Local real-time HTML Mobile-Readiness audit for Demo & Sandbox modes
  const localHtmlAudit = useMemo(() => {
    if (sourceMode === "url") return null;
    const htmlToAudit = sourceMode === "demo" ? demoHtml : sandboxHtml;
    const signals = parseHtmlResponsiveSignals(htmlToAudit);
    const { score, checks } = buildResponsiveAuditChecks({
      isHttps: true,
      hasHsts: true,
      httpStatus: 200,
      redirectCount: 0,
      framePolicy: {
        embeddable: true,
        status: "allowed",
        blockingHeader: null,
        reason: "Local srcDoc document renders natively.",
        xFrameOptions: null,
        cspFrameAncestors: null,
      },
      signals,
      isLocalSnippet: true,
    });
    return { score, checks, signals };
  }, [sourceMode, demoHtml, sandboxHtml]);

  // Self-origin AdSense safety policy override (prevents recursively framing nexuscalculator.net AdSense pages)
  const effectiveFramePolicy = useMemo(() => {
    if (sourceMode === "url" && urlMeta.isSelfOrigin) {
      return {
        embeddable: false,
        status: "blocked" as const,
        blockingHeader: "AdSense & Recursion Guard (Same-Origin Protection)",
        reason:
          "Preventing recursive self-framing of Nexus Calculator inside its own previewer. Edge HTML audit still ran cleanly—use the Sized Popout Window button to inspect it at exact dimensions.",
        xFrameOptions: edgeAudit?.framePolicy.xFrameOptions ?? "SAMEORIGIN",
        cspFrameAncestors: edgeAudit?.framePolicy.cspFrameAncestors ?? null,
      };
    }
    return edgeAudit?.framePolicy ?? null;
  }, [sourceMode, urlMeta.isSelfOrigin, edgeAudit]);

  const filteredDevices = useMemo(() => {
    const q = deviceSearch.trim().toLowerCase();
    if (!q) return DEFAULT_DEVICES;
    return DEFAULT_DEVICES.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.type.toLowerCase().includes(q) ||
        `${d.width}x${d.height}`.includes(q) ||
        String(d.width).includes(q)
    );
  }, [deviceSearch]);

  const activeFramework = BREAKPOINT_FRAMEWORKS[frameworkId];
  const displayedAuditScore = sourceMode === "url" ? edgeAudit?.score ?? null : localHtmlAudit?.score ?? null;
  const displayedAuditChecks = sourceMode === "url" ? edgeAudit?.checks ?? [] : localHtmlAudit?.checks ?? [];

  const categoryGroups: Array<{
    key: "accessibility" | "mobile" | "tablet" | "laptop" | "desktop";
    label: string;
    icon: React.ReactNode;
  }> = [
    { key: "accessibility", label: "WCAG Baseline", icon: <Accessibility size={11} /> },
    { key: "mobile", label: "Mobile & Foldables", icon: <Smartphone size={11} /> },
    { key: "tablet", label: "Tablets", icon: <Tablet size={11} /> },
    { key: "laptop", label: "Laptops", icon: <Laptop size={11} /> },
    { key: "desktop", label: "Monitors", icon: <Monitor size={11} /> },
  ];

  return (
    <div className="space-y-6">
      {/* Hidden Inline SVG Color-Blindness Filters (Works on Cross-Origin Iframes!) */}
      <svg className="sr-only" width="0" height="0" aria-hidden="true">
        <defs>
          {VISION_FILTERS.filter((v) => v.matrixValues).map((v) => (
            <filter key={v.id} id={`rst-vision-${v.id}`}>
              <feColorMatrix type="matrix" values={v.matrixValues} />
            </filter>
          ))}
        </defs>
      </svg>

      {/* Top Control Studio Header */}
      <div className="bg-slate-50 dark:bg-slate-900/70 p-4 md:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        {/* Row 1: Source Mode Tabs + Share/Copy Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap bg-slate-200/70 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 gap-1">
            <button
              type="button"
              onClick={() => setSourceMode("demo")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                sourceMode === "demo"
                  ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Sparkles size={13} /> Interactive Demo
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceMode("url");
                if (!edgeAudit && !auditLoading && !urlMeta.isLocalhost && activeUrl) {
                  runEdgeAudit(activeUrl, urlMeta.isLocalhost);
                }
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                sourceMode === "url"
                  ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Globe size={13} /> Live Website URL
            </button>
            <button
              type="button"
              onClick={() => setSourceMode("sandbox")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                sourceMode === "sandbox"
                  ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Code2 size={13} /> HTML / CSS Sandbox
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMediaQuery}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-emerald-500 flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Copy CSS @media query for the active viewport width"
            >
              {copiedCss ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
              {copiedCss ? "Copied @media" : "Copy @media"}
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-emerald-500 flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Copy shareable URL with current viewport dimensions"
            >
              {copiedShare ? <Check size={13} className="text-emerald-500" /> : <Link2 size={13} />}
              {copiedShare ? "Link Copied" : "Share View"}
            </button>
          </div>
        </div>

        {/* Row 2: Live URL Form (Always visible so users can enter a URL immediately from any tab!) */}
        <form onSubmit={handleUrlSubmit} className="space-y-2">
          <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center">
            <div className="flex-1 relative">
              <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (urlError) setUrlError(null);
                }}
                placeholder="Enter any URL (e.g. https://example.com or http://localhost:3000)"
                aria-label="Target website URL"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 text-sm outline-none transition-all"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-all shadow-sm active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                Load URL &amp; Audit
              </button>
              <button
                type="button"
                onClick={() => {
                  setReloadKey((k) => k + 1);
                  if (sourceMode === "url") runEdgeAudit(activeUrl, urlMeta.isLocalhost);
                }}
                title="Force reload all simulator viewports"
                className="p-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-all cursor-pointer"
              >
                <RefreshCw size={17} />
              </button>
              <button
                type="button"
                onClick={() => openSizedPopoutWindow(activeUrl, activeSlot.width, activeSlot.height)}
                title={`Open ${activeSlot.width}×${activeSlot.height} sized popout window (bypasses X-Frame-Options)`}
                className="px-3 py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-700 dark:text-slate-200 rounded-xl transition-all flex items-center gap-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <ExternalLink size={15} />
                <span className="hidden sm:inline">Popout {activeSlot.width}&times;{activeSlot.height}</span>
              </button>
            </div>
          </div>

          {/* Quick-Test URL Chips & Validation Error */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-slate-500 font-semibold">Quick load:</span>
              {QUICK_TEST_URLS.map((item) => (
                <button
                  key={item.url}
                  type="button"
                  onClick={() => loadTargetUrl(item.url)}
                  className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors cursor-pointer"
                >
                  {item.label} <span className="text-slate-400">· {item.note}</span>
                </button>
              ))}
            </div>
            {urlError && (
              <span className="text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle size={13} /> {urlError}
              </span>
            )}
          </div>
        </form>

        {/* Row 3: Workspace Mode, Overlays, Vision Simulator & Zoom Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Workspace View Switcher */}
            <div className="flex bg-slate-200/70 dark:bg-slate-950 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setWorkspaceMode("single")}
                className={`px-2.5 py-1 text-xs font-bold rounded-md flex items-center gap-1 transition-all cursor-pointer ${
                  workspaceMode === "single"
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Square size={12} /> Single
              </button>
              <button
                type="button"
                onClick={() => setWorkspaceMode("comparison")}
                className={`px-2.5 py-1 text-xs font-bold rounded-md flex items-center gap-1 transition-all cursor-pointer ${
                  workspaceMode === "comparison"
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Columns2 size={12} /> Side-by-Side
              </button>
              <button
                type="button"
                onClick={() => setWorkspaceMode("matrix")}
                className={`px-2.5 py-1 text-xs font-bold rounded-md flex items-center gap-1 transition-all cursor-pointer ${
                  workspaceMode === "matrix"
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <LayoutGrid size={12} /> 4-Up Wall
              </button>
            </div>

            {/* Vision & Color-Blindness Simulator */}
            <div className="flex items-center gap-1.5 border-l border-slate-300 dark:border-slate-700 pl-2.5">
              <button
                type="button"
                onClick={() => setSimulateDark((d) => !d)}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                  simulateDark
                    ? "bg-amber-500/15 border-amber-500 text-amber-500"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
                title={
                  sourceMode === "demo"
                    ? "Toggle native dark theme in Interactive Demo"
                    : "Simulate dark appearance (CSS filter approximation)"
                }
              >
                {simulateDark ? <Sun size={15} /> : <Moon size={15} />}
              </button>

              <select
                aria-label="Vision and accessibility color filter"
                value={visionFilter}
                onChange={(e) => setVisionFilter(e.target.value as VisionFilterId)}
                className="text-xs font-semibold py-1.5 px-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg outline-none cursor-pointer"
              >
                <option value="none">Vision: Normal</option>
                <optgroup label="Color-Blindness (SVG Matrix)">
                  <option value="protanopia">Protanopia (Red-Blind)</option>
                  <option value="deuteranopia">Deuteranopia (Green-Blind)</option>
                  <option value="tritanopia">Tritanopia (Blue-Blind)</option>
                  <option value="achromatopsia">Achromatopsia (Mono)</option>
                </optgroup>
                <optgroup label="Contrast & Luminance">
                  <option value="high-contrast">High Contrast (175%)</option>
                  <option value="greyscale">Greyscale Hierarchy</option>
                  <option value="invert">Inverted Colors</option>
                </optgroup>
              </select>

              {sourceMode !== "url" && (
                <select
                  aria-label="Root font reflow scale"
                  value={fontScalePercent}
                  onChange={(e) => setFontScalePercent(Number(e.target.value))}
                  title="Test WCAG 1.4.4 text scaling on Demo / HTML Sandbox"
                  className="text-xs font-semibold py-1.5 px-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg outline-none cursor-pointer"
                >
                  <option value={100}>Text: 100%</option>
                  <option value={125}>Text: 125%</option>
                  <option value={150}>Text: 150%</option>
                  <option value={200}>Text: 200% (WCAG)</option>
                </select>
              )}
            </div>

            {/* Rulers, Grid & Bezel Toggles */}
            <div className="flex items-center gap-1 border-l border-slate-300 dark:border-slate-700 pl-2.5">
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                  showGrid
                    ? "bg-emerald-600/15 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-500"
                }`}
                title="Toggle column grid overlay"
              >
                <Grid size={15} />
              </button>
              {showGrid && (
                <select
                  aria-label="Grid column count"
                  value={gridCols}
                  onChange={(e) => setGridCols(e.target.value as "auto" | "12" | "4")}
                  className="text-[11px] font-bold py-1 px-1.5 bg-white dark:bg-slate-950 border border-emerald-500/50 rounded-lg outline-none cursor-pointer"
                >
                  <option value="auto">Auto (4/12)</option>
                  <option value="12">12 Cols</option>
                  <option value="4">4 Cols</option>
                </select>
              )}
              <button
                type="button"
                onClick={() => setShowRuler((r) => !r)}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                  showRuler
                    ? "bg-emerald-600/15 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-500"
                }`}
                title="Toggle tick-mark pixel rulers"
              >
                <Ruler size={15} />
              </button>
              <button
                type="button"
                onClick={() => setShowBezel((b) => !b)}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                  showBezel
                    ? "bg-emerald-600/15 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-500"
                }`}
                title="Toggle device bezel frame"
              >
                <Frame size={15} />
              </button>
            </div>
          </div>

          {/* Math-Safe Zoom Controls (20% - 150% + Auto-Fit) */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setAutoFitEnabled(true);
                setZoom(computeTargetFitZoom());
              }}
              className={`px-2 py-1 text-[11px] font-bold rounded-lg border flex items-center gap-1 transition-all cursor-pointer ${
                autoFitEnabled
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              }`}
              title="Automatically scale viewports to fit the stage width"
            >
              <Maximize2 size={11} /> Fit
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoFitEnabled(false);
                setZoom((z) => clampZoom(z - 10));
              }}
              aria-label="Zoom out"
              className="p-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg cursor-pointer"
            >
              <ZoomOut size={13} />
            </button>
            <input
              type="range"
              aria-label="Zoom percentage"
              min={MIN_ZOOM_PERCENT}
              max={MAX_ZOOM_PERCENT}
              step={5}
              value={zoom}
              onChange={(e) => {
                setAutoFitEnabled(false);
                setZoom(clampZoom(Number(e.target.value)));
              }}
              className="w-20 accent-emerald-600 cursor-pointer"
            />
            <span className="text-xs font-mono font-extrabold text-slate-700 dark:text-slate-200 w-10 text-center">
              {zoom}%
            </span>
            <button
              type="button"
              onClick={() => {
                setAutoFitEnabled(false);
                setZoom((z) => clampZoom(z + 10));
              }}
              aria-label="Zoom in"
              className="p-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg cursor-pointer"
            >
              <ZoomIn size={13} />
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoFitEnabled(false);
                setZoom(100);
              }}
              className="text-[11px] font-bold text-slate-500 hover:text-emerald-600 px-1.5 cursor-pointer"
              title="Set 1:1 native pixel scale"
            >
              100%
            </button>
          </div>
        </div>
      </div>

      {/* Live HTML/CSS Sandbox Editor Drawer (when Sandbox tab is active) */}
      {sourceMode === "sandbox" && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Code2 size={15} className="text-emerald-400" />
              <span className="text-xs font-bold text-white">Live HTML / CSS Responsive Sandbox</span>
              <span className="text-[11px] text-slate-400">
                (Runs isolated in &lt;iframe srcDoc&gt; — real @media &amp; @container queries, zero hosting)
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SANDBOX_STARTER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setActiveTemplateId(tpl.id);
                    setSandboxHtml(tpl.html);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                    activeTemplateId === tpl.id
                      ? "bg-emerald-600/20 border-emerald-500 text-emerald-300"
                      : "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  {tpl.name}
                </button>
              ))}
            </div>
          </div>
          <textarea
            value={sandboxHtml}
            onChange={(e) => setSandboxHtml(e.target.value)}
            spellCheck={false}
            rows={7}
            aria-label="HTML and CSS sandbox code"
            className="w-full rounded-xl bg-slate-900 border border-slate-800 text-emerald-100 font-mono text-xs p-3 outline-none focus:border-emerald-500 resize-y"
          />
        </div>
      )}

      {/* Contextual Status Banner for Localhost / Mixed Content / Blocked Embed */}
      {sourceMode === "url" && urlMeta.isLocalhost && (
        <div className="p-3.5 bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 rounded-2xl flex items-center gap-3 text-left">
          <Info className="text-sky-500 shrink-0" size={18} />
          <p className="text-xs text-sky-900 dark:text-sky-200 leading-relaxed">
            <strong>Local Development Server Detected ({activeUrl}):</strong> Loading directly inside your browser. Cloud edge auditing is skipped because our Cloudflare edge cannot reach your machine&apos;s private <code>localhost</code>.
          </p>
        </div>
      )}

      {sourceMode === "url" && !urlMeta.isLocalhost && effectiveFramePolicy && !effectiveFramePolicy.embeddable && (
        <div className="p-3.5 bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-left">
          <div className="flex items-start gap-2.5 flex-1 min-w-[240px]">
            <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={18} />
            <div className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              <strong>Framing Restricted:</strong> {effectiveFramePolicy.reason}{" "}
              {effectiveFramePolicy.blockingHeader && (
                <code className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60 font-mono text-[11px]">
                  {effectiveFramePolicy.blockingHeader}
                </code>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => openSizedPopoutWindow(activeUrl, activeSlot.width, activeSlot.height)}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <ExternalLink size={13} /> Open Live Popout ({activeSlot.width}&times;{activeSlot.height})
          </button>
        </div>
      )}

      {/* Main Responsive Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar: Device Presets & Custom Viewport Controls */}
        <div className="lg:col-span-3 space-y-5">
          {/* Side-by-Side Target Slot Switcher (Unlocks Device 2!) */}
          {workspaceMode === "comparison" && (
            <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 rounded-2xl p-3 space-y-2">
              <div className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                Sidebar Target Frame
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveSlotIndex(1)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeSlotIndex === 1
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                  }`}
                >
                  Device 1 ({slot1.width}px)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlotIndex(2)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeSlotIndex === 2
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                  }`}
                >
                  Device 2 ({slot2.width}px)
                </button>
              </div>
              <label className="flex items-center justify-between pt-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <span>Sync Scroll (Same-Origin / Demo)</span>
                <input
                  type="checkbox"
                  checked={syncScrollEnabled}
                  onChange={(e) => setSyncScrollEnabled(e.target.checked)}
                  className="accent-emerald-600 cursor-pointer"
                />
              </label>
              {syncScrollEnabled && syncScrollBlocked && (
                <div className="text-[10px] text-amber-700 dark:text-amber-400 leading-tight">
                  Cross-origin / sandboxed iframes restrict scroll sync by browser security policy.
                </div>
              )}
            </div>
          )}

          {/* Device Library Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders size={12} className="text-emerald-600" /> Device Viewports
              </h3>
              <span className="text-[10px] font-mono text-slate-400">{DEFAULT_DEVICES.length} presets</span>
            </div>

            <input
              type="search"
              value={deviceSearch}
              onChange={(e) => setDeviceSearch(e.target.value)}
              placeholder="Filter devices (e.g. 320, iPhone, 4K)"
              className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-500"
            />

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {categoryGroups.map((grp) => {
                const items = filteredDevices.filter((d) => d.type === grp.key);
                if (items.length === 0) return null;
                return (
                  <div key={grp.key} className="space-y-1">
                    <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      {grp.icon} {grp.label}
                    </div>
                    <div className="grid grid-cols-1 gap-1">
                      {items.map((d) => {
                        const isSelected = activeSlot.presetId === d.id && workspaceMode !== "matrix";
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                              if (workspaceMode === "matrix") {
                                setWorkspaceMode("single");
                                applyPresetToActiveSlot(d, 1);
                              } else {
                                applyPresetToActiveSlot(d);
                              }
                            }}
                            className={`text-xs text-left px-2.5 py-1.5 rounded-lg font-medium transition-all flex justify-between items-center gap-1 cursor-pointer ${
                              isSelected
                                ? "bg-emerald-600/12 text-emerald-700 dark:text-emerald-400 font-bold border-l-2 border-emerald-600"
                                : "hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <span className="truncate flex items-center gap-1.5">
                              {d.name}
                              {d.tag && (
                                <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                                  {d.tag}
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 shrink-0">
                              {d.width}&times;{d.height}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom Viewport Sizer & Saved Presets */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 space-y-3.5">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Custom Viewport ({workspaceMode === "comparison" ? `Device ${activeSlotIndex}` : "Device 1"})
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Width (px)</label>
                <input
                  type="number"
                  min={MIN_VIEWPORT_PX}
                  max={MAX_VIEWPORT_PX}
                  value={customWText}
                  onChange={(e) => {
                    setCustomWText(e.target.value);
                    const n = Number(e.target.value);
                    if (Number.isFinite(n) && n >= MIN_VIEWPORT_PX && n <= MAX_VIEWPORT_PX) {
                      applyCustomDimensions(n, activeSlot.height);
                    }
                  }}
                  onBlur={() => {
                    const clamped = clampViewportDimension(Number(customWText) || activeSlot.width);
                    setCustomWText(String(clamped));
                    applyCustomDimensions(clamped, activeSlot.height);
                  }}
                  className="w-full text-xs font-mono p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-1 focus:ring-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Height (px)</label>
                <input
                  type="number"
                  min={MIN_VIEWPORT_PX}
                  max={MAX_VIEWPORT_PX}
                  value={customHText}
                  onChange={(e) => {
                    setCustomHText(e.target.value);
                    const n = Number(e.target.value);
                    if (Number.isFinite(n) && n >= MIN_VIEWPORT_PX && n <= MAX_VIEWPORT_PX) {
                      applyCustomDimensions(activeSlot.width, n);
                    }
                  }}
                  onBlur={() => {
                    const clamped = clampViewportDimension(Number(customHText) || activeSlot.height);
                    setCustomHText(String(clamped));
                    applyCustomDimensions(activeSlot.width, clamped);
                  }}
                  className="w-full text-xs font-mono p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-1 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>

            <form onSubmit={handleSavePreset} className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="text-[10px] font-bold text-slate-400 block">
                Save current ({activeSlot.width}&times;{activeSlot.height}px)
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Preset name (e.g. Client Laptop)"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  className="flex-1 min-w-0 text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:ring-1 focus:ring-emerald-500 outline-none"
                />
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 rounded-lg transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Plus size={12} /> Save
                </button>
              </div>
            </form>

            {customPresets.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 max-h-36 overflow-y-auto">
                <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Saved Presets</div>
                {customPresets.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-1 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-lg group"
                  >
                    <button
                      type="button"
                      onClick={() => applyCustomDimensions(p.width, p.height, p.name)}
                      className="text-left text-xs font-medium text-slate-700 dark:text-slate-300 flex-1 truncate pr-1 cursor-pointer"
                    >
                      <span className="font-bold">{p.name}</span>{" "}
                      <span className="text-[10px] font-mono text-slate-400">
                        ({p.width}&times;{p.height})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePreset(p.id)}
                      aria-label={`Delete ${p.name}`}
                      className="p-1 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Canvas: Live Preview Stage + Interactive Framework Breakpoints */}
        <div className="lg:col-span-9 space-y-4">
          <div
            ref={stageRef}
            className="bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl p-4 md:p-5 min-h-[640px] flex flex-col gap-4"
          >
            {/* Interactive Click-to-Jump Framework Breakpoint Bar */}
            <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex flex-wrap gap-2 justify-between items-center">
              <div className="flex items-center gap-2">
                <Layout size={14} className="text-emerald-400" />
                <select
                  aria-label="Breakpoint CSS framework"
                  value={frameworkId}
                  onChange={(e) => setFrameworkId(e.target.value as BreakpointFrameworkId)}
                  className="bg-slate-950 text-white text-xs font-bold px-2 py-1 rounded-lg border border-slate-700 outline-none cursor-pointer"
                >
                  <option value="tailwind">Tailwind CSS</option>
                  <option value="bootstrap">Bootstrap 5</option>
                  <option value="material3">Material 3</option>
                </select>
                <span className="text-[11px] font-mono text-emerald-400 font-bold hidden sm:inline">
                  {activeSlot.width}px &rarr; {getActiveBreakpointLabel(activeSlot.width, frameworkId)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => applyCustomDimensions(320, activeSlot.height, "WCAG 320px Reflow")}
                  className={`px-2 py-1 rounded-md border transition-colors cursor-pointer ${
                    activeSlot.width === 320
                      ? "bg-emerald-600 text-white border-emerald-500"
                      : "bg-slate-950 text-slate-300 border-slate-800 hover:border-emerald-500/60"
                  }`}
                  title="Jump to WCAG 2.1 SC 1.4.10 Reflow width (320px)"
                >
                  WCAG 320
                </button>
                {activeFramework.breakpoints.map((bp) => {
                  const active = activeSlot.width >= bp.minWidth;
                  return (
                    <div key={bp.key} className="inline-flex rounded-md overflow-hidden border border-slate-800">
                      <button
                        type="button"
                        onClick={() => applyCustomDimensions(bp.minWidth, activeSlot.height, `${activeFramework.name} ${bp.label}`)}
                        className={`px-2 py-1 transition-colors cursor-pointer ${
                          active
                            ? "bg-emerald-600/25 text-emerald-300 hover:bg-emerald-600/35"
                            : "bg-slate-950 text-slate-400 hover:text-white"
                        }`}
                        title={`Snap width to ${bp.minWidth}px (${bp.label})`}
                      >
                        {bp.label} {bp.minWidth}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          applyCustomDimensions(bp.minWidth - 1, activeSlot.height, `${bp.label} -1px Edge`)
                        }
                        className="px-1.5 py-1 bg-slate-900 text-slate-500 hover:text-amber-300 border-l border-slate-800 text-[9px] cursor-pointer"
                        title={`Test 1px below ${bp.label} (${bp.minWidth - 1}px)`}
                      >
                        -1
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scroll-Safe Viewport Stage (Uses mx-auto inside overflow-auto — NEVER clips left edge!) */}
            <div className="w-full flex-1 overflow-auto pb-3 custom-scrollbar">
              {workspaceMode === "single" && (
                <div className="w-max min-w-full flex justify-center py-2 px-2">
                  <DeviceViewportFrame
                    slotLabel="Device 1"
                    deviceName={slot1.name}
                    selectedPresetId={slot1.presetId}
                    width={slot1.width}
                    height={slot1.height}
                    pixelRatio={slot1.pixelRatio}
                    isRotated={slot1.isRotated}
                    zoom={zoom}
                    frameworkId={frameworkId}
                    sourceMode={sourceMode}
                    activeUrl={activeUrl}
                    srcDocHtml={activeSrcDoc}
                    reloadKey={reloadKey}
                    iframeFilter={iframeFilter}
                    showGrid={showGrid}
                    gridCols={gridCols}
                    showRuler={showRuler}
                    showBezel={showBezel}
                    resizable
                    isActiveTarget
                    framePolicy={effectiveFramePolicy}
                    isMixedContentHttp={urlMeta.isMixedContentHttp}
                    iframeRef={iframeRef1}
                    onSelectPreset={(p) => applyPresetToActiveSlot(p, 1)}
                    onRotate={() => rotateSlot(1)}
                    onResize={(w, h) => applyCustomDimensions(w, h, "Custom Resized", 1)}
                    onSwitchToDemo={() => setSourceMode("demo")}
                  />
                </div>
              )}

              {workspaceMode === "comparison" && (
                <div className="w-max min-w-full flex flex-row justify-center items-start gap-6 py-2 px-2">
                  <DeviceViewportFrame
                    slotLabel="Device 1"
                    deviceName={slot1.name}
                    selectedPresetId={slot1.presetId}
                    width={slot1.width}
                    height={slot1.height}
                    pixelRatio={slot1.pixelRatio}
                    isRotated={slot1.isRotated}
                    zoom={zoom}
                    frameworkId={frameworkId}
                    sourceMode={sourceMode}
                    activeUrl={activeUrl}
                    srcDocHtml={activeSrcDoc}
                    reloadKey={reloadKey}
                    iframeFilter={iframeFilter}
                    showGrid={showGrid}
                    gridCols={gridCols}
                    showRuler={showRuler}
                    showBezel={showBezel}
                    isActiveTarget={activeSlotIndex === 1}
                    framePolicy={effectiveFramePolicy}
                    isMixedContentHttp={urlMeta.isMixedContentHttp}
                    iframeRef={iframeRef1}
                    onSelectSlot={() => setActiveSlotIndex(1)}
                    onSelectPreset={(p) => applyPresetToActiveSlot(p, 1)}
                    onRotate={() => rotateSlot(1)}
                    onIframeLoad={attachScrollSyncListeners}
                    onSwitchToDemo={() => setSourceMode("demo")}
                  />

                  <DeviceViewportFrame
                    slotLabel="Device 2"
                    deviceName={slot2.name}
                    selectedPresetId={slot2.presetId}
                    width={slot2.width}
                    height={slot2.height}
                    pixelRatio={slot2.pixelRatio}
                    isRotated={slot2.isRotated}
                    zoom={zoom}
                    frameworkId={frameworkId}
                    sourceMode={sourceMode}
                    activeUrl={activeUrl}
                    srcDocHtml={activeSrcDoc}
                    reloadKey={reloadKey}
                    iframeFilter={iframeFilter}
                    showGrid={showGrid}
                    gridCols={gridCols}
                    showRuler={showRuler}
                    showBezel={showBezel}
                    isActiveTarget={activeSlotIndex === 2}
                    framePolicy={effectiveFramePolicy}
                    isMixedContentHttp={urlMeta.isMixedContentHttp}
                    iframeRef={iframeRef2}
                    onSelectSlot={() => setActiveSlotIndex(2)}
                    onSelectPreset={(p) => applyPresetToActiveSlot(p, 2)}
                    onRotate={() => rotateSlot(2)}
                    onIframeLoad={attachScrollSyncListeners}
                    onSwitchToDemo={() => setSourceMode("demo")}
                  />
                </div>
              )}

              {workspaceMode === "matrix" && (
                <div className="flex flex-wrap justify-center items-start gap-5 py-2 px-1">
                  {matrixSlots.map((slot, idx) => (
                    <DeviceViewportFrame
                      key={`matrix-${idx}`}
                      slotLabel={`Screen ${idx + 1}`}
                      deviceName={slot.name}
                      selectedPresetId={slot.presetId}
                      width={slot.width}
                      height={slot.height}
                      pixelRatio={slot.pixelRatio}
                      isRotated={slot.isRotated}
                      zoom={zoom}
                      frameworkId={frameworkId}
                      sourceMode={sourceMode}
                      activeUrl={activeUrl}
                      srcDocHtml={activeSrcDoc}
                      reloadKey={reloadKey}
                      iframeFilter={iframeFilter}
                      showGrid={showGrid}
                      gridCols={gridCols}
                      showRuler={showRuler}
                      showBezel={showBezel}
                      framePolicy={effectiveFramePolicy}
                      isMixedContentHttp={urlMeta.isMixedContentHttp}
                      onSelectPreset={(p) => updateMatrixSlotPreset(idx, p)}
                      onRotate={() => rotateMatrixSlot(idx)}
                      onSwitchToDemo={() => setSourceMode("demo")}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Stage Tip */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
              <span>
                {workspaceMode === "single"
                  ? "Tip: Drag the right or bottom edge handle of the device frame to scrub breakpoints live."
                  : workspaceMode === "comparison"
                    ? "Tip: Click either device card (or its dropdown) to independently customize Device 1 & Device 2."
                    : "Tip: Use each screen's dropdown or Rotate button to inspect 4 viewports simultaneously."}
              </span>
              {sourceMode !== "url" && (
                <button
                  type="button"
                  onClick={() => setSourceMode("url")}
                  className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Eye size={12} /> Switch to Live Website URL
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Real Mobile-Readiness & Accessibility Diagnostics Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Verified Mobile-Readiness Auditor (Real Edge API for URLs; Real HTML Parser for Demo/Sandbox) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Shield className="text-emerald-600" size={16} />
                {sourceMode === "url"
                  ? "Live Edge Mobile-Readiness & Header Auditor"
                  : sourceMode === "sandbox"
                    ? "Live HTML/CSS Sandbox Readiness Auditor"
                    : "Interactive Demo Mobile-Readiness Audit"}
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {sourceMode === "url"
                  ? edgeAudit
                    ? `Inspected ${edgeAudit.bytesInspected.toLocaleString()} bytes in ${edgeAudit.responseTimeMs}ms via ${edgeAudit.methodUsed} (HTTP ${edgeAudit.httpStatus}).`
                    : "Inspects real HTTP framing headers, HTTPS, <meta name=\"viewport\">, WCAG zoom lock, and HTML metadata."
                  : "Parses your real <meta name=\"viewport\">, <html lang>, charset, and WCAG 1.4.4 rules in real time."}
              </p>
            </div>

            {auditLoading ? (
              <span className="text-xs font-bold px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full flex items-center gap-1.5">
                <Loader2 size={13} className="animate-spin" /> Auditing…
              </span>
            ) : displayedAuditScore !== null ? (
              <span
                className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                  displayedAuditScore >= 85
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                    : displayedAuditScore >= 60
                      ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400"
                      : "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400"
                }`}
              >
                Score: {displayedAuditScore}/100
              </span>
            ) : null}
          </div>

          {sourceMode === "url" && urlMeta.isLocalhost && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              Remote edge header inspection is skipped for private <code>localhost</code> targets. Use the visual viewport controls, tick rulers, column grid, and vision simulator above to test your local build.
            </div>
          )}

          {sourceMode === "url" && auditError && !urlMeta.isLocalhost && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/25 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{auditError}</span>
            </div>
          )}

          {sourceMode === "url" && edgeAudit && edgeAudit.redirectChain.length > 0 && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                Redirect Chain ({edgeAudit.redirectChain.length} hop{edgeAudit.redirectChain.length > 1 ? "s" : ""})
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                {edgeAudit.redirectChain.map((hop, idx) => (
                  <React.Fragment key={idx}>
                    <span className="truncate max-w-[200px]">{hop.url}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-bold">
                      {hop.status}
                    </span>
                    <ArrowRight size={11} className="text-slate-400" />
                  </React.Fragment>
                ))}
                <span className="text-emerald-600 dark:text-emerald-400 font-bold truncate max-w-[220px]">
                  {edgeAudit.finalUrl}
                </span>
              </div>
            </div>
          )}

          {displayedAuditChecks.length > 0 && (
            <div className="space-y-2.5">
              {displayedAuditChecks.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40"
                >
                  {item.status === "pass" ? (
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                  ) : item.status === "warn" ? (
                    <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                  ) : item.status === "fail" ? (
                    <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                  ) : (
                    <Info size={16} className="text-sky-500 shrink-0 mt-0.5" />
                  )}
                  <div className="text-left space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{item.label}</span>
                      {item.evidence && (
                        <code className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 truncate max-w-[240px]">
                          {item.evidence}
                        </code>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Card: Manual Visual QA Checklist + Full-Size Screenshot Guide */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-3 text-left">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Accessibility className="text-emerald-600" size={16} /> Visual QA Checks (Inspect in Frame)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Cross-origin browsers intentionally prevent external scripts from measuring live pixels inside third-party iframes. Verify these visually in the studio above:
            </p>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 list-disc pl-4">
              <li>
                <strong>WCAG 1.4.10 Reflow (320px):</strong> Click <code>WCAG 320</code> and verify zero horizontal scrollbar appears.
              </li>
              <li>
                <strong>Touch Target Spacing:</strong> Keep mobile buttons at least <code>44&times;44px</code> (WCAG 2.2 AA minimum <code>24&times;24px</code>).
              </li>
              <li>
                <strong>Color-Blindness Legibility:</strong> Test <em>Deuteranopia</em> &amp; <em>Protanopia</em> filters to ensure error states do not rely on red/green alone.
              </li>
              <li>
                <strong>Landscape Clipping:</strong> Click Rotate on mobile frames to catch sticky headers or modals overflowing short <code>393px</code> heights.
              </li>
            </ul>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-3 text-left">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="text-amber-500" size={16} /> Full-Size Screenshot Capture Guide
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              To capture pixel-perfect full-page screenshots of any live website (including sites that block framing):
            </p>
            <ol className="text-xs text-slate-600 dark:text-slate-300 list-decimal pl-4 space-y-2">
              <li>
                Open the site using our <strong>Popout</strong> button or press{" "}
                <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-[10px]">
                  F12
                </kbd>{" "}
                (or{" "}
                <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-[10px]">
                  Cmd + Opt + I
                </kbd>{" "}
                on Mac) to launch Developer Tools.
              </li>
              <li>
                Click the <strong>Toggle Device Toolbar</strong> icon or press{" "}
                <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-[10px]">
                  Ctrl + Shift + M
                </kbd>{" "}
                to switch into mobile emulation.
              </li>
              <li>
                Press{" "}
                <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-[10px]">
                  Ctrl + Shift + P
                </kbd>{" "}
                (
                <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-[10px]">
                  Cmd + Shift + P
                </kbd>{" "}
                on Mac) to open the Command Menu.
              </li>
              <li>
                Type <code className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">Capture full size screenshot</code>{" "}
                and press{" "}
                <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-[10px]">
                  Enter
                </kbd>
                .
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
