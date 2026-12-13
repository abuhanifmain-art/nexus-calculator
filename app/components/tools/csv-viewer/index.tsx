'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Upload,
  Copy,
  Download,
  Trash2,
  Search,
  Table as TableIcon,
  BarChart3,
  FileJson,
  FileText,
  CheckCircle,
  AlertTriangle,
  ChevronDown,
  Settings2,
  Code2,
  WrapText,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  LayoutGrid,
  CheckSquare,
  Sparkles,
  ClipboardCheck,
  ArrowLeft,
  ArrowRight,
  CaseSensitive,
  Plus,
  Undo2,
  Redo2,
  X,
  Wand2,
  FileSpreadsheet,
  RefreshCw,
} from 'lucide-react';
import {
  parseCSV,
  analyzeCSV,
  validateCSV,
  csvToJson,
  jsonToCsv,
  exportCSV,
  exportTSV,
  exportTXT,
  exportMarkdown,
  exportSQL,
  copyToClipboard,
  downloadFile,
  buildColumnInfo,
  sortRowEntries,
  filterRowEntries,
  searchEntries,
  deduplicateRows,
  removeEmptyRows,
  trimAllCells,
  fixMissingAndDuplicateHeaders,
  ValidationError,
  ColumnInfo,
  CSVAnalytics,
  SearchResult,
  SortConfig,
  FilterConfig,
  FilterOperator,
  RowEntry,
  SAMPLE_DATASETS,
} from './utils';
import { AnalyticsChartPanel } from './AnalyticsChartPanel';

interface HistorySnapshot {
  headers: string[];
  rows: string[][];
}

const LOCAL_STORAGE_KEY = 'csv_viewer_input';
const MAX_AUTOSAVE_CHARS = 1_500_000; // ~1.5 MB safe guard (avoids 5 MB QuotaExceededError)
const ROW_HEIGHT = 36;
const OVERSCAN = 14;

const SAMPLE_JSON = `[
  { "id": 101, "name": "Alice Chen", "plan": "Pro", "mrr": 99, "active": true, "meta": { "country": "US", "seats": 5 } },
  { "id": 102, "name": "Marcus Weber", "plan": "Enterprise", "mrr": 499, "active": true, "meta": { "country": "DE", "seats": 25 } },
  { "id": 103, "name": "Sofia Rossi", "plan": "Starter", "mrr": 29, "active": false, "meta": { "country": "IT", "seats": 1 } }
]`;

const FILTER_OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: 'contains', label: 'Contains' },
  { value: 'notContains', label: 'Does not contain' },
  { value: 'equals', label: 'Equals' },
  { value: 'startsWith', label: 'Starts with' },
  { value: 'gt', label: '> Greater than' },
  { value: 'gte', label: '>= Greater or equal' },
  { value: 'lt', label: '< Less than' },
  { value: 'lte', label: '<= Less or equal' },
  { value: 'between', label: 'Between (min..max)' },
  { value: 'empty', label: 'Is empty' },
  { value: 'notEmpty', label: 'Is not empty' },
  { value: 'regex', label: 'Regex match' },
];

