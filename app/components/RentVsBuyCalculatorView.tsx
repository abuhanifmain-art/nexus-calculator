'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_RVB_PRESETS,
  US_2026_SALT_CAP,
  US_2026_MORTGAGE_DEBT_CAP,
  calculateRentVsBuy,
  exportRentVsBuyCsv,
  localeToRvbRegion,
  type RegionCode,
  type RentVsBuyInput,
  type RvbMode,
  type UsFilingStatus,
} from '@/lib/utils/rentVsBuyEngine';
import {
  Home,
  Scale,
  Landmark,
  Activity,
  Download,
  Share2,
  Check,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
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

export function RentVsBuyCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('RentVsBuyCalculator');
  const defaultRegion = localeToRvbRegion(locale);

  const [input, setInput] = useState<RentVsBuyInput>(() => ({
    ...REGIONAL_RVB_PRESETS[defaultRegion].input,
  }));
  const [mode, setMode] = useState<RvbMode>('trajectory');
  const [showAllRows, setShowAllRows] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('hp') && !params.has('rent') && !params.has('reg')) return;
    const regParam = params.get('reg') as RegionCode | null;
    const base =
      regParam && regParam in REGIONAL_RVB_PRESETS
        ? REGIONAL_RVB_PRESETS[regParam].input
        : REGIONAL_RVB_PRESETS[defaultRegion].input;
    const fsParam = params.get('fs') as UsFilingStatus | null;

    const next: RentVsBuyInput = {
      ...base,
      homePrice: params.has('hp') ? parseNonNeg(params.get('hp')!, base.homePrice) : base.homePrice,
      downPaymentPct: params.has('dp') ? parseNonNeg(params.get('dp')!, base.downPaymentPct) : base.downPaymentPct,
      mortgageRatePct: params.has('rate') ? parseNonNeg(params.get('rate')!, base.mortgageRatePct) : base.mortgageRatePct,
      loanTermYears: params.has('term') ? parseNonNeg(params.get('term')!, base.loanTermYears) : base.loanTermYears,
      buyingClosingCostPct: params.has('bc') ? parseNonNeg(params.get('bc')!, base.buyingClosingCostPct) : base.buyingClosingCostPct,
      sellingClosingCostPct: params.has('sc') ? parseNonNeg(params.get('sc')!, base.sellingClosingCostPct) : base.sellingClosingCostPct,
      propertyTaxRatePct: params.has('pt') ? parseNonNeg(params.get('pt')!, base.propertyTaxRatePct) : base.propertyTaxRatePct,
      annualMaintenancePct: params.has('mt') ? parseNonNeg(params.get('mt')!, base.annualMaintenancePct) : base.annualMaintenancePct,
      monthlyHoaAndInsurance: params.has('hoa') ? parseNonNeg(params.get('hoa')!, base.monthlyHoaAndInsurance) : base.monthlyHoaAndInsurance,
      homeAppreciationPct: params.has('app') ? parseNonNeg(params.get('app')!, base.homeAppreciationPct) : base.homeAppreciationPct,
      monthlyRent: params.has('rent') ? parseNonNeg(params.get('rent')!, base.monthlyRent) : base.monthlyRent,
      rentGrowthPct: params.has('rg') ? parseNonNeg(params.get('rg')!, base.rentGrowthPct) : base.rentGrowthPct,
      investmentReturnPct: params.has('inv') ? parseNonNeg(params.get('inv')!, base.investmentReturnPct) : base.investmentReturnPct,
      investmentTaxRatePct: params.has('itax') ? parseNonNeg(params.get('itax')!, base.investmentTaxRatePct) : base.investmentTaxRatePct,
      holdingPeriodYears: params.has('yr') ? parseNonNeg(params.get('yr')!, base.holdingPeriodYears) : base.holdingPeriodYears,
      usFilingStatus:
        fsParam === 'married' || fsParam === 'single' || fsParam === 'hoh'
          ? fsParam
          : base.usFilingStatus,
    };
    const m = params.get('m') as RvbMode | null;
    if (m === 'trajectory' || m === 'unrecoverable' || m === 'regional' || m === 'stress') {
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

  const result = useMemo(() => calculateRentVsBuy(input), [input]);

  const updateField = <K extends keyof RentVsBuyInput>(key: K, val: RentVsBuyInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (region: RegionCode) => {
    setInput({ ...REGIONAL_RVB_PRESETS[region].input });
  };

  const handleReset = () => {
    setInput({ ...REGIONAL_RVB_PRESETS[defaultRegion].input });
    setMode('trajectory');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      hp: String(input.homePrice),
      dp: String(input.downPaymentPct),
      rate: String(input.mortgageRatePct),
      term: String(input.loanTermYears),
      bc: String(input.buyingClosingCostPct),
      sc: String(input.sellingClosingCostPct),
      pt: String(input.propertyTaxRatePct),
      mt: String(input.annualMaintenancePct),
      hoa: String(input.monthlyHoaAndInsurance),
      app: String(input.homeAppreciationPct),
      rent: String(input.monthlyRent),
      rg: String(input.rentGrowthPct),
      inv: String(input.investmentReturnPct),
      itax: String(input.investmentTaxRatePct),
      yr: String(input.holdingPeriodYears),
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
      t('colHomeValue'),
      t('colMortgageBal'),
      t('colBuyerNw'),
      t('colRenterNw'),
      t('colAdvantage'),
      t('colBuyOutflow'),
      t('colRentOutflow'),
      t('colCumBuyUnrec'),
      t('colCumRentUnrec'),
    ];
    const csv = exportRentVsBuyCsv(result.schedule, headers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `rent-vs-buy-${input.region.toLowerCase()}-2026.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // ── SVG 1: Buyer vs. Renter After-Tax Net-Worth Crossover Chart (30 yrs) ──
  const nwSvg = useMemo(() => {
    const W = 640;
    const H = 260;
    const padL = 62;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const rows = result.schedule;
    const maxVal = Math.max(
      ...rows.map((r) => Math.max(r.buyerNetWorthAfterTax, r.renterNetWorthAfterTax)),
      50000
    );

    const xOf = (yr: number) => padL + ((yr - 1) / 29) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

    const buyerPath = rows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(r.year).toFixed(1)} ${yOf(r.buyerNetWorthAfterTax).toFixed(1)}`)
      .join(' ');
    const renterPath = rows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(r.year).toFixed(1)} ${yOf(r.renterNetWorthAfterTax).toFixed(1)}`)
      .join(' ');

    const horizonX = xOf(result.holdingPeriodYears);
    const beX =
      result.breakevenYear !== null && result.breakevenYear <= 30
        ? xOf(result.breakevenYear)
        : null;
    let beY: number | null = null;
    if (result.breakevenYear !== null) {
      const idx = Math.min(29, Math.max(0, Math.round(result.breakevenYear) - 1));
      beY = yOf(rows[idx].buyerNetWorthAfterTax);
    }

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      val: maxVal * f,
      y: yOf(maxVal * f),
    }));
    const xTicks = [1, 5, 10, 15, 20, 25, 30];

    return { W, H, padL, padR, padT, padB, plotW, plotH, xOf, yOf, buyerPath, renterPath, horizonX, beX, beY, yTicks, xTicks };
  }, [result]);

  // ── SVG 2: Cumulative Unrecoverable Cost Comparison (30 yrs) ──
  const unrecSvg = useMemo(() => {
    const W = 640;
    const H = 220;
    const padL = 62;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const rows = result.schedule;
    const maxVal = Math.max(
      ...rows.map((r) => Math.max(r.cumBuyerUnrecoverable, r.cumRenterUnrecoverable)),
      25000
    );
    const xOf = (yr: number) => padL + ((yr - 1) / 29) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

    const buyPath = rows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(r.year).toFixed(1)} ${yOf(r.cumBuyerUnrecoverable).toFixed(1)}`)
      .join(' ');
    const rentPath = rows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(r.year).toFixed(1)} ${yOf(r.cumRenterUnrecoverable).toFixed(1)}`)
      .join(' ');

    const yTicks = [0, 0.33, 0.66, 1].map((f) => ({
      val: maxVal * f,
      y: yOf(maxVal * f),
    }));
    return { W, H, padL, padR, padT, padB, xOf, buyPath, rentPath, yTicks };
  }, [result]);

  const visibleSchedule = showAllRows ? result.schedule : result.schedule.slice(0, 12);

  const tabs: Array<{ id: RvbMode; label: string; icon: React.ReactNode }> = [
    { id: 'trajectory', label: t('tabTrajectory'), icon: <Home className="w-4 h-4" /> },
    { id: 'unrecoverable', label: t('tabUnrecoverable'), icon: <Scale className="w-4 h-4" /> },
    { id: 'regional', label: t('tabRegional'), icon: <Landmark className="w-4 h-4" /> },
    { id: 'stress', label: t('tabStress'), icon: <Activity className="w-4 h-4" /> },
  ];

  const getStressLabel = (id: 'base' | 'rate_plus_15' | 'flat_home_1pct' | 'stocks_plus_2') => {
    if (id === 'base') return t('stressBase');
    if (id === 'rate_plus_15') return t('stressRatesUp');
    if (id === 'flat_home_1pct') return t('stressFlatHome');
    return t('stressStocksUp');
  };

  return (
    <div className="space-y-6" data-calculator={calcDef?.slug || 'rent-vs-buy-calculator'}>
      {/* Regional 2026 Presets & Toolbar */}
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
                {REGIONAL_RVB_PRESETS[reg].label}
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
        {/* LEFT COLUMN: Inputs Panel */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Home className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t('inputsHeading')}
          </h2>

          {/* Home Price & Monthly Rent */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('homePrice')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={25000}
                step={5000}
                value={input.homePrice}
                onChange={(e) => updateField('homePrice', parseNonNeg(e.target.value, 25000))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('monthlyRent')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={100}
                step={50}
                value={input.monthlyRent}
                onChange={(e) => updateField('monthlyRent', parseNonNeg(e.target.value, 100))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Holding Horizon Slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('holdingHorizon')}
              </label>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {input.holdingPeriodYears} {t('yrsShort')}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={input.holdingPeriodYears}
              onChange={(e) => updateField('holdingPeriodYears', Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          {/* Mortgage Financing */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('downPaymentPct')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={input.downPaymentPct}
                onChange={(e) => updateField('downPaymentPct', parseNonNeg(e.target.value, 20))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('mortgageRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.1}
                value={input.mortgageRatePct}
                onChange={(e) => updateField('mortgageRatePct', parseNonNeg(e.target.value, 4))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('loanTerm')} ({t('yrsShort')})
              </label>
              <input
                type="number"
                min={5}
                max={40}
                step={1}
                value={input.loanTermYears}
                onChange={(e) => updateField('loanTermYears', parseNonNeg(e.target.value, 25))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Closing Costs & Ongoing Ownership */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('buyingClosing')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={25}
                step={0.1}
                value={input.buyingClosingCostPct}
                onChange={(e) => updateField('buyingClosingCostPct', parseNonNeg(e.target.value, 3))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('sellingClosing')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={15}
                step={0.1}
                value={input.sellingClosingCostPct}
                onChange={(e) => updateField('sellingClosingCostPct', parseNonNeg(e.target.value, 3))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('propertyTax')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={6}
                step={0.05}
                value={input.propertyTaxRatePct}
                onChange={(e) => updateField('propertyTaxRatePct', parseNonNeg(e.target.value, 0.5))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Maintenance, HOA/Insurance, Growth & ETF Return */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('maintenance')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={6}
                step={0.1}
                value={input.annualMaintenancePct}
                onChange={(e) => updateField('annualMaintenancePct', parseNonNeg(e.target.value, 1))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('hoaInsurance')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={25}
                value={input.monthlyHoaAndInsurance}
                onChange={(e) => updateField('monthlyHoaAndInsurance', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('homeAppreciation')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={15}
                step={0.25}
                value={input.homeAppreciationPct}
                onChange={(e) => updateField('homeAppreciationPct', parseNonNeg(e.target.value, 2.5))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('rentGrowth')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={12}
                step={0.25}
                value={input.rentGrowthPct}
                onChange={(e) => updateField('rentGrowthPct', parseNonNeg(e.target.value, 2.5))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('investmentReturn')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.25}
                value={input.investmentReturnPct}
                onChange={(e) => updateField('investmentReturnPct', parseNonNeg(e.target.value, 7))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('investmentTax')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={45}
                step={0.5}
                value={input.investmentTaxRatePct}
                onChange={(e) => updateField('investmentTaxRatePct', parseNonNeg(e.target.value, 18))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {input.region === 'US' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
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
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('marginalTaxRate')} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step={1}
                  value={input.marginalTaxRatePct}
                  onChange={(e) => updateField('marginalTaxRatePct', parseNonNeg(e.target.value, 24))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Verdict Banner, KPIs & Active Mode */}
        <div className="lg:col-span-7 space-y-5">
          {/* Headline Verdict & NYT-Style Equivalent Rent Banner */}
          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              result.winnerAtHorizon === 'buy'
                ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-emerald-500'
                : 'bg-gradient-to-br from-indigo-600 to-slate-800 text-white border-indigo-500'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/85">
                <CheckCircle2 className="w-4 h-4" />
                {t('verdictHorizonPrefix')} {result.holdingPeriodYears} {t('yrsShort')}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/15">
                {result.breakevenYear !== null
                  ? `${t('breakevenBadge')}: ${fmtNum(result.breakevenYear, 1)} ${t('yrsShort')}`
                  : t('neverBreakeven')}
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-extrabold mt-2">
              {result.winnerAtHorizon === 'buy' ? t('verdictBuyWins') : t('verdictRentWins')}{' '}
              <span>{fmtMoney(Math.abs(result.buyAdvantageAtHorizon))}</span>
            </div>
            <p className="text-xs sm:text-sm text-white/90 mt-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {t('eqRentThresholdPrefix')}{' '}
                <strong className="underline decoration-white/60">
                  {fmtMoney(result.equivalentBreakevenMonthlyRent)}/{t('moShort')}
                </strong>{' '}
                {t('eqRentThresholdSuffix')}
              </span>
            </p>
          </div>

          {/* 4 Hero KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiBuyerNw')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtCompact(result.buyerNetWorthAtHorizon)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {fmtMoney(result.buyerNetWorthAtHorizon)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiRenterNw')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {fmtCompact(result.renterNetWorthAtHorizon)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {fmtMoney(result.renterNetWorthAtHorizon)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiUpfrontCash')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtCompact(result.upfrontBuyCash)}
              </div>
              <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
                {t('closingShort')}: {fmtCompact(result.buyingClosingAmount)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiPriceToRent')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtNum(result.unrecoverable.priceToRentRatio, 1)}×
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t('userCostShort')}: {fmtNum(result.unrecoverable.effectiveRulePctOfHomePrice, 2)}%
              </div>
            </div>
          </div>

          {/* MODE 1: NET-WORTH CROSSOVER & UNRECOVERABLE TRAJECTORY */}
          {mode === 'trajectory' && (
            <div className="space-y-5">
              {/* SVG 1: After-Tax Net Worth Crossover */}
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('chartNetWorthTitle')}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {t('legendBuyer')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      {t('legendRenter')}
                    </span>
                  </div>
                </div>

                <svg
                  viewBox={`0 0 ${nwSvg.W} ${nwSvg.H}`}
                  className="w-full h-auto overflow-visible"
                  role="img"
                  aria-label={t('chartNetWorthTitle')}
                >
                  {nwSvg.yTicks.map((tick, idx) => (
                    <g key={idx}>
                      <line
                        x1={nwSvg.padL}
                        x2={nwSvg.W - nwSvg.padR}
                        y1={tick.y}
                        y2={tick.y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-800"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={nwSvg.padL - 8}
                        y={tick.y + 4}
                        textAnchor="end"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {fmtCompact(tick.val)}
                      </text>
                    </g>
                  ))}
                  {nwSvg.xTicks.map((yr) => (
                    <text
                      key={yr}
                      x={nwSvg.xOf(yr)}
                      y={nwSvg.H - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {yr}{t('yrShort')}
                    </text>
                  ))}

                  {/* Selected Holding Period Marker */}
                  <line
                    x1={nwSvg.horizonX}
                    x2={nwSvg.horizonX}
                    y1={nwSvg.padT}
                    y2={nwSvg.padT + nwSvg.plotH}
                    stroke="#94a3b8"
                    strokeWidth="1.25"
                    strokeDasharray="4 4"
                  />

                  <path d={nwSvg.renterPath} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
                  <path d={nwSvg.buyerPath} fill="none" stroke="#10b981" strokeWidth="2.75" strokeLinecap="round" />

                  {nwSvg.beX !== null && nwSvg.beY !== null && (
                    <g>
                      <circle cx={nwSvg.beX} cy={nwSvg.beY} r="5.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
                      <text
                        x={Math.min(nwSvg.W - 48, Math.max(nwSvg.padL + 36, nwSvg.beX))}
                        y={Math.max(14, nwSvg.beY - 10)}
                        textAnchor="middle"
                        className="fill-amber-600 dark:fill-amber-400 text-[10px] font-bold"
                      >
                        {fmtNum(result.breakevenYear!, 1)} {t('yrsShort')}
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              {/* SVG 2: Cumulative Unrecoverable Costs */}
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('chartUnrecTitle')}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      {t('legendBuySunk')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      {t('legendRentSunk')}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${unrecSvg.W} ${unrecSvg.H}`}
                  className="w-full h-auto overflow-visible"
                  role="img"
                  aria-label={t('chartUnrecTitle')}
                >
                  {unrecSvg.yTicks.map((tick, idx) => (
                    <g key={idx}>
                      <line
                        x1={unrecSvg.padL}
                        x2={unrecSvg.W - unrecSvg.padR}
                        y1={tick.y}
                        y2={tick.y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-800"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={unrecSvg.padL - 8}
                        y={tick.y + 4}
                        textAnchor="end"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {fmtCompact(tick.val)}
                      </text>
                    </g>
                  ))}
                  {[1, 5, 10, 15, 20, 25, 30].map((yr) => (
                    <text
                      key={yr}
                      x={unrecSvg.xOf(yr)}
                      y={unrecSvg.H - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {yr}{t('yrShort')}
                    </text>
                  ))}
                  <path d={unrecSvg.buyPath} fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
                  <path d={unrecSvg.rentPath} fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          )}

          {/* MODE 2: POTERBA USER COST & 5% RULE BREAKDOWN */}
          {mode === 'unrecoverable' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {t('unrecHeading')}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t('unrecSubtitle')}
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  {fmtNum(result.unrecoverable.effectiveRulePctOfHomePrice, 2)}% / {t('yrShort')}
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
                {[
                  [t('rowInterest'), result.unrecoverable.year1MortgageInterest, false],
                  [t('rowPmi'), result.unrecoverable.year1Pmi, false],
                  [t('rowPropTax'), result.unrecoverable.year1PropertyTax, false],
                  [t('rowMaint'), result.unrecoverable.year1Maintenance, false],
                  [t('rowHoaIns'), result.unrecoverable.year1HoaAndInsurance, false],
                  [t('rowAmortClosing'), result.unrecoverable.amortizedClosingPerYear, false],
                  [t('rowOppCost'), result.unrecoverable.opportunityCostDownPaymentYr1, false],
                  [t('rowAppreciationCredit'), -result.unrecoverable.expectedHomeAppreciationYr1, true],
                  [t('rowTaxShield'), -result.unrecoverable.year1TaxShield, true],
                ].map(([label, val, isCredit]) => (
                  <div key={String(label)} className="flex items-center justify-between py-2.5">
                    <span className="text-slate-600 dark:text-slate-300">{String(label)}</span>
                    <span
                      className={`font-semibold ${
                        isCredit
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {Number(val) < 0 ? '−' : '+'}
                      {fmtMoney(Math.abs(Number(val)))}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between py-3 font-bold text-slate-900 dark:text-white">
                  <span>{t('rowNetUserCost')}</span>
                  <span className="text-amber-600 dark:text-amber-400">
                    {fmtMoney(result.unrecoverable.netUnrecoverableBuyAnnual)}/{t('yrShort')}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 font-bold text-slate-900 dark:text-white">
                  <span>{t('rowAnnualRent')}</span>
                  <span className="text-indigo-600 dark:text-indigo-400">
                    {fmtMoney(result.unrecoverable.year1RentAnnual)}/{t('yrShort')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* MODE 3: 2026 REGIONAL CLOSING COSTS & TAX COMPARATOR */}
          {mode === 'regional' && (
            <div className="space-y-4">
              {input.region === 'US' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t('usObbbaTitle')}
                    </div>
                    <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                      {result.usItemizesYear1 ? t('usItemizesYes') : t('usItemizesNo')}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {fmtMoney(result.usYear1ItemizedTotal)} vs. {fmtMoney(result.usYear1StdDeduction)} · SALT ≤ {fmtMoney(US_2026_SALT_CAP)}
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t('usTaxShieldTitle')}
                    </div>
                    <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                      {fmtMoney(result.usYear1TaxShield)}/{t('yrShort')}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {t('usDebtCapNote')}: {fmtMoney(US_2026_MORTGAGE_DEBT_CAP)}
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                  {t('regionalTableHeading')} ({input.region} 2026)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  {t('regionalTableSubtitle')}
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">{t('colVariant')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colUpfrontCash')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colBreakeven')}</th>
                        <th className="py-2 pl-2 font-semibold text-right">{t('colAdvantage')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {result.regionalVariants.map((v) => (
                        <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">
                            {v.label}
                          </td>
                          <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">
                            {fmtMoney(v.upfrontCashNeeded)}
                          </td>
                          <td className="py-2.5 px-2 text-right font-semibold text-amber-600 dark:text-amber-400">
                            {v.breakevenYear !== null ? `${fmtNum(v.breakevenYear, 1)} ${t('yrsShort')}` : '30+'}
                          </td>
                          <td
                            className={`py-2.5 pl-2 text-right font-bold ${
                              v.advantageAtHorizon >= 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-indigo-600 dark:text-indigo-400'
                            }`}
                          >
                            {v.advantageAtHorizon >= 0 ? '+' : '−'}
                            {fmtMoney(Math.abs(v.advantageAtHorizon))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* MODE 4: STRESS TESTS & HORIZON MATRIX */}
          {mode === 'stress' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.stressScenarios.map((sc) => (
                  <div
                    key={sc.id}
                    className={`p-4 rounded-2xl border shadow-sm ${
                      sc.winner === 'buy'
                        ? 'bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-800/60'
                        : 'bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {getStressLabel(sc.id)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          sc.winner === 'buy'
                            ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
                            : 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300'
                        }`}
                      >
                        {sc.winner === 'buy' ? t('badgeBuy') : t('badgeRent')}
                      </span>
                    </div>
                    <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-1.5">
                      {sc.advantageAtHorizon >= 0 ? '+' : '−'}
                      {fmtMoney(Math.abs(sc.advantageAtHorizon))}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {t('breakevenBadge')}:{' '}
                      <strong>
                        {sc.breakevenYear !== null ? `${fmtNum(sc.breakevenYear, 1)} ${t('yrsShort')}` : '30+'}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                  {t('horizonMatrixHeading')}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-2 font-semibold">{t('colHorizon')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colBuyerNw')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colRenterNw')}</th>
                        <th className="py-2 pl-2 font-semibold text-right">{t('colAdvantage')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {result.horizonMatrix.map((h) => (
                        <tr
                          key={h.years}
                          className={
                            h.years === result.holdingPeriodYears
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/25 font-semibold'
                              : ''
                          }
                        >
                          <td className="py-2 pr-2 font-bold text-slate-900 dark:text-white">
                            {h.years} {t('yrsShort')}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-700 dark:text-slate-300">
                            {fmtMoney(h.buyerNetWorth)}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-700 dark:text-slate-300">
                            {fmtMoney(h.renterNetWorth)}
                          </td>
                          <td
                            className={`py-2 pl-2 text-right font-bold ${
                              h.buyAdvantage >= 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-indigo-600 dark:text-indigo-400'
                            }`}
                          >
                            {h.buyAdvantage >= 0 ? '+' : '−'}
                            {fmtMoney(Math.abs(h.buyAdvantage))}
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

      {/* Expandable 30-Year After-Tax Schedule Table */}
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
            {showAllRows ? t('showLess') : `${t('showAll')} (30)`}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-2 font-semibold">{t('colYear')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colHomeValue')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colMortgageBal')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colBuyerNw')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colRenterNw')}</th>
                <th className="py-2 pl-2 font-semibold text-right">{t('colAdvantage')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {visibleSchedule.map((row) => (
                <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2 pr-2 font-bold text-slate-900 dark:text-white">{row.year}</td>
                  <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                    {fmtMoney(row.homeValue)}
                  </td>
                  <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                    {fmtMoney(row.mortgageBalance)}
                  </td>
                  <td className="py-2 px-2 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                    {fmtMoney(row.buyerNetWorthAfterTax)}
                  </td>
                  <td className="py-2 px-2 text-right font-semibold text-indigo-700 dark:text-indigo-400">
                    {fmtMoney(row.renterNetWorthAfterTax)}
                  </td>
                  <td
                    className={`py-2 pl-2 text-right font-bold ${
                      row.buyAdvantage >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    {row.buyAdvantage >= 0 ? '+' : '−'}
                    {fmtMoney(Math.abs(row.buyAdvantage))}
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
