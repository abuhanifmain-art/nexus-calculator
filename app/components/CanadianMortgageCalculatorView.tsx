'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  CANADIAN_PROVINCE_PRESETS,
  calculateCanadianMortgage,
  exportCanadianMortgageCsv,
  localeToCanadianProvince,
  type CanadianMortgageInput,
  type CanadianMortgageMode,
  type CanadianPayFreq,
  type CanadianProvinceCode,
} from '@/lib/utils/canadianMortgageEngine';
import {
  Home,
  ShieldAlert,
  Repeat,
  Table2,
  Download,
  Share2,
  Check,
  RotateCcw,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

const INTL_LOCALE_MAP: Record<string, string> = {
  en: 'en-CA',
  es: 'es-ES',
  fr: 'fr-CA',
  de: 'de-DE',
};

function parseNonNeg(raw: string, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function clonePreset(province: CanadianProvinceCode): CanadianMortgageInput {
  return { ...CANADIAN_PROVINCE_PRESETS[province].input };
}

export function CanadianMortgageCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('CanadianMortgageCalculator');
  const defaultProvince = localeToCanadianProvince(locale);

  const [input, setInput] = useState<CanadianMortgageInput>(() =>
    clonePreset(defaultProvince)
  );
  const [mode, setMode] = useState<CanadianMortgageMode>('payment');
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('prov') && !params.has('hp') && !params.has('r')) return;
    const provParam = params.get('prov') as CanadianProvinceCode | null;
    const base =
      provParam && provParam in CANADIAN_PROVINCE_PRESETS
        ? clonePreset(provParam)
        : clonePreset(defaultProvince);

    const freqParam = params.get('pf') as CanadianPayFreq | null;
    const validFreqs: CanadianPayFreq[] = [
      'monthly',
      'biweekly',
      'accel_biweekly',
      'accel_weekly',
    ];

    setInput({
      ...base,
      homePrice: params.has('hp') ? parseNonNeg(params.get('hp')!, base.homePrice) : base.homePrice,
      downPaymentPct: params.has('dp') ? Math.max(5, Math.min(90, parseNonNeg(params.get('dp')!, base.downPaymentPct))) : base.downPaymentPct,
      contractRatePct: params.has('r') ? parseNonNeg(params.get('r')!, base.contractRatePct) : base.contractRatePct,
      amortizationYears: params.has('am') ? Math.max(5, Math.min(30, parseNonNeg(params.get('am')!, base.amortizationYears))) : base.amortizationYears,
      termYears: params.has('tm') ? Math.max(1, Math.min(10, parseNonNeg(params.get('tm')!, base.termYears))) : base.termYears,
      payFreq: freqParam && validFreqs.includes(freqParam) ? freqParam : base.payFreq,
    });
    const m = params.get('m') as CanadianMortgageMode | null;
    if (m === 'payment' || m === 'stress' || m === 'frequencies' || m === 'schedule') {
      setMode(m);
    }
  }, [defaultProvince]);

  const intlLocale = INTL_LOCALE_MAP[locale] || 'en-CA';

  const fmtCad = useCallback(
    (val: number) =>
      new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: 'CAD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const fmtCompact = useCallback(
    (val: number) =>
      new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: 'CAD',
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const fmtNum = useCallback(
    (val: number, decimals = 2) =>
      new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const result = useMemo(() => calculateCanadianMortgage(input), [input]);

  const updateField = <K extends keyof CanadianMortgageInput>(
    key: K,
    val: CanadianMortgageInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const handleReset = () => {
    setInput(clonePreset(defaultProvince));
    setMode('payment');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      prov: input.province,
      hp: String(input.homePrice),
      dp: String(input.downPaymentPct),
      r: String(input.contractRatePct),
      am: String(input.amortizationYears),
      tm: String(input.termYears),
      pf: input.payFreq,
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
    const csv = exportCanadianMortgageCsv(result, [
      t('colYear'),
      t('colPrincipal'),
      t('colInterest'),
      t('colCumInt'),
      t('colMonthlyBal'),
      t('colAccelBal'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `canadian-mortgage-${input.province.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const freqLabel = (id: CanadianPayFreq) => {
    switch (id) {
      case 'monthly':
        return t('freqMonthly');
      case 'biweekly':
        return t('freqBiweekly');
      case 'accel_biweekly':
        return t('freqAccelBiweekly');
      case 'accel_weekly':
        return t('freqAccelWeekly');
    }
  };

  // SVG 1: Monthly Housing Payment Donut
  const donutR = 62;
  const donutC = 2 * Math.PI * donutR;
  const denom = Math.max(1, result.totalMonthlyHousing);
  const piLen = (result.monthlyPI / denom) * donutC;
  const taxLen = (result.monthlyPropertyTax / denom) * donutC;
  const heatLen = (result.monthlyHeatCondo / denom) * donutC;

  // SVG 2: Amortization Balance Curve (Monthly vs. Accelerated Biweekly + 5-Yr Term Renewal Marker)
  const chartW = 560;
  const chartH = 215;
  const padL = 58;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const maxY = Math.max(1, result.totalMortgagePrincipal);
  const maxYear = Math.max(1, input.amortizationYears);
  const sx = (yr: number) => padL + (yr / maxYear) * plotW;
  const sy = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

  const monthlyBalPath = useMemo(
    () =>
      result.schedule
        .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sx(r.year).toFixed(1)},${sy(r.endBalanceMonthly).toFixed(1)}`)
        .join(' '),
    [result.schedule, maxY, maxYear]
  );

  const accelBalPath = useMemo(
    () =>
      result.schedule
        .map((r, i) => `${i === 0 ? 'M' : 'L'} ${sx(r.year).toFixed(1)},${sy(r.endBalanceAccelBiweekly).toFixed(1)}`)
        .join(' '),
    [result.schedule, maxY, maxYear]
  );

  const renewalX = sx(Math.min(maxYear, result.termYears));
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTickYears = Array.from(
    new Set([0, Math.round(maxYear * 0.25), Math.round(maxYear * 0.5), Math.round(maxYear * 0.75), maxYear])
  );

  const headingTitle = calcDef?.title || t('title');
  const headingDesc = calcDef?.description || t('description');

  const provinceButtons: { code: CanadianProvinceCode; label: string }[] = [
    { code: 'ON', label: t('provON') },
    { code: 'QC', label: t('provQC') },
    { code: 'BC', label: t('provBC') },
    { code: 'AB', label: t('provAB') },
  ];

  const modeTabs: { id: CanadianMortgageMode; label: string; icon: React.ReactNode }[] = [
    { id: 'payment', label: t('tabPayment'), icon: <Home className="w-4 h-4" /> },
    { id: 'stress', label: t('tabStress'), icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'frequencies', label: t('tabFrequencies'), icon: <Repeat className="w-4 h-4" /> },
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
            {t('kpiEarLabel')}: {fmtNum(result.effectiveAnnualRatePct, 3)}%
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

      {/* Province Presets */}
      <div className="px-5 py-3 sm:px-6 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/40 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
          {t('provinceLabel')}
        </span>
        {provinceButtons.map((btn) => {
          const active = input.province === btn.code;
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
              {t('homePriceLabel')} (CAD)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">$</span>
              <input
                type="number"
                min={50000}
                step={5000}
                value={input.homePrice}
                onChange={(e) => updateField('homePrice', parseNonNeg(e.target.value, 50000))}
                className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('downPaymentLabel')} ({fmtCompact(result.downPaymentAmount)})
              </label>
              <input
                type="number"
                min={5}
                max={90}
                step={1}
                value={input.downPaymentPct}
                onChange={(e) =>
                  updateField('downPaymentPct', Math.max(5, Math.min(90, parseNonNeg(e.target.value, 5))))
                }
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-sky-700 dark:text-sky-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('contractRateLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.05}
                value={input.contractRatePct}
                onChange={(e) => updateField('contractRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-emerald-700 dark:text-emerald-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {!result.meetsMinDown && (
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {t('minDownWarn')}: <strong>{fmtCad(result.minDownPaymentRequired)}</strong>
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('amortLabel')}
              </label>
              <select
                value={input.amortizationYears}
                onChange={(e) => updateField('amortizationYears', Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                {[10, 15, 20, 25, 30].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr} {t('yearsShort')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('termLabel')}
              </label>
              <select
                value={input.termYears}
                onChange={(e) => updateField('termYears', Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 7, 10].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr} {t('yearsShort')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t('payFreqLabel')}
            </label>
            <select
              value={input.payFreq}
              onChange={(e) => updateField('payFreq', e.target.value as CanadianPayFreq)}
              className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
            >
              <option value="monthly">{t('freqMonthly')}</option>
              <option value="biweekly">{t('freqBiweekly')}</option>
              <option value="accel_biweekly">{t('freqAccelBiweekly')}</option>
              <option value="accel_weekly">{t('freqAccelWeekly')}</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('propTaxLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={5}
                step={0.05}
                value={input.propertyTaxRatePct}
                onChange={(e) => updateField('propertyTaxRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('heatCondoLabel')}
              </label>
              <input
                type="number"
                min={0}
                step={25}
                value={input.monthlyHeatCondo}
                onChange={(e) => updateField('monthlyHeatCondo', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: KPIs, Mode Tabs, SVGs & Tables */}
        <div className="lg:col-span-8 p-5 sm:p-6 space-y-5 bg-white dark:bg-slate-950">
          {/* 4-Card KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiPayment')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtCad(result.selectedPeriodicPayment)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {freqLabel(input.payFreq)}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiTotalMortgage')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                {fmtCad(result.totalMortgagePrincipal)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiCmhcPremium')}: {fmtCompact(result.cmhcPremiumAmount)} ({result.cmhcRatePct}%)
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiCashToClose')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-300 mt-1">
                {fmtCad(result.cashToClose)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('kpiRenewalBal')}: {fmtCompact(result.balanceAtRenewal)}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('kpiStressIncome')}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">
                {fmtCad(result.requiredGrossIncomeGds39)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('perYear')} @ {fmtNum(result.stressTestRatePct, 2)}%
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

          {/* TAB 1: PAYMENT BREAKDOWN, TERM RENEWAL & AMORTIZATION CURVE */}
          {mode === 'payment' && (
            <div className="space-y-5">
              {/* Semi-Annual Savings Banner */}
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                  {t('kpiSemiAnnualSave')}
                </span>
                <strong className="text-emerald-700 dark:text-emerald-400">
                  {fmtCad(result.lifetimeSavingsVsUsMonthly)}
                </strong>
              </div>

              {/* SVG 1: Monthly Housing Donut + Term Renewal Box */}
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
                        strokeDasharray={`${heatLen} ${donutC}`}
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
                      {fmtCad(result.totalMonthlyHousing)}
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
                    <span className="font-bold text-slate-900 dark:text-slate-100">{fmtCad(result.monthlyPI)}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                      {t('sliceTax')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{fmtCad(result.monthlyPropertyTax)}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      {t('sliceHeatCondo')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{fmtCad(result.monthlyHeatCondo)}</span>
                  </div>
                </div>
              </div>

              {/* Term Renewal Summary */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {t('renewalTitle')} ({result.termYears} {t('yearsShort')})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-slate-500 dark:text-slate-400">{t('renewalTermPrinc')}</div>
                    <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {fmtCad(result.termPrincipalPaid)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-slate-500 dark:text-slate-400">{t('renewalTermInt')}</div>
                    <div className="text-base font-extrabold text-amber-600 dark:text-amber-300 mt-0.5">
                      {fmtCad(result.termInterestPaid)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-slate-500 dark:text-slate-400">{t('renewalEndBal')}</div>
                    <div className="text-base font-extrabold text-sky-600 dark:text-sky-400 mt-0.5">
                      {fmtCad(result.balanceAtRenewal)}
                    </div>
                  </div>
                </div>
              </div>

              {/* SVG 2: Amortization Balance Curve with Term Renewal Line */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {t('chartTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t-2 border-sky-500" />
                      {t('legendMonthly')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t-2 border-emerald-500" />
                      {t('legendAccelBw')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t-2 border-dashed border-amber-500" />
                      {t('legendRenewal')}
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
                  <line
                    x1={renewalX}
                    y1={padT}
                    x2={renewalX}
                    y2={padT + plotH}
                    stroke="#d97706"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                  />
                  <path d={monthlyBalPath} fill="none" stroke="#0ea5e9" strokeWidth={2.5} />
                  <path d={accelBalPath} fill="none" stroke="#10b981" strokeWidth={2.5} />
                  {xTickYears.map((yr) => (
                    <text key={yr} x={sx(yr)} y={chartH - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize={10}>
                      {t('yearPrefix')} {yr}
                    </text>
                  ))}
                </svg>
              </div>
            </div>
          )}

          {/* TAB 2: OSFI B-20 STRESS TEST & CLOSING CASH */}
          {mode === 'stress' && (
            <div className="space-y-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('stressTitle')}</h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">{t('stressDesc')}</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-amber-200 dark:border-amber-500/30">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('stressRateLabel')}</div>
                    <div className="text-lg font-extrabold text-amber-600 dark:text-amber-300 mt-1">
                      {fmtNum(result.stressTestRatePct, 2)}%
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('stressPiLabel')}</div>
                    <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-1">
                      {fmtCad(result.stressTestMonthlyPI)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('stressHousingLabel')}</div>
                    <div className="text-lg font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                      {fmtCad(result.stressTestTotalHousing)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-emerald-200 dark:border-emerald-500/30">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('stressIncomeLabel')}</div>
                    <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                      {fmtCad(result.requiredGrossIncomeGds39)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs sm:text-sm">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('closingTitle')}</h4>
                <div className="flex justify-between p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-300">{t('closingDown')}</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{fmtCad(result.downPaymentAmount)}</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-300">
                    {t('closingPst')} ({result.cmhcPstPct}%)
                  </span>
                  <span className="font-bold text-rose-600 dark:text-rose-300">{fmtCad(result.cmhcPstCash)}</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-300">{t('closingLtt')}</span>
                  <span className="font-bold text-amber-600 dark:text-amber-300">{fmtCad(result.landTransferTaxEstimate)}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 font-bold">
                  <span className="text-emerald-800 dark:text-emerald-300">{t('closingTotal')}</span>
                  <span className="text-emerald-700 dark:text-emerald-400">{fmtCad(result.cashToClose)}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: 4 CANADIAN PAYMENT FREQUENCIES */}
          {mode === 'frequencies' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('freqTableTitle')}</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                      <th className="py-2 pr-2">{t('colFreq')}</th>
                      <th className="py-2 px-2 text-right">{t('colPayment')}</th>
                      <th className="py-2 px-2 text-right">{t('colPayoffYrs')}</th>
                      <th className="py-2 px-2 text-right">{t('colTotalInt')}</th>
                      <th className="py-2 pl-2 text-right">{t('colSavings')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                    {result.frequencyComparison.map((row) => (
                      <tr key={row.id} className={row.id === input.payFreq ? 'bg-emerald-50 dark:bg-emerald-500/10' : ''}>
                        <td className="py-2.5 pr-2 font-semibold text-slate-900 dark:text-slate-100">
                          {freqLabel(row.id)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-bold text-sky-600 dark:text-sky-300">
                          {fmtCad(row.paymentAmount)}
                        </td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-200">
                          {fmtNum(row.payoffYears, 2)} {t('yearsShort')}
                        </td>
                        <td className="py-2.5 px-2 text-right text-amber-600 dark:text-amber-300">
                          {fmtCad(row.totalInterest)}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                          {row.interestSavedVsMonthly > 0
                            ? `${fmtCad(row.interestSavedVsMonthly)} (-${fmtNum(row.yearsSavedVsMonthly, 1)} ${t('yearsShort')})`
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: AMORTIZATION SCHEDULE */}
          {mode === 'schedule' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('scheduleTitle')}</h4>
              <div className="max-h-96 overflow-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900">
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                      <th className="py-2 pr-2">{t('colYear')}</th>
                      <th className="py-2 px-2 text-right">{t('colPrincipal')}</th>
                      <th className="py-2 px-2 text-right">{t('colInterest')}</th>
                      <th className="py-2 px-2 text-right">{t('colCumInt')}</th>
                      <th className="py-2 px-2 text-right">{t('colMonthlyBal')}</th>
                      <th className="py-2 pl-2 text-right">{t('colAccelBal')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                    {result.schedule.map((row) => (
                      <tr
                        key={row.year}
                        className={
                          row.year === result.termYears
                            ? 'bg-amber-50/70 dark:bg-amber-500/10 font-semibold'
                            : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                        }
                      >
                        <td className="py-2 pr-2 font-semibold text-slate-700 dark:text-slate-300">{row.year}</td>
                        <td className="py-2 px-2 text-right text-emerald-600 dark:text-emerald-400">
                          {fmtCad(row.annualPrincipal)}
                        </td>
                        <td className="py-2 px-2 text-right text-amber-600 dark:text-amber-300">
                          {fmtCad(row.annualInterest)}
                        </td>
                        <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-300">
                          {fmtCad(row.cumulativeInterest)}
                        </td>
                        <td className="py-2 px-2 text-right font-bold text-sky-600 dark:text-sky-300">
                          {fmtCad(row.endBalanceMonthly)}
                        </td>
                        <td className="py-2 pl-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                          {fmtCad(row.endBalanceAccelBiweekly)}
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
