'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_PV_PRESETS,
  calculatePresentValue,
  exportPresentValueCsv,
  localeToPvRegion,
  type PresentValueInput,
  type PvDiscountFreq,
  type PvMode,
  type PvRegionCode,
  type PvTiming,
} from '@/lib/utils/presentValueEngine';
import {
  Clock,
  BarChart3,
  Infinity as InfinityIcon,
  Table2,
  Download,
  Share2,
  Check,
  RotateCcw,
  Plus,
  Trash2,
  Sparkles,
} from 'lucide-react';

const INTL_LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
};

function parseNonNeg(raw: string, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function clonePreset(region: PvRegionCode): PresentValueInput {
  const base = REGIONAL_PV_PRESETS[region].input;
  return {
    ...base,
    dcfFlows: base.dcfFlows.map((f) => ({ ...f })),
  };
}

export function PresentValueCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('PresentValueCalculator');
  const defaultRegion = localeToPvRegion(locale);

  const [input, setInput] = useState<PresentValueInput>(() => clonePreset(defaultRegion));
  const [mode, setMode] = useState<PvMode>('standard');
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('reg') && !params.has('fv') && !params.has('r')) return;
    const regParam = params.get('reg') as PvRegionCode | null;
    const base =
      regParam && regParam in REGIONAL_PV_PRESETS
        ? clonePreset(regParam)
        : clonePreset(defaultRegion);

    const freqParam = params.get('df') as PvDiscountFreq | null;
    const validFreqs: PvDiscountFreq[] = [
      'annual',
      'semiannual',
      'quarterly',
      'monthly',
      'continuous',
    ];
    const timParam = params.get('tim') as PvTiming | null;

    setInput({
      ...base,
      futureValue: params.has('fv') ? parseNonNeg(params.get('fv')!, base.futureValue) : base.futureValue,
      periodicPayment: params.has('pmt') ? parseNonNeg(params.get('pmt')!, base.periodicPayment) : base.periodicPayment,
      discountRatePct: params.has('r') ? parseNonNeg(params.get('r')!, base.discountRatePct) : base.discountRatePct,
      periods: params.has('n') ? Math.max(1, Math.min(60, parseNonNeg(params.get('n')!, base.periods))) : base.periods,
      discountFreq: freqParam && validFreqs.includes(freqParam) ? freqParam : base.discountFreq,
      timing: timParam === 'beginning' || timParam === 'end' ? timParam : base.timing,
    });
    const m = params.get('m') as PvMode | null;
    if (m === 'standard' || m === 'dcf' || m === 'perpetuity' || m === 'schedule') {
      setMode(m);
    }
  }, [defaultRegion]);

  const intlLocale = INTL_LOCALE_MAP[locale] || 'en-US';
  const currencySymbol = input.currency === 'EUR' ? '€' : '$';

  const fmtMoney = useCallback(
    (val: number) =>
      new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: input.currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale, input.currency]
  );

  const fmtCompact = useCallback(
    (val: number) =>
      new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: input.currency,
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale, input.currency]
  );

  const fmtNum = useCallback(
    (val: number, decimals = 2) =>
      new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const result = useMemo(() => calculatePresentValue(input), [input]);

  const updateField = <K extends keyof PresentValueInput>(
    key: K,
    val: PresentValueInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const updateDcfFlow = (id: string, amount: number) => {
    setInput((prev) => ({
      ...prev,
      dcfFlows: prev.dcfFlows.map((f) => (f.id === id ? { ...f, amount } : f)),
    }));
  };

  const addDcfFlow = () => {
    if (input.dcfFlows.length >= 10) return;
    const nextYr = input.dcfFlows.length + 1;
    setInput((prev) => ({
      ...prev,
      dcfFlows: [...prev.dcfFlows, { id: `cf${Date.now()}`, year: nextYr, amount: 15000 }],
    }));
  };

  const removeDcfFlow = (id: string) => {
    if (input.dcfFlows.length <= 1) return;
    setInput((prev) => ({
      ...prev,
      dcfFlows: prev.dcfFlows
        .filter((f) => f.id !== id)
        .map((f, i) => ({ ...f, year: i + 1 })),
    }));
  };

  const handleReset = () => {
    setInput(clonePreset(defaultRegion));
    setMode('standard');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      fv: String(input.futureValue),
      pmt: String(input.periodicPayment),
      r: String(input.discountRatePct),
      n: String(input.periods),
      df: input.discountFreq,
      tim: input.timing,
      m: mode,
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.history.replaceState(null, '', `?${params.toString()}`);
    }
  };

  const handleExportCsv = () => {
    if (typeof window === 'undefined') return;
    const csv = exportPresentValueCsv(result, [
      t('colYear'),
      t('colNominalCf'),
      t('colFactor'),
      t('colPresentVal'),
      t('colCumNominal'),
      t('colCumPv'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `present-value-${input.region.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG 1: Present Value vs. Discount Erosion Composition Donut
  const donutR = 62;
  const donutC = 2 * Math.PI * donutR;
  const denom = Math.max(1, result.totalNominalFuture);
  const lumpRatio = result.pvOfLumpSum / denom;
  const annRatio = result.pvOfAnnuity / denom;
  const discRatio = result.totalImpliedDiscount / denom;

  const lumpLen = lumpRatio * donutC;
  const annLen = annRatio * donutC;
  const discLen = discRatio * donutC;

  // SVG 2: Cumulative Nominal vs. Discounted Present Value Trajectory
  const chartW = 560;
  const chartH = 215;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const maxY = Math.max(1, result.totalNominalFuture);
  const maxYear = Math.max(1, input.periods);
  const sx = (yr: number) => padL + ((yr - 1) / Math.max(1, maxYear - 1)) * plotW;
  const sy = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

  const cumNomPath = useMemo(
    () =>
      result.schedule
        .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sx(r.year).toFixed(1)},${sy(r.cumulativeNominal).toFixed(1)}`)
        .join(' '),
    [result.schedule, maxY, maxYear]
  );

  const cumPvAreaPath = useMemo(() => {
    if (result.schedule.length === 0) return '';
    const pts = result.schedule.map((r) => `${sx(r.year).toFixed(1)},${sy(r.cumulativePv).toFixed(1)}`);
    const lastX = sx(result.schedule[result.schedule.length - 1].year).toFixed(1);
    return `M ${padL},${padT + plotH} L ${pts.join(' L ')} L ${lastX},${padT + plotH} Z`;
  }, [result.schedule, maxY, maxYear]);

  const cumPvLinePath = useMemo(
    () =>
      result.schedule
        .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sx(r.year).toFixed(1)},${sy(r.cumulativePv).toFixed(1)}`)
        .join(' '),
    [result.schedule, maxY, maxYear]
  );

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTickYears = Array.from(
    new Set([1, Math.max(1, Math.round(maxYear * 0.33)), Math.max(1, Math.round(maxYear * 0.66)), maxYear])
  );

  const headingTitle = calcDef?.title || t('title');
  const headingDesc = calcDef?.description || t('description');

  const regionButtons: { code: PvRegionCode; label: string }[] = [
    { code: 'US', label: t('regionUS') },
    { code: 'DE', label: t('regionDE') },
    { code: 'FR', label: t('regionFR') },
    { code: 'ES', label: t('regionES') },
  ];

  const modeTabs: { id: PvMode; label: string; icon: React.ReactNode }[] = [
    { id: 'standard', label: t('tabStandard'), icon: <Clock className="w-4 h-4" /> },
    { id: 'dcf', label: t('tabDcf'), icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'perpetuity', label: t('tabPerpetuity'), icon: <InfinityIcon className="w-4 h-4" /> },
    { id: 'schedule', label: t('tabSchedule'), icon: <Table2 className="w-4 h-4" /> },
  ];

  return (
    <div
      className="w-full rounded-3xl bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-2xl overflow-hidden"
      aria-label={headingTitle}
    >
      {/* Top Bar */}
      <div className="px-5 py-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            {t('badge')}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
            {t('kpiEffRate')}: {fmtNum(result.effectiveAnnualDiscountPct)}%
          </span>
          <span className="sr-only">{headingDesc}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
            {copiedLink ? t('copiedBtn') : t('shareBtn')}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {t('csvBtn')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:border-slate-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('resetBtn')}
          </button>
        </div>
      </div>

      {/* Regional Presets */}
      <div className="px-5 py-3 sm:px-6 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/40 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
          {t('regionLabel')}
        </span>
        {regionButtons.map((btn) => {
          const active = input.region === btn.code;
          return (
            <button
              key={btn.code}
              type="button"
              onClick={() => setInput(clonePreset(btn.code))}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                active
                  ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/50 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800 dark:hover:text-slate-200 dark:hover:border-slate-700'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      {/* Main 12-Col Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN: Core Inputs */}
        <div className="lg:col-span-4 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 space-y-4 bg-slate-50/50 dark:bg-slate-900/30">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t('futureValueLabel')}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                {currencySymbol}
              </span>
              <input
                type="number"
                min={0}
                step={1000}
                value={input.futureValue}
                onChange={(e) => updateField('futureValue', parseNonNeg(e.target.value, 0))}
                className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t('periodicPaymentLabel')}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                {currencySymbol}
              </span>
              <input
                type="number"
                min={0}
                step={250}
                value={input.periodicPayment}
                onChange={(e) => updateField('periodicPayment', parseNonNeg(e.target.value, 0))}
                className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('discountRateLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={40}
                step={0.1}
                value={input.discountRatePct}
                onChange={(e) => updateField('discountRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-emerald-700 dark:text-emerald-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('periodsLabel')}
              </label>
              <input
                type="number"
                min={1}
                max={60}
                step={1}
                value={input.periods}
                onChange={(e) =>
                  updateField('periods', Math.max(1, Math.min(60, parseNonNeg(e.target.value, 1))))
                }
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('discountFreqLabel')}
              </label>
              <select
                value={input.discountFreq}
                onChange={(e) => updateField('discountFreq', e.target.value as PvDiscountFreq)}
                className="w-full px-2.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                <option value="annual">{t('freqAnnual')}</option>
                <option value="semiannual">{t('freqSemiannual')}</option>
                <option value="quarterly">{t('freqQuarterly')}</option>
                <option value="monthly">{t('freqMonthly')}</option>
                <option value="continuous">{t('freqContinuous')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('timingLabel')}
              </label>
              <select
                value={input.timing}
                onChange={(e) => updateField('timing', e.target.value as PvTiming)}
                className="w-full px-2.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                <option value="end">{t('timingEnd')}</option>
                <option value="beginning">{t('timingBeginning')}</option>
              </select>
            </div>
          </div>

          {/* Growing Perpetuity Quick Inputs */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('perpCashFlowLabel')}
              </label>
              <input
                type="number"
                min={0}
                step={250}
                value={input.perpetuityCashFlow}
                onChange={(e) => updateField('perpetuityCashFlow', parseNonNeg(e.target.value, 0))}
                className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-sky-700 dark:text-sky-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('perpGrowthLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.1}
                value={input.perpetuityGrowthPct}
                onChange={(e) => updateField('perpetuityGrowthPct', parseNonNeg(e.target.value, 0))}
                className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-amber-700 dark:text-amber-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: KPIs, Mode Tabs, SVGs & Models */}
        <div className="lg:col-span-8 p-5 sm:p-6 space-y-5 bg-white dark:bg-slate-950">
          {/* 4-Card KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiTotalPv')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtMoney(result.totalPresentValue)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {fmtNum(result.pvRetentionPct, 1)}% {t('kpiRetained')}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiPvLump')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                {fmtMoney(result.pvOfLumpSum)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiDiscountFactor')}: {fmtNum(result.discountFactorAtN, 4)}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiPvAnnuity')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {fmtMoney(result.pvOfAnnuity)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {input.periods} {t('yearsShort')}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiImpliedDiscount')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-300 mt-1">
                −{fmtMoney(result.totalImpliedDiscount)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiNominalFuture')}: {fmtCompact(result.totalNominalFuture)}
              </div>
            </div>
          </div>

          {/* 4-Mode Selector Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {modeTabs.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/80 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: STANDARD PV + SVGs + SENSITIVITY */}
          {mode === 'standard' && (
            <div className="space-y-5">
              {/* SVG 1: PV vs Discount Erosion Donut */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-5 flex justify-center">
                  <svg viewBox="0 0 180 180" className="w-40 h-40" role="img" aria-label={t('donutTitle')}>
                    <g transform="rotate(-90 90 90)">
                      <circle cx={90} cy={90} r={donutR} fill="none" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth={22} />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={22}
                        strokeDasharray={`${discLen} ${donutC}`}
                        strokeDashoffset={-(lumpLen + annLen)}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth={22}
                        strokeDasharray={`${annLen} ${donutC}`}
                        strokeDashoffset={-lumpLen}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth={22}
                        strokeDasharray={`${lumpLen} ${donutC}`}
                        strokeDashoffset={0}
                      />
                    </g>
                    <text x={90} y={86} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100" fontSize={16} fontWeight={800}>
                      {fmtCompact(result.totalPresentValue)}
                    </text>
                    <text x={90} y={104} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize={10}>
                      {fmtNum(result.pvRetentionPct, 1)}% PV
                    </text>
                  </svg>
                </div>

                <div className="sm:col-span-7 space-y-2.5 text-xs sm:text-sm">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    {t('donutTitle')}
                  </h4>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {t('slicePvLump')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {fmtMoney(result.pvOfLumpSum)} ({fmtNum(lumpRatio * 100, 1)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      {t('slicePvAnnuity')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {fmtMoney(result.pvOfAnnuity)} ({fmtNum(annRatio * 100, 1)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      {t('sliceDiscount')}
                    </span>
                    <span className="font-bold text-amber-600 dark:text-amber-300">
                      −{fmtMoney(result.totalImpliedDiscount)} ({fmtNum(discRatio * 100, 1)}%)
                    </span>
                  </div>
                </div>
              </div>

              {/* SVG 2: Cumulative Nominal vs. Discounted PV Curve */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {t('chartTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t-2 border-dashed border-amber-500" />
                      {t('legendCumNominal')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t-2 border-emerald-500" />
                      {t('legendCumPv')}
                    </span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto" role="img" aria-label={t('chartTitle')}>
                  {yTicks.map((frac) => {
                    const y = padT + plotH - frac * plotH;
                    return (
                      <g key={frac}>
                        <line x1={padL} y1={y} x2={chartW - padR} y2={y} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth={1} />
                        <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400" fontSize={10}>
                          {fmtCompact(maxY * frac)}
                        </text>
                      </g>
                    );
                  })}
                  <path d={cumPvAreaPath} fill="#10b981" fillOpacity={0.22} />
                  <path d={cumNomPath} fill="none" stroke="#d97706" strokeWidth={2} strokeDasharray="5 4" />
                  <path d={cumPvLinePath} fill="none" stroke="#059669" strokeWidth={2.5} />
                  {xTickYears.map((yr) => (
                    <text key={yr} x={sx(yr)} y={chartH - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize={10}>
                      {t('yearPrefix')} {yr}
                    </text>
                  ))}
                </svg>
              </div>

              {/* Rate Sensitivity Table */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {t('sensitivityTitle')}
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                        <th className="py-2 pr-2">{t('colRate')}</th>
                        <th className="py-2 px-2 text-right">{t('colFactor')}</th>
                        <th className="py-2 px-2 text-right">{t('colPvLump')}</th>
                        <th className="py-2 px-2 text-right">{t('colPvAnnuity')}</th>
                        <th className="py-2 pl-2 text-right">{t('colTotalPv')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                      {result.sensitivity.map((row) => (
                        <tr key={row.offsetPct} className={row.offsetPct === 0 ? 'bg-emerald-50 dark:bg-emerald-500/10' : ''}>
                          <td className="py-2 pr-2 font-semibold text-slate-900 dark:text-slate-100">
                            {fmtNum(row.ratePct, 2)}%
                          </td>
                          <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-300">
                            {fmtNum(row.discountFactorAtN, 4)}
                          </td>
                          <td className="py-2 px-2 text-right text-sky-600 dark:text-sky-300">
                            {fmtMoney(row.pvOfLumpSum)}
                          </td>
                          <td className="py-2 px-2 text-right text-indigo-600 dark:text-indigo-300">
                            {fmtMoney(row.pvOfAnnuity)}
                          </td>
                          <td className="py-2 pl-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                            {fmtMoney(row.totalPresentValue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: UNEVEN CASH FLOWS (DCF & NPV) */}
          {mode === 'dcf' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('dcfTitle')}</h4>
                <button
                  type="button"
                  onClick={addDcfFlow}
                  disabled={input.dcfFlows.length >= 10}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t('addFlowBtn')}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('dcfNpvLabel')}</div>
                  <div
                    className={`text-lg sm:text-xl font-extrabold mt-1 ${
                      result.dcfNpv >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {result.dcfNpv >= 0 ? '+' : ''}
                    {fmtMoney(result.dcfNpv)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('dcfGrossPvLabel')}</div>
                  <div className="text-lg sm:text-xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                    {fmtMoney(result.dcfGrossPv)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('dcfPiLabel')}</div>
                  <div className="text-lg sm:text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                    {fmtNum(result.dcfProfitabilityIndex, 2)}×
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('dcfPaybackLabel')}</div>
                  <div className="text-lg sm:text-xl font-extrabold text-amber-600 dark:text-amber-300 mt-1">
                    {result.dcfDiscountedPaybackYears !== null
                      ? `${fmtNum(result.dcfDiscountedPaybackYears, 2)} ${t('yearsShort')}`
                      : t('dcfNotRecovered')}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('dcfInitialLabel')}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={input.dcfInitialInvestment}
                      onChange={(e) =>
                        updateField('dcfInitialInvestment', parseNonNeg(e.target.value, 0))
                      }
                      className="w-full pl-7 pr-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('dcfFlowsHeading')}
                  </div>
                  {result.dcfRows.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <span className="font-bold text-slate-500 dark:text-slate-400 w-10">
                        {t('yearPrefix')} {row.year}
                      </span>
                      <input
                        type="number"
                        step={500}
                        value={row.amount}
                        onChange={(e) => updateDcfFlow(row.id, Number(e.target.value) || 0)}
                        className="flex-1 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-right font-semibold text-slate-900 dark:text-slate-100"
                      />
                      <span className="w-20 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                        {fmtMoney(row.presentValue)}
                      </span>
                      {input.dcfFlows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeDcfFlow(row.id)}
                          aria-label="Remove cash flow"
                          className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: GROWING PERPETUITY (GORDON GROWTH) */}
          {mode === 'perpetuity' && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">{t('perpTitle')}</h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">{t('perpDesc')}</p>
              </div>
              {!result.perpetuityValid ? (
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-semibold">
                  {t('perpInvalidWarning')}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-emerald-200 dark:border-emerald-500/30">
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      {t('perpGrowingLabel')} ({fmtNum(input.perpetuityGrowthPct, 1)}%)
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                      {fmtMoney(result.perpetuityValue || 0)}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-sky-200 dark:border-sky-500/30">
                    <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                      {t('perpZeroGrowthLabel')}
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                      {fmtMoney(result.zeroGrowthPerpetuityValue || 0)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PERIOD-BY-PERIOD SCHEDULE */}
          {mode === 'schedule' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('scheduleTitle')}</h4>
              <div className="max-h-96 overflow-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900">
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                      <th className="py-2 pr-2">{t('colYear')}</th>
                      <th className="py-2 px-2 text-right">{t('colNominalCf')}</th>
                      <th className="py-2 px-2 text-right">{t('colFactor')}</th>
                      <th className="py-2 px-2 text-right">{t('colPresentVal')}</th>
                      <th className="py-2 px-2 text-right">{t('colCumNominal')}</th>
                      <th className="py-2 pl-2 text-right">{t('colCumPv')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                    {result.schedule.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-100/70 dark:hover:bg-slate-800/40">
                        <td className="py-2 pr-2 font-semibold text-slate-700 dark:text-slate-300">{row.year}</td>
                        <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-300">
                          {fmtMoney(row.nominalCashFlow)}
                        </td>
                        <td className="py-2 px-2 text-right text-sky-600 dark:text-sky-300">
                          {fmtNum(row.discountFactor, 4)}
                        </td>
                        <td className="py-2 px-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                          {fmtMoney(row.presentValue)}
                        </td>
                        <td className="py-2 px-2 text-right text-amber-600 dark:text-amber-300">
                          {fmtMoney(row.cumulativeNominal)}
                        </td>
                        <td className="py-2 pl-2 text-right font-bold text-slate-900 dark:text-slate-100">
                          {fmtMoney(row.cumulativePv)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
