'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_COMPOUND_PRESETS,
  calculateCompoundInterest,
  exportCompoundInterestCsv,
  localeToCompoundRegion,
  type CompoundFrequency,
  type CompoundInterestInput,
  type CompoundMode,
  type CompoundRegionCode,
  type ContributionTiming,
} from '@/lib/utils/compoundInterestEngine';
import {
  TrendingUp,
  SlidersHorizontal,
  Target,
  Table2,
  Download,
  Share2,
  Check,
  RotateCcw,
  Clock,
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

function clonePreset(region: CompoundRegionCode): CompoundInterestInput {
  return { ...REGIONAL_COMPOUND_PRESETS[region].input };
}

export function CompoundInterestCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('CompoundInterestCalculator');
  const defaultRegion = localeToCompoundRegion(locale);

  const [input, setInput] = useState<CompoundInterestInput>(() => {
    const base = clonePreset(defaultRegion);
    if (calcDef?.defaultValues) {
      return {
        ...base,
        initialPrincipal: Number(calcDef.defaultValues.principal ?? base.initialPrincipal),
        monthlyContribution: Number(calcDef.defaultValues.monthlyContribution ?? base.monthlyContribution),
        annualRatePct: Number(calcDef.defaultValues.interestRate ?? base.annualRatePct),
        years: Number(calcDef.defaultValues.years ?? base.years),
      };
    }
    return base;
  });
  const [mode, setMode] = useState<CompoundMode>('growth');
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('reg') && !params.has('p') && !params.has('r') && !params.has('y')) return;
    const regParam = params.get('reg') as CompoundRegionCode | null;
    const base =
      regParam && regParam in REGIONAL_COMPOUND_PRESETS
        ? clonePreset(regParam)
        : clonePreset(defaultRegion);

    const freqParam = params.get('f') as CompoundFrequency | null;
    const validFreqs: CompoundFrequency[] = [
      'annual',
      'semiannual',
      'quarterly',
      'monthly',
      'daily',
      'continuous',
    ];
    const timParam = params.get('tim') as ContributionTiming | null;

    setInput({
      ...base,
      initialPrincipal: params.has('p') ? parseNonNeg(params.get('p')!, base.initialPrincipal) : base.initialPrincipal,
      monthlyContribution: params.has('c') ? parseNonNeg(params.get('c')!, base.monthlyContribution) : base.monthlyContribution,
      annualRatePct: params.has('r') ? parseNonNeg(params.get('r')!, base.annualRatePct) : base.annualRatePct,
      years: params.has('y') ? Math.max(1, Math.min(80, parseNonNeg(params.get('y')!, base.years))) : base.years,
      frequency: freqParam && validFreqs.includes(freqParam) ? freqParam : base.frequency,
      timing: timParam === 'start' || timParam === 'end' ? timParam : base.timing,
      inflationRatePct: params.has('inf') ? parseNonNeg(params.get('inf')!, base.inflationRatePct) : base.inflationRatePct,
      taxDragPct: params.has('tax') ? parseNonNeg(params.get('tax')!, base.taxDragPct) : base.taxDragPct,
      targetGoal: params.has('g') ? parseNonNeg(params.get('g')!, base.targetGoal) : base.targetGoal,
    });
    const m = params.get('m') as CompoundMode | null;
    if (m === 'growth' || m === 'compare' || m === 'goal' || m === 'schedule') {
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

  const result = useMemo(() => calculateCompoundInterest(input), [input]);

  const updateField = <K extends keyof CompoundInterestInput>(
    key: K,
    val: CompoundInterestInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const handleReset = () => {
    setInput(clonePreset(defaultRegion));
    setMode('growth');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      p: String(input.initialPrincipal),
      c: String(input.monthlyContribution),
      r: String(input.annualRatePct),
      y: String(input.years),
      f: input.frequency,
      tim: input.timing,
      inf: String(input.inflationRatePct),
      tax: String(input.taxDragPct),
      g: String(input.targetGoal),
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
    const csv = exportCompoundInterestCsv(result, [
      t('colYear'),
      t('colAnnualDeposit'),
      t('colCumDeposited'),
      t('colCumInterest'),
      t('colEndBalance'),
      t('colRealBalance'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compound-interest-${input.region.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const freqLabel = (id: 'simple' | CompoundFrequency) => {
    switch (id) {
      case 'simple':
        return t('freqSimple');
      case 'annual':
        return t('freqAnnual');
      case 'semiannual':
        return t('freqSemiannual');
      case 'quarterly':
        return t('freqQuarterly');
      case 'monthly':
        return t('freqMonthly');
      case 'daily':
        return t('freqDaily');
      case 'continuous':
        return t('freqContinuous');
    }
  };

  // SVG 1: Stacked Growth Trajectory Chart
  const chartW = 560;
  const chartH = 220;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const maxY = Math.max(
    1,
    ...result.schedule.map((row) => Math.max(row.endBalanceAfterTax, row.cumulativePrincipal))
  );
  const maxYear = Math.max(1, result.schedule[result.schedule.length - 1]?.year || 1);

  const sx = (yr: number) => padL + (yr / maxYear) * plotW;
  const sy = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

  const afterTaxAreaPath = useMemo(() => {
    if (result.schedule.length === 0) return '';
    const pts = result.schedule.map((r) => `${sx(r.year).toFixed(1)},${sy(r.endBalanceAfterTax).toFixed(1)}`);
    return `M ${padL},${padT + plotH} L ${pts.join(' L ')} L ${sx(maxYear).toFixed(1)},${padT + plotH} Z`;
  }, [result.schedule, maxY, maxYear]);

  const depositsAreaPath = useMemo(() => {
    if (result.schedule.length === 0) return '';
    const pts = result.schedule.map((r) => `${sx(r.year).toFixed(1)},${sy(r.cumulativePrincipal).toFixed(1)}`);
    return `M ${padL},${padT + plotH} L ${pts.join(' L ')} L ${sx(maxYear).toFixed(1)},${padT + plotH} Z`;
  }, [result.schedule, maxY, maxYear]);

  const afterTaxLinePath = useMemo(
    () =>
      result.schedule
        .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sx(r.year).toFixed(1)},${sy(r.endBalanceAfterTax).toFixed(1)}`)
        .join(' '),
    [result.schedule, maxY, maxYear]
  );

  const realLinePath = useMemo(
    () =>
      result.schedule
        .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sx(r.year).toFixed(1)},${sy(r.endBalanceReal).toFixed(1)}`)
        .join(' '),
    [result.schedule, maxY, maxYear]
  );

  // SVG 2: Final Wealth Composition Donut
  const donutR = 62;
  const donutC = 2 * Math.PI * donutR;
  const grossDenominator = Math.max(1, result.endBalanceGross);
  const initRatio = result.initialPrincipal / grossDenominator;
  const contribRatio = result.totalContributions / grossDenominator;
  const netIntRatio = result.totalInterestNet / grossDenominator;
  const taxRatio = result.totalTaxDrag / grossDenominator;

  const initLen = initRatio * donutC;
  const contribLen = contribRatio * donutC;
  const netIntLen = netIntRatio * donutC;
  const taxLen = taxRatio * donutC;

  const headingTitle = calcDef?.title || t('title');
  const headingDesc = calcDef?.description || t('description');

  const regionButtons: { code: CompoundRegionCode; label: string }[] = [
    { code: 'US', label: t('regionUS') },
    { code: 'DE', label: t('regionDE') },
    { code: 'FR', label: t('regionFR') },
    { code: 'ES', label: t('regionES') },
  ];

  const modeTabs: { id: CompoundMode; label: string; icon: React.ReactNode }[] = [
    { id: 'growth', label: t('tabGrowth'), icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'compare', label: t('tabCompare'), icon: <SlidersHorizontal className="w-4 h-4" /> },
    { id: 'goal', label: t('tabGoal'), icon: <Target className="w-4 h-4" /> },
    { id: 'schedule', label: t('tabSchedule'), icon: <Table2 className="w-4 h-4" /> },
  ];

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTickYears = Array.from(
    new Set([0, Math.round(maxYear * 0.25), Math.round(maxYear * 0.5), Math.round(maxYear * 0.75), maxYear])
  );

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

      {/* Regional Market Presets */}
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

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN: Inputs */}
        <div className="lg:col-span-4 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 space-y-4 bg-slate-50/50 dark:bg-slate-900/30">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t('principalLabel')}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                {currencySymbol}
              </span>
              <input
                type="number"
                min={0}
                step={500}
                value={input.initialPrincipal}
                onChange={(e) => updateField('initialPrincipal', parseNonNeg(e.target.value, 0))}
                className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t('monthlyContribLabel')}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                {currencySymbol}
              </span>
              <input
                type="number"
                min={0}
                step={50}
                value={input.monthlyContribution}
                onChange={(e) => updateField('monthlyContribution', parseNonNeg(e.target.value, 0))}
                className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('annualRateLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={40}
                step={0.1}
                value={input.annualRatePct}
                onChange={(e) => updateField('annualRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-emerald-700 dark:text-emerald-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('yearsLabel')}
              </label>
              <input
                type="number"
                min={1}
                max={80}
                step={1}
                value={input.years}
                onChange={(e) =>
                  updateField('years', Math.max(1, Math.min(80, parseNonNeg(e.target.value, 1))))
                }
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('frequencyLabel')}
              </label>
              <select
                value={input.frequency}
                onChange={(e) => updateField('frequency', e.target.value as CompoundFrequency)}
                className="w-full px-2.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                <option value="annual">{t('freqAnnual')}</option>
                <option value="semiannual">{t('freqSemiannual')}</option>
                <option value="quarterly">{t('freqQuarterly')}</option>
                <option value="monthly">{t('freqMonthly')}</option>
                <option value="daily">{t('freqDaily')}</option>
                <option value="continuous">{t('freqContinuous')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('timingLabel')}
              </label>
              <select
                value={input.timing}
                onChange={(e) => updateField('timing', e.target.value as ContributionTiming)}
                className="w-full px-2.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                <option value="end">{t('timingEnd')}</option>
                <option value="start">{t('timingStart')}</option>
              </select>
            </div>
          </div>

          {/* Real-World Adjustments */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('inflationLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.1}
                value={input.inflationRatePct}
                onChange={(e) => updateField('inflationRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-amber-700 dark:text-amber-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('taxDragLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={55}
                step={0.5}
                value={input.taxDragPct}
                onChange={(e) => updateField('taxDragPct', parseNonNeg(e.target.value, 0))}
                className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-rose-700 dark:text-rose-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('stepUpLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.5}
                value={input.annualContribStepUpPct}
                onChange={(e) =>
                  updateField('annualContribStepUpPct', parseNonNeg(e.target.value, 0))
                }
                className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-sky-700 dark:text-sky-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t('targetGoalLabel')}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                {currencySymbol}
              </span>
              <input
                type="number"
                min={0}
                step={10000}
                value={input.targetGoal}
                onChange={(e) => updateField('targetGoal', parseNonNeg(e.target.value, 0))}
                className="w-full pl-7 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: KPIs, Mode Tabs, SVGs & Analytical Views */}
        <div className="lg:col-span-8 p-5 sm:p-6 space-y-5 bg-white dark:bg-slate-950">
          {/* 4-Card KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiFutureValue')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtMoney(result.endBalanceAfterTax)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiDeposited')}: {fmtCompact(result.totalDeposited)}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiRealValue')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-300 mt-1">
                {fmtMoney(result.endBalanceReal)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {fmtNum(result.realApyPct)}% real
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiTotalInterest')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                +{fmtMoney(result.totalInterestNet)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiCompBonus')}: +{fmtCompact(result.compoundingBonus)}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiApy')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">
                {fmtNum(result.apyPct)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiDoubling')}: {fmtNum(result.exactDoublingYears, 1)} {t('yearsShort')}
              </div>
            </div>
          </div>

          {/* 4 Mode Tabs */}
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

          {/* TAB 1: GROWTH TRAJECTORY & DONUT */}
          {mode === 'growth' && (
            <div className="space-y-5">
              {/* SVG 1: Stacked Growth Area + Real Purchasing Power Dashed Curve */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {t('chartTrajectoryTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" />
                      {t('legendDeposits')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                      {t('legendInterest')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t-2 border-dashed border-amber-500" />
                      {t('legendReal')}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('chartTrajectoryTitle')}
                >
                  {yTicks.map((frac) => {
                    const y = padT + plotH - frac * plotH;
                    return (
                      <g key={frac}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={chartW - padR}
                          y2={y}
                          className="stroke-slate-200 dark:stroke-slate-800"
                          strokeWidth={1}
                        />
                        <text
                          x={padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-slate-500 dark:fill-slate-400"
                          fontSize={10}
                        >
                          {fmtCompact(maxY * frac)}
                        </text>
                      </g>
                    );
                  })}

                  <path d={afterTaxAreaPath} fill="#10b981" fillOpacity={0.22} />
                  <path d={depositsAreaPath} fill="#0ea5e9" fillOpacity={0.28} />
                  <path d={afterTaxLinePath} fill="none" stroke="#059669" strokeWidth={2.5} />
                  <path
                    d={realLinePath}
                    fill="none"
                    stroke="#d97706"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />

                  {xTickYears.map((yr) => (
                    <text
                      key={yr}
                      x={sx(yr)}
                      y={chartH - 8}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400"
                      fontSize={10}
                    >
                      {t('yearPrefix')} {yr}
                    </text>
                  ))}
                </svg>
              </div>

              {/* SVG 2: Final Wealth Breakdown Donut */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-5 flex justify-center">
                  <svg
                    viewBox="0 0 180 180"
                    className="w-40 h-40"
                    role="img"
                    aria-label={t('donutTitle')}
                  >
                    <g transform="rotate(-90 90 90)">
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeWidth={22}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#f43f5e"
                        strokeWidth={22}
                        strokeDasharray={`${taxLen} ${donutC}`}
                        strokeDashoffset={-(initLen + contribLen + netIntLen)}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth={22}
                        strokeDasharray={`${netIntLen} ${donutC}`}
                        strokeDashoffset={-(initLen + contribLen)}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#0ea5e9"
                        strokeWidth={22}
                        strokeDasharray={`${contribLen} ${donutC}`}
                        strokeDashoffset={-initLen}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth={22}
                        strokeDasharray={`${initLen} ${donutC}`}
                        strokeDashoffset={0}
                      />
                    </g>
                    <text
                      x={90}
                      y={86}
                      textAnchor="middle"
                      className="fill-slate-900 dark:fill-slate-100"
                      fontSize={16}
                      fontWeight={800}
                    >
                      {fmtCompact(result.endBalanceAfterTax)}
                    </text>
                    <text
                      x={90}
                      y={104}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400"
                      fontSize={10}
                    >
                      {input.years} {t('yearsShort')}
                    </text>
                  </svg>
                </div>

                <div className="sm:col-span-7 space-y-2.5 text-xs sm:text-sm">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    {t('donutTitle')}
                  </h4>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      {t('sliceInitial')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {fmtMoney(result.initialPrincipal)} ({fmtNum(initRatio * 100, 1)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                      {t('sliceContribs')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {fmtMoney(result.totalContributions)} ({fmtNum(contribRatio * 100, 1)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {t('sliceInterest')}
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      +{fmtMoney(result.totalInterestNet)} ({fmtNum(netIntRatio * 100, 1)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      {t('sliceTaxDrag')} ({t('kpiTaxDrag')})
                    </span>
                    <span className="font-bold text-rose-600 dark:text-rose-400">
                      −{fmtMoney(result.totalTaxDrag)} ({fmtNum(taxRatio * 100, 1)}%)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FREQUENCY & RATE SENSITIVITY COMPARE */}
          {mode === 'compare' && (
            <div className="space-y-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('compareFreqTitle')}</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                        <th className="py-2 pr-3">{t('colFrequency')}</th>
                        <th className="py-2 px-2 text-right">{t('colApy')}</th>
                        <th className="py-2 px-2 text-right">{t('colGrossBalance')}</th>
                        <th className="py-2 pl-2 text-right">{t('colVsAnnual')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                      {result.frequencyComparison.map((row) => {
                        const isActive = row.id === input.frequency;
                        return (
                          <tr
                            key={row.id}
                            className={
                              isActive
                                ? 'bg-emerald-50 dark:bg-emerald-500/10'
                                : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                            }
                          >
                            <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                              {freqLabel(row.id)}
                            </td>
                            <td className="py-2.5 px-2 text-right text-sky-600 dark:text-sky-300 font-medium">
                              {fmtNum(row.apyPct)}%
                            </td>
                            <td className="py-2.5 px-2 text-right font-bold text-slate-900 dark:text-slate-100">
                              {fmtMoney(row.endBalanceGross)}
                            </td>
                            <td
                              className={`py-2.5 pl-2 text-right font-semibold ${
                                row.deltaVsAnnual >= 0
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {row.deltaVsAnnual >= 0 ? '+' : ''}
                              {fmtMoney(row.deltaVsAnnual)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('sensitivityTitle')}</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                        <th className="py-2 pr-3">{t('colReturnRate')}</th>
                        <th className="py-2 px-2 text-right">{t('colAfterTaxVal')}</th>
                        <th className="py-2 pl-2 text-right">{t('colRealVal')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                      {result.rateSensitivity.map((s) => (
                        <tr
                          key={s.offsetPct}
                          className={s.offsetPct === 0 ? 'bg-slate-100/80 dark:bg-slate-800/50' : ''}
                        >
                          <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                            {fmtNum(s.ratePct, 1)}%{' '}
                            {s.offsetPct !== 0 && (
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                ({s.offsetPct > 0 ? `+${s.offsetPct}%` : `${s.offsetPct}%`})
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                            {fmtMoney(s.endBalanceAfterTax)}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-semibold text-amber-600 dark:text-amber-300">
                            {fmtMoney(s.endBalanceReal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: REVERSE GOAL SOLVER & RULE OF 72 */}
          {mode === 'goal' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('goalTitle')}</h4>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                    result.goalGap <= 0
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                      : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
                  }`}
                >
                  {result.goalGap <= 0 ? t('goalReachedBadge') : t('goalShortfallBadge')} (
                  {fmtMoney(result.targetGoal)})
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-emerald-200 dark:border-emerald-500/30 space-y-1.5">
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {t('goalReqMonthlyLabel')}
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {fmtMoney(result.requiredMonthlyForGoal)}
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('perMonth')}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-sky-200 dark:border-sky-500/30 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
                    <Clock className="w-3.5 h-3.5" />
                    {t('goalYearsPaceLabel')}
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-sky-600 dark:text-sky-400">
                    {result.yearsToGoalAtCurrentPace !== null
                      ? `${fmtNum(result.yearsToGoalAtCurrentPace, 1)} ${t('yearsShort')}`
                      : t('goalBeyond80')}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{t('goalRule72Label')}</span>
                  <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {fmtNum(result.ruleOf72Years, 2)} {t('yearsShort')}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{t('goalExactDoubleLabel')}</span>
                  <span className="text-base font-bold text-emerald-600 dark:text-emerald-300">
                    {fmtNum(result.exactDoublingYears, 2)} {t('yearsShort')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: YEAR-BY-YEAR SCHEDULE */}
          {mode === 'schedule' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('scheduleTitle')}</h4>
              <div className="max-h-96 overflow-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900">
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                      <th className="py-2 pr-2">{t('colYear')}</th>
                      <th className="py-2 px-2 text-right">{t('colAnnualDeposit')}</th>
                      <th className="py-2 px-2 text-right">{t('colCumDeposited')}</th>
                      <th className="py-2 px-2 text-right">{t('colCumInterest')}</th>
                      <th className="py-2 px-2 text-right">{t('colEndBalance')}</th>
                      <th className="py-2 pl-2 text-right">{t('colRealBalance')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                    {result.schedule.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-100/70 dark:hover:bg-slate-800/40">
                        <td className="py-2 pr-2 font-semibold text-slate-700 dark:text-slate-300">{row.year}</td>
                        <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-300">
                          {fmtMoney(row.annualContribution)}
                        </td>
                        <td className="py-2 px-2 text-right text-sky-600 dark:text-sky-300">
                          {fmtMoney(row.cumulativePrincipal)}
                        </td>
                        <td className="py-2 px-2 text-right text-emerald-600 dark:text-emerald-400">
                          +{fmtMoney(row.cumulativeInterestNet)}
                        </td>
                        <td className="py-2 px-2 text-right font-bold text-slate-900 dark:text-slate-100">
                          {fmtMoney(row.endBalanceAfterTax)}
                        </td>
                        <td className="py-2 pl-2 text-right text-amber-600 dark:text-amber-300">
                          {fmtMoney(row.endBalanceReal)}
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
