// ═══════════════════════════════════════════════════════════════════════════
// CSV Viewer & Analyzer Core Engine — RFC-4180 Parser, Statistical Profiler,
// Multi-Column Sort/Filter, Data Cleaners, and 7-Format Converters
// ═══════════════════════════════════════════════════════════════════════════

export type ColumnDataType =
  | 'number'
  | 'currency'
  | 'percent'
  | 'date'
  | 'boolean'
  | 'email'
  | 'url'
  | 'text'
  | 'mixed'
  | 'empty';

export interface ValidationError {
  row: number; // 1-indexed source line/row number (0 for global)
  dataRowIndex?: number; // 0-indexed index in `rows` array for click-to-jump
  message: string;
  severity: 'error' | 'warning';
  code: 'unclosed-quote' | 'ragged-short' | 'ragged-long' | 'empty-header' | 'duplicate-header' | 'empty-row';
}

export interface ParsedCSV {
  headers: string[];
  rows: string[][];
  errors: ValidationError[];
  delimiter: string;
  hasBom: boolean;
  lineEnding: 'CRLF' | 'LF' | 'CR' | 'mixed';
  rawRowCount: number;
}

export interface TopValueItem {
  value: string;
  count: number;
  pct: number;
}

export interface NumericStats {
  count: number;
  sum: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  stdDev: number;
  p95: number;
  histogram: number[]; // 10 bins
}

export interface ColumnInfo {
  name: string;
  type: ColumnDataType;
  visible: boolean;
  width: number;
  order: number;
  emptyCells: number;
  nonEmptyCells: number;
  uniqueCount: number;
  completenessPct: number;
  topValues: TopValueItem[];
  numericStats?: NumericStats;
}

export interface CSVAnalytics {
  rowCount: number;
  columnCount: number;
  totalCells: number;
  emptyCells: number;
  completenessPct: number;
  duplicateRows: number;
  fileSizeEstimate: string;
  largestColumn: string;
  columns: ColumnInfo[];
}

export interface SearchResult {
  displayRowIndex: number;
  originalRowIndex: number;
  col: number;
}

export interface SortConfig {
  column: number;
  direction: 'asc' | 'desc';
}

export type FilterOperator =
  | 'contains'
  | 'notContains'
  | 'equals'
  | 'startsWith'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'between'
  | 'empty'
  | 'notEmpty'
  | 'regex';

export interface FilterConfig {
  id: string;
  column: number;
  operator: FilterOperator;
  value: string;
  value2?: string;
}

export interface RowEntry {
  originalIndex: number;
  data: string[];
}

export interface ParseOptions {
  delimiter?: string; // 'auto' | ',' | ';' | '\t' | '|' | custom
  hasHeader?: boolean;
}

// ─── Number & Date Parsing Helpers ──────────────────────────────────────────

const CURRENCY_RE = /^([($€£¥₹+-\s]*)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?([)€£¥₹\s]*)$/;
const PERCENT_RE = /^([+-]?\d+(?:,\d{3})*(?:\.\d+)?)\s*%$/;
const PLAIN_NUMBER_RE = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const GROUPED_NUMBER_RE = /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;

export function parseNumericValue(raw: string): number | null {
  const s = raw.trim();
  if (!s) return null;

  if (PLAIN_NUMBER_RE.test(s)) {
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  if (GROUPED_NUMBER_RE.test(s)) {
    const n = Number(s.replace(/,/g, ''));
    return Number.isFinite(n) ? n : null;
  }

  const pctMatch = s.match(PERCENT_RE);
  if (pctMatch) {
    const n = Number(pctMatch[1].replace(/,/g, ''));
    return Number.isFinite(n) ? n : null;
  }

  // Currency e.g. $1,250.50, -$42.00, ($120.50), €99.90
  if (/[€£¥₹$]/.test(s)) {
    const isAccountingNeg = s.startsWith('(') && s.endsWith(')');
    const stripped = s.replace(/[($€£¥₹),\s]/g, '');
    if (PLAIN_NUMBER_RE.test(stripped)) {
      const n = Number(stripped);
      if (Number.isFinite(n)) return isAccountingNeg ? -Math.abs(n) : n;
    }
  }

  return null;
}

const DATE_PATTERNS = [
  /^\d{4}-\d{2}-\d{2}(?:[T\s]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/, // ISO 8601
  /^\d{1,2}\/\d{1,2}\/\d{2,4}$/, // MM/DD/YYYY or DD/MM/YYYY
  /^\d{1,2}-\d{1,2}-\d{4}$/, // MM-DD-YYYY
  /^\d{4}\/\d{2}\/\d{2}$/, // YYYY/MM/DD
  /^\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4}$/, // 1 Jan 2024
  /^[A-Za-z]{3,9}\s+\d{1,2},\s*\d{4}$/, // Jan 1, 2024
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

export function isDateLike(raw: string): boolean {
  const s = raw.trim();
  if (!s || s.length < 6 || s.length > 40) return false;
  return DATE_PATTERNS.some((p) => p.test(s));
}

export function parseDateTimestamp(raw: string): number | null {
  if (!isDateLike(raw)) return null;
  const ts = Date.parse(raw.trim());
  return Number.isFinite(ts) ? ts : null;
}

// ─── Quote-Aware Delimiter Auto-Detection ───────────────────────────────────

export function detectDelimiter(text: string): string {
  const candidates = [',', ';', '\t', '|'];
  const sampleLimit = Math.min(text.length, 32768);
  const sample = text.slice(0, sampleLimit);

  // Extract up to 15 logical lines respecting properly opened quoted fields
  const logicalLines: string[] = [];
  let cur = '';
  let inQuotes = false;
  let atFieldStart = true;

  for (let i = 0; i < sample.length && logicalLines.length < 15; i++) {
    const ch = sample[i];
    const next = i + 1 < sample.length ? sample[i + 1] : '';
    if (inQuotes) {
      if (ch === '"') {
        if (next === '"') {
          cur += '""';
          i++;
        } else {
          inQuotes = false;
          cur += ch;
        }
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"' && atFieldStart) {
        inQuotes = true;
        cur += ch;
        atFieldStart = false;
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && next === '\n') i++;
        if (cur.trim().length > 0) logicalLines.push(cur);
        cur = '';
        atFieldStart = true;
      } else {
        cur += ch;
        atFieldStart = ch === ',' || ch === ';' || ch === '\t' || ch === '|';
      }
    }
  }
  if (cur.trim().length > 0 && logicalLines.length < 15) {
    logicalLines.push(cur);
  }

  if (logicalLines.length === 0) return ',';

  let best = ',';
  let bestScore = -1;

  for (const delim of candidates) {
    const counts = logicalLines.map((line) => {
      let count = 0;
      let inQ = false;
      let fieldStart = true;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        const next = i + 1 < line.length ? line[i + 1] : '';
        if (inQ) {
          if (ch === '"') {
            if (next === '"') i++;
            else inQ = false;
          }
        } else {
          if (ch === '"' && fieldStart) {
            inQ = true;
            fieldStart = false;
          } else if (ch === delim) {
            count++;
            fieldStart = true;
          } else {
            fieldStart = false;
          }
        }
      }
      return count;
    });

    const firstCount = counts[0];
    if (firstCount === 0 && counts.every((c) => c === 0)) continue;

    const minC = Math.min(...counts);
    const maxC = Math.max(...counts);
    const total = counts.reduce((a, b) => a + b, 0);
    const exactMatch = minC === maxC && firstCount > 0;
    const variance = maxC - minC;

    // Heavily reward consistent positive delimiter count across all sampled lines
    let score = exactMatch
      ? firstCount * logicalLines.length * 20 + 100
      : total * 2 - variance * 15;

    // Slight tiebreaker preference for comma when counts match identically
    if (delim === ',') score += 0.5;

    if (score > bestScore) {
      bestScore = score;
      best = delim;
    }
  }

  return best;
}

