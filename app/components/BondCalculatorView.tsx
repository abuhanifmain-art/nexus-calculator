'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Landmark,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { CalculatorDef } from '@/lib/types';
import {
  BOND_PRESETS,
  buildBondCsv,
  calculateBond,
  type BondCurrency,
  type BondFrequency,
  type BondInput,
  type BondPresetConfig,
  type BondSolveMode,
} from '@/lib/utils/bondEngine';

interface BondCalculatorViewProps {
  calcDef?: CalculatorDef;
}

const CURRENCY_META: Record<BondCurrency, { symbol: string }> = {
  USD: { symbol: '$' },
  EUR: { symbol: '€' },
  GBP: { symbol: '£' },
  CAD: { symbol: 'CA$' },
  CHF: { symbol: 'CHF ' },
};

function getDefaultPresetForLocale(locale: string): BondPresetConfig {
  if (locale === 'es') return BOND_PRESETS.es4ySemi;
  if (locale === 'fr') return BOND_PRESETS.fr8yOat;
  if (locale === 'de') return BOND_PRESETS.de5yEuro;
  return BOND_PRESETS.us10yCorp;
}

export function BondCalculatorView({ calcDef }: BondCalculatorViewProps) {
  void calcDef;
  const t = useTranslations('BondCalculator');
  const locale = useLocale();

  const defaultPreset = useMemo(() => getDefaultPresetForLocale(locale), [locale]);
  const [currency, setCurrency] = useState<BondCurrency>(defaultPreset.currency);
  const [input, setInput] = useState<BondInput>(defaultPreset.input);
  const [activeTab, setActiveTab] = useState<'sensitivity' | 'callTax' | 'cashFlows'>('sensitivity');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // Hydrate optional share link query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (!sp.has('fv') && !sp.has('cp')) return;

    const c = sp.get('cur') as BondCurrency | null;
    if (c && c in CURRENCY_META) setCurrency(c);

    setInput((prev) => {
      const next = { ...prev };
      const sf = sp.get('sf');
      if (sf === 'price' || sf === 'ytm') next.solveFor = sf;

      const num = (k: string) => {
        const v = Number(sp.get(k));
        return sp.has(k) && Number.isFinite(v) ? v : null;
      };
      const fv = num('fv'); if (fv !== null && fv > 0) next.faceValue = fv;
      const cp = num('cp'); if (cp !== null && cp >= 0) next.couponRatePct = cp;
      const yr = num('yr'); if (yr !== null && yr > 0) next.yearsToMaturity = yr;
      const fr = num('fr'); if (fr && [1, 2, 4, 12].includes(fr)) next.frequency = fr as BondFrequency;
      const ytm = num('ytm'); if (ytm !== null) next.ytmInputPct = ytm;
      const mp = num('mp'); if (mp !== null && mp > 0) next.marketPriceInput = mp;
      const ad = num('ad'); if (ad !== null && ad >= 0) next.daysSinceLastCoupon = ad;
      if (sp.get('call') === '1') next.isCallable = true;
      const yc = num('yc'); if (yc !== null && yc > 0) next.yearsToCall = yc;
      const cpx = num('cpx'); if (cpx !== null && cpx > 0) next.callPricePctOfPar = cpx;
      const tx = num('tx'); if (tx !== null && tx >= 0) next.taxRatePct = tx;
      if (sp.get('ch') === '1') next.exemptCapitalGainAtMaturity = true;
      return next;
    });
  }, []);

  const result = useMemo(() => calculateBond(input), [input]);

  const fmtMoney = useCallback(
    (val: number, decimals = 2) => {
      const safe = Number.isFinite(val) ? val : 0;
      const numLocale = locale === 'de' ? 'de-DE' : locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-ES' : 'en-US';
      try {
        return new Intl.NumberFormat(numLocale, {
          style: 'currency',
          currency,
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(safe);
      } catch {
        return `${CURRENCY_META[currency].symbol}${safe.toFixed(decimals)}`;
      }
    },
    [currency, locale]
  );

  const fmtShort = useCallback(
    (val: number) => {
      const safe = Number.isFinite(val) ? val : 0;
      const sym = CURRENCY_META[currency].symbol;
      if (Math.abs(safe) >= 10000) return `${sym}${(safe / 1000).toFixed(1)}k`;
      return `${sym}${Math.round(safe)}`;
    },
    [currency]
  );

  const updateField = <K extends keyof BondInput>(key: K, val: BondInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (id: BondPresetConfig['id']) => {
    const p = BOND_PRESETS[id];
    setCurrency(p.currency);
    setInput(p.input);
  };

  const handleReset = () => {
    setCurrency(defaultPreset.currency);
    setInput(defaultPreset.input);
  };

  const handleCopySummary = async () => {
    const lines = [
      `${t('title')} (${currency})`,
      `${t('kpiCleanPrice')}: ${fmtMoney(result.cleanPrice)} (${result.pricePctOfPar.toFixed(2)}% of Par)`,
      `${t('kpiYtm')}: ${result.ytmNominalPct.toFixed(3)}% | EAY: ${result.effectiveAnnualYieldPct.toFixed(3)}% | CY: ${result.currentYieldPct.toFixed(3)}%`,
      `${t('kpiDuration')}: Mod ${result.modifiedDuration.toFixed(2)} / Mac ${result.macaulayDurationYears.toFixed(2)} yrs | Convexity ${result.convexity.toFixed(1)}`,
      `${t('cardDirtyPrice')}: ${fmtMoney(result.dirtyPrice)} | After-Tax YTM: ${result.afterTaxYtmPct.toFixed(2)}%`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleShareLink = async () => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams();
    sp.set('cur', currency);
    sp.set('sf', input.solveFor);
    sp.set('fv', String(input.faceValue));
    sp.set('cp', String(input.couponRatePct));
    sp.set('yr', String(input.yearsToMaturity));
    sp.set('fr', String(input.frequency));
    sp.set('ytm', String(input.ytmInputPct));
    sp.set('mp', String(input.marketPriceInput));
    if (input.daysSinceLastCoupon > 0) sp.set('ad', String(input.daysSinceLastCoupon));
    if (input.isCallable) {
      sp.set('call', '1');
      sp.set('yc', String(input.yearsToCall));
      sp.set('cpx', String(input.callPricePctOfPar));
    }
    sp.set('tx', String(input.taxRatePct));
    if (input.exemptCapitalGainAtMaturity) sp.set('ch', '1');

    const url = `${window.location.origin}${window.location.pathname}?${sp.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleExportCsv = () => {
    const csv = buildBondCsv(input, result, currency);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bond-valuation-${input.yearsToMaturity}y.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // PV Composition Bar
  const pvBar = useMemo(() => {
    const tot = Math.max(result.cleanPrice, 0.01);
    const cPct = Math.max(0, Math.min(100, (result.pvOfCoupons / tot) * 100));
    const pPct = Math.max(0, 100 - cPct);
    return { cPct, pPct };
  }, [result.cleanPrice, result.pvOfCoupons]);

  // Price-Yield Convexity SVG Curve Geometry
  const curveSvg = useMemo(() => {
    const pts = result.sensitivityMatrix;
    const prices = [...pts.map((p) => p.repricedCleanPrice), input.faceValue];
    const minP = Math.min(...prices) * 0.96;
    const maxP = Math.max(...prices) * 1.04;
    const spanP = Math.max(maxP - minP, 1);

    const xOf = (idx: number) => 52 + (idx / Math.max(pts.length - 1, 1)) * 524;
    const yOf = (p: number) => 154 - ((p - minP) / spanP) * 126;

    const linePath = pts
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xOf(idx).toFixed(1)},${yOf(pt.repricedCleanPrice).toFixed(1)}`)
      .join(' ');

    const curIdx = pts.findIndex((p) => p.isCurrent);
    const curX = curIdx >= 0 ? xOf(curIdx) : xOf(4);
    const curY = yOf(result.cleanPrice);
    const parY = yOf(input.faceValue);

    return { pts, minP, maxP, xOf, yOf, linePath, curX, curY, parY };
  }, [result.sensitivityMatrix, result.cleanPrice, input.faceValue]);

  const sym = CURRENCY_META[currency].symbol;

  const statusBadge =
    result.tradingStatus === 'discount'
      ? { label: t('statusDiscount'), cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' }
      : result.tradingStatus === 'premium'
        ? { label: t('statusPremium'), cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' }
        : { label: t('statusPar'), cls: 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200' };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/60 dark:shadow-black/30 border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header & Currency + Presets */}
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-50/70 via-white to-indigo-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Landmark className="w-4 h-4 shrink-0" />
              <span>{t('subtitle')}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t('title')}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
              {t('currencyLabel')}:
            </span>
            {(['USD', 'EUR', 'GBP', 'CAD', 'CHF'] as BondCurrency[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  currency === c
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* One-Click Scenarios */}
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            {t('presetsLabel')}:
          </span>
          {(
            [
              ['us10yCorp', t('presetUs10y')],
              ['usDeepDiscount5y', t('presetUsDiscount')],
              ['usCallableMuni', t('presetUsCallable')],
              ['es4ySemi', t('presetEs4y')],
              ['fr8yOat', t('presetFr8y')],
              ['fr10yCad', t('presetFrCad')],
              ['de5yEuro', t('presetDe5y')],
              ['zeroCoupon10y', t('presetZero')],
            ] as Array<[BondPresetConfig['id'], string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id)}
              className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Sidebar-Safe Layout: xl:grid-cols-12 */}
      <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT PANE: INPUTS */}
        <div className="xl:col-span-5 min-w-0 space-y-5">
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 space-y-3.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('solveSectionTitle')}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('solveForLabel')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['price', t('solveForPrice')],
                    ['ytm', t('solveForYtm')],
                  ] as Array<[BondSolveMode, string]>
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => updateField('solveFor', m)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                      input.solveFor === m
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('faceValueLabel')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={1}
                    step="100"
                    value={input.faceValue}
                    onChange={(e) => updateField('faceValue', Math.max(1, Number(e.target.value) || 1000))}
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('couponRateLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step="0.125"
                  value={input.couponRatePct}
                  onChange={(e) => updateField('couponRatePct', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('yearsLabel')}
                </label>
                <input
                  type="number"
                  min={0.5}
                  max={100}
                  step="0.5"
                  value={input.yearsToMaturity}
                  onChange={(e) => updateField('yearsToMaturity', Math.max(0.5, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('frequencyLabel')}
                </label>
                <select
                  value={input.frequency}
                  onChange={(e) => updateField('frequency', Number(e.target.value) as BondFrequency)}
                  className="w-full px-2.5 py-2 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value={1}>{t('freqAnnual')}</option>
                  <option value={2}>{t('freqSemi')}</option>
                  <option value={4}>{t('freqQuarterly')}</option>
                  <option value={12}>{t('freqMonthly')}</option>
                </select>
              </div>
            </div>

            {input.solveFor === 'price' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('ytmInputLabel')}
                </label>
                <input
                  type="number"
                  min={-25}
                  max={150}
                  step="0.05"
                  value={input.ytmInputPct}
                  onChange={(e) => updateField('ytmInputPct', Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-sm font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-blue-300 dark:border-blue-700 rounded-xl focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('marketPriceLabel')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={1}
                    step="1"
                    value={input.marketPriceInput}
                    onChange={(e) => updateField('marketPriceInput', Math.max(1, Number(e.target.value) || 1))}
                    className="w-full pl-8 pr-3 py-2 text-sm font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-blue-300 dark:border-blue-700 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Accrued Interest, Callable & Tax */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 space-y-3.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('advancedSectionTitle')}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('accruedDaysLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={365}
                  step="1"
                  value={input.daysSinceLastCoupon}
                  onChange={(e) => updateField('daysSinceLastCoupon', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('taxRateLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  step="0.5"
                  value={input.taxRatePct}
                  onChange={(e) => updateField('taxRatePct', Math.min(60, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={input.isCallable}
                onChange={(e) => updateField('isCallable', e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>{t('isCallableLabel')}</span>
            </label>

            {input.isCallable && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('yearsToCallLabel')}
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={Math.max(0.5, input.yearsToMaturity - 0.5)}
                    step="0.5"
                    value={input.yearsToCall}
                    onChange={(e) => updateField('yearsToCall', Math.max(0.5, Number(e.target.value) || 1))}
                    className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('callPricePctLabel')}
                  </label>
                  <input
                    type="number"
                    min={50}
                    max={150}
                    step="0.5"
                    value={input.callPricePctOfPar}
                    onChange={(e) => updateField('callPricePctOfPar', Math.max(50, Number(e.target.value) || 100))}
                    className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>
            )}

            <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={input.exemptCapitalGainAtMaturity}
                onChange={(e) => updateField('exemptCapitalGainAtMaturity', e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>{t('swissExemptLabel')}</span>
            </label>
          </div>
        </div>

        {/* RIGHT PANE: INSTITUTIONAL METRICS, VISUALS & TABS */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* Status Pill */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusBadge.cls}`}>
              {statusBadge.label}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              {t('cardAnnualCoupon')}: {fmtMoney(result.annualCouponPayment)}
            </span>
          </div>

          {/* 4 Hero KPI Cards (grid-cols-2 for sidebar safety) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-100">
                {t('kpiCleanPrice')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">
                {fmtMoney(result.cleanPrice)}
              </div>
              <div className="text-xs text-blue-100/95 mt-1 font-medium">
                {t('kpiPriceSub', {
                  pct: result.pricePctOfPar.toFixed(2),
                  dirty: fmtMoney(result.dirtyPrice),
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {t('kpiYtm')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-800 dark:text-emerald-300 mt-1 tabular-nums">
                {result.ytmNominalPct.toFixed(3)}%
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300/90 mt-1 font-medium">
                {t('kpiEaySub', {
                  eay: result.effectiveAnnualYieldPct.toFixed(3),
                  cy: result.currentYieldPct.toFixed(3),
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiDuration')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {result.modifiedDuration.toFixed(2)} / {result.macaulayDurationYears.toFixed(2)}y
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 font-medium">
                {t('kpiDurSub', {
                  conv: result.convexity.toFixed(1),
                  dv01: fmtMoney(result.dv01),
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiYtwTax')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-700 dark:text-indigo-400 mt-1 tabular-nums">
                {result.yieldToWorstPct.toFixed(3)}%
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 font-medium">
                {t('kpiTaxSub', {
                  afterTax: result.afterTaxYtmPct.toFixed(2),
                  tey: result.taxEquivalentYieldPct.toFixed(2),
                })}
              </div>
            </div>
          </div>

          {/* Call Risk & Accrued Interest Banners */}
          {result.yieldToCallPct !== null && result.yieldToCallPct < result.ytmNominalPct && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                {t('ytcWarningBanner', {
                  ytc: result.yieldToCallPct.toFixed(3),
                  ytm: result.ytmNominalPct.toFixed(3),
                  ytw: result.yieldToWorstPct.toFixed(3),
                  callPrice: fmtMoney(result.callPriceAmount, 0),
                  yrs: input.yearsToCall,
                })}
              </span>
            </div>
          )}

          {result.accruedInterest > 0.005 && (
            <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 text-xs font-medium text-sky-900 dark:text-sky-200">
              {t('accruedBanner', {
                clean: fmtMoney(result.cleanPrice),
                accrued: fmtMoney(result.accruedInterest),
                days: input.daysSinceLastCoupon,
                dirty: fmtMoney(result.dirtyPrice),
              })}
            </div>
          )}

          {/* Native SVG Present-Value Composition Bar */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t('pvBarTitle')}
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                {fmtMoney(result.cleanPrice)}
              </span>
            </div>
            <svg
              viewBox="0 0 100 7"
              preserveAspectRatio="none"
              className="w-full h-4 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700"
              role="img"
              aria-label={t('pvBarTitle')}
            >
              {pvBar.cPct > 0 && (
                <rect
                  x={0}
                  y={0}
                  width={pvBar.cPct}
                  height={7}
                  className="fill-sky-500 dark:fill-sky-400"
                />
              )}
              {pvBar.pPct > 0 && (
                <rect
                  x={pvBar.cPct}
                  y={0}
                  width={pvBar.pPct}
                  height={7}
                  className="fill-indigo-600 dark:fill-indigo-400"
                />
              )}
            </svg>
            <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[11px] font-medium text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" />
                {t('pvCoupons')}: <strong className="tabular-nums">{fmtMoney(result.pvOfCoupons)}</strong> ({pvBar.cPct.toFixed(1)}%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block" />
                {t('pvPrincipal')}: <strong className="tabular-nums">{fmtMoney(result.pvOfPrincipal)}</strong> ({pvBar.pPct.toFixed(1)}%)
              </span>
            </div>
          </div>

          {/* Native SVG Price-Yield Convexity Curve */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {t('curveTitle')}
                </h3>
              </div>
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {t('curveUpDownNote', {
                  up: result.priceChangeUp100BpsPct.toFixed(2),
                  down: result.priceChangeDown100BpsPct.toFixed(2),
                })}
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 600 185"
                className="w-full h-auto min-w-[360px]"
                role="img"
                aria-label={t('curveTitle')}
              >
                {[0, 0.33, 0.67, 1].map((f) => {
                  const val = curveSvg.minP + (curveSvg.maxP - curveSvg.minP) * f;
                  const y = curveSvg.yOf(val);
                  return (
                    <g key={f}>
                      <line
                        x1={52}
                        y1={y}
                        x2={576}
                        y2={y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="2 3"
                      />
                      <text
                        x={47}
                        y={y + 3}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 text-[9px] font-medium"
                      >
                        {fmtShort(val)}
                      </text>
                    </g>
                  );
                })}

                {/* Par Reference Line */}
                <line
                  x1={52}
                  y1={curveSvg.parY}
                  x2={576}
                  y2={curveSvg.parY}
                  stroke="currentColor"
                  className="text-slate-400 dark:text-slate-500"
                  strokeDasharray="4 3"
                />
                <text
                  x={574}
                  y={Math.max(14, curveSvg.parY - 4)}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 text-[9px] font-bold"
                >
                  {t('curveParLabel')}
                </text>

                {/* Convex Price-Yield Curve */}
                <path
                  d={curveSvg.linePath}
                  fill="none"
                  stroke="currentColor"
                  className="text-blue-600 dark:text-blue-400"
                  strokeWidth={2.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Current YTM / Clean Price Marker */}
                <circle
                  cx={curveSvg.curX}
                  cy={curveSvg.curY}
                  r={5.5}
                  className="fill-emerald-500 dark:fill-emerald-400 stroke-white dark:stroke-slate-900"
                  strokeWidth={2}
                />

                {/* X-Axis Shock Yield Labels */}
                {curveSvg.pts.map((pt, idx) =>
                  idx % 2 === 0 ? (
                    <text
                      key={pt.shockBps}
                      x={curveSvg.xOf(idx)}
                      y={173}
                      textAnchor="middle"
                      className="fill-slate-600 dark:fill-slate-400 text-[9px] font-semibold"
                    >
                      {pt.shockedYtmPct.toFixed(1)}%
                    </text>
                  ) : null
                )}
              </svg>
            </div>
          </div>

          {/* 3 Interactive Data Tabs */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="flex border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 overflow-x-auto">
              {(
                [
                  ['sensitivity', t('tabSensitivity')],
                  ['callTax', t('tabCallTax')],
                  ['cashFlows', t('tabCashFlows')],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`px-4 py-3 text-xs font-bold whitespace-nowrap transition-colors border-b-2 ${
                    activeTab === tabKey
                      ? 'border-blue-600 text-blue-700 dark:text-blue-400 bg-white dark:bg-slate-900'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* TAB 1: RATE-SHOCK SENSITIVITY MATRIX */}
            {activeTab === 'sensitivity' && (
              <div className="p-4 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                      <th className="text-left py-2 font-bold">{t('sensColShock')}</th>
                      <th className="text-right py-2 font-bold">{t('sensColYtm')}</th>
                      <th className="text-right py-2 font-bold">{t('sensColPrice')}</th>
                      <th className="text-right py-2 font-bold">{t('sensColDiff')}</th>
                      <th className="text-right py-2 font-bold">{t('sensColPct')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.sensitivityMatrix.map((row) => (
                      <tr
                        key={row.shockBps}
                        className={
                          row.isCurrent
                            ? 'bg-blue-50/70 dark:bg-blue-950/30 font-bold text-slate-900 dark:text-white'
                            : 'text-slate-700 dark:text-slate-300'
                        }
                      >
                        <td className="py-2 font-semibold tabular-nums">
                          {row.shockBps > 0 ? `+${row.shockBps}` : row.shockBps} bps
                        </td>
                        <td className="py-2 text-right tabular-nums">{row.shockedYtmPct.toFixed(2)}%</td>
                        <td className="py-2 text-right tabular-nums font-bold">{fmtMoney(row.repricedCleanPrice)}</td>
                        <td
                          className={`py-2 text-right tabular-nums font-semibold ${
                            row.priceChangeAmount > 0.01
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : row.priceChangeAmount < -0.01
                                ? 'text-rose-600 dark:text-rose-400'
                                : ''
                          }`}
                        >
                          {row.priceChangeAmount >= 0 ? '+' : ''}
                          {fmtMoney(row.priceChangeAmount)}
                        </td>
                        <td
                          className={`py-2 text-right tabular-nums font-semibold ${
                            row.priceChangePct > 0.01
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : row.priceChangePct < -0.01
                                ? 'text-rose-600 dark:text-rose-400'
                                : ''
                          }`}
                        >
                          {row.priceChangePct >= 0 ? '+' : ''}
                          {row.priceChangePct.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 2: CLEAN/DIRTY, CALLABLE YTC & TAX/MUNI TEY */}
            {activeTab === 'callTax' && (
              <div className="p-4 space-y-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="font-bold text-slate-800 dark:text-slate-200">{t('cardSettlementTitle')}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">{t('cardCleanPrice')}:</span>{' '}
                      <strong className="tabular-nums text-slate-900 dark:text-white">{fmtMoney(result.cleanPrice)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">{t('cardAccruedInt')}:</span>{' '}
                      <strong className="tabular-nums text-slate-900 dark:text-white">{fmtMoney(result.accruedInterest)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">{t('cardDirtyPrice')}:</span>{' '}
                      <strong className="tabular-nums text-blue-700 dark:text-blue-400">{fmtMoney(result.dirtyPrice)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">{t('cardAnnualCoupon')}:</span>{' '}
                      <strong className="tabular-nums text-slate-900 dark:text-white">{fmtMoney(result.annualCouponPayment)}</strong>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 space-y-2">
                  <div className="font-bold text-indigo-900 dark:text-indigo-200">{t('cardReturnTitle')}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">{t('cardTotalCoupons')}:</span>{' '}
                      <strong className="tabular-nums text-slate-900 dark:text-white">{fmtMoney(result.totalCouponsReceived)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">{t('cardCapGainLoss')}:</span>{' '}
                      <strong className="tabular-nums text-slate-900 dark:text-white">
                        {result.capitalGainOrLossAtMaturity >= 0 ? '+' : ''}
                        {fmtMoney(result.capitalGainOrLossAtMaturity)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">{t('cardTotalDollarReturn')}:</span>{' '}
                      <strong className="tabular-nums text-emerald-700 dark:text-emerald-400">{fmtMoney(result.totalDollarReturn)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">{t('cardYtcValue')}:</span>{' '}
                      <strong className="tabular-nums text-indigo-700 dark:text-indigo-300">
                        {result.yieldToCallPct !== null
                          ? `${result.yieldToCallPct.toFixed(3)}% / ${result.yieldToWorstPct.toFixed(3)}%`
                          : t('cardNotCallable')}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-2">
                  <div className="font-bold text-emerald-900 dark:text-emerald-200">{t('cardTaxTitle')}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">{t('cardAfterTaxYtm')}:</span>{' '}
                      <strong className="tabular-nums text-emerald-800 dark:text-emerald-300">
                        {result.afterTaxYtmPct.toFixed(3)}%
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400">{t('cardMuniTey')}:</span>{' '}
                      <strong className="tabular-nums text-emerald-800 dark:text-emerald-300">
                        {result.taxEquivalentYieldPct.toFixed(3)}%
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: DISCOUNTED CASH-FLOW SCHEDULE */}
            {activeTab === 'cashFlows' && (
              <div className="p-4 overflow-x-auto max-h-72">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-white dark:bg-slate-900">
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                      <th className="text-left py-2 font-bold">{t('cfColPeriod')}</th>
                      <th className="text-right py-2 font-bold">{t('cfColYear')}</th>
                      <th className="text-right py-2 font-bold">{t('cfColCoupon')}</th>
                      <th className="text-right py-2 font-bold">{t('cfColPrincipal')}</th>
                      <th className="text-right py-2 font-bold">{t('cfColDf')}</th>
                      <th className="text-right py-2 font-bold">{t('cfColPv')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.cashFlowSchedule.map((row) => (
                      <tr key={row.period} className="text-slate-700 dark:text-slate-300">
                        <td className="py-1.5 font-semibold tabular-nums">#{row.period}</td>
                        <td className="py-1.5 text-right tabular-nums">{row.year.toFixed(2)}</td>
                        <td className="py-1.5 text-right tabular-nums">{fmtMoney(row.couponPayment)}</td>
                        <td className="py-1.5 text-right tabular-nums">
                          {row.principalPayment > 0 ? fmtMoney(row.principalPayment, 0) : '—'}
                        </td>
                        <td className="py-1.5 text-right tabular-nums text-slate-500 dark:text-slate-400">
                          {row.discountFactor.toFixed(4)}
                        </td>
                        <td className="py-1.5 text-right tabular-nums font-bold text-blue-700 dark:text-blue-400">
                          {fmtMoney(row.presentValue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Utility Action Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSummary ? t('actionCopied') : t('actionCopy')}
            </button>
            <button
              type="button"
              onClick={handleShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {copiedShare ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
              {copiedShare ? t('actionShared') : t('actionShare')}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {t('actionCsv')}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              {t('actionPrint')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t('actionReset')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
