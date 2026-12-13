import {
  A11yAuditIssue,
  CellRange,
  ColumnDef,
  DEFAULT_STYLE_CONFIG,
  TableCell,
  TableDocument,
  TableRow,
  TextAlign,
} from './types';
import { nextUid } from './presets';

export interface OpResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export function cloneRows(rows: TableRow[]): TableRow[] {
  return rows.map((row) => ({
    id: row.id,
    cells: row.cells.map((cell) => ({
      ...cell,
      mergedInto: cell.mergedInto ? ([cell.mergedInto[0], cell.mergedInto[1]] as [number, number]) : undefined,
    })),
  }));
}

export function cloneDocument(doc: TableDocument): TableDocument {
  return {
    headers: doc.headers.map((h) => ({ ...h })),
    rows: cloneRows(doc.rows),
    footerCells: [...doc.footerCells],
    style: { ...doc.style },
  };
}

/**
 * Canonical matrix invariant pass:
 * - Guarantees every row has exact length `colsCount`
 * - Clamps every spanning master to grid bounds
 * - Marks every cell covered by a master cleanly as `isMerged: true`
 * - Clears any orphaned `isMerged` flags so ghost holes are mathematically impossible
 */
export function normalizeGridSpans(rowsInput: TableRow[], colsCount: number): TableRow[] {
  const safeCols = Math.max(1, colsCount);
  const rows = cloneRows(rowsInput);
  const rowCount = rows.length;

  // Ensure exact row cell counts and reset derived merged flags first
  for (let r = 0; r < rowCount; r++) {
    const row = rows[r];
    while (row.cells.length < safeCols) {
      row.cells.push({
        id: nextUid('cell'),
        content: '',
        colSpan: 1,
        rowSpan: 1,
        isMerged: false,
      });
    }
    if (row.cells.length > safeCols) {
      row.cells = row.cells.slice(0, safeCols);
    }
    for (let c = 0; c < safeCols; c++) {
      const cell = row.cells[c];
      cell.isMerged = false;
      cell.mergedInto = undefined;
      cell.colSpan = Math.max(1, Math.min(safeCols - c, Math.floor(cell.colSpan || 1)));
      cell.rowSpan = Math.max(1, Math.min(rowCount - r, Math.floor(cell.rowSpan || 1)));
    }
  }

  // Re-apply spans deterministically in row-major order without overlap
  const occupied: boolean[][] = Array.from({ length: rowCount }, () => Array(safeCols).fill(false));

  for (let r = 0; r < rowCount; r++) {
    for (let c = 0; c < safeCols; c++) {
      const cell = rows[r].cells[c];
      if (occupied[r][c]) {
        cell.colSpan = 1;
        cell.rowSpan = 1;
        cell.isMerged = true;
        continue;
      }

      // Clamp colSpan/rowSpan if another earlier span already occupies a slot
      let maxC = cell.colSpan;
      for (let dc = 1; dc < maxC; dc++) {
        if (occupied[r][c + dc]) {
          maxC = dc;
          break;
        }
      }
      let maxR = cell.rowSpan;
      outer: for (let dr = 1; dr < maxR; dr++) {
        for (let dc = 0; dc < maxC; dc++) {
          if (occupied[r + dr][c + dc]) {
            maxR = dr;
            break outer;
          }
        }
      }

      cell.colSpan = maxC;
      cell.rowSpan = maxR;
      cell.isMerged = false;
      cell.mergedInto = undefined;

      for (let dr = 0; dr < maxR; dr++) {
        for (let dc = 0; dc < maxC; dc++) {
          occupied[r + dr][c + dc] = true;
          if (dr === 0 && dc === 0) continue;
          const covered = rows[r + dr].cells[c + dc];
          covered.isMerged = true;
          covered.mergedInto = [r, c];
          covered.colSpan = 1;
          covered.rowSpan = 1;
        }
      }
    }
  }

  return rows;
}

export function getMasterCoord(rows: TableRow[], r: number, c: number): [number, number] | null {
  const cell = rows[r]?.cells[c];
  if (!cell) return null;
  if (cell.isMerged && cell.mergedInto) {
    return cell.mergedInto;
  }
  return [r, c];
}

/**
 * Merges a rectangular range of cells cleanly. Automatically expands the selection
 * rectangle to encompass any existing merged cell touched by the range so no partial
 * overlaps or orphaned cells can ever occur.
 */
export function mergeRange(rowsInput: TableRow[], range: CellRange): OpResult<TableRow[]> {
  const rowCount = rowsInput.length;
  const colCount = rowsInput[0]?.cells.length ?? 0;
  if (rowCount === 0 || colCount === 0) return { ok: false, error: 'Grid is empty.' };

  let top = Math.max(0, Math.min(range.r1, range.r2));
  let bottom = Math.min(rowCount - 1, Math.max(range.r1, range.r2));
  let left = Math.max(0, Math.min(range.c1, range.c2));
  let right = Math.min(colCount - 1, Math.max(range.c1, range.c2));

  // Fixed-point expansion to enclose any touched merged block completely
  let expanded = true;
  let guard = 0;
  while (expanded && guard < 100) {
    expanded = false;
    guard += 1;
    for (let r = top; r <= bottom; r++) {
      for (let c = left; c <= right; c++) {
        const master = getMasterCoord(rowsInput, r, c);
        if (!master) continue;
        const [mr, mc] = master;
        const mCell = rowsInput[mr].cells[mc];
        const mBottom = mr + mCell.rowSpan - 1;
        const mRight = mc + mCell.colSpan - 1;
        if (mr < top) {
          top = mr;
          expanded = true;
        }
        if (mBottom > bottom) {
          bottom = mBottom;
          expanded = true;
        }
        if (mc < left) {
          left = mc;
          expanded = true;
        }
        if (mRight > right) {
          right = mRight;
          expanded = true;
        }
      }
    }
  }

  const targetRowSpan = bottom - top + 1;
  const targetColSpan = right - left + 1;
  if (targetRowSpan === 1 && targetColSpan === 1) {
    return { ok: false, error: 'Select at least two adjacent cells to merge.' };
  }

  const rows = cloneRows(rowsInput);
  const master = rows[top].cells[left];

  // Preserve master text if present; otherwise pick first non-empty visible cell in range
  if (!master.content.trim()) {
    outer: for (let r = top; r <= bottom; r++) {
      for (let c = left; c <= right; c++) {
        const candidate = rows[r].cells[c];
        if (!candidate.isMerged && candidate.content.trim()) {
          master.content = candidate.content;
          break outer;
        }
      }
    }
  }

  master.rowSpan = targetRowSpan;
  master.colSpan = targetColSpan;
  master.isMerged = false;
  master.mergedInto = undefined;

  for (let r = top; r <= bottom; r++) {
    for (let c = left; c <= right; c++) {
      if (r === top && c === left) continue;
      const cell = rows[r].cells[c];
      cell.rowSpan = 1;
      cell.colSpan = 1;
      cell.isMerged = true;
      cell.mergedInto = [top, left];
    }
  }

  return { ok: true, data: normalizeGridSpans(rows, colCount) };
}

