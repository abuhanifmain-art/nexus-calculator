'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { CalculatorDef } from '@/lib/types';
import { useLocale, useTranslations } from 'next-intl';
import {
  TrendingUp,
  Layers,
  Share2,
  Printer,
  Download,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Sparkles,
  Clock,
  Wallet,
} from 'lucide-react';
import {
  calculateInvestment,
  buildInvestmentCsv,
  INVESTMENT_PRESETS,
  InvestmentInput,
  ContributionFrequency,
  ContributionTiming,
  CompoundingFrequency,
} from '@/lib/utils/investmentEngine';

interface InvestmentCalculatorViewProps {
  calcDef: CalculatorDef;
}

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'AUD', symbol: 'A$' },
  { code: 'CHF', symbol: 'CHF' },
] as const;

type CurrencyCode = (typeof CURRENCIES)[number]['code'];

type NumericKey =
  | 'startingAmount'
  | 'additionalContribution'
  | 'annualStepUpPct'
  | 'expectedReturnPct'
  | 'expenseRatioPct'
  | 'inflationRatePct'
  | 'capitalGainsTaxPct'
  | 'yearsToGrow';

const PARAM_MAP: Record<string, NumericKey> = {
  st: 'startingAmount',
  ct: 'additionalContribution',
  su: 'annualStepUpPct',
  rt: 'expectedReturnPct',
  er: 'expenseRatioPct',
  inf: 'inflationRatePct',
  tx: 'capitalGainsTaxPct',
  yr: 'yearsToGrow',
};

function presetToFields(p: InvestmentInput): Record<NumericKey, string> {
  return {
    startingAmount: String(p.startingAmount),
    additionalContribution: String(p.additionalContribution),
    annualStepUpPct: String(p.annualStepUpPct),
    expectedReturnPct: String(p.expectedReturnPct),
    expenseRatioPct: String(p.expenseRatioPct),
    inflationRatePct: String(p.inflationRatePct),
    capitalGainsTaxPct: String(p.capitalGainsTaxPct),
    yearsToGrow: String(p.yearsToGrow),
  };
}

function parseField(val: string, allowNegative = false): number {
  if (!val || !val.trim()) return 0;
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return allowNegative ? n : Math.max(0, n);
}

