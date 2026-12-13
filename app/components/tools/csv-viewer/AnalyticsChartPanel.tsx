'use client';

import React, { useMemo, useState, useRef } from 'react';
import {
  BarChart3,
  LayoutGrid,
  Download,
  Filter,
  TrendingUp,
  Hash,
  PieChart as PieIcon,
} from 'lucide-react';
import {
  CSVAnalytics,
  ColumnInfo,
  parseNumericValue,
  downloadFile,
} from './utils';

interface AnalyticsChartPanelProps {
  headers: string[];
  rows: string[][];
  analytics: CSVAnalytics;
  delimiter: string;
  lineEnding: string;
  encoding: string;
  onQuickFilterValue: (colIndex: number, value: string) => void;
}

type ChartType = 'bar' | 'hbar' | 'line' | 'donut';
type AggType = 'sum' | 'avg' | 'count' | 'min' | 'max';

const PALETTE = [
  '#518231', '#2563eb', '#d97706', '#7c3aed', '#0891b2',
  '#dc2626', '#059669', '#db2777', '#4f46e5', '#ea580c',
  '#16a34a', '#0284c7',
];

function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (abs >= 10_000) return n.toLocaleString(undefined, { maximumFractionDigits: 1 });
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function delimiterLabel(d: string): string {
  if (d === ',') return 'Comma (,)';
  if (d === ';') return 'Semicolon (;)';
  if (d === '\t') return 'Tab (TSV)';
  if (d === '|') return 'Pipe (|)';
  return `"${d}"`;
}