export function mergeCellRight(rowsInput: TableRow[], r: number, c: number): OpResult<TableRow[]> {
  const cell = rowsInput[r]?.cells[c];
  if (!cell || cell.isMerged) return { ok: false, error: 'Select a visible cell first.' };
  const colCount = rowsInput[0]?.cells.length ?? 0;
  const nextCol = c + cell.colSpan;
  if (nextCol >= colCount) return { ok: false, error: 'No column to the right to merge.' };

  // Ensure no cell on the right boundary straddles outside [r .. r + rowSpan - 1]
  const top = r;
  const bottom = r + cell.rowSpan - 1;
  for (let rr = top; rr <= bottom; rr++) {
    const m = getMasterCoord(rowsInput, rr, nextCol);
    if (!m) continue;
    const [mr, mc] = m;
    const mCell = rowsInput[mr].cells[mc];
    if (mr < top || mr + mCell.rowSpan - 1 > bottom) {
      return {
        ok: false,
        error: 'Adjacent right cell spans outside these rows. Split the vertical merge first or Shift+Click a full rectangle.',
      };
    }
  }

  return mergeRange(rowsInput, { r1: top, c1: c, r2: bottom, c2: nextCol });
}

export function mergeCellDown(rowsInput: TableRow[], r: number, c: number): OpResult<TableRow[]> {
  const cell = rowsInput[r]?.cells[c];
  if (!cell || cell.isMerged) return { ok: false, error: 'Select a visible cell first.' };
  const nextRow = r + cell.rowSpan;
  if (nextRow >= rowsInput.length) return { ok: false, error: 'No row below to merge.' };

  const left = c;
  const right = c + cell.colSpan - 1;
  for (let cc = left; cc <= right; cc++) {
    const m = getMasterCoord(rowsInput, nextRow, cc);
    if (!m) continue;
    const [mr, mc] = m;
    const mCell = rowsInput[mr].cells[mc];
    if (mc < left || mc + mCell.colSpan - 1 > right) {
      return {
        ok: false,
        error: 'Adjacent cell below spans outside these columns. Split the horizontal merge first or Shift+Click a full rectangle.',
      };
    }
  }

  return mergeRange(rowsInput, { r1: r, c1: left, r2: nextRow, c2: right });
}

export function splitCellAt(rowsInput: TableRow[], r: number, c: number): TableRow[] {
  const colCount = rowsInput[0]?.cells.length ?? 0;
  const cell = rowsInput[r]?.cells[c];
  if (!cell || (cell.colSpan === 1 && cell.rowSpan === 1)) return rowsInput;

  const rows = cloneRows(rowsInput);
  const maxR = Math.min(rows.length, r + cell.rowSpan);
  const maxC = Math.min(colCount, c + cell.colSpan);

  for (let rr = r; rr < maxR; rr++) {
    for (let cc = c; cc < maxC; cc++) {
      rows[rr].cells[cc].colSpan = 1;
      rows[rr].cells[cc].rowSpan = 1;
      rows[rr].cells[cc].isMerged = false;
      rows[rr].cells[cc].mergedInto = undefined;
    }
  }

  return normalizeGridSpans(rows, colCount);
}

export function updateCellContentImmutable(
  rowsInput: TableRow[],
  r: number,
  c: number,
  content: string
): TableRow[] {
  if (!rowsInput[r]?.cells[c]) return rowsInput;
  return rowsInput.map((row, rIdx) =>
    rIdx !== r
      ? row
      : {
          ...row,
          cells: row.cells.map((cell, cIdx) => (cIdx !== c ? cell : { ...cell, content })),
        }
  );
}

export function insertRowAt(doc: TableDocument, targetIdx: number): TableDocument {
  const colsCount = doc.headers.length;
  const rows = cloneRows(doc.rows);
  const idx = Math.max(0, Math.min(rows.length, targetIdx));

  // If inserting strictly inside an existing vertical span, stretch that master's rowSpan
  const stretchedMasters = new Set<string>();
  if (idx > 0 && idx < rows.length) {
    for (let c = 0; c < colsCount; c++) {
      const cellBelow = rows[idx].cells[c];
      if (cellBelow.isMerged && cellBelow.mergedInto) {
        const [mr, mc] = cellBelow.mergedInto;
        if (mr < idx) {
          const key = `${mr}:${mc}`;
          if (!stretchedMasters.has(key)) {
            stretchedMasters.add(key);
            rows[mr].cells[mc].rowSpan += 1;
          }
        }
      }
    }
  }

  const newRow: TableRow = {
    id: nextUid('row'),
    cells: Array.from({ length: colsCount }, () => ({
      id: nextUid('cell'),
      content: '',
      colSpan: 1,
      rowSpan: 1,
      isMerged: false,
    })),
  };

  rows.splice(idx, 0, newRow);
  return {
    ...doc,
    rows: normalizeGridSpans(rows, colsCount),
  };
}

