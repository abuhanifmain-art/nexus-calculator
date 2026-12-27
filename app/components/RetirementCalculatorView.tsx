'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_PRESETS,
  calculateRetirement,
  exportRetirementScheduleCsv,
  localeToRegion,
  type RegionCode,
  type RetirementInput,
  type RetirementMode,
} from '@/lib/utils/retirementEngine';
import {
  TrendingUp,
  Target,
  Clock,
  ShieldAlert,
  Download,
  Share2,
  Check,
  RotateCcw,
  ChevronDown,
  ChevronUp,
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

export function RetirementCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('RetirementCalculator');
  const defaultRegion = localeToRegion(locale);

  const [input, setInput] = useState<RetirementInput>(() => ({
    ...REGIONAL_PRESETS[defaultRegion].input,
  }));
  const [mode, setMode] = useState<RetirementMode>('lifecycle');
  const [showAllRows, setShowAllRows] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('age') && !params.has('sav') && !params.has('reg')) return;
    const regParam = params.get('reg') as RegionCode | null;
    const base =
      regParam && regParam in REGIONAL_PRESETS
        ? REGIONAL_PRESETS[regParam].input
        : REGIONAL_PRESETS[defaultRegion].input;

    const next: RetirementInput = {
      ...base,
      currentAge: params.has('age') ? parseNonNeg(params.get('age')!, base.currentAge) : base.currentAge,
      retirementAge: params.has('ret') ? parseNonNeg(params.get('ret')!, base.retirementAge) : base.retirementAge,
      lifeExpectancy: params.has('life') ? parseNonNeg(params.get('life')!, base.lifeExpectancy) : base.lifeExpectancy,
      currentSavings: params.has('sav') ? parseNonNeg(params.get('sav')!, base.currentSavings) : base.currentSavings,
      monthlyContribution: params.has('mc') ? parseNonNeg(params.get('mc')!, base.monthlyContribution) : base.monthlyContribution,
      preRetirementReturnPct: params.has('rpre') ? parseNonNeg(params.get('rpre')!, base.preRetirementReturnPct) : base.preRetirementReturnPct,
      inflationRatePct: params.has('inf') ? parseNonNeg(params.get('inf')!, base.inflationRatePct) : base.inflationRatePct,
      desiredMonthlyIncomeToday: params.has('des') ? parseNonNeg(params.get('des')!, base.desiredMonthlyIncomeToday) : base.desiredMonthlyIncomeToday,
      publicPensionMonthlyToday: params.has('pen') ? parseNonNeg(params.get('pen')!, base.publicPensionMonthlyToday) : base.publicPensionMonthlyToday,
    };
    const m = params.get('m') as RetirementMode | null;
    if (m === 'lifecycle' || m === 'gap_solver' || m === 'timing' || m === 'stress') {
      setMode(m);
    }
    setInput(next);
  }, [defaultRegion]);

  const intlLocale = INTL_LOCALE_MAP[locale] || 'en-US';
  const currencySymbol = input.currency === 'EUR' ? '€' : '$';

  const fmtMoney = useCallback(
    (val: number, decimals = 0) =>
      new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: input.currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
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

  const result = useMemo(() => calculateRetirement(input), [input]);

  const applyPreset = (region: RegionCode) => {
    setInput({ ...REGIONAL_PRESETS[region].input });
  };

  const updateField = <K extends keyof RetirementInput>(
    key: K,
    val: RetirementInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      age: String(input.currentAge),
      ret: String(input.retirementAge),
      life: String(input.lifeExpectancy),
      sav: String(input.currentSavings),
      mc: String(input.monthlyContribution),
      rpre: String(input.preRetirementReturnPct),
      inf: String(input.inflationRatePct),
      des: String(input.desiredMonthlyIncomeToday),
      pen: String(input.publicPensionMonthlyToday),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCsvExport = () => {
    const csv = exportRetirementScheduleCsv(result.lifecycle.rows, {
      age: t('colAge'),
      phase: t('colPhase'),
      contribution: t('colContrib'),
      withdrawal: t('colWithdrawal'),
      nominalBalance: t('colNominalBal'),
      realBalance: t('colRealBal'),
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `retirement-lifecycle-${input.region.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure Inline SVG: Lifecycle Nominal vs Real Portfolio Curve (Accumulation + Drawdown)
  const lifecycleSvg = useMemo(() => {
    const rows = result.lifecycle.rows;
    const W = 620;
    const H = 235;
    const padL = 64;
    const padR = 16;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const minAge = rows[0]?.age ?? input.currentAge;
    const maxAge = rows[rows.length - 1]?.age ?? input.lifeExpectancy;
    const ageSpan = Math.max(1, maxAge - minAge);
    const maxY = Math.max(
      ...rows.map((r) => Math.max(r.endingNominalBalance, r.endingRealBalance)),
      1000
    );

    const xOf = (age: number) => padL + ((age - minAge) / ageSpan) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

    const nomPath = rows
      .map((r, i) => `${i === 0 ? 'M' : 'L'}${xOf(r.age).toFixed(1)},${yOf(r.endingNominalBalance).toFixed(1)}`)
      .join(' ');
    const realPath = rows
      .map((r, i) => `${i === 0 ? 'M' : 'L'}${xOf(r.age).toFixed(1)},${yOf(r.endingRealBalance).toFixed(1)}`)
      .join(' ');
    const realArea = `${realPath} L${xOf(maxAge).toFixed(1)},${(padT + plotH).toFixed(1)} L${xOf(minAge).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

    const retAgeClamped = Math.min(maxAge, Math.max(minAge, input.retirementAge));
    const retX = xOf(retAgeClamped);

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: yOf(maxY * f),
      label: fmtCompact(maxY * f),
    }));
    const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const a = Math.round(minAge + ageSpan * f);
      return { x: xOf(a), label: String(a) };
    });

    return {
      W,
      H,
      padL,
      padT,
      plotW,
      plotH,
      nomPath,
      realPath,
      realArea,
      retX,
      yTicks,
      xTicks,
    };
  }, [result.lifecycle.rows, input.currentAge, input.retirementAge, input.lifeExpectancy, fmtCompact]);

  // Monthly Income Sources Stacked Bar
  const desiredBase = Math.max(input.desiredMonthlyIncomeToday, result.lifecycle.totalSustainableMonthlyReal, 1);
  const pensionBarPct = Math.min(100, (input.publicPensionMonthlyToday / desiredBase) * 100);
  const portfolioBarPct = Math.min(100 - pensionBarPct, (result.lifecycle.swrNetMonthlyPortfolioReal / desiredBase) * 100);
  const shortfallBarPct = Math.max(
    0,
    ((input.desiredMonthlyIncomeToday - result.lifecycle.totalSustainableMonthlyReal) / desiredBase) * 100
  );

  const displayedRows = showAllRows
    ? result.lifecycle.rows
    : result.lifecycle.rows.filter((_, idx) => idx === 0 || idx % 5 === 0 || idx === result.lifecycle.rows.length - 1);

  const tabs: {
    id: RetirementMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'lifecycle', label: t('modeLifecycle'), icon: TrendingUp },
    { id: 'gap_solver', label: t('modeGapSolver'), icon: Target },
    { id: 'timing', label: t('modeTiming'), icon: Clock },
    { id: 'stress', label: t('modeStress'), icon: ShieldAlert },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="p-5 md:p-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">
                {t('title') || calcDef?.title}
              </h2>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                {t('badge2026')}
              </span>
            </div>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {t('description')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            {copiedLink ? t('copiedLink') : t('shareLink')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(input.region)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-slate-400 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('resetBtn')}
          </button>
          <button
            type="button"
            onClick={handleCsvExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {t('exportCsv')}
          </button>
        </div>
      </div>

      {/* Regional Presets Bar */}
      <div className="px-5 md:px-7 py-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
          {t('presetLabel')}:
        </span>
        {(['US', 'DE', 'FR', 'ES'] as RegionCode[]).map((reg) => {
          const active = input.region === reg;
          const k =
            reg === 'US'
              ? 'presetUS'
              : reg === 'DE'
              ? 'presetDE'
              : reg === 'FR'
              ? 'presetFR'
              : 'presetES';
          return (
            <button
              key={reg}
              type="button"
              onClick={() => applyPreset(reg)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {t(k)}
            </button>
          );
        })}
      </div>

      {/* Mode Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex overflow-x-auto px-5 md:px-7 gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs md:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 dark:border-emerald-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid */}
      <div className="p-5 md:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT: Inputs */}
        <div className="lg:col-span-5 space-y-4">
          {/* Ages & Timeline */}
          <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {t('sectionTimeline')}
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('currentAge')}
                </label>
                <input
                  type="number"
                  min={18}
                  max={80}
                  value={input.currentAge}
                  onChange={(e) => updateField('currentAge', parseNonNeg(e.target.value, 30))}
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('retirementAge')}
                </label>
                <input
                  type="number"
                  min={input.currentAge + 1}
                  max={88}
                  value={input.retirementAge}
                  onChange={(e) => updateField('retirementAge', parseNonNeg(e.target.value, 65))}
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('lifeExpectancy')}
                </label>
                <input
                  type="number"
                  min={input.retirementAge + 2}
                  max={105}
                  value={input.lifeExpectancy}
                  onChange={(e) => updateField('lifeExpectancy', parseNonNeg(e.target.value, 92))}
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Savings & Contributions */}
          <div className="bg-emerald-50/70 dark:bg-emerald-900/15 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/50 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              {t('sectionSavings')}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('currentSavings')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={input.currentSavings}
                    onChange={(e) => updateField('currentSavings', parseNonNeg(e.target.value, 0))}
                    className="w-full pl-7 pr-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('monthlyContribution')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={input.monthlyContribution}
                    onChange={(e) => updateField('monthlyContribution', parseNonNeg(e.target.value, 0))}
                    className="w-full pl-7 pr-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('preReturn')} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  step={0.25}
                  value={input.preRetirementReturnPct}
                  onChange={(e) => updateField('preRetirementReturnPct', parseNonNeg(e.target.value, 6))}
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('postReturn')} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={18}
                  step={0.25}
                  value={input.postRetirementReturnPct}
                  onChange={(e) => updateField('postRetirementReturnPct', parseNonNeg(e.target.value, 4.5))}
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('inflationRate')} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={12}
                  step={0.1}
                  value={input.inflationRatePct}
                  onChange={(e) => updateField('inflationRatePct', parseNonNeg(e.target.value, 2.2))}
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Income Goal, Pension & Taxes */}
          <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {t('sectionIncomePension')}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('desiredMonthlyIncome')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={input.desiredMonthlyIncomeToday}
                    onChange={(e) =>
                      updateField('desiredMonthlyIncomeToday', parseNonNeg(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('publicPensionMonthly')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={input.publicPensionMonthlyToday}
                    onChange={(e) =>
                      updateField('publicPensionMonthlyToday', parseNonNeg(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('contribGrowth')} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={0.5}
                  value={input.annualContributionGrowthPct}
                  onChange={(e) =>
                    updateField('annualContributionGrowthPct', parseNonNeg(e.target.value, 0))
                  }
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('withdrawalTax')} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step={1}
                  value={input.withdrawalTaxRatePct}
                  onChange={(e) =>
                    updateField('withdrawalTaxRatePct', parseNonNeg(e.target.value, 0))
                  }
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('swrRate')} (%)
                </label>
                <input
                  type="number"
                  min={2}
                  max={8}
                  step={0.25}
                  value={input.safeWithdrawalRatePct}
                  onChange={(e) =>
                    updateField('safeWithdrawalRatePct', parseNonNeg(e.target.value, 4))
                  }
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Interactive Output Panels */}
        <div className="lg:col-span-7 space-y-5">
          {/* Core KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-emerald-50 dark:bg-emerald-900/25 p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-800/50">
              <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                {t('kpiRealNestEgg')}
              </div>
              <div className="text-lg md:text-xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-1">
                {fmtCompact(result.lifecycle.realNestEggAtRetirement)}
              </div>
              <div className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80">
                {t('kpiNominalLabel')}: {fmtCompact(result.lifecycle.nominalNestEggAtRetirement)}
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/25 p-3.5 rounded-2xl border border-blue-200 dark:border-blue-800/50">
              <div className="text-[11px] font-bold uppercase text-blue-700 dark:text-blue-400">
                {t('kpiSustainableMonthly')}
              </div>
              <div className="text-lg md:text-xl font-extrabold text-blue-900 dark:text-blue-200 mt-1">
                {fmtMoney(result.lifecycle.totalSustainableMonthlyReal)}
              </div>
              <div className="text-[11px] text-blue-700/80 dark:text-blue-400/80">
                {t('kpiTargetMonthly')}: {fmtMoney(input.desiredMonthlyIncomeToday)}
              </div>
            </div>

            <div className="bg-indigo-50 dark:bg-indigo-900/25 p-3.5 rounded-2xl border border-indigo-200 dark:border-indigo-800/50">
              <div className="text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-400">
                {t('kpiLongevity')}
              </div>
              <div
                className={`text-lg md:text-xl font-extrabold mt-1 ${
                  result.lifecycle.survivesPlan
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {result.lifecycle.survivesPlan
                  ? `${t('agePrefix')} ${input.lifeExpectancy}+`
                  : `${t('agePrefix')} ${result.lifecycle.depletionAge}`}
              </div>
              <div className="text-[11px] text-indigo-700/80 dark:text-indigo-400/80">
                {result.lifecycle.survivesPlan
                  ? `${t('kpiLegacyLabel')}: ${fmtCompact(result.lifecycle.finalLegacyReal)}`
                  : t('kpiDepletesEarly')}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700">
              <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                {t('kpiPensionGap')}
              </div>
              <div className="text-lg md:text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtMoney(result.lifecycle.monthlyPensionGapToday)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('kpiFundedRatio')}: {result.goalSolver.fundedRatioFinitePct.toFixed(0)}%
              </div>
            </div>
          </div>

          {/* MODE 1: LIFECYCLE CHARTS */}
          {mode === 'lifecycle' && (
            <>
              <div className="bg-white dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {t('chartLifecycleTitle')}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px]">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-3 h-0.5 bg-emerald-500 inline-block" />
                      {t('legendRealBalance')}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-3 h-0.5 bg-blue-500 inline-block" />
                      {t('legendNominalBalance')}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${lifecycleSvg.W} ${lifecycleSvg.H}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('chartLifecycleTitle')}
                >
                  <defs>
                    <linearGradient id="retRealFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {lifecycleSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line
                        x1={lifecycleSvg.padL}
                        x2={lifecycleSvg.padL + lifecycleSvg.plotW}
                        y1={tk.y}
                        y2={tk.y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={lifecycleSvg.padL - 8}
                        y={tk.y + 4}
                        textAnchor="end"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {tk.label}
                      </text>
                    </g>
                  ))}
                  {lifecycleSvg.xTicks.map((tk, i) => (
                    <text
                      key={i}
                      x={tk.x}
                      y={lifecycleSvg.H - 8}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {tk.label}
                    </text>
                  ))}
                  <line
                    x1={lifecycleSvg.retX}
                    x2={lifecycleSvg.retX}
                    y1={lifecycleSvg.padT}
                    y2={lifecycleSvg.padT + lifecycleSvg.plotH}
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  <path d={lifecycleSvg.realArea} fill="url(#retRealFill)" />
                  <path
                    d={lifecycleSvg.nomPath}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  <path
                    d={lifecycleSvg.realPath}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.8"
                  />
                </svg>
              </div>

              {/* Monthly Income Sources Stacked Bar */}
              <div className="bg-white dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {t('incomeBarTitle')}
                  </span>
                  <span className="font-bold text-slate-600 dark:text-slate-300">
                    {fmtMoney(result.lifecycle.totalSustainableMonthlyReal)} / {fmtMoney(input.desiredMonthlyIncomeToday)}
                  </span>
                </div>
                <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
                  <div className="bg-blue-500 h-full" style={{ width: `${pensionBarPct.toFixed(1)}%` }} />
                  <div className="bg-emerald-500 h-full" style={{ width: `${portfolioBarPct.toFixed(1)}%` }} />
                  {shortfallBarPct > 0.2 && (
                    <div className="bg-rose-500 h-full" style={{ width: `${shortfallBarPct.toFixed(1)}%` }} />
                  )}
                </div>
                <div className="flex flex-wrap gap-4 text-xs">
                  <span className="text-slate-600 dark:text-slate-300">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500 mr-1.5" />
                    {t('barPension')}: <strong>{fmtMoney(input.publicPensionMonthlyToday)}</strong>
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5" />
                    {t('barPortfolioSwr')}: <strong>{fmtMoney(result.lifecycle.swrNetMonthlyPortfolioReal)}</strong>
                  </span>
                  {result.lifecycle.monthlySurplusOrShortfallReal < 0 && (
                    <span className="text-rose-600 dark:text-rose-400 font-semibold">
                      {t('barShortfall')}: {fmtMoney(Math.abs(result.lifecycle.monthlySurplusOrShortfallReal))}
                    </span>
                  )}
                </div>
              </div>
            </>
          )}

          {/* MODE 2: REVERSE MONTHLY SAVINGS / RENTENLÜCKE SOLVER */}
          {mode === 'gap_solver' && (
            <div className="bg-white dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('solverHeadline')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 space-y-2">
                  <div className="font-bold text-sm text-emerald-800 dark:text-emerald-300">
                    {t('solverFiniteCard')} ({input.lifeExpectancy})
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{t('solverReqRealNestEgg')}</span>
                    <span className="font-bold dark:text-white">{fmtMoney(result.goalSolver.requiredRealNestEggFinite)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{t('solverReqMonthly')}</span>
                    <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
                      {fmtMoney(result.goalSolver.requiredMonthlySavingsFinite)}/mo
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-emerald-200 dark:border-emerald-800 pt-2">
                    <span className="text-slate-600 dark:text-slate-300">{t('solverDeltaLabel')}</span>
                    <span
                      className={`font-extrabold ${
                        result.goalSolver.monthlyDeltaVsCurrentFinite <= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {result.goalSolver.monthlyDeltaVsCurrentFinite <= 0
                        ? t('solverOnTrack')
                        : `+${fmtMoney(result.goalSolver.monthlyDeltaVsCurrentFinite)}/mo`}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 space-y-2">
                  <div className="font-bold text-sm text-blue-800 dark:text-blue-300">
                    {t('solverSwrCard')} ({input.safeWithdrawalRatePct}%)
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{t('solverReqRealNestEgg')}</span>
                    <span className="font-bold dark:text-white">{fmtMoney(result.goalSolver.requiredRealNestEggSwr)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{t('solverReqMonthly')}</span>
                    <span className="font-extrabold text-blue-700 dark:text-blue-300">
                      {fmtMoney(result.goalSolver.requiredMonthlySavingsSwr)}/mo
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-blue-200 dark:border-blue-800 pt-2">
                    <span className="text-slate-600 dark:text-slate-300">{t('solverDeltaLabel')}</span>
                    <span
                      className={`font-extrabold ${
                        result.goalSolver.monthlyDeltaVsCurrentSwr <= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {result.goalSolver.monthlyDeltaVsCurrentSwr <= 0
                        ? t('solverOnTrack')
                        : `+${fmtMoney(result.goalSolver.monthlyDeltaVsCurrentSwr)}/mo`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODE 3: RETIRE EARLY VS DELAY SENSITIVITY */}
          {mode === 'timing' && (
            <div className="bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('timingHeadline')}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-3 py-2 font-bold">{t('colScenario')}</th>
                      <th className="px-3 py-2 font-bold">{t('kpiRealNestEgg')}</th>
                      <th className="px-3 py-2 font-bold">{t('kpiSustainableMonthly')}</th>
                      <th className="px-3 py-2 font-bold text-right">{t('kpiLongevity')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.timing.map((row) => (
                      <tr
                        key={row.labelKey}
                        className={row.labelKey === 'timingBase' ? 'bg-emerald-50/60 dark:bg-emerald-900/20' : ''}
                      >
                        <td className="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">
                          {t(row.labelKey)} ({t('agePrefix')} {row.retirementAge})
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-slate-700 dark:text-slate-300">
                          {fmtMoney(row.realNestEgg)}
                        </td>
                        <td className="px-3 py-2.5 font-bold text-blue-600 dark:text-blue-400">
                          {fmtMoney(row.sustainableMonthlyReal)}
                        </td>
                        <td
                          className={`px-3 py-2.5 text-right font-bold ${
                            row.survivesPlan
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {row.survivesPlan
                            ? `${t('agePrefix')} ${input.lifeExpectancy}+`
                            : `${t('agePrefix')} ${row.depletionAge}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 4: MARKET & SEQUENCE-OF-RETURNS STRESS TEST */}
          {mode === 'stress' && (
            <div className="bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('stressHeadline')}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-3 py-2 font-bold">{t('colScenario')}</th>
                      <th className="px-3 py-2 font-bold">{t('kpiRealNestEgg')}</th>
                      <th className="px-3 py-2 font-bold">{t('kpiLongevity')}</th>
                      <th className="px-3 py-2 font-bold text-right">{t('kpiLegacyLabel')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.stress.map((st) => {
                      const lblKey =
                        st.id === 'base'
                          ? 'stressBase'
                          : st.id === 'bear'
                          ? 'stressBear'
                          : st.id === 'high_inflation'
                          ? 'stressInflation'
                          : st.id === 'sorr_crash'
                          ? 'stressSorr'
                          : 'stressBull';
                      return (
                        <tr key={st.id}>
                          <td className="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">
                            {t(lblKey)}
                          </td>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                            {fmtMoney(st.realNestEggAtRetirement)}
                          </td>
                          <td
                            className={`px-3 py-2.5 font-bold ${
                              st.survivesPlan
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {st.survivesPlan
                              ? `${t('agePrefix')} ${input.lifeExpectancy}+`
                              : `${t('agePrefix')} ${st.depletionAge}`}
                          </td>
                          <td className="px-3 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                            {fmtMoney(st.finalLegacyReal)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Age-by-Age Lifecycle Schedule */}
          <div className="bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {t('scheduleTitle')}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                  <tr>
                    <th className="px-3 py-2 font-bold">{t('colAge')}</th>
                    <th className="px-3 py-2 font-bold">{t('colPhase')}</th>
                    <th className="px-3 py-2 font-bold">{t('colContrib')}</th>
                    <th className="px-3 py-2 font-bold">{t('colWithdrawal')}</th>
                    <th className="px-3 py-2 font-bold">{t('colNominalBal')}</th>
                    <th className="px-3 py-2 font-bold text-right">{t('colRealBal')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {displayedRows.map((row) => (
                    <tr key={row.age} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2 font-bold text-slate-800 dark:text-slate-200">
                        {row.age}
                      </td>
                      <td className="px-3 py-2 text-slate-500 dark:text-slate-400">
                        {row.phase === 'accumulation' ? t('phaseAccum') : t('phaseDrawdown')}
                      </td>
                      <td className="px-3 py-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                        {row.annualContribution > 0 ? fmtMoney(row.annualContribution) : '—'}
                      </td>
                      <td className="px-3 py-2 text-rose-600 dark:text-rose-400">
                        {row.annualGrossWithdrawal > 0 ? fmtMoney(row.annualGrossWithdrawal) : '—'}
                      </td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                        {fmtMoney(row.endingNominalBalance)}
                      </td>
                      <td className="px-3 py-2 text-right font-bold text-slate-900 dark:text-white">
                        {fmtMoney(row.endingRealBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={() => setShowAllRows((prev) => !prev)}
              className="w-full py-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1"
            >
              {showAllRows ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  {t('showFewerRows')}
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  {t('showAllRows')} ({result.lifecycle.rows.length})
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
