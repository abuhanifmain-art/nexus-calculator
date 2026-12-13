import {
  BorderStyle,
  ColumnDef,
  ExportTab,
  FontSize,
  FontWeight,
  PaddingSize,
  ShadowType,
  TableDocument,
  TextAlign,
} from './types';

export interface CompileOptions {
  htmlInlineOnly?: boolean;
  interactiveReact?: boolean;
  jsonFormat?: 'objects' | 'matrix';
  csvFormulaSafe?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// ESCAPING & SANITIZATION HELPERS
// ─────────────────────────────────────────────────────────────────────────────

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\r?\n/g, '<br />');
}

export function escapeHtmlAttr(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\r?\n/g, ' ');
}

export function escapeJsxText(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\{/g, "{'{'}")
    .replace(/\}/g, "{'}'}")
    .replace(/\r?\n/g, ' ');
}

export function escapeMarkdownCell(raw: string): string {
  return raw.replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>').trim() || ' ';
}

export function sanitizeHexColor(value: string, fallback: string): string {
  const clean = (value || '').trim();
  if (/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(clean)) return clean;
  return fallback;
}

export function sanitizeCssWidth(width?: string): string | null {
  if (!width) return null;
  const clean = width.trim().toLowerCase();
  if (!clean || clean === 'auto') return null;
  if (/^\d+(?:\.\d+)?(?:px|%|rem|em|ch|vw)$/.test(clean)) return clean;
  return null;
}

function getColumnAlign(col: ColumnDef | undefined, fallback: TextAlign): TextAlign {
  return col?.align || fallback;
}

function getPaddingCss(size: PaddingSize): string {
  if (size === 'compact') return '6px 12px';
  if (size === 'spacious') return '16px 24px';
  return '12px 18px';
}

function getPaddingTailwind(size: PaddingSize): string {
  if (size === 'compact') return 'px-3 py-1.5';
  if (size === 'spacious') return 'px-6 py-4';
  return 'px-4 py-3';
}

function getFontSizeCss(size: FontSize): string {
  switch (size) {
    case 'xs': return '12px';
    case 'sm': return '14px';
    case 'lg': return '18px';
    case 'xl': return '20px';
    default: return '15px';
  }
}

function getFontSizeTailwind(size: FontSize): string {
  switch (size) {
    case 'xs': return 'text-xs';
    case 'sm': return 'text-sm';
    case 'lg': return 'text-lg';
    case 'xl': return 'text-xl';
    default: return 'text-base';
  }
}

function getFontWeightCss(weight: FontWeight): string {
  switch (weight) {
    case 'medium': return '500';
    case 'semibold': return '600';
    case 'bold': return '700';
    default: return '400';
  }
}

function getFontWeightTailwind(weight: FontWeight): string {
  switch (weight) {
    case 'medium': return 'font-medium';
    case 'semibold': return 'font-semibold';
    case 'bold': return 'font-bold';
    default: return 'font-normal';
  }
}

function getShadowCss(shadow: ShadowType): string {
  switch (shadow) {
    case 'sm': return '0 1px 3px rgba(15, 23, 42, 0.08)';
    case 'md': return '0 6px 16px -4px rgba(15, 23, 42, 0.12)';
    case 'lg': return '0 14px 28px -8px rgba(15, 23, 42, 0.18)';
    default: return 'none';
  }
}

function getShadowTailwind(shadow: ShadowType): string {
  switch (shadow) {
    case 'sm': return 'shadow-sm';
    case 'md': return 'shadow-md';
    case 'lg': return 'shadow-lg';
    default: return '';
  }
}

function getAlignTailwind(align: TextAlign): string {
  if (align === 'center') return 'text-center';
  if (align === 'right') return 'text-right';
  return 'text-left';
}

function getAlignBootstrap(align: TextAlign): string {
  if (align === 'center') return 'text-center';
  if (align === 'right') return 'text-end';
  return 'text-start';
}

function getCellInlineBorderCss(
  borderStyle: BorderStyle,
  borderCol: string,
  cIdx: number,
  totalCols: number,
  isHeader: boolean
): string {
  if (borderStyle === 'none' || borderStyle === 'outline') return 'border: none;';
  if (borderStyle === 'all') return `border: 1px solid ${borderCol};`;
  if (borderStyle === 'horizontal') {
    return isHeader ? `border-bottom: 2px solid ${borderCol};` : `border-bottom: 1px solid ${borderCol};`;
  }
  // vertical
  const parts: string[] = [];
  if (cIdx > 0) parts.push(`border-left: 1px solid ${borderCol};`);
  if (cIdx < totalCols - 1) parts.push(`border-right: 1px solid ${borderCol};`);
  if (isHeader) parts.push(`border-bottom: 2px solid ${borderCol};`);
  return parts.join(' ');
}

function resolvePalette(doc: TableDocument) {
  const s = doc.style;
  return {
    headerBg: s.customColorsEnabled ? sanitizeHexColor(s.headerBgColor, '#518231') : '#f1f5f9',
    headerText: s.customColorsEnabled ? sanitizeHexColor(s.headerTextColor, '#ffffff') : '#0f172a',
    rowBg: s.customColorsEnabled ? sanitizeHexColor(s.rowBgColor, '#ffffff') : '#ffffff',
    rowText: s.customColorsEnabled ? sanitizeHexColor(s.rowTextColor, '#0f172a') : '#1e293b',
    altRowBg: s.customColorsEnabled ? sanitizeHexColor(s.altRowBgColor, '#f8fafc') : '#f8fafc',
    borderCol: s.customColorsEnabled ? sanitizeHexColor(s.borderColor, '#cbd5e1') : '#cbd5e1',
  };
}

function getRowBgColor(rIdx: number, zebra: TableDocument['style']['zebraStriping'], rowBg: string, altBg: string): string {
  if (zebra === 'odd' && rIdx % 2 === 1) return altBg;
  if (zebra === 'even' && rIdx % 2 === 0) return altBg;
  return rowBg;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1) PURE HTML + SCOPED CSS (OR INLINE EMAIL/CMS MODE)
// ─────────────────────────────────────────────────────────────────────────────