// ─── RFC-4180 Resilient CSV Parser ──────────────────────────────────────────

export function parseCSV(text: string, options: ParseOptions = {}): ParsedCSV {
  if (!text || !text.trim()) {
    return {
      headers: [],
      rows: [],
      errors: [],
      delimiter: options.delimiter && options.delimiter !== 'auto' ? options.delimiter : ',',
      hasBom: false,
      lineEnding: 'LF',
      rawRowCount: 0,
    };
  }

  const hasBom = text.charCodeAt(0) === 0xfeff;
  const input = hasBom ? text.slice(1) : text;

  // Detect dominant line ending
  let crlfCount = 0;
  let lfCount = 0;
  let crCount = 0;
  const leScan = Math.min(input.length, 65536);
  for (let k = 0; k < leScan; k++) {
    const c = input.charCodeAt(k);
    if (c === 13) {
      if (k + 1 < leScan && input.charCodeAt(k + 1) === 10) {
        crlfCount++;
        k++;
      } else {
        crCount++;
      }
    } else if (c === 10) {
      lfCount++;
    }
  }
  const activeTypes = [crlfCount > 0, lfCount > 0, crCount > 0].filter(Boolean).length;
  const lineEnding: ParsedCSV['lineEnding'] =
    activeTypes > 1 ? 'mixed' : crlfCount > 0 ? 'CRLF' : crCount > 0 ? 'CR' : 'LF';

  const delimiter =
    options.delimiter && options.delimiter !== 'auto'
      ? options.delimiter
      : detectDelimiter(input);
  const hasHeader = options.hasHeader !== false;

  const errors: ValidationError[] = [];
  const records: { fields: string[]; startLine: number }[] = [];

  let currentField = '';
  let currentRow: string[] = [];
  let inQuotes = false;
  let quoteOpenedLine = 1;
  let lineNum = 1;
  let rowStartLine = 1;
  let i = 0;
  const len = input.length;

  while (i < len) {
    const char = input[i];
    const nextChar = i + 1 < len ? input[i + 1] : '';

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          // RFC 4180 escaped double quote
          currentField += '"';
          i += 2;
        } else {
          // Close quoted field
          inQuotes = false;
          i++;
        }
      } else {
        if (char === '\r' && nextChar === '\n') {
          currentField += '\n';
          lineNum++;
          i += 2;
        } else if (char === '\n' || char === '\r') {
          currentField += '\n';
          lineNum++;
          i++;
        } else {
          currentField += char;
          i++;
        }
      }
    } else {
      // RFC 4180 FIX: `"` only enters quote mode at the very START of a field (currentField.length === 0)!
      // Mid-field quotes (e.g. `MacBook Pro 16"`, `27" 4K Monitor`) are preserved cleanly as literal characters!
      if (char === '"' && currentField.length === 0) {
        inQuotes = true;
        quoteOpenedLine = lineNum;
        i++;
      } else if (char === delimiter) {
        currentRow.push(currentField);
        currentField = '';
        i++;
      } else if (char === '\r' && nextChar === '\n') {
        currentRow.push(currentField);
        currentField = '';
        records.push({ fields: currentRow, startLine: rowStartLine });
        currentRow = [];
        lineNum++;
        rowStartLine = lineNum;
        i += 2;
      } else if (char === '\n' || char === '\r') {
        currentRow.push(currentField);
        currentField = '';
        records.push({ fields: currentRow, startLine: rowStartLine });
        currentRow = [];
        lineNum++;
        rowStartLine = lineNum;
        i++;
      } else {
        currentField += char;
        i++;
      }
    }
  }

  // Flag unclosed quote at EOF explicitly!
  if (inQuotes) {
    errors.push({
      row: quoteOpenedLine,
      message: `Unclosed quoted field starting at source line ${quoteOpenedLine} reached end of file.`,
      severity: 'error',
      code: 'unclosed-quote',
    });
  }

  // Push trailing row if non-empty
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    records.push({ fields: currentRow, startLine: rowStartLine });
  }

  // Trim trailing completely empty blank lines (common trailing newline artifact)
  while (records.length > 0 && records[records.length - 1].fields.every((f) => f === '')) {
    records.pop();
  }

  if (records.length === 0) {
    return { headers: [], rows: [], errors, delimiter, hasBom, lineEnding, rawRowCount: 0 };
  }

  let headers: string[];
  let dataRecords: { fields: string[]; startLine: number }[];

  if (hasHeader) {
    headers = records[0].fields;
    dataRecords = records.slice(1);
  } else {
    let maxCols = 0;
    for (let r = 0; r < records.length; r++) {
      if (records[r].fields.length > maxCols) maxCols = records[r].fields.length;
    }
    headers = Array.from({ length: maxCols }, (_, idx) => `Column ${idx + 1}`);
    dataRecords = records;
  }

  const expectedCols = headers.length;
  const normalizedRows: string[][] = new Array(dataRecords.length);

  for (let idx = 0; idx < dataRecords.length; idx++) {
    const rec = dataRecords[idx];
    const row = rec.fields;
    if (row.length < expectedCols) {
      errors.push({
        row: rec.startLine,
        dataRowIndex: idx,
        message: `Line ${rec.startLine} has ${row.length} columns (expected ${expectedCols}); padded with empty cells.`,
        severity: 'warning',
        code: 'ragged-short',
      });
      const padded = new Array<string>(expectedCols);
      for (let c = 0; c < row.length; c++) padded[c] = row[c];
      for (let c = row.length; c < expectedCols; c++) padded[c] = '';
      normalizedRows[idx] = padded;
    } else if (row.length > expectedCols) {
      errors.push({
        row: rec.startLine,
        dataRowIndex: idx,
        message: `Line ${rec.startLine} has ${row.length} columns (expected ${expectedCols}); ${row.length - expectedCols} extra cell(s) truncated.`,
        severity: 'error',
        code: 'ragged-long',
      });
      normalizedRows[idx] = row.slice(0, expectedCols);
    } else {
      normalizedRows[idx] = row;
    }
  }

  return {
    headers,
    rows: normalizedRows,
    errors,
    delimiter,
    hasBom,
    lineEnding,
    rawRowCount: dataRecords.length,
  };
}

