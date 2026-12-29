'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  CompoundingFreq,
  RULE72_CURRENCIES,
  RULE72_PRESETS,
  Rule72Currency,
  Rule72Input,
  Rule72Mode,
  calculateRuleOf72,
  generateRule72Csv,
} from '@/lib/utils/ruleOf72Engine';

interface Props {
  calcDef?: CalculatorDef;
}

const DEFAULT_INPUT: Rule72Input = {
  principal: 10000,
  annualRatePct: 8,
  compounding: 'annual',
  targetMultiple: 3,
  inflationRatePct: 3,
  taxDragPct: 15,
  targetYears: 10,
  horizonYears: 30,
};

function fmtMoney(val: number, symbol: string, decimals = 0): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  return `${sign}${symbol}${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const RuleOf72CalculatorView: React.FC<Props> = () => {
  const t = useTranslations('RuleOf72Calculator');
  const locale = useLocale();

  const [mode, setMode] = useState<Rule72Mode>('doubling');
  const [currency, setCurrency] = useState<Rule72Currency>(() =>
    locale === 'es' || locale === 'fr' || locale === 'de' ? 'EUR' : 'USD'
  );
  const [input, setInput] = useState<Rule72Input>({ ...DEFAULT_INPUT });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const m = q.get('mode');
    if (m === 'doubling' || m === 'multiples' || m === 'inflation' || m === 'reverse') {
      setMode(m);
    }
    const r = q.get('annualRatePct');
    const p = q.get('principal');
    const inf = q.get('inflationRatePct');
    if (r || p || inf) {
      setInput((prev) => ({
        ...prev,
        annualRatePct: r && Number.isFinite(Number(r)) ? Number(r) : prev.annualRatePct,
        principal: p && Number.isFinite(Number(p)) ? Number(p) : prev.principal,
        inflationRatePct: inf && Number.isFinite(Number(inf)) ? Number(inf) : prev.inflationRatePct,
      }));
    }
  }, []);

  const sym = RULE72_CURRENCIES[currency].symbol;
  const res = useMemo(() => calculateRuleOf72(input), [input]);

  const applyPreset = (id: string) => {
    const p = RULE72_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setMode(p.mode);
    setCurrency(p.currency);
    setInput((prev) => ({ ...prev, ...p.input }));
  };

  const handleReset = () => {
    setMode('doubling');
    setCurrency(locale === 'es' || locale === 'fr' || locale === 'de' ? 'EUR' : 'USD');
    setInput({ ...DEFAULT_INPUT });
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('mode', mode);
    url.searchParams.set('annualRatePct', String(input.annualRatePct));
    url.searchParams.set('principal', String(input.principal));
    url.searchParams.set('inflationRatePct', String(input.inflationRatePct));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCsv = () => {
    const csv = generateRule72Csv(res, currency);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rule-of-72-doubling-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: Rule of 72 vs Exact Logarithmic Error Curve (2% to 24%)
  const svgW = 520;
  const svgH = 185;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxYrs = Math.max(40, ...res.errorCurve.map((c) => Math.max(c.rule72Years, c.exactYears)));

  const cx = (i: number) =>
    padL + (i / Math.max(1, res.errorCurve.length - 1)) * plotW;
  const cy = (yrs: number) =>
    padT + plotH - (Math.min(maxYrs, yrs) / maxYrs) * plotH;

  const lineExact = res.errorCurve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${cx(i).toFixed(1)} ${cy(pt.exactYears).toFixed(1)}`)
    .join(' ');
  const lineR72 = res.errorCurve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${cx(i).toFixed(1)} ${cy(pt.rule72Years).toFixed(1)}`)
    .join(' ');

  // SVG #2: Multi-Doubling Staircase (2x, 4x, 8x, 16x Nominal vs Real)
  const maxLadderVal = Math.max(1, ...res.ladder.map((r) => r.nominalBalance));

  const presetLabels: Record<string, string> = {
    sp500_8pct: t('presetSp500'),
    hysa_45pct: t('presetHysa'),
    triple_10pct: t('presetTriple'),
    inflation_35pct: t('presetInflation'),
    reverse_10yr: t('presetReverse'),
    credit_card_24pct: t('presetCreditCard'),
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-indigo-50/70 via-white to-sky-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60">
              {t('badge')}
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {t('title')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              {t('description')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
              {(Object.keys(RULE72_CURRENCIES) as Rule72Currency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-2 py-1 rounded text-xs font-semibold transition-colors ${
                    currency === c
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleShare}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              {copied ? t('copied') : t('share')}
            </button>
            <button
              type="button"
              onClick={handleCsv}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300"
            >
              {t('exportCsv')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              {t('reset')}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t('presetsLabel')}
          </span>
          {RULE72_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500"
            >
              {presetLabels[p.id]}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              ['doubling', t('tabDoubling')],
              ['multiples', t('tabMultiples')],
              ['inflation', t('tabInflation')],
              ['reverse', t('tabReverse')],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                mode === id
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('principal')} ({sym})
                </span>
                <input
                  type="number"
                  min={1}
                  step={500}
                  value={input.principal}
                  onChange={(e) => setInput({ ...input, principal: Number(e.target.value) || 0 })}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('annualRate')} (%)
                </span>
                <input
                  type="number"
                  min={0.1}
                  max={100}
                  step={0.25}
                  value={input.annualRatePct}
                  onChange={(e) => setInput({ ...input, annualRatePct: Number(e.target.value) || 0.1 })}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('compounding')}
                </span>
                <select
                  value={input.compounding}
                  onChange={(e) => setInput({ ...input, compounding: e.target.value as CompoundingFreq })}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                >
                  <option value="annual">{t('compAnnual')}</option>
                  <option value="monthly">{t('compMonthly')}</option>
                  <option value="daily">{t('compDaily')}</option>
                  <option value="continuous">{t('compContinuous')}</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('targetMultiple')} (x)
                </span>
                <input
                  type="number"
                  min={1.1}
                  max={100}
                  step={0.5}
                  value={input.targetMultiple}
                  onChange={(e) => setInput({ ...input, targetMultiple: Number(e.target.value) || 2 })}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('inflationRate')} (%)
                </span>
                <input
                  type="number"
                  min={0.1}
                  max={40}
                  step={0.25}
                  value={input.inflationRatePct}
                  onChange={(e) => setInput({ ...input, inflationRatePct: Number(e.target.value) || 0.1 })}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('taxDrag')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={60}
                  step={1}
                  value={input.taxDragPct}
                  onChange={(e) => setInput({ ...input, taxDragPct: Number(e.target.value) || 0 })}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('targetYears')}
                </span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={input.targetYears}
                  onChange={(e) => setInput({ ...input, targetYears: Number(e.target.value) || 1 })}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('horizonYears')}
                </span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  step={1}
                  value={input.horizonYears}
                  onChange={(e) => setInput({ ...input, horizonYears: Number(e.target.value) || 1 })}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                />
              </label>
            </div>
          </div>

          {/* Adaptive SVG #2: Multi-Doubling Wealth Staircase (Nominal vs Real) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {t('chart2Title')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('chart2Subtitle')}
            </p>
            <svg viewBox="0 0 420 155" className="w-full h-40 mt-2" role="img" aria-label={t('chart2Title')}>
              {res.ladder.map((row, idx) => {
                const y = 14 + idx * 34;
                const wNom = (row.nominalBalance / maxLadderVal) * 260;
                const wReal = (row.realBalance / maxLadderVal) * 260;
                return (
                  <g key={row.multiple}>
                    <text x={4} y={y + 12} className="fill-slate-700 dark:fill-slate-300 text-[11px] font-bold">
                      {row.multiple}x ({row.exactYears}y)
                    </text>
                    <rect x={95} y={y} width={Math.max(4, wNom)} height={11} rx={3} className="fill-indigo-600 dark:fill-indigo-500" />
                    <rect x={95} y={y + 13} width={Math.max(4, wReal)} height={9} rx={3} className="fill-emerald-500 dark:fill-emerald-400" />
                    <text x={360} y={y + 10} className="fill-slate-600 dark:fill-slate-300 text-[10px] font-semibold">
                      {fmtMoney(row.nominalBalance, sym)}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="mt-1 flex gap-4 text-[11px] font-semibold">
              <span className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400">
                <span className="inline-block w-2.5 h-2.5 rounded-sm bg-indigo-600 dark:bg-indigo-500" />
                {t('legendNominal')}
              </span>
              <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <span className="inline-block w-2.5 h-2.5 rounded-sm bg-emerald-500 dark:bg-emerald-400" />
                {t('legendReal')}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          {/* Primary KPI Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl p-3.5 bg-indigo-600 text-white shadow-sm">
              <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiRule72')}</div>
              <div className="mt-1 text-xl font-extrabold">{res.rule72Years}y</div>
              <div className="mt-0.5 text-[11px] opacity-85">72 / {input.annualRatePct}%</div>
            </div>
            <div className="rounded-xl p-3.5 border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30">
              <div className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">{t('kpiExactLog')}</div>
              <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">{res.exactCompoundedDoublingYears}y</div>
              <div className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                {t('kpiError')}: {res.rule72ErrorPct > 0 ? '+' : ''}{res.rule72ErrorPct}%
              </div>
            </div>
            <div className="rounded-xl p-3.5 border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30">
              <div className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">{t('kpiRealDoubling')}</div>
              <div className="mt-1 text-xl font-extrabold text-amber-900 dark:text-amber-200">
                {res.realAfterTaxDoublingYears !== null ? `${res.realAfterTaxDoublingYears}y` : '∞'}
              </div>
              <div className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-400">
                {res.realAfterTaxRatePct}% {t('kpiRealRate')}
              </div>
            </div>
            <div className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
              <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">{t('kpiReverseRate')}</div>
              <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{res.requiredRateExactPct}%</div>
              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {input.targetMultiple}x / {input.targetYears}y
              </div>
            </div>
          </div>

          {/* Mode-Specific Analytical Panel */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">{t('rowRule693')}</span>
              <span className="font-bold text-slate-900 dark:text-white">{res.rule693Years}y</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">{t('rowEffectiveYield')}</span>
              <span className="font-bold text-indigo-700 dark:text-indigo-400">{res.effectiveAnnualYieldPct}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">{t('rowRule114')}</span>
              <span className="font-bold text-slate-900 dark:text-white">{res.rule114TriplingYears}y ({t('exactShort')}: {res.exactTriplingYears}y)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">{t('rowRule144')}</span>
              <span className="font-bold text-slate-900 dark:text-white">{res.rule144QuadruplingYears}y ({t('exactShort')}: {res.exactQuadruplingYears}y)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">{t('rowInflationHalving')}</span>
              <span className="font-bold text-rose-700 dark:text-rose-400">{res.inflationExactHalvingYears}y (R70: {res.inflationRule70HalvingYears}y)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">{t('rowHorizonBalance')} ({input.horizonYears}y)</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400">{fmtMoney(res.horizonNominalBalance, sym)} ({t('realShort')}: {fmtMoney(res.horizonRealBalance, sym)})</span>
            </div>
          </div>

          {/* Adaptive SVG #1: Rule of 72 vs Exact Log Curve (2%–24%) */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {t('chart1Title')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('chart1Subtitle')}
                </p>
              </div>
              <div className="flex gap-3 text-[11px] font-semibold">
                <span className="flex items-center gap-1 text-indigo-700 dark:text-indigo-400">
                  <span className="inline-block w-3 h-0.5 bg-indigo-600 dark:bg-indigo-400" />
                  {t('legendExact')}
                </span>
                <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400">
                  <span className="inline-block w-3 h-0.5 bg-amber-500 dark:bg-amber-400" />
                  {t('legendRule72')}
                </span>
              </div>
            </div>
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-48 mt-2" role="img" aria-label={t('chart1Title')}>
              {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                const y = padT + plotH * (1 - f);
                return (
                  <g key={f}>
                    <line x1={padL} y1={y} x2={svgW - padR} y2={y} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth={1} />
                    <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {Math.round(maxYrs * f)}y
                    </text>
                  </g>
                );
              })}
              <path d={lineExact} fill="none" strokeWidth={2.5} className="stroke-indigo-600 dark:stroke-indigo-400" />
              <path d={lineR72} fill="none" strokeWidth={2} strokeDasharray="5 3" className="stroke-amber-500 dark:stroke-amber-400" />
              {res.errorCurve.map((pt, i) => (
                <g key={pt.ratePct}>
                  <circle cx={cx(i)} cy={cy(pt.exactYears)} r={2.8} className="fill-indigo-600 dark:fill-indigo-400" />
                  {i % 2 === 0 && (
                    <text x={cx(i)} y={svgH - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {pt.ratePct}%
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
