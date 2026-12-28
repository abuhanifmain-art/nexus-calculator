'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_MORTGAGE_PRESETS,
  calculateMortgage,
  exportMortgageCsv,
  localeToMortgageRegion,
  type MortgageInput,
  type MortgageMode,
  type MortgageRegionCode,
} from '@/lib/utils/mortgageEngine';
import {
  Home,
  GitCompare,
  Zap,
  Table2,
  Download,
  Share2,
  Check,
  RotateCcw,
  ShieldCheck,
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

function clonePreset(region: MortgageRegionCode): MortgageInput {
  return { ...REGIONAL_MORTGAGE_PRESETS[region].input };
}

export function MortgageCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('MortgageCalculator');
  const defaultRegion = localeToMortgageRegion(locale);

  const [input, setInput] = useState<MortgageInput>(() => {
    const base = clonePreset(defaultRegion);
    const dv = calcDef?.defaultValues;
    if (dv && Object.keys(dv).length > 0) {
      const hp = Number(dv.homePrice ?? base.homePrice);
      const dpRaw = dv.downPayment !== undefined ? Number(dv.downPayment) : null;
      const dpPct =
        dpRaw !== null && hp > 0
          ? dpRaw <= 100
            ? dpRaw
            : Math.min(95, Math.max(0, (dpRaw / hp) * 100))
          : base.downPaymentPct;
      return {
        ...base,
        homePrice: hp,
        downPaymentPct: Number(dpPct.toFixed(1)),
        loanTermYears: Number(dv.loanTerm ?? base.loanTermYears),
        interestRatePct: Number(dv.interestRate ?? base.interestRatePct),
        hoaMonthly: Number(dv.hoaFees ?? base.hoaMonthly),
        pmiRatePct:
          calcDef?.slug === 'va-loan-calculator' ? 0 : base.pmiRatePct,
      };
    }
    return base;
  });
  const [mode, setMode] = useState<MortgageMode>('payment');
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('reg') && !params.has('hp') && !params.has('r')) return;
    const regParam = params.get('reg') as MortgageRegionCode | null;
    const base =
      regParam && regParam in REGIONAL_MORTGAGE_PRESETS
        ? clonePreset(regParam)
        : clonePreset(defaultRegion);

    setInput({
      ...base,
      homePrice: params.has('hp') ? parseNonNeg(params.get('hp')!, base.homePrice) : base.homePrice,
      downPaymentPct: params.has('dp') ? Math.min(95, parseNonNeg(params.get('dp')!, base.downPaymentPct)) : base.downPaymentPct,
      interestRatePct: params.has('r') ? parseNonNeg(params.get('r')!, base.interestRatePct) : base.interestRatePct,
      loanTermYears: params.has('t') ? Math.max(5, Math.min(40, parseNonNeg(params.get('t')!, base.loanTermYears))) : base.loanTermYears,
      extraMonthly: params.has('ex') ? parseNonNeg(params.get('ex')!, base.extraMonthly) : base.extraMonthly,
      extraAnnual: params.has('ea') ? parseNonNeg(params.get('ea')!, base.extraAnnual) : base.extraAnnual,
      biweeklyEnabled: params.get('bw') === '1',
    });
    const m = params.get('m') as MortgageMode | null;
    if (m === 'payment' || m === 'compare' || m === 'payoff' || m === 'schedule') {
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
    (val: number, decimals = 1) =>
      new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const result = useMemo(() => calculateMortgage(input), [input]);

  const updateField = <K extends keyof MortgageInput>(key: K, val: MortgageInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const handleReset = () => {
    setInput(clonePreset(defaultRegion));
    setMode('payment');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      hp: String(input.homePrice),
      dp: String(input.downPaymentPct),
      r: String(input.interestRatePct),
      t: String(input.loanTermYears),
      ex: String(input.extraMonthly),
      ea: String(input.extraAnnual),
      bw: input.biweeklyEnabled ? '1' : '0',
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
    const csv = exportMortgageCsv(result, [
      t('colYear'),
      t('colAnnualPrincipal'),
      t('colAnnualInterest'),
      t('colCumInterest'),
      t('colEndBalance'),
      t('colHomeEquity'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mortgage-amortization-${input.region.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG 1: Monthly PITI Composition Donut
  const donutR = 62;
  const donutC = 2 * Math.PI * donutR;
  const denom = Math.max(1, result.totalMonthlyPayment);
  const piLen = (result.monthlyPI / denom) * donutC;
  const taxLen = (result.monthlyPropertyTax / denom) * donutC;
  const insLen = (result.monthlyInsurance / denom) * donutC;
  const pmiLen = (result.monthlyPmiInitial / denom) * donutC;
  const hoaLen = (result.monthlyHoa / denom) * donutC;

  // SVG 2: Amortization Balance & Home Equity Trajectory
  const chartW = 560;
  const chartH = 215;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const maxY = Math.max(1, input.homePrice);
  const maxYear = Math.max(1, input.loanTermYears);
  const sx = (yr: number) => padL + (yr / maxYear) * plotW;
  const sy = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

  const baseBalancePath = useMemo(
    () =>
      result.schedule
        .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sx(r.year).toFixed(1)},${sy(r.endBalanceBase).toFixed(1)}`)
        .join(' '),
    [result.schedule, maxY, maxYear]
  );

  const accelBalancePath = useMemo(
    () =>
      result.schedule
        .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sx(r.year).toFixed(1)},${sy(r.endBalanceAccel).toFixed(1)}`)
        .join(' '),
    [result.schedule, maxY, maxYear]
  );

  const equityAreaPath = useMemo(() => {
    if (result.schedule.length === 0) return '';
    const pts = result.schedule.map((r) => `${sx(r.year).toFixed(1)},${sy(r.homeEquityBase).toFixed(1)}`);
    return `M ${padL},${padT + plotH} L ${pts.join(' L ')} L ${sx(maxYear).toFixed(1)},${padT + plotH} Z`;
  }, [result.schedule, maxY, maxYear]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTickYears = Array.from(
    new Set([0, Math.round(maxYear * 0.25), Math.round(maxYear * 0.5), Math.round(maxYear * 0.75), maxYear])
  );

  const headingTitle = calcDef?.title || t('title');
  const headingDesc = calcDef?.description || t('description');

  const regionButtons: { code: MortgageRegionCode; label: string }[] = [
    { code: 'US', label: t('regionUS') },
    { code: 'DE', label: t('regionDE') },
    { code: 'FR', label: t('regionFR') },
    { code: 'ES', label: t('regionES') },
  ];

  const modeTabs: { id: MortgageMode; label: string; icon: React.ReactNode }[] = [
    { id: 'payment', label: t('tabPayment'), icon: <Home className="w-4 h-4" /> },
    { id: 'compare', label: t('tabCompare'), icon: <GitCompare className="w-4 h-4" /> },
    { id: 'payoff', label: t('tabPayoff'), icon: <Zap className="w-4 h-4" /> },
    { id: 'schedule', label: t('tabSchedule'), icon: <Table2 className="w-4 h-4" /> },
  ];

  const incomeGuideAnnual =
    input.region === 'US' ? result.requiredAnnualIncome28 : result.requiredAnnualIncome35;

  return (
    <div
      className="w-full rounded-3xl bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-2xl overflow-hidden"
      aria-label={headingTitle}
    >
      {/* Top Bar */}
      <div className="px-5 py-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            {t('badge')}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
            {t('ltvBadge')}: {fmtNum(result.ltvPct, 1)}%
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
        {/* LEFT COLUMN: Inputs */}
        <div className="lg:col-span-4 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 space-y-4 bg-slate-50/50 dark:bg-slate-900/30">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t('homePriceLabel')}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                {currencySymbol}
              </span>
              <input
                type="number"
                min={10000}
                step={5000}
                value={input.homePrice}
                onChange={(e) => updateField('homePrice', parseNonNeg(e.target.value, 10000))}
                className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('downPaymentLabel')} ({fmtMoney(result.downPaymentAmount)})
              </label>
              <input
                type="number"
                min={0}
                max={95}
                step={1}
                value={input.downPaymentPct}
                onChange={(e) =>
                  updateField('downPaymentPct', Math.min(95, parseNonNeg(e.target.value, 0)))
                }
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-sky-700 dark:text-sky-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('interestRateLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.05}
                value={input.interestRatePct}
                onChange={(e) => updateField('interestRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-emerald-700 dark:text-emerald-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('loanTermLabel')}
              </label>
              <select
                value={input.loanTermYears}
                onChange={(e) => updateField('loanTermYears', Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                {[10, 15, 20, 25, 30, 35, 40].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr} {t('yearsShort')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('propertyTaxLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={10}
                step={0.05}
                value={input.propertyTaxRatePct}
                onChange={(e) => updateField('propertyTaxRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('insuranceLabel')}
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={input.annualInsurance}
                onChange={(e) => updateField('annualInsurance', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('hoaLabel')}
              </label>
              <input
                type="number"
                min={0}
                step={25}
                value={input.hoaMonthly}
                onChange={(e) => updateField('hoaMonthly', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('pmiLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={3}
                step={0.05}
                value={input.pmiRatePct}
                onChange={(e) => updateField('pmiRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-rose-700 dark:text-rose-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('closingCostsLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.5}
                value={input.closingCostsPct}
                onChange={(e) => updateField('closingCostsPct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-amber-700 dark:text-amber-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Extra Payoff Controls */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('extraMonthlyLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={input.extraMonthly}
                  onChange={(e) => updateField('extraMonthly', parseNonNeg(e.target.value, 0))}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-emerald-700 dark:text-emerald-300 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('extraAnnualLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={input.extraAnnual}
                  onChange={(e) => updateField('extraAnnual', parseNonNeg(e.target.value, 0))}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-emerald-700 dark:text-emerald-300 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={input.biweeklyEnabled}
                onChange={(e) => updateField('biweeklyEnabled', e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-emerald-600 focus:ring-emerald-500"
              />
              {t('biweeklyLabel')}
            </label>
          </div>
        </div>

        {/* RIGHT COLUMN: KPIs, Mode Tabs & Inline SVGs */}
        <div className="lg:col-span-8 p-5 sm:p-6 space-y-5 bg-white dark:bg-slate-950">
          {/* 4-Card KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiMonthlyPiti')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtMoney(result.totalMonthlyPayment)}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">{t('perMonth')}</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiPrincipalInterest')}: {fmtMoney(result.monthlyPI)}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiLoanAmount')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                {fmtMoney(result.loanAmount)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiTotalInterest')}: {fmtCompact(result.totalInterestBase)}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiCashToClose')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-300 mt-1">
                {fmtMoney(result.cashToClose)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('closingCostsShort')}: {fmtCompact(result.closingCostsAmount)}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiIncomeGuide')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">
                {fmtMoney(incomeGuideAnnual)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('perYear')} ({input.region === 'US' ? '28%' : '35%'})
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

          {/* TAB 1: PAYMENT BREAKDOWN & AMORTIZATION CURVE */}
          {mode === 'payment' && (
            <div className="space-y-5">
              {/* SVG 1: Monthly PITI Donut */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-5 flex justify-center">
                  <svg
                    viewBox="0 0 180 180"
                    className="w-40 h-40"
                    role="img"
                    aria-label={t('donutTitle')}
                  >
                    <g transform="rotate(-90 90 90)">
                      <circle cx={90} cy={90} r={donutR} fill="none" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth={22} />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#8b5cf6"
                        strokeWidth={22}
                        strokeDasharray={`${hoaLen} ${donutC}`}
                        strokeDashoffset={-(piLen + taxLen + insLen + pmiLen)}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#f43f5e"
                        strokeWidth={22}
                        strokeDasharray={`${pmiLen} ${donutC}`}
                        strokeDashoffset={-(piLen + taxLen + insLen)}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={22}
                        strokeDasharray={`${insLen} ${donutC}`}
                        strokeDashoffset={-(piLen + taxLen)}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#0ea5e9"
                        strokeWidth={22}
                        strokeDasharray={`${taxLen} ${donutC}`}
                        strokeDashoffset={-piLen}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth={22}
                        strokeDasharray={`${piLen} ${donutC}`}
                        strokeDashoffset={0}
                      />
                    </g>
                    <text x={90} y={86} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100" fontSize={16} fontWeight={800}>
                      {fmtMoney(result.totalMonthlyPayment)}
                    </text>
                    <text x={90} y={104} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize={10}>
                      {t('perMonth')}
                    </text>
                  </svg>
                </div>

                <div className="sm:col-span-7 space-y-2 text-xs sm:text-sm">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    {t('donutTitle')}
                  </h4>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {t('slicePI')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{fmtMoney(result.monthlyPI)}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                      {t('sliceTax')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{fmtMoney(result.monthlyPropertyTax)}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      {t('sliceInsurance')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{fmtMoney(result.monthlyInsurance)}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      {t('slicePmi')}
                      {result.pmiDropMonthBase && (
                        <span className="text-[10px] text-rose-600 dark:text-rose-300">
                          ({t('pmiAutoDropNote')} {Math.round(result.pmiDropMonthBase)} {t('monthsShort')})
                        </span>
                      )}
                    </span>
                    <span className="font-bold text-rose-600 dark:text-rose-300">{fmtMoney(result.monthlyPmiInitial)}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
                      {t('sliceHoa')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{fmtMoney(result.monthlyHoa)}</span>
                  </div>
                </div>
              </div>

              {/* SVG 2: Amortization Balance vs Home Equity Chart */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {t('chartTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/50" />
                      {t('legendEquity')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t-2 border-sky-500" />
                      {t('legendBaseBalance')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t-2 border-dashed border-amber-500" />
                      {t('legendAccelBalance')}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('chartTitle')}
                >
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
                  <path d={equityAreaPath} fill="#10b981" fillOpacity={0.22} />
                  <path d={baseBalancePath} fill="none" stroke="#0ea5e9" strokeWidth={2.5} />
                  {result.hasAcceleration && (
                    <path
                      d={accelBalancePath}
                      fill="none"
                      stroke="#d97706"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                    />
                  )}
                  {xTickYears.map((yr) => (
                    <text key={yr} x={sx(yr)} y={chartH - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize={10}>
                      {t('yearPrefix')} {yr}
                    </text>
                  ))}
                </svg>
              </div>
            </div>
          )}

          {/* TAB 2: 15 / 20 / 30-YR TERM & RATE STRESS COMPARE */}
          {mode === 'compare' && (
            <div className="space-y-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('compareTermTitle')}</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                        <th className="py-2 pr-2">{t('colTerm')}</th>
                        <th className="py-2 px-2 text-right">{t('colMonthlyPI')}</th>
                        <th className="py-2 px-2 text-right">{t('colMonthlyPiti')}</th>
                        <th className="py-2 px-2 text-right">{t('colTotalInterest')}</th>
                        <th className="py-2 pl-2 text-right">{t('colVs30Yr')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                      {result.termComparison.map((row) => (
                        <tr
                          key={row.termYears}
                          className={row.termYears === input.loanTermYears ? 'bg-emerald-50 dark:bg-emerald-500/10' : ''}
                        >
                          <td className="py-2.5 pr-2 font-semibold text-slate-900 dark:text-slate-100">
                            {row.termYears} {t('yearsShort')}
                          </td>
                          <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-200">{fmtMoney(row.monthlyPI)}</td>
                          <td className="py-2.5 px-2 text-right font-bold text-sky-600 dark:text-sky-300">
                            {fmtMoney(row.totalMonthlyPiti)}
                          </td>
                          <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-300">
                            {fmtMoney(row.totalInterest)}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                            {row.interestDeltaVs30 === 0 ? '—' : fmtMoney(row.interestDeltaVs30)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('stressTitle')}</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                        <th className="py-2 pr-2">{t('colRate')}</th>
                        <th className="py-2 px-2 text-right">{t('colMonthlyPI')}</th>
                        <th className="py-2 px-2 text-right">{t('colMonthlyPiti')}</th>
                        <th className="py-2 pl-2 text-right">{t('colTotalInterest')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                      {result.rateStress.map((row) => (
                        <tr key={row.offsetPct} className={row.offsetPct === 0 ? 'bg-slate-100/80 dark:bg-slate-800/50' : ''}>
                          <td className="py-2.5 pr-2 font-semibold text-slate-900 dark:text-slate-100">
                            {fmtNum(row.ratePct, 2)}%
                          </td>
                          <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-200">{fmtMoney(row.monthlyPI)}</td>
                          <td className="py-2.5 px-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                            {fmtMoney(row.totalMonthlyPiti)}
                          </td>
                          <td className="py-2.5 pl-2 text-right text-amber-600 dark:text-amber-300">
                            {fmtMoney(row.totalInterest)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PAYOFF ACCELERATION & BIWEEKLY SAVINGS */}
          {mode === 'payoff' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('payoffTitle')}</h4>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                    result.hasAcceleration
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                      : 'bg-white text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                  }`}
                >
                  {result.hasAcceleration ? t('payoffActiveBadge') : t('payoffBaseBadge')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-emerald-200 dark:border-emerald-500/30">
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {t('payoffInterestSaved')}
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                    {fmtMoney(result.interestSaved)}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-sky-200 dark:border-sky-500/30">
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">{t('payoffTimeSaved')}</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                    {result.monthsSaved} {t('monthsShort')}{' '}
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      ({fmtNum(result.monthsSaved / 12, 1)} {t('yearsShort')})
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 space-y-1.5">
                <div className="text-xs font-bold text-amber-800 dark:text-amber-300">{t('payoffBiweeklyTitle')}</div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {t('payoffBiweeklyDesc')}:{' '}
                  <strong className="text-emerald-700 dark:text-emerald-300">{fmtMoney(result.biweeklyInterestSaved)}</strong>{' '}
                  / <strong className="text-sky-700 dark:text-sky-300">{result.biweeklyMonthsSaved} {t('monthsShort')}</strong>
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: YEAR-BY-YEAR AMORTIZATION SCHEDULE */}
          {mode === 'schedule' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('scheduleTitle')}</h4>
              <div className="max-h-96 overflow-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900">
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                      <th className="py-2 pr-2">{t('colYear')}</th>
                      <th className="py-2 px-2 text-right">{t('colAnnualPrincipal')}</th>
                      <th className="py-2 px-2 text-right">{t('colAnnualInterest')}</th>
                      <th className="py-2 px-2 text-right">{t('colCumInterest')}</th>
                      <th className="py-2 px-2 text-right">{t('colEndBalance')}</th>
                      <th className="py-2 pl-2 text-right">{t('colHomeEquity')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                    {result.schedule.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-100/70 dark:hover:bg-slate-800/40">
                        <td className="py-2 pr-2 font-semibold text-slate-700 dark:text-slate-300">{row.year}</td>
                        <td className="py-2 px-2 text-right text-emerald-600 dark:text-emerald-400">
                          {fmtMoney(row.annualPrincipal)}
                        </td>
                        <td className="py-2 px-2 text-right text-amber-600 dark:text-amber-300">
                          {fmtMoney(row.annualInterest)}
                        </td>
                        <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-300">
                          {fmtMoney(row.cumulativeInterest)}
                        </td>
                        <td className="py-2 px-2 text-right font-bold text-sky-600 dark:text-sky-300">
                          {fmtMoney(row.endBalanceBase)}
                        </td>
                        <td className="py-2 pl-2 text-right text-slate-900 dark:text-slate-100">
                          {fmtMoney(row.homeEquityBase)}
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