export function removeRowAt(doc: TableDocument, rowIdx: number): TableDocument {
  if (doc.rows.length <= 1 || rowIdx < 0 || rowIdx >= doc.rows.length) return doc;
  const colsCount = doc.headers.length;
  const rows = cloneRows(doc.rows);

  // Repair spans affected by removing rowIdx
  const handledMasters = new Set<string>();
  for (let c = 0; c < colsCount; c++) {
    const cell = rows[rowIdx].cells[c];
    if (!cell.isMerged && cell.rowSpan > 1 && rowIdx + 1 < rows.length) {
      // Promote next row down to inherit remaining span & text
      const promoted = rows[rowIdx + 1].cells[c];
      promoted.content = promoted.content || cell.content;
      promoted.rowSpan = cell.rowSpan - 1;
      promoted.colSpan = cell.colSpan;
      promoted.isMerged = false;
      promoted.mergedInto = undefined;
    } else if (cell.isMerged && cell.mergedInto) {
      const [mr, mc] = cell.mergedInto;
      if (mr < rowIdx) {
        const key = `${mr}:${mc}`;
        if (!handledMasters.has(key)) {
          handledMasters.add(key);
          rows[mr].cells[mc].rowSpan = Math.max(1, rows[mr].cells[mc].rowSpan - 1);
        }
      }
    }
  }

  rows.splice(rowIdx, 1);
  return {
    ...doc,
    rows: normalizeGridSpans(rows, colsCount),
  };
}

export function insertColumnAt(doc: TableDocument, targetIdx: number): TableDocument {
  const oldCols = doc.headers.length;
  const idx = Math.max(0, Math.min(oldCols, targetIdx));
  const headers: ColumnDef[] = [...doc.headers];
  headers.splice(idx, 0, { id: nextUid('col'), text: `Column ${oldCols + 1}` });

  const footerCells = [...doc.footerCells];
  while (footerCells.length < oldCols) footerCells.push('');
  footerCells.splice(idx, 0, '');

  const rows = cloneRows(doc.rows);
  const stretchedMasters = new Set<string>();
  if (idx > 0 && idx < oldCols) {
    for (let r = 0; r < rows.length; r++) {
      const cellRight = rows[r].cells[idx];
      if (cellRight.isMerged && cellRight.mergedInto) {
        const [mr, mc] = cellRight.mergedInto;
        if (mc < idx) {
          const key = `${mr}:${mc}`;
          if (!stretchedMasters.has(key)) {
            stretchedMasters.add(key);
            rows[mr].cells[mc].colSpan += 1;
          }
        }
      }
    }
  }

  for (const row of rows) {
    row.cells.splice(idx, 0, {
      id: nextUid('cell'),
      content: '',
      colSpan: 1,
      rowSpan: 1,
      isMerged: false,
    });
  }

  return {
    ...doc,
    headers,
    footerCells,
    rows: normalizeGridSpans(rows, headers.length),
  };
}

export function removeColumnAt(doc: TableDocument, colIdx: number): TableDocument {
  if (doc.headers.length <= 1 || colIdx < 0 || colIdx >= doc.headers.length) return doc;
  const headers = doc.headers.filter((_, i) => i !== colIdx);
  const footerCells = doc.footerCells.filter((_, i) => i !== colIdx);
  const rows = cloneRows(doc.rows);

  const handledMasters = new Set<string>();
  for (let r = 0; r < rows.length; r++) {
    const cell = rows[r].cells[colIdx];
    if (!cell.isMerged && cell.colSpan > 1 && colIdx + 1 < doc.headers.length) {
      const promoted = rows[r].cells[colIdx + 1];
      promoted.content = promoted.content || cell.content;
      promoted.colSpan = cell.colSpan - 1;
      promoted.rowSpan = cell.rowSpan;
      promoted.isMerged = false;
      promoted.mergedInto = undefined;
    } else if (cell.isMerged && cell.mergedInto) {
      const [mr, mc] = cell.mergedInto;
      if (mc < colIdx) {
        const key = `${mr}:${mc}`;
        if (!handledMasters.has(key)) {
          handledMasters.add(key);
          rows[mr].cells[mc].colSpan = Math.max(1, rows[mr].cells[mc].colSpan - 1);
        }
      }
    }
    rows[r].cells.splice(colIdx, 1);
  }

  return {
    ...doc,
    headers,
    footerCells,
    rows: normalizeGridSpans(rows, headers.length),
  };
}

export function moveRowSafe(
  doc: TableDocument,
  rowIdx: number,
  direction: 'up' | 'down'
): OpResult<TableDocument> {
  const targetIdx = direction === 'up' ? rowIdx - 1 : rowIdx + 1;
  if (targetIdx < 0 || targetIdx >= doc.rows.length) {
    return { ok: false, error: 'Row is already at the boundary.' };
  }

  const rowHasVerticalSpan = (r: number) =>
    doc.rows[r].cells.some((cell) => {
      if (cell.rowSpan > 1) return true;
      if (cell.isMerged && cell.mergedInto) {
        const [mr, mc] = cell.mergedInto;
        return doc.rows[mr]?.cells[mc]?.rowSpan > 1;
      }
      return false;
    });

  if (rowHasVerticalSpan(rowIdx) || rowHasVerticalSpan(targetIdx)) {
    return { ok: false, error: 'Split vertical merged cells (rowSpan) in these rows before reordering.' };
  }

  const rows = cloneRows(doc.rows);
  const tmp = rows[rowIdx];
  rows[rowIdx] = rows[targetIdx];
  rows[targetIdx] = tmp;

  return {
    ok: true,
    data: { ...doc, rows: normalizeGridSpans(rows, doc.headers.length) },
  };
}

