"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Monitor,
  Tablet,
  Smartphone,
  Copy,
  Check,
  Download,
  RotateCcw,
  FileSpreadsheet,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Save,
  Search,
  ArrowUpDown,
  LayoutGrid,
  Undo2,
  Redo2,
  Merge,
  Split,
  ArrowLeftRight,
  Sigma,
  Upload,
  Palette,
  Sliders,
  ShieldCheck,
  Eye,
  Grid3X3,
  Code2,
  X,
  Sun,
  Moon,
} from "lucide-react";
import { addToHistory as addToGlobalHistory } from "../../../../lib/hooks/useToolHistory";
import {
  BorderStyle,
  CellRange,
  DEFAULT_STYLE_CONFIG,
  ExportTab,
  FontSize,
  FontWeight,
  PaddingSize,
  ResponsiveMode,
  SavedProject,
  ShadowType,
  TableDocument,
  TableStyleConfig,
  TextAlign,
  ZebraStriping,
} from "./types";
import { TABLE_PRESETS, buildDocumentFromPreset, createDefaultDocument } from "./presets";
import {
  autoSumFooterRow,
  cloneDocument,
  computeWcagContrastRatio,
  insertColumnAt,
  insertRowAt,
  mergeCellDown,
  mergeCellRight,
  mergeRange,
  moveColumnSafe,
  moveRowSafe,
  normalizeGridSpans,
  parseImportedTableData,
  parseStrictNumericValue,
  pasteSpreadsheetOntoGrid,
  removeColumnAt,
  removeRowAt,
  resizeGrid,
  runAccessibilityAudit,
  splitCellAt,
  transposeDocument,
  updateCellContentImmutable,
} from "./tableEngine";
import {
  buildLivePreviewSrcDoc,
  compileTableCode,
  getExportFileMeta,
} from "./codeGenerators";

const AUTOSAVE_KEY = "html_table_generator_autosave_v2";
const PROJECTS_KEY = "html_table_generator_projects_v2";
const MAX_HISTORY = 50;

function isValidTableDocument(obj: unknown): obj is TableDocument {
  if (!obj || typeof obj !== "object") return false;
  const d = obj as Partial<TableDocument>;
  return (
    Array.isArray(d.headers) &&
    d.headers.length > 0 &&
    Array.isArray(d.rows) &&
    d.rows.length > 0 &&
    typeof d.style === "object" &&
    d.style !== null
  );
}

function hydrateSafeDocument(raw: unknown): TableDocument | null {
  if (!isValidTableDocument(raw)) return null;
  const cols = Math.max(1, Math.min(16, raw.headers.length));
  const headers = raw.headers.slice(0, cols).map((h, i) => ({
    id: typeof h.id === "string" ? h.id : `col-${i}`,
    text: typeof h.text === "string" ? h.text : `Column ${i + 1}`,
    align: h.align === "left" || h.align === "center" || h.align === "right" ? h.align : undefined,
    width: typeof h.width === "string" ? h.width : undefined,
  }));
  const rows = normalizeGridSpans(raw.rows.slice(0, 50), cols);
  const footerCells = headers.map((_, i) =>
    Array.isArray(raw.footerCells) && typeof raw.footerCells[i] === "string" ? raw.footerCells[i] : ""
  );
  return {
    headers,
    rows,
    footerCells,
    style: {
      ...DEFAULT_STYLE_CONFIG,
      ...raw.style,
    },
  };
}

