"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Code,
  Copy,
  Download,
  Check,
  Trash2,
  History,
  Save,
  Upload,
  X,
  AlertTriangle,
  CheckCircle2,
  FileJson,
  Info,
  Zap,
  Monitor,
  Play,
  AppWindow,
  Image as ImageIcon,
  AtSign,
  Globe,
  BarChart3,
  Search,
  Loader2,
  ArrowRight,
  Layers,
  ImagePlus,
} from "lucide-react";
import { addToHistory as addToGlobalHistory } from "../../../../lib/hooks/useToolHistory";
import {
  CodeExportFormat,
  EMPTY_TWITTER_CARD_STATE,
  ImageMetrics,
  OgType,
  RemoteInspectPayload,
  TWITTER_CARD_PRESETS,
  TwitterCardState,
  TwitterCardType,
  analyzeTwitterCard,
  compileTwitterCardExport,
  createStarterTwitterCardState,
  getExportFormatMeta,
  sanitizeFilenameSegment,
} from "../../../../lib/utils/twitterCard";
import { SocialCardPreview } from "./SocialCardPreview";

interface SavedSession {
  id: string;
  name: string;
  timestamp: string;
  state: TwitterCardState;
}

const STATE_KEY = "twitter_card_generator_state_v2";
const HISTORY_KEY = "twitter_card_generator_history_v2";

function getCharCountColor(len: number, warnAt: number, maxAt: number): string {
  if (len === 0) return "text-slate-400";
  if (len <= warnAt) return "text-emerald-600 dark:text-emerald-400";
  if (len <= maxAt) return "text-amber-500";
  return "text-red-500";
}

function hydrateSafeState(raw: unknown): TwitterCardState | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const ct = r.cardType;
  if (ct !== "summary" && ct !== "summary_large_image" && ct !== "app" && ct !== "player") {
    return null;
  }
  const merged: TwitterCardState = { ...EMPTY_TWITTER_CARD_STATE };
  for (const key of Object.keys(EMPTY_TWITTER_CARD_STATE) as Array<keyof TwitterCardState>) {
    if (key === "syncOg") {
      if (typeof r.syncOg === "boolean") merged.syncOg = r.syncOg;
    } else if (key === "cardType") {
      merged.cardType = ct;
    } else if (key === "ogType") {
      if (r.ogType === "website" || r.ogType === "article" || r.ogType === "product" || r.ogType === "video.other") {
        merged.ogType = r.ogType;
      }
    } else if (typeof r[key] === "string") {
      (merged as unknown as Record<string, string>)[key] = r[key] as string;
    }
  }
  return merged;
}