export function moveColumnSafe(
  doc: TableDocument,
  colIdx: number,
  direction: 'left' | 'right'
): OpResult<TableDocument> {
  const targetIdx = direction === 'left' ? colIdx - 1 : colIdx + 1;
  if (targetIdx < 0 || targetIdx >= doc.headers.length) {
    return { ok: false, error: 'Column is already at the boundary.' };
  }

  const colHasHorizontalSpan = (c: number) =>
    doc.rows.some((row) => {
      const cell = row.cells[c];
      if (!cell) return false;
      if (cell.colSpan > 1) return true;
      if (cell.isMerged && cell.mergedInto) {
        const [mr, mc] = cell.mergedInto;
        return doc.rows[mr]?.cells[mc]?.colSpan > 1;
      }
      return false;
    });

  if (colHasHorizontalSpan(colIdx) || colHasHorizontalSpan(targetIdx)) {
    return { ok: false, error: 'Split horizontal merged cells (colSpan) in these columns before reordering.' };
  }

  const headers = [...doc.headers];
  [headers[colIdx], headers[targetIdx]] = [headers[targetIdx], headers[colIdx]];

  const footerCells = [...doc.footerCells];
  while (footerCells.length < headers.length) footerCells.push('');
  [footerCells[colIdx], footerCells[targetIdx]] = [footerCells[targetIdx], footerCells[colIdx]];

  const rows = cloneRows(doc.rows);
  for (const row of rows) {
    [row.cells[colIdx], row.cells[targetIdx]] = [row.cells[targetIdx], row.cells[colIdx]];
  }

  return {
    ok: true,
    data: { ...doc, headers, footerCells, rows: normalizeGridSpans(rows, headers.length) },
  };
}

export function resizeGrid(doc: TableDocument, targetRows: number, targetCols: number): TableDocument {
  const safeR = Math.max(1, Math.min(50, Math.floor(targetRows)));
  const safeC = Math.max(1, Math.min(16, Math.floor(targetCols)));

  const headers = [...doc.headers];
  while (headers.length < safeC) {
    headers.push({ id: nextUid('col'), text: `Column ${headers.length + 1}` });
  }
  const nextHeaders = headers.slice(0, safeC);

  const footerCells = [...doc.footerCells];
  while (footerCells.length < safeC) footerCells.push('');
  const nextFooter = footerCells.slice(0, safeC);

  let rows = cloneRows(doc.rows);
  while (rows.length < safeR) {
    rows.push({
      id: nextUid('row'),
      cells: Array.from({ length: safeC }, () => ({
        id: nextUid('cell'),
        content: '',
        colSpan: 1,
        rowSpan: 1,
        isMerged: false,
      })),
    });
  }
  if (rows.length > safeR) {
    rows = rows.slice(0, safeR);
  }

  return {
    ...doc,
    headers: nextHeaders,
    footerCells: nextFooter,
    rows: normalizeGridSpans(rows, safeC),
  };
}

export function transposeDocument(doc: TableDocument): TableDocument {
  // Build full matrix [headerRow, ...bodyRows] and transpose cleanly (capped safely)
  const matrix: string[][] = [
    doc.headers.map((h) => h.text),
    ...doc.rows.map((r) => r.cells.map((c) => (c.isMerged ? '' : c.content))),
  ];
  const oldRows = matrix.length;
  const oldCols = doc.headers.length;
  const newCols = Math.min(16, oldRows);
  const newBodyRows = Math.max(1, Math.min(50, oldCols - 1));

  const headers: ColumnDef[] = Array.from({ length: newCols }, (_, c) => ({
    id: nextUid('col'),
    text: matrix[c]?.[0] || `Column ${c + 1}`,
  }));

  const rows: TableRow[] = Array.from({ length: newBodyRows }, (_, r) => ({
    id: nextUid('row'),
    cells: Array.from({ length: newCols }, (_, c) => ({
      id: nextUid('cell'),
      content: matrix[c]?.[r + 1] ?? '',
      colSpan: 1,
      rowSpan: 1,
      isMerged: false,
    })),
  }));

  const footerCells = headers.map((_, idx) => (idx === 0 ? 'Summary' : ''));
  return {
    ...doc,
    headers,
    rows,
    footerCells,
  };
}

/**
 * Strict numeric parser for preview sorting & Auto-Sum footer.
 * Rejects SKUs ("APP-109") and time ranges ("09:00 - 10:15").
 */