// ─── Deep Statistical Column Profiler & Analyzer ────────────────────────────

function computeNumericStats(nums: number[]): NumericStats | undefined {
  const count = nums.length;
  if (count === 0) return undefined;

  let sum = 0;
  let min = Infinity;
  let max = -Infinity;

  for (let i = 0; i < count; i++) {
    const v = nums[i];
    sum += v;
    if (v < min) min = v;
    if (v > max) max = v;
  }

  const mean = sum / count;
  let sqDiffSum = 0;
  for (let i = 0; i < count; i++) {
    const d = nums[i] - mean;
    sqDiffSum += d * d;
  }
  const stdDev = Math.sqrt(sqDiffSum / count);

  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const p95Idx = Math.min(count - 1, Math.floor(count * 0.95));
  const p95 = sorted[p95Idx];

  // Build 10-bin histogram
  const histogram = new Array<number>(10).fill(0);
  const span = max - min;
  if (span > 0) {
    for (let i = 0; i < count; i++) {
      const bin = Math.min(9, Math.floor(((nums[i] - min) / span) * 10));
      histogram[bin]++;
    }
  } else {
    histogram[5] = count;
  }

  return { count, sum, mean, median, min, max, stdDev, p95, histogram };
}

export function buildColumnInfo(headers: string[], rows: string[][]): ColumnInfo[] {
  const rowCount = rows.length;
  return headers.map((name, colIdx) => {
    let emptyCells = 0;
    let maxLen = name.length;

    let plainNumCount = 0;
    let currencyCount = 0;
    let percentCount = 0;
    let dateCount = 0;
    let booleanCount = 0;
    let emailCount = 0;
    let urlCount = 0;

    const numericValues: number[] = [];
    const freqMap = new Map<string, number>();

    for (let r = 0; r < rowCount; r++) {
      const raw = rows[r][colIdx] ?? '';
      if (raw.length > maxLen) maxLen = raw.length;
      const trimmed = raw.trim();
      if (!trimmed) {
        emptyCells++;
        continue;
      }

      // Track distinct frequencies (cap map growth on ultra-high-cardinality 500k columns while keeping exact count up to 100k)
      if (freqMap.size < 100000 || freqMap.has(trimmed)) {
        freqMap.set(trimmed, (freqMap.get(trimmed) || 0) + 1);
      }

      const lower = trimmed.toLowerCase();
      if (lower === 'true' || lower === 'false' || lower === 'yes' || lower === 'no') {
        booleanCount++;
      } else if (EMAIL_RE.test(trimmed)) {
        emailCount++;
      } else if (URL_RE.test(trimmed)) {
        urlCount++;
      } else if (PERCENT_RE.test(trimmed)) {
        percentCount++;
        const n = parseNumericValue(trimmed);
        if (n !== null) numericValues.push(n);
      } else if (/[€£¥₹$]/.test(trimmed) && CURRENCY_RE.test(trimmed)) {
        const n = parseNumericValue(trimmed);
        if (n !== null) {
          currencyCount++;
          numericValues.push(n);
        }
      } else if (PLAIN_NUMBER_RE.test(trimmed) || GROUPED_NUMBER_RE.test(trimmed)) {
        const n = parseNumericValue(trimmed);
        if (n !== null) {
          plainNumCount++;
          numericValues.push(n);
        }
      } else if (isDateLike(trimmed)) {
        dateCount++;
      }
    }

    const nonEmptyCells = rowCount - emptyCells;
    const completenessPct = rowCount > 0 ? Math.round((nonEmptyCells / rowCount) * 1000) / 10 : 100;
    const threshold = nonEmptyCells * 0.8;

    let type: ColumnDataType = 'text';
    if (nonEmptyCells === 0) {
      type = 'empty';
    } else if (booleanCount >= threshold) {
      type = 'boolean';
    } else if (currencyCount >= threshold) {
      type = 'currency';
    } else if (percentCount >= threshold) {
      type = 'percent';
    } else if (plainNumCount + currencyCount + percentCount >= threshold) {
      type = 'number';
    } else if (dateCount >= threshold) {
      type = 'date';
    } else if (emailCount >= threshold) {
      type = 'email';
    } else if (urlCount >= threshold) {
      type = 'url';
    } else if (
      plainNumCount + currencyCount + percentCount + dateCount + booleanCount > threshold
    ) {
      type = 'mixed';
    }

    // Top 5 most frequent values
    const topValues: TopValueItem[] = Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([value, count]) => ({
        value,
        count,
        pct: nonEmptyCells > 0 ? Math.round((count / nonEmptyCells) * 1000) / 10 : 0,
      }));

    const isNumericType = type === 'number' || type === 'currency' || type === 'percent';
    const numericStats = isNumericType ? computeNumericStats(numericValues) : undefined;

    return {
      name,
      type,
      visible: true,
      width: Math.min(Math.max(maxLen * 8.5 + 32, 110), 340),
      order: colIdx,
      emptyCells,
      nonEmptyCells,
      uniqueCount: freqMap.size,
      completenessPct,
      topValues,
      numericStats,
    };
  });
}

