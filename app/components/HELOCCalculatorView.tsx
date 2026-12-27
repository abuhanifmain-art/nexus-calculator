'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_HELOC_PRESETS,
  calculateHeloc,
  exportHelocCsv,
  localeToHelocRegion,
  type HelocInput,
  type HelocMode,
  type HelocRegionCode,
} from '@/lib/utils/helocEngine';
import {
  Landmark,
  GitCompare,
  Activity,
  Table2,
  Download,
  Share2,
  Check,
  RotateCcw,
  AlertTriangle,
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

export function HELOCCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('HELOCCalculator');
  const defaultRegion = localeToHelocRegion(locale);

  const [input, setInput] = useState<HelocInput>(() => ({
    ...REGIONAL_HELOC_PRESETS[defaultRegion].input,
  }));
  const [mode, setMode] = useState<HelocMode>('payment');
  const [showAllRows, setShowAllRows] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('hv') && !params.has('dr') && !params.has('reg')) return;
    const regParam = params.get('reg') as HelocRegionCode | null;
    const base =
      regParam && regParam in REGIONAL_HELOC_PRESETS
        ? REGIONAL_HELOC_PRESETS[regParam].input
        : REGIONAL_HELOC_PRESETS[defaultRegion].input;

    const next: HelocInput = {
      ...base,
      homeValue: params.has('hv') ? parseNonNeg(params.get('hv')!, base.homeValue) : base.homeValue,
      mortgageBalance: params.has('mb') ? parseNonNeg(params.get('mb')!, base.mortgageBalance) : base.mortgageBalance,
      existingMortgageRatePct: params.has('mr') ? parseNonNeg(params.get('mr')!, base.existingMortgageRatePct) : base.existingMortgageRatePct,
      maxCltvPct: params.has('cltv') ? parseNonNeg(params.get('cltv')!, base.maxCltvPct) : base.maxCltvPct,
      drawAmount: params.has('dr') ? parseNonNeg(params.get('dr')!, base.drawAmount) : base.drawAmount,
      helocRatePct: params.has('hr') ? parseNonNeg(params.get('hr')!, base.helocRatePct) : base.helocRatePct,
      drawYears: params.has('dy') ? parseNonNeg(params.get('dy')!, base.drawYears) : base.drawYears,
      repaymentYears: params.has('ry') ? parseNonNeg(params.get('ry')!, base.repaymentYears) : base.repaymentYears,
      extraDrawMonthlyPrincipal: params.has('ex') ? parseNonNeg(params.get('ex')!, base.extraDrawMonthlyPrincipal) : base.extraDrawMonthlyPrincipal,
      fixedHeloanRatePct: params.has('fl') ? parseNonNeg(params.get('fl')!, base.fixedHeloanRatePct) : base.fixedHeloanRatePct,
      cashOutRefiRatePct: params.has('cr') ? parseNonNeg(params.get('cr')!, base.cashOutRefiRatePct) : base.cashOutRefiRatePct,
    };
    const m = params.get('m') as HelocMode | null;
    if (m === 'payment' || m === 'compare' || m === 'stress' || m === 'schedule') {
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
    (val: number, decimals = 1) =>
      new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const result = useMemo(() => calculateHeloc(input), [input]);

  const updateField = <K extends keyof HelocInput>(key: K, val: HelocInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (region: HelocRegionCode) => {
    setInput({ ...REGIONAL_HELOC_PRESETS[region].input });
  };

  const handleReset = () => {
    applyPreset(defaultRegion);
    setMode('payment');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      hv: String(input.homeValue),
      mb: String(input.mortgageBalance),
      mr: String(input.existingMortgageRatePct),
      cltv: String(input.maxCltvPct),
      dr: String(input.drawAmount),
      hr: String(input.helocRatePct),
      dy: String(input.drawYears),
      ry: String(input.repaymentYears),
      ex: String(input.extraDrawMonthlyPrincipal),
      fl: String(input.fixedHeloanRatePct),
      cr: String(input.cashOutRefiRatePct),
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
    const csv = exportHelocCsv(result.schedule, [
      t('colYear'),
      t('colPhase'),
      t('colMonthlyPmt'),
      t('colAnnualInt'),
      t('colAnnualPrin'),
      t('colEndBal'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `heloc-schedule-${input.region.toLowerCase()}-2026.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const getCompareLabel = (id: 'heloc' | 'heloan' | 'cashout') => {
    if (id === 'heloc') return t('optHeloc');
    if (id === 'heloan') return t('optHeloan');
    return t('optCashout');
  };

  // ── SVG 1: Balance Trajectory & Draw-to-Repayment Cliff ──
  const balSvg = useMemo(() => {
    const W = 640;
    const H = 225;
    const padL = 62;
    const padR = 18;
    const padT = 18;
    const padB = 32;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const pts = [
      { year: 0, bal: input.drawAmount },
      ...result.schedule.map((r) => ({ year: r.year, bal: r.endingBalance })),
    ];
    const maxYr = Math.max(1, pts[pts.length - 1]?.year ?? 1);
    const maxVal = Math.max(input.drawAmount, 1000) * 1.1;

    const xOf = (yr: number) => padL + (yr / maxYr) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

    const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.year).toFixed(1)} ${yOf(p.bal).toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L ${xOf(maxYr).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xOf(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
    const splitX = xOf(Math.min(maxYr, input.drawYears));

    const yTicks = [0, 0.5, 1].map((f) => ({ val: maxVal * f, y: yOf(maxVal * f) }));
    const step = maxYr <= 10 ? 2 : 5;
    const xTicks: number[] = [];
    for (let y = 0; y <= maxYr; y += step) xTicks.push(y);
    if (xTicks[xTicks.length - 1] !== maxYr) xTicks.push(maxYr);

    return { W, H, padL, padR, padT, padB, plotH, xOf, linePath, areaPath, splitX, yTicks, xTicks };
  }, [result.schedule, input.drawAmount, input.drawYears]);

  // ── SVG 2: Blended Total Interest & Fees Comparison Bar ──
  const cmpSvg = useMemo(() => {
    const W = 640;
    const H = 185;
    const padL = 148;
    const padR = 76;
    const padT = 16;
    const padB = 18;
    const plotW = W - padL - padR;

    const maxCost = Math.max(...result.comparison.map((c) => c.totalCombinedInterestAndFees), 1000) * 1.12;
    const rowH = (H - padT - padB) / result.comparison.length;

    const bars = result.comparison.map((c, i) => {
      const w = (Math.max(0, c.totalCombinedInterestAndFees) / maxCost) * plotW;
      const y = padT + i * rowH + 8;
      const color = c.id === 'heloan' ? '#10b981' : c.id === 'heloc' ? '#6366f1' : '#f43f5e';
      return { ...c, y, h: Math.max(22, rowH - 18), w: Math.max(6, w), color };
    });

    return { W, H, padL, bars };
  }, [result.comparison]);

  const visibleSchedule = showAllRows ? result.schedule : result.schedule.slice(0, 12);

  const tabs: Array<{ id: HelocMode; label: string; icon: React.ReactNode }> = [
    { id: 'payment', label: t('tabPayment'), icon: <Landmark className="w-4 h-4" /> },
    { id: 'compare', label: t('tabCompare'), icon: <GitCompare className="w-4 h-4" /> },
    { id: 'stress', label: t('tabStress'), icon: <Activity className="w-4 h-4" /> },
    { id: 'schedule', label: t('tabSchedule'), icon: <Table2 className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6" data-calculator={calcDef?.slug || 'heloc-calculator'}>
      {/* Regional Presets & Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            {t('regionLabel')}
          </span>
          {(['US', 'DE', 'FR', 'ES'] as HelocRegionCode[]).map((reg) => {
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
                {REGIONAL_HELOC_PRESETS[reg].label}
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
            <Landmark className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t('inputsHeading')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('homeValue')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={10000}
                step={10000}
                value={input.homeValue}
                onChange={(e) => updateField('homeValue', parseNonNeg(e.target.value, 10000))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('mortgageBalance')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                value={input.mortgageBalance}
                onChange={(e) => updateField('mortgageBalance', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('drawAmount')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                value={input.drawAmount}
                onChange={(e) => updateField('drawAmount', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('maxCltv')} (%)
              </label>
              <input
                type="number"
                min={50}
                max={95}
                step={5}
                value={input.maxCltvPct}
                onChange={(e) => updateField('maxCltvPct', parseNonNeg(e.target.value, 85))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('helocRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={25}
                step={0.1}
                value={input.helocRatePct}
                onChange={(e) => updateField('helocRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('extraDrawPrin')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={input.extraDrawMonthlyPrincipal}
                onChange={(e) => updateField('extraDrawMonthlyPrincipal', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('drawYears')} ({t('yrsShort')})
              </label>
              <input
                type="number"
                min={0}
                max={15}
                step={1}
                value={input.drawYears}
                onChange={(e) => updateField('drawYears', parseNonNeg(e.target.value, 10))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('repaymentYears')} ({t('yrsShort')})
              </label>
              <input
                type="number"
                min={1}
                max={30}
                step={1}
                value={input.repaymentYears}
                onChange={(e) => updateField('repaymentYears', parseNonNeg(e.target.value, 20))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('firstMortRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={15}
                step={0.1}
                value={input.existingMortgageRatePct}
                onChange={(e) => updateField('existingMortgageRatePct', parseNonNeg(e.target.value, 3.5))}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('fixedLoanRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.1}
                value={input.fixedHeloanRatePct}
                onChange={(e) => updateField('fixedHeloanRatePct', parseNonNeg(e.target.value, 7.5))}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('cashOutRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={15}
                step={0.1}
                value={input.cashOutRefiRatePct}
                onChange={(e) => updateField('cashOutRefiRatePct', parseNonNeg(e.target.value, 6.25))}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Hero KPIs & Active Mode */}
        <div className="lg:col-span-7 space-y-5">
          {/* 4 Hero KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-4 rounded-2xl shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                {t('kpiDrawPayment')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold mt-1">
                {fmtMoney(result.initialDrawMonthlyPayment)}
              </div>
              <div className="text-[11px] text-emerald-100 mt-0.5">
                {input.drawYears} {t('yrsShort')} ({t('interestOnlyShort')})
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiRepayPayment')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">
                {fmtMoney(result.repaymentMonthlyPayment)}
              </div>
              <div className="text-[11px] text-rose-600 dark:text-rose-400 mt-0.5">
                {result.paymentShockDollar >= 0 ? '+' : ''}
                {fmtNum(result.paymentShockPct, 1)}% {t('shockShort')}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiMaxLine')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {fmtCompact(result.maxBorrowableEquity)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t('cltvShort')}: {fmtNum(result.postDrawCltvPct, 1)}%
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiTotalInterest')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtCompact(result.totalHelocInterest)}
              </div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">
                {t('blendedShort')}: {fmtNum(result.blendedRateWithHelocPct, 2)}%
              </div>
            </div>
          </div>

          {/* CLTV Warning / Equity Status Banner */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl border text-xs ${
              result.exceedsMaxCltv
                ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {result.exceedsMaxCltv ? (
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="w-4 h-4" />
                {t('cltvWarning')} ({fmtMoney(result.maxBorrowableEquity)})
              </span>
            ) : (
              <span>
                <strong>{t('availCreditShort')}:</strong> {fmtMoney(result.remainingAvailableLine)} ·{' '}
                <strong>{t('drawIntShort')}:</strong> {fmtMoney(result.totalDrawInterest)}
              </span>
            )}
            {result.interestSavedByExtraPrincipal > 0 && (
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {t('extraSavedShort')}: {fmtMoney(result.interestSavedByExtraPrincipal)}
              </span>
            )}
          </div>

          {/* MODE 1: BALANCE & PAYMENT-SHOCK SVG */}
          {mode === 'payment' && (
            <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('chartBalTitle')}</h3>
                <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    {t('legendBalance')}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-0.5 bg-amber-500" />
                    {t('legendRepayStart')}
                  </span>
                </div>
              </div>
              <svg viewBox={`0 0 ${balSvg.W} ${balSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartBalTitle')}>
                {balSvg.yTicks.map((tk, i) => (
                  <g key={i}>
                    <line x1={balSvg.padL} x2={balSvg.W - balSvg.padR} y1={tk.y} y2={tk.y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                    <text x={balSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {fmtCompact(tk.val)}
                    </text>
                  </g>
                ))}
                {balSvg.xTicks.map((yr) => (
                  <text key={yr} x={balSvg.xOf(yr)} y={balSvg.H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                    {yr}{t('yrShort')}
                  </text>
                ))}
                <path d={balSvg.areaPath} fill="#10b981" fillOpacity="0.12" />
                <path d={balSvg.linePath} fill="none" stroke="#10b981" strokeWidth="2.75" strokeLinecap="round" />
                {input.drawYears > 0 && (
                  <line
                    x1={balSvg.splitX}
                    x2={balSvg.splitX}
                    y1={balSvg.padT}
                    y2={balSvg.padT + balSvg.plotH}
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                )}
              </svg>
            </div>
          )}

          {/* MODE 2: HELOC VS FIXED HELOAN VS CASH-OUT REFI COMPARISON */}
          {mode === 'compare' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{t('chartCmpTitle')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{t('cmpSubtitle')}</p>
                <svg viewBox={`0 0 ${cmpSvg.W} ${cmpSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartCmpTitle')}>
                  {cmpSvg.bars.map((b) => (
                    <g key={b.id}>
                      <text x={cmpSvg.padL - 10} y={b.y + b.h / 2 + 4} textAnchor="end" className="fill-slate-700 dark:fill-slate-300 text-xs font-bold">
                        {getCompareLabel(b.id)}
                      </text>
                      <rect x={cmpSvg.padL} y={b.y} width={b.w} height={b.h} rx={8} fill={b.color} />
                      <text x={cmpSvg.padL + b.w + 8} y={b.y + b.h / 2 + 4} className="fill-slate-900 dark:fill-white text-xs font-extrabold">
                        {fmtCompact(b.totalCombinedInterestAndFees)}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">{t('colOption')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colBlendedRate')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colCombinedPmt')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colAllIntFees')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colSaveVsRefi')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.comparison.map((c) => (
                      <tr key={c.id} className={c.id === 'heloan' ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''}>
                        <td className="py-2.5 pr-2 font-bold text-slate-900 dark:text-white">{getCompareLabel(c.id)}</td>
                        <td className="py-2.5 px-2 text-right font-semibold text-indigo-600 dark:text-indigo-400">{fmtNum(c.blendedRatePct, 2)}%</td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">
                          {fmtMoney(c.initialCombinedMonthly)}
                          {Math.abs(c.peakCombinedMonthly - c.initialCombinedMonthly) > 5 ? ` → ${fmtMoney(c.peakCombinedMonthly)}` : ''}
                        </td>
                        <td className="py-2.5 px-2 text-right font-bold text-slate-900 dark:text-white">{fmtMoney(c.totalCombinedInterestAndFees)}</td>
                        <td className={`py-2.5 pl-2 text-right font-extrabold ${c.savingsVsCashOut > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                          {c.savingsVsCashOut > 0 ? `+${fmtMoney(c.savingsVsCashOut)}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 3: VARIABLE PRIME RATE SHOCK STRESS TEST */}
          {mode === 'stress' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">{t('stressHeading')}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{t('stressSubtitle')}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">{t('colRate')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colShock')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('kpiDrawPayment')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('kpiRepayPayment')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('kpiTotalInterest')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.stressRows.map((s) => (
                      <tr key={s.deltaPct} className={s.deltaPct === 0 ? 'bg-indigo-50/50 dark:bg-indigo-950/20 font-semibold' : ''}>
                        <td className="py-2.5 pr-2 font-bold text-slate-900 dark:text-white">{fmtNum(s.ratePct, 2)}%</td>
                        <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-400">
                          {s.deltaPct > 0 ? '+' : ''}
                          {fmtNum(s.deltaPct, 1)}%
                        </td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">{fmtMoney(s.drawMonthlyPayment)}</td>
                        <td className="py-2.5 px-2 text-right font-bold text-rose-600 dark:text-rose-400">{fmtMoney(s.repaymentMonthlyPayment)}</td>
                        <td className="py-2.5 pl-2 text-right font-semibold text-slate-900 dark:text-white">{fmtMoney(s.totalHelocInterest)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 4: YEAR-BY-YEAR SCHEDULE TABLE */}
          {mode === 'schedule' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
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
                      <th className="py-2 px-2 font-semibold">{t('colPhase')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colMonthlyPmt')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colAnnualInt')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colAnnualPrin')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colEndBal')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {visibleSchedule.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2 pr-2 font-bold text-slate-900 dark:text-white">{row.year}</td>
                        <td className="py-2 px-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              row.phase === 'draw'
                                ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300'
                                : 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300'
                            }`}
                          >
                            {row.phase === 'draw' ? t('phaseDraw') : t('phaseRepay')}
                          </span>
                        </td>
                        <td className="py-2 px-2 text-right font-semibold text-slate-900 dark:text-white">{fmtMoney(row.monthlyPaymentEnd)}</td>
                        <td className="py-2 px-2 text-right text-rose-600 dark:text-rose-400">{fmtMoney(row.annualInterest)}</td>
                        <td className="py-2 px-2 text-right text-emerald-600 dark:text-emerald-400">{fmtMoney(row.annualPrincipal)}</td>
                        <td className="py-2 pl-2 text-right font-bold text-slate-900 dark:text-white">{fmtMoney(row.endingBalance)}</td>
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
