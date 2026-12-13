"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Copy,
  Download,
  Trash2,
  Plus,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Info,
  Settings,
  Globe,
  Sparkles,
  Layers,
  Check,
  Code,
  Search,
  Archive,
  Upload,
  X,
  Loader2,
  ArrowRight,
  Languages,
  Wand2,
  FileArchive,
} from "lucide-react";
import JSZip from "jszip";
import { addToHistory as addToGlobalHistory } from "../../../../lib/hooks/useToolHistory";
import {
  ChangeFreq,
  EntryType,
  HreflangAlternate,
  ImageMeta,
  IndexEntry,
  MAX_URLS_PER_SITEMAP,
  PriorityVal,
  SITEMAP_PRESETS,
  SitemapExportTab,
  SitemapInspectPayload,
  SitemapMode,
  SitemapUrlEntry,
  XmlFormatMode,
  buildAbsoluteSitemapUrl,
  buildPartitionedSitemapBundle,
  deduplicateUrls,
  generateNextJsSitemapTs,
  generateRobotsIntegrationSnippet,
  generateSitemapCsv,
  generateSitemapIndexXml,
  generateUrlsetXml,
  nextSitemapId,
  normalizeTrailingSlashes,
  parseBulkInput,
  stripMatchingHost,
  stripQueryParamsFromUrls,
  todayIsoDate,
  validateSitemap,
} from "../../../../lib/utils/sitemapEngine";

const STORAGE_KEY = "sitemap_generator_state_v2";

function createDefaultUrls(): SitemapUrlEntry[] {
  const today = todayIsoDate();
  return [
    { id: "u-1", loc: "/", lastmod: today, changefreq: "daily", priority: "1.0", type: "standard" },
    { id: "u-2", loc: "/pricing", lastmod: today, changefreq: "weekly", priority: "0.9", type: "standard" },
    { id: "u-3", loc: "/blog", lastmod: today, changefreq: "daily", priority: "0.8", type: "standard" },
    { id: "u-4", loc: "/about", lastmod: today, changefreq: "monthly", priority: "0.6", type: "standard" },
  ];
}

function createDefaultIndexUrls(): IndexEntry[] {
  const today = todayIsoDate();
  return [
    { id: "idx-1", loc: "/sitemap-pages.xml", lastmod: today },
    { id: "idx-2", loc: "/sitemap-blog.xml", lastmod: today },
    { id: "idx-3", loc: "/sitemap-products.xml", lastmod: today },
  ];
}

async function gzipStringToBlob(text: string): Promise<Blob | null> {
  if (typeof CompressionStream === "undefined") return null;
  const stream = new Blob([text], { type: "application/xml" })
    .stream()
    .pipeThrough(new CompressionStream("gzip"));
  const compressed = await new Response(stream).arrayBuffer();
  return new Blob([compressed], { type: "application/gzip" });
}