export function analyzeCSV(
  headers: string[],
  rows: string[][],
  existingColumns?: ColumnInfo[],
  rawByteLength?: number
): CSVAnalytics {
  const columns = existingColumns && existingColumns.length === headers.length
    ? existingColumns
    : buildColumnInfo(headers, rows);

  let emptyCells = 0;
  let duplicateRows = 0;
  const seenRows = new Set<string>();
  let totalChars = headers.join(',').length;

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const key = row.join('\x00');
    if (seenRows.has(key)) duplicateRows++;
    else seenRows.add(key);

    for (let c = 0; c < row.length; c++) {
      const cell = row[c];
      totalChars += cell.length + 1;
      if (!cell || cell.trim() === '') emptyCells++;
    }
  }

  let largestColIdx = 0;
  let largestColWeight = -1;
  for (let i = 0; i < columns.length; i++) {
    const w = columns[i].width * columns[i].nonEmptyCells;
    if (w > largestColWeight) {
      largestColWeight = w;
      largestColIdx = i;
    }
  }

  const bytes = rawByteLength ?? totalChars;
  const fileSizeEstimate =
    bytes < 1024
      ? `${bytes} B`
      : bytes < 1048576
        ? `${(bytes / 1024).toFixed(1)} KB`
        : `${(bytes / 1048576).toFixed(2)} MB`;

  const totalCells = rows.length * headers.length;
  const completenessPct =
    totalCells > 0 ? Math.round(((totalCells - emptyCells) / totalCells) * 1000) / 10 : 100;

  return {
    rowCount: rows.length,
    columnCount: headers.length,
    totalCells,
    emptyCells,
    completenessPct,
    duplicateRows,
    fileSizeEstimate,
    largestColumn: headers[largestColIdx] || '',
    columns,
  };
}

// ─── Validation ─────────────────────────────────────────────────────────────

export function validateCSV(
  headers: string[],
  rows: string[][],
  parseErrors: ValidationError[]
): ValidationError[] {
  const allErrors: ValidationError[] = [...parseErrors];

  headers.forEach((h, idx) => {
    if (h.trim() === '') {
      allErrors.push({
        row: 1,
        message: `Column ${idx + 1} has an empty header name.`,
        severity: 'warning',
        code: 'empty-header',
      });
    }
  });

  const seenHeaders = new Map<string, number>();
  headers.forEach((h, idx) => {
    const lower = h.trim().toLowerCase();
    if (lower) {
      const firstIdx = seenHeaders.get(lower);
      if (firstIdx !== undefined) {
        allErrors.push({
          row: 1,
          message: `Duplicate header "${h}" at column ${idx + 1} (matches column ${firstIdx + 1}).`,
          severity: 'warning',
          code: 'duplicate-header',
        });
      } else {
        seenHeaders.set(lower, idx);
      }
    }
  });

  // Cap empty-row diagnostics to 200 items so giant dirty files stay snappy
  let emptyRowWarnings = 0;
  for (let idx = 0; idx < rows.length; idx++) {
    const row = rows[idx];
    let allEmpty = true;
    for (let c = 0; c < row.length; c++) {
      if (row[c] && row[c].trim() !== '') {
        allEmpty = false;
        break;
      }
    }
    if (allEmpty) {
      emptyRowWarnings++;
      if (emptyRowWarnings <= 200) {
        allErrors.push({
          row: idx + 2,
          dataRowIndex: idx,
          message: `Row ${idx + 2} is entirely empty.`,
          severity: 'warning',
          code: 'empty-row',
        });
      }
    }
  }

  return allErrors;
}