export function AnalyticsChartPanel({
  headers,
  rows,
  analytics,
  delimiter,
  lineEnding,
  encoding,
  onQuickFilterValue,
}: AnalyticsChartPanelProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const numericCols = useMemo(
    () =>
      analytics.columns
        .map((c, idx) => ({ col: c, idx }))
        .filter((x) => x.col.type === 'number' || x.col.type === 'currency' || x.col.type === 'percent'),
    [analytics.columns]
  );

  const categoricalCols = useMemo(
    () =>
      analytics.columns
        .map((c, idx) => ({ col: c, idx }))
        .filter((x) => x.col.type !== 'empty'),
    [analytics.columns]
  );

  const defaultX = useMemo(() => {
    const nonNum = categoricalCols.find(
      (x) => x.col.type === 'text' || x.col.type === 'date' || x.col.type === 'boolean'
    );
    return nonNum ? nonNum.idx : 0;
  }, [categoricalCols]);

  const defaultY = numericCols[0]?.idx ?? -1;

  const [xCol, setXCol] = useState<number>(defaultX);
  const [yCol, setYCol] = useState<number>(defaultY);
  const [agg, setAgg] = useState<AggType>(defaultY >= 0 ? 'sum' : 'count');
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [topN, setTopN] = useState<number>(12);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Keep selections valid when dataset changes
  const safeX = xCol >= 0 && xCol < headers.length ? xCol : defaultX;
  const safeY = yCol >= 0 && yCol < headers.length ? yCol : defaultY;
  const safeAgg: AggType = safeY < 0 ? 'count' : agg;

  // Aggregate chart data cleanly
  const chartData = useMemo(() => {
    if (rows.length === 0 || headers.length === 0) return [];
    const groups = new Map<string, { sum: number; count: number; min: number; max: number }>();

    for (let r = 0; r < rows.length; r++) {
      const label = (rows[r][safeX] ?? '').trim() || '(Empty)';
      const entry = groups.get(label) || { sum: 0, count: 0, min: Infinity, max: -Infinity };
      if (safeAgg === 'count') {
        entry.count++;
        entry.sum++;
      } else {
        const val = parseNumericValue(rows[r][safeY] ?? '');
        if (val !== null) {
          entry.sum += val;
          entry.count++;
          if (val < entry.min) entry.min = val;
          if (val > entry.max) entry.max = val;
        }
      }
      groups.set(label, entry);
    }

    let points = Array.from(groups.entries())
      .filter(([, g]) => g.count > 0)
      .map(([label, g]) => {
        let value = g.count;
        if (safeAgg === 'sum') value = g.sum;
        else if (safeAgg === 'avg') value = g.sum / g.count;
        else if (safeAgg === 'min') value = g.min;
        else if (safeAgg === 'max') value = g.max;
        return { label, value, count: g.count };
      });

    // Preserve chronological order for date axes on line charts; otherwise sort by value desc
    const xType = analytics.columns[safeX]?.type;
    if (chartType === 'line' && xType === 'date') {
      points.sort((a, b) => a.label.localeCompare(b.label));
    } else {
      points.sort((a, b) => b.value - a.value);
    }

    if (topN > 0 && points.length > topN) {
      points = points.slice(0, topN);
    }
    return points;
  }, [rows, headers.length, safeX, safeY, safeAgg, chartType, topN, analytics.columns]);

  const handleDownloadChartSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const rawSvg = serializer.serializeToString(svgRef.current);
    downloadFile(rawSvg, `csv-chart-${chartType}.svg`, 'image/svg+xml');
  };

  const handleDownloadChartPng = async () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const rawSvg = serializer.serializeToString(svgRef.current);
    const svgBlob = new Blob([rawSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    try {
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = 1400;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pngBlob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
      if (pngBlob) downloadFile(pngBlob, `csv-chart-${chartType}.png`, 'image/png');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const maxVal = useMemo(() => {
    let m = 0;
    for (const p of chartData) if (Math.abs(p.value) > m) m = Math.abs(p.value);
    return m || 1;
  }, [chartData]);

  const totalPositive = useMemo(
    () => chartData.reduce((acc, p) => acc + Math.max(0, p.value), 0) || 1,
    [chartData]
  );

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20 text-slate-500">
        <BarChart3 size={48} className="opacity-20 mb-4" />
        <p className="text-sm font-medium">Load CSV data to inspect column statistics and build charts</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-5 sm:p-6 overflow-auto bg-white dark:bg-slate-900 space-y-8">
      {/* 1. Dataset Overview KPIs */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 size={18} className="text-[#518231]" />
            <span>Dataset Overview</span>
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
              Delimiter: {delimiterLabel(delimiter)}
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
              Encoding: {encoding.toUpperCase()}
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
              EOL: {lineEnding}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Rows', value: analytics.rowCount.toLocaleString() },
            { label: 'Columns', value: analytics.columnCount.toLocaleString() },
            { label: 'Completeness', value: `${analytics.completenessPct}%` },
            { label: 'Empty Cells', value: analytics.emptyCells.toLocaleString() },
            { label: 'Duplicate Rows', value: analytics.duplicateRows.toLocaleString() },
            { label: 'Data Size', value: analytics.fileSizeEstimate },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-slate-50 dark:bg-slate-950 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 text-center"
            >
              <div className="text-xl font-black text-slate-900 dark:text-white font-mono">
                {stat.value}
              </div>
              <div className="text-[10px] font-extrabold text-[#518231] dark:text-[#6fa844] uppercase tracking-wider mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Interactive Visual Chart Builder */}
      <div className="bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp size={17} className="text-[#518231]" />
            <span>Interactive Chart Builder</span>
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadChartSvg}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#518231] text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <Download size={12} /> SVG
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadChartPng()}
              className="px-2.5 py-1.5 rounded-lg bg-[#518231] hover:bg-[#436a28] text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
            >
              <Download size={12} /> PNG
            </button>
          </div>
        </div>

        {/* Chart Controls */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1">Chart Type</label>
            <select
              value={chartType}
              onChange={(e) => setChartType(e.target.value as ChartType)}
              className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-semibold"
            >
              <option value="bar">Vertical Bar</option>
              <option value="hbar">Horizontal Bar</option>
              <option value="line">Line Trend</option>
              <option value="donut">Donut Share</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1">Group By (X-Axis)</label>
            <select
              value={safeX}
              onChange={(e) => setXCol(Number(e.target.value))}
              className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-semibold"
            >
              {headers.map((h, idx) => (
                <option key={idx} value={idx}>
                  {h || `Column ${idx + 1}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1">Metric (Y-Axis)</label>
            <select
              value={safeY}
              onChange={(e) => setYCol(Number(e.target.value))}
              className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-semibold"
            >
              <option value={-1}>Row Count</option>
              {numericCols.map((n) => (
                <option key={n.idx} value={n.idx}>
                  {n.col.name || `Column ${n.idx + 1}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1">Aggregation</label>
            <select
              value={safeAgg}
              disabled={safeY < 0}
              onChange={(e) => setAgg(e.target.value as AggType)}
              className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-semibold disabled:opacity-50"
            >
              <option value="sum">Sum</option>
              <option value="avg">Average</option>
              <option value="count">Count</option>
              <option value="max">Maximum</option>
              <option value="min">Minimum</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-500 dark:text-slate-400 mb-1">Top Groups</label>
            <select
              value={topN}
              onChange={(e) => setTopN(Number(e.target.value))}
              className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-semibold"
            >
              <option value={8}>Top 8</option>
              <option value={12}>Top 12</option>
              <option value={20}>Top 20</option>
              <option value={0}>All (up to 40)</option>
            </select>
          </div>
        </div>

        {/* SVG Chart Viewport */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 overflow-x-auto">
          {chartData.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No numeric or categorical groups found for the selected axes.
            </div>
          ) : (
            <div className="relative">
              {hoveredIdx !== null && chartData[hoveredIdx] && (
                <div className="mb-2 inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-mono">
                  <span className="font-bold">{chartData[hoveredIdx].label}</span>
                  <span className="text-[#6fa844]">
                    {safeAgg.toUpperCase()}: {fmtNum(chartData[hoveredIdx].value)}
                  </span>
                  <span className="text-slate-400">({chartData[hoveredIdx].count} rows)</span>
                </div>
              )}

              <svg
                ref={svgRef}
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 760 320"
                className="w-full max-w-[820px] h-auto mx-auto block"
              >
                {/* Vertical Bar Chart */}
                {chartType === 'bar' && (() => {
                  const data = chartData.slice(0, 40);
                  const padL = 62, padR = 20, padT = 24, padB = 64;
                  const plotW = 760 - padL - padR;
                  const plotH = 320 - padT - padB;
                  const barW = Math.max(8, (plotW / data.length) * 0.72);
                  const gap = plotW / data.length;
                  return (
                    <g>
                      {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
                        const y = padT + plotH * (1 - t);
                        return (
                          <g key={i}>
                            <line x1={padL} y1={y} x2={760 - padR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="monospace">
                              {fmtNum(maxVal * t)}
                            </text>
                          </g>
                        );
                      })}
                      {data.map((pt, idx) => {
                        const h = Math.max(2, (Math.abs(pt.value) / maxVal) * plotH);
                        const x = padL + idx * gap + (gap - barW) / 2;
                        const y = padT + plotH - h;
                        const fill = pt.value < 0 ? '#dc2626' : PALETTE[idx % PALETTE.length];
                        const shortLabel = pt.label.length > 11 ? pt.label.slice(0, 10) + '…' : pt.label;
                        return (
                          <g
                            key={pt.label}
                            className="cursor-pointer"
                            onMouseEnter={() => setHoveredIdx(idx)}
                            onMouseLeave={() => setHoveredIdx(null)}
                            onClick={() => onQuickFilterValue(safeX, pt.label)}
                          >
                            <rect
                              x={x}
                              y={y}
                              width={barW}
                              height={h}
                              rx={4}
                              fill={fill}
                              opacity={hoveredIdx === null || hoveredIdx === idx ? 0.92 : 0.45}
                            />
                            <text
                              x={x + barW / 2}
                              y={padT + plotH + 14}
                              textAnchor="end"
                              transform={`rotate(-28, ${x + barW / 2}, ${padT + plotH + 14})`}
                              fontSize="10"
                              fill="#475569"
                            >
                              {shortLabel}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })()}

                {/* Horizontal Bar Chart */}
                {chartType === 'hbar' && (() => {
                  const data = chartData.slice(0, 12);
                  const padL = 135, padR = 65, padT = 16, padB = 16;
                  const plotW = 760 - padL - padR;
                  const rowH = (320 - padT - padB) / Math.max(1, data.length);
                  return (
                    <g>
                      {data.map((pt, idx) => {
                        const w = Math.max(3, (Math.abs(pt.value) / maxVal) * plotW);
                        const y = padT + idx * rowH + rowH * 0.16;
                        const h = Math.max(10, rowH * 0.68);
                        const shortLabel = pt.label.length > 18 ? pt.label.slice(0, 17) + '…' : pt.label;
                        return (
                          <g
                            key={pt.label}
                            className="cursor-pointer"
                            onMouseEnter={() => setHoveredIdx(idx)}
                            onMouseLeave={() => setHoveredIdx(null)}
                            onClick={() => onQuickFilterValue(safeX, pt.label)}
                          >
                            <text x={padL - 8} y={y + h / 2 + 4} textAnchor="end" fontSize="11" fill="#475569" fontWeight="600">
                              {shortLabel}
                            </text>
                            <rect
                              x={padL}
                              y={y}
                              width={w}
                              height={h}
                              rx={4}
                              fill={pt.value < 0 ? '#dc2626' : PALETTE[idx % PALETTE.length]}
                              opacity={hoveredIdx === null || hoveredIdx === idx ? 0.92 : 0.45}
                            />
                            <text x={padL + w + 6} y={y + h / 2 + 4} fontSize="10" fill="#64748b" fontFamily="monospace">
                              {fmtNum(pt.value)}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })()}

                {/* Line Trend Chart */}
                {chartType === 'line' && (() => {
                  const data = chartData.slice(0, 40);
                  const padL = 62, padR = 24, padT = 24, padB = 58;
                  const plotW = 760 - padL - padR;
                  const plotH = 320 - padT - padB;
                  const minY = Math.min(0, ...data.map((d) => d.value));
                  const maxY = Math.max(1, ...data.map((d) => d.value));
                  const spanY = maxY - minY || 1;
                  const coords = data.map((pt, idx) => ({
                    x: padL + (data.length === 1 ? plotW / 2 : (idx / (data.length - 1)) * plotW),
                    y: padT + plotH - ((pt.value - minY) / spanY) * plotH,
                    pt,
                  }));
                  const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
                  return (
                    <g>
                      {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
                        const y = padT + plotH * (1 - t);
                        return (
                          <g key={i}>
                            <line x1={padL} y1={y} x2={760 - padR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b" fontFamily="monospace">
                              {fmtNum(minY + spanY * t)}
                            </text>
                          </g>
                        );
                      })}
                      <path d={pathD} fill="none" stroke="#518231" strokeWidth="3" strokeLinejoin="round" />
                      {coords.map((c, idx) => (
                        <g
                          key={c.pt.label}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                        >
                          <circle cx={c.x} cy={c.y} r={hoveredIdx === idx ? 6 : 4} fill="#518231" stroke="#fff" strokeWidth="2" />
                          {(data.length <= 12 || idx % Math.ceil(data.length / 10) === 0) && (
                            <text
                              x={c.x}
                              y={padT + plotH + 16}
                              textAnchor="end"
                              transform={`rotate(-25, ${c.x}, ${padT + plotH + 16})`}
                              fontSize="10"
                              fill="#475569"
                            >
                              {c.pt.label.slice(0, 12)}
                            </text>
                          )}
                        </g>
                      ))}
                    </g>
                  );
                })()}

                {/* Donut Share Chart */}
                {chartType === 'donut' && (() => {
                  const data = chartData.filter((d) => d.value > 0).slice(0, 10);
                  const cx = 210, cy = 160, r = 105, inner = 58;
                  let angle = -Math.PI / 2;
                  return (
                    <g>
                      {data.map((pt, idx) => {
                        const frac = pt.value / totalPositive;
                        const sweep = frac * Math.PI * 2;
                        const a1 = angle;
                        const a2 = angle + sweep;
                        angle = a2;
                        const large = sweep > Math.PI ? 1 : 0;
                        const x1 = cx + r * Math.cos(a1);
                        const y1 = cy + r * Math.sin(a1);
                        const x2 = cx + r * Math.cos(a2);
                        const y2 = cy + r * Math.sin(a2);
                        const ix1 = cx + inner * Math.cos(a2);
                        const iy1 = cy + inner * Math.sin(a2);
                        const ix2 = cx + inner * Math.cos(a1);
                        const iy2 = cy + inner * Math.sin(a1);
                        const d =
                          frac >= 0.999
                            ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`
                            : `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${inner} ${inner} 0 ${large} 0 ${ix2} ${iy2} Z`;
                        const color = PALETTE[idx % PALETTE.length];
                        return (
                          <g
                            key={pt.label}
                            className="cursor-pointer"
                            onMouseEnter={() => setHoveredIdx(idx)}
                            onMouseLeave={() => setHoveredIdx(null)}
                            onClick={() => onQuickFilterValue(safeX, pt.label)}
                          >
                            <path d={d} fill={color} opacity={hoveredIdx === null || hoveredIdx === idx ? 0.95 : 0.45} />
                            {/* Legend entry */}
                            <rect x={370} y={24 + idx * 27} width={12} height={12} rx={3} fill={color} />
                            <text x={390} y={34 + idx * 27} fontSize="11" fill="#334155" fontWeight="600">
                              {pt.label.length > 20 ? pt.label.slice(0, 19) + '…' : pt.label}
                            </text>
                            <text x={735} y={34 + idx * 27} textAnchor="end" fontSize="11" fill="#64748b" fontFamily="monospace">
                              {fmtNum(pt.value)} ({(frac * 100).toFixed(1)}%)
                            </text>
                          </g>
                        );
                      })}
                      <text x={cx} y={cy - 2} textAnchor="middle" fontSize="11" fill="#64748b" fontWeight="700">
                        {safeAgg.toUpperCase()}
                      </text>
                      <text x={cx} y={cy + 16} textAnchor="middle" fontSize="14" fill="#0f172a" fontWeight="800" fontFamily="monospace">
                        {fmtNum(totalPositive)}
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* 3. Deep Per-Column Statistical Profiler */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <LayoutGrid size={18} className="text-[#518231]" />
            <span>Deep Column Profiler ({analytics.columns.length} columns)</span>
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click any Top Value bar to filter the Table Viewer instantly
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analytics.columns.map((col: ColumnInfo, idx: number) => {
            const histMax = col.numericStats ? Math.max(...col.numericStats.histogram, 1) : 1;
            return (
              <div
                key={idx}
                className="bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                      {col.name || `Column ${idx + 1}`}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      <span>{col.uniqueCount.toLocaleString()} unique</span>
                      <span>·</span>
                      <span>{col.emptyCells.toLocaleString()} empty</span>
                      <span>·</span>
                      <span>{col.completenessPct}% filled</span>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase shrink-0 ${
                      col.type === 'number' || col.type === 'currency' || col.type === 'percent'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                        : col.type === 'date'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : col.type === 'boolean'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                            : col.type === 'email' || col.type === 'url'
                              ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300'
                              : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {col.type}
                  </span>
                </div>

                {/* Completeness bar */}
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#518231] rounded-full"
                    style={{ width: `${col.completenessPct}%` }}
                  />
                </div>

                {/* Numeric Stats + Mini Histogram */}
                {col.numericStats && (
                  <div className="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      <span className="flex items-center gap-1">
                        <Hash size={11} /> Distribution &amp; Summary Stats
                      </span>
                      <span>n = {col.numericStats.count.toLocaleString()}</span>
                    </div>
                    <div className="flex items-end gap-1 h-10 pt-1">
                      {col.numericStats.histogram.map((bin, bIdx) => (
                        <div
                          key={bIdx}
                          title={`Bin ${bIdx + 1}: ${bin} values`}
                          className="flex-1 bg-[#518231]/80 hover:bg-[#518231] rounded-t transition-all"
                          style={{ height: `${Math.max(6, (bin / histMax) * 100)}%` }}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-[11px] font-mono pt-1 border-t border-slate-100 dark:border-slate-800">
                      {[
                        ['Min', fmtNum(col.numericStats.min)],
                        ['Mean', fmtNum(col.numericStats.mean)],
                        ['Median', fmtNum(col.numericStats.median)],
                        ['Max', fmtNum(col.numericStats.max)],
                        ['Sum', fmtNum(col.numericStats.sum)],
                        ['StdDev', fmtNum(col.numericStats.stdDev)],
                      ].map(([k, v]) => (
                        <div key={k}>
                          <span className="block text-[9px] font-sans text-slate-400 uppercase">{k}</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Top 5 Frequency Bars (Clickable to Filter!) */}
                {col.topValues.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <PieIcon size={10} /> Top Values (click to filter)
                    </div>
                    {col.topValues.map((tv) => (
                      <button
                        key={tv.value}
                        type="button"
                        onClick={() => onQuickFilterValue(idx, tv.value)}
                        className="w-full text-left group space-y-0.5 cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-mono text-slate-700 dark:text-slate-300 group-hover:text-[#518231] truncate flex items-center gap-1">
                            <Filter size={10} className="opacity-0 group-hover:opacity-100 shrink-0 text-[#518231]" />
                            <span className="truncate">{tv.value}</span>
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 shrink-0">
                            {tv.count.toLocaleString()} ({tv.pct}%)
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-slate-400 group-hover:bg-[#518231] rounded-full transition-colors"
                            style={{ width: `${Math.max(3, tv.pct)}%` }}
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
