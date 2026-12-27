'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_ROI_PRESETS,
  calculateRoi,
  exportRoiCsv,
  localeToRoiRegion,
  type RoiInput,
  type RoiMode,
  type RoiRegionCode,
} from '@/lib/utils/roiEngine';
import {
  TrendingUp,
  Megaphone,
  GitCompare,
  BarChart3,
  Download,
  Share2,
  Check,
  RotateCcw,
  Calendar,
  Award,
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

export function RoiCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('RoiCalculator');
  const defaultRegion = localeToRoiRegion(locale);

  const [input, setInput] = useState<RoiInput>(() => ({
    ...REGIONAL_ROI_PRESETS[defaultRegion].input,
    projectB: { ...REGIONAL_ROI_PRESETS[defaultRegion].input.projectB },
    projectC: { ...REGIONAL_ROI_PRESETS[defaultRegion].input.projectC },
  }));
  const [mode, setMode] = useState<RoiMode>('investment');
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('init') && !params.has('reg') && !params.has('ad')) return;
    const regParam = params.get('reg') as RoiRegionCode | null;
    const base =
      regParam && regParam in REGIONAL_ROI_PRESETS
        ? REGIONAL_ROI_PRESETS[regParam].input
        : REGIONAL_ROI_PRESETS[defaultRegion].input;

    const next: RoiInput = {
      ...base,
      projectB: { ...base.projectB },
      projectC: { ...base.projectC },
      initialInvestment: params.has('init') ? parseNonNeg(params.get('init')!, base.initialInvestment) : base.initialInvestment,
      finalValue: params.has('fin') ? parseNonNeg(params.get('fin')!, base.finalValue) : base.finalValue,
      additionalCashFlows: params.has('cf') ? parseNonNeg(params.get('cf')!, base.additionalCashFlows) : base.additionalCashFlows,
      upfrontAndOngoingCosts: params.has('fee') ? parseNonNeg(params.get('fee')!, base.upfrontAndOngoingCosts) : base.upfrontAndOngoingCosts,
      holdingYears: params.has('yr') ? parseNonNeg(params.get('yr')!, base.holdingYears) : base.holdingYears,
      taxRatePct: params.has('tax') ? parseNonNeg(params.get('tax')!, base.taxRatePct) : base.taxRatePct,
      inflationRatePct: params.has('inf') ? parseNonNeg(params.get('inf')!, base.inflationRatePct) : base.inflationRatePct,
      adSpend: params.has('ad') ? parseNonNeg(params.get('ad')!, base.adSpend) : base.adSpend,
      attributedRevenue: params.has('rev') ? parseNonNeg(params.get('rev')!, base.attributedRevenue) : base.attributedRevenue,
      grossMarginPct: params.has('gm') ? parseNonNeg(params.get('gm')!, base.grossMarginPct) : base.grossMarginPct,
      marketingOverhead: params.has('ov') ? parseNonNeg(params.get('ov')!, base.marketingOverhead) : base.marketingOverhead,
      useDateRange: params.get('dt') === '1',
      startDate: params.get('sd') || base.startDate,
      endDate: params.get('ed') || base.endDate,
    };
    const m = params.get('m') as RoiMode | null;
    if (m === 'investment' || m === 'marketing' || m === 'compare' || m === 'waterfall') {
      setMode(m);
    }
    setInput(next);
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

  const result = useMemo(() => calculateRoi(input), [input]);

  const updateField = <K extends keyof RoiInput>(key: K, val: RoiInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const updateCompareProject = (
    proj: 'projectB' | 'projectC',
    field: 'cost' | 'returned' | 'years',
    val: number
  ) => {
    setInput((prev) => ({
      ...prev,
      [proj]: { ...prev[proj], [field]: val },
    }));
  };

  const applyPreset = (region: RoiRegionCode) => {
    const p = REGIONAL_ROI_PRESETS[region].input;
    setInput({
      ...p,
      projectB: { ...p.projectB },
      projectC: { ...p.projectC },
    });
  };

  const handleReset = () => {
    applyPreset(defaultRegion);
    setMode('investment');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      init: String(input.initialInvestment),
      fin: String(input.finalValue),
      cf: String(input.additionalCashFlows),
      fee: String(input.upfrontAndOngoingCosts),
      yr: String(input.holdingYears),
      tax: String(input.taxRatePct),
      inf: String(input.inflationRatePct),
      ad: String(input.adSpend),
      rev: String(input.attributedRevenue),
      gm: String(input.grossMarginPct),
      ov: String(input.marketingOverhead),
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
      // Ignore clipboard failure
    }
  };

  const handleDownloadCsv = () => {
    const csv = exportRoiCsv(result.comparison, [
      t('colProject'),
      t('colTotalCost'),
      t('colTotalReturn'),
      t('colHorizon'),
      t('colNetProfit'),
      t('colTotalRoi'),
      t('colAnnRoi'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `roi-comparison-${input.region.toLowerCase()}-2026.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const getWaterfallLabel = (id: 'invested' | 'grossGain' | 'fees' | 'tax' | 'inflation' | 'realNet') => {
    if (id === 'invested') return t('wfInvested');
    if (id === 'grossGain') return t('wfGrossGain');
    if (id === 'fees') return t('wfFees');
    if (id === 'tax') return t('wfTax');
    if (id === 'inflation') return t('wfInflation');
    return t('wfRealNet');
  };

  // ── SVG 1: Capital & Profit Waterfall Chart ──
  const wfSvg = useMemo(() => {
    const W = 640;
    const H = 225;
    const padL = 62;
    const padR = 16;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const steps = result.waterfall;
    const maxVal = Math.max(...steps.map((s) => Math.max(s.runningValue, s.amount, 0)), 1000) * 1.12;
    const yOf = (v: number) => padT + plotH - (Math.max(0, v) / maxVal) * plotH;
    const colW = plotW / steps.length;
    const barW = Math.min(58, colW * 0.62);

    const bars = steps.map((s, i) => {
      const prevRunning = i === 0 ? 0 : steps[i - 1].runningValue;
      const topVal = s.isDelta ? Math.max(prevRunning, s.runningValue) : Math.max(0, s.runningValue);
      const botVal = s.isDelta ? Math.min(prevRunning, s.runningValue) : 0;
      const x = padL + i * colW + (colW - barW) / 2;
      const y = yOf(topVal);
      const h = Math.max(3, yOf(botVal) - y);
      const color = !s.isDelta
        ? i === 0
          ? '#64748b'
          : '#10b981'
        : s.amount >= 0
        ? '#059669'
        : s.id === 'tax'
        ? '#f43f5e'
        : '#f59e0b';
      return { ...s, x, y, h, cx: x + barW / 2, color };
    });

    const yTicks = [0, 0.5, 1].map((f) => ({ val: maxVal * f, y: yOf(maxVal * f) }));
    return { W, H, padL, padR, padT, padB, barW, bars, yTicks };
  }, [result.waterfall]);

  // ── SVG 2: 3-Project Annualized ROI Bar Comparison ──
  const cmpSvg = useMemo(() => {
    const W = 640;
    const H = 190;
    const padL = 95;
    const padR = 64;
    const padT = 18;
    const padB = 20;
    const plotW = W - padL - padR;

    const maxPct = Math.max(...result.comparison.map((c) => Math.abs(c.annualizedRoiPct)), 10) * 1.15;
    const rowH = (H - padT - padB) / result.comparison.length;

    const bars = result.comparison.map((c, i) => {
      const w = (Math.max(0, c.annualizedRoiPct) / maxPct) * plotW;
      const y = padT + i * rowH + 8;
      return { ...c, y, h: Math.max(22, rowH - 18), w: Math.max(4, w) };
    });

    return { W, H, padL, bars };
  }, [result.comparison]);

  const tabs: Array<{ id: RoiMode; label: string; icon: React.ReactNode }> = [
    { id: 'investment', label: t('tabInvestment'), icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'marketing', label: t('tabMarketing'), icon: <Megaphone className="w-4 h-4" /> },
    { id: 'compare', label: t('tabCompare'), icon: <GitCompare className="w-4 h-4" /> },
    { id: 'waterfall', label: t('tabWaterfall'), icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6" data-calculator={calcDef?.slug || 'roi-calculator'}>
      {/* Regional Presets & Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            {t('regionLabel')}
          </span>
          {(['US', 'DE', 'FR', 'ES'] as RoiRegionCode[]).map((reg) => {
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
                {REGIONAL_ROI_PRESETS[reg].label}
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
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            {mode === 'marketing' ? (
              <Megaphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            )}
            {mode === 'marketing' ? t('mktInputsHeading') : t('inputsHeading')}
          </h2>

          {mode !== 'marketing' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('initialInvestment')} ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1000}
                    value={input.initialInvestment}
                    onChange={(e) => updateField('initialInvestment', parseNonNeg(e.target.value, 1))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('finalValue')} ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={input.finalValue}
                    onChange={(e) => updateField('finalValue', parseNonNeg(e.target.value, 0))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('additionalCashFlows')} ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={input.additionalCashFlows}
                    onChange={(e) => updateField('additionalCashFlows', parseNonNeg(e.target.value, 0))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('upfrontCosts')} ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={250}
                    value={input.upfrontAndOngoingCosts}
                    onChange={(e) => updateField('upfrontAndOngoingCosts', parseNonNeg(e.target.value, 0))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
                  />
                </div>
              </div>

              {/* Holding Period Toggle */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('holdingPeriod')} ({fmtNum(result.effectiveYears, 2)} {t('yrsShort')})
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
                    value={input.holdingYears}
                    onChange={(e) => updateField('holdingYears', parseNonNeg(e.target.value, 1))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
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

              {/* Tax, Inflation & Risk-Free Benchmark */}
              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('taxRate')} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={0.5}
                    value={input.taxRatePct}
                    onChange={(e) => updateField('taxRatePct', parseNonNeg(e.target.value, 0))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('inflationRate')} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    step={0.1}
                    value={input.inflationRatePct}
                    onChange={(e) => updateField('inflationRatePct', parseNonNeg(e.target.value, 0))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('riskFreeRate')} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    step={0.25}
                    value={input.riskFreeRatePct}
                    onChange={(e) => updateField('riskFreeRatePct', parseNonNeg(e.target.value, 0))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
                  />
                </div>
              </div>

              {/* Editable Option B & C in Compare Mode */}
              {mode === 'compare' && (
                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {(['projectB', 'projectC'] as const).map((key) => {
                    const p = input[key];
                    const lbl = key === 'projectB' ? t('optionBLabel') : t('optionCLabel');
                    return (
                      <div key={key} className="space-y-1.5">
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{lbl}</div>
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="number"
                            min={1}
                            value={p.cost}
                            onChange={(e) => updateCompareProject(key, 'cost', parseNonNeg(e.target.value, 1))}
                            placeholder={t('colTotalCost')}
                            className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                          />
                          <input
                            type="number"
                            min={0}
                            value={p.returned}
                            onChange={(e) => updateCompareProject(key, 'returned', parseNonNeg(e.target.value, 0))}
                            placeholder={t('colTotalReturn')}
                            className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                          />
                          <input
                            type="number"
                            min={0.1}
                            step={0.5}
                            value={p.years}
                            onChange={(e) => updateCompareProject(key, 'years', parseNonNeg(e.target.value, 1))}
                            placeholder={t('colHorizon')}
                            className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('adSpendLabel')} ({currencySymbol})
                </label>
                <input
                  type="number"
                  min={1}
                  step={500}
                  value={input.adSpend}
                  onChange={(e) => updateField('adSpend', parseNonNeg(e.target.value, 1))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('revenueLabel')} ({currencySymbol})
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={input.attributedRevenue}
                  onChange={(e) => updateField('attributedRevenue', parseNonNeg(e.target.value, 0))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('grossMarginLabel')} (%)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={input.grossMarginPct}
                  onChange={(e) => updateField('grossMarginPct', parseNonNeg(e.target.value, 50))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('overheadLabel')} ({currencySymbol})
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={input.marketingOverhead}
                  onChange={(e) => updateField('marketingOverhead', parseNonNeg(e.target.value, 0))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
                />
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
                {t('kpiTotalRoi')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold mt-1">
                {result.preTaxRoiPct >= 0 ? '+' : ''}
                {fmtNum(result.preTaxRoiPct, 2)}%
              </div>
              <div className="text-[11px] text-emerald-100 mt-0.5">
                {fmtMoney(result.preTaxNetProfit)} ({fmtNum(result.moic, 2)}×)
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiAnnRoi')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {fmtNum(result.annualizedPreTaxRoiPct, 2)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t('alphaShort')}: {result.excessAlphaAnnualPct >= 0 ? '+' : ''}
                {fmtNum(result.excessAlphaAnnualPct, 2)}%
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiAfterTaxRoi')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtNum(result.afterTaxRoiPct, 2)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t('taxShort')}: {fmtCompact(result.taxPaid)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiRealAfterTax')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtNum(result.realAfterTaxRoiPct, 2)}%
              </div>
              <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
                {t('paybackShort')}: {result.paybackYears !== null ? `${fmtNum(result.paybackYears, 2)} ${t('yrsShort')}` : '—'}
              </div>
            </div>
          </div>

          {/* MODE 1: INVESTMENT SUMMARY + WATERFALL SVG */}
          {(mode === 'investment' || mode === 'waterfall') && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{t('chartWfTitle')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{t('chartWfSubtitle')}</p>
                <svg viewBox={`0 0 ${wfSvg.W} ${wfSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartWfTitle')}>
                  {wfSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line x1={wfSvg.padL} x2={wfSvg.W - wfSvg.padR} y1={tk.y} y2={tk.y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                      <text x={wfSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {fmtCompact(tk.val)}
                      </text>
                    </g>
                  ))}
                  {wfSvg.bars.map((b) => (
                    <g key={b.id}>
                      <rect x={b.x} y={b.y} width={wfSvg.barW} height={b.h} rx={6} fill={b.color} />
                      <text x={b.cx} y={b.y - 5} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
                        {b.isDelta && b.amount > 0 ? '+' : ''}
                        {fmtCompact(b.amount)}
                      </text>
                      <text x={b.cx} y={wfSvg.H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {getWaterfallLabel(b.id)}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('cardAfterTaxProfit')}</div>
                  <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{fmtMoney(result.afterTaxNetProfit)}</div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">{fmtNum(result.annualizedAfterTaxRoiPct, 2)}% p.a.</div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('cardRealSpendable')}</div>
                  <div className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">{fmtMoney(result.realAfterTaxEndingTotal)}</div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">{fmtNum(result.realAnnualizedAfterTaxRoiPct, 2)}% p.a.</div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('cardAlphaVsRf')}</div>
                  <div className={`text-lg font-extrabold mt-1 ${result.excessAlphaProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {result.excessAlphaProfit >= 0 ? '+' : ''}
                    {fmtMoney(result.excessAlphaProfit)}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">{t('rfBaseline')}: {fmtMoney(result.riskFreeProfit)}</div>
                </div>
              </div>
            </div>
          )}

          {/* MODE 2: MARKETING ROAS VS TRUE NET PROFIT ROI */}
          {mode === 'marketing' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('mktHeading')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('mktSubtitle')}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('mktRoas')}</div>
                  <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">{fmtNum(result.marketing.roas, 2)}×</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t('mktNaiveRoi')}: {fmtNum(result.marketing.naiveRoasRoiPct, 0)}%</div>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{t('mktTrueRoi')}</div>
                  <div className={`text-xl font-extrabold mt-1 ${result.marketing.isProfitable ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {result.marketing.trueMarketingRoiPct >= 0 ? '+' : ''}
                    {fmtNum(result.marketing.trueMarketingRoiPct, 2)}%
                  </div>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5">{fmtMoney(result.marketing.trueNetProfit)}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('mktBeRoas')}</div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{fmtNum(result.marketing.breakEvenRoas, 2)}×</div>
                  <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">{t('mktFullBe')}: {fmtNum(result.marketing.fullBreakEvenRoas, 2)}×</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('mktGrossProfit')}</div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">{fmtMoney(result.marketing.grossProfit)}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t('mktAllCost')}: {fmtMoney(result.marketing.totalMarketingCost)}</div>
                </div>
              </div>
            </div>
          )}

          {/* MODE 3: 3-PROJECT COMPARISON SVG + TABLE */}
          {mode === 'compare' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">{t('chartCmpTitle')}</h3>
                <svg viewBox={`0 0 ${cmpSvg.W} ${cmpSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartCmpTitle')}>
                  {cmpSvg.bars.map((b) => (
                    <g key={b.id}>
                      <text x={cmpSvg.padL - 10} y={b.y + b.h / 2 + 4} textAnchor="end" className="fill-slate-700 dark:fill-slate-300 text-xs font-bold">
                        {t('optionWord')} {b.id} ({fmtNum(b.years, 1)}{t('yrsShort')})
                      </text>
                      <rect
                        x={cmpSvg.padL}
                        y={b.y}
                        width={b.w}
                        height={b.h}
                        rx={8}
                        fill={b.isTopAnnualized ? '#10b981' : '#6366f1'}
                      />
                      <text x={cmpSvg.padL + b.w + 8} y={b.y + b.h / 2 + 4} className="fill-slate-900 dark:fill-white text-xs font-extrabold">
                        {fmtNum(b.annualizedRoiPct, 2)}%
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">{t('colProject')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colTotalCost')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colNetProfit')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colTotalRoi')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colAnnRoi')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('paybackShort')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.comparison.map((row) => (
                      <tr key={row.id} className={row.isTopAnnualized ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''}>
                        <td className="py-2.5 pr-2 font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{t('optionWord')} {row.id}</span>
                          {row.isTopAnnualized && <Award className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                        </td>
                        <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-400">{fmtMoney(row.totalCost)}</td>
                        <td className="py-2.5 px-2 text-right font-semibold text-slate-900 dark:text-white">{fmtMoney(row.netProfit)}</td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">{fmtNum(row.totalRoiPct, 1)}%</td>
                        <td className="py-2.5 px-2 text-right font-extrabold text-emerald-600 dark:text-emerald-400">{fmtNum(row.annualizedRoiPct, 2)}%</td>
                        <td className="py-2.5 pl-2 text-right text-slate-600 dark:text-slate-400">
                          {row.paybackYears !== null ? `${fmtNum(row.paybackYears, 2)} ${t('yrsShort')}` : '—'}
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