// ─── Multi-Column Sorting & Advanced Filtering ──────────────────────────────

export function sortRowEntries(entries: RowEntry[], sorts: SortConfig[]): RowEntry[] {
  if (sorts.length === 0) return entries;
  return [...entries].sort((a, b) => {
    for (let s = 0; s < sorts.length; s++) {
      const { column, direction } = sorts[s];
      const va = (a.data[column] ?? '').trim();
      const vb = (b.data[column] ?? '').trim();

      // Always keep empty values at the bottom regardless of sort direction
      if (va === '' && vb === '') continue;
      if (va === '') return 1;
      if (vb === '') return -1;

      const numA = parseNumericValue(va);
      const numB = parseNumericValue(vb);
      let cmp: number;

      if (numA !== null && numB !== null) {
        cmp = numA - numB;
      } else {
        const tsA = parseDateTimestamp(va);
        const tsB = parseDateTimestamp(vb);
        if (tsA !== null && tsB !== null) {
          cmp = tsA - tsB;
        } else {
          cmp = va.localeCompare(vb, undefined, { numeric: true, sensitivity: 'base' });
        }
      }

      if (cmp !== 0) return direction === 'asc' ? cmp : -cmp;
    }
    return a.originalIndex - b.originalIndex;
  });
}

export function filterRowEntries(
  entries: RowEntry[],
  globalQuery: string,
  filters: FilterConfig[]
): RowEntry[] {
  const gq = globalQuery.trim().toLowerCase();
  const activeFilters = filters.filter(
    (f) => f.operator === 'empty' || f.operator === 'notEmpty' || f.value.trim() !== ''
  );

  if (!gq && activeFilters.length === 0) return entries;

  // Precompile regex filters safely
  const compiledRegex = new Map<string, RegExp | null>();
  for (const f of activeFilters) {
    if (f.operator === 'regex') {
      try {
        compiledRegex.set(f.id, new RegExp(f.value, 'i'));
      } catch {
        compiledRegex.set(f.id, null);
      }
    }
  }

  return entries.filter((entry) => {
    const row = entry.data;

    if (gq) {
      let matchedGlobal = false;
      for (let c = 0; c < row.length; c++) {
        if ((row[c] ?? '').toLowerCase().includes(gq)) {
          matchedGlobal = true;
          break;
        }
      }
      if (!matchedGlobal) return false;
    }

    for (let i = 0; i < activeFilters.length; i++) {
      const f = activeFilters[i];
      const raw = row[f.column] ?? '';
      const valLower = raw.toLowerCase();
      const targetLower = f.value.toLowerCase();

      switch (f.operator) {
        case 'contains':
          if (!valLower.includes(targetLower)) return false;
          break;
        case 'notContains':
          if (valLower.includes(targetLower)) return false;
          break;
        case 'equals':
          if (valLower.trim() !== targetLower.trim()) return false;
          break;
        case 'startsWith':
          if (!valLower.startsWith(targetLower)) return false;
          break;
        case 'empty':
          if (raw.trim() !== '') return false;
          break;
        case 'notEmpty':
          if (raw.trim() === '') return false;
          break;
        case 'gt':
        case 'gte':
        case 'lt':
        case 'lte': {
          const n = parseNumericValue(raw);
          const t = parseNumericValue(f.value);
          if (n === null || t === null) return false;
          if (f.operator === 'gt' && !(n > t)) return false;
          if (f.operator === 'gte' && !(n >= t)) return false;
          if (f.operator === 'lt' && !(n < t)) return false;
          if (f.operator === 'lte' && !(n <= t)) return false;
          break;
        }
        case 'between': {
          const n = parseNumericValue(raw);
          const lo = parseNumericValue(f.value);
          const hi = parseNumericValue(f.value2 ?? '');
          if (n === null || lo === null || hi === null) return false;
          const minV = Math.min(lo, hi);
          const maxV = Math.max(lo, hi);
          if (n < minV || n > maxV) return false;
          break;
        }
        case 'regex': {
          const re = compiledRegex.get(f.id);
          if (!re || !re.test(raw)) return false;
          break;
        }
      }
    }

    return true;
  });
}

export function searchEntries(
  entries: RowEntry[],
  visibleColIndices: number[],
  query: string,
  caseSensitive: boolean
): SearchResult[] {
  if (!query) return [];
  const results: SearchResult[] = [];
  const q = caseSensitive ? query : query.toLowerCase();

  for (let dIdx = 0; dIdx < entries.length; dIdx++) {
    const entry = entries[dIdx];
    const row = entry.data;
    for (let k = 0; k < visibleColIndices.length; k++) {
      const c = visibleColIndices[k];
      const cell = row[c] ?? '';
      const haystack = caseSensitive ? cell : cell.toLowerCase();
      if (haystack.includes(q)) {
        results.push({ displayRowIndex: dIdx, originalRowIndex: entry.originalIndex, col: c });
        if (results.length >= 20000) return results;
      }
    }
  }
  return results;
}