export function generatePureHTMLCode(doc: TableDocument, inlineOnly = false): string {
  const { headers, rows, footerCells, style } = doc;
  const pal = resolvePalette(doc);
  const pad = getPaddingCss(style.paddingSize);
  const fontSz = getFontSizeCss(style.fontSize);
  const fontWt = getFontWeightCss(style.fontWeight);
  const shadow = getShadowCss(style.shadowType);
  const captionAttr = escapeHtmlAttr(style.tableCaption || 'Data Table');

  if (inlineOnly) {
    const outerParts = [
      'width: 100%',
      'overflow-x: auto',
      style.responsiveMode === 'scrollable' ? 'max-height: 360px; overflow-y: auto' : '',
      style.roundedCorners ? 'border-radius: 10px' : '',
      shadow !== 'none' ? `box-shadow: ${shadow}` : '',
      style.borderStyle === 'outline' || style.borderStyle === 'all' ? `border: 1px solid ${pal.borderCol}` : '',
    ].filter(Boolean);

    let out = `<!-- Inline-Styled HTML Table (Email & CMS Compatible) -->\n`;
    out += `<div role="region" aria-label="${captionAttr}" tabindex="0" style="${outerParts.join('; ')};">\n`;
    out += `  <table style="width: 100%; border-collapse: collapse; font-family: system-ui, -apple-system, sans-serif; font-size: ${fontSz}; font-weight: ${fontWt}; color: ${pal.rowText}; background-color: ${pal.rowBg};">\n`;

    if (style.tableCaption.trim()) {
      out += `    <caption style="padding: 10px 14px; font-weight: 600; text-align: left; color: ${pal.rowText}; background-color: ${pal.altRowBg};">${escapeHtml(style.tableCaption)}</caption>\n`;
    }

    if (style.showHeader) {
      out += `    <thead>\n      <tr style="background-color: ${pal.headerBg}; color: ${pal.headerText};">\n`;
      headers.forEach((h, cIdx) => {
        const align = getColumnAlign(h, style.alignment);
        const w = sanitizeCssWidth(h.width);
        const borderCss = getCellInlineBorderCss(style.borderStyle, pal.borderCol, cIdx, headers.length, true);
        const stickyCss = style.stickyHeader
          ? `position: sticky; top: 0; z-index: ${cIdx === 0 && style.stickyFirstColumn ? 3 : 2}; background-color: ${pal.headerBg};`
          : '';
        const stickyLeftCss = cIdx === 0 && style.stickyFirstColumn ? 'position: sticky; left: 0;' : '';
        const st = [`padding: ${pad}`, borderCss, `text-align: ${align}`, 'font-weight: 700', w ? `width: ${w}` : '', stickyCss, stickyLeftCss]
          .filter(Boolean)
          .join(' ');
        out += `        <th scope="col" style="${st}">${escapeHtml(h.text) || '&nbsp;'}</th>\n`;
      });
      out += `      </tr>\n    </thead>\n`;
    }

    out += `    <tbody>\n`;
    rows.forEach((row, rIdx) => {
      const rBg = getRowBgColor(rIdx, style.zebraStriping, pal.rowBg, pal.altRowBg);
      out += `      <tr style="background-color: ${rBg}; color: ${pal.rowText};">\n`;
      row.cells.forEach((cell, cIdx) => {
        if (cell.isMerged) return;
        const align = getColumnAlign(headers[cIdx], style.alignment);
        const isFirstSticky = cIdx === 0 && style.stickyFirstColumn;
        const tag = isFirstSticky ? 'th' : 'td';
        const scopeAttr = isFirstSticky ? ' scope="row"' : '';
        const borderCss = getCellInlineBorderCss(style.borderStyle, pal.borderCol, cIdx, headers.length, false);
        const stickyCss = isFirstSticky
          ? `position: sticky; left: 0; z-index: 1; background-color: ${rBg}; font-weight: 600;`
          : '';
        const spans = [
          cell.colSpan > 1 ? `colspan="${cell.colSpan}"` : '',
          cell.rowSpan > 1 ? `rowspan="${cell.rowSpan}"` : '',
        ]
          .filter(Boolean)
          .join(' ');
        const spanStr = spans ? ' ' + spans : '';
        const st = [`padding: ${pad}`, borderCss, `text-align: ${align}`, stickyCss].filter(Boolean).join(' ');
        out += `        <${tag}${scopeAttr}${spanStr} style="${st}">${cell.content ? escapeHtml(cell.content) : '&nbsp;'}</${tag}>\n`;
      });
      out += `      </tr>\n`;
    });
    out += `    </tbody>\n`;

    if (style.showFooter) {
      out += `    <tfoot>\n      <tr style="background-color: ${pal.headerBg}; color: ${pal.headerText}; font-weight: 700;">\n`;
      headers.forEach((h, cIdx) => {
        const align = getColumnAlign(h, style.alignment);
        const borderCss = getCellInlineBorderCss(style.borderStyle, pal.borderCol, cIdx, headers.length, true);
        const val = footerCells[cIdx] ?? '';
        out += `        <td style="padding: ${pad}; ${borderCss} text-align: ${align};">${val ? escapeHtml(val) : '&nbsp;'}</td>\n`;
      });
      out += `      </tr>\n    </tfoot>\n`;
    }

    out += `  </table>\n</div>`;
    return out;
  }

  // Scoped <style> + Semantic HTML (Full Responsive Stacked/Card/Scrollable + Hover + Sticky Support)
  const cellBorderRule =
    style.borderStyle === 'all'
      ? `border: 1px solid ${pal.borderCol};`
      : style.borderStyle === 'horizontal'
        ? `border-bottom: 1px solid ${pal.borderCol};`
        : style.borderStyle === 'vertical'
          ? `border-left: 1px solid ${pal.borderCol}; border-right: 1px solid ${pal.borderCol};`
          : 'border: none;';

  const cssLines: string[] = [
    `<style>`,
    `.nxs-table-wrap {`,
    `  width: 100%;`,
    `  overflow-x: auto;`,
    style.responsiveMode === 'scrollable' ? `  max-height: 360px;\n  overflow-y: auto;` : '',
    style.roundedCorners ? `  border-radius: 10px;` : '',
    shadow !== 'none' ? `  box-shadow: ${shadow};` : '',
    style.borderStyle === 'outline' || style.borderStyle === 'all' ? `  border: 1px solid ${pal.borderCol};` : '',
    `}`,
    `.nxs-table {`,
    `  width: 100%;`,
    `  border-collapse: collapse;`,
    `  font-family: system-ui, -apple-system, sans-serif;`,
    `  font-size: ${fontSz};`,
    `  font-weight: ${fontWt};`,
    `  color: ${pal.rowText};`,
    `  background-color: ${pal.rowBg};`,
    `}`,
    `.nxs-table caption {`,
    `  padding: 10px 14px;`,
    `  font-weight: 600;`,
    `  text-align: left;`,
    `  color: ${pal.rowText};`,
    `  background-color: ${pal.altRowBg};`,
    `}`,
    `.nxs-table th, .nxs-table td {`,
    `  padding: ${pad};`,
    `  ${cellBorderRule}`,
    `  text-align: ${style.alignment};`,
    `}`,
    style.borderStyle === 'vertical'
      ? `.nxs-table th:first-child, .nxs-table td:first-child { border-left: none; }\n.nxs-table th:last-child, .nxs-table td:last-child { border-right: none; }`
      : '',
    `.nxs-table thead th {`,
    `  background-color: ${pal.headerBg};`,
    `  color: ${pal.headerText};`,
    `  font-weight: 700;`,
    style.borderStyle !== 'none' && style.borderStyle !== 'outline' ? `  border-bottom: 2px solid ${pal.borderCol};` : '',
    style.stickyHeader || style.responsiveMode === 'scrollable' ? `  position: sticky;\n  top: 0;\n  z-index: 2;` : '',
    `}`,
    `.nxs-table tfoot td {`,
    `  background-color: ${pal.headerBg};`,
    `  color: ${pal.headerText};`,
    `  font-weight: 700;`,
    `}`,
    style.zebraStriping === 'odd' ? `.nxs-table tbody tr:nth-child(even) { background-color: ${pal.altRowBg}; }` : '',
    style.zebraStriping === 'even' ? `.nxs-table tbody tr:nth-child(odd) { background-color: ${pal.altRowBg}; }` : '',
    style.hoverEffects ? `.nxs-table tbody tr:hover { background-color: rgba(16, 185, 129, 0.08); }` : '',
    style.stickyFirstColumn
      ? [
          `.nxs-table thead th:first-child { position: sticky; left: 0; z-index: 3; background-color: ${pal.headerBg}; }`,
          `.nxs-table tbody th[scope="row"], .nxs-table tbody td:first-child { position: sticky; left: 0; z-index: 1; background-color: inherit; font-weight: 600; }`,
        ].join('\n')
      : '',
  ].filter(Boolean);

  if (style.responsiveMode === 'stacked' || style.responsiveMode === 'card') {
    const isCard = style.responsiveMode === 'card';
    cssLines.push(
      `@media (max-width: 640px) {`,
      `  .nxs-table-wrap { border: none; box-shadow: none; overflow: visible; }`,
      `  .nxs-table thead { display: none; }`,
      `  .nxs-table, .nxs-table tbody, .nxs-table tr, .nxs-table td, .nxs-table th[scope="row"] { display: block; width: 100%; }`,
      isCard
        ? `  .nxs-table tbody tr { margin-bottom: 12px; border: 1px solid ${pal.borderCol}; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(15,23,42,0.08); background-color: ${pal.rowBg}; }`
        : `  .nxs-table tbody tr { margin-bottom: 10px; border-bottom: 2px solid ${pal.borderCol}; }`,
      `  .nxs-table tbody td, .nxs-table tbody th[scope="row"] { display: flex; justify-content: space-between; align-items: center; gap: 12px; text-align: right !important; border: none; border-bottom: 1px solid ${pal.borderCol}; position: static; }`,
      `  .nxs-table tbody td:last-child, .nxs-table tbody th[scope="row"]:last-child { border-bottom: none; }`,
      `  .nxs-table tbody td::before, .nxs-table tbody th[scope="row"]::before { content: attr(data-label); font-weight: 700; text-align: left; color: ${pal.rowText}; opacity: 0.72; }`,
      `}`
    );
  }

  cssLines.push(`</style>\n`);

  let html = `<!-- Semantic HTML + Scoped CSS Table -->\n${cssLines.join('\n')}`;
  html += `<div class="nxs-table-wrap" role="region" aria-label="${captionAttr}" tabindex="0">\n`;
  html += `  <table class="nxs-table">\n`;

  if (style.tableCaption.trim()) {
    html += `    <caption>${escapeHtml(style.tableCaption)}</caption>\n`;
  }

  if (style.showHeader) {
    html += `    <thead>\n      <tr>\n`;
    headers.forEach((h) => {
      const align = getColumnAlign(h, style.alignment);
      const w = sanitizeCssWidth(h.width);
      const styleParts = [align !== style.alignment ? `text-align: ${align};` : '', w ? `width: ${w};` : ''].filter(Boolean);
      const styleAttr = styleParts.length ? ` style="${styleParts.join(' ')}"` : '';
      html += `        <th scope="col"${styleAttr}>${escapeHtml(h.text) || '&nbsp;'}</th>\n`;
    });
    html += `      </tr>\n    </thead>\n`;
  }

  html += `    <tbody>\n`;
  rows.forEach((row) => {
    html += `      <tr>\n`;
    row.cells.forEach((cell, cIdx) => {
      if (cell.isMerged) return;
      const isFirstSticky = cIdx === 0 && style.stickyFirstColumn;
      const tag = isFirstSticky ? 'th' : 'td';
      const scopeAttr = isFirstSticky ? ' scope="row"' : '';
      const align = getColumnAlign(headers[cIdx], style.alignment);
      const alignAttr = align !== style.alignment ? ` style="text-align: ${align};"` : '';
      const labelAttr =
        style.responsiveMode === 'stacked' || style.responsiveMode === 'card'
          ? ` data-label="${escapeHtmlAttr(headers[cIdx]?.text || `Column ${cIdx + 1}`)}"`
          : '';
      const spans = [
        cell.colSpan > 1 ? `colspan="${cell.colSpan}"` : '',
        cell.rowSpan > 1 ? `rowspan="${cell.rowSpan}"` : '',
      ]
        .filter(Boolean)
        .join(' ');
      const spanStr = spans ? ' ' + spans : '';
      html += `        <${tag}${scopeAttr}${spanStr}${labelAttr}${alignAttr}>${cell.content ? escapeHtml(cell.content) : '&nbsp;'}</${tag}>\n`;
    });
    html += `      </tr>\n`;
  });
  html += `    </tbody>\n`;

  if (style.showFooter) {
    html += `    <tfoot>\n      <tr>\n`;
    headers.forEach((h, cIdx) => {
      const align = getColumnAlign(h, style.alignment);
      const alignAttr = align !== style.alignment ? ` style="text-align: ${align};"` : '';
      const val = footerCells[cIdx] ?? '';
      html += `        <td${alignAttr}>${val ? escapeHtml(val) : '&nbsp;'}</td>\n`;
    });
    html += `      </tr>\n    </tfoot>\n`;
  }

  html += `  </table>\n</div>`;
  return html;
}

