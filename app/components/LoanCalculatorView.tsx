'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_LOAN_PRESETS,
  calculateLoan,
  exportLoanCsv,
  localeToLoanRegion,
  type LoanCompoundFreq,
  type LoanInput,
  type LoanMode,
  type LoanPayFreq,
  type LoanRegionCode,
} from '@/lib/utils/loanEngine';
import {
  Landmark,
  Hourglass,
  FileSpreadsheet,
  Table2,
  Download,
  Share2,
  Check,
  RotateCcw,
  Percent,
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

function clonePreset(region: LoanRegionCode): LoanInput {
  return { ...REGIONAL_LOAN_PRESETS[region].input };
}

export function LoanCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('LoanCalculator');
  const defaultRegion = localeToLoanRegion(locale);

  const [input, setInput] = useState<LoanInput>(() => clonePreset(defaultRegion));
  const [mode, setMode] = useState<LoanMode>('amortized');
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query state (supports both new & legacy query keys)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (
      !params.has('reg') &&
      !params.has('amt') &&
      !params.has('amAmount') &&
      !params.has('r')
    ) {
      return;
    }
    const regParam = params.get('reg') as LoanRegionCode | null;
    const base =
      regParam && regParam in REGIONAL_LOAN_PRESETS
        ? clonePreset(regParam)
        : clonePreset(defaultRegion);

    const compParam = params.get('cf') as LoanCompoundFreq | null;
    const payParam = params.get('pf') as LoanPayFreq | null;
    const validComp: LoanCompoundFreq[] = ['monthly', 'quarterly', 'semiannual', 'annual'];
    const validPay: LoanPayFreq[] = ['monthly', 'biweekly', 'weekly'];

    setInput({
      ...base,
      loanAmount: params.has('amt')
        ? parseNonNeg(params.get('amt')!, base.loanAmount)
        : params.has('amAmount')
        ? parseNonNeg(params.get('amAmount')!, base.loanAmount)
        : base.loanAmount,
      termYears: params.has('y')
        ? parseNonNeg(params.get('y')!, base.termYears)
        : params.has('amYears')
        ? parseNonNeg(params.get('amYears')!, base.termYears)
        : base.termYears,
      termMonths: params.has('mo')
        ? parseNonNeg(params.get('mo')!, base.termMonths)
        : params.has('amMonths')
        ? parseNonNeg(params.get('amMonths')!, base.termMonths)
        : base.termMonths,
      nominalRatePct: params.has('r')
        ? parseNonNeg(params.get('r')!, base.nominalRatePct)
        : params.has('amRate')
        ? parseNonNeg(params.get('amRate')!, base.nominalRatePct)
        : base.nominalRatePct,
      compoundFreq: compParam && validComp.includes(compParam) ? compParam : base.compoundFreq,
      payFreq: payParam && validPay.includes(payParam) ? payParam : base.payFreq,
      originationFeePct: params.has('fee')
        ? parseNonNeg(params.get('fee')!, base.originationFeePct)
        : base.originationFeePct,
      extraPerPayment: params.has('ex')
        ? parseNonNeg(params.get('ex')!, base.extraPerPayment)
        : base.extraPerPayment,
    });
    const m = params.get('m') as LoanMode | null;
    if (m === 'amortized' || m === 'deferred' || m === 'bond' || m === 'schedule') {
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

  const result = useMemo(() => calculateLoan(input), [input]);

  const updateField = <K extends keyof LoanInput>(key: K, val: LoanInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const handleReset = () => {
    setInput(clonePreset(defaultRegion));
    setMode('amortized');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      amt: String(input.loanAmount),
      y: String(input.termYears),
      mo: String(input.termMonths),
      r: String(input.nominalRatePct),
      cf: input.compoundFreq,
      pf: input.payFreq,
      fee: String(input.originationFeePct),
      ex: String(input.extraPerPayment),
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
    const csv = exportLoanCsv(result, [
      t('colYear'),
      t('colAnnualPrincipal'),
      t('colAnnualInterest'),
      t('colCumInterest'),
      t('colEndBalance'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `loan-amortization-${input.region.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG 1: Total Cost Composition Donut (Principal / Interest / Origination Fee)
  const donutR = 62;
  const donutC = 2 * Math.PI * donutR;
  const denom = Math.max(1, result.totalCostIncludingFee);
  const princRatio = input.loanAmount / denom;
  const intRatio = result.totalInterestBase / denom;
  const feeRatio = result.originationFeeAmount / denom;

  const princLen = princRatio * donutC;
  const intLen = intRatio * donutC;
  const feeLen = feeRatio * donutC;

  // SVG 2: Balance Paydown & Cumulative Interest Curve
  const chartW = 560;
  const chartH = 215;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const maxY = Math.max(
    1,
    input.loanAmount,
    result.totalInterestBase
  );
  const maxYear = Math.max(1, result.schedule[result.schedule.length - 1]?.year || 1);
  const sx = (yr: number) => padL + (yr / maxYear) * plotW;
  const sy = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

  const baseBalPath = useMemo(
    () =>
      result.schedule
        .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sx(r.year).toFixed(1)},${sy(r.endBalanceBase).toFixed(1)}`)
        .join(' '),
    [result.schedule, maxY, maxYear]
  );

  const accelBalPath = useMemo(
    () =>
      result.schedule
        .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sx(r.year).toFixed(1)},${sy(r.endBalanceAccel).toFixed(1)}`)
        .join(' '),
    [result.schedule, maxY, maxYear]
  );

  const cumIntAreaPath = useMemo(() => {
    if (result.schedule.length === 0) return '';
    const pts = result.schedule.map((r) => `${sx(r.year).toFixed(1)},${sy(r.cumulativeInterest).toFixed(1)}`);
    return `M ${padL},${padT + plotH} L ${pts.join(' L ')} L ${sx(maxYear).toFixed(1)},${padT + plotH} Z`;
  }, [result.schedule, maxY, maxYear]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTickYears = Array.from(
    new Set([0, Math.round(maxYear * 0.25), Math.round(maxYear * 0.5), Math.round(maxYear * 0.75), maxYear])
  );

  const headingTitle = calcDef?.title || t('title');
  const headingDesc = calcDef?.description || t('description');

  const regionButtons: { code: LoanRegionCode; label: string }[] = [
    { code: 'US', label: t('regionUS') },
    { code: 'DE', label: t('regionDE') },
    { code: 'FR', label: t('regionFR') },
    { code: 'ES', label: t('regionES') },
  ];

  const modeTabs: { id: LoanMode; label: string; icon: React.ReactNode }[] = [
    { id: 'amortized', label: t('tabAmortized'), icon: <Landmark className="w-4 h-4" /> },
    { id: 'deferred', label: t('tabDeferred'), icon: <Hourglass className="w-4 h-4" /> },
    { id: 'bond', label: t('tabBond'), icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'schedule', label: t('tabSchedule'), icon: <Table2 className="w-4 h-4" /> },
  ];

  const headlineApr =
    input.region === 'US' ? result.trueNominalAprPct : result.effectiveAnnualAprPct;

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
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-white text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
            <Percent className="w-3 h-3" />
            {t('kpiTrueApr')}: {fmtNum(headlineApr)}%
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
              {t('loanAmountLabel')}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                {currencySymbol}
              </span>
              <input
                type="number"
                min={100}
                step={500}
                value={input.loanAmount}
                onChange={(e) => updateField('loanAmount', parseNonNeg(e.target.value, 100))}
                className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('termYearsLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={40}
                step={1}
                value={input.termYears}
                onChange={(e) => updateField('termYears', Math.min(40, parseNonNeg(e.target.value, 0)))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('termMonthsLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={11}
                step={1}
                value={input.termMonths}
                onChange={(e) => updateField('termMonths', Math.min(11, parseNonNeg(e.target.value, 0)))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('interestRateLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={50}
                step={0.1}
                value={input.nominalRatePct}
                onChange={(e) => updateField('nominalRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-emerald-700 dark:text-emerald-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('originationFeeLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={15}
                step={0.25}
                value={input.originationFeePct}
                onChange={(e) => updateField('originationFeePct', Math.min(15, parseNonNeg(e.target.value, 0)))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-rose-700 dark:text-rose-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('compoundLabel')}
              </label>
              <select
                value={input.compoundFreq}
                onChange={(e) => updateField('compoundFreq', e.target.value as LoanCompoundFreq)}
                className="w-full px-2.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                <option value="monthly">{t('compMonthly')}</option>
                <option value="quarterly">{t('compQuarterly')}</option>
                <option value="semiannual">{t('compSemiannual')}</option>
                <option value="annual">{t('compAnnual')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('payFreqLabel')}
              </label>
              <select
                value={input.payFreq}
                onChange={(e) => updateField('payFreq', e.target.value as LoanPayFreq)}
                className="w-full px-2.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                <option value="monthly">{t('payMonthly')}</option>
                <option value="biweekly">{t('payBiweekly')}</option>
                <option value="weekly">{t('payWeekly')}</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t('extraPayLabel')}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                {currencySymbol}
              </span>
              <input
                type="number"
                min={0}
                step={25}
                value={input.extraPerPayment}
                onChange={(e) => updateField('extraPerPayment', parseNonNeg(e.target.value, 0))}
                className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-emerald-700 dark:text-emerald-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: KPIs, Mode Tabs & Inline SVGs */}
        <div className="lg:col-span-8 p-5 sm:p-6 space-y-5 bg-white dark:bg-slate-950">
          {/* 4-Card KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiPayment')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtMoney(result.periodicPayment)}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">{t('perPayment')}</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {result.totalPaymentsCount} {t('kpiPaymentsCount')}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiTrueApr')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                {fmtNum(headlineApr)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiNominalLabel')}: {fmtNum(input.nominalRatePct)}%
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiTotalInterest')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-300 mt-1">
                {fmtMoney(result.totalInterestBase)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiOrigFee')}: {fmtMoney(result.originationFeeAmount)}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiTotalCost')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">
                {fmtMoney(result.totalCostIncludingFee)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiNetDisbursed')}: {fmtCompact(result.netDisbursedAmount)}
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

          {/* TAB 1: AMORTIZED LOAN OVERVIEW */}
          {mode === 'amortized' && (
            <div className="space-y-5">
              {result.hasAcceleration && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-bold text-emerald-700 dark:text-emerald-300">
                    {t('accelBannerTitle')}
                  </span>
                  <span className="text-slate-700 dark:text-slate-200">
                    {t('accelBannerSaved')}:{' '}
                    <strong className="text-emerald-700 dark:text-emerald-400">
                      {fmtMoney(result.interestSaved)}
                    </strong>{' '}
                    ({result.monthsSaved} {t('monthsShort')})
                  </span>
                </div>
              )}

              {/* SVG 1: Total Cost Donut */}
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
                        stroke="#f43f5e"
                        strokeWidth={22}
                        strokeDasharray={`${feeLen} ${donutC}`}
                        strokeDashoffset={-(princLen + intLen)}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={22}
                        strokeDasharray={`${intLen} ${donutC}`}
                        strokeDashoffset={-princLen}
                      />
                      <circle
                        cx={90}
                        cy={90}
                        r={donutR}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth={22}
                        strokeDasharray={`${princLen} ${donutC}`}
                        strokeDashoffset={0}
                      />
                    </g>
                    <text x={90} y={86} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100" fontSize={16} fontWeight={800}>
                      {fmtCompact(result.totalCostIncludingFee)}
                    </text>
                    <text x={90} y={104} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize={10}>
                      {fmtNum(headlineApr)}% APR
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
                      {t('slicePrincipal')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {fmtMoney(input.loanAmount)} ({fmtNum(princRatio * 100, 1)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      {t('sliceInterest')}
                    </span>
                    <span className="font-bold text-amber-600 dark:text-amber-300">
                      {fmtMoney(result.totalInterestBase)} ({fmtNum(intRatio * 100, 1)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      {t('sliceFee')}
                    </span>
                    <span className="font-bold text-rose-600 dark:text-rose-300">
                      {fmtMoney(result.originationFeeAmount)} ({fmtNum(feeRatio * 100, 1)}%)
                    </span>
                  </div>
                </div>
              </div>

              {/* SVG 2: Loan Balance Paydown & Cumulative Interest */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {t('chartTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t-2 border-sky-500" />
                      {t('legendBaseBal')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t-2 border-dashed border-emerald-500" />
                      {t('legendAccelBal')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/40" />
                      {t('legendCumInt')}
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
                  <path d={cumIntAreaPath} fill="#f59e0b" fillOpacity={0.22} />
                  <path d={baseBalPath} fill="none" stroke="#0ea5e9" strokeWidth={2.5} />
                  {result.hasAcceleration && (
                    <path d={accelBalPath} fill="none" stroke="#10b981" strokeWidth={2} strokeDasharray="5 4" />
                  )}
                  {xTickYears.map((yr) => (
                    <text key={yr} x={sx(yr)} y={chartH - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize={10}>
                      {t('yearPrefix')} {yr}
                    </text>
                  ))}
                </svg>
              </div>

              {/* Term Comparison + Rate Stress */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {t('compareTermTitle')}
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-1.5 pr-2">{t('colTerm')}</th>
                          <th className="py-1.5 px-1.5 text-right">{t('colMonthlyPay')}</th>
                          <th className="py-1.5 px-1.5 text-right">{t('colTotalInterest')}</th>
                          <th className="py-1.5 px-1.5 text-right">{t('colTotalCost')}</th>
                          <th className="py-1.5 pl-1.5 text-right">{t('colTrueApr')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                        {result.termComparison.map((row) => (
                          <tr key={row.termYears} className={row.termYears === input.termYears ? 'bg-emerald-50 dark:bg-emerald-500/10' : ''}>
                            <td className="py-2 pr-2 font-semibold text-slate-900 dark:text-slate-100">
                              {row.termYears} {t('yearsShort')}
                            </td>
                            <td className="py-2 px-1.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                              {fmtMoney(row.monthlyPayment)}
                            </td>
                            <td className="py-2 px-1.5 text-right text-amber-600 dark:text-amber-300">
                              {fmtMoney(row.totalInterest)}
                            </td>
                            <td className="py-2 px-1.5 text-right text-slate-700 dark:text-slate-200">
                              {fmtCompact(row.totalCost)}
                            </td>
                            <td className="py-2 pl-1.5 text-right text-sky-600 dark:text-sky-300">
                              {fmtNum(row.trueAprPct)}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {t('stressTitle')}
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-1.5 pr-2">{t('colRate')}</th>
                          <th className="py-1.5 px-2 text-right">{t('colPayment')}</th>
                          <th className="py-1.5 pl-2 text-right">{t('colTotalInterest')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                        {result.rateStress.map((s) => (
                          <tr key={s.offsetPct} className={s.offsetPct === 0 ? 'bg-slate-100/80 dark:bg-slate-800/50' : ''}>
                            <td className="py-2 pr-2 font-semibold text-slate-900 dark:text-slate-100">
                              {fmtNum(s.ratePct, 2)}%
                            </td>
                            <td className="py-2 px-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                              {fmtMoney(s.periodicPayment)}
                            </td>
                            <td className="py-2 pl-2 text-right text-amber-600 dark:text-amber-300">
                              {fmtMoney(s.totalInterest)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DEFERRED PAYMENT LOAN (LUMP SUM AT MATURITY) */}
          {mode === 'deferred' && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">{t('deferredTitle')}</h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">{t('deferredDesc')}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-emerald-200 dark:border-emerald-500/30">
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {t('deferredDueLabel')}
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                    {fmtMoney(result.deferredMaturityDue)}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-amber-200 dark:border-amber-500/30">
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                    {t('deferredInterestLabel')}
                  </div>
                  <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-300 mt-1">
                    {fmtMoney(result.deferredTotalInterest)}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-sky-200 dark:border-sky-500/30">
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                    {t('deferredApyLabel')}
                  </div>
                  <div className="text-2xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                    {fmtNum(result.deferredEffectiveApyPct)}%
                  </div>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {t('deferredVsAmortNote')}:{' '}
                <strong className="text-amber-700 dark:text-amber-300">
                  +{fmtMoney(Math.max(0, result.deferredTotalInterest - result.totalInterestBase))}
                </strong>
              </div>
            </div>
          )}

          {/* TAB 3: ZERO-COUPON BOND / DISCOUNT NOTE */}
          {mode === 'bond' && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">{t('bondTitle')}</h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">{t('bondDesc')}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {t('bondFaceLabel')}
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">
                    {fmtMoney(input.loanAmount)}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-emerald-200 dark:border-emerald-500/30">
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {t('bondPvLabel')}
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                    {fmtMoney(result.bondPresentValueReceived)}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-sky-200 dark:border-sky-500/30">
                  <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                    {t('bondDiscountLabel')}
                  </div>
                  <div className="text-2xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                    {fmtMoney(result.bondTotalDiscountInterest)}
                  </div>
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
                      <th className="py-2 px-2 text-right">{t('colAnnualPrincipal')}</th>
                      <th className="py-2 px-2 text-right">{t('colAnnualInterest')}</th>
                      <th className="py-2 px-2 text-right">{t('colCumInterest')}</th>
                      <th className="py-2 pl-2 text-right">{t('colEndBalance')}</th>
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
                        <td className="py-2 pl-2 text-right font-bold text-sky-600 dark:text-sky-300">
                          {fmtMoney(row.endBalanceBase)}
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