// ─── 1-Click Data Cleaning Utilities ────────────────────────────────────────

export function deduplicateRows(
  rows: string[][],
  keyColIndex?: number
): { rows: string[][]; removed: number } {
  const seen = new Set<string>();
  const kept: string[][] = [];
  let removed = 0;

  for (let i = 0; i < rows.length; i++) {
    const key =
      keyColIndex !== undefined && keyColIndex >= 0
        ? (rows[i][keyColIndex] ?? '').trim().toLowerCase()
        : rows[i].join('\x00');
    if (seen.has(key)) {
      removed++;
    } else {
      seen.add(key);
      kept.push(rows[i]);
    }
  }
  return { rows: kept, removed };
}

export function removeEmptyRows(rows: string[][]): { rows: string[][]; removed: number } {
  const kept: string[][] = [];
  let removed = 0;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].every((c) => !c || c.trim() === '')) {
      removed++;
    } else {
      kept.push(rows[i]);
    }
  }
  return { rows: kept, removed };
}

export function trimAllCells(
  headers: string[],
  rows: string[][]
): { headers: string[]; rows: string[][]; changedCount: number } {
  let changedCount = 0;
  const newHeaders = headers.map((h) => {
    const t = h.trim();
    if (t !== h) changedCount++;
    return t;
  });
  const newRows = rows.map((row) =>
    row.map((cell) => {
      const t = cell.trim();
      if (t !== cell) changedCount++;
      return t;
    })
  );
  return { headers: newHeaders, rows: newRows, changedCount };
}

export function fixMissingAndDuplicateHeaders(headers: string[]): {
  headers: string[];
  fixedCount: number;
} {
  let fixedCount = 0;
  const counts = new Map<string, number>();
  const result = headers.map((raw, idx) => {
    let base = raw.trim();
    if (!base) {
      base = `Column_${idx + 1}`;
      fixedCount++;
    }
    const lower = base.toLowerCase();
    const prev = counts.get(lower) || 0;
    counts.set(lower, prev + 1);
    if (prev > 0) {
      fixedCount++;
      return `${base}_${prev + 1}`;
    }
    return base;
  });
  return { headers: result, fixedCount };
}

// ─── Bidirectional Conversions & 7-Format Exports ───────────────────────────

function inferJsonValue(raw: string): unknown {
  const t = raw.trim();
  if (t === '') return null;
  const lower = t.toLowerCase();
  if (lower === 'true') return true;
  if (lower === 'false') return false;
  if (PLAIN_NUMBER_RE.test(t) && !(t.length > 1 && t.startsWith('0') && !t.startsWith('0.'))) {
    const n = Number(t);
    if (Number.isSafeInteger(n) || (Number.isFinite(n) && !t.includes('e') && t.length <= 15)) {
      return n;
    }
  }
  return raw;
}

function uniqueKeysFromHeaders(headers: string[]): string[] {
  const counts = new Map<string, number>();
  return headers.map((h, idx) => {
    const base = h.trim() || `column_${idx + 1}`;
    const prev = counts.get(base) || 0;
    counts.set(base, prev + 1);
    return prev > 0 ? `${base}_${prev + 1}` : base;
  });
}

export function csvToJson(
  headers: string[],
  rows: string[][],
  options: { typed?: boolean; format?: 'array' | 'ndjson' } = {}
): string {
  const keys = uniqueKeysFromHeaders(headers);
  const typed = options.typed === true;
  const objects = rows.map((row) => {
    const obj: Record<string, unknown> = {};
    for (let idx = 0; idx < keys.length; idx++) {
      const val = row[idx] ?? '';
      obj[keys[idx]] = typed ? inferJsonValue(val) : val;
    }
    return obj;
  });

  if (options.format === 'ndjson') {
    return objects.map((o) => JSON.stringify(o)).join('\n');
  }
  return JSON.stringify(objects, null, 2);
}

function flattenObject(obj: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenObject(v as Record<string, unknown>, fullKey));
    } else {
      out[fullKey] = v;
    }
  }
  return out;
}

export function jsonToCsv(
  jsonStr: string,
  options: { flattenNested?: boolean } = {}
): ParsedCSV {
  try {
    const raw = JSON.parse(jsonStr);
    const arr = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [raw] : null;
    if (!arr || arr.length === 0) {
      return {
        headers: [],
        rows: [],
        errors: [{ row: 0, message: 'JSON must be a non-empty array of objects (or a JSON object).', severity: 'error', code: 'ragged-short' }],
        delimiter: ',',
        hasBom: false,
        lineEnding: 'LF',
        rawRowCount: 0,
      };
    }

    const normalized = arr.map((item) => {
      if (item === null || typeof item !== 'object' || Array.isArray(item)) {
        return { value: item } as Record<string, unknown>;
      }
      return options.flattenNested ? flattenObject(item as Record<string, unknown>) : (item as Record<string, unknown>);
    });

    const keySet = new Set<string>();
    for (const item of normalized) {
      for (const k of Object.keys(item)) keySet.add(k);
    }
    const headers = Array.from(keySet);
    const rows = normalized.map((item) =>
      headers.map((h) => {
        const val = item[h];
        if (val === null || val === undefined) return '';
        if (typeof val === 'object') return JSON.stringify(val);
        return String(val);
      })
    );

    return {
      headers,
      rows,
      errors: [],
      delimiter: ',',
      hasBom: false,
      lineEnding: 'LF',
      rawRowCount: rows.length,
    };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Unknown JSON syntax error';
    return {
      headers: [],
      rows: [],
      errors: [{ row: 0, message: `Invalid JSON: ${msg}`, severity: 'error', code: 'ragged-short' }],
      delimiter: ',',
      hasBom: false,
      lineEnding: 'LF',
      rawRowCount: 0,
    };
  }
}

