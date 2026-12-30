'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { CalculatorDef } from '@/lib/types';
import { useLocale, useTranslations } from 'next-intl';
import {
  CreditCard,
  AlertTriangle,
  Flame,
  TrendingDown,
  ShieldCheck,
  Sparkles,
  Share2,
  Printer,
  Download,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  BarChart3,
  ArrowRightLeft,
} from 'lucide-react';
import {
  calculateCreditCardMinPayment,
  buildCreditCardCsv,
  CC_PRESETS,
  CreditCardMinInput,
  MinPaymentFormula,
} from '@/lib/utils/creditCardMinPaymentEngine';

interface Props {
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
  | 'balance'
  | 'aprPct'
  | 'minPct'
  | 'minFloor'
  | 'fixedMonthlyPayment'
  | 'creditLimit'
  | 'btPromoMonths'
  | 'btFeePct'
  | 'refinanceAprPct'
  | 'refinanceTermMonths';

const PARAM_MAP: Record<string, NumericKey> = {
  bal: 'balance',
  apr: 'aprPct',
  mp: 'minPct',
  fl: 'minFloor',
  fix: 'fixedMonthlyPayment',
  lim: 'creditLimit',
  btm: 'btPromoMonths',
  btf: 'btFeePct',
  rapr: 'refinanceAprPct',
  rtm: 'refinanceTermMonths',
};

function presetToFields(p: CreditCardMinInput): Record<NumericKey, string> {
  return {
    balance: String(p.balance),
    aprPct: String(p.aprPct),
    minPct: String(p.minPct),
    minFloor: String(p.minFloor),
    fixedMonthlyPayment: String(p.fixedMonthlyPayment),
    creditLimit: String(p.creditLimit ?? 0),
    btPromoMonths: String(p.btPromoMonths ?? 18),
    btFeePct: String(p.btFeePct ?? 3),
    refinanceAprPct: String(p.refinanceAprPct ?? 9.99),
    refinanceTermMonths: String(p.refinanceTermMonths ?? 36),
  };
}

function parseField(val: string): number {
  if (!val || !val.trim()) return 0;
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function CreditCardMinimumPaymentView({ calcDef: _calcDef }: Props) {
  const locale = useLocale();
  const t = useTranslations('CreditCardMinPayment');
  const isEuLocale = locale !== 'en';
  const defaultCurrency: CurrencyCode = isEuLocale ? 'EUR' : 'USD';
  const initialPreset = isEuLocale ? CC_PRESETS.euRevolving : CC_PRESETS.usRevolving;

  const [currency, setCurrency] = useState<CurrencyCode>(defaultCurrency);
  const [formula, setFormula] = useState<MinPaymentFormula>(initialPreset.formula);
  const [fields, setFields] = useState<Record<NumericKey, string>>(() =>
    presetToFields(initialPreset)
  );
  const [showRefiSettings, setShowRefiSettings] = useState<boolean>(false);
  const [scheduleTab, setScheduleTab] = useState<'minimum' | 'fixed'>('minimum');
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
    const fm = params.get('fm');
    if (fm === 'pctPlusInterest' || fm === 'flatPct') {
      setFormula(fm);
    }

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

  const fmtMoney = (val: number, decimals = 2) => {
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

  const fmtDuration = (months: number | null) => {
    if (months === null) return t('neverLabel');
    if (months === 0) return `0 ${t('monthsUnit')}`;
    const y = Math.floor(months / 12);
    const m = months % 12;
    if (y === 0) return `${m} ${t('monthsUnit')}`;
    if (m === 0) return `${y} ${t('yrsShort')}`;
    return `${y} ${t('yrsShort')}, ${m} ${t('mosShort')}`;
  };

  const input: CreditCardMinInput = useMemo(
    () => ({
      balance: parseField(fields.balance),
      aprPct: parseField(fields.aprPct),
      formula,
      minPct: parseField(fields.minPct),
      minFloor: parseField(fields.minFloor),
      fixedMonthlyPayment: parseField(fields.fixedMonthlyPayment),
      creditLimit: parseField(fields.creditLimit),
      btPromoMonths: parseField(fields.btPromoMonths) || 18,
      btFeePct: parseField(fields.btFeePct),
      refinanceAprPct: parseField(fields.refinanceAprPct),
      refinanceTermMonths: parseField(fields.refinanceTermMonths) || 36,
    }),
    [fields, formula]
  );

  const result = useMemo(() => calculateCreditCardMinPayment(input), [input]);

  const updateField = (key: NumericKey, raw: string) => {
    if (raw === '' || /^\d*\.?\d*$/.test(raw)) {
      setFields((prev) => ({ ...prev, [key]: raw }));
    }
  };

  const handleFormulaSwitch = (nextFormula: MinPaymentFormula) => {
    setFormula(nextFormula);
    setFields((prev) => ({
      ...prev,
      minPct: nextFormula === 'pctPlusInterest' ? '1' : '3',
    }));
  };

  const applyPreset = (key: keyof typeof CC_PRESETS) => {
    const p = CC_PRESETS[key];
    setFormula(p.formula);
    setFields(presetToFields(p));
    if (key === 'euRevolving') setCurrency('EUR');
    if (key === 'usRevolving') setCurrency('USD');
  };

  const handleReset = () => {
    setCurrency(defaultCurrency);
    setFormula(initialPreset.formula);
    setFields(presetToFields(initialPreset));
  };

  const handleCopyShareUrl = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    params.set('cur', currency);
    params.set('fm', formula);
    for (const [shortKey, fieldKey] of Object.entries(PARAM_MAP)) {
      const v = parseField(fields[fieldKey]);
      if (v > 0) params.set(shortKey, String(v));
    }
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  const handleExportCsv = () => {
    const csv = buildCreditCardCsv(result, currency, scheduleTab);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `credit-card-min-payment-${scheduleTab}-${currency.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Multi-Curve SVG Payoff Chart Geometry
  const curveW = 480;
  const curveH = 185;
  const padL = 48;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const plotW = curveW - padL - padR;
  const plotH = curveH - padT - padB;

  const minYears = result.minimumPath.yearlySchedule.length;
  const fixedYears = result.userFixedPath.yearlySchedule.length;
  const cardActYears = result.cardAct36Path.yearlySchedule.length;
  const maxYears = Math.max(3, minYears, fixedYears, cardActYears);
  const maxBal = Math.max(1, result.balance);

  const xForYr = (yr: number) => padL + (yr / maxYears) * plotW;
  const yForBal = (bal: number) => padT + plotH - (Math.max(0, bal) / maxBal) * plotH;

  const makePoints = (rows: Array<{ year: number; endingBalance: number }>) => {
    if (rows.length === 0) return '';
    return [
      `${xForYr(0).toFixed(1)},${yForBal(result.balance).toFixed(1)}`,
      ...rows.map((r) => `${xForYr(r.year).toFixed(1)},${yForBal(r.endingBalance).toFixed(1)}`),
    ].join(' ');
  };

  const minPoints = makePoints(result.minimumPath.yearlySchedule);
  const fixedPoints = makePoints(result.userFixedPath.yearlySchedule);
  const cardActPoints = makePoints(result.cardAct36Path.yearlySchedule);

  // Horizontal Stacked Bar Comparison Data
  const barScenarios = [
    {
      label: t('legendMin'),
      interest: result.minimumPath.totalInterest,
      total: result.minimumPath.totalPaid,
      color: 'bg-rose-500',
    },
    {
      label: t('legendFixed'),
      interest: result.userFixedPath.totalInterest,
      total: result.userFixedPath.totalPaid,
      color: 'bg-blue-500',
    },
    {
      label: t('legend3Yr'),
      interest: result.cardAct36Path.totalInterest,
      total: result.cardAct36Path.totalPaid,
      color: 'bg-emerald-500',
    },
    {
      label: t('btCardTitle'),
      interest: result.balanceTransfer.transferFee,
      total: result.balanceTransfer.totalToRepay,
      color: 'bg-teal-500',
    },
  ];
  const maxBarTotal = Math.max(
    result.balance,
    ...barScenarios.map((s) => s.total ?? 0)
  );

  const activeSchedule =
    scheduleTab === 'fixed'
      ? result.userFixedPath.yearlySchedule
      : result.minimumPath.yearlySchedule;

  const renderInput = (
    key: NumericKey,
    label: string,
    opts?: { prefix?: string; suffix?: string }
  ) => (
    <div key={key} className="space-y-1">
      <label
        htmlFor={`cc-${key}`}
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
          id={`cc-${key}`}
          type="text"
          inputMode="decimal"
          value={fields[key]}
          placeholder="0"
          onChange={(e) => updateField(key, e.target.value)}
          className={`w-full ${opts?.prefix ? 'ps-8' : 'ps-3'} ${
            opts?.suffix ? 'pe-10' : 'pe-3'
          } py-2 text-sm font-bold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 transition-colors`}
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
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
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
                      ? 'bg-rose-600 text-white'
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
                  ['usRevolving', t('presetUs')],
                  ['avgCard', t('presetAvg')],
                  ['highDebt', t('presetHigh')],
                  ['euRevolving', t('presetEu')],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => applyPreset(k)}
                  className="px-2.5 py-1 text-xs font-medium rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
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

        {/* 2-Column Workspace */}
        <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* LEFT: Inputs (5 cols) */}
          <div className="xl:col-span-5 min-w-0 flex flex-col gap-5">
            {/* Balance & Issuer Minimum Rule */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 p-4 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-700/70">
                {t('cardSection')}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3.5">
                {renderInput('balance', t('balanceLabel'), { prefix: curMeta.symbol })}
                {renderInput('aprPct', t('aprLabel'), { suffix: '%' })}
              </div>

              {/* Formula Selector */}
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('formulaLabel')}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleFormulaSwitch('pctPlusInterest')}
                    className={`px-3 py-2 text-xs font-bold rounded-lg border transition-colors text-left sm:text-center xl:text-left ${
                      formula === 'pctPlusInterest'
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {t('formulaPctPlusInt')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormulaSwitch('flatPct')}
                    className={`px-3 py-2 text-xs font-bold rounded-lg border transition-colors text-left sm:text-center xl:text-left ${
                      formula === 'flatPct'
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {t('formulaFlatPct')}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3.5">
                <div>
                  {renderInput('minPct', t('minPctLabel'), { suffix: '%' })}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {(formula === 'pctPlusInterest' ? [1, 1.5, 2] : [2, 2.5, 3, 5]).map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => updateField('minPct', String(pct))}
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded border transition-colors ${
                          parseField(fields.minPct) === pct
                            ? 'bg-rose-600 border-rose-600 text-white'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>
                {renderInput('minFloor', t('minFloorLabel'), { prefix: curMeta.symbol })}
              </div>

              {/* Daily Interest Burn & EAR Pill Strip */}
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-rose-700 dark:text-rose-400">
                  <Flame className="w-3.5 h-3.5" />
                  {t('dailyBurnBadge')}: <strong>{fmtMoney(result.dailyInterestMonth1, 2)}{t('perDay')}</strong>
                </span>
                <span className="text-slate-600 dark:text-slate-400 font-medium">
                  {t('earBadge')}: <strong>{result.effectiveEarPct.toFixed(2)}%</strong>
                </span>
              </div>
            </div>

            {/* User Fixed Accelerated Plan */}
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-3.5">
              <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                {t('fixedPlanSection')}
              </h3>

              {renderInput('fixedMonthlyPayment', t('fixedPaymentLabel'), { prefix: curMeta.symbol })}

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    updateField('fixedMonthlyPayment', String(Math.ceil(result.minimumPath.startingPayment)))
                  }
                  className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
                >
                  {t('quickLockMin')} ({fmtMoney(result.minimumPath.startingPayment, 0)})
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateField('fixedMonthlyPayment', String(Math.ceil(result.minimumPath.startingPayment + 50)))
                  }
                  className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
                >
                  {t('quickPlus50')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateField('fixedMonthlyPayment', String(Math.ceil(result.minimumPath.startingPayment + 100)))
                  }
                  className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
                >
                  {t('quickPlus100')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateField('fixedMonthlyPayment', String(Math.ceil(result.cardAct36Path.startingPayment)))
                  }
                  className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  {t('quick3Yr')} ({fmtMoney(result.cardAct36Path.startingPayment, 0)})
                </button>
              </div>

              {renderInput('creditLimit', t('creditLimitLabel'), { prefix: curMeta.symbol })}
            </div>

            {/* Collapsible Refinance & 0% Balance Transfer Settings */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 p-4">
              <button
                type="button"
                onClick={() => setShowRefiSettings((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                <span className="flex items-center gap-1.5">
                  <ArrowRightLeft className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  {t('refiSection')}
                </span>
                {showRefiSettings ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showRefiSettings && (
                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/60 grid grid-cols-2 gap-3">
                  {renderInput('btPromoMonths', t('btPromoMonths'))}
                  {renderInput('btFeePct', t('btFeePct'), { suffix: '%' })}
                  {renderInput('refinanceAprPct', t('refiAprPct'), { suffix: '%' })}
                  {renderInput('refinanceTermMonths', t('refiTermMonths'))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: CARD Act Box, Trap Bar, Hero KPIs, Charts & Refinance (7 cols) */}
          <div className="xl:col-span-7 min-w-0 flex flex-col gap-5">
            {/* Negative Amortization Alert */}
            {(result.minimumPath.isNegativeAmortization || result.userFixedPath.isNegativeAmortization) && (
              <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 p-4 flex items-start gap-3 text-rose-800 dark:text-rose-200">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <div className="text-xs sm:text-sm">
                  <div className="font-bold">{t('negAmortTitle')}</div>
                  <p className="mt-0.5">
                    {t('negAmortDesc')} <strong>{fmtMoney(result.month1Interest + 1, 2)}{t('perMonth')}</strong>.
                  </p>
                </div>
              </div>
            )}

            {/* 4 Headline Impact KPIs */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-400">
                  {t('kpiMinPayoff')}
                </div>
                <div className="text-lg font-extrabold text-rose-900 dark:text-rose-200 mt-1">
                  {fmtDuration(result.minimumPath.months)}
                </div>
                <div className="text-[11px] text-rose-700/80 dark:text-rose-400/80">
                  {result.minimumPath.months !== null ? `${result.minimumPath.months} ${t('monthsUnit')}` : '∞'}
                </div>
              </div>

              <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-400">
                  {t('kpiMinInterest')}
                </div>
                <div className="text-lg font-extrabold text-rose-800 dark:text-rose-300 mt-1">
                  {result.minimumPath.totalInterest !== null
                    ? fmtMoney(result.minimumPath.totalInterest, 0)
                    : '∞'}
                </div>
                <div className="text-[11px] text-rose-700/80 dark:text-rose-400/80">
                  M1: {fmtMoney(result.minimumPath.startingPayment, 2)}
                </div>
              </div>

              <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">
                  {t('kpiFixedPayoff')}
                </div>
                <div className="text-lg font-extrabold text-blue-900 dark:text-blue-200 mt-1">
                  {fmtDuration(result.userFixedPath.months)}
                </div>
                <div className="text-[11px] text-blue-700/80 dark:text-blue-400/80">
                  {fmtMoney(input.fixedMonthlyPayment, 0)}{t('perMonth')}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                  {t('kpiInterestSaved')}
                </div>
                <div className="text-lg font-extrabold text-emerald-800 dark:text-emerald-300 mt-1">
                  {result.userInterestSavedVsMin !== null
                    ? fmtMoney(result.userInterestSavedVsMin, 0)
                    : '—'}
                </div>
                {result.userMonthsSavedVsMin !== null && result.userMonthsSavedVsMin > 0 && (
                  <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    {t('timeSavedPrefix')} {fmtDuration(result.userMonthsSavedVsMin)}
                  </div>
                )}
              </div>
            </div>

            {/* Month-1 Interest Trap Visual Bar */}
            {result.balance > 0 && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-100">{t('month1TrapTitle')}</span>
                  <span className="text-rose-600 dark:text-rose-400">
                    {result.minimumPath.month1InterestSharePct.toFixed(1)}% {t('toInterest')} ({fmtMoney(result.minimumPath.month1Interest, 2)})
                  </span>
                </div>
                <div className="w-full h-3.5 rounded-full bg-emerald-500 overflow-hidden flex">
                  <div
                    className="h-full bg-rose-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, result.minimumPath.month1InterestSharePct)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400">
                  <span>
                    {t('toInterest')}: <strong className="text-rose-600 dark:text-rose-400">{fmtMoney(result.minimumPath.month1Interest, 2)}</strong>
                  </span>
                  <span>
                    {t('toPrincipal')}: <strong className="text-emerald-600 dark:text-emerald-400">{fmtMoney(result.minimumPath.month1Principal, 2)}</strong>
                  </span>
                </div>
              </div>
            )}

            {/* Authentic Federal Credit CARD Act 36-Month Warning Box */}
            <div className="rounded-xl border-2 border-indigo-700 dark:border-indigo-500 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
              <div className="bg-indigo-700 dark:bg-indigo-800 text-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                {t('cardActBoxTitle')}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                      <th className="px-3.5 py-2.5 font-bold">{t('cardActColPlan')}</th>
                      <th className="px-3.5 py-2.5 font-bold">{t('cardActColTime')}</th>
                      <th className="px-3.5 py-2.5 font-bold text-right">{t('cardActColTotal')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    <tr className="bg-rose-50/40 dark:bg-rose-950/20">
                      <td className="px-3.5 py-3 font-semibold text-slate-900 dark:text-white">
                        {t('cardActRowMin')}
                        <div className="text-xs font-normal text-slate-500 dark:text-slate-400">
                          {fmtMoney(result.minimumPath.startingPayment, 2)}{t('perMonth')} ↓
                        </div>
                      </td>
                      <td className="px-3.5 py-3 font-bold text-rose-700 dark:text-rose-400">
                        {fmtDuration(result.minimumPath.months)}
                      </td>
                      <td className="px-3.5 py-3 text-right font-extrabold text-rose-700 dark:text-rose-400">
                        {result.minimumPath.totalPaid !== null ? fmtMoney(result.minimumPath.totalPaid, 0) : '∞'}
                      </td>
                    </tr>
                    <tr className="bg-blue-50/30 dark:bg-blue-950/20">
                      <td className="px-3.5 py-3 font-semibold text-slate-900 dark:text-white">
                        {t('cardActRowFixed')}
                        <div className="text-xs font-normal text-blue-600 dark:text-blue-400">
                          {fmtMoney(input.fixedMonthlyPayment, 2)}{t('perMonth')}
                        </div>
                      </td>
                      <td className="px-3.5 py-3 font-bold text-blue-700 dark:text-blue-400">
                        {fmtDuration(result.userFixedPath.months)}
                      </td>
                      <td className="px-3.5 py-3 text-right font-extrabold text-slate-900 dark:text-white">
                        {result.userFixedPath.totalPaid !== null ? fmtMoney(result.userFixedPath.totalPaid, 0) : '∞'}
                      </td>
                    </tr>
                    <tr className="bg-emerald-50/50 dark:bg-emerald-950/25">
                      <td className="px-3.5 py-3 font-semibold text-slate-900 dark:text-white">
                        {t('cardActRow3Yr')}
                        <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                          {fmtMoney(result.cardAct36Path.startingPayment, 2)}{t('perMonth')}
                        </div>
                      </td>
                      <td className="px-3.5 py-3 font-bold text-emerald-700 dark:text-emerald-400">
                        3 {t('yrsShort')} (36 {t('mosShort')})
                      </td>
                      <td className="px-3.5 py-3 text-right">
                        <div className="font-extrabold text-emerald-800 dark:text-emerald-300">
                          {result.cardAct36Path.totalPaid !== null ? fmtMoney(result.cardAct36Path.totalPaid, 0) : '—'}
                        </div>
                        {result.cardActInterestSavedVsMin !== null && result.cardActInterestSavedVsMin > 0 && (
                          <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            {t('cardActSavingsNote')} {fmtMoney(result.cardActInterestSavedVsMin, 0)}
                          </div>
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2 Native SVG Visualizations (Zero External Chart Libraries!) */}
            {result.balance > 0 && (
              <div className="grid grid-cols-1 gap-4">
                {/* Multi-Curve Balance Payoff Chart */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <TrendingDown className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                      {t('chartCurveTitle')}
                    </h3>
                    <div className="flex flex-wrap gap-2.5 text-[10px] font-semibold">
                      <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400">
                        <span className="w-3 h-0.5 bg-rose-500 inline-block" /> {t('legendMin')}
                      </span>
                      <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                        <span className="w-3 h-0.5 bg-blue-600 inline-block" /> {t('legendFixed')}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <span className="w-3 h-0.5 bg-emerald-500 inline-block" /> {t('legend3Yr')}
                      </span>
                    </div>
                  </div>

                  <svg viewBox={`0 0 ${curveW} ${curveH}`} className="w-full h-44" role="img" aria-label={t('chartCurveTitle')}>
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
                            {val >= 1000 ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k` : Math.round(val)}
                          </text>
                        </g>
                      );
                    })}

                    {minPoints && (
                      <polyline
                        fill="none"
                        className="stroke-rose-500 dark:stroke-rose-400"
                        strokeWidth="2.2"
                        strokeDasharray="5 3"
                        points={minPoints}
                      />
                    )}
                    {fixedPoints && (
                      <polyline
                        fill="none"
                        className="stroke-blue-600 dark:stroke-blue-400"
                        strokeWidth="2.5"
                        points={fixedPoints}
                      />
                    )}
                    {cardActPoints && (
                      <polyline
                        fill="none"
                        className="stroke-emerald-500 dark:stroke-emerald-400"
                        strokeWidth="2.2"
                        points={cardActPoints}
                      />
                    )}

                    {[0, Math.round(maxYears / 2), maxYears].map((yr) => (
                      <text
                        key={yr}
                        x={xForYr(yr)}
                        y={curveH - 6}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[9px] font-semibold"
                      >
                        {t('chartYearAxis')} {yr}
                      </text>
                    ))}
                  </svg>
                </div>

                {/* Adaptive SVG #2: Stacked Total Cost Comparison Bars */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between min-w-0">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-2">
                    <BarChart3 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    {t('chartBarsTitle')}
                  </h3>
                  <svg
                    viewBox={`0 0 460 ${Math.max(90, barScenarios.length * 36 + 8)}`}
                    className="w-full h-32"
                    role="img"
                    aria-label={t('chartBarsTitle')}
                  >
                    {barScenarios.map((s, idx) => {
                      const y = idx * 36 + 6;
                      const barW = 240;
                      const prinW = maxBarTotal > 0 ? (result.balance / maxBarTotal) * barW : 0;
                      const intW = s.interest !== null && maxBarTotal > 0 ? (s.interest / maxBarTotal) * barW : 0;
                      const fillClass =
                        idx === 0
                          ? 'fill-rose-500 dark:fill-rose-400'
                          : idx === 1
                            ? 'fill-blue-600 dark:fill-blue-400'
                            : 'fill-emerald-500 dark:fill-emerald-400';
                      return (
                        <g key={s.label}>
                          <text x={2} y={y + 12} className="fill-slate-700 dark:fill-slate-300 text-[10px] font-bold">
                            {s.label.slice(0, 22)}
                          </text>
                          <rect x={142} y={y + 2} width={barW} height={14} rx={4} className="fill-slate-100 dark:fill-slate-800" />
                          <rect x={142} y={y + 2} width={Math.max(2, prinW)} height={14} rx={3} className="fill-slate-400 dark:fill-slate-500" />
                          {intW > 0.5 && (
                            <rect x={142 + prinW} y={y + 2} width={Math.min(barW - prinW, intW)} height={14} rx={3} className={fillClass} />
                          )}
                          <text x={390} y={y + 13} className="fill-slate-900 dark:fill-slate-100 text-[10px] font-extrabold">
                            {s.total !== null ? fmtMoney(s.total, 0) : '∞'}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                  <div className="flex items-center gap-3 text-[10px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-xs bg-slate-400 dark:bg-slate-600 inline-block" />
                      {t('principalLegend')}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" />
                      {t('interestLegend')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Credit Utilization & Refinance Alternatives Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-4">
              {/* 0% Balance Transfer Card */}
              <div className="rounded-xl border border-teal-200 dark:border-teal-900/60 bg-teal-50/50 dark:bg-teal-950/20 p-4 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wide text-teal-800 dark:text-teal-300">
                  {t('btCardTitle')} ({result.balanceTransfer.promoMonths}m / {result.balanceTransfer.feePct}%)
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">{t('btReqMonthly')}</span>
                  <strong className="text-slate-900 dark:text-white">
                    {fmtMoney(result.balanceTransfer.requiredMonthlyPayment, 2)}{t('perMonth')}
                  </strong>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">{t('btUpfrontFee')}</span>
                  <strong className="text-slate-900 dark:text-white">
                    {fmtMoney(result.balanceTransfer.transferFee, 0)}
                  </strong>
                </div>
                {result.balanceTransfer.netSavingsVsMin !== null && (
                  <div className="pt-1.5 border-t border-teal-200/70 dark:border-teal-900/60 flex justify-between text-xs font-bold text-teal-800 dark:text-teal-300">
                    <span>{t('btSavingsVsMin')}</span>
                    <span>+{fmtMoney(result.balanceTransfer.netSavingsVsMin, 0)}</span>
                  </div>
                )}
              </div>

              {/* Consolidation Loan Card */}
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 p-4 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wide text-indigo-800 dark:text-indigo-300">
                  {t('consCardTitle')} ({result.consolidation.aprPct}% / {result.consolidation.termMonths}m)
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">{t('consMonthly')}</span>
                  <strong className="text-slate-900 dark:text-white">
                    {fmtMoney(result.consolidation.monthlyPayment, 2)}{t('perMonth')}
                  </strong>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">{t('consTotalInt')}</span>
                  <strong className="text-slate-900 dark:text-white">
                    {fmtMoney(result.consolidation.totalInterest, 0)}
                  </strong>
                </div>
                {result.consolidation.netSavingsVsMin !== null && (
                  <div className="pt-1.5 border-t border-indigo-200/70 dark:border-indigo-900/60 flex justify-between text-xs font-bold text-indigo-800 dark:text-indigo-300">
                    <span>{t('btSavingsVsMin')}</span>
                    <span>+{fmtMoney(result.consolidation.netSavingsVsMin, 0)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Credit Utilization FICO Recovery Bar (when Credit Limit > 0) */}
            {result.currentUtilizationPct !== null && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-2">
                  <span className="text-slate-800 dark:text-slate-100">{t('utilTitle')}</span>
                  <span
                    className={
                      result.currentUtilizationPct > 50
                        ? 'text-rose-600 dark:text-rose-400'
                        : result.currentUtilizationPct > 30
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }
                  >
                    {t('currentUtil')}: {result.currentUtilizationPct.toFixed(1)}%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                    <div className="text-slate-500 dark:text-slate-400">{t('to30Util')} ({t('legendFixed')})</div>
                    <div className="font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {result.userFixedPath.monthsTo30PctUtil === 0
                        ? t('alreadyBelow')
                        : fmtDuration(result.userFixedPath.monthsTo30PctUtil)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                    <div className="text-slate-500 dark:text-slate-400">{t('to10Util')} ({t('legendFixed')})</div>
                    <div className="font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {result.userFixedPath.monthsTo10PctUtil === 0
                        ? t('alreadyBelow')
                        : fmtDuration(result.userFixedPath.monthsTo10PctUtil)}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Year-by-Year Payoff Schedule */}
      {(result.minimumPath.yearlySchedule.length > 0 || result.userFixedPath.yearlySchedule.length > 0) && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('scheduleTitle')}</h3>
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
              <button
                type="button"
                onClick={() => setScheduleTab('minimum')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  scheduleTab === 'minimum'
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t('tabMinSchedule')}
              </button>
              <button
                type="button"
                onClick={() => setScheduleTab('fixed')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  scheduleTab === 'fixed'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t('tabFixedSchedule')}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 dark:bg-slate-800/40 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <th className="px-4 py-3 font-semibold">{t('colYear')}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t('colPaid')}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t('colPrincipal')}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t('colInterest')}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t('colCumInterest')}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t('colBalance')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {activeSchedule.map((row) => (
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
                    <td className="px-4 py-2.5 text-right text-rose-600 dark:text-rose-400">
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
          </div>
        </div>
      )}
    </div>
  );
}
