'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  PAYROLL_COUNTRIES,
  PayrollCountry,
  RegimeOption,
  TAKE_HOME_PRESETS,
  TakeHomeInput,
  TakeHomeTab,
  calculateTakeHomePay,
  exportTakeHomeCsv,
} from '@/lib/utils/takeHomePayEngine';

interface Props {
  calcDef?: CalculatorDef;
}

function defaultCountryForLocale(locale: string): PayrollCountry {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

function fmtMoney(val: number, symbol: string, decimals = 0): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  return `${sign}${symbol}${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const TakeHomePayCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('TakeHomePayCalculator');
  const locale = useLocale();

  const initCountry = defaultCountryForLocale(locale);
  const [input, setInput] = useState<TakeHomeInput>({ ...TAKE_HOME_PRESETS[initCountry] });
  const [activeTab, setActiveTab] = useState<TakeHomeTab>('paystub');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tab = q.get('tab');
    if (tab === 'paystub' || tab === 'reverse' || tab === 'raise' || tab === 'curve') {
      setActiveTab(tab);
    }
    const c = q.get('country');
    if (c === 'US' || c === 'DE' || c === 'FR' || c === 'ES' || c === 'UK') {
      setInput({ ...TAKE_HOME_PRESETS[c] });
    }
    const overrides: Partial<TakeHomeInput> = {};
    let hasOverride = false;
    const reg = q.get('regimeOption');
    if (reg === 'standard' || reg === 'alt') {
      overrides.regimeOption = reg;
      hasOverride = true;
    }
    const numKeys: (keyof TakeHomeInput)[] = [
      'grossAnnual',
      'pensionPct',
      'preTaxBenefitsAnnual',
      'extraTaxPct',
      'targetMonthlyNet',
      'raiseAmount',
    ];
    for (const k of numKeys) {
      const raw = q.get(k);
      if (raw !== null && Number.isFinite(Number(raw))) {
        (overrides as Record<string, number>)[k] = Number(raw);
        hasOverride = true;
      }
    }
    if (hasOverride) {
      setInput((prev) => ({ ...prev, ...overrides }));
    }
  }, []);

  const result = useMemo(() => calculateTakeHomePay(input), [input]);
  const sym = result.symbol;

  const updateField = <K extends keyof TakeHomeInput>(key: K, value: TakeHomeInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const selectCountry = (c: PayrollCountry) => {
    setInput({ ...TAKE_HOME_PRESETS[c] });
  };

  const handleReset = () => {
    setInput({ ...TAKE_HOME_PRESETS[initCountry] });
    setActiveTab('paystub');
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', activeTab);
    url.searchParams.set('country', input.country);
    url.searchParams.set('regimeOption', input.regimeOption);
    url.searchParams.set('grossAnnual', String(input.grossAnnual));
    url.searchParams.set('pensionPct', String(input.pensionPct));
    url.searchParams.set('extraTaxPct', String(input.extraTaxPct));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    if (typeof window === 'undefined') return;
    const csv = exportTakeHomeCsv(result, [
      t('csvColGross'),
      t('csvColNetAnnual'),
      t('csvColMonthlyNet'),
      t('csvColKeepPct'),
      t('csvColDeductPct'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `take-home-pay-${input.country.toLowerCase()}-${Math.round(input.grossAnnual)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const regimeLabels: Record<PayrollCountry, [string, string]> = {
    US: [t('optUsSingle'), t('optUsMarried')],
    DE: [t('optDeClass1'), t('optDeClass3')],
    FR: [t('optFrCadre'), t('optFrNonCadre')],
    ES: [t('optEs12'), t('optEs14')],
    UK: [t('optUkEng'), t('optUkScot')],
  };

  const cadenceLabels: Record<string, string> = {
    annual: t('cadAnnual'),
    monthly12: t('cadMonthly12'),
    pagas14: t('cadPagas14'),
    biweekly26: t('cadBiweekly'),
    weekly52: t('cadWeekly'),
    hourly2080: t('cadHourly'),
  };

  // SVG #1: Paycheck Waterfall Bars
  const wfBars = [
    {
      label: t('wfGross'),
      val: result.grossAnnual,
      cls: 'fill-indigo-600 dark:fill-indigo-400',
    },
    {
      label: t('wfIncomeTax'),
      val: result.incomeTaxAnnual + result.extraTaxAnnual,
      cls: 'fill-rose-600 dark:fill-rose-400',
    },
    {
      label: t('wfSocialSec'),
      val: result.socialSecurityAnnual,
      cls: 'fill-amber-500 dark:fill-amber-400',
    },
    {
      label: t('wfPreTax'),
      val: result.preTaxRetirement + result.preTaxBenefits,
      cls: 'fill-sky-600 dark:fill-sky-400',
    },
    {
      label: t('wfNetPay'),
      val: result.netAnnual,
      cls: 'fill-emerald-600 dark:fill-emerald-400',
    },
  ];
  const wfMax = Math.max(1, result.grossAnnual);

  // SVG #2: Keep-Rate Curve (30k -> 200k)
  const cW = 620;
  const cH = 210;
  const padL = 52;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const pW = cW - padL - padR;
  const pH = cH - padT - padB;
  const cx = (g: number) => padL + ((g - 30000) / (200000 - 30000)) * pW;
  const cy = (pct: number) => padT + pH - (Math.min(100, Math.max(0, pct)) / 100) * pH;
  const keepLine = result.salaryCurve
    .map((pt) => `${cx(pt.grossAnnual).toFixed(1)},${cy(pt.keepRatePct).toFixed(1)}`)
    .join(' ');
  const dedLine = result.salaryCurve
    .map((pt) => `${cx(pt.grossAnnual).toFixed(1)},${cy(pt.totalDeductionPct).toFixed(1)}`)
    .join(' ');

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-lg overflow-hidden">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-indigo-100 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            {t('engineBadge')}
          </span>
          <div className="inline-flex flex-wrap rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-0.5">
            {(Object.keys(PAYROLL_COUNTRIES) as PayrollCountry[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => selectCountry(c)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  input.country === c
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {c} ({PAYROLL_COUNTRIES[c].symbol})
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {copied ? t('copiedLabel') : t('shareBtn')}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {t('exportCsvBtn')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {t('resetBtn')}
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5">
        {/* Left Inputs */}
        <div className="lg:col-span-4 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {t('inputsHeading')}
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('labelGrossAnnual')}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                {sym}
              </span>
              <input
                type="number"
                min={0}
                step={1000}
                value={input.grossAnnual}
                onChange={(e) => updateField('grossAnnual', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('labelRegimeOption')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['standard', 'alt'] as RegimeOption[]).map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => updateField('regimeOption', opt)}
                  className={`rounded-lg py-1.5 px-2 text-xs font-semibold border transition-colors ${
                    input.regimeOption === opt
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {regimeLabels[input.country][idx]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelPensionPct')}
              </label>
              <input
                type="number"
                min={0}
                max={50}
                step={0.5}
                value={input.pensionPct}
                onChange={(e) => updateField('pensionPct', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelExtraTaxPct')}
              </label>
              <input
                type="number"
                min={0}
                max={25}
                step={0.5}
                value={input.extraTaxPct}
                onChange={(e) => updateField('extraTaxPct', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('labelPreTaxBenefits')}
            </label>
            <input
              type="number"
              min={0}
              step={200}
              value={input.preTaxBenefitsAnnual}
              onChange={(e) => updateField('preTaxBenefitsAnnual', Number(e.target.value) || 0)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
            />
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">{t('summaryEffTax')}</span>
              <span className="font-bold text-rose-700 dark:text-rose-400">
                {result.effectiveTaxRatePct.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">{t('summaryEffSocial')}</span>
              <span className="font-bold text-amber-700 dark:text-amber-400">
                {result.effectiveSocialRatePct.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">{t('summaryKeepRate')}</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400">
                {result.keepRatePct.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Right KPIs & Tabs */}
        <div className="lg:col-span-8 space-y-5">
          {/* 4 Hero KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {t('kpiMonthlyNet')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-100">
                {fmtMoney(
                  input.country === 'ES' && input.regimeOption === 'alt'
                    ? result.netMonthly14
                    : result.netMonthly12,
                  sym
                )}
              </div>
              <div className="mt-1 text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                {input.country === 'ES' && input.regimeOption === 'alt'
                  ? `14× · 12× ${fmtMoney(result.netMonthly12, sym)}`
                  : `${t('biweeklyPrefix')} ${fmtMoney(result.netBiweekly, sym)}`}
              </div>
            </div>

            <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                {t('kpiAnnualNet')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-indigo-900 dark:text-indigo-100">
                {fmtMoney(result.netAnnual, sym)}
              </div>
              <div className="mt-1 text-[11px] text-indigo-700/80 dark:text-indigo-300/80">
                {result.keepRatePct.toFixed(1)}% {t('keptSuffix')}
              </div>
            </div>

            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                {t('kpiIncomeTax')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-rose-900 dark:text-rose-100">
                -{fmtMoney(result.incomeTaxAnnual + result.extraTaxAnnual, sym)}
              </div>
              <div className="mt-1 text-[11px] text-rose-700/80 dark:text-rose-300/80">
                {result.effectiveTaxRatePct.toFixed(1)}% {t('ofGrossSuffix')}
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                {t('kpiSocialSec')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-amber-950 dark:text-amber-100">
                -{fmtMoney(result.socialSecurityAnnual, sym)}
              </div>
              <div className="mt-1 text-[11px] text-amber-800/80 dark:text-amber-300/80">
                {result.effectiveSocialRatePct.toFixed(1)}% {t('ofGrossSuffix')}
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
            {(
              [
                ['paystub', t('tabPaystub')],
                ['reverse', t('tabReverse')],
                ['raise', t('tabRaise')],
                ['curve', t('tabCurve')],
              ] as [TakeHomeTab, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setActiveTab(k)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeTab === k
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* TAB 1: Pay-Stub Breakdown + SVG #1 Waterfall */}
          {activeTab === 'paystub' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  {t('waterfallTitle')}
                </h3>
                <svg
                  viewBox="0 0 620 176"
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('waterfallTitle')}
                >
                  {wfBars.map((b, idx) => {
                    const y = 6 + idx * 33;
                    const maxW = 350;
                    const w = Math.max(4, (b.val / wfMax) * maxW);
                    return (
                      <g key={b.label}>
                        <text
                          x={168}
                          y={y + 16}
                          textAnchor="end"
                          className="fill-slate-700 dark:fill-slate-300 text-[11px] font-medium"
                        >
                          {b.label}
                        </text>
                        <rect
                          x={178}
                          y={y + 4}
                          width={maxW}
                          height={18}
                          rx={5}
                          className="fill-slate-200 dark:fill-slate-800"
                        />
                        <rect
                          x={178}
                          y={y + 4}
                          width={w}
                          height={18}
                          rx={5}
                          className={b.cls}
                        />
                        <text
                          x={178 + maxW + 10}
                          y={y + 17}
                          className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold"
                        >
                          {fmtMoney(b.val, sym)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">{t('colPeriod')}</th>
                      <th className="px-4 py-2.5 font-semibold text-right">{t('colGross')}</th>
                      <th className="px-4 py-2.5 font-semibold text-right">{t('colDeductions')}</th>
                      <th className="px-4 py-2.5 font-semibold text-right">{t('colNet')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                    {result.cadenceRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/60">
                        <td className="px-4 py-2 font-medium">{cadenceLabels[row.id]}</td>
                        <td className="px-4 py-2 text-right font-semibold">
                          {fmtMoney(row.gross, sym, row.id === 'hourly2080' ? 2 : 0)}
                        </td>
                        <td className="px-4 py-2 text-right text-rose-700 dark:text-rose-400">
                          -{fmtMoney(row.taxAndSocial, sym, row.id === 'hourly2080' ? 2 : 0)}
                        </td>
                        <td className="px-4 py-2 text-right font-bold text-emerald-700 dark:text-emerald-400">
                          {fmtMoney(row.net, sym, row.id === 'hourly2080' ? 2 : 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: Reverse Net-to-Gross Negotiator */}
          {activeTab === 'reverse' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  {t('reverseHeading')}
                </h3>
                <div className="max-w-xs">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('labelTargetMonthlyNet')}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={input.targetMonthlyNet}
                      onChange={(e) =>
                        updateField('targetMonthlyNet', Number(e.target.value) || 0)
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/40 p-4">
                  <div className="text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                    {t('cardReqGrossAnnual')}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-indigo-900 dark:text-indigo-100">
                    {fmtMoney(result.requiredGrossAnnual, sym)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                  <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t('cardReqGrossMonthly')}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                    {fmtMoney(result.requiredGrossMonthly, sym)}
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-4">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                    {t('cardGrossMultiplier')}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-900 dark:text-emerald-100">
                    {result.grossMultiplier.toFixed(2)}×
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Raise / Bonus Marginal Keep-Rate */}
          {activeTab === 'raise' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  {t('raiseHeading')}
                </h3>
                <div className="max-w-xs">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('labelRaiseAmount')}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={input.raiseAmount}
                      onChange={(e) => updateField('raiseAmount', Number(e.target.value) || 0)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-4">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                    {t('cardRaiseNetKept')}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-900 dark:text-emerald-100">
                    +{fmtMoney(result.raiseNetKept, sym)}
                  </div>
                  <div className="text-emerald-700/80 dark:text-emerald-300/80">
                    +{fmtMoney(result.raiseNetKept / 12, sym)} / mo
                  </div>
                </div>
                <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-4">
                  <div className="text-[11px] font-bold uppercase text-rose-700 dark:text-rose-300">
                    {t('cardRaiseTaxSocial')}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-rose-900 dark:text-rose-100">
                    -{fmtMoney(result.raiseTaxAndSocial, sym)}
                  </div>
                  <div className="text-rose-700/80 dark:text-rose-300/80">
                    {result.marginalEffectiveCutPct.toFixed(1)}% {t('marginalCutSuffix')}
                  </div>
                </div>
                <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/40 p-4">
                  <div className="text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                    {t('cardRaiseKeepRate')}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-indigo-900 dark:text-indigo-100">
                    {result.raiseKeepRatePct.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Salary Keep-Rate Curve (SVG #2) + Reference Table */}
          {activeTab === 'curve' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {t('curveTitle')}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                      {t('legendKeepPct')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-600 dark:bg-rose-400" />
                      {t('legendDeductPct')}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${cW} ${cH}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('curveTitle')}
                >
                  {[0, 25, 50, 75, 100].map((pct) => {
                    const y = cy(pct);
                    return (
                      <g key={pct}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={cW - padR}
                          y2={y}
                          strokeWidth={1}
                          className="stroke-slate-200 dark:stroke-slate-800"
                        />
                        <text
                          x={padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                        >
                          {pct}%
                        </text>
                      </g>
                    );
                  })}
                  <polyline
                    fill="none"
                    strokeWidth={2.5}
                    points={keepLine}
                    className="stroke-emerald-600 dark:stroke-emerald-400"
                  />
                  <polyline
                    fill="none"
                    strokeWidth={2.2}
                    strokeDasharray="5 3"
                    points={dedLine}
                    className="stroke-rose-600 dark:stroke-rose-400"
                  />
                  {result.salaryCurve.map((pt) => (
                    <text
                      key={pt.grossAnnual}
                      x={cx(pt.grossAnnual)}
                      y={cH - 10}
                      textAnchor="middle"
                      className="fill-slate-600 dark:fill-slate-400 text-[10px] font-medium"
                    >
                      {Math.round(pt.grossAnnual / 1000)}k
                    </text>
                  ))}
                </svg>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-3 py-2 font-semibold">{t('csvColGross')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('csvColNetAnnual')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('csvColMonthlyNet')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('csvColKeepPct')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('csvColDeductPct')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                    {result.salaryCurve.map((pt) => (
                      <tr key={pt.grossAnnual} className="hover:bg-slate-50 dark:hover:bg-slate-900/60">
                        <td className="px-3 py-2 font-semibold">{fmtMoney(pt.grossAnnual, sym)}</td>
                        <td className="px-3 py-2 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                          {fmtMoney(pt.netAnnual, sym)}
                        </td>
                        <td className="px-3 py-2 text-right">{fmtMoney(pt.monthlyNet, sym)}</td>
                        <td className="px-3 py-2 text-right font-semibold">{pt.keepRatePct.toFixed(1)}%</td>
                        <td className="px-3 py-2 text-right text-rose-700 dark:text-rose-400">
                          {pt.totalDeductionPct.toFixed(1)}%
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
};