/**
 * RFC-4180 CSV field serializer.
 * When `formulaSafe` is enabled, protects Excel/Calc against DDE/Formula Injection
 * (`=`, `@`, `\t`, `\r`, or non-numeric `+`/`-` formulas) WITHOUT corrupting valid negative numbers (`-42.50`)!
 */
export function escapeCSVField(field: string, delimiter: string, formulaSafe = false): string {
  let out = field ?? '';
  if (formulaSafe && out.length > 0) {
    const first = out[0];
    const isPlainSignedNum = (first === '-' || first === '+') && PLAIN_NUMBER_RE.test(out.trim());
    if (!isPlainSignedNum && (first === '=' || first === '@' || first === '\t' || first === '\r' || first === '+' || first === '-')) {
      out = "'" + out;
    }
  }
  if (out.includes(delimiter) || out.includes('"') || out.includes('\n') || out.includes('\r')) {
    return '"' + out.replace(/"/g, '""') + '"';
  }
  return out;
}

export function exportCSV(
  headers: string[],
  rows: string[][],
  options: { delimiter?: string; formulaSafe?: boolean } = {}
): string {
  const delim = options.delimiter || ',';
  const formulaSafe = options.formulaSafe === true;
  const lines = new Array<string>(rows.length + 1);
  lines[0] = headers.map((h) => escapeCSVField(h, delim, formulaSafe)).join(delim);
  for (let i = 0; i < rows.length; i++) {
    lines[i + 1] = rows[i].map((c) => escapeCSVField(c, delim, formulaSafe)).join(delim);
  }
  return lines.join('\n');
}

export function exportTSV(headers: string[], rows: string[][], formulaSafe = false): string {
  return exportCSV(headers, rows, { delimiter: '\t', formulaSafe });
}

export function exportMarkdown(headers: string[], rows: string[][]): string {
  const esc = (s: string) => (s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
  const hdr = `| ${headers.map(esc).join(' | ')} |`;
  const sep = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = rows.map((row) => `| ${headers.map((_, i) => esc(row[i] ?? '')).join(' | ')} |`);
  return [hdr, sep, ...body].join('\n');
}

export function exportSQL(
  headers: string[],
  rows: string[][],
  tableName = 'csv_data',
  columns?: ColumnInfo[]
): string {
  const safeTable = tableName.replace(/[^a-zA-Z0-9_]/g, '_') || 'csv_data';
  const colNames = uniqueKeysFromHeaders(headers).map(
    (h) => h.replace(/[^a-zA-Z0-9_]/g, '_').replace(/^(\d)/, '_$1') || 'col'
  );

  const sqlTypeFor = (idx: number): string => {
    const t = columns?.[idx]?.type;
    if (t === 'number' || t === 'currency' || t === 'percent') return 'NUMERIC';
    if (t === 'boolean') return 'BOOLEAN';
    if (t === 'date') return 'DATE';
    return 'TEXT';
  };

  const createStmt = `CREATE TABLE IF NOT EXISTS "${safeTable}" (\n${colNames
    .map((c, i) => `  "${c}" ${sqlTypeFor(i)}`)
    .join(',\n')}\n);\n`;

  if (rows.length === 0) return createStmt;

  const colList = colNames.map((c) => `"${c}"`).join(', ');
  const insertLines = rows.map((row) => {
    const vals = colNames.map((_, idx) => {
      const raw = row[idx] ?? '';
      if (raw.trim() === '') return 'NULL';
      const t = columns?.[idx]?.type;
      if (t === 'number' && PLAIN_NUMBER_RE.test(raw.trim())) return raw.trim();
      if (t === 'boolean') {
        const l = raw.trim().toLowerCase();
        if (l === 'true' || l === 'yes') return 'TRUE';
        if (l === 'false' || l === 'no') return 'FALSE';
      }
      return `'${raw.replace(/'/g, "''")}'`;
    });
    return `INSERT INTO "${safeTable}" (${colList}) VALUES (${vals.join(', ')});`;
  });

  return `${createStmt}\n${insertLines.join('\n')}`;
}

export function exportTXT(headers: string[], rows: string[][]): string {
  // Compute true visual column widths across headers and rows safely (capped at 48 chars)
  const widths = headers.map((h) => Math.max(h.length, 4));
  const scanLimit = Math.min(rows.length, 5000);
  for (let r = 0; r < scanLimit; r++) {
    for (let c = 0; c < headers.length; c++) {
      const len = (rows[r][c] ?? '').replace(/\r?\n/g, ' ').length;
      if (len > widths[c]) widths[c] = Math.min(len, 48);
    }
  }
  const pad = (s: string, w: number) => {
    const clean = (s ?? '').replace(/\r?\n/g, ' ');
    return clean.length > w ? clean.slice(0, w - 1) + '…' : clean.padEnd(w);
  };
  const headerLine = headers.map((h, i) => pad(h, widths[i])).join(' | ');
  const separator = widths.map((w) => '-'.repeat(w)).join('-+-');
  const dataLines = rows.map((row) =>
    headers.map((_, i) => pad(row[i] ?? '', widths[i])).join(' | ')
  );
  return [headerLine, separator, ...dataLines].join('\n');
}

// ─── Clipboard & Safe Async Download Helpers ────────────────────────────────

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  } catch {
    return false;
  }
}