// ─────────────────────────────────────────────────────────────────────────────
// 2) TAILWIND CSS (VALID CLASSES + STICKY-SAFE DOUBLE WRAPPER + 4 MODES)
// ─────────────────────────────────────────────────────────────────────────────

export function generateTailwindCode(doc: TableDocument): string {
  const { headers, rows, footerCells, style } = doc;
  const pal = resolvePalette(doc);
  const pad = getPaddingTailwind(style.paddingSize);
  const szCls = getFontSizeTailwind(style.fontSize);
  const wtCls = getFontWeightTailwind(style.fontWeight);
  const shadowCls = getShadowTailwind(style.shadowType);
  const captionAttr = escapeHtmlAttr(style.tableCaption || 'Data Table');
  const isStackedOrCard = style.responsiveMode === 'stacked' || style.responsiveMode === 'card';
  const isScrollable = style.responsiveMode === 'scrollable';

  const outerCardCls = [
    'w-full bg-white dark:bg-slate-900',
    style.roundedCorners ? 'rounded-xl' : '',
    shadowCls,
    style.borderStyle === 'outline' || style.borderStyle === 'all' ? 'border border-slate-200 dark:border-slate-800' : '',
  ]
    .filter(Boolean)
    .join(' ');

  // Separate inner scroll container WITHOUT overflow-hidden so position:sticky works reliably!
  const scrollWrapCls = [
    'w-full overflow-x-auto',
    isScrollable ? 'max-h-[380px] overflow-y-auto' : '',
    style.roundedCorners ? 'rounded-xl' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const cellBorderCls =
    style.borderStyle === 'all'
      ? 'border border-slate-200 dark:border-slate-800'
      : style.borderStyle === 'horizontal'
        ? 'border-b border-slate-200 dark:border-slate-800'
        : style.borderStyle === 'vertical'
          ? 'border-x border-slate-200 dark:border-slate-800 first:border-l-0 last:border-r-0'
          : '';

  const customBorderStyle = style.customColorsEnabled ? `border-color: ${pal.borderCol};` : '';

  let html = `<!-- Tailwind CSS Semantic Table (${style.responsiveMode} mode) -->\n`;
  html += `<div class="${outerCardCls}">\n`;
  html += `  <div class="${scrollWrapCls}" role="region" aria-label="${captionAttr}" tabindex="0">\n`;
  html += `    <table class="w-full border-collapse ${szCls} ${wtCls} text-slate-800 dark:text-slate-200">\n`;

  if (style.tableCaption.trim()) {
    html += `      <caption class="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/70">${escapeHtml(style.tableCaption)}</caption>\n`;
  }

  if (style.showHeader) {
    const theadCls = [
      style.customColorsEnabled ? '' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
      'text-xs uppercase font-bold',
      isStackedOrCard ? 'max-sm:hidden' : '',
    ]
      .filter(Boolean)
      .join(' ');

    html += `      <thead class="${theadCls}">\n        <tr>\n`;
    headers.forEach((h, cIdx) => {
      const align = getAlignTailwind(getColumnAlign(h, style.alignment));
      const w = sanitizeCssWidth(h.width);
      const thCls = [
        pad,
        align,
        cellBorderCls,
        style.stickyHeader || isScrollable ? 'sticky top-0 z-20' : '',
        cIdx === 0 && style.stickyFirstColumn ? 'sticky left-0 z-30' : '',
        !style.customColorsEnabled && (style.stickyHeader || isScrollable || (cIdx === 0 && style.stickyFirstColumn))
          ? 'bg-slate-100 dark:bg-slate-800'
          : '',
      ]
        .filter(Boolean)
        .join(' ');

      const inlineStyleParts = [
        style.customColorsEnabled ? `background-color: ${pal.headerBg}; color: ${pal.headerText};` : '',
        customBorderStyle,
        w ? `width: ${w};` : '',
      ].filter(Boolean);
      const styleAttr = inlineStyleParts.length ? ` style="${inlineStyleParts.join(' ')}"` : '';

      html += `          <th scope="col" class="${thCls}"${styleAttr}>${escapeHtml(h.text) || '&nbsp;'}</th>\n`;
    });
    html += `        </tr>\n      </thead>\n`;
  }

  html += `      <tbody>\n`;
  rows.forEach((row, rIdx) => {
    const isAlt = (style.zebraStriping === 'odd' && rIdx % 2 === 1) || (style.zebraStriping === 'even' && rIdx % 2 === 0);
    const trCls = [
      !style.customColorsEnabled ? (isAlt ? 'bg-slate-50/70 dark:bg-slate-800/40' : 'bg-white dark:bg-slate-900') : '',
      style.hoverEffects ? 'hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors' : '',
      style.responsiveMode === 'card'
        ? 'max-sm:block max-sm:mb-3 max-sm:rounded-xl max-sm:border max-sm:border-slate-200 dark:max-sm:border-slate-800 max-sm:shadow-sm max-sm:overflow-hidden'
        : style.responsiveMode === 'stacked'
          ? 'max-sm:block max-sm:mb-2 max-sm:border-b-2 max-sm:border-slate-300 dark:max-sm:border-slate-700'
          : '',
    ]
      .filter(Boolean)
      .join(' ');

    const trBg = getRowBgColor(rIdx, style.zebraStriping, pal.rowBg, pal.altRowBg);
    const trStyleAttr = style.customColorsEnabled ? ` style="background-color: ${trBg}; color: ${pal.rowText};"` : '';

    html += `        <tr${trCls ? ` class="${trCls}"` : ''}${trStyleAttr}>\n`;
    row.cells.forEach((cell, cIdx) => {
      if (cell.isMerged) return;
      const align = getAlignTailwind(getColumnAlign(headers[cIdx], style.alignment));
      const isFirstSticky = cIdx === 0 && style.stickyFirstColumn;
      const tag = isFirstSticky ? 'th' : 'td';
      const scopeAttr = isFirstSticky ? ' scope="row"' : '';

      const cellCls = [
        pad,
        align,
        cellBorderCls,
        isFirstSticky
          ? `sticky left-0 z-10 font-semibold ${!style.customColorsEnabled ? (isAlt ? 'bg-slate-50 dark:bg-slate-800' : 'bg-white dark:bg-slate-900') : ''}`
          : '',
        isStackedOrCard
          ? 'max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-3 max-sm:text-right max-sm:before:content-[attr(data-label)] max-sm:before:font-semibold max-sm:before:text-slate-500'
          : '',
      ]
        .filter(Boolean)
        .join(' ');

      const cellStyleParts = [
        isFirstSticky && style.customColorsEnabled ? `background-color: ${trBg};` : '',
        customBorderStyle,
      ].filter(Boolean);
      const cellStyleAttr = cellStyleParts.length ? ` style="${cellStyleParts.join(' ')}"` : '';

      const labelAttr = isStackedOrCard
        ? ` data-label="${escapeHtmlAttr(headers[cIdx]?.text || `Column ${cIdx + 1}`)}"`
        : '';
      const spans = [
        cell.colSpan > 1 ? `colspan="${cell.colSpan}"` : '',
        cell.rowSpan > 1 ? `rowspan="${cell.rowSpan}"` : '',
      ]
        .filter(Boolean)
        .join(' ');
      const spanStr = spans ? ' ' + spans : '';

      html += `          <${tag}${scopeAttr}${spanStr}${labelAttr} class="${cellCls}"${cellStyleAttr}>${cell.content ? escapeHtml(cell.content) : '&nbsp;'}</${tag}>\n`;
    });
    html += `        </tr>\n`;
  });
  html += `      </tbody>\n`;

  if (style.showFooter) {
    const tfootCls = style.customColorsEnabled
      ? 'font-bold'
      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold';
    const tfootStyle = style.customColorsEnabled
      ? ` style="background-color: ${pal.headerBg}; color: ${pal.headerText};"`
      : '';
    html += `      <tfoot class="${tfootCls}"${tfootStyle}>\n        <tr>\n`;
    headers.forEach((h, cIdx) => {
      const align = getAlignTailwind(getColumnAlign(h, style.alignment));
      const val = footerCells[cIdx] ?? '';
      const styleAttr = customBorderStyle ? ` style="${customBorderStyle}"` : '';
      html += `          <td class="${pad} ${align} ${cellBorderCls}"${styleAttr}>${val ? escapeHtml(val) : '&nbsp;'}</td>\n`;
    });
    html += `        </tr>\n      </tfoot>\n`;
  }

  html += `    </table>\n  </div>\n</div>`;
  return html;
}

// ─────────────────────────────────────────────────────────────────────────────
// 3) COMPILING REACT TSX / JSX COMPONENT (AST-BUILT, VALID STYLE={{}} & NUMERIC SPANS)
// ─────────────────────────────────────────────────────────────────────────────

function formatJsxStyleObj(entries: Record<string, string | undefined>): string {
  const pairs = Object.entries(entries)
    .filter(([, v]) => Boolean(v))
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
  return pairs.length > 0 ? ` style={{ ${pairs.join(', ')} }}` : '';
}

export function generateReactJSXCode(doc: TableDocument, interactive = false): string {
  const { headers, rows, footerCells, style } = doc;
  const pal = resolvePalette(doc);
  const pad = getPaddingTailwind(style.paddingSize);
  const szCls = getFontSizeTailwind(style.fontSize);
  const wtCls = getFontWeightTailwind(style.fontWeight);
  const shadowCls = getShadowTailwind(style.shadowType);
  const captionText = style.tableCaption.trim();
  const isScrollable = style.responsiveMode === 'scrollable';

  const outerCardCls = [
    'w-full bg-white dark:bg-slate-900',
    style.roundedCorners ? 'rounded-xl' : '',
    shadowCls,
    style.borderStyle === 'outline' || style.borderStyle === 'all' ? 'border border-slate-200 dark:border-slate-800' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const scrollWrapCls = [
    'w-full overflow-x-auto',
    isScrollable ? 'max-h-[380px] overflow-y-auto' : '',
    style.roundedCorners ? 'rounded-xl' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const cellBorderCls =
    style.borderStyle === 'all'
      ? 'border border-slate-200 dark:border-slate-800'
      : style.borderStyle === 'horizontal'
        ? 'border-b border-slate-200 dark:border-slate-800'
        : style.borderStyle === 'vertical'
          ? 'border-x border-slate-200 dark:border-slate-800 first:border-l-0 last:border-r-0'
          : '';

  if (interactive) {
    // Interactive React TypeScript data-table component with live Search + Sort!
    const headersJson = JSON.stringify(
      headers.map((h) => ({ text: h.text, align: getColumnAlign(h, style.alignment) })),
      null,
      2
    );
    const dataJson = JSON.stringify(
      rows.map((r) => r.cells.map((c) => (c.isMerged ? '' : c.content))),
      null,
      2
    );
    const footerJson = JSON.stringify(footerCells);

    return `import React, { useMemo, useState } from 'react';

const COLUMNS = ${headersJson} as const;
const INITIAL_ROWS: string[][] = ${dataJson};
${style.showFooter ? `const FOOTER_CELLS: string[] = ${footerJson};\n` : ''}
export function InteractiveGeneratedTable() {
  const [query, setQuery] = useState('');
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? INITIAL_ROWS.filter((row) => row.some((cell) => cell.toLowerCase().includes(q)))
      : [...INITIAL_ROWS];

    if (sortCol !== null) {
      filtered.sort((a, b) => {
        const av = a[sortCol] ?? '';
        const bv = b[sortCol] ?? '';
        return sortAsc ? av.localeCompare(bv, undefined, { numeric: true }) : bv.localeCompare(av, undefined, { numeric: true });
      });
    }
    return filtered;
  }, [query, sortCol, sortAsc]);

  const toggleSort = (colIdx: number) => {
    if (sortCol === colIdx) setSortAsc((prev) => !prev);
    else {
      setSortCol(colIdx);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-3">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search table rows..."
        className="w-full max-w-sm rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
      />
      <div className="${outerCardCls}">
        <div className="${scrollWrapCls}" role="region" aria-label=${JSON.stringify(captionText || 'Data Table')} tabIndex={0}>
          <table className="w-full border-collapse ${szCls} ${wtCls} text-slate-800 dark:text-slate-200">
            ${captionText ? `<caption className="px-4 py-3 text-left text-xs font-semibold text-slate-500">${escapeJsxText(captionText)}</caption>` : ''}
            ${
              style.showHeader
                ? `<thead className="${style.customColorsEnabled ? '' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'} text-xs uppercase font-bold"${
                    style.customColorsEnabled
                      ? formatJsxStyleObj({ backgroundColor: pal.headerBg, color: pal.headerText })
                      : ''
                  }>
              <tr>
                {COLUMNS.map((col, idx) => (
                  <th
                    key={idx}
                    scope="col"
                    onClick={() => toggleSort(idx)}
                    className="${pad} ${cellBorderCls} cursor-pointer select-none"
                  >
                    {col.text} {sortCol === idx ? (sortAsc ? '↑' : '↓') : ''}
                  </th>
                ))}
              </tr>
            </thead>`
                : ''
            }
            <tbody>
              {visibleRows.map((row, rIdx) => (
                <tr key={rIdx} className="${style.hoverEffects ? 'hover:bg-emerald-50/40 transition-colors' : ''}">
                  {row.map((val, cIdx) => (
                    <td key={cIdx} className="${pad} ${cellBorderCls}">
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            ${
              style.showFooter
                ? `<tfoot className="font-bold bg-slate-100 dark:bg-slate-800">
              <tr>
                {FOOTER_CELLS.map((val, idx) => (
                  <td key={idx} className="${pad} ${cellBorderCls}">{val}</td>
                ))}
              </tr>
            </tfoot>`
                : ''
            }
          </table>
        </div>
      </div>
    </div>
  );
}`;
  }

  // Static semantic JSX preserving exact colSpan={N}, rowSpan={N}, style={{...}}, and escaped text
  const lines: string[] = [];
  lines.push(`import React from 'react';`);
  lines.push('');
  lines.push(`export function GeneratedTable() {`);
  lines.push(`  return (`);
  lines.push(`    <div className="${outerCardCls}">`);
  lines.push(
    `      <div className="${scrollWrapCls}" role="region" aria-label=${JSON.stringify(captionText || 'Data Table')} tabIndex={0}>`
  );
  lines.push(`        <table className="w-full border-collapse ${szCls} ${wtCls} text-slate-800 dark:text-slate-200">`);

  if (captionText) {
    lines.push(
      `          <caption className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">${escapeJsxText(captionText)}</caption>`
    );
  }

  if (style.showHeader) {
    const theadCls = style.customColorsEnabled
      ? 'text-xs uppercase font-bold'
      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs uppercase font-bold';
    lines.push(`          <thead className="${theadCls}">`);
    lines.push(`            <tr>`);
    headers.forEach((h, cIdx) => {
      const align = getAlignTailwind(getColumnAlign(h, style.alignment));
      const w = sanitizeCssWidth(h.width);
      const thCls = [
        pad,
        align,
        cellBorderCls,
        style.stickyHeader || isScrollable ? 'sticky top-0 z-20' : '',
        cIdx === 0 && style.stickyFirstColumn ? 'sticky left-0 z-30' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const styleProp = formatJsxStyleObj({
        backgroundColor: style.customColorsEnabled ? pal.headerBg : undefined,
        color: style.customColorsEnabled ? pal.headerText : undefined,
        borderColor: style.customColorsEnabled ? pal.borderCol : undefined,
        width: w ?? undefined,
      });
      lines.push(`              <th scope="col" className="${thCls}"${styleProp}>${escapeJsxText(h.text)}</th>`);
    });
    lines.push(`            </tr>`);
    lines.push(`          </thead>`);
  }

  lines.push(`          <tbody>`);
  rows.forEach((row, rIdx) => {
    const isAlt = (style.zebraStriping === 'odd' && rIdx % 2 === 1) || (style.zebraStriping === 'even' && rIdx % 2 === 0);
    const trBg = getRowBgColor(rIdx, style.zebraStriping, pal.rowBg, pal.altRowBg);
    const trCls = [
      !style.customColorsEnabled ? (isAlt ? 'bg-slate-50/70 dark:bg-slate-800/40' : 'bg-white dark:bg-slate-900') : '',
      style.hoverEffects ? 'hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition-colors' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const trStyle = style.customColorsEnabled
      ? formatJsxStyleObj({ backgroundColor: trBg, color: pal.rowText })
      : '';
    lines.push(`            <tr${trCls ? ` className="${trCls}"` : ''}${trStyle}>`);
    row.cells.forEach((cell, cIdx) => {
      if (cell.isMerged) return;
      const align = getAlignTailwind(getColumnAlign(headers[cIdx], style.alignment));
      const isFirstSticky = cIdx === 0 && style.stickyFirstColumn;
      const tag = isFirstSticky ? 'th' : 'td';
      const scopeAttr = isFirstSticky ? ' scope="row"' : '';
      const spanProps = [
        cell.colSpan > 1 ? `colSpan={${cell.colSpan}}` : '',
        cell.rowSpan > 1 ? `rowSpan={${cell.rowSpan}}` : '',
      ]
        .filter(Boolean)
        .join(' ');
      const spanStr = spanProps ? ' ' + spanProps : '';
      const cellCls = [pad, align, cellBorderCls, isFirstSticky ? 'sticky left-0 z-10 font-semibold' : '']
        .filter(Boolean)
        .join(' ');
      const cellStyle = formatJsxStyleObj({
        backgroundColor: isFirstSticky && style.customColorsEnabled ? trBg : undefined,
        borderColor: style.customColorsEnabled ? pal.borderCol : undefined,
      });
      lines.push(
        `              <${tag}${scopeAttr}${spanStr} className="${cellCls}"${cellStyle}>${escapeJsxText(cell.content)}</${tag}>`
      );
    });
    lines.push(`            </tr>`);
  });
  lines.push(`          </tbody>`);

  if (style.showFooter) {
    const tfCls = style.customColorsEnabled ? 'font-bold' : 'bg-slate-100 dark:bg-slate-800 font-bold';
    const tfStyle = style.customColorsEnabled
      ? formatJsxStyleObj({ backgroundColor: pal.headerBg, color: pal.headerText })
      : '';
    lines.push(`          <tfoot className="${tfCls}"${tfStyle}>`);
    lines.push(`            <tr>`);
    headers.forEach((h, cIdx) => {
      const align = getAlignTailwind(getColumnAlign(h, style.alignment));
      const val = footerCells[cIdx] ?? '';
      lines.push(`              <td className="${pad} ${align} ${cellBorderCls}">${escapeJsxText(val)}</td>`);
    });
    lines.push(`            </tr>`);
    lines.push(`          </tfoot>`);
  }

  lines.push(`        </table>`);
  lines.push(`      </div>`);
  lines.push(`    </div>`);
  lines.push(`  );`);
  lines.push(`}`);

  return lines.join('\n');
}

// ─────────────────────────────────────────────────────────────────────────────
// 4) BOOTSTRAP 5
// ─────────────────────────────────────────────────────────────────────────────

export function generateBootstrapCode(doc: TableDocument): string {
  const { headers, rows, footerCells, style } = doc;
  const pal = resolvePalette(doc);
  const bootClasses = ['table', 'mb-0', getAlignBootstrap(style.alignment)];
  if (style.borderStyle === 'all') bootClasses.push('table-bordered');
  if (style.borderStyle === 'none') bootClasses.push('table-borderless');
  if (style.zebraStriping !== 'none') bootClasses.push('table-striped');
  if (style.hoverEffects) bootClasses.push('table-hover');
  if (style.paddingSize === 'compact') bootClasses.push('table-sm');

  const wrapCls = [
    'table-responsive',
    style.roundedCorners ? 'rounded-3' : '',
    style.shadowType === 'sm' ? 'shadow-sm' : style.shadowType === 'md' ? 'shadow' : style.shadowType === 'lg' ? 'shadow-lg' : '',
    style.borderStyle === 'outline' ? 'border' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const wrapStyle = style.responsiveMode === 'scrollable' ? ' style="max-height: 360px; overflow-y: auto;"' : '';

  let html = `<!-- Bootstrap 5 Semantic Table -->\n`;
  html += `<div class="${wrapCls}"${wrapStyle}>\n`;
  html += `  <table class="${bootClasses.join(' ')}">\n`;

  if (style.tableCaption.trim()) {
    html += `    <caption class="px-3 caption-top fw-semibold">${escapeHtml(style.tableCaption)}</caption>\n`;
  }

  if (style.showHeader) {
    const theadCls = [
      style.customColorsEnabled ? '' : 'table-light',
      style.stickyHeader || style.responsiveMode === 'scrollable' ? 'sticky-top' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const theadStyle = style.customColorsEnabled
      ? ` style="background-color: ${pal.headerBg}; color: ${pal.headerText};"`
      : '';
    html += `    <thead${theadCls ? ` class="${theadCls}"` : ''}${theadStyle}>\n      <tr>\n`;
    headers.forEach((h) => {
      const align = getAlignBootstrap(getColumnAlign(h, style.alignment));
      const w = sanitizeCssWidth(h.width);
      const stParts = [
        style.customColorsEnabled ? `background-color: ${pal.headerBg}; color: ${pal.headerText};` : '',
        w ? `width: ${w};` : '',
      ].filter(Boolean);
      const stAttr = stParts.length ? ` style="${stParts.join(' ')}"` : '';
      html += `        <th scope="col" class="${align}"${stAttr}>${escapeHtml(h.text) || '&nbsp;'}</th>\n`;
    });
    html += `      </tr>\n    </thead>\n`;
  }

  html += `    <tbody>\n`;
  rows.forEach((row) => {
    html += `      <tr>\n`;
    row.cells.forEach((cell, cIdx) => {
      if (cell.isMerged) return;
      const align = getAlignBootstrap(getColumnAlign(headers[cIdx], style.alignment));
      const isRowHead = cIdx === 0 && style.stickyFirstColumn;
      const tag = isRowHead ? 'th' : 'td';
      const scopeAttr = isRowHead ? ' scope="row"' : '';
      const spans = [
        cell.colSpan > 1 ? `colspan="${cell.colSpan}"` : '',
        cell.rowSpan > 1 ? `rowspan="${cell.rowSpan}"` : '',
      ]
        .filter(Boolean)
        .join(' ');
      const spanStr = spans ? ' ' + spans : '';
      html += `        <${tag}${scopeAttr}${spanStr} class="${align}">${cell.content ? escapeHtml(cell.content) : '&nbsp;'}</${tag}>\n`;
    });
    html += `      </tr>\n`;
  });
  html += `    </tbody>\n`;

  if (style.showFooter) {
    html += `    <tfoot class="table-group-divider fw-semibold">\n      <tr>\n`;
    headers.forEach((h, cIdx) => {
      const align = getAlignBootstrap(getColumnAlign(h, style.alignment));
      const val = footerCells[cIdx] ?? '';
      html += `        <td class="${align}">${val ? escapeHtml(val) : '&nbsp;'}</td>\n`;
    });
    html += `      </tr>\n    </tfoot>\n`;
  }

  html += `  </table>\n</div>`;
  return html;
}

// ─────────────────────────────────────────────────────────────────────────────
// 5) ARIA DIV GRID (role="table" / CSS Grid)
// ─────────────────────────────────────────────────────────────────────────────

export function generateAriaDivGridCode(doc: TableDocument): string {
  const { headers, rows, style } = doc;
  const pal = resolvePalette(doc);
  const pad = getPaddingCss(style.paddingSize);
  const captionAttr = escapeHtmlAttr(style.tableCaption || 'Accessible Div Grid Table');
  const colTracks = headers.map((h) => sanitizeCssWidth(h.width) || 'minmax(120px, 1fr)').join(' ');

  let out = `<!-- Accessible CSS Grid Div Table (WAI-ARIA role="table") -->\n`;
  out += `<style>\n`;
  out += `.nxs-div-grid { display: grid; grid-template-columns: ${colTracks}; width: 100%; border: 1px solid ${pal.borderCol}; border-radius: ${style.roundedCorners ? '10px' : '0'}; overflow: hidden; font-family: system-ui, sans-serif; font-size: ${getFontSizeCss(style.fontSize)}; }\n`;
  out += `.nxs-div-group, .nxs-div-row { display: contents; }\n`;
  out += `.nxs-div-th { padding: ${pad}; background: ${pal.headerBg}; color: ${pal.headerText}; font-weight: 700; border-bottom: 2px solid ${pal.borderCol}; }\n`;
  out += `.nxs-div-td { padding: ${pad}; background: ${pal.rowBg}; color: ${pal.rowText}; border-bottom: 1px solid ${pal.borderCol}; }\n`;
  out += `</style>\n`;
  out += `<div class="nxs-div-grid" role="table" aria-label="${captionAttr}">\n`;

  if (style.showHeader) {
    out += `  <div class="nxs-div-group" role="rowgroup">\n    <div class="nxs-div-row" role="row">\n`;
    headers.forEach((h) => {
      const align = getColumnAlign(h, style.alignment);
      out += `      <div class="nxs-div-th" role="columnheader" style="text-align: ${align};">${escapeHtml(h.text) || '&nbsp;'}</div>\n`;
    });
    out += `    </div>\n  </div>\n`;
  }

  out += `  <div class="nxs-div-group" role="rowgroup">\n`;
  rows.forEach((row, rIdx) => {
    const rBg = getRowBgColor(rIdx, style.zebraStriping, pal.rowBg, pal.altRowBg);
    out += `    <div class="nxs-div-row" role="row">\n`;
    row.cells.forEach((cell, cIdx) => {
      if (cell.isMerged) return;
      const align = getColumnAlign(headers[cIdx], style.alignment);
      const st = [
        `text-align: ${align}`,
        `background: ${rBg}`,
        cell.colSpan > 1 ? `grid-column: span ${cell.colSpan}` : '',
        cell.rowSpan > 1 ? `grid-row: span ${cell.rowSpan}` : '',
      ]
        .filter(Boolean)
        .join('; ');
      out += `      <div class="nxs-div-td" role="cell" style="${st};">${cell.content ? escapeHtml(cell.content) : '&nbsp;'}</div>\n`;
    });
    out += `    </div>\n`;
  });
  out += `  </div>\n</div>`;
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// 6) MARKDOWN (GFM), 7) CSV (RFC 4180), 8) JSON
// ─────────────────────────────────────────────────────────────────────────────

export function generateMarkdownCode(doc: TableDocument): string {
  const { headers, rows, footerCells, style } = doc;
  const lines: string[] = [];

  lines.push('| ' + headers.map((h) => escapeMarkdownCell(h.text)).join(' | ') + ' |');
  lines.push(
    '| ' +
      headers
        .map((h) => {
          const align = getColumnAlign(h, style.alignment);
          if (align === 'center') return ':---:';
          if (align === 'right') return '---:';
          return ':---';
        })
        .join(' | ') +
      ' |'
  );

  for (const row of rows) {
    lines.push(
      '| ' +
        row.cells
          .map((cell) => (cell.isMerged ? '*(merged)*' : escapeMarkdownCell(cell.content)))
          .join(' | ') +
        ' |'
    );
  }

  if (style.showFooter) {
    lines.push(
      '| ' +
        headers.map((_, idx) => (footerCells[idx]?.trim() ? `**${escapeMarkdownCell(footerCells[idx])}**` : ' ')).join(' | ') +
        ' |'
    );
  }

  return lines.join('\n');
}

function escapeCsvCell(raw: string, formulaSafe: boolean): string {
  let val = raw;
  if (formulaSafe && /^[=+@\t\r]/.test(val)) {
    val = `'${val}`;
  } else if (formulaSafe && val.startsWith('-') && !/^-\s*[$€£¥]?\d/.test(val)) {
    val = `'${val}`;
  }
  return `"${val.replace(/"/g, '""')}"`;
}

export function generateCSVCode(doc: TableDocument, formulaSafe = true): string {
  const { headers, rows, footerCells, style } = doc;
  const lines: string[] = [];
  if (style.showHeader) {
    lines.push(headers.map((h) => escapeCsvCell(h.text, formulaSafe)).join(','));
  }
  for (const row of rows) {
    lines.push(row.cells.map((c) => escapeCsvCell(c.isMerged ? '' : c.content, formulaSafe)).join(','));
  }
  if (style.showFooter) {
    lines.push(headers.map((_, idx) => escapeCsvCell(footerCells[idx] ?? '', formulaSafe)).join(','));
  }
  return lines.join('\n');
}

export function generateJSONCode(doc: TableDocument, format: 'objects' | 'matrix' = 'objects'): string {
  const { headers, rows } = doc;
  if (format === 'matrix') {
    const matrix = [
      headers.map((h) => h.text),
      ...rows.map((r) => r.cells.map((c) => (c.isMerged ? '' : c.content))),
    ];
    return JSON.stringify(matrix, null, 2);
  }

  // Deduplicate header names so columns are never silently overwritten
  const usedCounts = new Map<string, number>();
  const uniqueKeys = headers.map((h, idx) => {
    const base = h.text.trim() || `column_${idx + 1}`;
    const count = usedCounts.get(base) || 0;
    usedCounts.set(base, count + 1);
    return count === 0 ? base : `${base} (${count + 1})`;
  });

  const objects = rows.map((row) => {
    const obj: Record<string, string> = {};
    uniqueKeys.forEach((key, idx) => {
      const cell = row.cells[idx];
      obj[key] = cell && !cell.isMerged ? cell.content : '';
    });
    return obj;
  });

  return JSON.stringify(objects, null, 2);
}

export function compileTableCode(doc: TableDocument, tab: ExportTab, options: CompileOptions = {}): string {
  switch (tab) {
    case 'html':
      return generatePureHTMLCode(doc, Boolean(options.htmlInlineOnly));
    case 'tailwind':
      return generateTailwindCode(doc);
    case 'jsx':
      return generateReactJSXCode(doc, Boolean(options.interactiveReact));
    case 'bootstrap':
      return generateBootstrapCode(doc);
    case 'divgrid':
      return generateAriaDivGridCode(doc);
    case 'markdown':
      return generateMarkdownCode(doc);
    case 'csv':
      return generateCSVCode(doc, options.csvFormulaSafe ?? true);
    case 'json':
      return generateJSONCode(doc, options.jsonFormat ?? 'objects');
    default:
      return '';
  }
}

export function getExportFileMeta(tab: ExportTab): { ext: string; mime: string } {
  switch (tab) {
    case 'jsx':
      return { ext: 'tsx', mime: 'text/plain;charset=utf-8' };
    case 'markdown':
      return { ext: 'md', mime: 'text/markdown;charset=utf-8' };
    case 'csv':
      return { ext: 'csv', mime: 'text/csv;charset=utf-8' };
    case 'json':
      return { ext: 'json', mime: 'application/json;charset=utf-8' };
    default:
      return { ext: 'html', mime: 'text/html;charset=utf-8' };
  }
}

/**
 * Wraps the exact compiled HTML + Scoped CSS inside a standalone HTML5 <iframe srcDoc>
 * so Mobile (375px) / Tablet (768px) / Desktop previews execute REAL @media queries
 * for Stacked, Card, Scrollable, and Standard responsive modes!
 */
export function buildLivePreviewSrcDoc(doc: TableDocument, darkCanvas = false): string {
  const tableHtml = generatePureHTMLCode(doc, false);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      background: ${darkCanvas ? '#0f172a' : '#f8fafc'};
      font-family: system-ui, -apple-system, sans-serif;
    }
  </style>
</head>
<body>
${tableHtml}
</body>
</html>`;
}