export function InvestmentCalculatorView({ calcDef: _calcDef }: InvestmentCalculatorViewProps) {
  const locale = useLocale();
  const t = useTranslations('InvestmentCalculator');
  const isEuLocale = locale !== 'en';
  const defaultCurrency: CurrencyCode = isEuLocale ? 'EUR' : 'USD';
  const initialPreset = isEuLocale ? INVESTMENT_PRESETS.euEtf : INVESTMENT_PRESETS.sp500;

  const [currency, setCurrency] = useState<CurrencyCode>(defaultCurrency);
  const [contributionFrequency, setContributionFrequency] = useState<ContributionFrequency>(
    initialPreset.contributionFrequency
  );
  const [contributionTiming, setContributionTiming] = useState<ContributionTiming>(
    initialPreset.contributionTiming
  );
  const [compoundingFrequency, setCompoundingFrequency] = useState<CompoundingFrequency>(
    initialPreset.compoundingFrequency
  );
  const [fields, setFields] = useState<Record<NumericKey, string>>(() =>
    presetToFields(initialPreset)
  );
  const [showAdvanced, setShowAdvanced] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  // Hydrate state from URL query params on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;

    const cur = params.get('cur');
    if (cur && CURRENCIES.some((c) => c.code === cur)) setCurrency(cur as CurrencyCode);

    const cf = params.get('cf');
    if (cf === 'monthly' || cf === 'quarterly' || cf === 'annually') setContributionFrequency(cf);

    const tm = params.get('tm');
    if (tm === 'end' || tm === 'beginning') setContributionTiming(tm);

    const cp = params.get('cp');
    if (cp === 'monthly' || cp === 'quarterly' || cp === 'semiannually' || cp === 'annually') {
      setCompoundingFrequency(cp);
    }

    setFields((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const [shortKey, fieldKey] of Object.entries(PARAM_MAP)) {
        const raw = params.get(shortKey);
        if (raw !== null && raw.trim() !== '' && Number.isFinite(Number(raw))) {
          next[fieldKey] = raw;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  const curMeta = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];

  const fmtMoney = (val: number, decimals = 0) => {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(val);
    } catch {
      return `${curMeta.symbol}${Math.round(val).toLocaleString()}`;
    }
  };

  const input: InvestmentInput = useMemo(
    () => ({
      startingAmount: parseField(fields.startingAmount),
      additionalContribution: parseField(fields.additionalContribution),
      contributionFrequency,
      contributionTiming,
      annualStepUpPct: parseField(fields.annualStepUpPct),
      expectedReturnPct: parseField(fields.expectedReturnPct, true),
      compoundingFrequency,
      expenseRatioPct: parseField(fields.expenseRatioPct),
      inflationRatePct: parseField(fields.inflationRatePct),
      capitalGainsTaxPct: parseField(fields.capitalGainsTaxPct),
      yearsToGrow: Math.max(1, Math.min(60, Math.round(parseField(fields.yearsToGrow) || 1))),
    }),
    [fields, contributionFrequency, contributionTiming, compoundingFrequency]
  );

  const result = useMemo(() => calculateInvestment(input), [input]);

  const updateField = (key: NumericKey, raw: string, allowNegative = false) => {
    const regex = allowNegative ? /^-?\d*\.?\d*$/ : /^\d*\.?\d*$/;
    if (raw === '' || regex.test(raw)) {
      setFields((prev) => ({ ...prev, [key]: raw }));
    }
  };

  const applyPreset = (key: keyof typeof INVESTMENT_PRESETS) => {
    const p = INVESTMENT_PRESETS[key];
    setContributionFrequency(p.contributionFrequency);
    setContributionTiming(p.contributionTiming);
    setCompoundingFrequency(p.compoundingFrequency);
    setFields(presetToFields(p));
    if (key === 'euEtf') setCurrency('EUR');
    if (key === 'sp500') setCurrency('USD');
  };

  const handleReset = () => {
    setCurrency(defaultCurrency);
    setContributionFrequency(initialPreset.contributionFrequency);
    setContributionTiming(initialPreset.contributionTiming);
    setCompoundingFrequency(initialPreset.compoundingFrequency);
    setFields(presetToFields(initialPreset));
  };

  const handleCopyShareUrl = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('cur', currency);
    params.set('cf', contributionFrequency);
    params.set('tm', contributionTiming);
    params.set('cp', compoundingFrequency);
    for (const [shortKey, fieldKey] of Object.entries(PARAM_MAP)) {
      if (fields[fieldKey] !== '') params.set(shortKey, fields[fieldKey]);
    }
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  const handleExportCsv = () => {
    const csv = buildInvestmentCsv(result, currency);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `investment-projection-${result.yearsToGrow}yr-${currency.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Native SVG Growth Curve Geometry
  const svgW = 520;
  const svgH = 210;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const maxYears = Math.max(1, result.yearsToGrow);
  const maxVal = Math.max(
    1,
    result.startingAmount,
    ...result.yearlySchedule.map((r) => Math.max(r.endingBalance, r.cumulativePrincipal))
  );

  const xForYr = (yr: number) => padL + (yr / maxYears) * plotW;
  const yForVal = (v: number) => padT + plotH - (Math.max(0, v) / maxVal) * plotH;

  const nominalPoints = [
    `${xForYr(0).toFixed(1)},${yForVal(result.startingAmount).toFixed(1)}`,
    ...result.yearlySchedule.map((r) => `${xForYr(r.year).toFixed(1)},${yForVal(r.endingBalance).toFixed(1)}`),
  ].join(' ');

  const realPoints = [
    `${xForYr(0).toFixed(1)},${yForVal(result.startingAmount).toFixed(1)}`,
    ...result.yearlySchedule.map((r) => `${xForYr(r.year).toFixed(1)},${yForVal(r.realEndingBalance).toFixed(1)}`),
  ].join(' ');

  const principalPoints = [
    `${xForYr(0).toFixed(1)},${yForVal(result.startingAmount).toFixed(1)}`,
    ...result.yearlySchedule.map(
      (r) => `${xForYr(r.year).toFixed(1)},${yForVal(r.cumulativePrincipal).toFixed(1)}`
    ),
  ].join(' ');

  const nominalAreaPath =
    result.yearlySchedule.length > 0
      ? `M ${xForYr(0).toFixed(1)},${yForVal(result.startingAmount).toFixed(1)} ` +
        result.yearlySchedule
          .map((r) => `L ${xForYr(r.year).toFixed(1)},${yForVal(r.endingBalance).toFixed(1)}`)
          .join(' ') +
        ` L ${xForYr(maxYears).toFixed(1)},${(padT + plotH).toFixed(1)} L ${padL},${(padT + plotH).toFixed(1)} Z`
      : '';

  const fmtAxisVal = (val: number) => {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${Math.round(val / 1_000)}k`;
    return `${Math.round(val)}`;
  };

  const renderInput = (
    key: NumericKey,
    label: string,
    opts?: { prefix?: string; suffix?: string; allowNegative?: boolean }
  ) => (
    <div key={key} className="space-y-1 min-w-0">
      <label
        htmlFor={`inv-${key}`}
        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
      >
        {label}
      </label>
      <div className="relative">
        {opts?.prefix && (
          <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 dark:text-slate-500">
            {opts.prefix}
          </span>
        )}
        <input
          id={`inv-${key}`}
          type="text"
          inputMode="decimal"
          value={fields[key]}
          placeholder="0"
          onChange={(e) => updateField(key, e.target.value, opts?.allowNegative)}
          className={`w-full ${opts?.prefix ? 'ps-8' : 'ps-3'} ${
            opts?.suffix ? 'pe-11' : 'pe-3'
          } py-2 text-sm font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors`}
        />
        {opts?.suffix && (
          <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 dark:text-slate-500">
            {opts.suffix}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Main Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header & Presets Toolbar */}
        <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-5 py-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {t('title')}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {t('subtitle')}
                </p>
              </div>
            </div>

            {/* Currency Switcher */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code)}
                  className={`px-2 py-1 text-xs font-bold rounded-md transition-colors ${
                    currency === c.code
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {c.symbol}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 me-1">
                {t('presetLabel')}:
              </span>
              {(
                [
                  ['sp500', t('presetSp500')],
                  ['fire', t('presetFire')],
                  ['euEtf', t('presetEuEtf')],
                  ['starter', t('presetStarter')],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => applyPreset(k)}
                  className="px-2.5 py-1 text-xs font-medium rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-purple-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 print:hidden">
              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                {copied ? t('copiedBtn') : t('shareBtn')}
              </button>
              <button
                type="button"
                onClick={() => typeof window !== 'undefined' && window.print()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                {t('printBtn')}
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                {t('csvBtn')}
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label={t('resetBtn')}
                className="inline-flex items-center px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar-Safe 2-Column Workspace */}
        <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* LEFT: Inputs (5 cols) */}
          <div className="xl:col-span-5 min-w-0 flex flex-col gap-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 p-4 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-700/70">
                {t('coreSection')}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3.5">
                {renderInput('startingAmount', t('startingAmount'), { prefix: curMeta.symbol })}
                {renderInput('additionalContribution', t('additionalContribution'), { prefix: curMeta.symbol })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label
                    htmlFor="inv-contrib-freq"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t('contributionFrequency')}
                  </label>
                  <select
                    id="inv-contrib-freq"
                    value={contributionFrequency}
                    onChange={(e) => setContributionFrequency(e.target.value as ContributionFrequency)}
                    className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="monthly">{t('freqMonthly')}</option>
                    <option value="quarterly">{t('freqQuarterly')}</option>
                    <option value="annually">{t('freqAnnually')}</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="inv-contrib-timing"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t('contributionTiming')}
                  </label>
                  <select
                    id="inv-contrib-timing"
                    value={contributionTiming}
                    onChange={(e) => setContributionTiming(e.target.value as ContributionTiming)}
                    className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="end">{t('timingEnd')}</option>
                    <option value="beginning">{t('timingBeginning')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3.5">
                {renderInput('expectedReturnPct', t('expectedReturn'), { suffix: '%', allowNegative: true })}
                <div>
                  {renderInput('yearsToGrow', t('yearsToGrow'), { suffix: t('yrsUnit') })}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {[10, 15, 20, 30, 40].map((y) => (
                      <button
                        key={y}
                        type="button"
                        onClick={() => updateField('yearsToGrow', String(y))}
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded border transition-colors ${
                          input.yearsToGrow === y
                            ? 'bg-purple-600 border-purple-600 text-white'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {y} {t('yrsUnit')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="inv-comp-freq"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {t('compoundingFrequency')}
                </label>
                <select
                  id="inv-comp-freq"
                  value={compoundingFrequency}
                  onChange={(e) => setCompoundingFrequency(e.target.value as CompoundingFrequency)}
                  className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="monthly">{t('compMonthly')}</option>
                  <option value="quarterly">{t('compQuarterly')}</option>
                  <option value="semiannually">{t('compSemiannually')}</option>
                  <option value="annually">{t('compAnnually')}</option>
                </select>
              </div>
            </div>

            {/* Collapsible Advanced: Inflation, Fee Drag, Tax & Step-Up */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 p-4">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  {t('advancedSection')}
                </span>
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showAdvanced && (
                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/60 space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3.5">
                    {renderInput('inflationRatePct', t('inflationRate'), { suffix: '%' })}
                    {renderInput('annualStepUpPct', t('annualStepUp'), { suffix: '%' })}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3.5">
                    <div>
                      {renderInput('expenseRatioPct', t('expenseRatio'), { suffix: '%' })}
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {[0, 0.05, 0.2, 1.0].map((er) => (
                          <button
                            key={er}
                            type="button"
                            onClick={() => updateField('expenseRatioPct', String(er))}
                            className="px-2 py-0.5 text-[10px] font-semibold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-purple-400"
                          >
                            {er}%
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      {renderInput('capitalGainsTaxPct', t('capitalGainsTax'), { suffix: '%' })}
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {[0, 15, 18.46, 30].map((tx) => (
                          <button
                            key={tx}
                            type="button"
                            onClick={() => updateField('capitalGainsTaxPct', String(tx))}
                            className="px-2 py-0.5 text-[10px] font-semibold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-purple-400"
                          >
                            {tx}%
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Live Executive Dashboard, SVG Growth Curve & Sensitivity (7 cols) */}
          <div className="xl:col-span-7 min-w-0 flex flex-col gap-5">
            {/* Hero Wealth Projection Card */}
            <div className="rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 dark:from-purple-700 dark:to-indigo-900 p-5 sm:p-6 text-white shadow-md">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-purple-100">
                    {input.capitalGainsTaxPct > 0 ? t('heroAfterTax') : t('heroEndBalance')} ({result.yearsToGrow}{' '}
                    {t('yrsUnit')})
                  </div>
                  <div className="text-4xl sm:text-5xl font-black tracking-tight mt-1">
                    {fmtMoney(input.capitalGainsTaxPct > 0 ? result.afterTaxBalance : result.endBalance)}
                  </div>
                  {input.capitalGainsTaxPct > 0 && (
                    <div className="text-xs text-purple-100 mt-1">
                      {t('heroEndBalance')}: <strong>{fmtMoney(result.endBalance)}</strong> (−
                      {fmtMoney(result.estimatedTax)} tax)
                    </div>
                  )}
                </div>

                {/* Rule of 72 & Real Return Badges */}
                <div className="flex flex-col gap-1.5 text-xs">
                  {result.ruleOf72Years !== null && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 font-semibold">
                      <Clock className="w-3.5 h-3.5" />
                      {t('ruleOf72Badge')}: {result.ruleOf72Years.toFixed(1)} {t('yrsUnit')}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    {t('realReturnBadge')}: {result.realAnnualReturnPct.toFixed(2)}%
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="text-purple-100">
                  {input.capitalGainsTaxPct > 0 ? t('heroRealAfterTax') : t('heroRealValue')}:
                </span>
                <span className="text-lg font-extrabold text-emerald-300">
                  {fmtMoney(
                    input.capitalGainsTaxPct > 0 ? result.realAfterTaxBalance : result.realEndBalance
                  )}
                </span>
              </div>
            </div>

            {/* 2x2 Spacious KPI Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t('kpiTotalInvested')}
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {fmtMoney(result.totalCapitalPutIn)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {(result.startingSharePct + result.contributionsSharePct).toFixed(1)}% of total
                </div>
              </div>

              <div className="rounded-xl border border-purple-200 dark:border-purple-900/60 bg-purple-50/70 dark:bg-purple-950/30 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-purple-700 dark:text-purple-400">
                  {t('kpiCompoundGains')}
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-purple-800 dark:text-purple-300 mt-1">
                  {result.totalInterest >= 0 ? '+' : ''}
                  {fmtMoney(result.totalInterest)}
                </div>
                <div className="text-[11px] font-semibold text-purple-700/80 dark:text-purple-400/80">
                  {result.gainsSharePct.toFixed(1)}% · {result.moneyMultiple.toFixed(2)}× {t('kpiMoneyMultiple')}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 col-span-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5" />
                    {t('kpiPassive4Pct')}
                  </div>
                  <div className="text-xl font-extrabold text-emerald-800 dark:text-emerald-300 mt-0.5">
                    {fmtMoney(result.monthlyPassive4PctReal)}
                    <span className="text-xs font-semibold ms-1">
                      {t('perMonth')} ({t('kpiPassiveRealSub')})
                    </span>
                  </div>
                </div>
                <div className="text-right text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                  Nominal: {fmtMoney(result.monthlyPassive4PctNominal)}
                  {t('perMonth')}
                </div>
              </div>
            </div>

            {/* Fee Drag Warning Callout (when Expense Ratio > 0) */}
            {result.lifetimeFeeDrag > 1 && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    {t('feeDragTitle')} ({input.expenseRatioPct}% TER)
                  </span>
                </div>
                <div className="text-amber-900 dark:text-amber-200">
                  <strong>−{fmtMoney(result.lifetimeFeeDrag)}</strong> {t('feeDragLost')} ({t('feeDragZeroFee')}{' '}
                  <strong>{fmtMoney(result.grossEndBalance)}</strong>)
                </div>
              </div>
            )}

            {/* Stacked Composition Bar */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                {t('compositionTitle')}
              </div>
              <div className="w-full h-4 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                <div
                  className="h-full bg-slate-600 dark:bg-slate-400"
                  style={{ width: `${result.startingSharePct}%` }}
                  title={t('compStarting')}
                />
                <div
                  className="h-full bg-blue-500"
                  style={{ width: `${result.contributionsSharePct}%` }}
                  title={t('compContribs')}
                />
                <div
                  className="h-full bg-purple-600"
                  style={{ width: `${result.gainsSharePct}%` }}
                  title={t('compGains')}
                />
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600 dark:bg-slate-400" />
                  {t('compStarting')}: <strong>{fmtMoney(result.startingAmount)}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  {t('compContribs')}: <strong>{fmtMoney(result.totalOngoingContributions)}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
                  {t('compGains')}: <strong>{fmtMoney(Math.max(0, result.totalInterest))}</strong>
                </span>
              </div>
            </div>

            {/* Native Adaptive SVG Portfolio Composition Bar */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                  {t('legendPrincipal')} / {t('legendNominal')}
                </h3>
                <span className="text-xs font-bold text-purple-600 dark:text-purple-400 tabular-nums">
                  {result.gainsSharePct.toFixed(1)}%
                </span>
              </div>
              <svg viewBox="0 0 1000 28" className="w-full h-7 rounded-lg overflow-hidden" role="img" aria-label={t('legendNominal')}>
                <rect x="0" y="0" width="1000" height="28" className="fill-slate-100 dark:fill-slate-800" />
                <rect x="0" y="0" width={Math.max(0, result.startingSharePct * 10)} height="28" className="fill-slate-500 dark:fill-slate-400" />
                <rect x={result.startingSharePct * 10} y="0" width={Math.max(0, result.contributionsSharePct * 10)} height="28" className="fill-indigo-600 dark:fill-indigo-500" />
                <rect x={(result.startingSharePct + result.contributionsSharePct) * 10} y="0" width={Math.max(0, result.gainsSharePct * 10)} height="28" className="fill-emerald-500 dark:fill-emerald-400" />
              </svg>
            </div>

            {/* Native SVG Growth Curve */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                  {t('chartTitle')}
                </h3>
                <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
                  <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400">
                    <span className="w-3 h-0.5 bg-purple-600 inline-block" /> {t('legendNominal')}
                  </span>
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <span className="w-3 h-0.5 bg-emerald-500 inline-block" /> {t('legendReal')}
                  </span>
                  <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <span className="w-3 h-0.5 border-t border-dashed border-slate-400 inline-block" />{' '}
                    {t('legendPrincipal')}
                  </span>
                </div>
              </div>

              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-52"
                role="img"
                aria-label={t('chartTitle')}
              >
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const val = maxVal * frac;
                  const y = yForVal(val);
                  return (
                    <g key={frac}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={svgW - padR}
                        y2={y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-800"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={padL - 8}
                        y={y + 3}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 text-[9px] font-semibold"
                      >
                        {fmtAxisVal(val)}
                      </text>
                    </g>
                  );
                })}

                {nominalAreaPath && <path d={nominalAreaPath} className="fill-purple-600/15 dark:fill-purple-400/20" />}
                <polyline
                  fill="none"
                  className="stroke-slate-400 dark:stroke-slate-500"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                  points={principalPoints}
                />
                <polyline
                  fill="none"
                  className="stroke-emerald-500 dark:stroke-emerald-400"
                  strokeWidth="2.2"
                  strokeDasharray="6 3"
                  points={realPoints}
                />
                <polyline
                  fill="none"
                  className="stroke-purple-600 dark:stroke-purple-400"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={nominalPoints}
                />

                {[0, Math.round(maxYears / 4), Math.round(maxYears / 2), Math.round((maxYears * 3) / 4), maxYears]
                  .filter((v, idx, arr) => arr.indexOf(v) === idx)
                  .map((yr) => (
                    <text
                      key={yr}
                      x={xForYr(yr)}
                      y={svgH - 6}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[9px] font-semibold"
                    >
                      {t('chartYearAxis')} {yr}
                    </text>
                  ))}
              </svg>
            </div>

            {/* 3-Scenario Sensitivity Band */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                {t('scenariosTitle')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {result.scenarios.map((sc) => {
                  const isBase = sc.id === 'base';
                  const title =
                    sc.id === 'conservative'
                      ? t('scenarioConservative')
                      : sc.id === 'optimistic'
                      ? t('scenarioOptimistic')
                      : t('scenarioBase');
                  return (
                    <div
                      key={sc.id}
                      className={`rounded-lg border p-3 ${
                        isBase
                          ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-700'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                        {title} ({sc.returnPct.toFixed(1)}%)
                      </div>
                      <div className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                        {fmtMoney(sc.endBalance)}
                      </div>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {t('scenarioRealLabel')}: {fmtMoney(sc.realEndBalance)}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t('scenarioPassiveLabel')}: {fmtMoney(sc.monthlyPassive4PctReal)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Year-by-Year Portfolio Growth Schedule */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('scheduleTitle')}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/40 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="px-4 py-3 font-semibold">{t('colYear')}</th>
                <th className="px-4 py-3 font-semibold text-right">{t('colStart')}</th>
                <th className="px-4 py-3 font-semibold text-right">{t('colContrib')}</th>
                <th className="px-4 py-3 font-semibold text-right">{t('colInterest')}</th>
                <th className="px-4 py-3 font-semibold text-right">{t('colEndNominal')}</th>
                <th className="px-4 py-3 font-semibold text-right">{t('colEndReal')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {result.yearlySchedule.map((row) => (
                <tr key={row.year} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                    {t('colYear')} {row.year}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">
                    {fmtMoney(row.startingBalance)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-blue-700 dark:text-blue-400 font-medium">
                    {fmtMoney(row.annualContribution)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-purple-700 dark:text-purple-400 font-semibold">
                    {row.annualInterest >= 0 ? '+' : ''}
                    {fmtMoney(row.annualInterest)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                    {fmtMoney(row.endingBalance)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                    {fmtMoney(row.realEndingBalance)}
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