export function downloadFile(
  content: string | Blob,
  filename: string,
  mimeType: string = 'text/plain'
): void {
  const blob =
    content instanceof Blob ? content : new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Delay revoke so Safari & Firefox reliably finish starting the download!
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// ─── Sample Datasets (RFC-4180 Verified + Real-World Edge Cases) ────────────

export interface SampleDataset {
  name: string;
  description: string;
  csv: string;
}

export const SAMPLE_DATASETS: SampleDataset[] = [
  {
    name: 'Employee Records',
    description: 'HR dataset with salaries, dates, departments & active flags',
    csv: `ID,Name,Department,Position,Salary,Start Date,Active
1,Alice Johnson,Engineering,Senior Developer,125000,2019-03-15,true
2,Bob Smith,Marketing,Marketing Manager,95000,2020-07-01,true
3,Carol Williams,Engineering,Tech Lead,140000,2018-01-10,true
4,David Brown,Sales,Account Executive,85000,2021-04-22,true
5,Eva Martinez,Engineering,Junior Developer,75000,2022-09-05,true
6,Frank Lee,HR,HR Specialist,70000,2020-11-18,true
7,Grace Kim,Marketing,Content Strategist,82000,2021-02-14,true
8,Henry Davis,Engineering,DevOps Engineer,115000,2019-08-20,true
9,Isabel Garcia,Sales,Sales Director,130000,2017-06-30,true
10,James Wilson,Finance,Financial Analyst,90000,2020-03-25,false
11,Karen Taylor,Engineering,QA Engineer,88000,2021-07-12,true
12,Leo Anderson,Marketing,SEO Specialist,78000,2022-01-08,true
13,Maria Thomas,HR,Recruiter,72000,2022-05-19,true
14,Nathan Jackson,Engineering,Backend Developer,110000,2020-10-01,true
15,Olivia White,Sales,Business Development,92000,2021-09-14,true`,
  },
  {
    name: 'Product Catalog',
    description: 'E-commerce inventory with quotes (16", 27") & pricing',
    csv: `SKU,Product Name,Category,Price,Stock,Weight (kg),Rating,Reviews
PRD-001,MacBook Pro 16",Laptops,$2499.99,45,2.14,4.8,1250
PRD-002,Dell XPS 15,Laptops,$1899.99,62,1.86,4.6,890
PRD-003,Mechanical Keyboard,Accessories,$129.99,200,0.95,4.7,456
PRD-004,27" 4K Monitor,Monitors,$549.99,78,6.5,4.5,723
PRD-005,Wireless Mouse,Accessories,$49.99,350,0.08,4.3,1890
PRD-006,USB-C Hub,Accessories,$79.99,180,0.12,4.4,567
PRD-007,Standing Desk,Furniture,$699.99,25,35.0,4.6,234
PRD-008,Ergonomic Chair,Furniture,$449.99,40,18.5,4.7,412
PRD-009,Webcam HD,Accessories,$89.99,150,0.15,4.2,678
PRD-010,Noise Cancelling Headphones,Audio,$299.99,95,0.25,4.8,1567
PRD-011,Portable SSD 1TB,Storage,$109.99,120,0.05,4.7,934
PRD-012,34" Ultrawide Monitor,Monitors,$899.99,30,8.2,4.6,345`,
  },
  {
    name: 'Financial Ledger (Negatives)',
    description: 'Quarterly P&L across regions including negative margins',
    csv: `Quarter,Region,Revenue,Expenses,Net Profit,Growth %,Headcount
Q1 2025,North America,1250000,890000,360000,12.5%,145
Q1 2025,Europe,980000,720000,260000,8.3%,98
Q1 2025,Asia Pacific,750000,520000,230000,15.2%,76
Q1 2025,Latin America,420000,465000,-45000,-3.4%,42
Q2 2025,North America,1380000,950000,430000,10.4%,152
Q2 2025,Europe,1050000,760000,290000,7.1%,102
Q2 2025,Asia Pacific,890000,600000,290000,18.7%,85
Q2 2025,Latin America,460000,330000,130000,9.5%,45
Q3 2025,North America,1420000,980000,440000,2.9%,155
Q3 2025,Europe,1120000,800000,320000,6.7%,108
Q3 2025,Asia Pacific,960000,640000,320000,7.9%,90
Q3 2025,Latin America,510000,360000,150000,10.9%,48`,
  },
  {
    name: 'European Semicolon CSV',
    description: 'Semicolon-delimited export testing auto-delimiter detection',
    csv: `OrderID;Customer;Country;Amount;Status;Date
ORD-101;Müller GmbH;Germany;1450.00;Paid;2025-02-01
ORD-102;Atelier Lumière;France;2390.50;Paid;2025-02-03
ORD-103;Solís S.L.;Spain;875.25;Pending;2025-02-05
ORD-104;Nordic Tech AB;Sweden;3120.00;Paid;2025-02-07
ORD-105;Rossi Design;Italy;640.00;Refunded;2025-02-09`,
  },
  {
    name: 'Dirty Data (Test Validator)',
    description: 'Contains duplicates, blank rows, whitespace & missing cells',
    csv: `ID,Email,Plan,MRR,Notes
101,alice@acme.io,Pro,49,"Active account, annual"
102, bob@startup.dev ,Enterprise,299,  Needs invoice  
101,alice@acme.io,Pro,49,"Active account, annual"
,,,,
103,carol@agency.co,,129,Missing plan
104,dave@corp.com,Starter,19,Normal,ExtraCol`,
  },
];