export function TwitterCardGeneratorTool() {
  // Pre-populated with clean starter (never empty on first load!)
  const [fields, setFields] = useState<TwitterCardState>(() => createStarterTwitterCardState());
  const [exportFormat, setExportFormat] = useState<CodeExportFormat>("html");
  const [rightSubTab, setRightSubTab] = useState<"code" | "analyzer" | "fallbacks">("code");

  // Local uploaded image preview + measured dimensions (works for BOTH local drop & remote URLs)
  const [localImageUrl, setLocalImageUrl] = useState<string | null>(null);
  const [localImageName, setLocalImageName] = useState<string | null>(null);
  const [imageMetrics, setImageMetrics] = useState<ImageMetrics | null>(null);
  const [isDraggingImage, setIsDraggingImage] = useState(false);

  // Live Edge URL Validator State
  const [inspectUrl, setInspectUrl] = useState("");
  const [inspectLoading, setInspectLoading] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [inspectResult, setInspectResult] = useState<RemoteInspectPayload | null>(null);

  // Saved sessions & Modals
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  const [showSessions, setShowSessions] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  // Toast / Copy state with proper timeout cleanup
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "warn" | "info"; text: string } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const imageFileInputRef = useRef<HTMLInputElement | null>(null);
  const inspectAbortRef = useRef<AbortController | null>(null);

  const showToast = useCallback((type: "success" | "warn" | "info", text: string) => {
    setToast({ type, text });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  // Mount: register history & safely rehydrate localStorage
  useEffect(() => {
    addToGlobalHistory({
      slug: "twitter-card-generator",
      title: "Twitter Card Generator & X Social Preview",
      type: "tool",
    });

    try {
      const saved = localStorage.getItem(STATE_KEY);
      if (saved) {
        const hydrated = hydrateSafeState(JSON.parse(saved));
        if (hydrated) setFields(hydrated);
      }
    } catch {
      // ignore corrupt state
    }

    try {
      const savedHist = localStorage.getItem(HISTORY_KEY);
      if (savedHist) {
        const parsed = JSON.parse(savedHist);
        if (Array.isArray(parsed)) {
          const valid: SavedSession[] = [];
          for (const item of parsed) {
            const hydrated = hydrateSafeState(item?.state);
            if (hydrated && typeof item?.name === "string") {
              valid.push({
                id: String(item.id || Math.random()),
                name: item.name,
                timestamp: String(item.timestamp || ""),
                state: hydrated,
              });
            }
          }
          setSessions(valid);
        }
      }
    } catch {
      // ignore corrupt history
    }

    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (inspectAbortRef.current) inspectAbortRef.current.abort();
    };
  }, []);

  // Revoke previous local object URL cleanly
  useEffect(() => {
    return () => {
      if (localImageUrl) URL.revokeObjectURL(localImageUrl);
    };
  }, [localImageUrl]);

  const persistFields = useCallback((next: TwitterCardState) => {
    setFields(next);
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(next));
    } catch {
      // ignore private mode / quota errors
    }
  }, []);

  const updateField = <K extends keyof TwitterCardState>(key: K, value: TwitterCardState[K]) => {
    const next = { ...fields, [key]: value };
    if (key === "image") {
      // Clear local preview override when user types a remote URL
      if (localImageUrl) {
        URL.revokeObjectURL(localImageUrl);
        setLocalImageUrl(null);
        setLocalImageName(null);
      }
      setImageMetrics(null);
    }
    persistFields(next);
  };

  // Drag-and-Drop / Local Image Dimension & Size Analyzer
  const handleAnalyzeLocalImage = (file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast("warn", "Please drop an image file (PNG, JPEG, WebP, GIF, or SVG to test compatibility).");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    if (localImageUrl) URL.revokeObjectURL(localImageUrl);
    setLocalImageUrl(objectUrl);
    setLocalImageName(file.name);

    const probe = new Image();
    probe.onload = () => {
      const w = probe.naturalWidth;
      const h = probe.naturalHeight;
      setImageMetrics({
        width: w,
        height: h,
        aspectRatio: h > 0 ? w / h : 0,
        fileSizeBytes: file.size,
        mimeType: file.type,
        source: "upload",
      });
      persistFields({
        ...fields,
        imageWidth: String(w),
        imageHeight: String(h),
      });
      showToast(
        file.type.includes("svg") ? "warn" : "success",
        file.type.includes("svg")
          ? `Analyzed ${file.name} (${w}×${h}) — Note: X does NOT support SVG card images.`
          : `Analyzed ${file.name}: ${w}×${h}px (${(file.size / 1024).toFixed(0)} KB).`
      );
    };
    probe.onerror = () => {
      showToast("warn", "Could not decode image dimensions for this file.");
    };
    probe.src = objectUrl;
  };

  // Live Edge URL Card Inspector
  const handleInspectLiveUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inspectUrl.trim();
    if (!trimmed) return;

    if (inspectAbortRef.current) inspectAbortRef.current.abort();
    const controller = new AbortController();
    inspectAbortRef.current = controller;
    setInspectLoading(true);
    setInspectError(null);

    try {
      const res = await fetch("/api/tools/twitter-card-inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setInspectResult(null);
        setInspectError(data?.error || `Inspection failed (HTTP ${res.status}).`);
      } else {
        setInspectResult(data as RemoteInspectPayload);
        setInspectError(null);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      setInspectResult(null);
      setInspectError("Could not reach the Live Card Inspector API. Please verify the URL and try again.");
    } finally {
      if (inspectAbortRef.current === controller) setInspectLoading(false);
    }
  };

  const handleLoadInspectedIntoEditor = () => {
    if (!inspectResult) return;
    if (localImageUrl) {
      URL.revokeObjectURL(localImageUrl);
      setLocalImageUrl(null);
      setLocalImageName(null);
    }
    setImageMetrics(null);
    persistFields(inspectResult.parsed.suggestedState);
    showToast("success", `Loaded live tags from ${inspectResult.finalUrl} into the Editor.`);
  };

  // Preset loading (fixes literal &quot; bug!)
  const handlePresetSelect = (presetId: string) => {
    const found = TWITTER_CARD_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    if (localImageUrl) {
      URL.revokeObjectURL(localImageUrl);
      setLocalImageUrl(null);
      setLocalImageName(null);
    }
    setImageMetrics(null);
    const merged: TwitterCardState = { ...EMPTY_TWITTER_CARD_STATE, ...found.state };
    persistFields(merged);
    showToast("success", `Loaded "${found.label}" preset.`);
  };

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3500);
      return;
    }
    if (localImageUrl) {
      URL.revokeObjectURL(localImageUrl);
      setLocalImageUrl(null);
      setLocalImageName(null);
    }
    setImageMetrics(null);
    persistFields({ ...EMPTY_TWITTER_CARD_STATE });
    setConfirmClear(false);
    showToast("info", "Cleared all fields.");
  };

  // Session History (safe localStorage, zero alert())
  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    const name = saveName.trim();
    if (!name) {
      showToast("warn", "Enter a session name before saving.");
      return;
    }
    const item: SavedSession = {
      id: `sess-${Date.now()}`,
      name: name.slice(0, 50),
      timestamp: new Date().toLocaleString(),
      state: fields,
    };
    const updated = [item, ...sessions].slice(0, 30);
    setSessions(updated);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {
      showToast("warn", "Browser storage full — kept for current session only.");
    }
    setSaveName("");
    setShowSaveModal(false);
    showToast("success", `Saved session "${item.name}".`);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = sessions.filter((s) => s.id !== id);
    setSessions(updated);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    showToast("info", "Session deleted.");
  };

  // JSON Export / Import (sanitized filename, zero alert())
  const handleExportJson = () => {
    const content = JSON.stringify(fields, null, 2);
    const blob = new Blob([content], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `x-card-config-${sanitizeFilenameSegment(fields.site || fields.ogSiteName || "export")}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("success", "Exported JSON configuration.");
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file
      .text()
      .then((txt) => {
        const hydrated = hydrateSafeState(JSON.parse(txt));
        if (!hydrated) {
          showToast("warn", "Invalid JSON config file (missing valid cardType).");
          return;
        }
        persistFields(hydrated);
        showToast("success", `Imported "${file.name}" successfully.`);
      })
      .catch(() => {
        showToast("warn", "Could not parse JSON configuration file.");
      });
    e.target.value = "";
  };

  // Compiled Code & Quality Audit
  const compiledCode = useMemo(() => compileTwitterCardExport(fields, exportFormat), [fields, exportFormat]);
  const qualityReport = useMemo(() => analyzeTwitterCard(fields, imageMetrics), [fields, imageMetrics]);

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(compiledCode);
      setCopied(true);
      showToast("success", `Copied ${exportFormat.toUpperCase()} snippet to clipboard.`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("warn", "Clipboard access blocked — select code manually.");
    }
  };

  const handleCopySingleTag = async (line: string) => {
    try {
      await navigator.clipboard.writeText(line);
      showToast("success", "Copied single meta tag.");
    } catch {
      // ignore
    }
  };

  const handleDownloadCode = () => {
    const { ext, mime } = getExportFormatMeta(exportFormat);
    const blob = new Blob([compiledCode], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `twitter-card-meta.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("success", `Downloaded twitter-card-meta.${ext}`);
  };

  const previewImageSrc = localImageUrl || fields.image.trim();

  const cardTypeOptions: Array<{
    id: TwitterCardType;
    label: string;
    icon: React.ComponentType<{ size?: number }>;
    desc: string;
  }> = [
    { id: "summary_large_image", label: "Large Image", icon: Monitor, desc: "1.91:1 full banner (1200×628)" },
    { id: "summary", label: "Summary", icon: ImageIcon, desc: "1:1 square thumb on left" },
    { id: "app", label: "App Card", icon: AppWindow, desc: "iOS & Google Play install" },
    { id: "player", label: "Player Card", icon: Play, desc: "HTTPS audio/video embed" },
  ];

  const errorCount = qualityReport.checklist.filter((c) => c.type === "error").length;
  const warnCount = qualityReport.checklist.filter((c) => c.type === "warn").length;

  return (
    <div className="space-y-5 text-slate-800 dark:text-slate-200">
      {/* LIVE URL CARD INSPECTOR & VALIDATOR BAR (Cloudflare Edge) */}
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Search size={16} className="text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Live X / Twitter Card Validator (Fetch Any URL)
            </h3>
          </div>
          <span className="text-[11px] text-slate-500">
            Simulates <code>Twitterbot</code> tag extraction &amp; Open Graph fallbacks in real time
          </span>
        </div>

        <form onSubmit={handleInspectLiveUrl} className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1 relative">
            <Globe size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={inspectUrl}
              onChange={(e) => {
                setInspectUrl(e.target.value);
                if (inspectError) setInspectError(null);
              }}
              placeholder="Inspect existing page tags (e.g. https://github.com or https://nextjs.org)"
              aria-label="Live URL to inspect Twitter Card tags"
              className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 outline-none focus:border-emerald-600"
            />
          </div>
          <button
            type="submit"
            disabled={inspectLoading || !inspectUrl.trim()}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
          >
            {inspectLoading ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
            {inspectLoading ? "Crawling…" : "Inspect Live URL"}
          </button>
        </form>

        {inspectError && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertTriangle size={14} className="shrink-0" />
            <span>{inspectError}</span>
          </div>
        )}

        {inspectResult && (
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-emerald-200 dark:border-emerald-900/60 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold">
                  HTTP {inspectResult.httpStatus} · Score {inspectResult.audit.score}/100
                </span>
                <span className="font-mono text-[11px] text-slate-500 truncate max-w-[280px]">
                  {inspectResult.finalUrl}
                </span>
                <span className="text-[11px] text-slate-400">
                  ({inspectResult.responseTimeMs}ms · {Object.keys(inspectResult.parsed.rawTwitterTags).length} twitter:* ·{" "}
                  {Object.keys(inspectResult.parsed.rawOgTags).length} og:*)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadInspectedIntoEditor}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  Load Into Editor <ArrowRight size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => setInspectResult(null)}
                  aria-label="Close inspection summary"
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-400 block">Card Type</span>
                <strong className="font-mono text-slate-800 dark:text-slate-100">
                  {inspectResult.parsed.resolved.cardType || "Missing (no OG fallback!)"}
                </strong>
              </div>
              <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-400 block">
                  Title Source: <code>{inspectResult.parsed.resolved.title.source}</code>
                </span>
                <strong className="truncate block text-slate-800 dark:text-slate-100">
                  {inspectResult.parsed.resolved.title.value || "Missing"}
                </strong>
              </div>
              <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-400 block">
                  Image Source: <code>{inspectResult.parsed.resolved.image.source}</code>
                </span>
                <strong className="truncate block text-slate-800 dark:text-slate-100">
                  {inspectResult.parsed.resolved.image.value || "Missing"}
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* PRESETS & UTILITIES BAR */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mr-1">
              <Zap size={13} className="text-emerald-600" /> Presets:
            </span>
            {TWITTER_CARD_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePresetSelect(p.id)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600/12 hover:text-emerald-700 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleExportJson}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-emerald-500 flex items-center gap-1 cursor-pointer"
            >
              <FileJson size={13} /> Export JSON
            </button>
            <label className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-emerald-500 flex items-center gap-1 cursor-pointer">
              <Upload size={13} /> Import
              <input type="file" accept=".json" className="hidden" onChange={handleImportJson} />
            </label>
            <button
              type="button"
              onClick={() => setShowSessions((s) => !s)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                showSessions
                  ? "bg-emerald-600/10 border-emerald-500 text-emerald-700 dark:text-emerald-400"
                  : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <History size={13} /> Saved ({sessions.length})
            </button>
            <button
              type="button"
              onClick={() => setShowSaveModal(true)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-emerald-500 flex items-center gap-1 cursor-pointer"
            >
              <Save size={13} /> Save
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                confirmClear
                  ? "bg-red-600 border-red-600 text-white"
                  : "border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20"
              }`}
            >
              <Trash2 size={13} /> {confirmClear ? "Confirm Clear?" : "Clear"}
            </button>
          </div>
        </div>
      </div>

      {/* SAVED SESSIONS DRAWER */}
      {showSessions && (
        <div className="bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <History size={14} className="text-emerald-600" /> Saved Local Sessions
            </span>
            <button type="button" onClick={() => setShowSessions(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
              <X size={15} />
            </button>
          </div>
          {sessions.length === 0 ? (
            <p className="text-xs text-slate-400">No saved sessions yet. Click Save to bookmark card templates locally.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {sessions.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    persistFields(item.state);
                    showToast("success", `Restored session "${item.name}".`);
                  }}
                  className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 cursor-pointer flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold truncate">{item.name}</div>
                    <div className="text-[10px] text-slate-400">{item.timestamp}</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1 mt-1">{item.state.title || "Untitled"}</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-emerald-600">{item.state.cardType}</span>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSession(item.id, e)}
                      aria-label={`Delete ${item.name}`}
                      className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* INLINE TOAST (Properly escaped plain strings — ZERO raw &quot;!) */}
      {toast && (
        <div
          className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
            toast.type === "warn"
              ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300"
              : toast.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300"
                : "bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900 text-sky-800 dark:text-sky-300"
          }`}
        >
          <span className="flex items-center gap-2">
            {toast.type === "warn" ? (
              <AlertTriangle size={14} />
            ) : toast.type === "success" ? (
              <CheckCircle2 size={14} />
            ) : (
              <Info size={14} />
            )}
            {toast.text}
          </span>
          <button type="button" onClick={() => setToast(null)} className="opacity-70 hover:opacity-100 cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      {/* SPLIT-SCREEN LIVE STUDIO: EDITOR LEFT (6) + LIVE PREVIEW, CODE & VALIDATOR RIGHT (6) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: FULL SPEC CARD EDITOR */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
          {/* Card Type Selector */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2.5">
              1. Card Format (twitter:card)
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {cardTypeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = fields.cardType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateField("cardType", opt.id)}
                    className={`p-3 rounded-xl border-2 text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                      active
                        ? "border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/25"
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div
                      className={`p-1.5 rounded-lg shrink-0 ${
                        active ? "bg-emerald-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                      }`}
                    >
                      <Icon size={15} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold">{opt.label}</div>
                      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">{opt.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Card Metadata */}
          <div className="space-y-3.5 border-t border-slate-100 dark:border-slate-800 pt-4">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">2. Core Metadata</h4>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">twitter:title</label>
                <span className={`text-[11px] font-mono font-bold ${getCharCountColor(fields.title.length, 60, 70)}`}>
                  {fields.title.length} / 70
                </span>
              </div>
              <input
                type="text"
                value={fields.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Compelling headline under 70 characters..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">twitter:description</label>
                <span
                  className={`text-[11px] font-mono font-bold ${getCharCountColor(fields.description.length, 160, 200)}`}
                >
                  {fields.description.length} / 200
                </span>
              </div>
              <textarea
                rows={3}
                value={fields.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Concise page summary under 200 characters..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                Canonical Page URL (og:url &amp; domain badge)
              </label>
              <input
                type="url"
                value={fields.url}
                onChange={(e) => updateField("url", e.target.value)}
                placeholder="https://example.com/your-page"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1 mb-1">
                  <AtSign size={12} /> twitter:site (Publisher)
                </label>
                <input
                  type="text"
                  value={fields.site}
                  onChange={(e) => updateField("site", e.target.value)}
                  placeholder="@yourbrand"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1 mb-1">
                  <AtSign size={12} /> twitter:creator (Author)
                </label>
                <input
                  type="text"
                  value={fields.creator}
                  onChange={(e) => updateField("creator", e.target.value)}
                  placeholder="@authorhandle"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          </div>

          {/* Image URL + Real Drag-and-Drop Image Dimension Analyzer */}
          {fields.cardType !== "app" && (
            <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  3. Image &amp; Dimension Analyzer
                </h4>
                {imageMetrics && (
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                    {imageMetrics.width}&times;{imageMetrics.height}px · {imageMetrics.aspectRatio.toFixed(2)}:1
                    {imageMetrics.fileSizeBytes !== undefined ? ` · ${(imageMetrics.fileSizeBytes / 1024).toFixed(0)} KB` : ""}
                  </span>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                  twitter:image (Absolute HTTPS URL — PNG/JPG/WebP/GIF)
                </label>
                <input
                  type="url"
                  value={fields.image}
                  onChange={(e) => updateField("image", e.target.value)}
                  placeholder="https://example.com/images/social-card.png"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-600"
                />
              </div>

              {/* Local Image Dropzone for Real Dimension / Aspect / File-Size Validation */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingImage(true);
                }}
                onDragLeave={() => setIsDraggingImage(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingImage(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleAnalyzeLocalImage(f);
                }}
                className={`p-3 rounded-xl border-2 border-dashed text-center transition-colors ${
                  isDraggingImage
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50"
                }`}
              >
                <input
                  ref={imageFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleAnalyzeLocalImage(f);
                    e.target.value = "";
                  }}
                />
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
                  <ImagePlus size={15} className="text-emerald-600" />
                  {localImageName ? (
                    <>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        Testing local file: {localImageName}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (localImageUrl) URL.revokeObjectURL(localImageUrl);
                          setLocalImageUrl(null);
                          setLocalImageName(null);
                          setImageMetrics(null);
                        }}
                        className="text-red-500 hover:underline font-bold cursor-pointer"
                      >
                        Clear
                      </button>
                    </>
                  ) : (
                    <>
                      <span>Drop a local image here to validate pixels, ratio &amp; &lt;5MB size, or</span>
                      <button
                        type="button"
                        onClick={() => imageFileInputRef.current?.click()}
                        className="font-bold text-emerald-600 hover:underline cursor-pointer"
                      >
                        Browse Image
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300">twitter:image:alt</label>
                  <span
                    className={`text-[11px] font-mono font-bold ${getCharCountColor(fields.imageAlt.length, 350, 420)}`}
                  >
                    {fields.imageAlt.length} / 420
                  </span>
                </div>
                <input
                  type="text"
                  value={fields.imageAlt}
                  onChange={(e) => updateField("imageAlt", e.target.value)}
                  placeholder="Describe the image for visually impaired readers..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          )}

          {/* APP CARD FULL SPEC FIELDS (iOS + iPad + Google Play + Deep Links + Country) */}
          {fields.cardType === "app" && (
            <div className="space-y-3.5 border-t border-slate-100 dark:border-slate-800 pt-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
                  <AppWindow size={14} /> 3. App Store &amp; Google Play Configuration
                </h4>
                <div className="flex items-center gap-1.5">
                  <label className="text-[11px] font-bold text-slate-500">Country:</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={fields.appCountry}
                    onChange={(e) => updateField("appCountry", e.target.value.toUpperCase())}
                    placeholder="US"
                    className="w-12 px-2 py-1 text-xs font-mono text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
              </div>

              {/* iPhone */}
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-2.5">
                <div className="text-[11px] font-extrabold text-slate-500 uppercase">iPhone App</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={fields.appNameIphone}
                    onChange={(e) => updateField("appNameIphone", e.target.value)}
                    placeholder="App Name (iPhone)"
                    className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={fields.appIdIphone}
                    onChange={(e) => updateField("appIdIphone", e.target.value)}
                    placeholder="Numeric App Store ID (e.g. 1589234011)"
                    className="px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <input
                  type="text"
                  value={fields.appUrlIphone}
                  onChange={(e) => updateField("appUrlIphone", e.target.value)}
                  placeholder="Optional custom deep link (e.g. myapp://open/home)"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>

              {/* Google Play */}
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-2.5">
                <div className="text-[11px] font-extrabold text-slate-500 uppercase">Google Play (Android)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={fields.appNameGooglePlay}
                    onChange={(e) => updateField("appNameGooglePlay", e.target.value)}
                    placeholder="App Name (Android)"
                    className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={fields.appIdGooglePlay}
                    onChange={(e) => updateField("appIdGooglePlay", e.target.value)}
                    placeholder="Package ID (e.g. com.example.app)"
                    className="px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <input
                  type="text"
                  value={fields.appUrlGooglePlay}
                  onChange={(e) => updateField("appUrlGooglePlay", e.target.value)}
                  placeholder="Optional Android deep link (e.g. myapp://open/home)"
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>

              {/* iPad */}
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-2.5">
                <div className="text-[11px] font-extrabold text-slate-500 uppercase">iPad App (Optional)</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={fields.appNameIpad}
                    onChange={(e) => updateField("appNameIpad", e.target.value)}
                    placeholder="iPad Name"
                    className="px-2.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={fields.appIdIpad}
                    onChange={(e) => updateField("appIdIpad", e.target.value)}
                    placeholder="iPad App ID"
                    className="px-2.5 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={fields.appUrlIpad}
                    onChange={(e) => updateField("appUrlIpad", e.target.value)}
                    placeholder="Deep Link URL"
                    className="px-2.5 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* PLAYER CARD FULL SPEC FIELDS */}
          {fields.cardType === "player" && (
            <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-4">
              <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
                <Play size={14} /> 4. HTTPS Media Player Configuration
              </h4>
              <input
                type="url"
                value={fields.playerUrl}
                onChange={(e) => updateField("playerUrl", e.target.value)}
                placeholder="twitter:player HTTPS iframe URL (e.g. https://example.com/embed/42)"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-600"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={100}
                  value={fields.playerWidth}
                  onChange={(e) => updateField("playerWidth", e.target.value)}
                  placeholder="Width px (e.g. 640)"
                  className="px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                />
                <input
                  type="number"
                  min={100}
                  value={fields.playerHeight}
                  onChange={(e) => updateField("playerHeight", e.target.value)}
                  placeholder="Height px (e.g. 360)"
                  className="px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="url"
                  value={fields.playerStream}
                  onChange={(e) => updateField("playerStream", e.target.value)}
                  placeholder="Optional twitter:player:stream (MP4/WebM)"
                  className="sm:col-span-2 px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={fields.playerStreamContentType}
                  onChange={(e) => updateField("playerStreamContentType", e.target.value)}
                  placeholder="video/mp4"
                  className="px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                />
              </div>
            </div>
          )}

          {/* OPEN GRAPH SYNC CONFIGURATION */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
                    Sync Open Graph Tags (og:*)
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Generates paired <code>property=&quot;og:*&quot;</code> tags for LinkedIn, Facebook, Slack &amp; Discord
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={fields.syncOg}
                  onChange={(e) => updateField("syncOg", e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
                />
              </label>

              {fields.syncOg && (
                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-0.5">og:type</label>
                    <select
                      value={fields.ogType}
                      onChange={(e) => updateField("ogType", e.target.value as OgType)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      <option value="website">website</option>
                      <option value="article">article</option>
                      <option value="product">product</option>
                      <option value="video.other">video.other</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-0.5">og:site_name</label>
                    <input
                      type="text"
                      value={fields.ogSiteName}
                      onChange={(e) => updateField("ogSiteName", e.target.value)}
                      placeholder="Brand Name"
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (STICKY): LIVE X CARD PREVIEW + 5-FORMAT CODE & VALIDATOR */}
        <div className="lg:col-span-6 lg:sticky lg:top-6 space-y-5">
          {/* Always-Visible Real-Time Social Preview */}
          <SocialCardPreview
            fields={fields}
            previewImageSrc={previewImageSrc}
            onRemoteImageMeasured={(m) => {
              if (!localImageUrl) setImageMetrics(m);
            }}
            onBannerPngDownloaded={() => showToast("success", "Downloaded custom PNG social card banner!")}
          />

          {/* Compact Score + Sub-Tabs Card (Code / 100-Pt Analyzer / OG Fallback Map) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex bg-slate-200/70 dark:bg-slate-900 p-0.5 rounded-lg gap-0.5">
                <button
                  type="button"
                  onClick={() => setRightSubTab("code")}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    rightSubTab === "code" ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-xs" : "text-slate-500"
                  }`}
                >
                  <Code size={13} /> Code Export
                </button>
                <button
                  type="button"
                  onClick={() => setRightSubTab("analyzer")}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    rightSubTab === "analyzer"
                      ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-xs"
                      : "text-slate-500"
                  }`}
                >
                  <BarChart3 size={13} /> Audit ({qualityReport.score}/100)
                </button>
                <button
                  type="button"
                  onClick={() => setRightSubTab("fallbacks")}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    rightSubTab === "fallbacks"
                      ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-xs"
                      : "text-slate-500"
                  }`}
                >
                  <Layers size={13} /> OG Fallbacks
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                {errorCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-600 dark:text-red-400">
                    {errorCount} Error{errorCount > 1 ? "s" : ""}
                  </span>
                )}
                {warnCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400">
                    {warnCount} Warn
                  </span>
                )}
                {errorCount === 0 && warnCount === 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                    100% Ready
                  </span>
                )}
              </div>
            </div>

            {/* SUB-TAB 1: 5-FRAMEWORK CODE EXPORTER */}
            {rightSubTab === "code" && (
              <div className="p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        ["html", "HTML <head>"],
                        ["nextjs", "Next.js TS"],
                        ["nuxt", "Nuxt / Vue"],
                        ["helmet", "React Helmet"],
                        ["json", "JSON"],
                      ] as const
                    ).map(([fmt, lbl]) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setExportFormat(fmt)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                          exportFormat === fmt
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopyAll}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied!" : "Copy"}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadCode}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1 hover:border-emerald-500 cursor-pointer"
                    >
                      <Download size={12} /> .{getExportFormatMeta(exportFormat).ext}
                    </button>
                  </div>
                </div>

                <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                  <div className="p-3.5 overflow-x-auto max-h-[340px] font-mono text-[11px] leading-relaxed text-left">
                    {compiledCode.split("\n").map((line, idx) => {
                      const isMetaLine = exportFormat === "html" && line.startsWith("<meta");
                      const isComment = line.startsWith("<!--") || line.startsWith("//");
                      return (
                        <div key={idx} className="flex items-start group hover:bg-slate-900/80 px-1.5 rounded">
                          <span className="w-6 text-right mr-3 text-slate-600 select-none shrink-0 text-[10px]">
                            {idx + 1}
                          </span>
                          <span
                            className={`flex-1 whitespace-pre ${
                              isComment ? "text-slate-500" : "text-emerald-300"
                            }`}
                          >
                            {line || " "}
                          </span>
                          {isMetaLine && (
                            <button
                              type="button"
                              onClick={() => handleCopySingleTag(line)}
                              title="Copy this single tag"
                              className="opacity-0 group-hover:opacity-100 ml-2 p-0.5 text-slate-400 hover:text-white cursor-pointer shrink-0"
                            >
                              <Copy size={11} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB 2: ACCURATE 100-POINT X CARD VALIDATOR */}
            {rightSubTab === "analyzer" && (
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="relative w-18 h-18 shrink-0 flex items-center justify-center">
                    <svg className="w-18 h-18 -rotate-90" viewBox="0 0 72 72">
                      <circle cx="36" cy="36" r="30" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="6" fill="none" />
                      <circle
                        cx="36"
                        cy="36"
                        r="30"
                        className={
                          qualityReport.score >= 85
                            ? "stroke-emerald-500"
                            : qualityReport.score >= 60
                              ? "stroke-amber-500"
                              : "stroke-red-500"
                        }
                        strokeWidth="6"
                        fill="none"
                        strokeDasharray={188.5}
                        strokeDashoffset={188.5 - (188.5 * qualityReport.score) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-sm font-extrabold font-mono">{qualityReport.score}</span>
                  </div>
                  <div>
                    <div className="text-sm font-bold">
                      {qualityReport.score >= 95
                        ? "Production-Ready X Card"
                        : qualityReport.score >= 75
                          ? "Good Setup — Minor Optimizations Available"
                          : "Action Needed Before Publishing"}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Validates official Twitterbot rules: HTTPS enforcement, no SVG, 70/200/420 char limits, handle syntax, and card-specific specs.
                    </p>
                  </div>
                </div>

                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {qualityReport.checklist.map((item) => (
                    <div
                      key={item.id}
                      className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
                        item.type === "success"
                          ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-200"
                          : item.type === "warn"
                            ? "bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200"
                            : item.type === "error"
                              ? "bg-red-50/70 dark:bg-red-950/20 border-red-200 dark:border-red-900/50 text-red-900 dark:text-red-200"
                              : "bg-sky-50/60 dark:bg-sky-950/20 border-sky-200 dark:border-sky-900/50 text-sky-900 dark:text-sky-200"
                      }`}
                    >
                      {item.type === "success" ? (
                        <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-500" />
                      ) : item.type === "warn" ? (
                        <AlertTriangle size={14} className="shrink-0 mt-0.5 text-amber-500" />
                      ) : item.type === "error" ? (
                        <X size={14} className="shrink-0 mt-0.5 text-red-500" />
                      ) : (
                        <Info size={14} className="shrink-0 mt-0.5 text-sky-500" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold">{item.msg}</span>
                          {item.badge && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 shrink-0">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        {item.tip && <p className="text-[11px] opacity-80 mt-0.5">{item.tip}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUB-TAB 3: OPEN GRAPH FALLBACK RESOLUTION MAP */}
            {rightSubTab === "fallbacks" && (
              <div className="p-4 space-y-3">
                <p className="text-xs text-slate-500">
                  When a <code>twitter:*</code> tag is absent, X&apos;s crawler falls back to its paired Open Graph tag—except{" "}
                  <code>twitter:card</code>, which has <strong>no OG fallback</strong>.
                </p>
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-[11px] uppercase text-slate-500">
                      <tr>
                        <th className="px-3 py-2 border-b border-slate-200 dark:border-slate-800">Field</th>
                        <th className="px-3 py-2 border-b border-slate-200 dark:border-slate-800">X Primary</th>
                        <th className="px-3 py-2 border-b border-slate-200 dark:border-slate-800">OG Fallback</th>
                        <th className="px-3 py-2 border-b border-slate-200 dark:border-slate-800">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {qualityReport.ogFallbackMap.map((row) => (
                        <tr key={row.field}>
                          <td className="px-3 py-2 font-bold">{row.field}</td>
                          <td className="px-3 py-2 font-mono text-[11px]">{row.twitterTag}</td>
                          <td className="px-3 py-2 font-mono text-[11px] text-slate-500">{row.ogFallbackTag}</td>
                          <td className="px-3 py-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                row.status === "og-synced"
                                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                  : row.status === "explicit"
                                    ? "bg-sky-500/15 text-sky-700 dark:text-sky-400"
                                    : "bg-red-500/15 text-red-600 dark:text-red-400"
                              }`}
                            >
                              {row.status === "og-synced" ? "X + OG Synced" : row.status === "explicit" ? "X Explicit" : "Missing"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SAVE SESSION MODAL */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-slate-950/65 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleSaveSession}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-sm w-full p-5 rounded-2xl shadow-2xl space-y-4"
          >
            <h3 className="font-bold text-sm">Save Twitter Card Session</h3>
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="e.g. Launch Announcement Card v2"
              autoFocus
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-600"
            />
            <div className="flex justify-end gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              >
                Save Session
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