export function parseStrictNumericValue(raw: string): {
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
} | null {
  const s = raw.trim();
  if (!s) return null;
  const match = s.match(/^([+-]?)\s*([$€£¥]?)\s*([+-]?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?\s*(%?)$/);
  if (!match) return null;
  const [, sign1, currency, sign2, intPart, decPart, pct] = match;
  if (sign1 && sign2) return null;
  const sign = sign1 || sign2;
  const numeric = Number(`${sign === '-' ? '-' : ''}${intPart.replace(/,/g, '')}${decPart ? '.' + decPart : ''}`);
  if (!Number.isFinite(numeric)) return null;
  return {
    value: numeric,
    prefix: currency || '',
    suffix: pct || '',
    decimals: decPart ? Math.min(4, decPart.length) : 0,
  };
}

export function autoSumFooterRow(doc: TableDocument): TableDocument {
  const colCount = doc.headers.length;
  const nextFooter: string[] = [];

  for (let c = 0; c < colCount; c++) {
    let sum = 0;
    let count = 0;
    let prefix = '';
    let suffix = '';
    let maxDecimals = 0;

    for (const row of doc.rows) {
      const cell = row.cells[c];
      if (!cell || cell.isMerged) continue;
      const parsed = parseStrictNumericValue(cell.content);
      if (parsed) {
        sum += parsed.value;
        count += 1;
        if (parsed.prefix && !prefix) prefix = parsed.prefix;
        if (parsed.suffix && !suffix) suffix = parsed.suffix;
        if (parsed.decimals > maxDecimals) maxDecimals = parsed.decimals;
      }
    }

    if (count > 0) {
      const val = suffix === '%' ? sum / count : sum;
      const formatted = val.toLocaleString('en-US', {
        minimumFractionDigits: maxDecimals,
        maximumFractionDigits: maxDecimals,
      });
      nextFooter.push(`${suffix === '%' ? 'Avg ' : ''}${prefix}${formatted}${suffix}`);
    } else if (c === 0) {
      nextFooter.push(`Total (${doc.rows.length} rows)`);
    } else {
      nextFooter.push('');
    }
  }

  return {
    ...doc,
    footerCells: nextFooter,
    style: { ...doc.style, showFooter: true },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// UNIVERSAL RFC-4180 CSV / TSV / JSON / MARKDOWN / HTML TABLE IMPORTER
// ─────────────────────────────────────────────────────────────────────────────

function detectDelimiterQuoteAware(text: string): string {
  const candidates = ['\t', ',', ';', '|'];
  const sampleLines: string[] = [];
  let inQuotes = false;
  let cur = '';
  for (let i = 0; i < text.length && sampleLines.length < 10; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        cur += '""';
        i++;
      } else {
        inQuotes = !inQuotes;
        cur += ch;
      }
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      if (cur.trim()) sampleLines.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim() && sampleLines.length < 10) sampleLines.push(cur);
  if (sampleLines.length === 0) return ',';

  let bestDelim = ',';
  let bestScore = -1;

  for (const delim of candidates) {
    const counts = sampleLines.map((line) => {
      let q = false;
      let count = 0;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (q && line[i + 1] === '"') i++;
          else q = !q;
        } else if (!q && ch === delim) {
          count += 1;
        }
      }
      return count;
    });

    const first = counts[0];
    if (first <= 0) continue;
    const consistent = counts.every((c) => c === first);
    const total = counts.reduce((a, b) => a + b, 0);
    // Favor tab if present consistently (Excel/Sheets clipboard), then consistency + count
    const score = (consistent ? 1000 : 0) + (delim === '\t' ? 200 : 0) + total;
    if (score > bestScore) {
      bestScore = score;
      bestDelim = delim;
    }
  }

  return bestDelim;
}

export function parseRfc4180Delimited(text: string, forcedDelim?: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '');
  const delim = forcedDelim || detectDelimiterQuoteAware(clean);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"' && field.length === 0) {
        inQuotes = true;
      } else if (ch === delim) {
        row.push(field.trim());
        field = '';
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && clean[i + 1] === '\n') i++;
        row.push(field.trim());
        if (row.some((cell) => cell !== '')) {
          rows.push(row);
        }
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== '')) {
      rows.push(row);
    }
  }

  return rows;
}

function splitMarkdownRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|') && !trimmed.endsWith('\\|')) trimmed = trimmed.slice(0, -1);

  const cells: string[] = [];
  let cur = '';
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i] === '\\' && trimmed[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (trimmed[i] === '|') {
      cells.push(cur.trim().replace(/<br\s*\/?>/gi, '\n'));
      cur = '';
    } else {
      cur += trimmed[i];
    }
  }
  cells.push(cur.trim().replace(/<br\s*\/?>/gi, '\n'));
  return cells;
}

