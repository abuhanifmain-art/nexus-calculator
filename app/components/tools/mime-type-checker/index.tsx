'use client';

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Search, Upload, ShieldAlert, AlertCircle, Globe,
  FileText, Download, Copy, Check, FileJson, RefreshCw, FileCode,
  ArrowLeftRight, Activity, Info, ShieldCheck, FileSearch, Layers,
  FileSignature, ArrowRight, Trash2, Plus, Sparkles, CheckCircle2,
  AlertTriangle, XCircle, Package
} from 'lucide-react';

import {
  MIME_DATABASE,
  CATEGORY_LABELS,
  POPULAR_LOOKUP_EXTENSIONS,
  MimeRecord,
  SecurityRisk,
  findMimeByExtension,
  findMimeByType,
} from './mime-db';
import {
  validateFileHeader,
  FileValidationOutput,
  DetectionMatch,
} from '@/lib/utils/mimeDetector';
import { ServerConfigSnippets } from './ServerConfigSnippets';

interface RedirectHop {
  url: string;
  status: number;
  location: string;
}

interface SecurityCheckItem {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

interface UrlInspectionResult {
  success: boolean;
  url: string;
  finalUrl: string;
  redirectChain: RedirectHop[];
  status: number;
  statusText: string;
  isHttpError: boolean;
  methodUsed: string;
  mimeType: string;
  charset: string;
  contentTypeHeader: string;
  contentDisposition: string;
  contentDispositionRaw: string | null;
  contentEncoding: string;
  cacheControl: string;
  xContentTypeOptions: string;
  contentLength: number | null;
  urlExtension: string | null;
  sniffedByteCount: number;
  sniffedHex: string[];
  sniffedAscii: string[];
  detectedByteMatch: DetectionMatch | null;
  integrityVerdict: 'aligned' | 'alias' | 'mismatch' | 'spoofing' | 'http-error' | 'unverified';
  integritySummary: string;
  securityChecks: SecurityCheckItem[];
  securityWarnings: string[];
  rawHeaders: Record<string, string>;
}

interface AnalyzedFileItem {
  id: string;
  file: File;
  hexPreview: string[];
  asciiPreview: string[];
  bytesInspected: number;
  validation: FileValidationOutput;
}

const SAMPLE_URLS = [
  { label: 'PNG Image', url: 'https://httpbin.org/image/png' },
  { label: 'WebP Image', url: 'https://httpbin.org/image/webp' },
  { label: 'JSON API', url: 'https://httpbin.org/json' },
  { label: 'Site SVG Icon', url: 'https://www.nexuscalculator.net/icon.svg' },
  { label: 'Redirect Chain', url: 'https://httpbin.org/redirect-to?url=https://httpbin.org/image/jpeg' },
];

const COMPARE_PRESETS = [
  { label: 'JS Legacy Alias', ext: '.js', mime: 'application/javascript' },
  { label: 'CSS + text/plain (Blocked)', ext: '.css', mime: 'text/plain' },
  { label: 'HTML + UTF-8 Charset', ext: '.html', mime: 'text/html; charset=utf-8' },
  { label: 'WASM Streaming Check', ext: '.wasm', mime: 'application/octet-stream' },
  { label: 'JPEG Non-Standard Alias', ext: '.jpg', mime: 'image/jpg' },
];

const DEFAULT_PNG_RECORD: MimeRecord =
  MIME_DATABASE.find((r) => r.extension === '.png') || MIME_DATABASE[0];

function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) return 'Unknown';
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getRiskBadgeStyle(risk: SecurityRisk): { label: string; className: string } {
  if (risk === 'high') {
    return {
      label: 'High Risk',
      className: 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900',
    };
  }
  if (risk === 'medium') {
    return {
      label: 'Medium Risk',
      className: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900',
    };
  }
  return {
    label: 'Safe',
    className: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900',
  };
}

async function readSliceBytes(blob: Blob): Promise<Uint8Array> {
  const buf = await blob.arrayBuffer();
  return new Uint8Array(buf);
}

