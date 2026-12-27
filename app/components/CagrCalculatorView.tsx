'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_CAGR_PRESETS,
  calculateCagr,
  exportCagrCsv,
  localeToCagrRegion,
  type CagrInput,
  type CagrMode,
  type RegionCode,
} from '@/lib/utils/cagrEngine';
import {
  TrendingUp,
  Target,
  Activity,
  BarChart3,
  Download,
  Share2,
  Check,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Calendar,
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

function parseSigned(raw: string, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export function CagrCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('CagrCalculator');
  const defaultRegion = localeToCagrRegion(locale);

  const [input, setInput] = useState<CagrInput>(() => ({
    ...REGIONAL_CAGR_PRESETS[defaultRegion].input,
    annualReturnsPct: [...REGIONAL_CAGR_PRESETS[defaultRegion].input.annualReturnsPct],
  }));
  const [mode, setMode] = useState<CagrMode>('solver');
  const [showAllRows, setShowAllRows] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('sv') && !params.has('ev') && !params.has('reg')) return;
    const regParam = params.get('reg') as RegionCode | null;
    const base =
      regParam && regParam in REGIONAL_CAGR_PRESETS
        ? REGIONAL_CAGR_PRESETS[regParam].input
        : REGIONAL_CAGR_PRESETS[defaultRegion].input;

    const next: CagrInput = {
      ...base,
      annualReturnsPct: [...base.annualReturnsPct],
      startValue: params.has('sv') ? parseNonNeg(params.get('sv')!, base.startValue) : base.startValue,
      endValue: params.has('ev') ? parseNonNeg(params.get('ev')!, base.endValue) : base.endValue,
      years: params.has('yr') ? parseNonNeg(params.get('yr')!, base.years) : base.years,
      inflationRatePct: params.has('inf') ? parseNonNeg(params.get('inf')!, base.inflationRatePct) : base.inflationRatePct,
      capitalGainsTaxPct: params.has('tax') ? parseNonNeg(params.get('tax')!, base.capitalGainsTaxPct) : base.capitalGainsTaxPct,
      targetCagrPct: params.has('tc') ? parseSigned(params.get('tc')!, base.targetCagrPct) : base.targetCagrPct,
      targetEndingValue: params.has('te') ? parseNonNeg(params.get('te')!, base.targetEndingValue) : base.targetEndingValue,
      useDateRange: params.get('dt') === '1',
      startDate: params.get('sd') || base.startDate,
      endDate: params.get('ed') || base.endDate,
    };
    const m = params.get('m') as CagrMode | null;
    if (m === 'solver' || m === 'reverse' || m === 'volatility' || m === 'benchmarks') {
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
    (val: number, decimals = 2) =>
      new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const result = useMemo(() => calculateCagr(input), [input]);

  const updateField = <K extends keyof CagrInput>(key: K, val: CagrInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const updateAnnualReturn = (idx: number, val: number) => {
    setInput((prev) => {
      const nextArr = [...prev.annualReturnsPct];
      nextArr[idx] = val;
      return { ...prev, annualReturnsPct: nextArr };
    });
  };

  const applyPreset = (region: RegionCode) => {
    setInput({
      ...REGIONAL_CAGR_PRESETS[region].input,
      annualReturnsPct: [...REGIONAL_CAGR_PRESETS[region].input.annualReturnsPct],
    });
  };

  const handleReset = () => {
    applyPreset(defaultRegion);
    setMode('solver');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      sv: String(input.startValue),
      ev: String(input.endValue),
      yr: String(input.years),
      inf: String(input.inflationRatePct),
      tax: String(input.capitalGainsTaxPct),
      tc: String(input.targetCagrPct),
      te: String(input.targetEndingValue),
      dt: input.useDateRange ? '1' : '0',
      sd: input.startDate,
      ed: input.endDate,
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
      t('colNominal'),
      t('colAnnualGain'),
      t('colReal'),
      t('colAfterTax'),
      t('colCumGrowth'),
    ];
    const csv = exportCagrCsv(result.schedule, headers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `cagr-schedule-${input.region.toLowerCase()}-2026.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const getBenchmarkLabel = (id: 'cash' | 'bonds' | 'msci_world' | 'sp500' | 'saas_arr') => {
    if (id === 'cash') return t('benchCash');
    if (id === 'bonds') return t('benchBonds');
    if (id === 'msci_world') return t('benchMsci');
    if (id === 'sp500') return t('benchSp500');
    return t('benchSaas');
  };

  // ── SVG 1: Nominal vs Real vs After-Tax Compound Growth Curve ──
  const growthSvg = useMemo(() => {
    const W = 640;
    const H = 240;
    const padL = 62;
    const padR = 20;
    const padT = 16;
    const padB = 32;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const rows = result.schedule;
    const maxYr = Math.max(1, rows[rows.length - 1]?.year ?? 1);
    const maxVal = Math.max(
      ...rows.map((r) => Math.max(r.nominalBalance, r.realBalance, r.afterTaxLiquidation)),
      100
    );

    const xOf = (yr: number) => padL + (yr / maxYr) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

    const nomPath = rows.map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(r.year).toFixed(1)} ${yOf(r.nominalBalance).toFixed(1)}`).join(' ');
    const atPath = rows.map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(r.year).toFixed(1)} ${yOf(r.afterTaxLiquidation).toFixed(1)}`).join(' ');
    const realPath = rows.map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(r.year).toFixed(1)} ${yOf(r.realBalance).toFixed(1)}`).join(' ');

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ val: maxVal * f, y: yOf(maxVal * f) }));
    const step = maxYr <= 10 ? 1 : Math.ceil(maxYr / 8);
    const xTicks: number[] = [];
    for (let y = 0; y <= maxYr; y += step) xTicks.push(y);
    if (xTicks[xTicks.length - 1] !== maxYr) xTicks.push(maxYr);

    return { W, H, padL, padR, padT, padB, xOf, nomPath, atPath, realPath, yTicks, xTicks };
  }, [result.schedule]);

  // ── SVG 2: Volatility Path vs Smooth Geometric CAGR ──
  const volSvg = useMemo(() => {
    const W = 640;
    const H = 220;
    const padL = 62;
    const padR = 20;
    const padT = 16;
    const padB = 32;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const pts = result.volatility.points;
    const maxYr = Math.max(1, pts.length - 1);
    const maxVal = Math.max(
      ...pts.map((p) => Math.max(p.volatileBalance, p.smoothCagrBalance)),
      100
    );

    const xOf = (yr: number) => padL + (yr / maxYr) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

    const volPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.year).toFixed(1)} ${yOf(p.volatileBalance).toFixed(1)}`).join(' ');
    const smoothPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.year).toFixed(1)} ${yOf(p.smoothCagrBalance).toFixed(1)}`).join(' ');
    const yTicks = [0, 0.5, 1].map((f) => ({ val: maxVal * f, y: yOf(maxVal * f) }));

    return { W, H, padL, padR, padT, padB, xOf, yOf, pts, volPath, smoothPath, yTicks };
  }, [result.volatility.points]);

  const visibleSchedule = showAllRows ? result.schedule : result.schedule.slice(0, 12);

  const tabs: Array<{ id: CagrMode; label: string; icon: React.ReactNode }> = [
    { id: 'solver', label: t('tabSolver'), icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'reverse', label: t('tabReverse'), icon: <Target className="w-4 h-4" /> },
    { id: 'volatility', label: t('tabVolatility'), icon: <Activity className="w-4 h-4" /> },
    { id: 'benchmarks', label: t('tabBenchmarks'), icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6" data-calculator={calcDef?.slug || 'cagr-calculator'}>
      {/* Regional Presets & Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            {t('regionLabel')}
          </span>
          {(['US', 'DE', 'FR', 'ES'] as RegionCode[]).map((reg) => {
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
                {REGIONAL_CAGR_PRESETS[reg].label}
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

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Inputs */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t('inputsHeading')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('startValue')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={1}
                step={1000}
                value={input.startValue}
                onChange={(e) => updateField('startValue', parseNonNeg(e.target.value, 1))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('endValue')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={input.endValue}
                onChange={(e) => updateField('endValue', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Period Mode Toggle: Years vs Exact Calendar Dates */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('periodLabel')} ({fmtNum(result.effectiveYears, 2)} {t('yrsShort')})
              </label>
              <button
                type="button"
                onClick={() => updateField('useDateRange', !input.useDateRange)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                <Calendar className="w-3.5 h-3.5" />
                {input.useDateRange ? t('switchToYears') : t('switchToDates')}
              </button>
            </div>

            {!input.useDateRange ? (
              <input
                type="number"
                min={0.1}
                max={100}
                step={0.5}
                value={input.years}
                onChange={(e) => updateField('years', parseNonNeg(e.target.value, 1))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={input.startDate}
                  onChange={(e) => updateField('startDate', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
                />
                <input
                  type="date"
                  value={input.endDate}
                  onChange={(e) => updateField('endDate', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
                />
              </div>
            )}
          </div>

          {/* Inflation & Capital Gains Tax */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('inflationRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={15}
                step={0.1}
                value={input.inflationRatePct}
                onChange={(e) => updateField('inflationRatePct', parseNonNeg(e.target.value, 2))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('capGainsTax')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                step={0.5}
                value={input.capitalGainsTaxPct}
                onChange={(e) => updateField('capitalGainsTaxPct', parseNonNeg(e.target.value, 15))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Reverse Mode Inputs */}
          {mode === 'reverse' && (
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('targetCagrLabel')} (%)
                </label>
                <input
                  type="number"
                  min={-50}
                  max={200}
                  step={0.5}
                  value={input.targetCagrPct}
                  onChange={(e) => updateField('targetCagrPct', parseSigned(e.target.value, 10))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('targetEndLabel')} ({currencySymbol})
                </label>
                <input
                  type="number"
                  min={1}
                  step={10000}
                  value={input.targetEndingValue}
                  onChange={(e) => updateField('targetEndingValue', parseNonNeg(e.target.value, 500000))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
                />
              </div>
            </div>
          )}

          {/* Volatility Mode Sequence Inputs */}
          {mode === 'volatility' && (
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('volReturnsLabel')} (%)
              </div>
              <div className="grid grid-cols-5 gap-2">
                {input.annualReturnsPct.map((retVal, idx) => (
                  <div key={idx}>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 mb-0.5 text-center">
                      Y{idx + 1}
                    </span>
                    <input
                      type="number"
                      min={-99}
                      max={500}
                      step={1}
                      value={retVal}
                      onChange={(e) => updateAnnualReturn(idx, parseSigned(e.target.value, 0))}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs text-center font-medium"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Hero KPIs & Active Mode */}
        <div className="lg:col-span-7 space-y-5">
          {/* 4 Hero KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-4 rounded-2xl shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                {t('kpiNominalCagr')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold mt-1">
                {fmtNum(result.nominalCagrPct, 2)}%
              </div>
              <div className="text-[11px] text-emerald-100 mt-0.5">
                {fmtNum(result.totalMultiple, 2)}× ({result.cumulativeGrowthPct >= 0 ? '+' : ''}
                {fmtNum(result.cumulativeGrowthPct, 1)}%)
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiRealCagr')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {fmtNum(result.realCagrPct, 2)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {fmtCompact(result.realEndingValue)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiAfterTaxCagr')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtNum(result.afterTaxCagrPct, 2)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t('taxPaidShort')}: {fmtCompact(result.capitalGainsTaxPaid)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiDoublingTime')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {result.exactDoublingYears !== null ? `${fmtNum(result.exactDoublingYears, 2)} ${t('yrsShort')}` : '—'}
              </div>
              <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
                {result.ruleOf72Years !== null ? `R72: ${fmtNum(result.ruleOf72Years, 2)} ${t('yrsShort')}` : '—'}
              </div>
            </div>
          </div>

          {/* MODE 1: NOMINAL VS REAL VS AFTER-TAX GROWTH SVG */}
          {mode === 'solver' && (
            <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('chartGrowthTitle')}
                </h3>
                <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    {t('colNominal')}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    {t('colAfterTax')}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                    {t('colReal')}
                  </span>
                </div>
              </div>
              <svg viewBox={`0 0 ${growthSvg.W} ${growthSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartGrowthTitle')}>
                {growthSvg.yTicks.map((tk, i) => (
                  <g key={i}>
                    <line x1={growthSvg.padL} x2={growthSvg.W - growthSvg.padR} y1={tk.y} y2={tk.y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                    <text x={growthSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {fmtCompact(tk.val)}
                    </text>
                  </g>
                ))}
                {growthSvg.xTicks.map((yr) => (
                  <text key={yr} x={growthSvg.xOf(yr)} y={growthSvg.H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                    {yr}{t('yrShort')}
                  </text>
                ))}
                <path d={growthSvg.realPath} fill="none" stroke="#6366f1" strokeWidth="2.25" strokeDasharray="5 3" />
                <path d={growthSvg.atPath} fill="none" stroke="#f59e0b" strokeWidth="2.25" />
                <path d={growthSvg.nomPath} fill="none" stroke="#10b981" strokeWidth="2.75" strokeLinecap="round" />
              </svg>
            </div>
          )}

          {/* MODE 2: REVERSE SOLVERS */}
          {mode === 'reverse' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('reverseHeading')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('reverseSubtitle')}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{t('revProjEndTitle')}</div>
                  <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                    {fmtMoney(result.reverseProjectedEnding)}
                  </div>
                  <div className="text-xs text-emerald-700 dark:text-emerald-300 mt-1">
                    {t('colReal')}: {fmtMoney(result.reverseProjectedEndingReal)}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('revReqStartTitle')}</div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {fmtMoney(result.reverseRequiredStart)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    → {fmtCompact(input.targetEndingValue)} ({fmtNum(result.effectiveYears, 1)} {t('yrsShort')})
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800">
                  <div className="text-indigo-800 dark:text-indigo-300 font-semibold">{t('revYearsTitle')}</div>
                  <div className="text-xl font-extrabold text-indigo-700 dark:text-indigo-400 mt-1">
                    {result.reverseYearsToTarget !== null ? `${fmtNum(result.reverseYearsToTarget, 2)} ${t('yrsShort')}` : '—'}
                  </div>
                  <div className="text-xs text-indigo-700 dark:text-indigo-300 mt-1">
                    @ {fmtNum(input.targetCagrPct, 1)}% CAGR
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODE 3: VOLATILITY DRAG (ARITHMETIC VS GEOMETRIC) */}
          {mode === 'volatility' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t('volArithLabel')}</div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {fmtNum(result.volatility.arithmeticMeanPct, 2)}%
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60">
                  <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">{t('volGeoLabel')}</div>
                  <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {fmtNum(result.volatility.geometricCagrPct, 2)}%
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-rose-200 dark:border-rose-800/60">
                  <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-400">{t('volDragLabel')}</div>
                  <div className="text-lg font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">
                    {fmtNum(result.volatility.volatilityDragPct, 2)}%
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t('volMaxDdLabel')}</div>
                  <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
                    −{fmtNum(result.volatility.maxDrawdownPct, 1)}%
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('chartVolTitle')}</h3>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      {t('legendVolatile')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-emerald-500" />
                      {t('legendSmoothCagr')}
                    </span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${volSvg.W} ${volSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartVolTitle')}>
                  {volSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line x1={volSvg.padL} x2={volSvg.W - volSvg.padR} y1={tk.y} y2={tk.y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                      <text x={volSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {fmtCompact(tk.val)}
                      </text>
                    </g>
                  ))}
                  {volSvg.pts.map((p) => (
                    <text key={p.year} x={volSvg.xOf(p.year)} y={volSvg.H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {p.year}{t('yrShort')}
                    </text>
                  ))}
                  <path d={volSvg.smoothPath} fill="none" stroke="#10b981" strokeWidth="2.25" strokeDasharray="5 4" />
                  <path d={volSvg.volPath} fill="none" stroke="#f59e0b" strokeWidth="2.75" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          )}

          {/* MODE 4: 5-ASSET BENCHMARK MATRIX */}
          {mode === 'benchmarks' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">{t('benchHeading')}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{t('benchSubtitle')}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">{t('colAsset')}</th>
                      <th className="py-2 px-2 font-semibold text-right">CAGR</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colNominal')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colReal')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colSpread')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.benchmarks.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 pr-2 font-bold text-slate-900 dark:text-white">{getBenchmarkLabel(b.id)}</td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">{fmtNum(b.cagrPct, 1)}%</td>
                        <td className="py-2.5 px-2 text-right font-semibold text-slate-900 dark:text-white">{fmtMoney(b.endingNominal)}</td>
                        <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-400">{fmtMoney(b.endingReal)}</td>
                        <td
                          className={`py-2.5 pl-2 text-right font-bold ${
                            b.diffVsUserNominal >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {b.diffVsUserNominal >= 0 ? '+' : '−'}
                          {fmtCompact(Math.abs(b.diffVsUserNominal))}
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

      {/* Expandable Growth Schedule Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('scheduleHeading')}</h3>
          {result.schedule.length > 12 && (
            <button
              type="button"
              onClick={() => setShowAllRows((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {showAllRows ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {showAllRows ? t('showLess') : `${t('showAll')} (${result.schedule.length})`}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-2 font-semibold">{t('colYear')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colNominal')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colAnnualGain')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colReal')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colAfterTax')}</th>
                <th className="py-2 pl-2 font-semibold text-right">{t('colCumGrowth')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {visibleSchedule.map((row) => (
                <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2 pr-2 font-bold text-slate-900 dark:text-white">{row.year}</td>
                  <td className="py-2 px-2 text-right font-bold text-emerald-600 dark:text-emerald-400">{fmtMoney(row.nominalBalance)}</td>
                  <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                    {row.annualGainNominal > 0 ? '+' : ''}
                    {fmtMoney(row.annualGainNominal)}
                  </td>
                  <td className="py-2 px-2 text-right font-semibold text-indigo-600 dark:text-indigo-400">{fmtMoney(row.realBalance)}</td>
                  <td className="py-2 px-2 text-right text-amber-600 dark:text-amber-400">{fmtMoney(row.afterTaxLiquidation)}</td>
                  <td className="py-2 pl-2 text-right font-semibold text-slate-900 dark:text-white">
                    {row.cumulativeGrowthPct >= 0 ? '+' : ''}
                    {fmtNum(row.cumulativeGrowthPct, 1)}%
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
