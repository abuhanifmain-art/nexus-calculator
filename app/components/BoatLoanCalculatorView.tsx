'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { CalculatorDef } from '@/lib/types';
import { useLocale, useTranslations } from 'next-intl';
import {
  Ship,
  Anchor,
  Share2,
  Printer,
  Download,
  RotateCcw,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  PieChart as PieChartIcon,
  Calendar,
  Sparkles,
} from 'lucide-react';
import {
  calculateBoatLoan,
  buildBoatLoanCsv,
  BOAT_PRESETS,
  BoatLoanInput,
  UnderwaterRisk,
} from '@/lib/utils/boatLoanEngine';

interface BoatLoanCalculatorViewProps {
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
  | 'boatPrice'
  | 'downPayment'
  | 'tradeInValue'
  | 'salesTaxPct'
  | 'closingFees'
  | 'interestRatePct'
  | 'termMonths'
  | 'extraMonthlyPayment'
  | 'annualSlipStorage'
  | 'annualInsurance'
  | 'annualMaintenance'
  | 'annualFuel';

const PARAM_MAP: Record<string, NumericKey> = {
  p: 'boatPrice',
  dp: 'downPayment',
  ti: 'tradeInValue',
  tx: 'salesTaxPct',
  fee: 'closingFees',
  apr: 'interestRatePct',
  tm: 'termMonths',
  ex: 'extraMonthlyPayment',
  sl: 'annualSlipStorage',
  ins: 'annualInsurance',
  mn: 'annualMaintenance',
  fl: 'annualFuel',
};

function presetToFields(preset: BoatLoanInput, isEuLocale: boolean): Record<NumericKey, string> {
  return {
    boatPrice: String(preset.boatPrice),
    downPayment: String(preset.downPayment),
    tradeInValue: String(preset.tradeInValue),
    salesTaxPct: String(isEuLocale ? 0 : preset.salesTaxPct),
    closingFees: String(preset.closingFees),
    interestRatePct: String(preset.interestRatePct),
    termMonths: String(preset.termMonths),
    extraMonthlyPayment: String(preset.extraMonthlyPayment),
    annualSlipStorage: String(preset.annualSlipStorage),
    annualInsurance: String(preset.annualInsurance),
    annualMaintenance: String(preset.annualMaintenance),
    annualFuel: String(preset.annualFuel),
  };
}

function parseField(val: string): number {
  if (!val || !val.trim()) return 0;
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function BoatLoanCalculatorView({ calcDef: _calcDef }: BoatLoanCalculatorViewProps) {
  const locale = useLocale();
  const t = useTranslations('BoatLoanCalculator');
  const isEuLocale = locale !== 'en';
  const defaultCurrency: CurrencyCode = isEuLocale ? 'EUR' : 'USD';

  const [currency, setCurrency] = useState<CurrencyCode>(defaultCurrency);
  const [fields, setFields] = useState<Record<NumericKey, string>>(() =>
    presetToFields(BOAT_PRESETS.pontoon, isEuLocale)
  );
  const [tradeInTaxCredit, setTradeInTaxCredit] = useState<boolean>(true);
  const [rollTaxAndFeesIntoLoan, setRollTaxAndFeesIntoLoan] = useState<boolean>(true);
  const [showOwnership, setShowOwnership] = useState<boolean>(true);
  const [scheduleTab, setScheduleTab] = useState<'yearly' | 'monthly'>('yearly');
  const [showAllMonths, setShowAllMonths] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Hydrate state from URL query params on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;

    const cur = params.get('cur');
    if (cur && CURRENCIES.some((c) => c.code === cur)) {
      setCurrency(cur as CurrencyCode);
    }
    if (params.get('tic') === '0') setTradeInTaxCredit(false);
    if (params.get('roll') === '0') setRollTaxAndFeesIntoLoan(false);

    setFields((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const [shortKey, fieldKey] of Object.entries(PARAM_MAP)) {
        const raw = params.get(shortKey);
        if (raw !== null && raw.trim() !== '' && Number.isFinite(Number(raw))) {
          next[fieldKey] = String(Math.max(0, Number(raw)));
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
      return `${curMeta.symbol}${val.toFixed(decimals)}`;
    }
  };

  const loanInput: BoatLoanInput = useMemo(
    () => ({
      boatPrice: parseField(fields.boatPrice),
      downPayment: parseField(fields.downPayment),
      tradeInValue: parseField(fields.tradeInValue),
      tradeInTaxCredit,
      salesTaxPct: parseField(fields.salesTaxPct),
      rollTaxAndFeesIntoLoan,
      closingFees: parseField(fields.closingFees),
      interestRatePct: parseField(fields.interestRatePct),
      termMonths: Math.max(6, Math.min(360, Math.round(parseField(fields.termMonths) || 180))),
      extraMonthlyPayment: parseField(fields.extraMonthlyPayment),
      annualSlipStorage: parseField(fields.annualSlipStorage),
      annualInsurance: parseField(fields.annualInsurance),
      annualMaintenance: parseField(fields.annualMaintenance),
      annualFuel: parseField(fields.annualFuel),
    }),
    [fields, tradeInTaxCredit, rollTaxAndFeesIntoLoan]
  );

  const result = useMemo(() => calculateBoatLoan(loanInput), [loanInput]);

  const updateField = (key: NumericKey, raw: string) => {
    if (raw === '' || /^\d*\.?\d*$/.test(raw)) {
      setFields((prev) => ({ ...prev, [key]: raw }));
    }
  };

  const applyDownPct = (pct: number) => {
    const price = parseField(fields.boatPrice);
    if (price <= 0) return;
    setFields((prev) => ({ ...prev, downPayment: String(Math.round((price * pct) / 100)) }));
  };

  const applyPreset = (key: keyof typeof BOAT_PRESETS) => {
    const p = BOAT_PRESETS[key];
    setTradeInTaxCredit(p.tradeInTaxCredit);
    setRollTaxAndFeesIntoLoan(p.rollTaxAndFeesIntoLoan);
    setFields(presetToFields(p, isEuLocale));
  };

  const handleReset = () => {
    setCurrency(defaultCurrency);
    applyPreset('pontoon');
  };

  const handleCopyShareUrl = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('cur', currency);
    if (!tradeInTaxCredit) params.set('tic', '0');
    if (!rollTaxAndFeesIntoLoan) params.set('roll', '0');
    for (const [shortKey, fieldKey] of Object.entries(PARAM_MAP)) {
      const v = parseField(fields[fieldKey]);
      if (v > 0 || fieldKey === 'salesTaxPct') params.set(shortKey, String(v));
    }
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  const handleExportCsv = () => {
    const csv = buildBoatLoanCsv(result, currency, scheduleTab);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `boat-loan-${scheduleTab}-${currency.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Native SVG Donut Breakdown Geometry
  const donutSlices = [
    { key: 'principal', label: t('chartPrincipal'), value: result.loanAmount, color: '#2563eb' },
    { key: 'interest', label: t('chartInterest'), value: result.totalInterest, color: '#f59e0b' },
    { key: 'cash', label: t('chartCashDown'), value: result.cashDueAtClosing, color: '#10b981' },
  ].filter((s) => s.value > 0.01);

  const donutTotal = donutSlices.reduce((s, x) => s + x.value, 0);
  const donutRadius = 60;
  const donutCirc = 2 * Math.PI * donutRadius;
  const donutSegments = donutSlices.map((s, idx) => {
    const prevSum = donutSlices.slice(0, idx).reduce((acc, item) => acc + item.value, 0);
    const frac = donutTotal > 0 ? s.value / donutTotal : 0;
    const prevFrac = donutTotal > 0 ? prevSum / donutTotal : 0;
    const dashLen = frac * donutCirc;
    const dashOffset = -prevFrac * donutCirc;
    return { ...s, frac, dashLen, dashOffset };
  });

  // Native SVG Amortization Balance Curve Geometry
  const curveW = 460;
  const curveH = 175;
  const padL = 48;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const plotW = curveW - padL - padR;
  const plotH = curveH - padT - padB;
  const maxYears = Math.max(1, result.yearlySchedule.length);
  const maxBal = Math.max(1, result.loanAmount);

  const xForYear = (yr: number) => padL + (yr / maxYears) * plotW;
  const yForBal = (bal: number) => padT + plotH - (Math.max(0, bal) / maxBal) * plotH;

  const activeCurvePoints = [
    `${xForYear(0).toFixed(1)},${yForBal(result.loanAmount).toFixed(1)}`,
    ...result.yearlySchedule.map((r) => `${xForYear(r.year).toFixed(1)},${yForBal(r.endingBalance).toFixed(1)}`),
  ].join(' ');

  const baselineCurvePoints = [
    `${xForYear(0).toFixed(1)},${yForBal(result.loanAmount).toFixed(1)}`,
    ...result.yearlySchedule.map(
      (r) => `${xForYear(r.year).toFixed(1)},${yForBal(r.baselineEndingBalance).toFixed(1)}`
    ),
  ].join(' ');

  const activeAreaPath =
    result.yearlySchedule.length > 0
      ? `M ${xForYear(0).toFixed(1)},${yForBal(result.loanAmount).toFixed(1)} ` +
        result.yearlySchedule
          .map((r) => `L ${xForYear(r.year).toFixed(1)},${yForBal(r.endingBalance).toFixed(1)}`)
          .join(' ') +
        ` L ${xForYear(result.yearlySchedule[result.yearlySchedule.length - 1].year).toFixed(1)},${(
          padT + plotH
        ).toFixed(1)} L ${padL},${(padT + plotH).toFixed(1)} Z`
      : '';

  const riskConfig: Record<UnderwaterRisk, { cls: string; icon: React.ReactNode; label: string }> = {
    low: {
      cls: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300',
      icon: <CheckCircle2 className="w-4 h-4 shrink-0" />,
      label: t('riskLow'),
    },
    moderate: {
      cls: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300',
      icon: <AlertTriangle className="w-4 h-4 shrink-0" />,
      label: t('riskModerate'),
    },
    high: {
      cls: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300',
      icon: <ShieldAlert className="w-4 h-4 shrink-0" />,
      label: t('riskHigh'),
    },
  };

  const activeRisk = riskConfig[result.underwaterRisk];

  const displayedMonths = showAllMonths
    ? result.monthlySchedule
    : result.monthlySchedule.slice(0, 24);

  const renderInput = (
    key: NumericKey,
    label: string,
    opts?: { prefix?: string; suffix?: string; hint?: string }
  ) => (
    <div key={key} className="space-y-1">
      <label
        htmlFor={`boat-${key}`}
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
          id={`boat-${key}`}
          type="text"
          inputMode="decimal"
          value={fields[key]}
          placeholder="0"
          onChange={(e) => updateField(key, e.target.value)}
          className={`w-full ${opts?.prefix ? 'ps-8' : 'ps-3'} ${
            opts?.suffix ? 'pe-12' : 'pe-3'
          } py-2 text-sm font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors`}
        />
        {opts?.suffix && (
          <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 dark:text-slate-500">
            {opts.suffix}
          </span>
        )}
      </div>
      {opts?.hint && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400">{opts.hint}</p>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Main Calculator Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header & Presets Toolbar */}
        <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-5 py-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Ship className="w-5 h-5" />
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
                      ? 'bg-blue-600 text-white'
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
                  ['pontoon', t('presetPontoon')],
                  ['centerConsole', t('presetCenterConsole')],
                  ['cruiser', t('presetCruiser')],
                  ['usedSkiff', t('presetUsedSkiff')],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => applyPreset(k)}
                  className="px-2.5 py-1 text-xs font-medium rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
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

        {/* 2-Column Body */}
        <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* LEFT: Financing & Ownership Inputs (5 cols) */}
          <div className="xl:col-span-5 min-w-0 flex flex-col gap-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 p-4 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-700/70">
                <Anchor className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                {t('financingSection')}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3.5">
                {renderInput('boatPrice', t('boatPrice'), { prefix: curMeta.symbol })}
                <div>
                  {renderInput('downPayment', `${t('downPayment')} (${result.effectiveDownPct.toFixed(0)}%)`, {
                    prefix: curMeta.symbol,
                  })}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {[10, 15, 20, 25].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => applyDownPct(pct)}
                        className="px-2 py-0.5 text-[11px] font-semibold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600"
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3.5">
                {renderInput('interestRatePct', t('interestRatePct'), { suffix: '%' })}
                <div>
                  {renderInput('termMonths', t('termMonths'), { suffix: t('monthsUnit') })}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {[60, 120, 144, 180, 240].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => updateField('termMonths', String(m))}
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded border transition-colors ${
                          loanInput.termMonths === m
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                        }`}
                      >
                        {m / 12} {t('yearsUnit')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3.5">
                {renderInput('tradeInValue', t('tradeInValue'), { prefix: curMeta.symbol })}
                {renderInput('salesTaxPct', t('salesTaxPct'), { suffix: '%' })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3.5">
                {renderInput('closingFees', t('closingFees'), { prefix: curMeta.symbol })}
                {renderInput('extraMonthlyPayment', t('extraMonthlyPayment'), {
                  prefix: curMeta.symbol,
                  hint: t('extraPaymentHint'),
                })}
              </div>

              {/* Tax & Trade-In Toggles */}
              <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRollTaxAndFeesIntoLoan(true)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      rollTaxAndFeesIntoLoan
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {t('rollTaxFees')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRollTaxAndFeesIntoLoan(false)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      !rollTaxAndFeesIntoLoan
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {t('payTaxUpfront')}
                  </button>
                </div>

                {loanInput.tradeInValue > 0 && (
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={tradeInTaxCredit}
                      onChange={(e) => setTradeInTaxCredit(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    {t('tradeInTaxCredit')}
                  </label>
                )}
              </div>
            </div>

            {/* Collapsible Annual Boat Ownership Costs (10% Rule) */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 p-4">
              <button
                type="button"
                onClick={() => setShowOwnership((v) => !v)}
                className="w-full flex items-center justify-between gap-2 text-left"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('ownershipSection')}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t('ownershipToggleHint')}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0">
                  {fmtMoney(result.monthlyOwnershipExtras)}
                  {t('perMonth')}
                  {showOwnership ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>

              {showOwnership && (
                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/70 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {renderInput('annualSlipStorage', t('annualSlipStorage'), { prefix: curMeta.symbol })}
                  {renderInput('annualInsurance', t('annualInsurance'), { prefix: curMeta.symbol })}
                  {renderInput('annualMaintenance', t('annualMaintenance'), { prefix: curMeta.symbol })}
                  {renderInput('annualFuel', t('annualFuel'), { prefix: curMeta.symbol })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Hero Dashboard, Charts, Equity Risk & Term Matrix (7 cols) */}
          <div className="xl:col-span-7 min-w-0 flex flex-col gap-5">
            {/* Hero Monthly Payment Banner */}
            <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 dark:from-blue-700 dark:to-indigo-900 p-5 sm:p-6 text-white shadow-md relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 opacity-10 pointer-events-none">
                <Ship className="w-36 h-36" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end relative">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                    {t('heroMonthlyLabel')}
                  </div>
                  <div className="text-4xl sm:text-5xl font-black tracking-tight mt-1">
                    {fmtMoney(result.monthlyPayment, 2)}
                  </div>
                  <div className="text-xs text-blue-100 mt-1.5">
                    {t('heroForTerm')} <strong>{result.actualMonths}</strong> {t('heroMonthsPaidOff')}
                    {loanInput.extraMonthlyPayment > 0 && (
                      <span className="ms-2 inline-block bg-white/15 px-2 py-0.5 rounded-full font-semibold">
                        {t('heroWithExtra')} {fmtMoney(result.monthlyPaymentWithExtra, 2)}
                      </span>
                    )}
                  </div>
                </div>

                {/* True Monthly Ownership Callout */}
                <div className="rounded-xl bg-white/12 backdrop-blur-xs border border-white/15 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-100">
                    {t('kpiTrueMonthly')}
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-0.5">
                    {fmtMoney(result.totalMonthlyWithOwnership, 0)}
                    <span className="text-xs font-semibold text-blue-100 ms-1">{t('perMonth')}</span>
                  </div>
                  <div className="text-[11px] text-blue-100/90 mt-0.5">{t('kpiTrueMonthlySub')}</div>
                </div>
              </div>
            </div>

            {/* Extra Payment Savings Banner */}
            {result.interestSaved > 1 && (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-300">
                  <Sparkles className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-bold">{t('savingsBannerTitle')}</span>
                </div>
                <div className="flex flex-wrap gap-4 text-sm">
                  <div>
                    <span className="text-xs text-emerald-700 dark:text-emerald-400 me-1.5">
                      {t('savingsInterestLabel')}:
                    </span>
                    <strong className="text-emerald-900 dark:text-emerald-200">
                      {fmtMoney(result.interestSaved, 0)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-emerald-700 dark:text-emerald-400 me-1.5">
                      {t('savingsTimeLabel')}:
                    </span>
                    <strong className="text-emerald-900 dark:text-emerald-200">
                      {result.monthsSaved} {t('heroMonthsPaidOff')} ({(result.monthsSaved / 12).toFixed(1)}{' '}
                      {t('yearsUnit')})
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {/* 4 Core Financial KPI Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t('kpiLoanAmount')}
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                  {fmtMoney(result.loanAmount)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  LTV {result.ltvPct.toFixed(0)}%
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t('kpiCashClosing')}
                </div>
                <div className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                  {fmtMoney(result.cashDueAtClosing)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tax: {fmtMoney(result.salesTaxAmount)}
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                  {t('kpiTotalInterest')}
                </div>
                <div className="text-lg font-extrabold text-amber-800 dark:text-amber-300 mt-1">
                  {fmtMoney(result.totalInterest)}
                </div>
                <div className="text-[11px] text-amber-700/80 dark:text-amber-400/80">
                  {result.loanAmount > 0
                    ? `${((result.totalInterest / result.loanAmount) * 100).toFixed(1)}% of loan`
                    : '0%'}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t('kpiTotalCost')}
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                  {fmtMoney(result.totalOutOfPocketCost)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t('kpiOwnershipExtras')}: {fmtMoney(result.monthlyOwnershipExtras)}
                  {t('perMonth')}
                </div>
              </div>
            </div>

            {/* Year-3 Underwater / Negative Equity Risk Analyzer */}
            {result.loanAmount > 0 && (
              <div className={`rounded-xl border p-4 space-y-2.5 ${activeRisk.cls}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5">
                    {activeRisk.icon}
                    {t('equityCheckTitle')}
                  </div>
                  <span className="text-xs font-extrabold">{activeRisk.label}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                  <div>
                    <div className="opacity-75">{t('equityEstValue')}</div>
                    <div className="font-bold text-sm">{fmtMoney(result.estimatedYear3Value)}</div>
                  </div>
                  <div>
                    <div className="opacity-75">{t('equityYear3Bal')}</div>
                    <div className="font-bold text-sm">{fmtMoney(result.year3Balance)}</div>
                  </div>
                  <div>
                    <div className="opacity-75">{t('equityNetPosition')}</div>
                    <div className="font-bold text-sm">
                      {result.year3Equity >= 0 ? '+' : ''}
                      {fmtMoney(result.year3Equity)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2 Adaptive Native SVG Charts */}
            {result.loanAmount > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {/* Donut Breakdown */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between min-w-0">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-2">
                    <PieChartIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    {t('chartBreakdownTitle')}
                  </h3>
                  <div className="flex justify-center my-1">
                    <div className="relative w-36 h-36">
                      <svg viewBox="0 0 160 160" className="w-36 h-36 -rotate-90" role="img" aria-label={t('chartBreakdownTitle')}>
                        {donutSegments.map((seg) => (
                          <circle
                            key={seg.key}
                            cx="80"
                            cy="80"
                            r={donutRadius}
                            fill="none"
                            stroke={seg.color}
                            strokeWidth="20"
                            strokeDasharray={`${Math.max(0, seg.dashLen - 1.5)} ${donutCirc}`}
                            strokeDashoffset={seg.dashOffset}
                          />
                        ))}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {fmtMoney(donutTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5 mt-2">
                    {donutSegments.map((seg) => (
                      <div key={seg.key} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                          {seg.label}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {fmtMoney(seg.value)} ({(seg.frac * 100).toFixed(0)}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Loan Balance Amortization Curve */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <TrendingDown className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      {t('chartCurveTitle')}
                    </h3>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                        <span className="w-3 h-0.5 bg-blue-600 inline-block" />
                        {loanInput.extraMonthlyPayment > 0
                          ? t('chartAcceleratedLine')
                          : t('chartBaselineLine')}
                      </span>
                      {loanInput.extraMonthlyPayment > 0 && (
                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <span className="w-3 h-0.5 border-t border-dashed border-slate-400 inline-block" />
                          {t('chartBaselineLine')}
                        </span>
                      )}
                    </div>
                  </div>

                  <svg
                    viewBox={`0 0 ${curveW} ${curveH}`}
                    className="w-full h-44"
                    role="img"
                    aria-label={t('chartCurveTitle')}
                  >
                    {[0, 0.5, 1].map((frac) => {
                      const val = maxBal * frac;
                      const y = yForBal(val);
                      return (
                        <g key={frac}>
                          <line
                            x1={padL}
                            y1={y}
                            x2={curveW - padR}
                            y2={y}
                            stroke="currentColor"
                            className="text-slate-200 dark:text-slate-800"
                            strokeDasharray="3 3"
                          />
                          <text
                            x={padL - 6}
                            y={y + 3}
                            textAnchor="end"
                            className="fill-slate-400 dark:fill-slate-500 text-[9px] font-semibold"
                          >
                            {val >= 1000 ? `${Math.round(val / 1000)}k` : Math.round(val)}
                          </text>
                        </g>
                      );
                    })}

                    {activeAreaPath && (
                      <path d={activeAreaPath} className="fill-blue-600/15 dark:fill-blue-400/20" />
                    )}

                    {loanInput.extraMonthlyPayment > 0 && (
                      <polyline
                        fill="none"
                        className="stroke-slate-400 dark:stroke-slate-500"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        points={baselineCurvePoints}
                      />
                    )}

                    <polyline
                      fill="none"
                      className="stroke-blue-600 dark:stroke-blue-400"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={activeCurvePoints}
                    />

                    {[0, Math.round(maxYears / 2), maxYears].map((yr) => (
                      <text
                        key={yr}
                        x={xForYear(yr)}
                        y={curveH - 6}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[9px] font-semibold"
                      >
                        {t('chartYearAxis')} {yr}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                {t('noLoanNote')}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Side-by-Side Marine Term Comparison Matrix */}
      {result.loanAmount > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              {t('termMatrixTitle')}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-800/40 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <th className="px-4 py-3 font-semibold">{t('colTerm')}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t('colMonthlyPmt')}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t('colTotalInterest')}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t('colInterestRatio')}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t('colTotalPaid')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {result.termComparison.map((row) => (
                  <tr
                    key={row.termMonths}
                    onClick={() => updateField('termMonths', String(row.termMonths))}
                    className={`cursor-pointer transition-colors ${
                      row.isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 font-semibold'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="px-4 py-2.5 text-slate-900 dark:text-slate-100">
                      {row.termYears} {t('yearsUnit')} ({row.termMonths} {t('monthsUnit')})
                      {row.isSelected && (
                        <span className="ms-2 px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-600 text-white">
                          {t('selectedBadge')}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-blue-700 dark:text-blue-400">
                      {fmtMoney(row.monthlyPayment, 2)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-amber-700 dark:text-amber-400">
                      {fmtMoney(row.totalInterest, 0)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400">
                      {row.interestPctOfPrincipal.toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-900 dark:text-slate-100">
                      {fmtMoney(row.totalLoanPaid, 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Interactive Amortization Schedule (Yearly & Monthly) */}
      {result.yearlySchedule.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t('scheduleTitle')}
            </h3>
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
              <button
                type="button"
                onClick={() => setScheduleTab('yearly')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  scheduleTab === 'yearly'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t('viewYearly')}
              </button>
              <button
                type="button"
                onClick={() => setScheduleTab('monthly')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  scheduleTab === 'monthly'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t('viewMonthly')}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {scheduleTab === 'yearly' ? (
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 dark:bg-slate-800/40 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <th className="px-4 py-3 font-semibold">{t('colYear')}</th>
                    <th className="px-4 py-3 font-semibold text-right">{t('colPayment')}</th>
                    <th className="px-4 py-3 font-semibold text-right">{t('colPrincipal')}</th>
                    <th className="px-4 py-3 font-semibold text-right">{t('colInterest')}</th>
                    <th className="px-4 py-3 font-semibold text-right">{t('colCumInterest')}</th>
                    <th className="px-4 py-3 font-semibold text-right">{t('colBalance')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.yearlySchedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                        {t('colYear')} {row.year}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-800 dark:text-slate-200">
                        {fmtMoney(row.totalPayment, 2)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                        {fmtMoney(row.principalPaid, 2)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-amber-700 dark:text-amber-400">
                        {fmtMoney(row.interestPaid, 2)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-500 dark:text-slate-400">
                        {fmtMoney(row.cumulativeInterest, 0)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                        {fmtMoney(row.endingBalance, 2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div>
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 dark:bg-slate-800/40 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                      <th className="px-4 py-3 font-semibold">{t('colMonth')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{t('colPayment')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{t('colPrincipal')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{t('colInterest')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{t('colExtra')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{t('colBalance')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {displayedMonths.map((row) => (
                      <tr key={row.month} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-2 font-semibold text-slate-800 dark:text-slate-200">
                          #{row.month}
                        </td>
                        <td className="px-4 py-2 text-right text-slate-800 dark:text-slate-200">
                          {fmtMoney(row.payment, 2)}
                        </td>
                        <td className="px-4 py-2 text-right text-emerald-700 dark:text-emerald-400">
                          {fmtMoney(row.principal, 2)}
                        </td>
                        <td className="px-4 py-2 text-right text-amber-700 dark:text-amber-400">
                          {fmtMoney(row.interest, 2)}
                        </td>
                        <td className="px-4 py-2 text-right text-blue-600 dark:text-blue-400">
                          {row.extraPrincipal > 0 ? fmtMoney(row.extraPrincipal, 2) : '—'}
                        </td>
                        <td className="px-4 py-2 text-right font-bold text-slate-900 dark:text-white">
                          {fmtMoney(row.endingBalance, 2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {result.monthlySchedule.length > 24 && (
                  <div className="p-3 text-center border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setShowAllMonths((v) => !v)}
                      className="px-4 py-1.5 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors"
                    >
                      {showAllMonths
                        ? t('showFirst24')
                        : `${t('showAllMonths')} (${result.monthlySchedule.length})`}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