export function MimeTypeCheckerTool() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'lookup' | 'url' | 'upload' | 'compare' | 'database'>('lookup');

  // Tab 1: Lookup States (deterministic SSR initial state = .png)
  const [lookupQuery, setLookupQuery] = useState('.png');
  const [lookupSuggestions, setLookupSuggestions] = useState<MimeRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<MimeRecord | null>(DEFAULT_PNG_RECORD);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const suggestionRef = useRef<HTMLDivElement>(null);

  // Tab 2: URL Inspector States
  const [urlInput, setUrlInput] = useState('');
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlResult, setUrlResult] = useState<UrlInspectionResult | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);

  // Tab 3: Multi-File Upload Validator States
  const [dragActive, setDragActive] = useState(false);
  const [analyzedFiles, setAnalyzedFiles] = useState<AnalyzedFileItem[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [analyzingFiles, setAnalyzingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tab 4: Compare States
  const [compareExt, setCompareExt] = useState('.png');
  const [compareMime, setCompareMime] = useState('image/png');

  // Tab 5: Database Explorer + Accept Builder States
  const [dbSearch, setDbSearch] = useState('');
  const [dbCategory, setDbCategory] = useState<string>('all');
  const [dbRiskFilter, setDbRiskFilter] = useState<'all' | SecurityRisk>('all');
  const [selectedAcceptExts, setSelectedAcceptExts] = useState<string[]>(['.png', '.jpg', '.webp']);

  // Clipboard Copy feedback
  const [copiedAction, setCopiedAction] = useState<string | null>(null);

  const selectedFileItem = useMemo(
    () => analyzedFiles.find((f) => f.id === selectedFileId) || analyzedFiles[0] || null,
    [analyzedFiles, selectedFileId]
  );

  // Close lookup suggestions on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Safe Clipboard Copy with legacy fallback
  const handleCopy = useCallback(async (text: string, actionId: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedAction(actionId);
      setTimeout(() => setCopiedAction((prev) => (prev === actionId ? null : prev)), 2000);
    } catch {
      // Ignore clipboard failures gracefully
    }
  }, []);

  // Remote URL Audit Fetcher
  const executeUrlCheck = useCallback(async (urlToCheck: string) => {
    const trimmed = urlToCheck.trim();
    if (!trimmed) return;
    setUrlLoading(true);
    setUrlError(null);
    setUrlResult(null);

    let formattedUrl = trimmed;
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = 'https://' + formattedUrl;
    }

    try {
      const response = await fetch('/api/tools/mime-type-checker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: formattedUrl }),
      });

      const data = await response.json();
      if (data.success) {
        setUrlResult(data as UrlInspectionResult);
      } else {
        setUrlError(data.error || 'Failed to analyze remote headers.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected network error occurred.';
      setUrlError(msg);
    } finally {
      setUrlLoading(false);
    }
  }, []);

  // Sync URL query params on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const urlExt = params.get('extension') || params.get('ext');
    const urlMime = params.get('mime');
    const testUrl = params.get('url');

    if (urlExt) {
      const found = findMimeByExtension(urlExt);
      if (found) {
        setSelectedRecord(found);
        setLookupQuery(found.extension);
        setActiveTab('lookup');
      } else {
        setLookupQuery(urlExt);
      }
    } else if (urlMime) {
      const found = findMimeByType(urlMime);
      if (found) {
        setSelectedRecord(found.record);
        setLookupQuery(found.record.mime);
        setActiveTab('lookup');
      } else {
        setLookupQuery(urlMime);
      }
    } else if (testUrl) {
      setUrlInput(testUrl);
      setActiveTab('url');
      executeUrlCheck(testUrl);
    }
  }, [executeUrlCheck]);

  // Lookup search across extension, MIME, alternatives, RFC, and description
  const searchMimeDatabase = useCallback((query: string): MimeRecord[] => {
    const cleanVal = query.toLowerCase().trim();
    if (!cleanVal) return [];
    const bareVal = cleanVal.startsWith('.') ? cleanVal : `.${cleanVal}`;

    return MIME_DATABASE.filter(
      (r) =>
        r.extension.toLowerCase().includes(cleanVal) ||
        r.mime.toLowerCase().includes(cleanVal) ||
        (r.alternatives?.some((a) => a.toLowerCase().includes(cleanVal)) ?? false) ||
        (r.rfc?.toLowerCase().includes(cleanVal) ?? false) ||
        r.description.toLowerCase().includes(cleanVal)
    )
      .sort((a, b) => {
        const aExact = a.extension.toLowerCase() === bareVal || a.mime.toLowerCase() === cleanVal ? 0 : 1;
        const bExact = b.extension.toLowerCase() === bareVal || b.mime.toLowerCase() === cleanVal ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        const aStarts = a.extension.toLowerCase().startsWith(bareVal) || a.mime.toLowerCase().startsWith(cleanVal) ? 0 : 1;
        const bStarts = b.extension.toLowerCase().startsWith(bareVal) || b.mime.toLowerCase().startsWith(cleanVal) ? 0 : 1;
        return aStarts - bStarts;
      })
      .slice(0, 10);
  }, []);

  const handleLookupQueryChange = (val: string) => {
    setLookupQuery(val);
    const matches = searchMimeDatabase(val);
    setLookupSuggestions(matches);
    setHighlightedIndex(matches.length > 0 ? 0 : -1);
    setShowSuggestions(matches.length > 0);
  };

  const selectLookupRecord = (record: MimeRecord, switchToLookupTab = false) => {
    setSelectedRecord(record);
    setLookupQuery(record.extension);
    setShowSuggestions(false);
    setHighlightedIndex(-1);

    if (switchToLookupTab) {
      setActiveTab('lookup');
      rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (typeof window !== 'undefined') {
      const newParams = new URLSearchParams(window.location.search);
      newParams.set('extension', record.extension.slice(1));
      newParams.delete('mime');
      newParams.delete('url');
      const newUrl = `${window.location.pathname}?${newParams.toString()}`;
      window.history.replaceState(window.history.state, '', newUrl);
    }
  };

  const handleLookupKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && lookupSuggestions.length > 0) {
      e.preventDefault();
      setShowSuggestions(true);
      setHighlightedIndex((prev) => (prev + 1) % lookupSuggestions.length);
    } else if (e.key === 'ArrowUp' && lookupSuggestions.length > 0) {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? lookupSuggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target =
        (highlightedIndex >= 0 && lookupSuggestions[highlightedIndex]) ||
        lookupSuggestions[0] ||
        searchMimeDatabase(lookupQuery)[0];
      if (target) {
        selectLookupRecord(target);
      }
    }
  };

  // Multi-File Batch Local Binary Analyzer (reads up to 64 KB head + 16 KB tail for ZIP Central Directory)
  const processFiles = useCallback(async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList).slice(0, 25);
    if (incoming.length === 0) return;

    setAnalyzingFiles(true);
    try {
      const results: AnalyzedFileItem[] = [];
      for (const file of incoming) {
        const headSize = Math.min(file.size, 65536);
        const headBytes = headSize > 0 ? await readSliceBytes(file.slice(0, headSize)) : new Uint8Array(0);

        // For ZIP-based files larger than 64 KB, read trailing 16 KB to inspect ZIP Central Directory
        let tailBytes: Uint8Array | undefined;
        if (
          file.size > 65536 &&
          headBytes.length >= 4 &&
          headBytes[0] === 0x50 &&
          headBytes[1] === 0x4b &&
          headBytes[2] === 0x03 &&
          headBytes[3] === 0x04
        ) {
          const tailStart = Math.max(65536, file.size - 16384);
          tailBytes = await readSliceBytes(file.slice(tailStart, file.size));
        }

        const previewLen = Math.min(headBytes.length, 32);
        const hexPreview: string[] = [];
        const asciiPreview: string[] = [];
        for (let i = 0; i < previewLen; i++) {
          const b = headBytes[i];
          hexPreview.push(b.toString(16).toUpperCase().padStart(2, '0'));
          asciiPreview.push(b >= 32 && b <= 126 ? String.fromCharCode(b) : '.');
        }

        const validation = validateFileHeader(file.name, file.type, headBytes, file.size, tailBytes);
        results.push({
          id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          hexPreview,
          asciiPreview,
          bytesInspected: headBytes.length + (tailBytes?.length || 0),
          validation,
        });
      }

      setAnalyzedFiles((prev) => {
        const merged = [...results, ...prev].slice(0, 25);
        return merged;
      });
      setSelectedFileId(results[0].id);
    } finally {
      setAnalyzingFiles(false);
    }
  }, []);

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
      void processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void processFiles(e.target.files);
      e.target.value = '';
    }
  };

  const resetUploadState = () => {
    setAnalyzedFiles([]);
    setSelectedFileId(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Tab 4: Accurate Comparison (strips ; charset=... params & flags deprecated aliases!)
  const compareResult = useMemo(() => {
    const record = findMimeByExtension(compareExt);
    if (!record) return null;

    const rawTrimmed = compareMime.trim();
    const semiIdx = rawTrimmed.indexOf(';');
    const cleanInputMime = (semiIdx !== -1 ? rawTrimmed.slice(0, semiIdx) : rawTrimmed).trim().toLowerCase();
    const paramsPart = semiIdx !== -1 ? rawTrimmed.slice(semiIdx + 1).trim() : '';

    if (!cleanInputMime) {
      return {
        state: 'danger' as const,
        heading: 'Missing Content-Type Value',
        category: CATEGORY_LABELS[record.category],
        parsedMime: '(empty)',
        parsedParams: '',
        canonicalMime: record.mime,
        compatibility: 'Without a Content-Type value, browsers fall back to heuristic MIME sniffing or reject strict resources.',
        security: record.security,
        details: `Enter a candidate Content-Type header to compare against '${record.extension}' (canonical: ${record.mime}).`,
      };
    }

    const matchesOfficial = record.mime.toLowerCase() === cleanInputMime;
    const matchesAlternative = record.alternatives?.some((a) => a.toLowerCase() === cleanInputMime) || false;

    if (matchesOfficial) {
      return {
        state: 'exact' as const,
        heading: 'Canonical IANA Match',
        category: CATEGORY_LABELS[record.category],
        parsedMime: cleanInputMime,
        parsedParams: paramsPart,
        canonicalMime: record.mime,
        compatibility:
          'Optimal. Complies with IANA/RFC standards and passes strict X-Content-Type-Options: nosniff, ES module loading, and WebAssembly streaming.',
        security: record.security,
        details: `Extension '${record.extension}' aligns exactly with canonical Content-Type '${cleanInputMime}'${paramsPart ? ` (with parameter: ${paramsPart})` : ''}.`,
      };
    }

    if (matchesAlternative) {
      return {
        state: 'alias' as const,
        heading: 'Legacy / Non-Standard Alias Detected',
        category: CATEGORY_LABELS[record.category],
        parsedMime: cleanInputMime,
        parsedParams: paramsPart,
        canonicalMime: record.mime,
        compatibility: `Deprecated or non-standard alias. While many browsers still tolerate '${cleanInputMime}', strict validators, CDNs, and RFC-compliant clients expect '${record.mime}'${record.rfc ? ` (${record.rfc})` : ''}.`,
        security: record.security,
        details: `'${cleanInputMime}' is a legacy alias for '${record.extension}'. Update your server config to canonical '${record.mime}'.`,
      };
    }

    const otherLookup = findMimeByType(cleanInputMime);
    const otherRecord = otherLookup?.record;
    const isCriticalMismatch =
      otherRecord?.riskLevel === 'high' ||
      cleanInputMime === 'text/html' ||
      record.extension === '.wasm' ||
      record.extension === '.css' ||
      record.extension === '.js' ||
      record.extension === '.mjs';

    let details = '';
    if (otherRecord) {
      details = `Serving '${record.extension}' (expected '${record.mime}') as '${cleanInputMime}' (${otherRecord.extension} — ${otherRecord.description}) causes parser failure or security exposure.`;
    } else {
      details = `'${cleanInputMime}' is not a valid or registered Content-Type for '${record.extension}' files (expected '${record.mime}').`;
    }

    return {
      state: isCriticalMismatch ? ('danger' as const) : ('warning' as const),
      heading: isCriticalMismatch ? 'Severe Configuration Mismatch' : 'MIME Type Mismatch',
      category: CATEGORY_LABELS[record.category],
      parsedMime: cleanInputMime,
      parsedParams: paramsPart,
      canonicalMime: record.mime,
      compatibility:
        record.extension === '.wasm'
          ? `Broken Streaming: WebAssembly.instantiateStreaming() strictly REQUIRES 'application/wasm' and throws a TypeError for '${cleanInputMime}'.`
          : `Blocked Under nosniff: Browsers enforcing X-Content-Type-Options: nosniff will REFUSE to execute or render '${record.extension}' assets served as '${cleanInputMime}'.`,
      security:
        cleanInputMime === 'text/html'
          ? `CRITICAL XSS RISK: Serving a '${record.extension}' file as 'text/html' allows browsers to execute embedded HTML/JavaScript in your origin!`
          : `Misaligned Content-Type headers break browser asset pipelines and can enable MIME-confusion bypasses.`,
      details,
    };
  }, [compareExt, compareMime]);

  // Download Helper (properly revokes Blob URL!)
  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadDiagnostics = (type: 'json' | 'txt' | 'csv') => {
    if (activeTab === 'lookup' && selectedRecord) {
      const base = `mime-lookup-${selectedRecord.extension.replace('.', '')}`;
      if (type === 'json') {
        triggerDownload(JSON.stringify(selectedRecord, null, 2), `${base}.json`, 'application/json');
      } else {
        const txt = `MIME LOOKUP REPORT\n==================\nExtension: ${selectedRecord.extension}\nOfficial MIME: ${selectedRecord.mime}\nRFC: ${selectedRecord.rfc || 'N/A'}\nCategory: ${CATEGORY_LABELS[selectedRecord.category]}\nRisk Level: ${selectedRecord.riskLevel.toUpperCase()}\nCompressible: ${selectedRecord.compressible ? 'Yes (Gzip/Brotli)' : 'No (Pre-compressed/Binary)'}\nDescription: ${selectedRecord.description}\nBrowser Behavior: ${selectedRecord.behavior}\nSecurity Advisory: ${selectedRecord.security}\nMagic Bytes: ${selectedRecord.magicBytes?.join(' ') || 'None'}${selectedRecord.magicNote ? ` (${selectedRecord.magicNote})` : ''}\nLegacy Aliases: ${selectedRecord.alternatives?.join(', ') || 'None'}\n`;
        triggerDownload(txt, `${base}.txt`, 'text/plain;charset=utf-8');
      }
      return;
    }

    if (activeTab === 'url' && urlResult) {
      if (type === 'json') {
        triggerDownload(JSON.stringify(urlResult, null, 2), 'mime-url-audit.json', 'application/json');
      } else {
        const txt = `REMOTE URL MIME & MAGIC-BYTE AUDIT\n==================================\nRequested URL: ${urlResult.url}\nFinal URL: ${urlResult.finalUrl}\nRedirect Hops: ${urlResult.redirectChain.length}\nHTTP Status: ${urlResult.status} ${urlResult.statusText}\nMethod: ${urlResult.methodUsed}\nContent-Type: ${urlResult.contentTypeHeader || 'Missing'}\nMIME Type: ${urlResult.mimeType}\nCharset: ${urlResult.charset}\nContent-Disposition: ${urlResult.contentDisposition}\nX-Content-Type-Options: ${urlResult.xContentTypeOptions}\nContent-Length: ${formatBytes(urlResult.contentLength)}\nRemote Detected Magic Bytes: ${urlResult.detectedByteMatch ? `${urlResult.detectedByteMatch.extension} (${urlResult.detectedByteMatch.mime}) — ${urlResult.detectedByteMatch.signatureLabel}` : 'None matched'}\n3-Way Verdict: ${urlResult.integrityVerdict.toUpperCase()} — ${urlResult.integritySummary}\n\n[SECURITY CHECKS]\n${urlResult.securityChecks.map((c) => ` - [${c.status.toUpperCase()}] ${c.label}: ${c.detail}`).join('\n')}\n`;
        triggerDownload(txt, 'mime-url-audit.txt', 'text/plain;charset=utf-8');
      }
      return;
    }

    if (activeTab === 'upload' && analyzedFiles.length > 0) {
      if (type === 'csv') {
        const header = 'Filename,SizeBytes,Extension,BrowserMIME,DetectedMIME,Method,Status,Summary';
        const rows = analyzedFiles.map((item) => {
          const vals = [
            item.file.name,
            String(item.file.size),
            item.validation.extension || 'none',
            item.file.type || 'unknown',
            item.validation.detectedMatch?.mime || item.validation.detectedRecord?.mime || 'unrecognized',
            item.validation.detectedMatch?.method || 'none',
            item.validation.status,
            item.validation.message,
          ];
          return vals.map((v) => `"${v.replace(/"/g, '""')}"`).join(',');
        });
        triggerDownload([header, ...rows].join('\n'), 'mime-batch-file-audit.csv', 'text/csv;charset=utf-8');
      } else if (type === 'json') {
        const payload = analyzedFiles.map((item) => ({
          fileName: item.file.name,
          fileSize: item.file.size,
          browserMime: item.file.type || null,
          bytesInspected: item.bytesInspected,
          first32BytesHex: item.hexPreview.join(' '),
          validation: item.validation,
        }));
        triggerDownload(
          JSON.stringify(payload.length === 1 ? payload[0] : payload, null, 2),
          analyzedFiles.length > 1 ? 'mime-batch-file-audit.json' : 'mime-file-header-audit.json',
          'application/json'
        );
      } else if (selectedFileItem) {
        const v = selectedFileItem.validation;
        const txt = `FILE MAGIC-BYTE AUDIT REPORT\n============================\nFile Name: ${selectedFileItem.file.name}\nFile Size: ${formatBytes(selectedFileItem.file.size)} (${selectedFileItem.file.size} bytes)\nBytes Inspected Locally: ${selectedFileItem.bytesInspected}\nBrowser Reported MIME: ${selectedFileItem.file.type || 'None'}\nDetected MIME: ${v.detectedMatch?.mime || v.detectedRecord?.mime || 'Unrecognized'}\nSignature: ${v.detectedMatch?.signatureLabel || 'None'}\nStatus: ${v.status.toUpperCase()} — ${v.title}\nDetails: ${v.message}\nFirst 32 Bytes (Hex): ${selectedFileItem.hexPreview.join(' ')}\nFirst 32 Bytes (ASCII): ${selectedFileItem.asciiPreview.join('')}\n`;
        triggerDownload(txt, 'mime-file-header-audit.txt', 'text/plain;charset=utf-8');
      }
      return;
    }

    if (activeTab === 'compare' && compareResult) {
      if (type === 'json') {
        triggerDownload(JSON.stringify({ extension: compareExt, inputHeader: compareMime, ...compareResult }, null, 2), 'mime-compare-audit.json', 'application/json');
      } else {
        const txt = `MIME COMPARISON AUDIT\n=====================\nExtension: ${compareExt}\nCandidate Content-Type: ${compareMime}\nParsed MIME: ${compareResult.parsedMime}\nCanonical MIME: ${compareResult.canonicalMime}\nVerdict: ${compareResult.heading}\nDetails: ${compareResult.details}\nCompatibility: ${compareResult.compatibility}\nSecurity: ${compareResult.security}\n`;
        triggerDownload(txt, 'mime-compare-audit.txt', 'text/plain;charset=utf-8');
      }
    }
  };

  // Tab 5: Filtered DB records
  const filteredDbRecords = useMemo(() => {
    const cleanSearch = dbSearch.toLowerCase().trim();
    return MIME_DATABASE.filter((r) => {
      const matchesSearch =
        !cleanSearch ||
        r.extension.toLowerCase().includes(cleanSearch) ||
        r.mime.toLowerCase().includes(cleanSearch) ||
        (r.alternatives?.some((a) => a.toLowerCase().includes(cleanSearch)) ?? false) ||
        (r.rfc?.toLowerCase().includes(cleanSearch) ?? false) ||
        r.description.toLowerCase().includes(cleanSearch);
      const matchesCategory = dbCategory === 'all' || r.category === dbCategory;
      const matchesRisk = dbRiskFilter === 'all' || r.riskLevel === dbRiskFilter;
      return matchesSearch && matchesCategory && matchesRisk;
    });
  }, [dbSearch, dbCategory, dbRiskFilter]);

  // Tab 5: Accept Allowlist Builder computed values
  const acceptBuilderOutput = useMemo(() => {
    const records = selectedAcceptExts
      .map((ext) => findMimeByExtension(ext))
      .filter((r): r is MimeRecord => Boolean(r));
    const uniqueMimes = Array.from(new Set(records.map((r) => r.mime)));
    const exts = records.map((r) => r.extension);
    return {
      count: records.length,
      htmlAccept: `<input type="file" accept="${[...uniqueMimes, ...exts].join(',')}" />`,
      httpAccept: `Accept: ${uniqueMimes.join(', ')}`,
      jsArray: `const ALLOWED_MIMES = ${JSON.stringify(uniqueMimes)};`,
    };
  }, [selectedAcceptExts]);

  const toggleAcceptExt = (ext: string) => {
    setSelectedAcceptExts((prev) => (prev.includes(ext) ? prev.filter((e) => e !== ext) : [...prev, ext]));
  };

  // Batch stats
  const batchStats = useMemo(() => {
    let passed = 0;
    let warnings = 0;
    let alerts = 0;
    for (const f of analyzedFiles) {
      if (f.validation.status === 'success') passed++;
      else if (f.validation.status === 'error') alerts++;
      else warnings++;
    }
    return { passed, warnings, alerts };
  }, [analyzedFiles]);

  return (
    <div ref={rootRef} className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 gap-1 sm:gap-2">
        {[
          { id: 'lookup', label: 'Lookup & Config', icon: Search },
          { id: 'url', label: 'URL 3-Way Inspector', icon: Globe },
          { id: 'upload', label: 'Magic-Byte Validator', icon: Upload, badge: analyzedFiles.length || undefined },
          { id: 'compare', label: 'Compare Workspace', icon: ArrowLeftRight },
          { id: 'database', label: `Reference (${MIME_DATABASE.length})`, icon: Layers },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 px-3.5 py-3 border-b-2 font-bold text-sm transition-all select-none cursor-pointer ${
                active
                  ? 'border-[#518231] text-[#518231] dark:text-[#6fa844] dark:border-[#6fa844]'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
              {tab.badge ? (
                <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-[#518231] text-white font-extrabold">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: LOOKUP & SERVER CONFIG ==================== */}
      {activeTab === 'lookup' && (
        <div className="space-y-6">
          <div className="bg-slate-50/70 dark:bg-slate-900/60 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <label htmlFor="mime-lookup-input" className="block text-sm font-bold text-slate-700 dark:text-slate-300">
              Lookup Extension, Canonical MIME, Legacy Alias, or RFC
            </label>
            <div className="relative" ref={suggestionRef}>
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search size={18} />
              </div>
              <input
                id="mime-lookup-input"
                type="text"
                value={lookupQuery}
                onChange={(e) => handleLookupQueryChange(e.target.value)}
                onFocus={() => {
                  const m = searchMimeDatabase(lookupQuery);
                  setLookupSuggestions(m);
                  if (m.length > 0) setShowSuggestions(true);
                }}
                onKeyDown={handleLookupKeyDown}
                placeholder="Search .webp, application/javascript, RFC 9239, wasm, svg..."
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#518231] dark:focus:ring-[#6fa844] text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all shadow-sm font-mono text-sm"
              />
              {showSuggestions && lookupSuggestions.length > 0 && (
                <div className="absolute z-20 w-full mt-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden max-h-72 overflow-y-auto">
                  {lookupSuggestions.map((rec, i) => (
                    <button
                      type="button"
                      key={rec.extension}
                      onClick={() => selectLookupRecord(rec)}
                      className={`w-full text-left px-4 py-2.5 flex items-center justify-between cursor-pointer border-b last:border-0 border-slate-100 dark:border-slate-800 transition-colors ${
                        i === highlightedIndex
                          ? 'bg-[#518231]/10 dark:bg-[#518231]/20'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-extrabold text-[#518231] dark:text-[#6fa844] font-mono text-xs shrink-0">
                          {rec.extension}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700 text-xs">|</span>
                        <span className="text-slate-800 dark:text-slate-200 font-mono text-xs font-semibold truncate">
                          {rec.mime}
                        </span>
                      </div>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0 ml-2">
                        {rec.category}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 1-Click Popular Presets */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">Popular:</span>
              {POPULAR_LOOKUP_EXTENSIONS.map((ext) => {
                const rec = findMimeByExtension(ext);
                if (!rec) return null;
                const isSelected = selectedRecord?.extension === ext;
                return (
                  <button
                    key={ext}
                    type="button"
                    onClick={() => selectLookupRecord(rec)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#518231] text-white border-[#518231]'
                        : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#518231]'
                    }`}
                  >
                    {ext}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedRecord ? (
            <div className="space-y-5">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
                {/* Header Summary */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                        {selectedRecord.extension}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[#518231] dark:text-[#6fa844] font-bold text-xs uppercase tracking-wider font-mono border border-slate-200 dark:border-slate-700">
                        {CATEGORY_LABELS[selectedRecord.category]}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${getRiskBadgeStyle(selectedRecord.riskLevel).className}`}
                      >
                        {getRiskBadgeStyle(selectedRecord.riskLevel).label}
                      </span>
                      {selectedRecord.rfc && (
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs font-mono font-bold border border-blue-200 dark:border-blue-900">
                          {selectedRecord.rfc}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold">
                        {selectedRecord.compressible ? 'Gzip/Brotli: Yes' : 'Pre-compressed / Binary'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-sm text-slate-500 dark:text-slate-400">
                      <span>Canonical MIME:</span>
                      <strong className="text-slate-900 dark:text-slate-100 break-all">{selectedRecord.mime}</strong>
                      <button
                        type="button"
                        onClick={() => handleCopy(selectedRecord.mime, 'lookupMime')}
                        className="p-1 text-slate-400 hover:text-[#518231] rounded transition-colors cursor-pointer"
                        title="Copy MIME Type"
                      >
                        {copiedAction === 'lookupMime' ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCompareExt(selectedRecord.extension);
                        setCompareMime(selectedRecord.mime);
                        setActiveTab('compare');
                      }}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <ArrowLeftRight size={13} />
                      <span>Compare</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadDiagnostics('json')}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Download size={13} />
                      <span>JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadDiagnostics('txt')}
                      className="px-3 py-2 bg-[#518231] hover:bg-[#436c29] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                    >
                      <FileText size={13} />
                      <span>TXT</span>
                    </button>
                  </div>
                </div>

                {/* Specs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Info size={12} />
                        <span>Description</span>
                      </h4>
                      <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                        {selectedRecord.description}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Activity size={12} />
                        <span>Browser Rendering &amp; Handling</span>
                      </h4>
                      <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                        {selectedRecord.behavior}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 rounded-xl border bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800">
                      <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <ShieldCheck size={14} className="text-[#518231]" />
                        <span>Security Advisory</span>
                      </h4>
                      <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                        {selectedRecord.security}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <FileSignature size={12} />
                        <span>
                          Expected Hex Magic Bytes
                          {selectedRecord.magicOffset ? ` (Offset ${selectedRecord.magicOffset})` : ''}
                        </span>
                      </h4>
                      {selectedRecord.magicBytes && selectedRecord.magicBytes.length > 0 ? (
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap gap-1 font-mono">
                            {selectedRecord.magicBytes.map((byte, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-slate-800 dark:text-slate-200 text-xs font-extrabold border border-slate-200 dark:border-slate-700"
                              >
                                {byte}
                              </span>
                            ))}
                          </div>
                          {selectedRecord.magicNote && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">{selectedRecord.magicNote}</p>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                          {selectedRecord.magicNote ||
                            'No fixed binary signature. Relies on UTF-8 text heuristics or HTTP Content-Type header.'}
                        </p>
                      )}
                    </div>

                    {selectedRecord.alternatives && selectedRecord.alternatives.length > 0 && (
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                          <ArrowLeftRight size={12} />
                          <span>Legacy / Alternative Aliases (Click to test in Compare)</span>
                        </h4>
                        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                          {selectedRecord.alternatives.map((alt) => (
                            <button
                              key={alt}
                              type="button"
                              onClick={() => {
                                setCompareExt(selectedRecord.extension);
                                setCompareMime(alt);
                                setActiveTab('compare');
                              }}
                              className="px-2 py-0.5 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/70 border border-amber-200 dark:border-amber-900 rounded text-amber-800 dark:text-amber-300 transition-colors cursor-pointer"
                            >
                              {alt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 1-Click Server & Code Config Generator */}
              <ServerConfigSnippets record={selectedRecord} onCopy={handleCopy} copiedAction={copiedAction} />
            </div>
          ) : null}
        </div>
      )}

      {/* ==================== TAB 2: 3-WAY URL HEADER & MAGIC-BYTE INSPECTOR ==================== */}
      {activeTab === 'url' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void executeUrlCheck(urlInput);
            }}
            className="bg-slate-50/70 dark:bg-slate-900/60 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4"
          >
            <label htmlFor="mime-url-input" className="block text-sm font-bold text-slate-700 dark:text-slate-300">
              Inspect Remote URL — HTTP Headers + Live Magic Bytes (0–4 KB Range Sniff)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="mime-url-input"
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://httpbin.org/image/png"
                className="flex-1 px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#518231] dark:focus:ring-[#6fa844] text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all shadow-sm font-mono text-sm"
              />
              <button
                type="submit"
                disabled={urlLoading || !urlInput.trim()}
                className="px-5 py-3 bg-[#518231] hover:bg-[#436c29] text-white font-bold text-xs rounded-xl shadow-md disabled:opacity-50 flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
              >
                <RefreshCw className={urlLoading ? 'animate-spin' : ''} size={14} />
                <span>{urlLoading ? 'Inspecting...' : 'Inspect URL'}</span>
              </button>
            </div>

            {/* 1-Click Live Sample URLs */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">Try live:</span>
              {SAMPLE_URLS.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  onClick={() => {
                    setUrlInput(sample.url);
                    void executeUrlCheck(sample.url);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-[#518231] text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </form>

          {urlError && (
            <div className="p-5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-2xl flex items-start gap-4">
              <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
              <div className="space-y-1">
                <div className="font-extrabold text-red-800 dark:text-red-300">Inspection Blocked or Failed</div>
                <p className="text-slate-700 dark:text-slate-300 text-sm">{urlError}</p>
              </div>
            </div>
          )}

          {urlResult && (
            <div className="space-y-6">
              {/* 3-Way Integrity Verdict Banner */}
              <div
                className={`p-5 rounded-2xl border flex items-start gap-4 shadow-sm ${
                  urlResult.integrityVerdict === 'aligned'
                    ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900'
                    : urlResult.integrityVerdict === 'spoofing' || urlResult.integrityVerdict === 'http-error'
                      ? 'bg-red-50 dark:bg-red-950/25 border-red-200 dark:border-red-900'
                      : 'bg-amber-50 dark:bg-amber-950/25 border-amber-200 dark:border-amber-900'
                }`}
              >
                {urlResult.integrityVerdict === 'aligned' ? (
                  <ShieldCheck className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" size={24} />
                ) : urlResult.integrityVerdict === 'spoofing' || urlResult.integrityVerdict === 'http-error' ? (
                  <ShieldAlert className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" size={24} />
                ) : (
                  <AlertTriangle className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" size={24} />
                )}
                <div className="space-y-1">
                  <div
                    className={`font-extrabold text-base ${
                      urlResult.integrityVerdict === 'aligned'
                        ? 'text-emerald-900 dark:text-emerald-300'
                        : urlResult.integrityVerdict === 'spoofing' || urlResult.integrityVerdict === 'http-error'
                          ? 'text-red-900 dark:text-red-300'
                          : 'text-amber-900 dark:text-amber-300'
                    }`}
                  >
                    {urlResult.integrityVerdict === 'aligned'
                      ? '3-Way Integrity Verified'
                      : urlResult.integrityVerdict === 'spoofing'
                        ? 'Content-Type vs. Magic-Bytes Spoofing Alert'
                        : urlResult.integrityVerdict === 'http-error'
                          ? `HTTP ${urlResult.status} Error Response`
                          : urlResult.integrityVerdict === 'alias'
                            ? 'Legacy / Non-Standard MIME Alias'
                            : 'Header Verification Notice'}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                    {urlResult.integritySummary}
                  </p>
                </div>
              </div>

              {/* Redirect Chain */}
              {urlResult.redirectChain.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    SSRF-Validated Redirect Chain ({urlResult.redirectChain.length} hop
                    {urlResult.redirectChain.length > 1 ? 's' : ''})
                  </h4>
                  <div className="space-y-2 text-xs font-mono">
                    {urlResult.redirectChain.map((hop, i) => (
                      <div key={i} className="flex flex-wrap items-center gap-2 text-slate-700 dark:text-slate-300">
                        <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold">
                          {hop.status}
                        </span>
                        <span className="break-all text-slate-500 dark:text-slate-400">{hop.url}</span>
                        <ArrowRight size={12} className="text-slate-400 shrink-0" />
                        <span className="break-all font-bold">{hop.location}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Main URL Diagnostics Card */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded font-extrabold text-xs font-mono border ${
                          urlResult.isHttpError
                            ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900'
                            : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900'
                        }`}
                      >
                        HTTP {urlResult.status} {urlResult.statusText}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-mono font-bold">
                        {urlResult.methodUsed}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                        Size: {formatBytes(urlResult.contentLength)}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white font-mono break-all">
                      {urlResult.finalUrl}
                    </h3>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadDiagnostics('json')}
                      className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download size={14} />
                      <span>JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadDiagnostics('txt')}
                      className="px-3.5 py-2 bg-[#518231] hover:bg-[#436c29] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText size={14} />
                      <span>TXT</span>
                    </button>
                  </div>
                </div>

                {/* 3-Way Matrix */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                  <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="text-slate-500 dark:text-slate-400 font-sans font-bold uppercase text-[10px]">
                      1. URL Path Extension
                    </span>
                    <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                      {urlResult.urlExtension || 'None (route/endpoint)'}
                    </div>
                    {urlResult.urlExtension && findMimeByExtension(urlResult.urlExtension) && (
                      <div className="text-slate-500 dark:text-slate-400">
                        Expected: {findMimeByExtension(urlResult.urlExtension)?.mime}
                      </div>
                    )}
                  </div>

                  <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="text-slate-500 dark:text-slate-400 font-sans font-bold uppercase text-[10px]">
                      2. Server Content-Type
                    </span>
                    <div className="font-extrabold text-[#518231] dark:text-[#6fa844] text-sm break-all">
                      {urlResult.mimeType}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">Charset: {urlResult.charset}</div>
                  </div>

                  <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="text-slate-500 dark:text-slate-400 font-sans font-bold uppercase text-[10px]">
                      3. Actual Remote Magic Bytes
                    </span>
                    <div className="font-extrabold text-slate-900 dark:text-white text-sm break-all">
                      {urlResult.detectedByteMatch
                        ? `${urlResult.detectedByteMatch.mime} (${urlResult.detectedByteMatch.extension})`
                        : urlResult.sniffedByteCount > 0
                          ? 'Text / No binary signature'
                          : 'No body bytes'}
                    </div>
                    {urlResult.detectedByteMatch && (
                      <div className="text-slate-500 dark:text-slate-400 font-sans text-[11px]">
                        {urlResult.detectedByteMatch.signatureLabel}
                      </div>
                    )}
                  </div>
                </div>

                {/* Header Specs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-3">
                    <div>
                      <span className="font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">
                        Full Content-Type Header
                      </span>
                      <code className="block font-mono text-slate-700 dark:text-slate-300 p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg break-all">
                        {urlResult.contentTypeHeader || '(missing)'}
                      </code>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">
                        X-Content-Type-Options
                      </span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        {urlResult.xContentTypeOptions}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <span className="font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">
                        Content-Disposition
                      </span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200 break-all">
                        {urlResult.contentDisposition}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">
                          Content-Encoding
                        </span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                          {urlResult.contentEncoding}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">
                          Cache-Control
                        </span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200 break-all">
                          {urlResult.cacheControl}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Security Checklist */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Security &amp; Header Audit Checklist
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {urlResult.securityChecks.map((chk) => (
                      <div
                        key={chk.id}
                        className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-start gap-2.5"
                      >
                        {chk.status === 'pass' ? (
                          <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : chk.status === 'warn' ? (
                          <AlertTriangle size={16} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle size={16} className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{chk.label}</div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">{chk.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Remote Leading Bytes Hex Preview */}
                {urlResult.sniffedHex.length > 0 && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-3">
                    <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FileCode size={14} />
                      <span>Remote File Leading Bytes (First {urlResult.sniffedHex.length} of {urlResult.sniffedByteCount} sniffed)</span>
                    </h4>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono text-center">
                      {urlResult.sniffedHex.map((hex, idx) => {
                        const range = urlResult.detectedByteMatch?.matchedByteRange;
                        const isSig = Boolean(range && idx >= range[0] && idx < range[1]);
                        return (
                          <div
                            key={idx}
                            title={`Offset 0x${idx.toString(16).toUpperCase().padStart(2, '0')} (${idx}) — ASCII: ${urlResult.sniffedAscii[idx]}`}
                            className={`p-1.5 rounded-lg border text-[11px] font-bold flex flex-col items-center ${
                              isSig
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <span>{hex}</span>
                            <span className="text-[9px] text-slate-400 font-normal">{urlResult.sniffedAscii[idx]}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Raw Headers */}
              <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-md">
                <div className="px-5 py-3.5 bg-slate-950/80 border-b border-slate-800 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <FileJson size={16} className="text-green-400" />
                    <span className="text-xs font-extrabold text-white uppercase tracking-wider">Raw Response Headers</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(JSON.stringify(urlResult.rawHeaders, null, 2), 'rawHeaders')}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                  >
                    {copiedAction === 'rawHeaders' ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                    <span>{copiedAction === 'rawHeaders' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="p-4 bg-slate-950">
                  <pre className="text-xs text-slate-300 font-mono overflow-x-auto max-h-72 leading-relaxed">
                    <code>{JSON.stringify(urlResult.rawHeaders, null, 2)}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: MULTI-FILE MAGIC-BYTE VALIDATOR ==================== */}
      {activeTab === 'upload' && (
        <div className="space-y-6">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Dropzone (full when empty, compact bar when files loaded) */}
          {analyzedFiles.length === 0 ? (
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
                dragActive
                  ? 'border-[#518231] bg-[#518231]/5'
                  : 'border-slate-300 dark:border-slate-700 hover:border-[#518231] dark:hover:border-[#6fa844]'
              }`}
            >
              <Upload className="mx-auto text-slate-400 mb-3" size={40} />
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base mb-1">
                {analyzingFiles ? 'Analyzing binary headers locally...' : 'Drop one or multiple files to inspect magic bytes & containers'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg mx-auto mb-4 leading-relaxed">
                100% browser-local inspection (up to 64 KB header + ZIP Central Directory). Detects extension spoofing,
                distinguishes DOCX/XLSX/PPTX/APK/JAR inside ZIP, DOC/XLS/MSI inside OLE2, HEIC/AVIF/MOV/MP4 inside ftyp,
                and catches active XSS scripts in SVGs. Files never leave your device.
              </p>
              <span className="inline-block px-4 py-2 bg-[#518231] text-white font-bold text-xs rounded-xl shadow-sm">
                Select Files (Up to 25)
              </span>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Batch Action Bar */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition-all ${
                  dragActive
                    ? 'border-[#518231] bg-[#518231]/10'
                    : 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-200">
                    Inspected {analyzedFiles.length} file{analyzedFiles.length > 1 ? 's' : ''}:
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                    {batchStats.passed} Passed
                  </span>
                  {batchStats.warnings > 0 && (
                    <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                      {batchStats.warnings} Notice/Warn
                    </span>
                  )}
                  {batchStats.alerts > 0 && (
                    <span className="px-2 py-0.5 rounded bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300">
                      {batchStats.alerts} Security Alert
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:border-[#518231] text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>Add Files</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadDiagnostics('csv')}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <Download size={13} />
                    <span>CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadDiagnostics('json')}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <Download size={13} />
                    <span>JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetUploadState}
                    className="px-3 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/70 text-red-700 dark:text-red-300 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 size={13} />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              {/* Batch Summary Table (shown whenever 2+ files are loaded) */}
              {analyzedFiles.length > 1 && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 font-extrabold uppercase border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="px-4 py-3">File</th>
                          <th className="px-4 py-3">Extension</th>
                          <th className="px-4 py-3">Browser MIME</th>
                          <th className="px-4 py-3">Detected Binary MIME</th>
                          <th className="px-4 py-3">Verdict</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {analyzedFiles.map((item) => {
                          const isActive = item.id === selectedFileItem?.id;
                          const st = item.validation.status;
                          return (
                            <tr
                              key={item.id}
                              onClick={() => setSelectedFileId(item.id)}
                              className={`cursor-pointer transition-colors ${
                                isActive
                                  ? 'bg-[#518231]/10 dark:bg-[#518231]/20'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                              }`}
                            >
                              <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white max-w-[200px] truncate">
                                {item.file.name}
                              </td>
                              <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300">
                                {item.validation.extension || 'none'}
                              </td>
                              <td className="px-4 py-3 font-mono text-slate-500 dark:text-slate-400 max-w-[160px] truncate">
                                {item.file.type || 'unknown'}
                              </td>
                              <td className="px-4 py-3 font-mono font-bold text-[#518231] dark:text-[#6fa844] max-w-[200px] truncate">
                                {item.validation.detectedMatch?.mime ||
                                  item.validation.detectedRecord?.mime ||
                                  'unrecognized'}
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                    st === 'success'
                                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                                      : st === 'error'
                                        ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300'
                                        : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                                  }`}
                                >
                                  {st}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Deep Inspector for Selected File */}
              {selectedFileItem && (
                <div className="space-y-5">
                  {/* Status Banner */}
                  <div
                    className={`p-5 rounded-2xl border flex items-start gap-4 shadow-sm ${
                      selectedFileItem.validation.status === 'success'
                        ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900'
                        : selectedFileItem.validation.status === 'error'
                          ? 'bg-red-50 dark:bg-red-950/25 border-red-200 dark:border-red-900'
                          : 'bg-amber-50 dark:bg-amber-950/25 border-amber-200 dark:border-amber-900'
                    }`}
                  >
                    {selectedFileItem.validation.status === 'success' ? (
                      <ShieldCheck className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" size={24} />
                    ) : selectedFileItem.validation.status === 'error' ? (
                      <ShieldAlert className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" size={24} />
                    ) : (
                      <AlertCircle className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" size={24} />
                    )}
                    <div className="space-y-1.5">
                      <div
                        className={`font-extrabold text-base ${
                          selectedFileItem.validation.status === 'success'
                            ? 'text-emerald-900 dark:text-emerald-300'
                            : selectedFileItem.validation.status === 'error'
                              ? 'text-red-900 dark:text-red-300'
                              : 'text-amber-900 dark:text-amber-300'
                        }`}
                      >
                        {selectedFileItem.validation.title}
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                        {selectedFileItem.validation.message}
                      </p>
                      {selectedFileItem.validation.securityAlerts.length > 0 && (
                        <ul className="list-disc pl-5 text-xs font-bold text-red-700 dark:text-red-300 space-y-1 pt-1">
                          {selectedFileItem.validation.securityAlerts.map((alert, i) => (
                            <li key={i}>{alert}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* File Inspector Card */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                      <div className="space-y-1">
                        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white font-mono break-all">
                          {selectedFileItem.file.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-medium">
                          <span>Size: {formatBytes(selectedFileItem.file.size)} ({selectedFileItem.file.size.toLocaleString()} bytes)</span>
                          <span>|</span>
                          <span>Inspected locally: {formatBytes(selectedFileItem.bytesInspected)}</span>
                          {selectedFileItem.validation.detectedMatch?.bom && (
                            <>
                              <span>|</span>
                              <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                                {selectedFileItem.validation.detectedMatch.bom}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadDiagnostics('txt')}
                        className="px-3.5 py-2 bg-[#518231] hover:bg-[#436c29] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileText size={14} />
                        <span>Export Report TXT</span>
                      </button>
                    </div>

                    {/* Diagnostics Matrix */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
                      <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                        <span className="text-slate-500 dark:text-slate-400 font-sans font-bold uppercase text-[10px] block mb-1">
                          Filename Extension
                        </span>
                        <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                          {selectedFileItem.validation.extension || 'None'}
                        </span>
                      </div>

                      <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                        <span className="text-slate-500 dark:text-slate-400 font-sans font-bold uppercase text-[10px] block mb-1">
                          Browser Reported File.type
                        </span>
                        <span className="font-extrabold text-slate-900 dark:text-white text-sm break-all">
                          {selectedFileItem.file.type || 'empty / unknown'}
                        </span>
                      </div>

                      <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                        <span className="text-slate-500 dark:text-slate-400 font-sans font-bold uppercase text-[10px] block mb-1">
                          Detected Binary MIME
                        </span>
                        <span className="font-extrabold text-[#518231] dark:text-[#6fa844] text-sm break-all">
                          {selectedFileItem.validation.detectedMatch?.mime ||
                            selectedFileItem.validation.detectedRecord?.mime ||
                            'unrecognized'}
                        </span>
                        {selectedFileItem.validation.detectedMatch && (
                          <span className="block font-sans text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                            Method: {selectedFileItem.validation.detectedMatch.method} (
                            {selectedFileItem.validation.detectedMatch.confidence} confidence)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Container Introspection Details (ZIP / OLE2 / ISO BMFF / RIFF) */}
                    {selectedFileItem.validation.detectedMatch?.containerFormat && (
                      <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 space-y-2">
                        <div className="flex items-center gap-2 text-xs font-extrabold text-blue-900 dark:text-blue-200 uppercase">
                          <Package size={14} />
                          <span>Container Introspection: {selectedFileItem.validation.detectedMatch.containerFormat}</span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          {selectedFileItem.validation.detectedMatch.signatureLabel}
                        </p>
                        {selectedFileItem.validation.detectedMatch.containerEntries &&
                          selectedFileItem.validation.detectedMatch.containerEntries.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {selectedFileItem.validation.detectedMatch.containerEntries.map((entry, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 font-mono text-[11px] text-slate-700 dark:text-slate-300"
                                >
                                  {entry}
                                </span>
                              ))}
                            </div>
                          )}
                      </div>
                    )}

                    {/* First 32 Bytes Interactive Hex + ASCII Inspector */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                          <FileCode size={14} />
                          <span>First {selectedFileItem.hexPreview.length} Bytes — Hex &amp; ASCII Inspector</span>
                        </h4>
                        {selectedFileItem.validation.detectedMatch?.matchedByteRange && (
                          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                            Green highlight = matched signature bytes [{selectedFileItem.validation.detectedMatch.matchedByteRange[0]}..
                            {selectedFileItem.validation.detectedMatch.matchedByteRange[1] - 1}]
                          </span>
                        )}
                      </div>

                      {selectedFileItem.validation.isEmpty ? (
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 italic">
                          0-byte empty file — no bytes available to display.
                        </div>
                      ) : (
                        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono text-center">
                          {selectedFileItem.hexPreview.map((hex, idx) => {
                            const range = selectedFileItem.validation.detectedMatch?.matchedByteRange;
                            const isSig = Boolean(range && idx >= range[0] && idx < range[1]);
                            return (
                              <div
                                key={idx}
                                title={`Offset 0x${idx.toString(16).toUpperCase().padStart(2, '0')} (byte ${idx}) | ASCII: ${selectedFileItem.asciiPreview[idx]}`}
                                className={`p-2 rounded-lg border text-xs font-black flex flex-col items-center ${
                                  isSig
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                <span className="text-[9px] text-slate-400 dark:text-slate-500 font-normal">
                                  {idx.toString(16).toUpperCase().padStart(2, '0')}
                                </span>
                                <span>{hex}</span>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
                                  {selectedFileItem.asciiPreview[idx]}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 4: COMPARE WORKSPACE ==================== */}
      {activeTab === 'compare' && (
        <div className="space-y-6">
          <div className="bg-slate-50/70 dark:bg-slate-900/60 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="compare-ext-select" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  File Extension
                </label>
                <select
                  id="compare-ext-select"
                  value={compareExt}
                  onChange={(e) => setCompareExt(e.target.value)}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#518231] text-slate-800 dark:text-white font-mono text-sm"
                >
                  {MIME_DATABASE.map((r) => (
                    <option key={r.extension} value={r.extension}>
                      {r.extension} — {r.mime}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="compare-mime-input" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Candidate Content-Type Header (charset supported)
                </label>
                <input
                  id="compare-mime-input"
                  type="text"
                  list="mime-compare-datalist"
                  value={compareMime}
                  onChange={(e) => setCompareMime(e.target.value)}
                  placeholder="e.g. text/html; charset=utf-8 or application/javascript"
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#518231] text-slate-800 dark:text-white font-mono text-sm"
                />
                <datalist id="mime-compare-datalist">
                  {Array.from(new Set(MIME_DATABASE.flatMap((r) => [r.mime, ...(r.alternatives || [])]))).map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">Test scenarios:</span>
              {COMPARE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setCompareExt(p.ext);
                    setCompareMime(p.mime);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-[#518231] text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {compareResult && (
            <div className="space-y-5">
              <div
                className={`p-5 rounded-2xl border flex flex-wrap items-start justify-between gap-4 shadow-sm ${
                  compareResult.state === 'exact'
                    ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900'
                    : compareResult.state === 'danger'
                      ? 'bg-red-50 dark:bg-red-950/25 border-red-200 dark:border-red-900'
                      : 'bg-amber-50 dark:bg-amber-950/25 border-amber-200 dark:border-amber-900'
                }`}
              >
                <div className="flex items-start gap-4 flex-1 min-w-[240px]">
                  {compareResult.state === 'exact' ? (
                    <ShieldCheck className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" size={24} />
                  ) : compareResult.state === 'danger' ? (
                    <ShieldAlert className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" size={24} />
                  ) : (
                    <AlertTriangle className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" size={24} />
                  )}
                  <div className="space-y-1">
                    <div
                      className={`font-extrabold text-lg ${
                        compareResult.state === 'exact'
                          ? 'text-emerald-900 dark:text-emerald-300'
                          : compareResult.state === 'danger'
                            ? 'text-red-900 dark:text-red-300'
                            : 'text-amber-900 dark:text-amber-300'
                      }`}
                    >
                      {compareResult.heading}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 text-sm font-medium leading-relaxed">
                      {compareResult.details}
                    </p>
                  </div>
                </div>

                {compareResult.state !== 'exact' && (
                  <button
                    type="button"
                    onClick={() => setCompareMime(compareResult.canonicalMime)}
                    className="px-3.5 py-2 bg-[#518231] hover:bg-[#436c29] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
                  >
                    <Sparkles size={13} />
                    <span>Use Canonical ({compareResult.canonicalMime})</span>
                  </button>
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Activity className="text-[#518231]" size={16} />
                    <span>Cross-Reference Alignment Matrix</span>
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadDiagnostics('json')}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      Export JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadDiagnostics('txt')}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      Export TXT
                    </button>
                  </div>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  <div className="py-3 flex flex-wrap justify-between items-center gap-2">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Parsed Media Type</span>
                    <span className="font-extrabold text-slate-900 dark:text-white font-mono">
                      {compareResult.parsedMime}
                      {compareResult.parsedParams ? (
                        <span className="ml-2 text-xs font-normal text-slate-500">({compareResult.parsedParams})</span>
                      ) : null}
                    </span>
                  </div>
                  <div className="py-3 flex flex-wrap justify-between items-center gap-2">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Canonical IANA Type</span>
                    <span className="font-extrabold text-[#518231] dark:text-[#6fa844] font-mono">
                      {compareResult.canonicalMime}
                    </span>
                  </div>
                  <div className="py-3 flex flex-wrap justify-between items-center gap-2">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Mapped Category</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{compareResult.category}</span>
                  </div>
                  <div className="py-3">
                    <span className="text-slate-500 dark:text-slate-400 font-medium block mb-1">
                      Strict nosniff &amp; Browser Compatibility
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">{compareResult.compatibility}</span>
                  </div>
                  <div className="py-3">
                    <span className="text-slate-500 dark:text-slate-400 font-medium block mb-1">Security Profile</span>
                    <span className="text-slate-700 dark:text-slate-300">{compareResult.security}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 5: REFERENCE TABLE & ACCEPT BUILDER ==================== */}
      {activeTab === 'database' && (
        <div className="space-y-6">
          {/* Interactive <input accept> & Allowlist Builder */}
          <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold flex items-center gap-2">
                  <Sparkles size={15} className="text-[#6fa844]" />
                  <span>Upload Allowlist &amp; &lt;input accept&gt; Builder ({acceptBuilderOutput.count} selected)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Check rows in the table below or choose a quick preset to generate copy-ready upload rules.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedAcceptExts(['.png', '.jpg', '.jpeg', '.webp', '.avif'])}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
                >
                  Web Images
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAcceptExts(['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.csv'])}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
                >
                  Office Docs
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAcceptExts(['.mp4', '.webm', '.mp3', '.wav', '.m4a'])}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
                >
                  Audio/Video
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAcceptExts([])}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-red-900/60 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            {acceptBuilderOutput.count > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 pt-1">
                {[
                  { id: 'htmlAccept', label: 'HTML File Input', value: acceptBuilderOutput.htmlAccept },
                  { id: 'httpAccept', label: 'HTTP Accept Header', value: acceptBuilderOutput.httpAccept },
                  { id: 'jsArray', label: 'JS/TS Allowlist Array', value: acceptBuilderOutput.jsArray },
                ].map((item) => (
                  <div key={item.id} className="bg-slate-950 rounded-xl p-3 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        {item.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.value, item.id)}
                        className="text-[11px] font-bold text-[#6fa844] hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {copiedAction === item.id ? <Check size={12} /> : <Copy size={12} />}
                        <span>{copiedAction === item.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <code className="block text-[11px] font-mono text-slate-200 break-all max-h-16 overflow-y-auto">
                      {item.value}
                    </code>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Search & Filters */}
          <div className="bg-slate-50/70 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap md:flex-nowrap gap-3 items-center">
            <div className="flex-1 min-w-[200px] relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search size={16} />
              </div>
              <input
                type="text"
                value={dbSearch}
                onChange={(e) => setDbSearch(e.target.value)}
                placeholder="Filter by extension, MIME, alias, RFC, or description..."
                className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#518231] text-slate-800 dark:text-white text-xs font-mono"
              />
            </div>

            <select
              value={dbCategory}
              onChange={(e) => setDbCategory(e.target.value)}
              className="px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white text-xs font-bold"
            >
              <option value="all">All Categories ({MIME_DATABASE.length})</option>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>

            <select
              value={dbRiskFilter}
              onChange={(e) => setDbRiskFilter(e.target.value as 'all' | SecurityRisk)}
              className="px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white text-xs font-bold"
            >
              <option value="all">All Risk Levels</option>
              <option value="safe">Safe Only</option>
              <option value="medium">Medium Risk</option>
              <option value="high">High Risk</option>
            </select>

            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {filteredDbRecords.length} / {MIME_DATABASE.length}
            </span>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 font-extrabold uppercase border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3.5 w-10 text-center">Pick</th>
                    <th className="px-4 py-3.5">Extension</th>
                    <th className="px-4 py-3.5">Canonical MIME Type</th>
                    <th className="px-4 py-3.5">Risk</th>
                    <th className="px-4 py-3.5">Description</th>
                    <th className="px-4 py-3.5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredDbRecords.map((r) => {
                    const checked = selectedAcceptExts.includes(r.extension);
                    const riskStyle = getRiskBadgeStyle(r.riskLevel);
                    return (
                      <tr key={r.extension} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3.5 text-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAcceptExt(r.extension)}
                            aria-label={`Include ${r.extension} in Accept builder`}
                            className="rounded border-slate-300 accent-[#518231] cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-3.5 font-mono font-black text-slate-900 dark:text-white whitespace-nowrap">
                          {r.extension}
                        </td>
                        <td className="px-4 py-3.5 font-mono font-bold text-[#518231] dark:text-[#6fa844]">
                          {r.mime}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${riskStyle.className}`}>
                            {riskStyle.label}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400 max-w-sm truncate" title={r.description}>
                          {r.description}
                        </td>
                        <td className="px-4 py-3.5 text-center whitespace-nowrap">
                          <div className="flex justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => selectLookupRecord(r, true)}
                              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#518231] hover:text-white text-slate-600 dark:text-slate-300 font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                              title="Inspect Full Specs & Server Config"
                            >
                              <FileSearch size={12} />
                              <span>Inspect</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(r.mime, `dbCopy-${r.extension}`)}
                              className="p-1.5 hover:text-[#518231] text-slate-400 rounded transition-colors cursor-pointer"
                              title="Copy MIME Type"
                            >
                              {copiedAction === `dbCopy-${r.extension}` ? (
                                <Check size={14} className="text-green-500" />
                              ) : (
                                <Copy size={14} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredDbRecords.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-slate-400 italic">
                        No MIME records found matching your search filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