export function HtmlTableGeneratorTool() {
  // Atomic Undo/Redo history stack (React 19 StrictMode safe)
  const [history, setHistory] = useState<{ items: TableDocument[]; index: number }>(() => ({
    items: [createDefaultDocument()],
    index: 0,
  }));

  const doc = history.items[history.index];
  const canUndo = history.index > 0;
  const canRedo = history.index < history.items.length - 1;

  const commitDoc = useCallback((nextDoc: TableDocument) => {
    setHistory((prev) => {
      const sliced = prev.items.slice(0, prev.index + 1);
      const updated = [...sliced, cloneDocument(nextDoc)];
      if (updated.length > MAX_HISTORY) {
        const trimmed = updated.slice(updated.length - MAX_HISTORY);
        return { items: trimmed, index: trimmed.length - 1 };
      }
      return { items: updated, index: updated.length - 1 };
    });
  }, []);

  const updateStyle = useCallback(
    (patch: Partial<TableStyleConfig>) => {
      commitDoc({
        ...doc,
        style: { ...doc.style, ...patch },
      });
    },
    [doc, commitDoc]
  );

  // Selection & UI tabs
  const [activeCell, setActiveCell] = useState<{ r: number; c: number } | null>({ r: 0, c: 0 });
  const [selectionEnd, setSelectionEnd] = useState<{ r: number; c: number } | null>(null);
  const [sidebarTab, setSidebarTab] = useState<"structure" | "design" | "a11y">("structure");
  const [canvasMode, setCanvasMode] = useState<"edit" | "preview" | "simulator">("edit");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewDarkBackdrop, setPreviewDarkBackdrop] = useState<boolean>(false);

  // Simulator state
  const [simSearch, setSimSearch] = useState("");
  const [simSortCol, setSimSortCol] = useState<number | null>(null);
  const [simSortAsc, setSimSortAsc] = useState(true);
  const [simPage, setSimPage] = useState(1);
  const simPerPage = 5;

  // Export state
  const [activeTab, setActiveTab] = useState<ExportTab>("html");
  const [htmlInlineOnly, setHtmlInlineOnly] = useState(false);
  const [interactiveReact, setInteractiveReact] = useState(false);
  const [jsonFormat, setJsonFormat] = useState<"objects" | "matrix">("objects");
  const [csvFormulaSafe, setCsvFormulaSafe] = useState(true);
  const [copied, setCopied] = useState(false);

  // Projects, Import & Notifications
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [newProjectName, setNewProjectName] = useState("");
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [notice, setNotice] = useState<{ type: "info" | "warn" | "success"; text: string } | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotice = useCallback((type: "info" | "warn" | "success", text: string) => {
    setNotice({ type, text });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 4000);
  }, []);

  // Rehydrate autosave & saved projects safely on mount
  useEffect(() => {
    addToGlobalHistory({
      slug: "html-table-generator",
      title: "HTML Table Generator",
      type: "tool",
    });

    try {
      const savedDraft = localStorage.getItem(AUTOSAVE_KEY);
      if (savedDraft) {
        const hydrated = hydrateSafeDocument(JSON.parse(savedDraft));
        if (hydrated) {
          setHistory({ items: [hydrated], index: 0 });
        }
      }
    } catch {
      // Ignore corrupt autosave
    }

    try {
      const savedList = localStorage.getItem(PROJECTS_KEY);
      if (savedList) {
        const parsed = JSON.parse(savedList);
        if (Array.isArray(parsed)) {
          const valid: SavedProject[] = [];
          for (const item of parsed) {
            const hydrated = hydrateSafeDocument(item?.doc);
            if (hydrated && typeof item?.name === "string") {
              valid.push({
                id: String(item.id || `proj-${Math.random()}`),
                name: item.name,
                updatedAt: String(item.updatedAt || ""),
                doc: hydrated,
              });
            }
          }
          setSavedProjects(valid);
        }
      }
    } catch {
      // Ignore corrupt project list
    }
  }, []);

  // Autosave safely inside try/catch
  useEffect(() => {
    try {
      const serialized = JSON.stringify(doc);
      if (serialized.length < 1_000_000) {
        localStorage.setItem(AUTOSAVE_KEY, serialized);
      }
    } catch {
      // Ignore storage quota / private mode
    }
  }, [doc]);

  // Undo / Redo keyboard shortcuts (non-hijacking when typing inside input/textarea!)
  const handleUndo = useCallback(() => {
    setHistory((prev) => (prev.index > 0 ? { ...prev, index: prev.index - 1 } : prev));
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((prev) => (prev.index < prev.items.length - 1 ? { ...prev, index: prev.index + 1 } : prev));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (isEditingText) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  // Derived safe active cell & selection range
  const safeActive = useMemo(() => {
    if (!activeCell) return null;
    if (activeCell.r >= doc.rows.length || activeCell.c >= doc.headers.length) return null;
    const cell = doc.rows[activeCell.r]?.cells[activeCell.c];
    if (!cell || cell.isMerged) return null;
    return activeCell;
  }, [activeCell, doc.rows, doc.headers.length]);

  const activeRange: CellRange | null = useMemo(() => {
    if (!safeActive) return null;
    const end = selectionEnd ?? safeActive;
    return {
      r1: Math.min(safeActive.r, Math.min(end.r, doc.rows.length - 1)),
      c1: Math.min(safeActive.c, Math.min(end.c, doc.headers.length - 1)),
      r2: Math.max(safeActive.r, Math.min(end.r, doc.rows.length - 1)),
      c2: Math.max(safeActive.c, Math.min(end.c, doc.headers.length - 1)),
    };
  }, [safeActive, selectionEnd, doc.rows.length, doc.headers.length]);

  const hasMultiCellSelection = Boolean(
    activeRange && (activeRange.r2 > activeRange.r1 || activeRange.c2 > activeRange.c1)
  );

  // Live A11y & WCAG Contrast Audit
  const a11yIssues = useMemo(() => runAccessibilityAudit(doc), [doc]);
  const a11yFailCount = a11yIssues.filter((i) => i.severity === "fail").length;
  const a11yWarnCount = a11yIssues.filter((i) => i.severity === "warn").length;

  const headerContrast = useMemo(
    () => computeWcagContrastRatio(doc.style.headerTextColor, doc.style.headerBgColor),
    [doc.style.headerTextColor, doc.style.headerBgColor]
  );
  const bodyContrast = useMemo(
    () => computeWcagContrastRatio(doc.style.rowTextColor, doc.style.rowBgColor),
    [doc.style.rowTextColor, doc.style.rowBgColor]
  );

  // Compiled Code Output & Live <iframe srcDoc>
  const compiledCode = useMemo(
    () =>
      compileTableCode(doc, activeTab, {
        htmlInlineOnly,
        interactiveReact,
        jsonFormat,
        csvFormulaSafe,
      }),
    [doc, activeTab, htmlInlineOnly, interactiveReact, jsonFormat, csvFormulaSafe]
  );

  const livePreviewSrcDoc = useMemo(
    () => buildLivePreviewSrcDoc(doc, previewDarkBackdrop),
    [doc, previewDarkBackdrop]
  );

  // Simulator (Search / Strict Numeric Sort / Safe Pagination)
  const hasVerticalMerges = useMemo(
    () => doc.rows.some((r) => r.cells.some((c) => c.rowSpan > 1)),
    [doc.rows]
  );

  const simFilteredRows = useMemo(() => {
    let list = [...doc.rows];
    if (simSearch.trim()) {
      const q = simSearch.trim().toLowerCase();
      list = list.filter((row) =>
        row.cells.some((cell) => !cell.isMerged && cell.content.toLowerCase().includes(q))
      );
    }
    if (simSortCol !== null && !hasVerticalMerges) {
      list.sort((a, b) => {
        const av = a.cells[simSortCol]?.content ?? "";
        const bv = b.cells[simSortCol]?.content ?? "";
        const na = parseStrictNumericValue(av);
        const nb = parseStrictNumericValue(bv);
        if (na && nb) {
          return simSortAsc ? na.value - nb.value : nb.value - na.value;
        }
        return simSortAsc
          ? av.localeCompare(bv, undefined, { numeric: true, sensitivity: "base" })
          : bv.localeCompare(av, undefined, { numeric: true, sensitivity: "base" });
      });
    }
    return list;
  }, [doc.rows, simSearch, simSortCol, simSortAsc, hasVerticalMerges]);

  const simMaxPages = Math.max(1, Math.ceil(simFilteredRows.length / simPerPage));
  const clampedSimPage = Math.min(simPage, simMaxPages);
  const simPageRows = useMemo(() => {
    const start = (clampedSimPage - 1) * simPerPage;
    return simFilteredRows.slice(start, start + simPerPage);
  }, [simFilteredRows, clampedSimPage]);

  // Handlers
  const handleCellEdit = (r: number, c: number, value: string) => {
    commitDoc({
      ...doc,
      rows: updateCellContentImmutable(doc.rows, r, c, value),
    });
  };

  const handleHeaderEdit = (c: number, value: string) => {
    const headers = doc.headers.map((h, idx) => (idx === c ? { ...h, text: value } : h));
    commitDoc({ ...doc, headers });
  };

  const handleColumnPropChange = (c: number, patch: { align?: TextAlign | undefined; width?: string }) => {
    const headers = doc.headers.map((h, idx) => (idx === c ? { ...h, ...patch } : h));
    commitDoc({ ...doc, headers });
  };

  const handleFooterEdit = (c: number, value: string) => {
    const footerCells = doc.headers.map((_, idx) => (idx === c ? value : doc.footerCells[idx] ?? ""));
    commitDoc({ ...doc, footerCells });
  };

  const handleMergeRight = () => {
    if (!safeActive) return;
    const res = mergeCellRight(doc.rows, safeActive.r, safeActive.c);
    if (!res.ok || !res.data) {
      showNotice("warn", res.error || "Could not merge right.");
      return;
    }
    commitDoc({ ...doc, rows: res.data });
    setSelectionEnd(null);
  };

  const handleMergeDown = () => {
    if (!safeActive) return;
    const res = mergeCellDown(doc.rows, safeActive.r, safeActive.c);
    if (!res.ok || !res.data) {
      showNotice("warn", res.error || "Could not merge down.");
      return;
    }
    commitDoc({ ...doc, rows: res.data });
    setSelectionEnd(null);
  };

  const handleMergeSelection = () => {
    if (!activeRange) return;
    const res = mergeRange(doc.rows, activeRange);
    if (!res.ok || !res.data) {
      showNotice("warn", res.error || "Could not merge selection.");
      return;
    }
    commitDoc({ ...doc, rows: res.data });
    setActiveCell({ r: activeRange.r1, c: activeRange.c1 });
    setSelectionEnd(null);
  };

  const handleSplitCell = () => {
    if (!safeActive) return;
    commitDoc({ ...doc, rows: splitCellAt(doc.rows, safeActive.r, safeActive.c) });
    setSelectionEnd(null);
  };

  const handleMoveRow = (rowIdx: number, dir: "up" | "down") => {
    const res = moveRowSafe(doc, rowIdx, dir);
    if (!res.ok || !res.data) {
      showNotice("warn", res.error || "Cannot reorder row.");
      return;
    }
    commitDoc(res.data);
    setActiveCell({ r: dir === "up" ? rowIdx - 1 : rowIdx + 1, c: safeActive?.c ?? 0 });
    setSelectionEnd(null);
  };

  const handleMoveCol = (colIdx: number, dir: "left" | "right") => {
    const res = moveColumnSafe(doc, colIdx, dir);
    if (!res.ok || !res.data) {
      showNotice("warn", res.error || "Cannot reorder column.");
      return;
    }
    commitDoc(res.data);
    setActiveCell({ r: safeActive?.r ?? 0, c: dir === "left" ? colIdx - 1 : colIdx + 1 });
    setSelectionEnd(null);
  };

  const handleCellPaste = (r: number, c: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text/plain");
    if (text.includes("\t") || text.includes("\n")) {
      const pasted = pasteSpreadsheetOntoGrid(doc, r, c, text);
      if (pasted) {
        e.preventDefault();
        commitDoc(pasted);
        showNotice("success", "Pasted spreadsheet cells onto the table grid.");
      }
    }
  };

  const handleConfirmImport = () => {
    const res = parseImportedTableData(importText, doc.style);
    if (!res.ok || !res.data) {
      setImportError(res.error || "Unable to parse imported data.");
      return;
    }
    commitDoc(res.data.doc);
    setActiveCell({ r: 0, c: 0 });
    setSelectionEnd(null);
    setIsImportOpen(false);
    setImportText("");
    setImportError(null);
    showNotice(
      "success",
      `Imported ${res.data.doc.rows.length} rows × ${res.data.doc.headers.length} cols (${res.data.detectedFormat}).`
    );
  };

  const handleImportFile = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      setImportError("File exceeds 2 MB limit for HTML table editing. Use CSV Viewer for large datasets.");
      return;
    }
    const text = await file.text();
    setImportText(text);
    setImportError(null);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newProjectName.trim();
    if (!name) {
      showNotice("warn", "Enter a draft name before saving.");
      return;
    }
    const proj: SavedProject = {
      id: `proj-${Date.now()}`,
      name: name.slice(0, 50),
      updatedAt: new Date().toLocaleString(),
      doc: cloneDocument(doc),
    };
    const updated = [proj, ...savedProjects].slice(0, 20);
    setSavedProjects(updated);
    try {
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
    } catch {
      showNotice("warn", "Browser storage full — draft kept for this session only.");
    }
    setNewProjectName("");
    showNotice("success", `Saved draft "${proj.name}".`);
  };

  const handleDeleteProject = (id: string) => {
    const updated = savedProjects.filter((p) => p.id !== id);
    setSavedProjects(updated);
    try {
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(compiledCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showNotice("warn", "Clipboard access blocked — select code manually to copy.");
    }
  };

  const handleDownloadCode = () => {
    const { ext, mime } = getExportFileMeta(activeTab);
    const blob = new Blob([compiledCode], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus-table.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      setTimeout(() => setConfirmingReset(false), 3500);
      return;
    }
    commitDoc(createDefaultDocument());
    setActiveCell({ r: 0, c: 0 });
    setSelectionEnd(null);
    setSimSearch("");
    setSimSortCol(null);
    setSimPage(1);
    setConfirmingReset(false);
    showNotice("info", "Table reset to clean defaults (Undo available).");
  };

  const activeCellObj = safeActive ? doc.rows[safeActive.r].cells[safeActive.c] : null;
  const activeColObj = safeActive ? doc.headers[safeActive.c] : null;

  const canvasFontClass =
    doc.style.fontSize === "xs"
      ? "text-xs"
      : doc.style.fontSize === "sm"
        ? "text-sm"
        : doc.style.fontSize === "lg"
          ? "text-lg"
          : doc.style.fontSize === "xl"
            ? "text-xl"
            : "text-base";

  const canvasWeightClass =
    doc.style.fontWeight === "bold"
      ? "font-bold"
      : doc.style.fontWeight === "semibold"
        ? "font-semibold"
        : doc.style.fontWeight === "medium"
          ? "font-medium"
          : "font-normal";

  const canvasShadowClass =
    doc.style.shadowType === "sm"
      ? "shadow-sm"
      : doc.style.shadowType === "md"
        ? "shadow-md"
        : doc.style.shadowType === "lg"
          ? "shadow-lg"
          : "";

  const canvasPaddingStyle =
    doc.style.paddingSize === "compact"
      ? "6px 10px"
      : doc.style.paddingSize === "spacious"
        ? "14px 20px"
        : "10px 14px";

  const compiledLines = compiledCode.split("\n").length;
  const compiledKb = (new Blob([compiledCode]).size / 1024).toFixed(1);

  return (
    <div className="w-full flex flex-col gap-5 text-slate-800 dark:text-slate-100">
      {/* Top Presets & Studio Action Bar */}
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <LayoutGrid className="text-emerald-600" size={18} />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Table Presets & Quick Actions</h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold flex items-center gap-1 disabled:opacity-40 hover:border-emerald-500 cursor-pointer"
            >
              <Undo2 size={13} /> Undo
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold flex items-center gap-1 disabled:opacity-40 hover:border-emerald-500 cursor-pointer"
            >
              <Redo2 size={13} /> Redo
            </button>
            <button
              type="button"
              onClick={() => {
                setImportError(null);
                setIsImportOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <FileSpreadsheet size={13} /> Import CSV / JSON / HTML
            </button>
            <button
              type="button"
              onClick={() => {
                commitDoc(transposeDocument(doc));
                setActiveCell({ r: 0, c: 0 });
                setSelectionEnd(null);
                showNotice("info", "Transposed table rows and columns.");
              }}
              title="Swap rows and columns"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold flex items-center gap-1 hover:border-emerald-500 cursor-pointer"
            >
              <ArrowLeftRight size={13} /> Transpose
            </button>
            <button
              type="button"
              onClick={() => {
                commitDoc(autoSumFooterRow(doc));
                showNotice("success", "Calculated numeric column totals into editable <tfoot>.");
              }}
              title="Auto-calculate sums/averages for numeric columns into footer"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold flex items-center gap-1 hover:border-emerald-500 cursor-pointer"
            >
              <Sigma size={13} /> Auto-Sum Footer
            </button>
            <button
              type="button"
              onClick={handleReset}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                confirmingReset
                  ? "bg-red-600 border-red-600 text-white"
                  : "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-100"
              }`}
            >
              <RotateCcw size={13} /> {confirmingReset ? "Confirm Reset?" : "Reset"}
            </button>
          </div>
        </div>

        {/* 8 Presets Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {TABLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                commitDoc(buildDocumentFromPreset(preset));
                setActiveCell({ r: 0, c: 0 });
                setSelectionEnd(null);
                showNotice("success", `Loaded "${preset.name}" preset.`);
              }}
              className="p-2.5 bg-white dark:bg-slate-950 hover:border-emerald-500 border border-slate-200 dark:border-slate-800 rounded-xl text-left transition-all shadow-xs cursor-pointer group"
            >
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 truncate">
                {preset.name}
              </div>
              <div className="text-[10px] text-slate-400 truncate">{preset.tagline}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Inline Toast Notice (replaces blocking alert()) */}
      {notice && (
        <div
          className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
            notice.type === "warn"
              ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300"
              : notice.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300"
                : "bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900 text-sky-800 dark:text-sky-300"
          }`}
        >
          <span className="flex items-center gap-2">
            {notice.type === "warn" ? (
              <AlertTriangle size={14} />
            ) : notice.type === "success" ? (
              <CheckCircle2 size={14} />
            ) : (
              <Info size={14} />
            )}
            {notice.text}
          </span>
          <button type="button" onClick={() => setNotice(null)} className="opacity-70 hover:opacity-100 cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Workspace: Compact Tabbed Left Controls (4 cols) + Right Canvas & Code (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT SIDEBAR */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          {/* Sidebar Mode Switcher */}
          <div className="grid grid-cols-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-1 gap-1">
            <button
              type="button"
              onClick={() => setSidebarTab("structure")}
              className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                sidebarTab === "structure"
                  ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Sliders size={13} /> Structure
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab("design")}
              className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                sidebarTab === "design"
                  ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Palette size={13} /> Style
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab("a11y")}
              className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                sidebarTab === "a11y"
                  ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <ShieldCheck size={13} /> A11y
              {(a11yFailCount > 0 || a11yWarnCount > 0) && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    a11yFailCount > 0
                      ? "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300"
                  }`}
                >
                  {a11yFailCount + a11yWarnCount}
                </span>
              )}
            </button>
          </div>

          <div className="p-4 space-y-5">
            {/* TAB 1: STRUCTURE & CELL MERGE ENGINE */}
            {sidebarTab === "structure" && (
              <>
                {/* Dimensions & Semantics */}
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="flex justify-between text-[11px] font-bold text-slate-500 mb-1">
                        <span>Rows</span>
                        <span className="font-mono text-emerald-600">{doc.rows.length}</span>
                      </label>
                      <input
                        type="range"
                        min={1}
                        max={25}
                        value={Math.min(25, doc.rows.length)}
                        onChange={(e) => commitDoc(resizeGrid(doc, Number(e.target.value), doc.headers.length))}
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="flex justify-between text-[11px] font-bold text-slate-500 mb-1">
                        <span>Columns</span>
                        <span className="font-mono text-emerald-600">{doc.headers.length}</span>
                      </label>
                      <input
                        type="range"
                        min={1}
                        max={12}
                        value={Math.min(12, doc.headers.length)}
                        onChange={(e) => commitDoc(resizeGrid(doc, doc.rows.length, Number(e.target.value)))}
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Table Caption (&lt;caption&gt;)</label>
                    <input
                      type="text"
                      value={doc.style.tableCaption}
                      onChange={(e) => updateStyle({ tableCaption: e.target.value })}
                      placeholder="Describe table contents for SEO & screen readers..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                    <label className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={doc.style.showHeader}
                        onChange={(e) => updateStyle({ showHeader: e.target.checked })}
                        className="accent-emerald-600"
                      />
                      Header (&lt;thead&gt;)
                    </label>
                    <label className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={doc.style.showFooter}
                        onChange={(e) => updateStyle({ showFooter: e.target.checked })}
                        className="accent-emerald-600"
                      />
                      Footer (&lt;tfoot&gt;)
                    </label>
                  </div>
                </div>

                {/* Active Cell & 2D Merge Controls */}
                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wide">
                      Active Cell &amp; 2D Merge
                    </span>
                    {safeActive && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                        R{safeActive.r + 1} C{safeActive.c + 1}
                        {activeCellObj && (activeCellObj.colSpan > 1 || activeCellObj.rowSpan > 1)
                          ? ` (${activeCellObj.rowSpan}×${activeCellObj.colSpan})`
                          : ""}
                      </span>
                    )}
                  </div>

                  {safeActive && activeCellObj ? (
                    <div className="space-y-3">
                      <textarea
                        rows={2}
                        value={activeCellObj.content}
                        onChange={(e) => handleCellEdit(safeActive.r, safeActive.c, e.target.value)}
                        placeholder="Cell content (supports multi-line)..."
                        className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-500"
                      />

                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={handleMergeRight}
                          disabled={safeActive.c + activeCellObj.colSpan >= doc.headers.length}
                          className="py-2 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-500 disabled:opacity-40 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Merge size={13} /> Merge Right
                        </button>
                        <button
                          type="button"
                          onClick={handleMergeDown}
                          disabled={safeActive.r + activeCellObj.rowSpan >= doc.rows.length}
                          className="py-2 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-500 disabled:opacity-40 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Merge size={13} className="rotate-90" /> Merge Down
                        </button>
                        {hasMultiCellSelection && (
                          <button
                            type="button"
                            onClick={handleMergeSelection}
                            className="col-span-2 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Merge size={13} /> Merge Selected Range ({activeRange!.r2 - activeRange!.r1 + 1}&times;
                            {activeRange!.c2 - activeRange!.c1 + 1})
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleSplitCell}
                          disabled={activeCellObj.colSpan === 1 && activeCellObj.rowSpan === 1}
                          className="col-span-2 py-2 px-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Split size={13} /> Split Merged Cell
                        </button>
                      </div>

                      {/* Per-Column Alignment & Width */}
                      {activeColObj && (
                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                          <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                            Column {safeActive.c + 1} Settings ({activeColObj.text || "Untitled"})
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-slate-500 block mb-0.5">Col Align</label>
                              <select
                                value={activeColObj.align || ""}
                                onChange={(e) =>
                                  handleColumnPropChange(safeActive.c, {
                                    align: (e.target.value || undefined) as TextAlign | undefined,
                                  })
                                }
                                className="w-full text-xs p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                              >
                                <option value="">Global ({doc.style.alignment})</option>
                                <option value="left">Left</option>
                                <option value="center">Center</option>
                                <option value="right">Right</option>
                              </select>
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-500 block mb-0.5">Col Width</label>
                              <input
                                type="text"
                                value={activeColObj.width || ""}
                                onChange={(e) => handleColumnPropChange(safeActive.c, { width: e.target.value })}
                                placeholder="auto / 140px / 25%"
                                className="w-full text-xs font-mono p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Insert / Delete / Move */}
                      <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => commitDoc(insertRowAt(doc, safeActive.r))}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus size={12} /> Row Above
                        </button>
                        <button
                          type="button"
                          onClick={() => commitDoc(insertRowAt(doc, safeActive.r + activeCellObj.rowSpan))}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus size={12} /> Row Below
                        </button>
                        <button
                          type="button"
                          onClick={() => commitDoc(insertColumnAt(doc, safeActive.c))}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus size={12} /> Col Left
                        </button>
                        <button
                          type="button"
                          onClick={() => commitDoc(insertColumnAt(doc, safeActive.c + activeCellObj.colSpan))}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus size={12} /> Col Right
                        </button>
                        <button
                          type="button"
                          onClick={() => commitDoc(removeRowAt(doc, safeActive.r))}
                          disabled={doc.rows.length <= 1}
                          className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 size={12} /> Del Row
                        </button>
                        <button
                          type="button"
                          onClick={() => commitDoc(removeColumnAt(doc, safeActive.c))}
                          disabled={doc.headers.length <= 1}
                          className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-40 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 size={12} /> Del Col
                        </button>
                      </div>

                      <div className="grid grid-cols-4 gap-1 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => handleMoveRow(safeActive.r, "up")}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center justify-center gap-0.5 cursor-pointer"
                        >
                          <ChevronUp size={12} /> Row
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveRow(safeActive.r, "down")}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center justify-center gap-0.5 cursor-pointer"
                        >
                          <ChevronDown size={12} /> Row
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveCol(safeActive.c, "left")}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center justify-center gap-0.5 cursor-pointer"
                        >
                          <ChevronLeft size={12} /> Col
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveCol(safeActive.c, "right")}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center justify-center gap-0.5 cursor-pointer"
                        >
                          <ChevronRight size={12} /> Col
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 text-center py-4">
                      Click any cell in the grid to edit, merge, or configure column widths. Shift+Click selects a 2D range.
                    </div>
                  )}
                </div>
              </>
            )}

            {/* TAB 2: STYLE, RESPONSIVE MODES & CUSTOM COLORS */}
            {sidebarTab === "design" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">Responsive Mobile Strategy</label>
                  <select
                    value={doc.style.responsiveMode}
                    onChange={(e) => updateStyle({ responsiveMode: e.target.value as ResponsiveMode })}
                    className="w-full p-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="standard">Standard (Horizontal Scroll Wrapper)</option>
                    <option value="scrollable">Fixed-Height Scroll + Sticky Header</option>
                    <option value="stacked">Stacked Mobile Rows (data-label @media)</option>
                    <option value="card">Mobile Card Layout (data-label Cards)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Border Style</label>
                    <select
                      value={doc.style.borderStyle}
                      onChange={(e) => updateStyle({ borderStyle: e.target.value as BorderStyle })}
                      className="w-full p-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      <option value="all">All Gridlines</option>
                      <option value="horizontal">Horizontal Only</option>
                      <option value="vertical">Vertical Only</option>
                      <option value="outline">Outer Outline</option>
                      <option value="none">Borderless</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Cell Density</label>
                    <select
                      value={doc.style.paddingSize}
                      onChange={(e) => updateStyle({ paddingSize: e.target.value as PaddingSize })}
                      className="w-full p-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      <option value="compact">Compact</option>
                      <option value="comfortable">Comfortable</option>
                      <option value="spacious">Spacious</option>
                    </select>
                  </div>
                </div>

                {/* Previously missing Font Size, Font Weight & Shadow UI controls! */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Font Size</label>
                    <select
                      value={doc.style.fontSize}
                      onChange={(e) => updateStyle({ fontSize: e.target.value as FontSize })}
                      className="w-full p-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      <option value="xs">XS (12px)</option>
                      <option value="sm">SM (14px)</option>
                      <option value="base">Base (15px)</option>
                      <option value="lg">LG (18px)</option>
                      <option value="xl">XL (20px)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Weight</label>
                    <select
                      value={doc.style.fontWeight}
                      onChange={(e) => updateStyle({ fontWeight: e.target.value as FontWeight })}
                      className="w-full p-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      <option value="normal">Normal</option>
                      <option value="medium">Medium</option>
                      <option value="semibold">Semibold</option>
                      <option value="bold">Bold</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Shadow</label>
                    <select
                      value={doc.style.shadowType}
                      onChange={(e) => updateStyle({ shadowType: e.target.value as ShadowType })}
                      className="w-full p-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      <option value="none">None</option>
                      <option value="sm">Small</option>
                      <option value="md">Medium</option>
                      <option value="lg">Large</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Default Align</label>
                    <div className="grid grid-cols-3 gap-1">
                      {(["left", "center", "right"] as TextAlign[]).map((al) => (
                        <button
                          key={al}
                          type="button"
                          onClick={() => updateStyle({ alignment: al })}
                          className={`py-1.5 rounded-lg border text-[11px] font-bold capitalize cursor-pointer ${
                            doc.style.alignment === al
                              ? "border-emerald-600 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400"
                              : "border-slate-200 dark:border-slate-700 text-slate-500"
                          }`}
                        >
                          {al}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Zebra Stripes</label>
                    <div className="grid grid-cols-3 gap-1">
                      {(["none", "odd", "even"] as ZebraStriping[]).map((z) => (
                        <button
                          key={z}
                          type="button"
                          onClick={() => updateStyle({ zebraStriping: z })}
                          className={`py-1.5 rounded-lg border text-[11px] font-bold capitalize cursor-pointer ${
                            doc.style.zebraStriping === z
                              ? "border-emerald-600 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400"
                              : "border-slate-200 dark:border-slate-700 text-slate-500"
                          }`}
                        >
                          {z}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-semibold pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={doc.style.hoverEffects}
                      onChange={(e) => updateStyle({ hoverEffects: e.target.checked })}
                      className="accent-emerald-600"
                    />
                    Hover highlight
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={doc.style.roundedCorners}
                      onChange={(e) => updateStyle({ roundedCorners: e.target.checked })}
                      className="accent-emerald-600"
                    />
                    Rounded corners
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={doc.style.stickyHeader}
                      onChange={(e) => updateStyle({ stickyHeader: e.target.checked })}
                      className="accent-emerald-600"
                    />
                    Sticky header
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={doc.style.stickyFirstColumn}
                      onChange={(e) => updateStyle({ stickyFirstColumn: e.target.checked })}
                      className="accent-emerald-600"
                    />
                    Sticky 1st col
                  </label>
                </div>

                {/* Custom Hex Colors + Live WCAG Contrast Indicators */}
                <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                      Custom Palette
                    </span>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={doc.style.customColorsEnabled}
                        onChange={(e) => updateStyle({ customColorsEnabled: e.target.checked })}
                        className="accent-emerald-600"
                      />
                      Enable
                    </label>
                  </div>

                  {doc.style.customColorsEnabled && (
                    <>
                      <div className="grid grid-cols-2 gap-2.5 text-[11px] font-semibold">
                        {(
                          [
                            ["Header BG", "headerBgColor"],
                            ["Header Text", "headerTextColor"],
                            ["Row BG", "rowBgColor"],
                            ["Row Text", "rowTextColor"],
                            ["Zebra BG", "altRowBgColor"],
                            ["Border", "borderColor"],
                          ] as const
                        ).map(([label, key]) => (
                          <div key={key}>
                            <label className="block text-slate-500 mb-0.5">{label}</label>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="color"
                                value={doc.style[key]}
                                onChange={(e) => updateStyle({ [key]: e.target.value })}
                                className="w-7 h-7 rounded border-0 p-0 cursor-pointer"
                              />
                              <input
                                type="text"
                                value={doc.style[key]}
                                onChange={(e) => updateStyle({ [key]: e.target.value })}
                                className="w-full px-1.5 py-1 text-[11px] font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                        {headerContrast !== null && (
                          <span
                            className={`px-2 py-0.5 rounded-md ${
                              headerContrast >= 4.5
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                : "bg-red-500/15 text-red-700 dark:text-red-400"
                            }`}
                          >
                            Header {headerContrast.toFixed(2)}:1 {headerContrast >= 4.5 ? "AA" : "Low"}
                          </span>
                        )}
                        {bodyContrast !== null && (
                          <span
                            className={`px-2 py-0.5 rounded-md ${
                              bodyContrast >= 4.5
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                : "bg-red-500/15 text-red-700 dark:text-red-400"
                            }`}
                          >
                            Body {bodyContrast.toFixed(2)}:1 {bodyContrast >= 4.5 ? "AA" : "Low"}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: LIVE WCAG 2.1 LINTER & SAVED DRAFTS */}
            {sidebarTab === "a11y" && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    WCAG 2.1 Accessibility &amp; Contrast Audit
                  </div>
                  {a11yIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex gap-2.5"
                    >
                      {issue.severity === "pass" ? (
                        <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
                      ) : issue.severity === "warn" ? (
                        <AlertTriangle size={15} className="text-amber-500 shrink-0 mt-0.5" />
                      ) : issue.severity === "fail" ? (
                        <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
                      ) : (
                        <Info size={15} className="text-sky-500 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">{issue.title}</span>
                          {issue.badge && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                              {issue.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{issue.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wide text-slate-500">Saved Local Drafts</div>
                  <form onSubmit={handleSaveProject} className="flex gap-1.5">
                    <input
                      type="text"
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      placeholder="Draft name..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-500"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Save size={13} /> Save
                    </button>
                  </form>

                  {savedProjects.length > 0 ? (
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {savedProjects.map((proj) => (
                        <div
                          key={proj.id}
                          className="flex items-center justify-between p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="text-xs font-bold truncate">{proj.name}</div>
                            <div className="text-[10px] text-slate-400">{proj.updatedAt}</div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                commitDoc(proj.doc);
                                showNotice("success", `Restored draft "${proj.name}".`);
                              }}
                              className="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-emerald-600 cursor-pointer"
                            >
                              Load
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(proj.id)}
                              aria-label={`Delete ${proj.name}`}
                              className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Current table auto-saves automatically. Save named snapshots here to switch between multiple tables.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT CANVAS & CODE OUTPUT */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Interactive Editor / Live Preview / Search Simulator Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            {/* Canvas Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="inline-flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800 gap-1">
                <button
                  type="button"
                  onClick={() => setCanvasMode("edit")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    canvasMode === "edit"
                      ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Grid3X3 size={13} /> Visual Grid Editor
                </button>
                <button
                  type="button"
                  onClick={() => setCanvasMode("preview")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    canvasMode === "preview"
                      ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Eye size={13} /> Live Responsive Preview
                </button>
                <button
                  type="button"
                  onClick={() => setCanvasMode("simulator")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    canvasMode === "simulator"
                      ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Search size={13} /> Search &amp; Sort Test
                </button>
              </div>

              {canvasMode === "preview" && (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
                    {(["desktop", "tablet", "mobile"] as const).map((dev) => (
                      <button
                        key={dev}
                        type="button"
                        onClick={() => setPreviewDevice(dev)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                          previewDevice === dev
                            ? "bg-white dark:bg-slate-800 text-emerald-600 shadow-xs"
                            : "text-slate-500"
                        }`}
                      >
                        {dev === "desktop" && <Monitor size={13} />}
                        {dev === "tablet" && <Tablet size={13} />}
                        {dev === "mobile" && <Smartphone size={13} />}
                        <span className="capitalize hidden sm:inline">{dev}</span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewDarkBackdrop((d) => !d)}
                    title="Toggle preview canvas backdrop"
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-emerald-600 cursor-pointer"
                  >
                    {previewDarkBackdrop ? <Sun size={14} /> : <Moon size={14} />}
                  </button>
                </div>
              )}
            </div>

            {/* VIEW 1: SPREADSHEET-GRADE VISUAL GRID EDITOR */}
            {canvasMode === "edit" && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>
                    Click cells to edit · <strong>Shift+Click</strong> two cells to select a 2D merge range ·{" "}
                    <strong>Ctrl+V</strong> pastes straight from Excel / Google Sheets.
                  </span>
                  {hasMultiCellSelection && (
                    <button
                      type="button"
                      onClick={handleMergeSelection}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Merge size={12} /> Merge Selection
                    </button>
                  )}
                </div>

                <div
                  className={`w-full overflow-x-auto bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 ${
                    doc.style.responsiveMode === "scrollable" ? "max-h-[420px] overflow-y-auto" : ""
                  }`}
                >
                  <div
                    className={`w-full bg-white dark:bg-slate-900 ${doc.style.roundedCorners ? "rounded-xl" : ""} ${canvasShadowClass}`}
                    style={{
                      border:
                        doc.style.borderStyle === "outline" || doc.style.borderStyle === "all"
                          ? `1px solid ${doc.style.customColorsEnabled ? doc.style.borderColor : "#cbd5e1"}`
                          : "none",
                    }}
                  >
                    <table className={`w-full border-collapse ${canvasFontClass} ${canvasWeightClass}`}>
                      {doc.style.tableCaption.trim() && (
                        <caption className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/70">
                          {doc.style.tableCaption}
                        </caption>
                      )}

                      {doc.style.showHeader && (
                        <thead
                          style={
                            doc.style.customColorsEnabled
                              ? { backgroundColor: doc.style.headerBgColor, color: doc.style.headerTextColor }
                              : undefined
                          }
                          className={`text-xs uppercase font-bold ${
                            !doc.style.customColorsEnabled
                              ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                              : ""
                          }`}
                        >
                          <tr>
                            {doc.headers.map((h, hIdx) => {
                              const colAlign = h.align || doc.style.alignment;
                              return (
                                <th
                                  key={h.id}
                                  scope="col"
                                  style={{
                                    padding: canvasPaddingStyle,
                                    textAlign: colAlign,
                                    width: h.width || undefined,
                                    border:
                                      doc.style.borderStyle === "all"
                                        ? `1px solid ${doc.style.customColorsEnabled ? doc.style.borderColor : "#cbd5e1"}`
                                        : undefined,
                                    borderBottom:
                                      doc.style.borderStyle !== "none" && doc.style.borderStyle !== "outline"
                                        ? `2px solid ${doc.style.customColorsEnabled ? doc.style.borderColor : "#cbd5e1"}`
                                        : undefined,
                                  }}
                                  className="relative group min-w-[110px]"
                                >
                                  <input
                                    type="text"
                                    value={h.text}
                                    onChange={(e) => handleHeaderEdit(hIdx, e.target.value)}
                                    style={{ textAlign: colAlign }}
                                    className="w-full bg-transparent font-bold border-0 focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded px-1 py-0.5 text-inherit uppercase tracking-wide"
                                  />
                                  <div className="absolute -top-2.5 right-1 hidden group-hover:flex items-center gap-0.5 bg-slate-900 text-white rounded-md shadow px-1 py-0.5 z-20">
                                    <button
                                      type="button"
                                      onClick={() => handleMoveCol(hIdx, "left")}
                                      title="Move column left"
                                      className="p-0.5 hover:text-emerald-400 cursor-pointer"
                                    >
                                      <ChevronLeft size={11} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => commitDoc(insertColumnAt(doc, hIdx + 1))}
                                      title="Insert column right"
                                      className="p-0.5 hover:text-emerald-400 cursor-pointer"
                                    >
                                      <Plus size={11} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => commitDoc(removeColumnAt(doc, hIdx))}
                                      title="Delete column"
                                      className="p-0.5 hover:text-red-400 cursor-pointer"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleMoveCol(hIdx, "right")}
                                      title="Move column right"
                                      className="p-0.5 hover:text-emerald-400 cursor-pointer"
                                    >
                                      <ChevronRight size={11} />
                                    </button>
                                  </div>
                                </th>
                              );
                            })}
                          </tr>
                        </thead>
                      )}

                      <tbody>
                        {doc.rows.map((row, rIdx) => {
                          const isAlt =
                            (doc.style.zebraStriping === "odd" && rIdx % 2 === 1) ||
                            (doc.style.zebraStriping === "even" && rIdx % 2 === 0);
                          return (
                            <tr
                              key={row.id}
                              style={
                                doc.style.customColorsEnabled
                                  ? {
                                      backgroundColor: isAlt ? doc.style.altRowBgColor : doc.style.rowBgColor,
                                      color: doc.style.rowTextColor,
                                    }
                                  : undefined
                              }
                              className={`transition-colors ${
                                !doc.style.customColorsEnabled
                                  ? isAlt
                                    ? "bg-slate-50/70 dark:bg-slate-800/30"
                                    : "bg-white dark:bg-slate-900"
                                  : ""
                              } ${doc.style.hoverEffects ? "hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20" : ""}`}
                            >
                              {row.cells.map((cell, cIdx) => {
                                if (cell.isMerged) return null;
                                const colAlign = doc.headers[cIdx]?.align || doc.style.alignment;
                                const isActive = safeActive?.r === rIdx && safeActive?.c === cIdx;
                                const inRange = Boolean(
                                  activeRange &&
                                    rIdx >= activeRange.r1 &&
                                    rIdx <= activeRange.r2 &&
                                    cIdx >= activeRange.c1 &&
                                    cIdx <= activeRange.c2
                                );
                                const bCol = doc.style.customColorsEnabled ? doc.style.borderColor : "#cbd5e1";

                                return (
                                  <td
                                    key={cell.id}
                                    colSpan={cell.colSpan}
                                    rowSpan={cell.rowSpan}
                                    onClick={(e) => {
                                      if (e.shiftKey && safeActive) {
                                        setSelectionEnd({ r: rIdx, c: cIdx });
                                      } else {
                                        setActiveCell({ r: rIdx, c: cIdx });
                                        setSelectionEnd(null);
                                      }
                                    }}
                                    style={{
                                      padding: canvasPaddingStyle,
                                      textAlign: colAlign,
                                      border: doc.style.borderStyle === "all" ? `1px solid ${bCol}` : undefined,
                                      borderBottom:
                                        doc.style.borderStyle === "horizontal" ? `1px solid ${bCol}` : undefined,
                                      borderLeft:
                                        doc.style.borderStyle === "vertical" && cIdx > 0 ? `1px solid ${bCol}` : undefined,
                                      borderRight:
                                        doc.style.borderStyle === "vertical" && cIdx < doc.headers.length - 1
                                          ? `1px solid ${bCol}`
                                          : undefined,
                                    }}
                                    className={`relative cursor-pointer ${
                                      isActive
                                        ? "ring-2 ring-inset ring-emerald-600 bg-emerald-500/10"
                                        : inRange
                                          ? "ring-1 ring-inset ring-emerald-500/70 bg-emerald-500/8"
                                          : ""
                                    }`}
                                  >
                                    <input
                                      type="text"
                                      value={cell.content}
                                      onChange={(e) => handleCellEdit(rIdx, cIdx, e.target.value)}
                                      onPaste={(e) => handleCellPaste(rIdx, cIdx, e)}
                                      style={{ textAlign: colAlign }}
                                      className="w-full bg-transparent border-0 focus:outline-none text-inherit"
                                    />
                                    {(cell.colSpan > 1 || cell.rowSpan > 1) && (
                                      <span className="absolute top-0.5 right-1 text-[9px] font-mono font-bold text-emerald-600 dark:text-emerald-400 pointer-events-none">
                                        {cell.rowSpan}&times;{cell.colSpan}
                                      </span>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>

                      {/* Genuine semantic editable <tfoot> (replaces old invalid duplicate <thead>!) */}
                      {doc.style.showFooter && (
                        <tfoot
                          style={
                            doc.style.customColorsEnabled
                              ? { backgroundColor: doc.style.headerBgColor, color: doc.style.headerTextColor }
                              : undefined
                          }
                          className={`font-bold border-t-2 border-slate-300 dark:border-slate-700 ${
                            !doc.style.customColorsEnabled
                              ? "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                              : ""
                          }`}
                        >
                          <tr>
                            {doc.headers.map((h, cIdx) => {
                              const colAlign = h.align || doc.style.alignment;
                              return (
                                <td
                                  key={`foot-${h.id}`}
                                  style={{
                                    padding: canvasPaddingStyle,
                                    textAlign: colAlign,
                                    border:
                                      doc.style.borderStyle === "all"
                                        ? `1px solid ${doc.style.customColorsEnabled ? doc.style.borderColor : "#cbd5e1"}`
                                        : undefined,
                                  }}
                                >
                                  <input
                                    type="text"
                                    value={doc.footerCells[cIdx] ?? ""}
                                    onChange={(e) => handleFooterEdit(cIdx, e.target.value)}
                                    placeholder="Footer..."
                                    style={{ textAlign: colAlign }}
                                    className="w-full bg-transparent font-bold border-0 focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded px-1 text-inherit"
                                  />
                                </td>
                              );
                            })}
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 2: TRUE RENDERED RESPONSIVE PREVIEW (<iframe srcDoc> — REAL @MEDIA!) */}
            {canvasMode === "preview" && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Isolated <code>&lt;iframe srcDoc&gt;</code> rendering your exact compiled HTML + CSS. Mode:{" "}
                    <strong className="text-emerald-600 dark:text-emerald-400 capitalize">
                      {doc.style.responsiveMode}
                    </strong>
                  </span>
                  <span className="font-mono text-[11px]">
                    Viewport: {previewDevice === "mobile" ? "375px" : previewDevice === "tablet" ? "768px" : "100%"}
                  </span>
                </div>
                <div className="w-full overflow-x-auto flex justify-center bg-slate-100 dark:bg-slate-950 p-3 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div
                    style={{
                      width: previewDevice === "mobile" ? "375px" : previewDevice === "tablet" ? "768px" : "100%",
                      transition: "width 0.25s ease",
                    }}
                    className="shrink-0 rounded-xl overflow-hidden border-2 border-slate-300 dark:border-slate-700 shadow-lg bg-white"
                  >
                    <iframe
                      title="Live Responsive HTML Table Preview"
                      srcDoc={livePreviewSrcDoc}
                      sandbox="allow-same-origin"
                      className="w-full h-[420px] border-none block"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 3: INTERACTIVE SEARCH / STRICT NUMERIC SORT / PAGINATION SIMULATOR */}
            {canvasMode === "simulator" && (
              <div className="space-y-3">
                {hasVerticalMerges && (
                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                    <AlertTriangle size={14} />
                    Sorting is paused while vertical row spans (rowSpan &gt; 1) are active so merged rows stay intact.
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                  <div className="sm:col-span-6 relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={simSearch}
                      onChange={(e) => {
                        setSimSearch(e.target.value);
                        setSimPage(1);
                      }}
                      placeholder="Filter rows..."
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      disabled={hasVerticalMerges}
                      value={simSortCol !== null ? simSortCol : ""}
                      onChange={(e) => setSimSortCol(e.target.value === "" ? null : Number(e.target.value))}
                      className="w-full p-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 disabled:opacity-40"
                    >
                      <option value="">Sort: None</option>
                      {doc.headers.map((h, idx) => (
                        <option key={h.id} value={idx}>
                          {h.text || `Column ${idx + 1}`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3 flex justify-end">
                    <button
                      type="button"
                      disabled={simSortCol === null || hasVerticalMerges}
                      onClick={() => setSimSortAsc((a) => !a)}
                      className="w-full sm:w-auto px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center justify-center gap-1 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUpDown size={13} /> {simSortAsc ? "Asc" : "Desc"}
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-100 dark:bg-slate-800 font-bold text-slate-600 dark:text-slate-200">
                      <tr>
                        {doc.headers.map((h) => (
                          <th key={h.id} className="px-3 py-2.5 border-b border-slate-200 dark:border-slate-700">
                            {h.text}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {simPageRows.length > 0 ? (
                        simPageRows.map((row) => (
                          <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            {row.cells.map((cell) =>
                              cell.isMerged ? null : (
                                <td key={cell.id} colSpan={cell.colSpan} rowSpan={cell.rowSpan} className="px-3 py-2.5">
                                  {cell.content || <span className="text-slate-400 italic">Empty</span>}
                                </td>
                              )
                            )}
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={doc.headers.length} className="px-3 py-6 text-center text-slate-400 italic">
                            No rows match &ldquo;{simSearch}&rdquo;.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {simMaxPages > 1 && (
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Showing {(clampedSimPage - 1) * simPerPage + 1}–
                      {Math.min(clampedSimPage * simPerPage, simFilteredRows.length)} of {simFilteredRows.length} rows
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={clampedSimPage <= 1}
                        onClick={() => setSimPage((p) => Math.max(1, p - 1))}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        Prev
                      </button>
                      <span className="font-mono font-bold">
                        {clampedSimPage}/{simMaxPages}
                      </span>
                      <button
                        type="button"
                        disabled={clampedSimPage >= simMaxPages}
                        onClick={() => setSimPage((p) => Math.min(simMaxPages, p + 1))}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 8-Target Production Code Output Studio */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl shadow-lg overflow-hidden flex flex-col">
            <div className="bg-slate-900 border-b border-slate-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1 overflow-x-auto">
                {(
                  [
                    ["html", "HTML + CSS"],
                    ["tailwind", "Tailwind"],
                    ["jsx", "React TSX"],
                    ["bootstrap", "Bootstrap 5"],
                    ["divgrid", "ARIA Div Grid"],
                    ["markdown", "Markdown"],
                    ["csv", "CSV"],
                    ["json", "JSON"],
                  ] as const
                ).map(([tabKey, label]) => (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setActiveTab(tabKey)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all shrink-0 cursor-pointer ${
                      activeTab === tabKey
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCode}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download size={13} /> Download
                </button>
              </div>
            </div>

            {/* Contextual Compiler Sub-Options */}
            <div className="bg-slate-900/60 border-b border-slate-800/80 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1 font-mono text-slate-300">
                  <Code2 size={12} className="text-emerald-400" />
                  {compiledLines} lines · {compiledKb} KB
                </span>
                {activeTab === "html" && (
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={htmlInlineOnly}
                      onChange={(e) => setHtmlInlineOnly(e.target.checked)}
                      className="accent-emerald-500"
                    />
                    Inline-Styles Only (Email / CMS safe)
                  </label>
                )}
                {activeTab === "jsx" && (
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={interactiveReact}
                      onChange={(e) => setInteractiveReact(e.target.checked)}
                      className="accent-emerald-500"
                    />
                    Include Search + Sort State (Interactive TSX)
                  </label>
                )}
                {activeTab === "json" && (
                  <div className="flex items-center gap-2 text-slate-300">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        checked={jsonFormat === "objects"}
                        onChange={() => setJsonFormat("objects")}
                        className="accent-emerald-500"
                      />
                      Objects
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        checked={jsonFormat === "matrix"}
                        onChange={() => setJsonFormat("matrix")}
                        className="accent-emerald-500"
                      />
                      2D Matrix
                    </label>
                  </div>
                )}
                {activeTab === "csv" && (
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={csvFormulaSafe}
                      onChange={(e) => setCsvFormulaSafe(e.target.checked)}
                      className="accent-emerald-500"
                    />
                    Spreadsheet Formula-Safe (=, +, @ guard)
                  </label>
                )}
              </div>
              <span className="text-[10px] text-emerald-400 font-semibold">XSS-Escaped Output</span>
            </div>

            <div className="w-full h-[380px] p-4 overflow-auto font-mono text-xs text-emerald-100/90 bg-slate-950">
              <pre className="whitespace-pre-wrap break-words select-all">
                <code>{compiledCode}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* UNIVERSAL IMPORT MODAL (Paste + File Upload + Drag & Drop) */}
      {isImportOpen && (
        <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-950 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <FileSpreadsheet className="text-emerald-600" size={17} />
                Import CSV, TSV (Excel/Sheets), JSON, Markdown, or HTML &lt;table&gt;
              </h4>
              <button
                type="button"
                onClick={() => setIsImportOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Drag & Drop / File Upload Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(true);
                }}
                onDragLeave={() => setIsDraggingFile(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleImportFile(file);
                }}
                className={`p-4 rounded-xl border-2 border-dashed text-center transition-colors ${
                  isDraggingFile
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30"
                    : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.tsv,.json,.md,.txt,.html,.htm"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImportFile(file);
                    e.target.value = "";
                  }}
                />
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <Upload size={15} className="text-emerald-600" />
                  <span>Drop a .csv, .tsv, .json, .md, or .html file here, or</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-bold text-emerald-600 hover:underline cursor-pointer"
                  >
                    Browse File
                  </button>
                </div>
              </div>

              {/* Quick Sample Format Buttons */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-500 font-semibold">Try sample:</span>
                <button
                  type="button"
                  onClick={() =>
                    setImportText(
                      `Region,Q1 Revenue,Q2 Revenue,Growth\n"North America","$120,000","$145,500","+21.3%"\n"Europe; EMEA","$88,400","$96,200","+8.8%"`
                    )
                  }
                  className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 hover:border-emerald-500 cursor-pointer"
                >
                  Quoted CSV
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setImportText(
                      JSON.stringify(
                        [
                          { Service: "Workers", Tier: "Free", Latency: "12ms" },
                          { Service: "Pages", Tier: "Free", Bandwidth: "Unlimited" },
                        ],
                        null,
                        2
                      )
                    )
                  }
                  className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 hover:border-emerald-500 cursor-pointer"
                >
                  Sparse JSON
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setImportText(
                      `| Plan | Price | SLA |\n| :--- | ---: | :---: |\n| Starter | $0 | 99.5% |\n| Pro | $29 | 99.9% |`
                    )
                  }
                  className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 hover:border-emerald-500 cursor-pointer"
                >
                  Markdown Table
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setImportText(
                      `<table><caption>Imported HTML</caption><thead><tr><th>Team</th><th>Q1</th><th>Q2</th></tr></thead><tbody><tr><td>Core</td><td colspan="2">Unified Launch</td></tr><tr><td>Growth</td><td>$45k</td><td>$62k</td></tr></tbody></table>`
                    )
                  }
                  className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 hover:border-emerald-500 cursor-pointer"
                >
                  HTML &lt;table&gt;
                </button>
              </div>

              <textarea
                rows={8}
                value={importText}
                onChange={(e) => {
                  setImportText(e.target.value);
                  if (importError) setImportError(null);
                }}
                placeholder="Paste CSV, Excel/Google Sheets cells, JSON array, Markdown table, or HTML <table>..."
                className="w-full p-3 font-mono text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 outline-none focus:border-emerald-500"
              />

              {importError && (
                <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                  <AlertCircle size={14} /> {importError}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsImportOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  disabled={!importText.trim()}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                >
                  Import Into Grid
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