function tryParseMarkdownTable(text: string): {
  headers: Array<{ text: string; align?: TextAlign }>;
  rows: string[][];
} | null {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;

  const sepLine = lines[1];
  if (!/^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(sepLine)) {
    return null;
  }

  const headerTokens = splitMarkdownRow(lines[0]);
  const sepTokens = splitMarkdownRow(sepLine);
  const headers = headerTokens.map((h, i) => {
    const s = (sepTokens[i] || '').trim();
    let align: TextAlign | undefined;
    if (s.startsWith(':') && s.endsWith(':')) align = 'center';
    else if (s.endsWith(':')) align = 'right';
    else if (s.startsWith(':')) align = 'left';
    return { text: h || `Column ${i + 1}`, align };
  });

  const rows = lines.slice(2).map((l) => splitMarkdownRow(l));
  return { headers, rows };
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function tryParseHtmlTable(text: string): {
  caption?: string;
  headers: Array<{ text: string }>;
  rows: TableRow[];
  footerCells?: string[];
} | null {
  if (!/<table\b/i.test(text) && !/<tr\b/i.test(text)) return null;

  const captionMatch = text.match(/<caption\b[^>]*>([\s\S]*?)<\/caption>/i);
  const caption = captionMatch ? decodeHtmlEntities(captionMatch[1]) : undefined;

  const extractRowsFromSection = (html: string) => {
    const trRegex = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
    const extracted: Array<Array<{ text: string; isTh: boolean; colSpan: number; rowSpan: number }>> = [];
    let trMatch: RegExpExecArray | null;
    while ((trMatch = trRegex.exec(html)) !== null) {
      const cellRegex = /<(t[hd])\b([^>]*)>([\s\S]*?)<\/\1>/gi;
      const rowCells: Array<{ text: string; isTh: boolean; colSpan: number; rowSpan: number }> = [];
      let cMatch: RegExpExecArray | null;
      while ((cMatch = cellRegex.exec(trMatch[1])) !== null) {
        const tag = cMatch[1].toLowerCase();
        const attrs = cMatch[2];
        const cs = Number(attrs.match(/colspan\s*=\s*["']?(\d+)/i)?.[1] || 1);
        const rs = Number(attrs.match(/rowspan\s*=\s*["']?(\d+)/i)?.[1] || 1);
        rowCells.push({
          text: decodeHtmlEntities(cMatch[3]),
          isTh: tag === 'th',
          colSpan: Math.max(1, cs),
          rowSpan: Math.max(1, rs),
        });
      }
      if (rowCells.length > 0) extracted.push(rowCells);
    }
    return extracted;
  };

  const theadMatch = text.match(/<thead\b[^>]*>([\s\S]*?)<\/thead>/i);
  const tfootMatch = text.match(/<tfoot\b[^>]*>([\s\S]*?)<\/tfoot>/i);
  const tbodyMatch = text.match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/i);

  let headerRowCells: Array<{ text: string; isTh: boolean; colSpan: number; rowSpan: number }> = [];
  let bodyRawRows: Array<Array<{ text: string; isTh: boolean; colSpan: number; rowSpan: number }>> = [];
  let footerCells: string[] | undefined;

  if (theadMatch) {
    const thRows = extractRowsFromSection(theadMatch[1]);
    if (thRows.length > 0) headerRowCells = thRows[0];
  }
  if (tfootMatch) {
    const tfRows = extractRowsFromSection(tfootMatch[1]);
    if (tfRows.length > 0) footerCells = tfRows[0].map((c) => c.text);
  }
  if (tbodyMatch) {
    bodyRawRows = extractRowsFromSection(tbodyMatch[1]);
  } else {
    // Strip thead/tfoot so we only grab remaining rows
    const stripped = text
      .replace(/<thead\b[^>]*>[\s\S]*?<\/thead>/gi, '')
      .replace(/<tfoot\b[^>]*>[\s\S]*?<\/tfoot>/gi, '');
    const allRemaining = extractRowsFromSection(stripped);
    if (!headerRowCells.length && allRemaining.length > 0 && allRemaining[0].every((c) => c.isTh)) {
      headerRowCells = allRemaining[0];
      bodyRawRows = allRemaining.slice(1);
    } else if (!headerRowCells.length && allRemaining.length > 1) {
      headerRowCells = allRemaining[0];
      bodyRawRows = allRemaining.slice(1);
    } else {
      bodyRawRows = allRemaining;
    }
  }

  const maxCols = Math.max(
    headerRowCells.reduce((sum, c) => sum + c.colSpan, 0),
    ...bodyRawRows.map((r) => r.reduce((sum, c) => sum + c.colSpan, 0)),
    1
  );
  const safeCols = Math.min(16, maxCols);
  const safeBodyCount = Math.max(1, Math.min(50, bodyRawRows.length));

  const headers: Array<{ text: string }> = [];
  for (const hc of headerRowCells) {
    for (let k = 0; k < hc.colSpan && headers.length < safeCols; k++) {
      headers.push({ text: k === 0 ? hc.text : '' });
    }
  }
  while (headers.length < safeCols) {
    headers.push({ text: `Column ${headers.length + 1}` });
  }

  // Place body cells respecting colspan & rowspan occupancy grid
  const grid: Array<Array<TableCell | null>> = Array.from({ length: safeBodyCount }, () =>
    Array(safeCols).fill(null)
  );
  for (let r = 0; r < safeBodyCount; r++) {
    const srcRow = bodyRawRows[r] || [];
    let colPtr = 0;
    for (const item of srcRow) {
      while (colPtr < safeCols && grid[r][colPtr] !== null) colPtr++;
      if (colPtr >= safeCols) break;
      const cs = Math.min(item.colSpan, safeCols - colPtr);
      const rs = Math.min(item.rowSpan, safeBodyCount - r);
      grid[r][colPtr] = {
        id: nextUid('cell'),
        content: item.text,
        colSpan: cs,
        rowSpan: rs,
        isMerged: false,
      };
      for (let dr = 0; dr < rs; dr++) {
        for (let dc = 0; dc < cs; dc++) {
          if (dr === 0 && dc === 0) continue;
          grid[r + dr][colPtr + dc] = {
            id: nextUid('cell'),
            content: '',
            colSpan: 1,
            rowSpan: 1,
            isMerged: true,
            mergedInto: [r, colPtr],
          };
        }
      }
      colPtr += cs;
    }
  }

  const rows: TableRow[] = grid.map((rowCells) => ({
    id: nextUid('row'),
    cells: rowCells.map(
      (c) =>
        c ?? {
          id: nextUid('cell'),
          content: '',
          colSpan: 1,
          rowSpan: 1,
          isMerged: false,
        }
    ),
  }));

  return {
    caption,
    headers,
    rows: normalizeGridSpans(rows, safeCols),
    footerCells,
  };
}

function formatJsonCellValue(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export function parseImportedTableData(
  rawText: string,
  baseStyle = DEFAULT_STYLE_CONFIG
): OpResult<{ doc: TableDocument; detectedFormat: string }> {
  const trimmed = rawText.trim();
  if (!trimmed) return { ok: false, error: 'Paste CSV, TSV, JSON, Markdown, or HTML table markup first.' };

  // 1) HTML <table>
  if (/<table\b|<tr\b/i.test(trimmed)) {
    const htmlParsed = tryParseHtmlTable(trimmed);
    if (htmlParsed) {
      const headers: ColumnDef[] = htmlParsed.headers.map((h) => ({ id: nextUid('col'), text: h.text }));
      const footerCells = headers.map((_, i) => htmlParsed.footerCells?.[i] ?? (i === 0 ? 'Summary' : ''));
      return {
        ok: true,
        data: {
          detectedFormat: 'HTML Table',
          doc: {
            headers,
            rows: htmlParsed.rows,
            footerCells,
            style: {
              ...baseStyle,
              tableCaption: htmlParsed.caption || baseStyle.tableCaption,
              showFooter: Boolean(htmlParsed.footerCells?.length),
            },
          },
        },
      };
    }
  }

  // 2) JSON
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      let headerNames: string[] = [];
      let bodyMatrix: string[][] = [];

      if (Array.isArray(parsed)) {
        if (parsed.length === 0) return { ok: false, error: 'JSON array is empty.' };
        const firstNonNull = parsed.find((item) => item !== null && item !== undefined);
        if (!firstNonNull) return { ok: false, error: 'JSON array contains only null values.' };

        if (Array.isArray(firstNonNull)) {
          headerNames = firstNonNull.map((v, i) => formatJsonCellValue(v) || `Column ${i + 1}`);
          bodyMatrix = parsed
            .slice(1)
            .filter(Array.isArray)
            .map((r: unknown[]) => r.map(formatJsonCellValue));
        } else if (typeof firstNonNull === 'object') {
          // Union of ALL keys across every object row so sparse keys are never dropped
          const keySet = new Set<string>();
          for (const item of parsed) {
            if (item && typeof item === 'object' && !Array.isArray(item)) {
              for (const k of Object.keys(item as Record<string, unknown>)) {
                keySet.add(k);
              }
            }
          }
          headerNames = Array.from(keySet);
          bodyMatrix = parsed
            .filter((item) => item && typeof item === 'object' && !Array.isArray(item))
            .map((obj) => headerNames.map((k) => formatJsonCellValue((obj as Record<string, unknown>)[k])));
        } else {
          headerNames = ['Value'];
          bodyMatrix = parsed.map((v) => [formatJsonCellValue(v)]);
        }
      } else if (parsed && typeof parsed === 'object') {
        headerNames = ['Key', 'Value'];
        bodyMatrix = Object.entries(parsed as Record<string, unknown>).map(([k, v]) => [k, formatJsonCellValue(v)]);
      } else {
        return { ok: false, error: 'JSON input must be an array or object.' };
      }

      if (headerNames.length === 0) return { ok: false, error: 'Could not extract JSON columns.' };
      const safeCols = Math.min(16, headerNames.length);
      const safeRows = Math.max(1, Math.min(50, bodyMatrix.length));
      const headers: ColumnDef[] = headerNames.slice(0, safeCols).map((text) => ({ id: nextUid('col'), text }));
      const rows: TableRow[] = Array.from({ length: safeRows }, (_, r) => ({
        id: nextUid('row'),
        cells: Array.from({ length: safeCols }, (_, c) => ({
          id: nextUid('cell'),
          content: bodyMatrix[r]?.[c] ?? '',
          colSpan: 1,
          rowSpan: 1,
          isMerged: false,
        })),
      }));

      return {
        ok: true,
        data: {
          detectedFormat: 'JSON',
          doc: {
            headers,
            rows,
            footerCells: headers.map((_, i) => (i === 0 ? `Total (${rows.length} rows)` : '')),
            style: { ...baseStyle },
          },
        },
      };
    } catch (err: unknown) {
      return {
        ok: false,
        error: `Invalid JSON: ${err instanceof Error ? err.message : 'parse error'}`,
      };
    }
  }

  // 3) Markdown Pipe Table
  const mdParsed = tryParseMarkdownTable(trimmed);
  if (mdParsed && mdParsed.headers.length > 0) {
    const safeCols = Math.min(16, mdParsed.headers.length);
    const safeRows = Math.max(1, Math.min(50, mdParsed.rows.length));
    const headers: ColumnDef[] = mdParsed.headers.slice(0, safeCols).map((h) => ({
      id: nextUid('col'),
      text: h.text,
      align: h.align,
    }));
    const rows: TableRow[] = Array.from({ length: safeRows }, (_, r) => ({
      id: nextUid('row'),
      cells: Array.from({ length: safeCols }, (_, c) => ({
        id: nextUid('cell'),
        content: mdParsed.rows[r]?.[c] ?? '',
        colSpan: 1,
        rowSpan: 1,
        isMerged: false,
      })),
    }));
    return {
      ok: true,
      data: {
        detectedFormat: 'Markdown (GFM)',
        doc: {
          headers,
          rows,
          footerCells: headers.map((_, i) => (i === 0 ? 'Summary' : '')),
          style: { ...baseStyle },
        },
      },
    };
  }

  // 4) RFC-4180 CSV / TSV / Semicolon
  const matrix = parseRfc4180Delimited(trimmed);
  if (matrix.length === 0) return { ok: false, error: 'No tabular rows detected.' };

  const maxCols = Math.min(16, Math.max(...matrix.map((r) => r.length), 1));
  const rawHeaders = matrix[0];
  const rawBody = matrix.length > 1 ? matrix.slice(1) : [Array(maxCols).fill('')];
  const safeRows = Math.min(50, rawBody.length);

  const headers: ColumnDef[] = Array.from({ length: maxCols }, (_, i) => ({
    id: nextUid('col'),
    text: rawHeaders[i] || `Column ${i + 1}`,
  }));

  const rows: TableRow[] = Array.from({ length: safeRows }, (_, r) => ({
    id: nextUid('row'),
    cells: Array.from({ length: maxCols }, (_, c) => ({
      id: nextUid('cell'),
      content: rawBody[r]?.[c] ?? '',
      colSpan: 1,
      rowSpan: 1,
      isMerged: false,
    })),
  }));

  const detectedDelim = detectDelimiterQuoteAware(trimmed);
  const detectedFormat =
    detectedDelim === '\t' ? 'TSV (Excel/Sheets)' : detectedDelim === ';' ? 'CSV (Semicolon)' : 'CSV';

  return {
    ok: true,
    data: {
      detectedFormat,
      doc: {
        headers,
        rows,
        footerCells: headers.map((_, i) => (i === 0 ? 'Summary' : '')),
        style: { ...baseStyle },
      },
    },
  };
}

export function pasteSpreadsheetOntoGrid(
  doc: TableDocument,
  startR: number,
  startC: number,
  clipboardText: string
): TableDocument | null {
  if (!clipboardText.includes('\t') && !clipboardText.includes('\n')) return null;
  const parsed = parseRfc4180Delimited(clipboardText, clipboardText.includes('\t') ? '\t' : undefined);
  if (parsed.length === 0) return null;

  const neededRows = Math.min(50, Math.max(doc.rows.length, startR + parsed.length));
  const neededCols = Math.min(
    16,
    Math.max(doc.headers.length, startC + Math.max(...parsed.map((r) => r.length)))
  );

  const resized = resizeGrid(doc, neededRows, neededCols);
  const rows = cloneRows(resized.rows);

  for (let dr = 0; dr < parsed.length; dr++) {
    const r = startR + dr;
    if (r >= rows.length) break;
    for (let dc = 0; dc < parsed[dr].length; dc++) {
      const c = startC + dc;
      if (c >= resized.headers.length) break;
      if (!rows[r].cells[c].isMerged) {
        rows[r].cells[c].content = parsed[dr][dc];
      }
    }
  }

  return { ...resized, rows };
}

// ─────────────────────────────────────────────────────────────────────────────
// REAL WCAG 2.1 CONTRAST RATIO & ACCESSIBILITY LINTER
// ─────────────────────────────────────────────────────────────────────────────

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return null;
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function computeWcagContrastRatio(fgHex: string, bgHex: string): number | null {
  const fg = parseHexRgb(fgHex);
  const bg = parseHexRgb(bgHex);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function runAccessibilityAudit(doc: TableDocument): A11yAuditIssue[] {
  const issues: A11yAuditIssue[] = [];
  const { style, headers, rows } = doc;

  // 1) Caption check
  if (!style.tableCaption.trim()) {
    issues.push({
      id: 'missing-caption',
      severity: 'warn',
      title: 'Missing <caption>',
      detail: 'Add a short Table Caption so screen readers can announce the dataset purpose before entering cells.',
      badge: 'WCAG 1.3.1',
    });
  } else {
    issues.push({
      id: 'has-caption',
      severity: 'pass',
      title: 'Accessible <caption> Present',
      detail: `Table announces "${style.tableCaption.trim()}" to assistive technologies.`,
      badge: 'Pass',
    });
  }

  // 2) Header row & empty header labels
  if (!style.showHeader) {
    issues.push({
      id: 'no-thead',
      severity: 'warn',
      title: 'Column Headers Disabled',
      detail: 'Data tables without <thead> and <th scope="col"> make screen-reader column tracking difficult.',
      badge: 'WCAG 1.3.1',
    });
  } else {
    const emptyCount = headers.filter((h) => !h.text.trim()).length;
    if (emptyCount > 0) {
      issues.push({
        id: 'empty-headers',
        severity: 'fail',
        title: `${emptyCount} Empty Column Header${emptyCount > 1 ? 's' : ''}`,
        detail: 'Blank <th scope="col"> cells break screen-reader context announcements and JSON keys.',
        badge: 'Fix Needed',
      });
    } else {
      issues.push({
        id: 'valid-headers',
        severity: 'pass',
        title: `All ${headers.length} Column Headers Labeled`,
        detail: 'Semantic <th scope="col"> attributes map every column cleanly.',
        badge: 'Pass',
      });
    }
  }

  // 3) Duplicate column names
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const h of headers) {
    const key = h.text.trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) duplicates.add(h.text.trim());
    seen.add(key);
  }
  if (duplicates.size > 0) {
    issues.push({
      id: 'duplicate-headers',
      severity: 'info',
      title: 'Duplicate Column Header Names',
      detail: `Repeated header(s): ${Array.from(duplicates).join(', ')}. JSON export will auto-suffix duplicates to avoid data loss.`,
      badge: 'JSON Note',
    });
  }

  // 4) Real WCAG 2.1 Color Contrast (when Custom Colors are enabled)
  if (style.customColorsEnabled) {
    const headerRatio = computeWcagContrastRatio(style.headerTextColor, style.headerBgColor);
    if (headerRatio !== null) {
      issues.push({
        id: 'contrast-header',
        severity: headerRatio >= 4.5 ? 'pass' : headerRatio >= 3 ? 'warn' : 'fail',
        title: 'Header Color Contrast (WCAG AA)',
        detail:
          headerRatio >= 4.5
            ? `Header text vs. background ratio is ${headerRatio.toFixed(2)}:1 (meets WCAG 2.1 AA >= 4.5:1).`
            : `Header contrast is ${headerRatio.toFixed(2)}:1 — below WCAG 2.1 AA (4.5:1 for normal text). Darken the background or brighten text.`,
        badge: `${headerRatio.toFixed(2)}:1`,
      });
    }

    const rowRatio = computeWcagContrastRatio(style.rowTextColor, style.rowBgColor);
    if (rowRatio !== null) {
      issues.push({
        id: 'contrast-row',
        severity: rowRatio >= 4.5 ? 'pass' : rowRatio >= 3 ? 'warn' : 'fail',
        title: 'Body Row Contrast (WCAG AA)',
        detail:
          rowRatio >= 4.5
            ? `Body text vs. row background ratio is ${rowRatio.toFixed(2)}:1 (WCAG 2.1 AA Pass).`
            : `Body row contrast is ${rowRatio.toFixed(2)}:1 — below 4.5:1 AA minimum.`,
        badge: `${rowRatio.toFixed(2)}:1`,
      });
    }

    if (style.zebraStriping !== 'none') {
      const zebraRatio = computeWcagContrastRatio(style.rowTextColor, style.altRowBgColor);
      if (zebraRatio !== null && zebraRatio < 4.5) {
        issues.push({
          id: 'contrast-zebra',
          severity: zebraRatio >= 3 ? 'warn' : 'fail',
          title: 'Zebra Row Contrast Below AA',
          detail: `Alternating row contrast is ${zebraRatio.toFixed(2)}:1 (< 4.5:1). Adjust Zebra BG or Row Text hex color.`,
          badge: `${zebraRatio.toFixed(2)}:1`,
        });
      }
    }
  }

  // 5) Merged Cell Advisory
  let spanMasters = 0;
  for (const r of rows) {
    for (const c of r.cells) {
      if (!c.isMerged && (c.colSpan > 1 || c.rowSpan > 1)) spanMasters += 1;
    }
  }
  if (spanMasters > 0) {
    issues.push({
      id: 'merged-cells',
      severity: 'info',
      title: `${spanMasters} Merged Cell Span${spanMasters > 1 ? 's' : ''} Active`,
      detail: 'HTML, Tailwind, React JSX, and Bootstrap preserve exact colspan/rowspan. Markdown flattens merged slots for GFM compatibility.',
      badge: `${spanMasters} span${spanMasters > 1 ? 's' : ''}`,
    });
  }

  return issues;
}
