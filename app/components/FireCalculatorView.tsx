'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_FIRE_PRESETS,
  US_2026_LTCG_ZERO_LIMIT,
  FR_2026_PASS,
  FR_2026_PUMA_EARNED_THRESHOLD,
  FR_2026_PUMA_CAPITAL_ABATEMENT,
  DE_2026_MIDIJOB_ANNUAL_MIN,
  DE_2026_GKV_BBG_ANNUAL,
  calculateFire,
  exportFireScheduleCsv,
  localeToFireRegion,
  type FireInput,
  type FireMode,
  type RegionCode,
  type UsFilingStatus,
} from '@/lib/utils/fireEngine';
import {
  Flame,
  Layers,
  ShieldCheck,
  Activity,
  Download,
  Share2,
  Check,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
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

export function FireCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('FireCalculator');
  const defaultRegion = localeToFireRegion(locale);

  const [input, setInput] = useState<FireInput>(() => ({
    ...REGIONAL_FIRE_PRESETS[defaultRegion].input,
  }));
  const [mode, setMode] = useState<FireMode>('countdown');
  const [showAllRows, setShowAllRows] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('inc') && !params.has('exp') && !params.has('reg')) return;
    const regParam = params.get('reg') as RegionCode | null;
    const base =
      regParam && regParam in REGIONAL_FIRE_PRESETS
        ? REGIONAL_FIRE_PRESETS[regParam].input
        : REGIONAL_FIRE_PRESETS[defaultRegion].input;

    const filingParam = params.get('fs') as UsFilingStatus | null;
    const next: FireInput = {
      ...base,
      currentAge: params.has('age') ? parseNonNeg(params.get('age')!, base.currentAge) : base.currentAge,
      statutoryAge: params.has('stat') ? parseNonNeg(params.get('stat')!, base.statutoryAge) : base.statutoryAge,
      lifeExpectancy: params.has('life') ? parseNonNeg(params.get('life')!, base.lifeExpectancy) : base.lifeExpectancy,
      annualNetIncome: params.has('inc') ? parseNonNeg(params.get('inc')!, base.annualNetIncome) : base.annualNetIncome,
      annualExpenses: params.has('exp') ? parseNonNeg(params.get('exp')!, base.annualExpenses) : base.annualExpenses,
      currentPortfolio: params.has('port') ? parseNonNeg(params.get('port')!, base.currentPortfolio) : base.currentPortfolio,
      expectedNominalReturnPct: params.has('ret') ? parseNonNeg(params.get('ret')!, base.expectedNominalReturnPct) : base.expectedNominalReturnPct,
      inflationRatePct: params.has('inf') ? parseNonNeg(params.get('inf')!, base.inflationRatePct) : base.inflationRatePct,
      swrPct: params.has('swr') ? parseNonNeg(params.get('swr')!, base.swrPct) : base.swrPct,
      withdrawalTaxRatePct: params.has('tax') ? parseNonNeg(params.get('tax')!, base.withdrawalTaxRatePct) : base.withdrawalTaxRatePct,
      baristaAnnualIncome: params.has('bar') ? parseNonNeg(params.get('bar')!, base.baristaAnnualIncome) : base.baristaAnnualIncome,
      expectedPublicPensionAnnual: params.has('pen') ? parseNonNeg(params.get('pen')!, base.expectedPublicPensionAnnual) : base.expectedPublicPensionAnnual,
      usFilingStatus:
        filingParam === 'married' || filingParam === 'single' || filingParam === 'hoh'
          ? filingParam
          : base.usFilingStatus,
    };
    const m = params.get('m') as FireMode | null;
    if (m === 'countdown' || m === 'archetypes' || m === 'bridge' || m === 'longevity') {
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

  const fmtNum = useCallback(
    (val: number, decimals = 1) =>
      new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const result = useMemo(() => calculateFire(input), [input]);

  const updateField = <K extends keyof FireInput>(key: K, val: FireInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (region: RegionCode) => {
    setInput({ ...REGIONAL_FIRE_PRESETS[region].input });
  };

  const handleReset = () => {
    setInput({ ...REGIONAL_FIRE_PRESETS[defaultRegion].input });
    setMode('countdown');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      age: String(input.currentAge),
      stat: String(input.statutoryAge),
      life: String(input.lifeExpectancy),
      inc: String(input.annualNetIncome),
      exp: String(input.annualExpenses),
      port: String(input.currentPortfolio),
      ret: String(input.expectedNominalReturnPct),
      inf: String(input.inflationRatePct),
      swr: String(input.swrPct),
      tax: String(input.withdrawalTaxRatePct),
      bar: String(input.baristaAnnualIncome),
      pen: String(input.expectedPublicPensionAnnual),
      fs: input.usFilingStatus,
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadCsv = () => {
    const headers = [
      t('colYear'),
      t('colAge'),
      t('colPhase'),
      t('colStartReal'),
      t('colCashFlow'),
      t('colPension'),
      t('colRealGrowth'),
      t('colEndReal'),
      t('colEndNominal'),
      t('colFireTarget'),
    ];
    const csv = exportFireScheduleCsv(result.schedule, headers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `fire-plan-${input.region.toLowerCase()}-2026.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // ── SVG 1: Real FIRE Trajectory Chart (Accumulation + Coast Curve + FIRE Line) ──
  const trajSvg = useMemo(() => {
    const W = 640;
    const H = 260;
    const padL = 62;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    // Limit trajectory window cleanly up to statutoryAge + 10 or lifeExpectancy
    const rows = result.schedule;
    const maxVal = Math.max(
      result.fireNumber * 1.25,
      ...rows.map((r) => r.endReal),
      10000
    );
    const minAge = rows[0]?.age ?? input.currentAge;
    const maxAge = rows[rows.length - 1]?.age ?? input.lifeExpectancy;
    const ageSpan = Math.max(1, maxAge - minAge);

    const xOf = (age: number) => padL + ((age - minAge) / ageSpan) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.min(val, maxVal) / maxVal) * plotH;

    const portPath = rows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(r.age).toFixed(1)} ${yOf(r.endReal).toFixed(1)}`)
      .join(' ');
    const areaPath =
      rows.length > 1
        ? `${portPath} L ${xOf(rows[rows.length - 1].age).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xOf(rows[0].age).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : '';

    // Rising Coast FIRE curve up to statutoryAge
    const coastRows = rows.filter((r) => r.age <= input.statutoryAge);
    const coastPath = coastRows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(r.age).toFixed(1)} ${yOf(r.coastNumberReal).toFixed(1)}`)
      .join(' ');

    const fireY = yOf(result.fireNumber);
    const fireDotX =
      result.fireAge !== null && result.fireAge <= maxAge ? xOf(result.fireAge) : null;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
      val: maxVal * frac,
      y: yOf(maxVal * frac),
    }));

    const stepAge = Math.max(5, Math.round(ageSpan / 6 / 5) * 5);
    const xTicks: number[] = [];
    for (let a = minAge; a <= maxAge; a += stepAge) xTicks.push(a);
    if (xTicks[xTicks.length - 1] !== maxAge) xTicks.push(maxAge);

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      portPath,
      areaPath,
      coastPath,
      fireY,
      fireDotX,
      yTicks,
      xTicks,
      xOf,
    };
  }, [result, input.currentAge, input.lifeExpectancy, input.statutoryAge]);

  // ── SVG 2: Savings Rate vs. Years-to-FIRE Curve ──
  const srSvg = useMemo(() => {
    const W = 640;
    const H = 220;
    const padL = 52;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxYears = 50;

    const xOf = (sr: number) => padL + ((sr - 10) / 65) * plotW;
    const yOf = (yrs: number) => padT + plotH - (Math.min(yrs, maxYears) / maxYears) * plotH;

    const curPoints = result.savingsRateCurve.filter((p) => p.yearsFromCurrent !== null);
    const zeroPoints = result.savingsRateCurve.filter((p) => p.yearsFromZero !== null);

    const curPath = curPoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.savingsRatePct).toFixed(1)} ${yOf(p.yearsFromCurrent!).toFixed(1)}`)
      .join(' ');
    const zeroPath = zeroPoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.savingsRatePct).toFixed(1)} ${yOf(p.yearsFromZero!).toFixed(1)}`)
      .join(' ');

    const activeSr = Math.min(75, Math.max(10, result.savingsRatePct));
    const activeX = xOf(activeSr);
    const activeY =
      result.yearsToFire !== null ? yOf(Math.min(maxYears, result.yearsToFire)) : null;

    return { W, H, padL, padR, padT, padB, plotW, plotH, xOf, yOf, curPath, zeroPath, activeX, activeY };
  }, [result]);

  const visibleSchedule = showAllRows ? result.schedule : result.schedule.slice(0, 12);

  const tabs: Array<{ id: FireMode; label: string; icon: React.ReactNode }> = [
    { id: 'countdown', label: t('tabCountdown'), icon: <Flame className="w-4 h-4" /> },
    { id: 'archetypes', label: t('tabArchetypes'), icon: <Layers className="w-4 h-4" /> },
    { id: 'bridge', label: t('tabBridge'), icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'longevity', label: t('tabLongevity'), icon: <Activity className="w-4 h-4" /> },
  ];

  const getArchetypeLabel = (id: 'lean' | 'regular' | 'fat' | 'coast' | 'barista') => {
    if (id === 'lean') return t('archLean');
    if (id === 'regular') return t('archRegular');
    if (id === 'fat') return t('archFat');
    if (id === 'coast') return t('archCoast');
    return t('archBarista');
  };

  const getArchetypeHint = (id: 'lean' | 'regular' | 'fat' | 'coast' | 'barista') => {
    if (id === 'lean') return t('archLeanDesc');
    if (id === 'regular') return t('archRegularDesc');
    if (id === 'fat') return t('archFatDesc');
    if (id === 'coast') return t('archCoastDesc');
    return t('archBaristaDesc');
  };

  const getPhaseLabel = (phase: 'accumulation' | 'fire_bridge' | 'statutory_retirement') => {
    if (phase === 'accumulation') return t('phaseAccumulation');
    if (phase === 'fire_bridge') return t('phaseFireBridge');
    return t('phaseStatutory');
  };

  return (
    <div className="space-y-6" data-calculator={calcDef?.slug || 'early-retirement-fire-calculator'}>
      {/* Regional Presets & Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            {t('regionLabel')}
          </span>
          {(['US', 'FR', 'DE', 'ES'] as RegionCode[]).map((reg) => {
            const active = input.region === reg;
            return (
              <button
                key={reg}
                type="button"
                onClick={() => applyPreset(reg)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {REGIONAL_FIRE_PRESETS[reg].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            {copiedLink ? t('copied') : t('sharePlan')}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {t('exportCsv')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            title={t('reset')}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 bg-slate-100 dark:bg-slate-900/70 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                active
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm border border-emerald-200 dark:border-emerald-700/50'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Two-Column Calculator Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Inputs Panel */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t('inputsHeading')}
          </h2>

          {/* Income & Expenses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('annualNetIncome')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={input.annualNetIncome}
                onChange={(e) => updateField('annualNetIncome', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('annualExpenses')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={1000}
                step={1000}
                value={input.annualExpenses}
                onChange={(e) => updateField('annualExpenses', parseNonNeg(e.target.value, 1000))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Current Portfolio & Barista Income */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('currentPortfolio')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                value={input.currentPortfolio}
                onChange={(e) => updateField('currentPortfolio', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('baristaIncome')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={input.baristaAnnualIncome}
                onChange={(e) => updateField('baristaAnnualIncome', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Age Horizon Row */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('currentAge')}
              </label>
              <input
                type="number"
                min={18}
                max={75}
                value={input.currentAge}
                onChange={(e) => updateField('currentAge', parseNonNeg(e.target.value, 32))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('statutoryAge')}
              </label>
              <input
                type="number"
                min={55}
                max={75}
                value={input.statutoryAge}
                onChange={(e) => updateField('statutoryAge', parseNonNeg(e.target.value, 67))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('lifeExpectancy')}
              </label>
              <input
                type="number"
                min={70}
                max={105}
                value={input.lifeExpectancy}
                onChange={(e) => updateField('lifeExpectancy', parseNonNeg(e.target.value, 92))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* SWR Selector Quick Buttons + Numeric */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('swrLabel')} ({fmtNum(result.fireMultiplier, 1)}×)
              </label>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {fmtNum(input.swrPct, 1)}%
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {[3.0, 3.5, 4.0, 4.5].map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => updateField('swrPct', tier)}
                  className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    Math.abs(input.swrPct - tier) < 0.05
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                  }`}
                >
                  {fmtNum(tier, 1)}%
                </button>
              ))}
            </div>
            <input
              type="range"
              min={2.5}
              max={5.5}
              step={0.1}
              value={input.swrPct}
              onChange={(e) => updateField('swrPct', Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          {/* Return, Inflation, Withdrawal Tax */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('nominalReturn')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.5}
                value={input.expectedNominalReturnPct}
                onChange={(e) => updateField('expectedNominalReturnPct', parseNonNeg(e.target.value, 7))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('inflationRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={12}
                step={0.1}
                value={input.inflationRatePct}
                onChange={(e) => updateField('inflationRatePct', parseNonNeg(e.target.value, 2))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('withdrawalTax')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={45}
                step={1}
                value={input.withdrawalTaxRatePct}
                onChange={(e) => updateField('withdrawalTaxRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Public Pension & US Filing Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('publicPension')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={input.expectedPublicPensionAnnual}
                onChange={(e) => updateField('expectedPublicPensionAnnual', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {input.region === 'US' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('usFilingStatus')}
                </label>
                <select
                  value={input.usFilingStatus}
                  onChange={(e) => updateField('usFilingStatus', e.target.value as UsFilingStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="married">{t('filingMarried')}</option>
                  <option value="single">{t('filingSingle')}</option>
                  <option value="hoh">{t('filingHoh')}</option>
                </select>
              </div>
            )}
          </div>

          {result.cannotSave && !result.alreadyReachedFire && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{t('cannotSaveWarning')}</span>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Results & Active Mode View */}
        <div className="lg:col-span-7 space-y-5">
          {/* Hero KPI Grid (Always Visible) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-4 rounded-2xl shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                {t('kpiFireNumber')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold mt-1">
                {fmtCompact(result.fireNumber)}
              </div>
              <div className="text-[11px] text-emerald-100 mt-1">
                {fmtMoney(result.fireNumber)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiYearsToFire')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {result.alreadyReachedFire
                  ? t('reachedNow')
                  : result.yearsToFire !== null
                    ? `${fmtNum(result.yearsToFire, 1)} ${t('yrsShort')}`
                    : '65+'}
              </div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                {result.fireAge !== null
                  ? `${t('targetAgePrefix')} ${fmtNum(result.fireAge, 1)}`
                  : t('unreachable')}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiSavingsRate')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtNum(result.savingsRatePct, 1)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {fmtCompact(result.annualSavings)}/{t('yrShort')}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiCoastToday')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {fmtCompact(result.coastNumberToday)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {result.alreadyReachedCoast
                  ? t('coastAchieved')
                  : result.coastAge !== null
                    ? `${t('targetAgePrefix')} ${fmtNum(result.coastAge, 1)}`
                    : '—'}
              </div>
            </div>
          </div>

          {/* Progress Bar + Real Return Telemetry */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {t('progressLabel')}: <strong className="text-emerald-600 dark:text-emerald-400">{fmtNum(result.progressPct, 1)}%</strong>
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {t('realReturnBadge')}: <strong>{fmtNum(result.realAnnualReturnPct, 2)}%</strong>
                {result.taxGrossUpAmount > 0 && (
                  <> · {t('taxGrossUpLabel')}: <strong>+{fmtCompact(result.taxGrossUpAmount)}</strong></>
                )}
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.max(2, result.progressPct)}%` }}
              />
            </div>
          </div>

          {/* MODE 1: COUNTDOWN & SAVINGS-RATE ACCELERATION */}
          {mode === 'countdown' && (
            <div className="space-y-5">
              {/* Accelerators */}
              {result.yearsToFire !== null && result.yearsToFire > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-3.5 rounded-xl">
                    <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> {t('accelPlus5Sr')}
                    </div>
                    <div className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {result.yearsSavedPlus5PctSr !== null
                        ? `−${fmtNum(result.yearsSavedPlus5PctSr, 1)} ${t('yrsShort')}`
                        : '—'}
                    </div>
                  </div>
                  <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-3.5 rounded-xl">
                    <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> {t('accelPlus10Sr')}
                    </div>
                    <div className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {result.yearsSavedPlus10PctSr !== null
                        ? `−${fmtNum(result.yearsSavedPlus10PctSr, 1)} ${t('yrsShort')}`
                        : '—'}
                    </div>
                  </div>
                  <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 p-3.5 rounded-xl">
                    <div className="text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> {t('accelCut10Exp')}
                    </div>
                    <div className="text-lg font-extrabold text-indigo-700 dark:text-indigo-400 mt-0.5">
                      {result.yearsSavedCutExpenses10Pct !== null
                        ? `−${fmtNum(result.yearsSavedCutExpenses10Pct, 1)} ${t('yrsShort')}`
                        : '—'}
                    </div>
                  </div>
                </div>
              )}

              {/* SVG 1: Real FIRE Trajectory Chart */}
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('chartTrajectoryTitle')}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {t('legendPortfolio')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-amber-500" />
                      {t('legendFireLine')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-indigo-500" />
                      {t('legendCoastCurve')}
                    </span>
                  </div>
                </div>

                <svg
                  viewBox={`0 0 ${trajSvg.W} ${trajSvg.H}`}
                  className="w-full h-auto overflow-visible"
                  role="img"
                  aria-label={t('chartTrajectoryTitle')}
                >
                  <defs>
                    <linearGradient id="firePortArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {trajSvg.yTicks.map((tick, idx) => (
                    <g key={idx}>
                      <line
                        x1={trajSvg.padL}
                        x2={trajSvg.W - trajSvg.padR}
                        y1={tick.y}
                        y2={tick.y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-800"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={trajSvg.padL - 8}
                        y={tick.y + 4}
                        textAnchor="end"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {fmtCompact(tick.val)}
                      </text>
                    </g>
                  ))}

                  {trajSvg.xTicks.map((age) => (
                    <text
                      key={age}
                      x={trajSvg.xOf(age)}
                      y={trajSvg.H - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {age}
                    </text>
                  ))}

                  {trajSvg.areaPath && <path d={trajSvg.areaPath} fill="url(#firePortArea)" />}
                  {trajSvg.coastPath && (
                    <path
                      d={trajSvg.coastPath}
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />
                  )}
                  <line
                    x1={trajSvg.padL}
                    x2={trajSvg.W - trajSvg.padR}
                    y1={trajSvg.fireY}
                    y2={trajSvg.fireY}
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  <path
                    d={trajSvg.portPath}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.75"
                    strokeLinecap="round"
                  />
                  {trajSvg.fireDotX !== null && (
                    <g>
                      <circle
                        cx={trajSvg.fireDotX}
                        cy={trajSvg.fireY}
                        r="5.5"
                        fill="#f59e0b"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x={Math.min(trajSvg.W - 56, Math.max(trajSvg.padL + 36, trajSvg.fireDotX))}
                        y={Math.max(14, trajSvg.fireY - 10)}
                        textAnchor="middle"
                        className="fill-amber-600 dark:fill-amber-400 text-[10px] font-bold"
                      >
                        FIRE {fmtNum(result.fireAge!, 1)}
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              {/* SVG 2: Savings-Rate vs. Years-to-FIRE Curve */}
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('chartSavingsRateTitle')}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
                      {t('legendFromCurrent')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-slate-400" />
                      {t('legendFromZero')}
                    </span>
                  </div>
                </div>

                <svg
                  viewBox={`0 0 ${srSvg.W} ${srSvg.H}`}
                  className="w-full h-auto overflow-visible"
                  role="img"
                  aria-label={t('chartSavingsRateTitle')}
                >
                  {[0, 10, 20, 30, 40, 50].map((yr) => (
                    <g key={yr}>
                      <line
                        x1={srSvg.padL}
                        x2={srSvg.W - srSvg.padR}
                        y1={srSvg.yOf(yr)}
                        y2={srSvg.yOf(yr)}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-800"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={srSvg.padL - 8}
                        y={srSvg.yOf(yr) + 4}
                        textAnchor="end"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {yr}{t('yrShort')}
                      </text>
                    </g>
                  ))}
                  {[15, 25, 35, 50, 65, 75].map((sr) => (
                    <text
                      key={sr}
                      x={srSvg.xOf(sr)}
                      y={srSvg.H - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {sr}%
                    </text>
                  ))}
                  {srSvg.zeroPath && (
                    <path
                      d={srSvg.zeroPath}
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="1.75"
                      strokeDasharray="4 4"
                    />
                  )}
                  {srSvg.curPath && (
                    <path
                      d={srSvg.curPath}
                      fill="none"
                      stroke="#14b8a6"
                      strokeWidth="2.75"
                      strokeLinecap="round"
                    />
                  )}
                  {srSvg.activeY !== null && (
                    <g>
                      <line
                        x1={srSvg.activeX}
                        x2={srSvg.activeX}
                        y1={srSvg.activeY}
                        y2={srSvg.padT + srSvg.plotH}
                        stroke="#14b8a6"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                      />
                      <circle
                        cx={srSvg.activeX}
                        cy={srSvg.activeY}
                        r="5.5"
                        fill="#0d9488"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    </g>
                  )}
                </svg>
              </div>
            </div>
          )}

          {/* MODE 2: 5 FIRE ARCHETYPES */}
          {mode === 'archetypes' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {t('archetypesHeading')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t('archetypesSubtitle')}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pr-3 font-semibold">{t('colArchetype')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('colSpending')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('colTargetCapital')}</th>
                      <th className="py-2.5 px-3 font-semibold text-right">{t('colYears')}</th>
                      <th className="py-2.5 pl-3 font-semibold text-right">{t('colTargetAge')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {result.archetypes.map((row) => (
                      <tr
                        key={row.id}
                        className={
                          row.id === 'regular'
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/25 font-semibold'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }
                      >
                        <td className="py-3 pr-3">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {getArchetypeLabel(row.id)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                            {getArchetypeHint(row.id)}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right text-slate-700 dark:text-slate-300">
                          {fmtMoney(row.annualSpending)}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-slate-900 dark:text-white">
                          {fmtMoney(row.targetNumber)}
                        </td>
                        <td className="py-3 px-3 text-right text-emerald-700 dark:text-emerald-400 font-semibold">
                          {row.yearsToReach === 0
                            ? t('reachedNow')
                            : row.yearsToReach !== null
                              ? `${fmtNum(row.yearsToReach, 1)} ${t('yrsShort')}`
                              : '65+'}
                        </td>
                        <td className="py-3 pl-3 text-right text-slate-700 dark:text-slate-300">
                          {row.targetAge !== null ? fmtNum(row.targetAge, 1) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 3: EARLY-ACCESS BRIDGE & 2026 REGIONAL TAX/HEALTHCARE GUARDRAILS */}
          {mode === 'bridge' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t('bridgeYearsLabel')}
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {fmtNum(result.guardrails.bridgeYearsToStatutory, 1)} {t('yrsShort')}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('bridgeCapitalLabel')}: <strong>{fmtMoney(result.guardrails.bridgeCapitalNeeded)}</strong>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t('grossWithdrawalLabel')}
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                    {fmtMoney(result.grossAnnualWithdrawal)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('netSpendingLabel')}: <strong>{fmtMoney(input.annualExpenses)}</strong> ({fmtNum(input.withdrawalTaxRatePct, 0)}% {t('taxShort')})
                  </div>
                </div>
              </div>

              {/* Region-Specific 2026 Regulatory Card */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    {t('guardrailHeading')} ({input.region} 2026)
                  </h3>
                </div>

                {input.region === 'US' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                      <div className="text-slate-500 dark:text-slate-400 font-semibold">
                        {t('usLtcgZeroTitle')}
                      </div>
                      <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                        {fmtMoney(US_2026_LTCG_ZERO_LIMIT[input.usFilingStatus])}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        {result.guardrails.usFitsZeroLtcg
                          ? `${t('usLtcgFits')} (${fmtMoney(result.guardrails.usLtcgZeroHeadroom)})`
                          : t('usLtcgExceeds')}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                      <div className="text-slate-500 dark:text-slate-400 font-semibold">
                        {t('usRothLadderTitle')}
                      </div>
                      <div className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                        {fmtMoney(result.guardrails.usFiveYearRothLadderFund)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        {t('usBridge595Note')}: <strong>{fmtNum(result.guardrails.usBridgeYearsBefore595, 1)} {t('yrsShort')}</strong>
                      </div>
                    </div>
                  </div>
                )}

                {input.region === 'FR' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                        <div className="text-slate-500 dark:text-slate-400 font-semibold">
                          {t('frPumaFullTitle')}
                        </div>
                        <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                          {fmtMoney(result.guardrails.frPumaFullFireCsmAnnual)}/{t('yrShort')}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          PASS 2026: {fmtMoney(FR_2026_PASS)} · {t('frPumaThresholdNote')}: {fmtMoney(FR_2026_PUMA_CAPITAL_ABATEMENT)}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                        <div className="text-emerald-800 dark:text-emerald-300 font-semibold">
                          {t('frPumaBaristaTitle')}
                        </div>
                        <div className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                          {fmtMoney(result.guardrails.frPumaBaristaCsmAnnual)}/{t('yrShort')}
                        </div>
                        <div className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                          {result.guardrails.frBaristaClearsPuma
                            ? `${t('frPumaEliminated')} (≥ ${fmtMoney(FR_2026_PUMA_EARNED_THRESHOLD)})`
                            : `${t('frPumaNeedEarned')} ${fmtMoney(FR_2026_PUMA_EARNED_THRESHOLD)}`}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {input.region === 'DE' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                      <div className="text-slate-500 dark:text-slate-400 font-semibold">
                        {t('deGkvTitle')}
                      </div>
                      <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                        ~{fmtMoney(result.guardrails.deVoluntaryGkvAnnualEst)}/{t('yrShort')}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        BBG 2026: {fmtMoney(DE_2026_GKV_BBG_ANNUAL)} · Midijob: ≥ {fmtMoney(DE_2026_MIDIJOB_ANNUAL_MIN)}/{t('yrShort')}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                      <div className="text-emerald-800 dark:text-emerald-300 font-semibold">
                        {t('deMidijobTitle')}
                      </div>
                      <div className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                        {result.guardrails.deBaristaClearsMidijob ? t('deMidijobActive') : t('deMidijobInactive')}
                      </div>
                      <div className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                        {t('deEtfTaxNote')}: <strong>{fmtNum(result.guardrails.deEquityEtfTaxPct, 2)}%</strong>
                      </div>
                    </div>
                  </div>
                )}

                {input.region === 'ES' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                      <div className="text-slate-500 dark:text-slate-400 font-semibold">
                        {t('esTaxTitle')}
                      </div>
                      <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                        {fmtMoney(result.guardrails.esBaseAhorroAnnualTax)}/{t('yrShort')}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        {t('esEffectiveNote')}: <strong>{fmtNum(result.guardrails.esBaseAhorroEffectiveRatePct, 2)}%</strong>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                      <div className="text-emerald-800 dark:text-emerald-300 font-semibold">
                        {t('esTraspasosTitle')}
                      </div>
                      <div className="text-xs text-emerald-800 dark:text-emerald-300 mt-1.5 leading-relaxed">
                        {t('esTraspasosDesc')}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODE 4: 45-YEAR LONGEVITY & SWR SENSITIVITY */}
          {mode === 'longevity' && (
            <div className="space-y-5">
              {/* 4 Stress Scenarios */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.stressScenarios.map((sc) => {
                  const title =
                    sc.id === 'base'
                      ? t('stressBase')
                      : sc.id === 'sorr_crash'
                        ? t('stressSorr')
                        : sc.id === 'high_inflation'
                          ? t('stressInflation')
                          : t('stressPension');
                  return (
                    <div
                      key={sc.id}
                      className={`p-4 rounded-2xl border shadow-sm ${
                        sc.survives
                          ? 'bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-800/60'
                          : 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200 dark:border-rose-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {title}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            sc.survives
                              ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
                              : 'bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {sc.survives ? t('statusSurvives') : `${t('statusDepletes')} ${sc.depletionAge}`}
                        </span>
                      </div>
                      <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-1.5">
                        {sc.survives ? fmtCompact(sc.endingRealBalance) : fmtMoney(0)}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {t('endingBalanceAge')} {input.lifeExpectancy}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 4-Tier SWR Table */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                  {t('swrTableHeading')}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">SWR</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colTargetCapital')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colYears')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colBaseEnd')}</th>
                        <th className="py-2 pl-2 font-semibold text-right">{t('colSorrResult')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {result.swrSensitivity.map((row) => (
                        <tr
                          key={row.swrPct}
                          className={
                            Math.abs(row.swrPct - input.swrPct) < 0.05
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/25 font-semibold'
                              : ''
                          }
                        >
                          <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-white">
                            {fmtNum(row.swrPct, 1)}% ({fmtNum(row.multiplier, 1)}×)
                          </td>
                          <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">
                            {fmtCompact(row.fireNumber)}
                          </td>
                          <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">
                            {row.yearsToFire !== null ? `${fmtNum(row.yearsToFire, 1)} ${t('yrsShort')}` : '65+'}
                          </td>
                          <td className="py-2.5 px-2 text-right text-emerald-700 dark:text-emerald-400 font-semibold">
                            {fmtCompact(row.baseEndingRealAtLifeExp)}
                          </td>
                          <td className="py-2.5 pl-2 text-right">
                            {row.sorrSurvives ? (
                              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                                {fmtCompact(row.sorrEndingRealAtLifeExp)}
                              </span>
                            ) : (
                              <span className="text-rose-600 dark:text-rose-400 font-semibold">
                                {t('statusDepletes')} {row.sorrDepletionAge}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Full-Lifecycle Schedule Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {t('scheduleHeading')}
          </h3>
          <button
            type="button"
            onClick={() => setShowAllRows((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            {showAllRows ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showAllRows ? t('showLess') : `${t('showAll')} (${result.schedule.length})`}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-semibold">{t('colAge')}</th>
                <th className="py-2 px-3 font-semibold">{t('colPhase')}</th>
                <th className="py-2 px-3 font-semibold text-right">{t('colCashFlow')}</th>
                <th className="py-2 px-3 font-semibold text-right">{t('colPension')}</th>
                <th className="py-2 px-3 font-semibold text-right">{t('colEndReal')}</th>
                <th className="py-2 pl-3 font-semibold text-right">{t('colEndNominal')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {visibleSchedule.map((row) => (
                <tr key={row.yearIndex} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2 pr-3 font-bold text-slate-900 dark:text-white">{row.age}</td>
                  <td className="py-2 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        row.phase === 'accumulation'
                          ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                          : row.phase === 'fire_bridge'
                            ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                            : 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                      }`}
                    >
                      {getPhaseLabel(row.phase)}
                    </span>
                  </td>
                  <td
                    className={`py-2 px-3 text-right font-medium ${
                      row.contributionOrWithdrawalReal >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {row.contributionOrWithdrawalReal >= 0 ? '+' : ''}
                    {fmtMoney(row.contributionOrWithdrawalReal)}
                  </td>
                  <td className="py-2 px-3 text-right text-slate-600 dark:text-slate-400">
                    {row.publicPensionReal > 0 ? fmtMoney(row.publicPensionReal) : '—'}
                  </td>
                  <td className="py-2 px-3 text-right font-bold text-slate-900 dark:text-white">
                    {fmtMoney(row.endReal)}
                  </td>
                  <td className="py-2 pl-3 text-right text-slate-500 dark:text-slate-400">
                    {fmtMoney(row.endNominal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