export function SitemapXmlGeneratorTool() {
  const [hostUrl, setHostUrl] = useState<string>("https://example.com");
  const [mode, setMode] = useState<SitemapMode>("standard");
  const [urls, setUrls] = useState<SitemapUrlEntry[]>(() => createDefaultUrls());
  const [indexUrls, setIndexUrls] = useState<IndexEntry[]>(() => createDefaultIndexUrls());
  const [format, setFormat] = useState<XmlFormatMode>("beautify");
  const [exportTab, setExportTab] = useState<SitemapExportTab>("xml");

  // Search & Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Live Edge Sitemap / robots.txt Inspector
  const [inspectUrl, setInspectUrl] = useState("");
  const [inspectLoading, setInspectLoading] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [inspectResult, setInspectResult] = useState<SitemapInspectPayload | null>(null);
  const inspectAbortRef = useRef<AbortController | null>(null);

  // Bulk Import State
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [bulkDedupe, setBulkDedupe] = useState(true);
  const [bulkStripQueries, setBulkStripQueries] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Index Entry Form (supports Add AND Edit!)
  const [editingIndexId, setEditingIndexId] = useState<string | null>(null);
  const [idxLoc, setIdxLoc] = useState("");
  const [idxLastmod, setIdxLastmod] = useState(() => todayIsoDate());

  // Add / Edit URL Entry Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [formLoc, setFormLoc] = useState("");
  const [formLastmod, setFormLastmod] = useState(() => todayIsoDate());
  const [formChangefreq, setFormChangefreq] = useState<ChangeFreq>("weekly");
  const [formPriority, setFormPriority] = useState<PriorityVal>("0.7");
  const [formType, setFormType] = useState<EntryType>("standard");

  // Modal Extension States (Always cleanly reset on open/edit!)
  const [formImages, setFormImages] = useState<ImageMeta[]>([]);
  const [imgLoc, setImgLoc] = useState("");
  const [imgTitle, setImgTitle] = useState("");
  const [imgCaption, setImgCaption] = useState("");

  const [videoThumb, setVideoThumb] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDesc, setVideoDesc] = useState("");
  const [videoContentUrl, setVideoContentUrl] = useState("");
  const [videoPlayerUrl, setVideoPlayerUrl] = useState("");
  const [videoDuration, setVideoDuration] = useState("");
  const [videoPubDate, setVideoPubDate] = useState("");

  const [newsName, setNewsName] = useState("");
  const [newsLang, setNewsLang] = useState("en");
  const [newsDate, setNewsDate] = useState(() => todayIsoDate());
  const [newsTitle, setNewsTitle] = useState("");

  const [formAlternates, setFormAlternates] = useState<HreflangAlternate[]>([]);
  const [altLang, setAltLang] = useState("");
  const [altHref, setAltHref] = useState("");

  // Confirmations & Toasts (no window.confirm(), no bouncing box!)
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "warn" | "info"; text: string } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((type: "success" | "warn" | "info", text: string) => {
    setToast({ type, text });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  // Mount: register global history & safely hydrate from localStorage
  useEffect(() => {
    addToGlobalHistory({
      slug: "sitemap-xml-generator",
      title: "Sitemap.xml Generator & Index Builder",
      type: "tool",
    });

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed?.hostUrl === "string" && parsed.hostUrl.trim()) setHostUrl(parsed.hostUrl);
        if (parsed?.mode === "standard" || parsed?.mode === "index") setMode(parsed.mode);
        if (parsed?.format === "beautify" || parsed?.format === "minify") setFormat(parsed.format);
        if (Array.isArray(parsed?.urls)) setUrls(parsed.urls);
        if (Array.isArray(parsed?.indexUrls)) setIndexUrls(parsed.indexUrls);
      }
    } catch {
      // ignore corrupt storage
    }

    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (inspectAbortRef.current) inspectAbortRef.current.abort();
    };
  }, []);

  // Quota-safe localStorage autosave (skips giant >5000 URL sets so 50k ZIP imports NEVER crash!)
  useEffect(() => {
    if (urls.length > 5000 || indexUrls.length > 5000) return;
    try {
      const payload = JSON.stringify({ hostUrl, mode, format, urls, indexUrls });
      if (payload.length < 1_500_000) {
        localStorage.setItem(STORAGE_KEY, payload);
      }
    } catch {
      // gracefully ignore QuotaExceededError / private browsing
    }
  }, [hostUrl, mode, format, urls, indexUrls]);

  // Unified XML + Multi-Format Output
  const generatedXml = useMemo(() => {
    return mode === "index"
      ? generateSitemapIndexXml(indexUrls, hostUrl, format)
      : generateUrlsetXml(urls, hostUrl, format);
  }, [mode, indexUrls, urls, hostUrl, format]);

  const displayedOutput = useMemo(() => {
    if (exportTab === "xml") return generatedXml;
    if (exportTab === "nextjs") return generateNextJsSitemapTs(urls, hostUrl);
    if (exportTab === "robots") return generateRobotsIntegrationSnippet(hostUrl, mode);
    return generateSitemapCsv(urls, hostUrl);
  }, [exportTab, generatedXml, urls, hostUrl, mode]);

  const auditReport = useMemo(
    () => validateSitemap({ mode, hostUrl, urls, indexUrls, xmlString: generatedXml }),
    [mode, hostUrl, urls, indexUrls, generatedXml]
  );

  // Filtered & Safely Clamped Pagination
  const filteredUrls = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return urls;
    return urls.filter((u) => u.loc.toLowerCase().includes(q) || u.type.toLowerCase().includes(q));
  }, [urls, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredUrls.length / itemsPerPage));
  const clampedPage = Math.min(currentPage, totalPages);
  const paginatedUrls = useMemo(() => {
    const start = (clampedPage - 1) * itemsPerPage;
    return filteredUrls.slice(start, start + itemsPerPage);
  }, [filteredUrls, clampedPage]);

  // Reset modal form helper (prevents stale leakage!)
  const resetModalForm = useCallback(() => {
    setEditingEntryId(null);
    setFormLoc("");
    setFormLastmod(todayIsoDate());
    setFormChangefreq("weekly");
    setFormPriority("0.7");
    setFormType("standard");
    setFormImages([]);
    setImgLoc("");
    setImgTitle("");
    setImgCaption("");
    setVideoThumb("");
    setVideoTitle("");
    setVideoDesc("");
    setVideoContentUrl("");
    setVideoPlayerUrl("");
    setVideoDuration("");
    setVideoPubDate("");
    setNewsName("");
    setNewsLang("en");
    setNewsDate(todayIsoDate());
    setNewsTitle("");
    setFormAlternates([]);
    setAltLang("");
    setAltHref("");
  }, []);

  const openAddModal = () => {
    resetModalForm();
    setShowAddModal(true);
  };

  const openEditModal = (entry: SitemapUrlEntry) => {
    resetModalForm(); // CRITICAL: clears all extension fields from any previously opened entry!
    setEditingEntryId(entry.id);
    setFormLoc(entry.loc);
    setFormLastmod(entry.lastmod);
    setFormChangefreq(entry.changefreq);
    setFormPriority(entry.priority);
    setFormType(entry.type);
    if (entry.images) setFormImages(entry.images.map((i) => ({ ...i })));
    if (entry.alternates) setFormAlternates(entry.alternates.map((a) => ({ ...a })));
    if (entry.video) {
      setVideoThumb(entry.video.thumbnail_loc || "");
      setVideoTitle(entry.video.title || "");
      setVideoDesc(entry.video.description || "");
      setVideoContentUrl(entry.video.content_loc || "");
      setVideoPlayerUrl(entry.video.player_loc || "");
      setVideoDuration(entry.video.duration || "");
      setVideoPubDate(entry.video.publication_date || "");
    }
    if (entry.news) {
      setNewsName(entry.news.publicationName || "");
      setNewsLang(entry.news.publicationLanguage || "en");
      setNewsDate(entry.news.publicationDate || todayIsoDate());
      setNewsTitle(entry.news.title || "");
    }
    setShowAddModal(true);
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formLoc.trim()) return;

    const cleanLoc = stripMatchingHost(formLoc, hostUrl);
    const payload: SitemapUrlEntry = {
      id: editingEntryId || nextSitemapId("url"),
      loc: cleanLoc,
      lastmod: formLastmod.trim(),
      changefreq: formChangefreq,
      priority: formPriority,
      type: formType,
    };

    if (formAlternates.length > 0) {
      payload.alternates = formAlternates;
    }

    if (formType === "image") {
      // Also capture pending image input if user typed it and clicked Save directly
      const imgs = [...formImages];
      if (imgLoc.trim()) {
        imgs.push({ loc: imgLoc.trim(), title: imgTitle.trim() || undefined, caption: imgCaption.trim() || undefined });
      }
      if (imgs.length > 0) payload.images = imgs;
    } else if (formType === "video") {
      payload.video = {
        thumbnail_loc: videoThumb.trim(),
        title: videoTitle.trim(),
        description: videoDesc.trim(),
        content_loc: videoContentUrl.trim() || undefined,
        player_loc: videoPlayerUrl.trim() || undefined,
        duration: videoDuration.trim() || undefined,
        publication_date: videoPubDate.trim() || undefined,
      };
    } else if (formType === "news") {
      payload.news = {
        publicationName: newsName.trim(),
        publicationLanguage: newsLang.trim() || "en",
        publicationDate: newsDate.trim() || todayIsoDate(),
        title: newsTitle.trim(),
      };
    }

    if (editingEntryId) {
      setUrls((prev) => prev.map((u) => (u.id === editingEntryId ? payload : u)));
      showToast("success", `Updated ${cleanLoc}.`);
    } else {
      setUrls((prev) => [...prev, payload]);
      showToast("success", `Added ${cleanLoc}.`);
    }

    setShowAddModal(false);
    resetModalForm();
  };

  // Live Edge Sitemap & robots.txt Inspector
  const runLiveInspect = useCallback(async (targetUrl: string) => {
    const clean = targetUrl.trim();
    if (!clean) return;
    setInspectUrl(clean);
    if (inspectAbortRef.current) inspectAbortRef.current.abort();
    const controller = new AbortController();
    inspectAbortRef.current = controller;
    setInspectLoading(true);
    setInspectError(null);

    try {
      const res = await fetch("/api/tools/sitemap-inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: clean }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setInspectResult(null);
        setInspectError(data?.error || `Inspection failed (HTTP ${res.status}).`);
      } else {
        setInspectResult(data as SitemapInspectPayload);
        setInspectError(null);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      setInspectResult(null);
      setInspectError("Could not reach the Live Sitemap Inspector API.");
    } finally {
      if (inspectAbortRef.current === controller) setInspectLoading(false);
    }
  }, []);

  const handleLoadInspected = () => {
    if (!inspectResult) return;
    setHostUrl(inspectResult.parsedHost);
    if (inspectResult.detectedKind === "sitemapindex") {
      setMode("index");
      setIndexUrls(inspectResult.parsedIndexUrls);
      showToast("success", `Loaded ${inspectResult.parsedIndexUrls.length} child sitemaps into Index Editor.`);
    } else {
      setMode("standard");
      setUrls(inspectResult.parsedUrls);
      setCurrentPage(1);
      showToast("success", `Loaded ${inspectResult.parsedUrls.length} URLs into Sitemap Editor.`);
    }
  };

  // Universal Bulk / XML / File Importer
  const processBulkText = (text: string) => {
    const parsed = parseBulkInput(text, hostUrl, {
      deduplicate: bulkDedupe,
      stripQueries: bulkStripQueries,
    });
    if (parsed.detectedHost) setHostUrl(parsed.detectedHost);
    if (parsed.mode === "index" && parsed.indexUrls.length > 0) {
      setMode("index");
      setIndexUrls((prev) => [...prev, ...parsed.indexUrls]);
      showToast("success", `Imported ${parsed.indexUrls.length} child sitemaps (${parsed.detectedFormat}).`);
    } else if (parsed.urls.length > 0) {
      setMode("standard");
      setUrls((prev) => {
        const combined = [...prev, ...parsed.urls];
        return bulkDedupe ? deduplicateUrls(combined, parsed.detectedHost || hostUrl) : combined;
      });
      setCurrentPage(1);
      showToast("success", `Imported ${parsed.urls.length} URLs (${parsed.detectedFormat}).`);
    } else {
      showToast("warn", "No valid URLs or XML <loc> tags found in import input.");
      return;
    }
    setBulkText("");
    setShowBulkImport(false);
  };

  const handleImportFile = async (file: File) => {
    if (file.size > 15 * 1024 * 1024) {
      showToast("warn", "File exceeds 15 MB browser import cap.");
      return;
    }
    const text = await file.text();
    setBulkText(text);
    showToast("info", `Loaded "${file.name}" (${(file.size / 1024).toFixed(1)} KB) — click Import to apply.`);
  };

  // Index Entry Add / Update
  const handleSaveIndexEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idxLoc.trim()) return;
    const clean = stripMatchingHost(idxLoc, hostUrl);
    if (editingIndexId) {
      setIndexUrls((prev) =>
        prev.map((item) => (item.id === editingIndexId ? { ...item, loc: clean, lastmod: idxLastmod || undefined } : item))
      );
      setEditingIndexId(null);
      showToast("success", `Updated child sitemap ${clean}.`);
    } else {
      setIndexUrls((prev) => [...prev, { id: nextSitemapId("idx"), loc: clean, lastmod: idxLastmod || undefined }]);
      showToast("success", `Added child sitemap ${clean}.`);
    }
    setIdxLoc("");
    setIdxLastmod(todayIsoDate());
  };

  // Copy & Downloads (.xml, .xml.gz, 45k-Partitioned .zip, .ts, .txt, .csv)
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayedOutput);
      setCopied(true);
      showToast("success", `Copied ${exportTab.toUpperCase()} output.`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast("warn", "Clipboard access blocked — select text manually to copy.");
    }
  };

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPrimary = () => {
    if (exportTab === "xml") {
      triggerBlobDownload(
        new Blob([generatedXml], { type: "application/xml;charset=utf-8" }),
        mode === "index" ? "sitemap-index.xml" : "sitemap.xml"
      );
      showToast("success", `Downloaded ${mode === "index" ? "sitemap-index.xml" : "sitemap.xml"}.`);
    } else if (exportTab === "nextjs") {
      triggerBlobDownload(new Blob([displayedOutput], { type: "text/plain;charset=utf-8" }), "sitemap.ts");
      showToast("success", "Downloaded Next.js App Router sitemap.ts.");
    } else if (exportTab === "robots") {
      triggerBlobDownload(new Blob([displayedOutput], { type: "text/plain;charset=utf-8" }), "robots.txt");
      showToast("success", "Downloaded robots.txt snippet.");
    } else {
      triggerBlobDownload(new Blob([displayedOutput], { type: "text/csv;charset=utf-8" }), "sitemap-urls.csv");
      showToast("success", "Downloaded sitemap-urls.csv.");
    }
  };

  const handleDownloadGzip = async () => {
    const gzBlob = await gzipStringToBlob(generatedXml);
    if (!gzBlob) {
      showToast("warn", "Your browser does not support native CompressionStream gzip; download .xml or .zip instead.");
      return;
    }
    const name = mode === "index" ? "sitemap-index.xml.gz" : "sitemap.xml.gz";
    triggerBlobDownload(gzBlob, name);
    showToast("success", `Downloaded Gzip-compressed ${name} (${(gzBlob.size / 1024).toFixed(1)} KB).`);
  };

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    if (mode === "standard") {
      // Unified partitioner preserves 100% of Image, Video, News, and Hreflang extensions!
      const files = buildPartitionedSitemapBundle(urls, hostUrl, format);
      for (const f of files) {
        zip.file(f.filename, f.content);
      }
      zip.file("robots-sitemap-directive.txt", generateRobotsIntegrationSnippet(hostUrl, files.length > 1 ? "index" : "standard"));
    } else {
      zip.file("sitemap-index.xml", generatedXml);
      zip.file("robots-sitemap-directive.txt", generateRobotsIntegrationSnippet(hostUrl, "index"));
    }

    try {
      const content = await zip.generateAsync({ type: "blob" });
      triggerBlobDownload(content, "sitemap-package.zip");
      showToast("success", "Downloaded complete sitemap-package.zip!");
    } catch {
      showToast("warn", "ZIP generation failed.");
    }
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    setHostUrl("https://example.com");
    setMode("standard");
    setUrls(createDefaultUrls());
    setIndexUrls(createDefaultIndexUrls());
    setFormat("beautify");
    setCurrentPage(1);
    setConfirmReset(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast("info", "Reset sitemap workspace to clean defaults.");
  };

  const handleClearEntries = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3500);
      return;
    }
    if (mode === "index") setIndexUrls([]);
    else setUrls([]);
    setCurrentPage(1);
    setConfirmClear(false);
    showToast("info", "Cleared all entries.");
  };

  return (
    <div className="space-y-6 text-slate-800 dark:text-slate-200">
      {/* LIVE EDGE SITEMAP.XML & ROBOTS.TXT VALIDATOR BAR */}
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Search size={16} className="text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Live Sitemap.xml &amp; robots.txt Validator (Cloudflare Edge)
            </h3>
          </div>
          <span className="text-[11px] text-slate-500">
            Fetches live XML, verifies HTTP 200 &amp; Content-Type, detects unescaped <code>&amp;</code>, and loads into editor
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runLiveInspect(inspectUrl);
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <div className="flex-1 relative">
            <Globe size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={inspectUrl}
              onChange={(e) => {
                setInspectUrl(e.target.value);
                if (inspectError) setInspectError(null);
              }}
              placeholder="Enter live sitemap.xml or robots.txt (e.g. https://www.nexuscalculator.net/sitemap.xml)"
              aria-label="Live sitemap.xml or robots.txt URL"
              className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono outline-none focus:border-emerald-600"
            />
          </div>
          <button
            type="submit"
            disabled={inspectLoading || !inspectUrl.trim()}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
          >
            {inspectLoading ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
            {inspectLoading ? "Inspecting…" : "Validate Live Sitemap"}
          </button>
        </form>

        {inspectError && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertCircle size={14} className="shrink-0" /> {inspectError}
          </div>
        )}

        {inspectResult && (
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-emerald-200 dark:border-emerald-900/60 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`px-2 py-0.5 rounded-full font-bold ${
                    inspectResult.httpStatus === 200 && inspectResult.audit.errorCount === 0
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                  }`}
                >
                  HTTP {inspectResult.httpStatus} · {inspectResult.detectedKind.toUpperCase()}
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {(inspectResult.bytesInspected / 1024).toFixed(1)} KB{inspectResult.truncated ? " (truncated @512KB)" : ""} ·{" "}
                  {inspectResult.responseTimeMs}ms
                </span>
                {inspectResult.contentType && (
                  <code className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {inspectResult.contentType.split(";")[0]}
                  </code>
                )}
              </div>

              <div className="flex items-center gap-2">
                {(inspectResult.detectedKind === "urlset" || inspectResult.detectedKind === "sitemapindex") && (
                  <button
                    type="button"
                    onClick={handleLoadInspected}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    Load {inspectResult.detectedKind === "sitemapindex" ? inspectResult.parsedIndexUrls.length : inspectResult.parsedUrls.length} Into Editor{" "}
                    <ArrowRight size={12} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInspectResult(null)}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {inspectResult.detectedKind === "robots" && inspectResult.discoveredRobotsSitemaps.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-500">
                  Discovered {inspectResult.discoveredRobotsSitemaps.length} Sitemap directive(s) in robots.txt:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {inspectResult.discoveredRobotsSitemaps.map((smUrl) => (
                    <button
                      key={smUrl}
                      type="button"
                      onClick={() => runLiveInspect(smUrl)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs font-mono hover:bg-emerald-100 cursor-pointer"
                    >
                      Inspect {smUrl}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {inspectResult.audit.issues.filter((i) => i.severity === "error" || i.severity === "warn").length > 0 && (
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {inspectResult.audit.issues
                  .filter((i) => i.severity === "error" || i.severity === "warn")
                  .slice(0, 4)
                  .map((iss) => (
                    <span
                      key={iss.id}
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        iss.severity === "error"
                          ? "bg-red-500/15 text-red-700 dark:text-red-300"
                          : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      }`}
                    >
                      {iss.message}
                    </span>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* INLINE TOAST BANNER */}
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

      {/* TOP HOST & MODE CONFIG BAR */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="md:col-span-5 space-y-1">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Globe size={12} className="text-emerald-600" /> Canonical Host Origin
          </label>
          <input
            type="text"
            value={hostUrl}
            onChange={(e) => setHostUrl(e.target.value)}
            placeholder="https://www.yourdomain.com"
            className="w-full text-sm py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono outline-none focus:border-emerald-600"
          />
        </div>

        <div className="md:col-span-5 space-y-1">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Layers size={12} className="text-emerald-600" /> Sitemap Schema Mode
          </label>
          <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setMode("standard")}
              className={`py-1.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === "standard"
                  ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500"
              }`}
            >
              URL Sitemap (&lt;urlset&gt;)
            </button>
            <button
              type="button"
              onClick={() => setMode("index")}
              className={`py-1.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === "index"
                  ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500"
              }`}
            >
              Sitemap Index (&lt;sitemapindex&gt;)
            </button>
          </div>
        </div>

        <div className="md:col-span-2 flex justify-end">
          <button
            type="button"
            onClick={handleReset}
            className={`w-full md:w-auto px-3.5 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              confirmReset
                ? "bg-red-600 border-red-600 text-white"
                : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-red-400"
            }`}
          >
            <RefreshCw size={12} /> {confirmReset ? "Confirm?" : "Reset"}
          </button>
        </div>
      </div>

      {/* MAIN TWO-COLUMN STUDIO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (7): PRESETS, HYGIENE & ENTRY DIRECTORY */}
        <div className="lg:col-span-7 space-y-5">
          {mode === "standard" ? (
            <>
              {/* 4 Rich Presets */}
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-amber-500" /> Quick-Start Schema Presets
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SITEMAP_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setUrls(preset.urls());
                        setCurrentPage(1);
                        showToast("success", `Applied "${preset.name}" preset.`);
                      }}
                      className="p-3 text-left border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 rounded-xl transition-all cursor-pointer"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{preset.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{preset.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* URL Directory Card */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Canonical URL Inventory ({urls.length.toLocaleString()})
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Supports Standard, Image, Video, News, and Hreflang (xhtml:link) entries
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBulkImport((s) => !s)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-emerald-500 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload size={13} /> Import XML / CSV / List
                    </button>
                    <button
                      type="button"
                      onClick={openAddModal}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-sm cursor-pointer"
                    >
                      <Plus size={13} /> Add URL
                    </button>
                  </div>
                </div>

                {/* Universal Bulk / XML / File Drop Importer */}
                {showBulkImport && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 space-y-3">
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingFile(true);
                      }}
                      onDragLeave={() => setIsDraggingFile(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingFile(false);
                        const f = e.dataTransfer.files?.[0];
                        if (f) handleImportFile(f);
                      }}
                      className={`p-3 rounded-xl border-2 border-dashed text-center text-xs transition-colors ${
                        isDraggingFile
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30"
                          : "border-slate-300 dark:border-slate-700"
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xml,.txt,.csv"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleImportFile(f);
                          e.target.value = "";
                        }}
                      />
                      Drop an existing <code>sitemap.xml</code>, <code>.csv</code>, or <code>.txt</code> URL list here, or{" "}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="font-bold text-emerald-600 hover:underline cursor-pointer"
                      >
                        Browse File
                      </button>
                    </div>

                    <textarea
                      rows={5}
                      value={bulkText}
                      onChange={(e) => setBulkText(e.target.value)}
                      placeholder={"Paste an existing sitemap.xml, CSV rows, or one URL/path per line:\n/pricing\n/blog/seo-guide\nhttps://example.com/contact"}
                      className="w-full p-3 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none focus:border-emerald-600"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-3 text-xs font-semibold">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={bulkDedupe}
                            onChange={(e) => setBulkDedupe(e.target.checked)}
                            className="accent-emerald-600"
                          />
                          Auto-deduplicate
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={bulkStripQueries}
                            onChange={(e) => setBulkStripQueries(e.target.checked)}
                            className="accent-emerald-600"
                          />
                          Strip ?query params
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setShowBulkImport(false)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={!bulkText.trim()}
                          onClick={() => processBulkText(bulkText)}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                        >
                          Import Into Grid
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 1-Click Crawl Hygiene Actions Bar */}
                <div className="px-4 py-2.5 bg-slate-50/70 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-bold text-slate-400 flex items-center gap-1 mr-1">
                    <Wand2 size={12} /> Hygiene:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const before = urls.length;
                      const deduped = deduplicateUrls(urls, hostUrl);
                      setUrls(deduped);
                      showToast("success", `Removed ${before - deduped.length} duplicate URL(s).`);
                    }}
                    className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-500 font-semibold cursor-pointer"
                  >
                    Deduplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUrls((prev) => stripQueryParamsFromUrls(prev));
                      showToast("success", "Stripped ?query parameters from all URLs.");
                    }}
                    className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-500 font-semibold cursor-pointer"
                  >
                    Strip ?Params
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const today = todayIsoDate();
                      setUrls((prev) => prev.map((u) => ({ ...u, lastmod: today })));
                      showToast("success", `Set all <lastmod> dates to ${today}.`);
                    }}
                    className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-500 font-semibold cursor-pointer"
                  >
                    All LastMod Today
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUrls((prev) => normalizeTrailingSlashes(prev, false));
                      showToast("info", "Removed trailing slashes from non-root paths.");
                    }}
                    className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-500 font-semibold cursor-pointer"
                  >
                    Strip /
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUrls((prev) => normalizeTrailingSlashes(prev, true));
                      showToast("info", "Appended trailing slashes to directory paths.");
                    }}
                    className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-500 font-semibold cursor-pointer"
                  >
                    Add /
                  </button>
                </div>

                {/* Search Input */}
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <Search size={14} className="text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Filter URLs by path or type (image, video, news)..."
                    className="w-full text-xs bg-transparent outline-none py-1"
                  />
                  {searchTerm && (
                    <button type="button" onClick={() => setSearchTerm("")} className="text-xs text-slate-400 hover:text-slate-700 cursor-pointer">
                      Clear
                    </button>
                  )}
                </div>

                {/* URL Entries Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold uppercase text-slate-400">
                        <th className="py-2.5 px-4">Canonical Path</th>
                        <th className="py-2.5 px-2">LastMod</th>
                        <th className="py-2.5 px-2">Prio / Freq</th>
                        <th className="py-2.5 px-2">Extensions</th>
                        <th className="py-2.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {paginatedUrls.length > 0 ? (
                        paginatedUrls.map((entry) => (
                          <tr key={entry.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                            <td className="py-2.5 px-4 font-mono font-medium truncate max-w-[210px]" title={buildAbsoluteSitemapUrl(entry.loc, hostUrl)}>
                              {entry.loc}
                            </td>
                            <td className="py-2.5 px-2 font-mono text-[11px] text-slate-500">
                              {entry.lastmod || "—"}
                            </td>
                            <td className="py-2.5 px-2 font-mono text-[11px] text-slate-500">
                              {entry.priority === "none" ? "—" : entry.priority} · {entry.changefreq === "none" ? "—" : entry.changefreq}
                            </td>
                            <td className="py-2.5 px-2">
                              <div className="flex flex-wrap gap-1">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                                    entry.type === "standard"
                                      ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                                      : entry.type === "image"
                                        ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                                        : entry.type === "video"
                                          ? "bg-purple-500/15 text-purple-700 dark:text-purple-300"
                                          : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                  }`}
                                >
                                  {entry.type}
                                </span>
                                {entry.alternates && entry.alternates.length > 0 && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                                    i18n ({entry.alternates.length})
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 px-4 text-right">
                              <div className="flex justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(entry)}
                                  title="Edit entry & extensions"
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  <Settings size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setUrls((prev) => prev.filter((u) => u.id !== entry.id))}
                                  title="Delete entry"
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-400">
                            No URLs found. Add a URL, apply a preset, or import an existing sitemap.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination + Clear Footer */}
                <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-slate-500">
                    {totalPages > 1 ? (
                      <>
                        <span>
                          Page <strong>{clampedPage}</strong>/{totalPages} ({filteredUrls.length.toLocaleString()} shown)
                        </span>
                        <button
                          type="button"
                          disabled={clampedPage <= 1}
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          Prev
                        </button>
                        <button
                          type="button"
                          disabled={clampedPage >= totalPages}
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                        >
                          Next
                        </button>
                      </>
                    ) : (
                      <span>{filteredUrls.length} URL entry{filteredUrls.length !== 1 ? "s" : ""}</span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={urls.length === 0}
                    onClick={handleClearEntries}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer ${
                      confirmClear
                        ? "bg-red-600 border-red-600 text-white"
                        : "border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                    }`}
                  >
                    <Trash2 size={12} /> {confirmClear ? "Confirm Clear All?" : "Clear All"}
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* SITEMAP INDEX EDITOR (Now supports Edit + Add + Delete!) */
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Child Sitemaps in Index ({indexUrls.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Reference up to 50,000 child XML sitemaps (supports both <code>.xml</code> and <code>.xml.gz</code>).
                </p>
              </div>

              <form onSubmit={handleSaveIndexEntry} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                <div className="sm:col-span-6 space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Child Sitemap Path or URL</label>
                  <input
                    type="text"
                    required
                    value={idxLoc}
                    onChange={(e) => setIdxLoc(e.target.value)}
                    placeholder="/sitemap-products.xml"
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="sm:col-span-3 space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Last Modified</label>
                  <input
                    type="date"
                    value={idxLastmod}
                    onChange={(e) => setIdxLastmod(e.target.value)}
                    className="w-full text-xs py-2 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="sm:col-span-3 flex gap-1.5">
                  <button
                    type="submit"
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus size={13} /> {editingIndexId ? "Update" : "Add"}
                  </button>
                  {editingIndexId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingIndexId(null);
                        setIdxLoc("");
                      }}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </form>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase">
                      <th className="py-2.5 px-4">Child Sitemap URL</th>
                      <th className="py-2.5 px-3">LastMod</th>
                      <th className="py-2.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                    {indexUrls.length > 0 ? (
                      indexUrls.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/20">
                          <td className="py-2.5 px-4 truncate max-w-[260px]" title={buildAbsoluteSitemapUrl(item.loc, hostUrl)}>
                            {buildAbsoluteSitemapUrl(item.loc, hostUrl)}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500">{item.lastmod || "—"}</td>
                          <td className="py-2.5 px-4 text-right">
                            <div className="flex justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingIndexId(item.id);
                                  setIdxLoc(item.loc);
                                  setIdxLastmod(item.lastmod || todayIsoDate());
                                }}
                                title="Edit child sitemap"
                                className="p-1 text-slate-400 hover:text-emerald-600 cursor-pointer"
                              >
                                <Settings size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setIndexUrls((prev) => prev.filter((x) => x.id !== item.id))}
                                title="Delete child sitemap"
                                className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="py-6 text-center text-slate-400 font-sans">
                          No child sitemaps yet. Add one above.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (5, STICKY): 4-TAB CODE OUTPUT & REAL PROTOCOL VALIDATOR */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-5">
          {/* Code Preview & Multi-Format Export Box */}
          <div className="bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-xl flex flex-col">
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {(
                  [
                    ["xml", "XML"],
                    ["nextjs", "Next.js TS"],
                    ["robots", "robots.txt"],
                    ["csv", "CSV"],
                  ] as const
                ).map(([tId, lbl]) => (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => setExportTab(tId)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      exportTab === tId
                        ? "bg-emerald-600 text-white"
                        : "text-slate-400 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {exportTab === "xml" && (
                <div className="flex gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setFormat("beautify")}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase cursor-pointer ${
                      format === "beautify" ? "bg-slate-800 text-emerald-400" : "text-slate-400"
                    }`}
                  >
                    Beautify
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormat("minify")}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase cursor-pointer ${
                      format === "minify" ? "bg-slate-800 text-emerald-400" : "text-slate-400"
                    }`}
                  >
                    Minify
                  </button>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-950 font-mono text-[11px] text-emerald-300 overflow-auto h-[360px] leading-relaxed select-text">
              <pre className="whitespace-pre">
                <code>{displayedOutput}</code>
              </pre>
            </div>

            {/* Export Action Bar (.xml, .xml.gz, 45k .zip, Copy) */}
            <div className="px-4 py-3 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                <Code size={12} className="text-emerald-400" />
                {(auditReport.byteSize / 1024).toFixed(2)} KB
              </span>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPrimary}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Download size={12} /> {exportTab === "xml" ? ".xml" : exportTab === "nextjs" ? ".ts" : exportTab === "robots" ? ".txt" : ".csv"}
                </button>
                {exportTab === "xml" && (
                  <>
                    <button
                      type="button"
                      onClick={handleDownloadGzip}
                      title="Download Gzip-compressed .xml.gz (native browser CompressionStream)"
                      className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <FileArchive size={12} /> .xml.gz
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadZip}
                      title="Download complete ZIP (auto-splits >45,000 URLs into child sitemaps + sitemap-index.xml)"
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Archive size={12} /> ZIP
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Sitemaps 0.9 Protocol & SEO Validator Dashboard */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                {auditReport.errorCount > 0 ? (
                  <AlertCircle size={16} className="text-red-500" />
                ) : auditReport.warningCount > 0 ? (
                  <AlertTriangle size={16} className="text-amber-500" />
                ) : (
                  <CheckCircle2 size={16} className="text-emerald-500" />
                )}
                Sitemaps 0.9 Protocol Audit
              </h3>
              <div className="flex gap-1.5 text-[10px] font-bold">
                {auditReport.errorCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-600 dark:text-red-400">
                    {auditReport.errorCount} Error{auditReport.errorCount > 1 ? "s" : ""}
                  </span>
                )}
                {auditReport.warningCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400">
                    {auditReport.warningCount} Warn
                  </span>
                )}
                {auditReport.errorCount === 0 && auditReport.warningCount === 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                    Valid XML
                  </span>
                )}
              </div>
            </div>

            {/* Active XML Namespaces */}
            <div className="flex flex-wrap gap-1.5">
              {auditReport.namespacesUsed.map((ns) => (
                <span
                  key={ns}
                  className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  xmlns:{ns}
                </span>
              ))}
            </div>

            <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
              {auditReport.issues.map((item) => (
                <div
                  key={item.id}
                  className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
                    item.severity === "error"
                      ? "bg-red-50/70 dark:bg-red-950/20 border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300"
                      : item.severity === "warn"
                        ? "bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300"
                        : "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300"
                  }`}
                >
                  {item.severity === "error" ? (
                    <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  ) : item.severity === "warn" ? (
                    <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
                  )}
                  <span className="flex-1">{item.message}</span>
                  {item.badge && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 shrink-0">
                      {item.badge}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Quota Utilization Bar */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-[11px]">
              <div className="flex justify-between text-slate-500 font-mono">
                <span>URL Limit: {auditReport.urlCount.toLocaleString()} / {MAX_URLS_PER_SITEMAP.toLocaleString()}</span>
                <span>Size: {(auditReport.byteSize / 1024).toFixed(2)} KB / 50 MB</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    auditReport.urlCount > MAX_URLS_PER_SITEMAP ? "bg-red-500" : "bg-emerald-500"
                  }`}
                  style={{ width: `${Math.min(100, Math.max(2, (auditReport.urlCount / MAX_URLS_PER_SITEMAP) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ADD / EDIT URL ENTRY MODAL (Cleanly reset per entry + Hreflang + Full Video/News/Image!) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-auto">
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingEntryId ? "Edit Sitemap URL Entry" : "Add Canonical URL Entry"}
              </h4>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEntry} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">URL Path or Full URL *</label>
                  <input
                    type="text"
                    required
                    value={formLoc}
                    onChange={(e) => setFormLoc(e.target.value)}
                    placeholder="/blog/technical-seo-guide"
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Last Modified (W3C Date)</label>
                  <input
                    type="text"
                    value={formLastmod}
                    onChange={(e) => setFormLastmod(e.target.value)}
                    placeholder="2026-12-13 or 2026-12-13T12:00:00Z"
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">ChangeFreq (Optional)</label>
                  <select
                    value={formChangefreq}
                    onChange={(e) => setFormChangefreq(e.target.value as ChangeFreq)}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="none">Omit Tag</option>
                    <option value="always">always</option>
                    <option value="hourly">hourly</option>
                    <option value="daily">daily</option>
                    <option value="weekly">weekly</option>
                    <option value="monthly">monthly</option>
                    <option value="yearly">yearly</option>
                    <option value="never">never</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Priority (Optional)</label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as PriorityVal)}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="none">Omit Tag</option>
                    {(["1.0", "0.9", "0.8", "0.7", "0.6", "0.5", "0.4", "0.3", "0.2", "0.1", "0.0"] as const).map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Extension Schema</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as EntryType)}
                    className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="standard">Standard URL</option>
                    <option value="image">Google Image (1.1)</option>
                    <option value="video">Google Video (1.1)</option>
                    <option value="news">Google News (0.9)</option>
                  </select>
                </div>
              </div>

              {/* IMAGE EXTENSION */}
              {formType === "image" && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-600">Google Image 1.1 Attachments</span>
                    <span className="text-[10px] text-slate-400">Only &lt;image:loc&gt; is required by Google</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={imgLoc}
                      onChange={(e) => setImgLoc(e.target.value)}
                      placeholder="/images/product.webp *"
                      className="sm:col-span-2 text-xs font-mono px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!imgLoc.trim()) return;
                        setFormImages((prev) => [
                          ...prev,
                          { loc: imgLoc.trim(), title: imgTitle.trim() || undefined, caption: imgCaption.trim() || undefined },
                        ]);
                        setImgLoc("");
                        setImgTitle("");
                        setImgCaption("");
                      }}
                      className="py-1.5 px-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Attach Image
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={imgTitle}
                      onChange={(e) => setImgTitle(e.target.value)}
                      placeholder="Optional legacy title"
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <input
                      type="text"
                      value={imgCaption}
                      onChange={(e) => setImgCaption(e.target.value)}
                      placeholder="Optional legacy caption"
                      className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  {formImages.length > 0 && (
                    <div className="space-y-1">
                      {formImages.map((img, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-mono">
                          <span className="truncate pr-2">{img.loc}</span>
                          <button
                            type="button"
                            onClick={() => setFormImages((prev) => prev.filter((_, idx) => idx !== i))}
                            className="text-red-500 hover:underline font-sans font-bold cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* VIDEO EXTENSION (Enforces Google Video 1.1: content_loc OR player_loc!) */}
              {formType === "video" && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-bold text-purple-600">
                    Google Video 1.1 (Requires Thumbnail, Title, Description, AND Content OR Player URL)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={videoThumb}
                      onChange={(e) => setVideoThumb(e.target.value)}
                      placeholder="Thumbnail URL * (e.g. /media/thumb.jpg)"
                      className="text-xs font-mono px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <input
                      type="text"
                      required
                      value={videoTitle}
                      onChange={(e) => setVideoTitle(e.target.value)}
                      placeholder="Video Title *"
                      className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={videoDesc}
                    onChange={(e) => setVideoDesc(e.target.value)}
                    placeholder="Video Description * (max 2,048 chars)"
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={videoContentUrl}
                      onChange={(e) => setVideoContentUrl(e.target.value)}
                      placeholder="Content URL (.mp4) — required if no Player URL"
                      className="text-xs font-mono px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <input
                      type="text"
                      value={videoPlayerUrl}
                      onChange={(e) => setVideoPlayerUrl(e.target.value)}
                      placeholder="Player Embed URL — required if no Content URL"
                      className="text-xs font-mono px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="number"
                      min={1}
                      value={videoDuration}
                      onChange={(e) => setVideoDuration(e.target.value)}
                      placeholder="Duration in seconds (optional)"
                      className="text-xs font-mono px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <input
                      type="date"
                      value={videoPubDate}
                      onChange={(e) => setVideoPubDate(e.target.value)}
                      className="text-xs font-mono px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
              )}

              {/* NEWS EXTENSION */}
              {formType === "news" && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-bold text-emerald-600">
                    Google News 0.9 (Articles must be published within the last 48 hours)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      required
                      value={newsName}
                      onChange={(e) => setNewsName(e.target.value)}
                      placeholder="Publication Name *"
                      className="sm:col-span-2 text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <input
                      type="text"
                      required
                      value={newsLang}
                      onChange={(e) => setNewsLang(e.target.value)}
                      placeholder="ISO Lang (en)"
                      className="text-xs font-mono px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      required
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      placeholder="News Article Headline *"
                      className="sm:col-span-2 text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <input
                      type="text"
                      required
                      value={newsDate}
                      onChange={(e) => setNewsDate(e.target.value)}
                      placeholder="YYYY-MM-DD or ISO-8601"
                      className="text-xs font-mono px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
              )}

              {/* INTERNATIONAL SEO: HREFLANG xhtml:link ALTERNATES */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <Languages size={14} /> Hreflang Alternates (xhtml:link — Optional)
                  </span>
                  <span className="text-[10px] text-slate-400">Auto-adds xmlns:xhtml</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={altLang}
                    onChange={(e) => setAltLang(e.target.value)}
                    placeholder="en / es / x-default"
                    className="sm:col-span-3 text-xs font-mono px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="text"
                    value={altHref}
                    onChange={(e) => setAltHref(e.target.value)}
                    placeholder="/es/guia-seo or https://..."
                    className="sm:col-span-6 text-xs font-mono px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!altLang.trim() || !altHref.trim()) return;
                      setFormAlternates((prev) => [...prev, { hreflang: altLang.trim(), href: altHref.trim() }]);
                      setAltLang("");
                      setAltHref("");
                    }}
                    className="sm:col-span-3 py-1.5 px-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Add Lang
                  </button>
                </div>
                {formAlternates.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {formAlternates.map((alt, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-mono"
                      >
                        <strong>{alt.hreflang}</strong> &rarr; {alt.href}
                        <button
                          type="button"
                          onClick={() => setFormAlternates((prev) => prev.filter((_, idx) => idx !== i))}
                          className="text-red-500 cursor-pointer"
                        >
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  {editingEntryId ? "Save Changes" : "Add URL"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