export function CsvViewerTool() {
  // Core Data State
  const [rawText, setRawText] = useState<string>('');
  const [rawBuffer, setRawBuffer] = useState<ArrayBuffer | null>(null);
  const [fileName, setFileName] = useState<string>('dataset');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [parseErrors, setParseErrors] = useState<ValidationError[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [detectedDelimiter, setDetectedDelimiter] = useState<string>(',');
  const [lineEnding, setLineEnding] = useState<'CRLF' | 'LF' | 'CR' | 'mixed'>('LF');
  const [rawByteLength, setRawByteLength] = useState<number>(0);
  const [parseMs, setParseMs] = useState<number | null>(null);

  // Parse Options
  const [delimiterOption, setDelimiterOption] = useState<string>('auto');
  const [encoding, setEncoding] = useState<string>('utf-8');
  const [hasHeader, setHasHeader] = useState<boolean>(true);

  // UI & Tab State
  const [activeTab, setActiveTab] = useState<
    'viewer' | 'analytics' | 'csv2json' | 'json2csv' | 'raw' | 'validation'
  >('viewer');
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Popover Menus (click-toggled + outside-click dismissed!)
  const [openMenu, setOpenMenu] = useState<'samples' | 'columns' | 'export' | 'options' | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Table Controls
  const [sortConfig, setSortConfig] = useState<SortConfig[]>([]);
  const [filterQuery, setFilterQuery] = useState('');
  const [columnFilters, setColumnFilters] = useState<FilterConfig[]>([]);
  const [showFilterBuilder, setShowFilterBuilder] = useState(false);
  const [wordWrap, setWordWrap] = useState(false);
  const [exportFilteredOnly, setExportFilteredOnly] = useState(true);
  const [exportFormulaSafe, setExportFormulaSafe] = useState(true);

  // Inline Cell & Header Editing
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editingHeaderCol, setEditingHeaderCol] = useState<number | null>(null);
  const [editHeaderValue, setEditHeaderValue] = useState('');

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [currentSearchIdx, setCurrentSearchIdx] = useState(-1);

  // Conversion Tabs State
  const [convertFormat, setConvertFormat] = useState<'json-typed' | 'json-raw' | 'ndjson' | 'sql' | 'markdown'>('json-typed');
  const [jsonInput, setJsonInput] = useState<string>('');
  const [flattenNestedJson, setFlattenNestedJson] = useState<boolean>(true);
  const [rawDraft, setRawDraft] = useState<string>('');
  const [dedupeColIdx, setDedupeColIdx] = useState<number>(-1);

  // Undo / Redo History (single atomic state — React 19 StrictMode clean)
  const [historyState, setHistoryState] = useState<{ items: HistorySnapshot[]; index: number }>({
    items: [],
    index: -1,
  });

  // Virtual Scrolling State
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(560);

  // Worker Ref
  const workerRef = useRef<Worker | null>(null);
  const jobIdRef = useRef<number>(0);

  // Toast helper
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  }, []);

  // Safe localStorage persistence (guards against 5 MB QuotaExceededError)
  const safeSaveLocal = useCallback((text: string) => {
    try {
      if (text.length <= MAX_AUTOSAVE_CHARS) {
        localStorage.setItem(LOCAL_STORAGE_KEY, text);
      } else {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, []);

  // Push structured undo snapshot atomically
  const pushSnapshot = useCallback((nextHeaders: string[], nextRows: string[][]) => {
    setHistoryState((prev) => {
      const sliced = prev.items.slice(0, prev.index + 1);
      sliced.push({ headers: nextHeaders, rows: nextRows });
      if (sliced.length > 25) sliced.shift();
      return { items: sliced, index: sliced.length - 1 };
    });
  }, []);

  // Recalculate derived column info & validation cleanly after any edit or clean action
  const commitDatasetChange = useCallback(
    (
      nextHeaders: string[],
      nextRows: string[][],
      opts?: { saveHistory?: boolean; resetView?: boolean; sourceParseErrors?: ValidationError[]; rawStr?: string }
    ) => {
      const prevVis = new Map(columns.map((c, idx) => [idx, { visible: c.visible, width: c.width }]));
      const nextCols = buildColumnInfo(nextHeaders, nextRows).map((c, idx) => {
        const old = prevVis.get(idx);
        return old && !opts?.resetView ? { ...c, visible: old.visible, width: old.width } : c;
      });
      const pErrs = opts?.sourceParseErrors ?? [];
      const nextValErrors = validateCSV(nextHeaders, nextRows, pErrs);

      setHeaders(nextHeaders);
      setRows(nextRows);
      setColumns(nextCols);
      setParseErrors(pErrs);
      setValidationErrors(nextValErrors);

      if (opts?.resetView) {
        setSortConfig([]);
        setFilterQuery('');
        setColumnFilters([]);
        setSearchQuery('');
        setCurrentSearchIdx(-1);
        setScrollTop(0);
        if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
      }

      if (opts?.saveHistory !== false) {
        pushSnapshot(nextHeaders, nextRows);
      }

      // Sync raw text & safe localStorage for manageable datasets
      if (opts?.rawStr !== undefined) {
        setRawText(opts.rawStr);
        setRawDraft(opts.rawStr);
        setRawByteLength(opts.rawStr.length);
        safeSaveLocal(opts.rawStr);
      } else if (nextRows.length <= 20000) {
        const serialized = exportCSV(nextHeaders, nextRows, { delimiter: detectedDelimiter, formulaSafe: false });
        setRawText(serialized);
        setRawDraft(serialized);
        setRawByteLength(serialized.length);
        safeSaveLocal(serialized);
      }
    },
    [columns, pushSnapshot, safeSaveLocal, detectedDelimiter]
  );

  // Initialize off-thread CSV Worker
  useEffect(() => {
    const worker = new Worker(
      new URL('../../../workers/csv-analyzer.worker.ts', import.meta.url),
      { type: 'module' }
    );

    worker.onmessage = (e: MessageEvent) => {
      const msg = e.data;
      if (msg.jobId !== jobIdRef.current) return; // Ignore stale responses

      if (msg.type === 'parsed') {
        const { parsed, columns: nextCols, validationErrors: nextVal, elapsedMs, rawByteLength: bLen, text } = msg;
        setHeaders(parsed.headers);
        setRows(parsed.rows);
        setColumns(nextCols);
        setParseErrors(parsed.errors);
        setValidationErrors(nextVal);
        setDetectedDelimiter(parsed.delimiter);
        setLineEnding(parsed.lineEnding);
        setRawByteLength(bLen);
        setParseMs(elapsedMs);
        setSortConfig([]);
        setFilterQuery('');
        setColumnFilters([]);
        setSearchQuery('');
        setCurrentSearchIdx(-1);
        setScrollTop(0);
        if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;

        if (typeof text === 'string') {
          setRawText(text);
          setRawDraft(text);
          safeSaveLocal(text);
        } else {
          setRawText('');
          setRawDraft('');
        }

        setHistoryState({ items: [{ headers: parsed.headers, rows: parsed.rows }], index: 0 });
        setIsProcessing(false);
      } else if (msg.type === 'error') {
        showToast(msg.error || 'Failed to parse CSV');
        setIsProcessing(false);
      }
    };

    worker.onerror = () => {
      setIsProcessing(false);
      showToast('CSV parser worker encountered an error.');
    };

    workerRef.current = worker;
    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, [safeSaveLocal, showToast]);

  // Run parse in Worker (accepts text OR ArrayBuffer)
  const runWorkerParse = useCallback(
    (payload: { text?: string; buffer?: ArrayBuffer }, overrides?: { delimiter?: string; encoding?: string; hasHeader?: boolean }) => {
      const delim = overrides?.delimiter ?? delimiterOption;
      const enc = overrides?.encoding ?? encoding;
      const hdr = overrides?.hasHeader ?? hasHeader;

      setIsProcessing(true);
      const nextId = ++jobIdRef.current;

      if (workerRef.current) {
        // Clone buffer so we retain rawBuffer in React state for live encoding switches!
        const clonedBuf = payload.buffer ? payload.buffer.slice(0) : undefined;
        workerRef.current.postMessage(
          {
            type: 'parse',
            jobId: nextId,
            text: payload.text,
            buffer: clonedBuf,
            encoding: enc,
            options: { delimiter: delim, hasHeader: hdr },
          },
          clonedBuf ? [clonedBuf] : []
        );
      } else {
        // Synchronous fallback if Worker unavailable
        const txt =
          payload.text ??
          (payload.buffer ? new TextDecoder(enc, { fatal: false }).decode(new Uint8Array(payload.buffer)) : '');
        const parsed = parseCSV(txt, { delimiter: delim, hasHeader: hdr });
        commitDatasetChange(parsed.headers, parsed.rows, {
          resetView: true,
          sourceParseErrors: parsed.errors,
          rawStr: txt,
        });
        setDetectedDelimiter(parsed.delimiter);
        setLineEnding(parsed.lineEnding);
        setIsProcessing(false);
      }
    },
    [delimiterOption, encoding, hasHeader, commitDatasetChange]
  );

  // Restore saved session on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved && saved.trim()) {
        runWorkerParse({ text: saved });
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const onDocDown = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, []);

  // Track viewport height for virtualizer
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.height > 0) setViewportHeight(entry.contentRect.height);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeTab]);

  // Undo / Redo (NEVER hijacks text inputs or textareas!)
  const handleUndo = useCallback(() => {
    if (historyState.index <= 0) return;
    const targetIdx = historyState.index - 1;
    const snap = historyState.items[targetIdx];
    setHistoryState((prev) => ({ ...prev, index: targetIdx }));
    commitDatasetChange(snap.headers, snap.rows, { saveHistory: false });
    showToast('Undid last change');
  }, [historyState, commitDatasetChange, showToast]);

  const handleRedo = useCallback(() => {
    if (historyState.index >= historyState.items.length - 1) return;
    const targetIdx = historyState.index + 1;
    const snap = historyState.items[targetIdx];
    setHistoryState((prev) => ({ ...prev, index: targetIdx }));
    commitDatasetChange(snap.headers, snap.rows, { saveHistory: false });
    showToast('Redid change');
  }, [historyState, commitDatasetChange, showToast]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isEditableTarget =
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          (activeEl as HTMLElement).isContentEditable);
      if (isEditableTarget) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // File Ingest (CSV, TSV, TXT, JSON, AND Excel .xlsx/.xls!)
  const ingestFile = useCallback(
    async (file: File) => {
      const lower = file.name.toLowerCase();
      setFileName(file.name.replace(/\.[^.]+$/, '') || 'dataset');

      if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
        setIsProcessing(true);
        try {
          const XLSX = await import('xlsx');
          const ab = await file.arrayBuffer();
          const wb = XLSX.read(ab, { type: 'array' });
          const firstSheet = wb.Sheets[wb.SheetNames[0]];
          const csvText = XLSX.utils.sheet_to_csv(firstSheet);
          setRawBuffer(null);
          runWorkerParse({ text: csvText }, { delimiter: ',' });
          showToast(`Imported Excel sheet "${wb.SheetNames[0]}"`);
        } catch {
          setIsProcessing(false);
          showToast('Failed to read Excel workbook');
        }
        return;
      }

      if (lower.endsWith('.json')) {
        const text = await file.text();
        const res = jsonToCsv(text, { flattenNested: flattenNestedJson });
        if (res.errors.length === 0) {
          setRawBuffer(null);
          commitDatasetChange(res.headers, res.rows, { resetView: true });
          showToast(`Imported ${res.rows.length.toLocaleString()} JSON rows`);
        } else {
          setJsonInput(text);
          setActiveTab('json2csv');
          showToast(res.errors[0].message);
        }
        return;
      }

      // Raw CSV/TSV/TXT read as ArrayBuffer so encoding switching works live!
      const ab = await file.arrayBuffer();
      setRawBuffer(ab);
      runWorkerParse({ buffer: ab });
      showToast(`Loaded "${file.name}"`);
    },
    [runWorkerParse, flattenNestedJson, commitDatasetChange, showToast]
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void ingestFile(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void ingestFile(file);
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        setRawBuffer(null);
        setFileName('pasted_data');
        runWorkerParse({ text });
        showToast('Pasted from clipboard');
      }
    } catch {
      setActiveTab('raw');
      showToast('Paste directly into the Raw CSV tab (Ctrl+V)');
    }
  };

  const handleClear = () => {
    setRawText('');
    setRawDraft('');
    setRawBuffer(null);
    setHeaders([]);
    setRows([]);
    setColumns([]);
    setParseErrors([]);
    setValidationErrors([]);
    setSortConfig([]);
    setFilterQuery('');
    setColumnFilters([]);
    setSearchQuery('');
    setCurrentSearchIdx(-1);
    setHistoryState({ items: [], index: -1 });
    setParseMs(null);
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast('Workspace cleared');
  };

  // Re-parse on delimiter / encoding / header option change
  const applyParseOptionChange = (next: { delimiter?: string; encoding?: string; hasHeader?: boolean }) => {
    if (next.delimiter !== undefined) setDelimiterOption(next.delimiter);
    if (next.encoding !== undefined) setEncoding(next.encoding);
    if (next.hasHeader !== undefined) setHasHeader(next.hasHeader);

    if (rawBuffer) {
      runWorkerParse({ buffer: rawBuffer }, next);
    } else if (rawText) {
      runWorkerParse({ text: rawText }, next);
    }
  };

  // Analytics derived cleanly
  const analytics: CSVAnalytics = useMemo(
    () => analyzeCSV(headers, rows, columns, rawByteLength || undefined),
    [headers, rows, columns, rawByteLength]
  );

  const visibleColIndices = useMemo(
    () => columns.map((c, idx) => (c.visible ? idx : -1)).filter((i) => i !== -1),
    [columns]
  );

  // Filtered + Sorted Row Entries
  const displayRows: RowEntry[] = useMemo(() => {
    const base: RowEntry[] = rows.map((data, originalIndex) => ({ originalIndex, data }));
    const filtered = filterRowEntries(base, filterQuery, columnFilters);
    return sortRowEntries(filtered, sortConfig);
  }, [rows, filterQuery, columnFilters, sortConfig]);

  // O(1) Search Results & Lookup Set over ACTIVE displayRows & visible columns!
  const searchResults: SearchResult[] = useMemo(
    () => searchEntries(displayRows, visibleColIndices, searchQuery, caseSensitive),
    [displayRows, visibleColIndices, searchQuery, caseSensitive]
  );

  const searchMatchSet = useMemo(() => {
    const s = new Set<string>();
    for (let i = 0; i < searchResults.length; i++) {
      s.add(`${searchResults[i].displayRowIndex}:${searchResults[i].col}`);
    }
    return s;
  }, [searchResults]);

  useEffect(() => {
    setCurrentSearchIdx(searchResults.length > 0 ? 0 : -1);
  }, [searchResults.length, searchQuery, caseSensitive]);

  const scrollToDisplayRow = useCallback((displayRowIdx: number) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const targetTop = Math.max(0, displayRowIdx * ROW_HEIGHT - el.clientHeight / 2 + ROW_HEIGHT);
    el.scrollTo({ top: targetTop, behavior: 'smooth' });
  }, []);

  const navSearch = (dir: 1 | -1) => {
    if (searchResults.length === 0) return;
    let next = currentSearchIdx + dir;
    if (next < 0) next = searchResults.length - 1;
    if (next >= searchResults.length) next = 0;
    setCurrentSearchIdx(next);
    scrollToDisplayRow(searchResults[next].displayRowIndex);
  };

  const jumpToOriginalRow = (originalRowIdx: number) => {
    setActiveTab('viewer');
    const dIdx = displayRows.findIndex((r) => r.originalIndex === originalRowIdx);
    if (dIdx >= 0) {
      setTimeout(() => scrollToDisplayRow(dIdx), 60);
    } else {
      // Row is currently hidden by filters — clear filters and jump!
      setFilterQuery('');
      setColumnFilters([]);
      setTimeout(() => scrollToDisplayRow(originalRowIdx), 80);
    }
  };

  // Multi-Column Sort (Click = 3-state Asc -> Desc -> Clear; Shift+Click = Multi-Column Stack!)
  const handleSort = (colIndex: number, shiftKey: boolean) => {
    setSortConfig((prev) => {
      const existing = prev.find((s) => s.column === colIndex);
      if (!shiftKey) {
        if (!existing) return [{ column: colIndex, direction: 'asc' }];
        if (existing.direction === 'asc') return [{ column: colIndex, direction: 'desc' }];
        return []; // 3rd click clears sort!
      }
      if (!existing) return [...prev, { column: colIndex, direction: 'asc' }];
      if (existing.direction === 'asc') {
        return prev.map((s) => (s.column === colIndex ? { ...s, direction: 'desc' } : s));
      }
      return prev.filter((s) => s.column !== colIndex);
    });
  };

  // Inline Cell Editing (immutably clones row + Escape cancel + Tab navigation!)
  const saveCellEdit = (advanceNext?: 'tab' | 'enter') => {
    if (!editingCell) return;
    const { row: rIdx, col: cIdx } = editingCell;
    const currentVal = rows[rIdx]?.[cIdx] ?? '';
    setEditingCell(null);

    if (editValue !== currentVal) {
      const nextRows = [...rows];
      const clonedRow = [...nextRows[rIdx]];
      clonedRow[cIdx] = editValue;
      nextRows[rIdx] = clonedRow;
      commitDatasetChange(headers, nextRows);
    }

    if (advanceNext === 'tab') {
      const visPos = visibleColIndices.indexOf(cIdx);
      if (visPos >= 0 && visPos + 1 < visibleColIndices.length) {
        const nextCol = visibleColIndices[visPos + 1];
        setEditingCell({ row: rIdx, col: nextCol });
        setEditValue(rows[rIdx]?.[nextCol] ?? '');
      }
    }
  };

  const saveHeaderEdit = () => {
    if (editingHeaderCol === null) return;
    const idx = editingHeaderCol;
    setEditingHeaderCol(null);
    if (editHeaderValue !== headers[idx]) {
      const nextHeaders = [...headers];
      nextHeaders[idx] = editHeaderValue;
      commitDatasetChange(nextHeaders, rows);
    }
  };

  // Row / Column Structural Operations
  const handleAddRow = () => {
    if (headers.length === 0) return;
    const blankRow = new Array<string>(headers.length).fill('');
    const nextRows = [...rows, blankRow];
    commitDatasetChange(headers, nextRows);
    setTimeout(() => scrollToDisplayRow(displayRows.length), 60);
    showToast('Added blank row at bottom');
  };

  const handleDeleteRow = (originalRowIdx: number) => {
    const nextRows = rows.filter((_, i) => i !== originalRowIdx);
    commitDatasetChange(headers, nextRows);
    showToast(`Deleted row ${originalRowIdx + 1}`);
  };

  const handleAddColumn = () => {
    const nextName = `Column_${headers.length + 1}`;
    const nextHeaders = [...headers, nextName];
    const nextRows = rows.map((r) => [...r, '']);
    commitDatasetChange(nextHeaders, nextRows);
    showToast(`Added "${nextName}"`);
  };

  // Column Resizing
  const startColumnResize = (e: React.MouseEvent, colIdx: number) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = columns[colIdx]?.width || 140;

    const onMove = (me: MouseEvent) => {
      const nextW = Math.max(70, Math.min(600, startWidth + (me.clientX - startX)));
      setColumns((prev) => prev.map((c, idx) => (idx === colIdx ? { ...c, width: nextW } : c)));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // 1-Click Data Cleaners
  const handleRemoveDuplicates = (colIdx?: number) => {
    const res = deduplicateRows(rows, colIdx);
    if (res.removed === 0) {
      showToast('No duplicate rows found');
      return;
    }
    commitDatasetChange(headers, res.rows);
    showToast(`Removed ${res.removed.toLocaleString()} duplicate row(s)`);
  };

  const handleRemoveEmptyRows = () => {
    const res = removeEmptyRows(rows);
    if (res.removed === 0) {
      showToast('No empty rows found');
      return;
    }
    commitDatasetChange(headers, res.rows);
    showToast(`Removed ${res.removed.toLocaleString()} empty row(s)`);
  };

  const handleTrimWhitespace = () => {
    const res = trimAllCells(headers, rows);
    if (res.changedCount === 0) {
      showToast('All cells are already trimmed');
      return;
    }
    commitDatasetChange(res.headers, res.rows);
    showToast(`Trimmed whitespace in ${res.changedCount.toLocaleString()} cell(s)`);
  };

  const handleFixHeaders = () => {
    const res = fixMissingAndDuplicateHeaders(headers);
    if (res.fixedCount === 0) {
      showToast('All column headers are clean and unique');
      return;
    }
    commitDatasetChange(res.headers, rows);
    showToast(`Fixed ${res.fixedCount} header name(s)`);
  };

  // Export Target (Filtered & Visible vs Full Dataset)
  const getExportSlice = useCallback(() => {
    if (!exportFilteredOnly) {
      return { expHeaders: headers, expRows: rows, expCols: columns };
    }
    const expCols = visibleColIndices.map((idx) => columns[idx]);
    const expHeaders = visibleColIndices.map((idx) => headers[idx]);
    const expRows = displayRows.map((entry) => visibleColIndices.map((idx) => entry.data[idx] ?? ''));
    return { expHeaders, expRows, expCols };
  }, [exportFilteredOnly, headers, rows, columns, visibleColIndices, displayRows]);

  const handleDownload = async (
    format: 'csv' | 'tsv' | 'json-typed' | 'json-raw' | 'ndjson' | 'sql' | 'markdown' | 'txt' | 'xlsx'
  ) => {
    const { expHeaders, expRows, expCols } = getExportSlice();
    if (expHeaders.length === 0) return;
    setOpenMenu(null);

    if (format === 'xlsx') {
      try {
        const XLSX = await import('xlsx');
        const aoa = [expHeaders, ...expRows];
        const ws = XLSX.utils.aoa_to_sheet(aoa);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Data');
        const outBuf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        downloadFile(
          new Blob([outBuf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
          `${fileName}.xlsx`
        );
        showToast('Exported Excel (.xlsx)');
      } catch {
        showToast('Excel export failed');
      }
      return;
    }

    let content = '';
    let ext = 'txt';
    let mime = 'text/plain';

    switch (format) {
      case 'csv':
        content = exportCSV(expHeaders, expRows, { delimiter: ',', formulaSafe: exportFormulaSafe });
        ext = 'csv';
        mime = 'text/csv';
        break;
      case 'tsv':
        content = exportTSV(expHeaders, expRows, exportFormulaSafe);
        ext = 'tsv';
        mime = 'text/tab-separated-values';
        break;
      case 'json-typed':
        content = csvToJson(expHeaders, expRows, { typed: true, format: 'array' });
        ext = 'json';
        mime = 'application/json';
        break;
      case 'json-raw':
        content = csvToJson(expHeaders, expRows, { typed: false, format: 'array' });
        ext = 'json';
        mime = 'application/json';
        break;
      case 'ndjson':
        content = csvToJson(expHeaders, expRows, { typed: true, format: 'ndjson' });
        ext = 'ndjson';
        mime = 'application/x-ndjson';
        break;
      case 'sql':
        content = exportSQL(expHeaders, expRows, fileName, expCols);
        ext = 'sql';
        mime = 'application/sql';
        break;
      case 'markdown':
        content = exportMarkdown(expHeaders, expRows);
        ext = 'md';
        mime = 'text/markdown';
        break;
      case 'txt':
        content = exportTXT(expHeaders, expRows);
        ext = 'txt';
        mime = 'text/plain';
        break;
    }

    downloadFile(content, `${fileName}.${ext}`, mime);
    showToast(`Exported ${expRows.length.toLocaleString()} rows as ${ext.toUpperCase()}`);
  };

  const handleCopy = async (text: string, key: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
      showToast('Copied to clipboard');
    }
  };

  // Precomputed Conversion Preview (capped at 5,000 rows in UI textarea so 100k-row CSVs stay fast; full download exports ALL rows!)
  const convertedPreview = useMemo(() => {
    if (headers.length === 0) return '';
    const { expHeaders, expRows, expCols } = getExportSlice();
    const previewRows = expRows.slice(0, 2000);
    const truncated = expRows.length > 2000;
    let body = '';
    if (convertFormat === 'json-typed') body = csvToJson(expHeaders, previewRows, { typed: true, format: 'array' });
    else if (convertFormat === 'json-raw') body = csvToJson(expHeaders, previewRows, { typed: false, format: 'array' });
    else if (convertFormat === 'ndjson') body = csvToJson(expHeaders, previewRows, { typed: true, format: 'ndjson' });
    else if (convertFormat === 'sql') body = exportSQL(expHeaders, previewRows, fileName, expCols);
    else body = exportMarkdown(expHeaders, previewRows);
    return truncated
      ? `${body}\n\n/* Preview capped at 2,000 rows for speed — click Download to export all ${expRows.length.toLocaleString()} rows. */`
      : body;
  }, [headers.length, getExportSlice, convertFormat, fileName]);

  // JSON -> CSV live preview
  const jsonToCsvParsed = useMemo(() => {
    if (!jsonInput.trim()) return null;
    return jsonToCsv(jsonInput, { flattenNested: flattenNestedJson });
  }, [jsonInput, flattenNestedJson]);

  // Virtual Window Slice Math
  const totalDisplayCount = displayRows.length;
  const useVirtualWindow = !wordWrap && totalDisplayCount > 80;
  const startRowIdx = useVirtualWindow
    ? Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN)
    : 0;
  const visibleRowCount = Math.ceil(viewportHeight / ROW_HEIGHT) + OVERSCAN * 2;
  const endRowIdx = useVirtualWindow
    ? Math.min(totalDisplayCount, startRowIdx + visibleRowCount)
    : Math.min(totalDisplayCount, 1500); // If wordWrap is ON for huge files, cap visible DOM rows at 1500 safely

  const topSpacerHeight = useVirtualWindow ? startRowIdx * ROW_HEIGHT : 0;
  const bottomSpacerHeight = useVirtualWindow
    ? Math.max(0, (totalDisplayCount - endRowIdx) * ROW_HEIGHT)
    : 0;
  const windowedRows = displayRows.slice(startRowIdx, endRowIdx);

  const currentMatch = currentSearchIdx >= 0 ? searchResults[currentSearchIdx] : null;
  const activeFilterCount =
    columnFilters.filter((f) => f.operator === 'empty' || f.operator === 'notEmpty' || f.value.trim() !== '').length +
    (filterQuery.trim() ? 1 : 0);

  return (
    <div
      className="w-full flex flex-col gap-4 relative"
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
    >
      {/* Full-Workspace Drag Overlay */}
      {dragActive && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-6 pointer-events-none">
          <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-[#518231] rounded-2xl p-10 text-center shadow-2xl max-w-md">
            <Upload className="mx-auto text-[#518231] mb-3" size={44} />
            <div className="text-lg font-extrabold text-slate-900 dark:text-white">
              Drop CSV, TSV, Excel (.xlsx), or JSON file
            </div>
            <p className="text-xs text-slate-500 mt-1">100% client-side parsing — your data never leaves your browser.</p>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-4 py-2.5 bg-[#518231] text-white rounded-xl shadow-xl text-xs font-bold">
          {toast}
        </div>
      )}

      {/* ==================== PRIMARY TOOLBAR ==================== */}
      <div
        ref={toolbarRef}
        className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 bg-[#518231] hover:bg-[#436a28] text-white rounded-xl font-bold transition-colors flex items-center gap-1.5 text-xs shadow-sm cursor-pointer"
          >
            <Upload size={15} />
            <span>Upload CSV / XLSX</span>
          </button>
          <input
            type="file"
            accept=".csv,.tsv,.txt,.xlsx,.xls,.json"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileUpload}
          />

          <button
            type="button"
            onClick={() => void handlePasteClipboard()}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 rounded-xl font-bold transition-colors flex items-center gap-1.5 text-xs border border-slate-200 dark:border-slate-700 cursor-pointer"
          >
            <ClipboardCheck size={15} />
            <span className="hidden sm:inline">Paste</span>
          </button>

          {/* Samples Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'samples' ? null : 'samples'))}
              className="px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-bold border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <Sparkles size={14} className="text-amber-500" />
              <span>Samples</span>
              <ChevronDown size={13} />
            </button>
            {openMenu === 'samples' && (
              <div className="absolute left-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-30 py-1.5">
                {SAMPLE_DATASETS.map((sample) => (
                  <button
                    key={sample.name}
                    type="button"
                    onClick={() => {
                      setRawBuffer(null);
                      setFileName(sample.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
                      runWorkerParse({ text: sample.csv }, { delimiter: 'auto', hasHeader: true });
                      setDelimiterOption('auto');
                      setHasHeader(true);
                      setOpenMenu(null);
                      showToast(`Loaded "${sample.name}"`);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <div className="font-bold text-xs text-slate-800 dark:text-slate-100">{sample.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{sample.description}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Parse Options Popover (Delimiter / Encoding / Header Toggle) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'options' ? null : 'options'))}
              className="px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-bold border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <Settings2 size={14} />
              <span className="hidden sm:inline">Parse Options</span>
            </button>
            {openMenu === 'options' && (
              <div className="absolute left-0 top-full mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-30 p-3.5 space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1">Delimiter</label>
                  <select
                    value={delimiterOption}
                    onChange={(e) => applyParseOptionChange({ delimiter: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-semibold"
                  >
                    <option value="auto">Auto-detect ({detectedDelimiter === '\t' ? 'Tab' : detectedDelimiter})</option>
                    <option value=",">Comma (,)</option>
                    <option value=";">Semicolon (;)</option>
                    <option value={'\t'}>Tab (TSV)</option>
                    <option value="|">Pipe (|)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1">File Encoding</label>
                  <select
                    value={encoding}
                    onChange={(e) => applyParseOptionChange({ encoding: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-semibold"
                  >
                    <option value="utf-8">UTF-8 (Standard)</option>
                    <option value="windows-1252">Windows-1252 (Excel Legacy)</option>
                    <option value="iso-8859-1">ISO-8859-1 (Latin-1)</option>
                    <option value="utf-16le">UTF-16 LE</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={hasHeader}
                    onChange={(e) => applyParseOptionChange({ hasHeader: e.target.checked })}
                    className="accent-[#518231]"
                  />
                  <span>First row contains headers</span>
                </label>
              </div>
            )}
          </div>

          {/* Undo / Redo Buttons */}
          {headers.length > 0 && (
            <div className="flex items-center gap-1 ml-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyState.index <= 0}
                title="Undo (Ctrl+Z)"
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
              >
                <Undo2 size={15} />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyState.index >= historyState.items.length - 1}
                title="Redo (Ctrl+Shift+Z)"
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
              >
                <Redo2 size={15} />
              </button>
            </div>
          )}
        </div>

        {/* Right Side Tools */}
        <div className="flex flex-wrap items-center gap-2">
          {headers.length > 0 && (
            <>
              {/* Quick Row Filter */}
              <div className="relative flex items-center">
                <Filter size={14} className="absolute left-2.5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter rows..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="pl-8 pr-7 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs w-32 sm:w-40 focus:outline-none focus:ring-2 focus:ring-[#518231] text-slate-800 dark:text-white"
                />
                {filterQuery && (
                  <button
                    type="button"
                    onClick={() => setFilterQuery('')}
                    className="absolute right-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Per-Column Filter Builder Toggle */}
              <button
                type="button"
                onClick={() => setShowFilterBuilder((v) => !v)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 cursor-pointer transition-colors ${
                  showFilterBuilder || columnFilters.length > 0
                    ? 'border-[#518231] bg-[#518231]/10 text-[#518231] dark:text-[#6fa844]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Filter size={13} />
                <span>Rules</span>
                {columnFilters.length > 0 && (
                  <span className="px-1.5 py-0.2 bg-[#518231] text-white rounded-full text-[10px]">
                    {columnFilters.length}
                  </span>
                )}
              </button>

              {/* O(1) Global Cell Search */}
              <div className="relative flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl pr-1 focus-within:ring-2 focus-within:ring-[#518231]">
                <Search size={14} className="ml-2.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Find cell..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      navSearch(e.shiftKey ? -1 : 1);
                    }
                  }}
                  className="pl-2 pr-1 py-1.5 bg-transparent text-xs w-28 sm:w-32 focus:outline-none text-slate-800 dark:text-white"
                />
                {searchQuery && (
                  <div className="flex items-center gap-0.5 border-l border-slate-200 dark:border-slate-700 pl-1.5">
                    <span className="text-[10px] font-mono text-slate-500 min-w-[38px] text-center">
                      {searchResults.length > 0 ? `${currentSearchIdx + 1}/${searchResults.length}` : '0/0'}
                    </span>
                    <button
                      type="button"
                      onClick={() => navSearch(-1)}
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-500 cursor-pointer"
                      aria-label="Previous match"
                    >
                      <ArrowLeft size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => navSearch(1)}
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-500 cursor-pointer"
                      aria-label="Next match"
                    >
                      <ArrowRight size={12} />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setCaseSensitive((c) => !c)}
                  title="Match Case"
                  className={`p-1 ml-0.5 rounded cursor-pointer ${
                    caseSensitive ? 'bg-[#518231]/15 text-[#518231]' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <CaseSensitive size={13} />
                </button>
              </div>

              {/* Word Wrap Toggle */}
              <button
                type="button"
                onClick={() => setWordWrap((w) => !w)}
                title="Toggle Word Wrap"
                className={`p-2 rounded-xl border text-xs cursor-pointer ${
                  wordWrap
                    ? 'border-[#518231] bg-[#518231]/10 text-[#518231]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <WrapText size={14} />
              </button>

              {/* Column Manager Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'columns' ? null : 'columns'))}
                  className="px-2.5 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                >
                  <LayoutGrid size={14} />
                  <span>
                    Cols ({visibleColIndices.length}/{columns.length})
                  </span>
                </button>
                {openMenu === 'columns' && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-30 p-3 max-h-80 overflow-y-auto space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase text-slate-500">Visible Columns</span>
                      <div className="flex gap-2 text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() => setColumns((prev) => prev.map((c) => ({ ...c, visible: true })))}
                          className="text-[#518231] hover:underline cursor-pointer"
                        >
                          All
                        </button>
                        <button
                          type="button"
                          onClick={handleAddColumn}
                          className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      {columns.map((col, idx) => (
                        <label
                          key={idx}
                          className="flex items-center gap-2 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={col.visible}
                            onChange={() =>
                              setColumns((prev) =>
                                prev.map((c, i) => (i === idx ? { ...c, visible: !c.visible } : c))
                              )
                            }
                            className="accent-[#518231]"
                          />
                          <span className="text-slate-700 dark:text-slate-200 truncate font-medium">
                            {col.name || `Column ${idx + 1}`}
                          </span>
                          <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded ml-auto text-slate-500">
                            {col.type}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Click-Toggled Export Popover (Mobile + Desktop Friendly!) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'export' ? null : 'export'))}
                  className="px-3 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 rounded-xl flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                >
                  <Download size={14} />
                  <span>Export</span>
                  <ChevronDown size={13} />
                </button>
                {openMenu === 'export' && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl z-30 p-2 space-y-1 text-xs">
                    <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-lg space-y-1.5 border border-slate-200 dark:border-slate-800 mb-1.5">
                      <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={exportFilteredOnly}
                          onChange={(e) => setExportFilteredOnly(e.target.checked)}
                          className="accent-[#518231]"
                        />
                        <span>Filtered &amp; visible only ({displayRows.length.toLocaleString()})</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={exportFormulaSafe}
                          onChange={(e) => setExportFormulaSafe(e.target.checked)}
                          className="accent-[#518231]"
                        />
                        <span>Excel formula-safe (keeps -42.5)</span>
                      </label>
                    </div>
                    {[
                      ['csv', 'CSV (.csv)'],
                      ['tsv', 'TSV (.tsv)'],
                      ['xlsx', 'Excel Workbook (.xlsx)'],
                      ['json-typed', 'Typed JSON (.json)'],
                      ['ndjson', 'JSON Lines (.ndjson)'],
                      ['sql', 'SQL INSERT Script (.sql)'],
                      ['markdown', 'Markdown Table (.md)'],
                      ['txt', 'Aligned ASCII Table (.txt)'],
                    ].map(([fmt, label]) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => void handleDownload(fmt as Parameters<typeof handleDownload>[0])}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {headers.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition-colors dark:text-red-400 cursor-pointer"
              title="Clear Workspace"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>

      {/* ==================== PER-COLUMN FILTER BUILDER BAR ==================== */}
      {showFilterBuilder && headers.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-extrabold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-[11px]">
              Column Filter Rules (AND)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setColumnFilters((prev) => [
                    ...prev,
                    { id: `${Date.now()}-${Math.random()}`, column: 0, operator: 'contains', value: '' },
                  ])
                }
                className="px-2.5 py-1 rounded-lg bg-[#518231] text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus size={12} /> Add Rule
              </button>
              {columnFilters.length > 0 && (
                <button
                  type="button"
                  onClick={() => setColumnFilters([])}
                  className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {columnFilters.length === 0 ? (
            <p className="text-slate-500 italic">
              No column rules active. Click &ldquo;Add Rule&rdquo; to filter by exact values, numeric ranges (&gt;, &lt;, between), regex, or empty cells.
            </p>
          ) : (
            <div className="space-y-2">
              {columnFilters.map((f) => (
                <div key={f.id} className="flex flex-wrap items-center gap-2">
                  <select
                    value={f.column}
                    onChange={(e) =>
                      setColumnFilters((prev) =>
                        prev.map((x) => (x.id === f.id ? { ...x, column: Number(e.target.value) } : x))
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-semibold text-slate-800 dark:text-white"
                  >
                    {headers.map((h, idx) => (
                      <option key={idx} value={idx}>
                        {h || `Column ${idx + 1}`}
                      </option>
                    ))}
                  </select>

                  <select
                    value={f.operator}
                    onChange={(e) =>
                      setColumnFilters((prev) =>
                        prev.map((x) =>
                          x.id === f.id ? { ...x, operator: e.target.value as FilterOperator } : x
                        )
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-semibold text-slate-800 dark:text-white"
                  >
                    {FILTER_OPERATORS.map((op) => (
                      <option key={op.value} value={op.value}>
                        {op.label}
                      </option>
                    ))}
                  </select>

                  {f.operator !== 'empty' && f.operator !== 'notEmpty' && (
                    <input
                      type="text"
                      value={f.value}
                      placeholder={f.operator === 'between' ? 'Min value' : 'Value...'}
                      onChange={(e) =>
                        setColumnFilters((prev) =>
                          prev.map((x) => (x.id === f.id ? { ...x, value: e.target.value } : x))
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-white w-36"
                    />
                  )}

                  {f.operator === 'between' && (
                    <input
                      type="text"
                      value={f.value2 ?? ''}
                      placeholder="Max value"
                      onChange={(e) =>
                        setColumnFilters((prev) =>
                          prev.map((x) => (x.id === f.id ? { ...x, value2: e.target.value } : x))
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-white w-32"
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => setColumnFilters((prev) => prev.filter((x) => x.id !== f.id))}
                    className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                    aria-label="Remove filter rule"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB BAR ==================== */}
      <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800 gap-1">
        {[
          { key: 'viewer', icon: TableIcon, label: 'Table Viewer' },
          { key: 'analytics', icon: BarChart3, label: 'Analytics & Charts' },
          { key: 'csv2json', icon: FileJson, label: 'CSV → JSON / SQL' },
          { key: 'json2csv', icon: FileText, label: 'JSON → CSV' },
          { key: 'raw', icon: Code2, label: 'Raw CSV' },
          { key: 'validation', icon: CheckSquare, label: 'Validate & Clean' },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'border-[#518231] text-[#518231] dark:text-[#6fa844] bg-[#518231]/5'
                  : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
              {tab.key === 'validation' && validationErrors.length > 0 && (
                <span className="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 text-[10px] px-1.5 py-0.5 rounded-full font-extrabold">
                  {validationErrors.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ==================== MAIN PANEL ==================== */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[580px] flex flex-col">
        {/* Status Strip */}
        {headers.length > 0 && (
          <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                Showing {displayRows.length.toLocaleString()} of {rows.length.toLocaleString()} rows
              </span>
              <span>·</span>
              <span>{headers.length} cols</span>
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-[#518231]/15 text-[#518231] font-bold">
                  {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} active
                </span>
              )}
              {sortConfig.length > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold">
                  Sorted by {sortConfig.map((s) => `${headers[s.column]} ${s.direction === 'asc' ? '↑' : '↓'}`).join(', ')}
                </span>
              )}
              {parseMs !== null && <span>· parsed in {parseMs} ms</span>}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddRow}
                className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 hover:bg-[#518231] hover:text-white text-slate-700 dark:text-slate-200 font-bold cursor-pointer transition-colors"
              >
                + Row
              </button>
              <button
                type="button"
                onClick={handleAddColumn}
                className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 hover:bg-[#518231] hover:text-white text-slate-700 dark:text-slate-200 font-bold cursor-pointer transition-colors"
              >
                + Col
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAB 1: 60-FPS VIRTUALIZED TABLE VIEWER ==================== */}
        {activeTab === 'viewer' && (
          <div
            ref={scrollContainerRef}
            onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
            className="flex-1 overflow-auto relative h-[580px] bg-slate-50 dark:bg-slate-950"
          >
            {isProcessing ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-3">
                <RefreshCw size={36} className="animate-spin text-[#518231]" />
                <p className="text-sm font-bold">Parsing &amp; profiling CSV off-thread in Web Worker...</p>
              </div>
            ) : headers.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-[#518231]/10 flex items-center justify-center">
                  <FileSpreadsheet size={34} className="text-[#518231]" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                    Drop a CSV, TSV, Excel (.xlsx), or JSON file anywhere here
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
                    Handles 100,000+ rows at 60 FPS via off-thread Web Worker parsing &amp; virtual scrolling. Zero uploads.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-[#518231] hover:bg-[#436a28] text-white font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Browse Files
                  </button>
                  {SAMPLE_DATASETS.slice(0, 3).map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => {
                        setRawBuffer(null);
                        setFileName(s.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
                        runWorkerParse({ text: s.csv }, { delimiter: 'auto', hasHeader: true });
                      }}
                      className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#518231] text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      Try {s.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <table className="w-full text-left border-collapse table-fixed text-xs">
                <thead className="sticky top-0 bg-white dark:bg-slate-900 z-20 shadow-xs border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="w-14 px-2 py-2.5 border-r border-slate-200 dark:border-slate-800 text-center text-[11px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-950 sticky left-0 z-30">
                      #
                    </th>
                    {columns.map((col, cIdx) => {
                      if (!col.visible) return null;
                      const sortIdx = sortConfig.findIndex((s) => s.column === cIdx);
                      const activeSort = sortIdx >= 0 ? sortConfig[sortIdx] : null;
                      return (
                        <th
                          key={cIdx}
                          style={{ width: `${col.width}px` }}
                          className="px-3 py-2 font-bold text-slate-700 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 select-none relative group"
                        >
                          {editingHeaderCol === cIdx ? (
                            <input
                              autoFocus
                              value={editHeaderValue}
                              onChange={(e) => setEditHeaderValue(e.target.value)}
                              onBlur={saveHeaderEdit}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveHeaderEdit();
                                if (e.key === 'Escape') setEditingHeaderCol(null);
                              }}
                              className="w-full px-1.5 py-0.5 rounded border border-[#518231] bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:outline-none"
                            />
                          ) : (
                            <div
                              onClick={(e) => handleSort(cIdx, e.shiftKey)}
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                setEditingHeaderCol(cIdx);
                                setEditHeaderValue(col.name);
                              }}
                              title="Click to sort (Shift+Click for multi-column sort). Double-click to rename."
                              className="flex items-center justify-between gap-1.5 cursor-pointer pr-1.5"
                            >
                              <div className="min-w-0">
                                <div className="truncate font-extrabold">{col.name || `Column ${cIdx + 1}`}</div>
                                <div className="text-[9px] font-mono uppercase text-slate-400">{col.type}</div>
                              </div>
                              <div className="flex items-center gap-0.5 shrink-0">
                                {activeSort ? (
                                  <span className="inline-flex items-center text-[#518231] dark:text-[#6fa844] font-mono text-[10px]">
                                    {sortConfig.length > 1 && <span>{sortIdx + 1}</span>}
                                    {activeSort.direction === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                                  </span>
                                ) : (
                                  <ArrowUpDown
                                    size={12}
                                    className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity"
                                  />
                                )}
                              </div>
                            </div>
                          )}
                          {/* Drag Resize Handle */}
                          <div
                            onMouseDown={(e) => startColumnResize(e, cIdx)}
                            className="absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-[#518231]/60"
                          />
                        </th>
                      );
                    })}
                    <th className="w-10 px-1 py-2 bg-slate-50 dark:bg-slate-950" />
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800/70">
                  {topSpacerHeight > 0 && (
                    <tr aria-hidden="true">
                      <td colSpan={visibleColIndices.length + 2} style={{ height: `${topSpacerHeight}px`, padding: 0 }} />
                    </tr>
                  )}
                  {windowedRows.map((entry, idx) => {
                    const displayIdx = startRowIdx + idx;
                    const rIdx = entry.originalIndex;
                    const row = entry.data;
                    return (
                      <tr
                        key={rIdx}
                        style={!wordWrap ? { height: `${ROW_HEIGHT}px` } : undefined}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group"
                      >
                        <td className="px-2 py-1.5 border-r border-slate-200 dark:border-slate-800 text-center font-mono text-[11px] text-slate-400 select-none bg-slate-50 dark:bg-slate-950 sticky left-0 z-10">
                          {rIdx + 1}
                        </td>
                        {columns.map((col, cIdx) => {
                          if (!col.visible) return null;
                          const cell = row[cIdx] ?? '';
                          const isEditing = editingCell?.row === rIdx && editingCell?.col === cIdx;
                          const isMatch = searchQuery.length > 0 && searchMatchSet.has(`${displayIdx}:${cIdx}`);
                          const isCurMatch =
                            currentMatch?.displayRowIndex === displayIdx && currentMatch?.col === cIdx;

                          return (
                            <td
                              key={cIdx}
                              onDoubleClick={() => {
                                setEditingCell({ row: rIdx, col: cIdx });
                                setEditValue(cell);
                              }}
                              title={cell}
                              className={`px-3 py-1.5 border-r border-slate-100 dark:border-slate-800/70 text-slate-700 dark:text-slate-300 relative ${
                                wordWrap ? 'whitespace-pre-wrap break-words align-top' : 'truncate'
                              } ${
                                col.type === 'number' || col.type === 'currency' || col.type === 'percent'
                                  ? 'font-mono text-right'
                                  : ''
                              } ${
                                isCurMatch
                                  ? 'bg-amber-200 dark:bg-amber-900/70 ring-2 ring-inset ring-amber-500 font-bold'
                                  : isMatch
                                    ? 'bg-amber-50 dark:bg-amber-950/50'
                                    : ''
                              }`}
                            >
                              {isEditing ? (
                                <input
                                  autoFocus
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  onBlur={() => saveCellEdit()}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      saveCellEdit('enter');
                                    } else if (e.key === 'Tab') {
                                      e.preventDefault();
                                      saveCellEdit('tab');
                                    } else if (e.key === 'Escape') {
                                      e.preventDefault();
                                      setEditingCell(null);
                                    }
                                  }}
                                  className="absolute inset-0 w-full h-full px-2.5 border-2 border-[#518231] focus:outline-none bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs z-20"
                                />
                              ) : cell === '' ? (
                                <span className="text-slate-300 dark:text-slate-700 italic text-[10px]">null</span>
                              ) : (
                                cell
                              )}
                            </td>
                          );
                        })}
                        <td className="px-1 py-1 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteRow(rIdx)}
                            title="Delete Row"
                            className="p-1 rounded text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {bottomSpacerHeight > 0 && (
                    <tr aria-hidden="true">
                      <td colSpan={visibleColIndices.length + 2} style={{ height: `${bottomSpacerHeight}px`, padding: 0 }} />
                    </tr>
                  )}
                  {displayRows.length === 0 && rows.length > 0 && (
                    <tr>
                      <td colSpan={visibleColIndices.length + 2} className="py-12 text-center text-slate-400">
                        No rows match your current filter criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ==================== TAB 2: ANALYTICS & CHART BUILDER ==================== */}
        {activeTab === 'analytics' && (
          <AnalyticsChartPanel
            headers={headers}
            rows={rows}
            analytics={analytics}
            delimiter={detectedDelimiter}
            lineEnding={lineEnding}
            encoding={encoding}
            onQuickFilterValue={(colIdx, value) => {
              setColumnFilters([
                { id: `quick-${Date.now()}`, column: colIdx, operator: 'equals', value },
              ]);
              setShowFilterBuilder(true);
              setActiveTab('viewer');
              showToast(`Filtered ${headers[colIdx]} = "${value}"`);
            }}
          />
        )}

        {/* ==================== TAB 3: CSV -> JSON / NDJSON / SQL / MARKDOWN ==================== */}
        {activeTab === 'csv2json' && (
          <div className="flex-1 flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-2 px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['json-typed', 'Typed JSON'],
                    ['json-raw', 'String JSON'],
                    ['ndjson', 'NDJSON'],
                    ['sql', 'SQL INSERT'],
                    ['markdown', 'Markdown'],
                  ] as const
                ).map(([fmt, label]) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setConvertFormat(fmt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      convertFormat === fmt
                        ? 'bg-[#518231] text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={headers.length === 0}
                  onClick={() => void handleCopy(convertedPreview, 'conv_copy')}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer disabled:opacity-40"
                >
                  <Copy size={12} />
                  <span>{copiedKey === 'conv_copy' ? 'Copied!' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  disabled={headers.length === 0}
                  onClick={() => void handleDownload(convertFormat)}
                  className="px-3 py-1.5 rounded-lg bg-[#518231] text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
                >
                  <Download size={12} />
                  <span>Download</span>
                </button>
              </div>
            </div>
            <div className="flex-1 p-4 bg-slate-950 overflow-auto max-h-[540px]">
              <pre className="text-xs font-mono text-slate-200 leading-relaxed whitespace-pre">
                <code>
                  {headers.length > 0
                    ? convertedPreview
                    : '// Load or paste a CSV dataset to generate Typed JSON, NDJSON, SQL INSERT, or Markdown.'}
                </code>
              </pre>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: JSON -> CSV (FIXED IMPORT TO TABLE!) ==================== */}
        {activeTab === 'json2csv' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 flex-1 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 min-h-[560px]">
            <div className="flex flex-col">
              <div className="flex flex-wrap justify-between items-center gap-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-extrabold uppercase tracking-wider text-slate-500">Input JSON Array / Object</span>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={flattenNestedJson}
                      onChange={(e) => setFlattenNestedJson(e.target.checked)}
                      className="accent-[#518231]"
                    />
                    <span>Flatten nested</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setJsonInput(SAMPLE_JSON)}
                    className="text-[#518231] font-bold hover:underline cursor-pointer"
                  >
                    Load Sample
                  </button>
                </div>
              </div>
              <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder='Paste JSON array e.g. [{"name":"Alice","score":95}]'
                spellCheck={false}
                className="flex-1 w-full p-4 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-mono text-xs focus:outline-none resize-none min-h-[320px]"
              />
            </div>

            <div className="flex flex-col bg-slate-50 dark:bg-slate-900">
              <div className="flex flex-wrap justify-between items-center gap-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-extrabold uppercase tracking-wider text-[#518231]">Converted CSV Preview</span>
                <div className="flex items-center gap-2">
                  {jsonToCsvParsed && jsonToCsvParsed.errors.length === 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(
                            exportCSV(jsonToCsvParsed.headers, jsonToCsvParsed.rows, { formulaSafe: false }),
                            'json2csv_copy'
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        {copiedKey === 'json2csv_copy' ? 'Copied!' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRawBuffer(null);
                          setFileName('imported_json');
                          commitDatasetChange(jsonToCsvParsed.headers, jsonToCsvParsed.rows, { resetView: true });
                          setActiveTab('viewer');
                          showToast(`Imported ${jsonToCsvParsed.rows.length.toLocaleString()} rows & ${jsonToCsvParsed.headers.length} columns!`);
                        }}
                        className="px-3 py-1 bg-[#518231] hover:bg-[#436a28] text-white rounded-lg font-bold cursor-pointer"
                      >
                        Import to Table
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="flex-1 p-4 overflow-auto font-mono text-xs whitespace-pre text-slate-800 dark:text-slate-200 max-h-[500px]">
                {!jsonToCsvParsed ? (
                  <span className="text-slate-400">Paste JSON on the left (or click &ldquo;Load Sample&rdquo;) to convert to CSV.</span>
                ) : jsonToCsvParsed.errors.length > 0 ? (
                  <span className="text-red-500 font-bold">{jsonToCsvParsed.errors[0].message}</span>
                ) : (
                  exportCSV(jsonToCsvParsed.headers, jsonToCsvParsed.rows, { formulaSafe: false })
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: RAW CSV TEXT EDITOR ==================== */}
        {activeTab === 'raw' && (
          <div className="flex-1 flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs">
              <span className="font-bold text-slate-600 dark:text-slate-300">
                Paste or edit raw CSV/TSV directly, then click Apply to parse &amp; profile
              </span>
              <button
                type="button"
                onClick={() => {
                  setRawBuffer(null);
                  runWorkerParse({ text: rawDraft });
                  setActiveTab('viewer');
                  showToast('Parsed raw CSV into table');
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#518231] hover:bg-[#436a28] text-white font-bold cursor-pointer"
              >
                Apply &amp; View Table
              </button>
            </div>
            <textarea
              value={rawDraft}
              onChange={(e) => setRawDraft(e.target.value)}
              placeholder="Paste raw CSV, semicolon-CSV, TSV, or pipe-delimited text here..."
              spellCheck={false}
              className="flex-1 w-full p-4 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-mono text-xs focus:outline-none resize-none min-h-[500px]"
            />
          </div>
        )}

        {/* ==================== TAB 6: VALIDATION & 1-CLICK DATA CLEANING ==================== */}
        {activeTab === 'validation' && (
          <div className="flex-1 p-5 sm:p-6 overflow-auto bg-slate-50 dark:bg-slate-900 space-y-6">
            {/* 1-Click Data Cleaning Suite */}
            {headers.length > 0 && (
              <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Wand2 size={16} className="text-[#518231]" />
                  <span>1-Click Data Cleaning &amp; Auto-Fix Tools</span>
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleRemoveDuplicates()}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#518231] font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Remove Exact Duplicates ({analytics.duplicateRows})
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveEmptyRows}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#518231] font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Remove Empty Rows
                  </button>
                  <button
                    type="button"
                    onClick={handleTrimWhitespace}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#518231] font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Trim All Whitespace
                  </button>
                  <button
                    type="button"
                    onClick={handleFixHeaders}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#518231] font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Fix Blank / Duplicate Headers
                  </button>
                </div>

                {/* Deduplicate by Key Column */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <span className="font-bold text-slate-500">Deduplicate by key column:</span>
                  <select
                    value={dedupeColIdx}
                    onChange={(e) => setDedupeColIdx(Number(e.target.value))}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold text-slate-800 dark:text-white"
                  >
                    <option value={-1}>Select column...</option>
                    {headers.map((h, idx) => (
                      <option key={idx} value={idx}>
                        {h || `Column ${idx + 1}`}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={dedupeColIdx < 0}
                    onClick={() => handleRemoveDuplicates(dedupeColIdx)}
                    className="px-3 py-1.5 rounded-lg bg-[#518231] disabled:opacity-40 text-white font-bold cursor-pointer"
                  >
                    Deduplicate Column
                  </button>
                </div>
              </div>
            )}

            {/* Diagnostics List */}
            {validationErrors.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                <CheckCircle size={48} className="text-emerald-500 opacity-70 mb-3" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  {headers.length > 0
                    ? 'RFC-4180 Structure Clean — Zero Validation Issues Found!'
                    : 'Load a CSV dataset to run structural validation.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-w-4xl">
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl p-4 flex items-start gap-3">
                  <AlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-extrabold text-amber-900 dark:text-amber-200 text-sm">
                      Found {validationErrors.length} Structural Issue{validationErrors.length > 1 ? 's' : ''}
                    </h3>
                    <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                      Click any row-level issue to jump straight to that row in the virtual table, or use the 1-Click Auto-Fix tools above.
                    </p>
                  </div>
                </div>

                {validationErrors.map((err, i) => (
                  <div
                    key={i}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 bg-white dark:bg-slate-950 ${
                      err.severity === 'error'
                        ? 'border-red-200 dark:border-red-900'
                        : 'border-amber-200 dark:border-amber-900'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        size={16}
                        className={err.severity === 'error' ? 'text-red-500 mt-0.5 shrink-0' : 'text-amber-500 mt-0.5 shrink-0'}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            Line {err.row}
                          </span>
                          <span className="text-[10px] font-mono uppercase text-slate-400">{err.code}</span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 font-medium">{err.message}</p>
                      </div>
                    </div>
                    {err.dataRowIndex !== undefined && (
                      <button
                        type="button"
                        onClick={() => jumpToOriginalRow(err.dataRowIndex!)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#518231] hover:text-white text-slate-700 dark:text-slate-200 text-xs font-bold shrink-0 cursor-pointer transition-colors"
                      >
                        Jump to Row
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
