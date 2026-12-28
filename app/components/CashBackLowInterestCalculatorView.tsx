'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  AUTO_CURRENCIES,
  AutoCurrencyCode,
  CASHBACK_PRESETS,
  CashBackPresetId,
  CashBackTab,
  CashBackVsLowInterestInput,
  calculateCashBackVsLowInterest,
  exportCashBackCsv,
} from '@/lib/utils/cashBackVsLowInterestEngine';

interface Props {
  calcDef?: CalculatorDef;
}

function defaultPresetForLocale(locale: string): CashBackPresetId {
  if (locale === 'fr' || locale === 'de') return 'eu_eur';
  return 'us_taxed';
}

function fmtMoney(val: number, symbol: string, decimals = 0): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  return `${sign}${symbol}${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function fmtCompact(val: number, symbol: string): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(0)}k`;
  return `${sign}${symbol}${Math.round(abs)}`;
}

export function CashBackLowInterestCalculatorView({}: Props) {
  const t = useTranslations('CashBackLowInterest');
  const locale = useLocale();

  const initPreset = defaultPresetForLocale(locale);
  const [presetId, setPresetId] = useState<CashBackPresetId>(initPreset);
  const [input, setInput] = useState<CashBackVsLowInterestInput>(CASHBACK_PRESETS[initPreset].input);
  const [activeTab, setActiveTab] = useState<CashBackTab>('verdict');
  const [copied, setCopied] = useState<boolean>(false);

  // Hydrate shareable URL query state once
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tab = q.get('tab');
    if (tab === 'verdict' || tab === 'crossover' || tab === 'matrix' || tab === 'schedule') {
      setActiveTab(tab);
    }
    const p = q.get('preset');
    if (p === 'us_taxed' || p === 'us_deducted' || p === 'short_term' || p === 'eu_eur') {
      setPresetId(p);
      setInput(CASHBACK_PRESETS[p].input);
    }
    const numKeys: (keyof CashBackVsLowInterestInput)[] = [
      'vehiclePrice',
      'cashBackAmount',
      'standardAprPct',
      'lowAprPct',
      'loanTermMonths',
      'downPayment',
      'tradeInValue',
      'tradeInPayoff',
      'salesTaxPct',
      'dealerFees',
      'refiAprPct',
      'refiAfterMonths',
    ];
    const overrides: Partial<CashBackVsLowInterestInput> = {};
    let hasOverride = false;
    for (const k of numKeys) {
      const raw = q.get(k);
      if (raw !== null && Number.isFinite(Number(raw))) {
        (overrides as Record<string, number>)[k] = Number(raw);
        hasOverride = true;
      }
    }
    const cur = q.get('currency');
    if (cur === 'USD' || cur === 'EUR' || cur === 'GBP' || cur === 'CAD') {
      overrides.currency = cur;
      hasOverride = true;
    }
    if (hasOverride) {
      setInput((prev) => ({ ...prev, ...overrides }));
    }
  }, []);

  const result = useMemo(() => calculateCashBackVsLowInterest(input), [input]);
  const sym = AUTO_CURRENCIES[input.currency].symbol;

  const updateField = <K extends keyof CashBackVsLowInterestInput>(
    key: K,
    value: CashBackVsLowInterestInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (id: CashBackPresetId) => {
    setPresetId(id);
    setInput({ ...CASHBACK_PRESETS[id].input });
  };

  const handleReset = () => {
    applyPreset(initPreset);
    setActiveTab('verdict');
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', activeTab);
    url.searchParams.set('preset', presetId);
    url.searchParams.set('currency', input.currency);
    url.searchParams.set('vehiclePrice', String(input.vehiclePrice));
    url.searchParams.set('cashBackAmount', String(input.cashBackAmount));
    url.searchParams.set('standardAprPct', String(input.standardAprPct));
    url.searchParams.set('lowAprPct', String(input.lowAprPct));
    url.searchParams.set('loanTermMonths', String(input.loanTermMonths));
    url.searchParams.set('downPayment', String(input.downPayment));
    url.searchParams.set('tradeInValue', String(input.tradeInValue));
    url.searchParams.set('salesTaxPct', String(input.salesTaxPct));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    const csv = exportCashBackCsv(result, [
      t('colMonth'),
      t('colCbBalance'),
      t('colCbNetCost'),
      t('colLiBalance'),
      t('colLiNetCost'),
      t('colNetDiff'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cash-back-vs-low-apr-${input.loanTermMonths}mo.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: Horizontal Stacked Total Out-of-Pocket Comparison (3 Strategies)
  const barSvg = useMemo(() => {
    const rows = [
      {
        label: t('cashBackOption'),
        upfront: result.cashBack.upfrontCash,
        principal: result.cashBack.loanAmount,
        interest: result.cashBack.totalInterest,
        total: result.cashBack.totalOutOfPocket,
        accent: '#10b981',
      },
      {
        label: t('lowInterestOption'),
        upfront: result.lowApr.upfrontCash,
        principal: result.lowApr.loanAmount,
        interest: result.lowApr.totalInterest,
        total: result.lowApr.totalOutOfPocket,
        accent: '#0ea5e9',
      },
      {
        label: t('refiHybridOption'),
        upfront: result.cashBack.upfrontCash,
        principal: result.cashBack.loanAmount,
        interest: result.refiHybrid.totalInterest,
        total: result.refiHybrid.totalOutOfPocket,
        accent: '#6366f1',
      },
    ];
    const maxTotal = Math.max(1000, ...rows.map((r) => r.total));
    return { rows, maxTotal };
  }, [result, t]);

  // SVG #2: Early Payoff / Sell-Early Cumulative Net Cost Crossover
  const svgW = 640;
  const svgH = 250;
  const padL = 64;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const crossoverSvg = useMemo(() => {
    const rows = result.schedule;
    const allVals = rows.flatMap((r) => [r.cbNetCost, r.liNetCost]);
    const minVal = Math.max(0, Math.min(...allVals) * 0.96);
    const maxVal = Math.max(minVal + 1000, Math.max(...allVals) * 1.02);
    const n = Math.max(1, rows.length - 1);

    const xAt = (m: number) => padL + (m / n) * plotW;
    const yAt = (v: number) => padT + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;

    const cbPath = `M ${rows.map((r) => `${xAt(r.month).toFixed(1)},${yAt(r.cbNetCost).toFixed(1)}`).join(' L ')}`;
    const liPath = `M ${rows.map((r) => `${xAt(r.month).toFixed(1)},${yAt(r.liNetCost).toFixed(1)}`).join(' L ')}`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const val = minVal + f * (maxVal - minVal);
      return { y: yAt(val), val };
    });

    const xTickCount = Math.min(6, n);
    const xTicks: { x: number; month: number }[] = [];
    for (let j = 0; j <= xTickCount; j++) {
      const m = Math.round((j / xTickCount) * n);
      xTicks.push({ x: xAt(m), month: m });
    }

    const crossRow =
      result.crossoverMonth !== null ? rows[Math.min(result.crossoverMonth, rows.length - 1)] : null;
    const crossPt = crossRow
      ? { x: xAt(crossRow.month), y: yAt(crossRow.cbNetCost), month: crossRow.month }
      : null;

    return { cbPath, liPath, yTicks, xTicks, crossPt };
  }, [result, plotW, plotH]);

  const winnerLabel =
    result.winner === 'cashback'
      ? t('takeCashBack')
      : result.winner === 'low_apr'
      ? t('takeLowInterest')
      : t('tieVerdict');

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm overflow-hidden">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {t('badge2026')}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            {t('breakevenAprBadge')}: {result.breakevenStandardAprPct.toFixed(2)}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {copied ? t('copiedBtn') : t('shareBtn')}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {t('exportCsvBtn')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {t('resetBtn')}
          </button>
        </div>
      </div>

      {/* Preset Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 sm:px-6 bg-white dark:bg-slate-950">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
          {t('presetLabel')}
        </span>
        {(
          [
            ['us_taxed', t('presetUsTaxed')],
            ['us_deducted', t('presetUsDeducted')],
            ['short_term', t('presetShortTerm')],
            ['eu_eur', t('presetEuEur')],
          ] as [CashBackPresetId, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => applyPreset(id)}
            className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
              presetId === id
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            {label}
          </button>
        ))}

        <div className="ml-auto flex items-center gap-1.5">
          {(['USD', 'EUR', 'GBP', 'CAD'] as AutoCurrencyCode[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => updateField('currency', c)}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold border transition ${
                input.currency === c
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6">
        {/* Left Inputs */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('sectionDealInputs')}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('vehiclePrice')} ({sym})
                </span>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  value={input.vehiclePrice}
                  onChange={(e) => updateField('vehiclePrice', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('cashBackAmount')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={250}
                  value={input.cashBackAmount}
                  onChange={(e) => updateField('cashBackAmount', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('lowInterestRate')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.1}
                  value={input.lowAprPct}
                  onChange={(e) => updateField('lowAprPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('standardInterestRate')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={35}
                  step={0.1}
                  value={input.standardAprPct}
                  onChange={(e) => updateField('standardAprPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('loanTerm')}
                </span>
                <select
                  value={input.loanTermMonths}
                  onChange={(e) => updateField('loanTermMonths', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                >
                  {[24, 36, 48, 60, 72, 84].map((m) => (
                    <option key={m} value={m}>
                      {m} {t('unitMo')}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('downPayment')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={input.downPayment}
                  onChange={(e) => updateField('downPayment', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('tradeIn')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={input.tradeInValue}
                  onChange={(e) => updateField('tradeInValue', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelSalesTax')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.25}
                  value={input.salesTaxPct}
                  onChange={(e) => updateField('salesTaxPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelDealerFees')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={input.dealerFees}
                  onChange={(e) => updateField('dealerFees', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelRefiApr')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.1}
                  value={input.refiAprPct}
                  onChange={(e) => updateField('refiAprPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* State Tax & Financing Rules */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('sectionTaxRules')}
            </h3>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={input.taxRebateBeforeDeduction}
                onChange={(e) => updateField('taxRebateBeforeDeduction', e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t('toggleTaxBeforeRebate')}</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={input.tradeInReducesTax}
                onChange={(e) => updateField('tradeInReducesTax', e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t('toggleTradeTaxCredit')}</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={input.rollTaxAndFeesInLoan}
                onChange={(e) => updateField('rollTaxAndFeesInLoan', e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t('toggleRollTaxFees')}</span>
            </label>
          </div>
        </div>

        {/* Right Outputs */}
        <div className="lg:col-span-8 space-y-5">
          {/* Winner Banner + 4 KPI Cards */}
          <div
            className={`rounded-xl border px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 ${
              result.winner === 'cashback'
                ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/40'
                : 'border-sky-200 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/40'
            }`}
          >
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('resultsTitle')}
              </div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
                {winnerLabel}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-600 dark:text-slate-400">{t('kpiNetSavings')}</div>
              <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {fmtMoney(result.savings, sym)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiCbMonthly')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {fmtMoney(result.cashBack.monthlyPayment, sym, 2)}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('totalCost')}: {fmtMoney(result.cashBack.totalOutOfPocket, sym)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiLiMonthly')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-sky-600 dark:text-sky-400">
                {fmtMoney(result.lowApr.monthlyPayment, sym, 2)}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('totalCost')}: {fmtMoney(result.lowApr.totalOutOfPocket, sym)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiBreakevenRebate')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-amber-600 dark:text-amber-400">
                {fmtMoney(result.breakevenRebate, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('kpiRebateTaxSaved')}: {fmtMoney(result.taxSavingsFromRebate, sym)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiCrossoverMonth')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {result.crossoverMonth !== null ? `${t('colMonth')} ${result.crossoverMonth}` : t('neverCrosses')}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('kpiRefiTotal')}: {fmtMoney(result.refiHybrid.totalOutOfPocket, sym)}
              </div>
            </div>
          </div>

          {/* 4-Tab Bar */}
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-1.5">
            {(
              [
                ['verdict', t('tabVerdict')],
                ['crossover', t('tabCrossover')],
                ['matrix', t('tabMatrix')],
                ['schedule', t('tabSchedule')],
              ] as [CashBackTab, string][]
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`flex-1 min-w-[120px] rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  activeTab === tabId
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: Side-by-Side Verdict & SVG #1 */}
          {activeTab === 'verdict' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('chartTotalCostTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" /> {t('legendUpfront')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> {t('principal')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> {t('totalInterest')}
                    </span>
                  </div>
                </div>

                <svg viewBox="0 0 640 165" className="w-full h-auto" role="img" aria-label={t('chartTotalCostTitle')}>
                  {barSvg.rows.map((row, idx) => {
                    const y = 16 + idx * 50;
                    const barX = 148;
                    const maxBarW = 390;
                    const wUpfront = (row.upfront / barSvg.maxTotal) * maxBarW;
                    const wPrinc = (row.principal / barSvg.maxTotal) * maxBarW;
                    const wInt = (row.interest / barSvg.maxTotal) * maxBarW;
                    return (
                      <g key={row.label}>
                        <text
                          x={barX - 10}
                          y={y + 18}
                          textAnchor="end"
                          className="fill-slate-700 dark:fill-slate-300 text-[11px] font-semibold"
                        >
                          {row.label}
                        </text>
                        <rect x={barX} y={y} width={Math.max(2, wUpfront)} height={26} rx={3} className="fill-slate-400 dark:fill-slate-500" />
                        <rect x={barX + wUpfront} y={y} width={Math.max(2, wPrinc)} height={26} fill="#0ea5e9" fillOpacity={0.85} />
                        <rect x={barX + wUpfront + wPrinc} y={y} width={Math.max(2, wInt)} height={26} rx={3} fill="#f59e0b" fillOpacity={0.9} />
                        <text
                          x={barX + wUpfront + wPrinc + wInt + 8}
                          y={y + 18}
                          className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold"
                        >
                          {fmtMoney(row.total, sym)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Side-by-Side Detailed Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div
                  className={`rounded-xl border p-4 space-y-2 ${
                    result.winner === 'cashback'
                      ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900'
                  }`}
                >
                  <div className="font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {t('cashBackOption')} ({input.standardAprPct}% APR)
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('labelSalesTax')}</span>
                    <span className="font-semibold">{fmtMoney(result.cashBack.salesTax, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('principal')}</span>
                    <span className="font-semibold">{fmtMoney(result.cashBack.loanAmount, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('monthlyPayment')}</span>
                    <span className="font-bold">{fmtMoney(result.cashBack.monthlyPayment, sym, 2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('totalInterest')}</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      {fmtMoney(result.cashBack.totalInterest, sym)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2">
                    <span className="font-bold">{t('totalOutOfPocket')}</span>
                    <span className="font-extrabold text-sm">{fmtMoney(result.cashBack.totalOutOfPocket, sym)}</span>
                  </div>
                </div>

                <div
                  className={`rounded-xl border p-4 space-y-2 ${
                    result.winner === 'low_apr'
                      ? 'border-sky-400 dark:border-sky-700 bg-sky-50/40 dark:bg-sky-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900'
                  }`}
                >
                  <div className="font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                    {t('lowInterestOption')} ({input.lowAprPct}% APR)
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('labelSalesTax')}</span>
                    <span className="font-semibold">{fmtMoney(result.lowApr.salesTax, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('principal')}</span>
                    <span className="font-semibold">{fmtMoney(result.lowApr.loanAmount, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('monthlyPayment')}</span>
                    <span className="font-bold">{fmtMoney(result.lowApr.monthlyPayment, sym, 2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('totalInterest')}</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      {fmtMoney(result.lowApr.totalInterest, sym)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2">
                    <span className="font-bold">{t('totalOutOfPocket')}</span>
                    <span className="font-extrabold text-sm">{fmtMoney(result.lowApr.totalOutOfPocket, sym)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Early Payoff / Sell-Early Crossover SVG #2 */}
          {activeTab === 'crossover' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('chartCrossoverTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> {t('cashBackOption')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> {t('lowInterestOption')}
                    </span>
                  </div>
                </div>

                <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label={t('chartCrossoverTitle')}>
                  {crossoverSvg.yTicks.map((tk, idx) => (
                    <g key={idx}>
                      <line
                        x1={padL}
                        x2={svgW - padR}
                        y1={tk.y}
                        y2={tk.y}
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={padL - 8}
                        y={tk.y + 4}
                        textAnchor="end"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {fmtCompact(tk.val, sym)}
                      </text>
                    </g>
                  ))}

                  <path d={crossoverSvg.cbPath} fill="none" stroke="#10b981" strokeWidth={2.5} />
                  <path d={crossoverSvg.liPath} fill="none" stroke="#0ea5e9" strokeWidth={2.5} strokeDasharray="5 4" />

                  {crossoverSvg.crossPt && (
                    <g>
                      <circle cx={crossoverSvg.crossPt.x} cy={crossoverSvg.crossPt.y} r={5} fill="#6366f1" />
                      <text
                        x={crossoverSvg.crossPt.x}
                        y={Math.max(14, crossoverSvg.crossPt.y - 10)}
                        textAnchor="middle"
                        className="fill-slate-900 dark:fill-slate-100 text-[10px] font-bold"
                      >
                        {t('colMonth')} {crossoverSvg.crossPt.month}
                      </text>
                    </g>
                  )}

                  {crossoverSvg.xTicks.map((tk, idx) => (
                    <text
                      key={idx}
                      x={tk.x}
                      y={svgH - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      M{tk.month}
                    </text>
                  ))}
                </svg>

                <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
                  {result.crossoverMonth !== null
                    ? `${t('crossoverExplainerPrefix')} ${result.crossoverMonth} ${t('crossoverExplainerSuffix')}`
                    : t('crossoverNeverExplainer')}
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: Term Sensitivity Matrix & Credit Union Refi Hybrid */}
          {activeTab === 'matrix' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
                  {t('matrixTitle')}
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">{t('loanTerm')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('kpiCbMonthly')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('kpiLiMonthly')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colWinner')}</th>
                        <th className="py-2 pl-2 font-semibold text-right">{t('kpiNetSavings')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {result.termMatrix.map((row) => (
                        <tr
                          key={row.termMonths}
                          className={
                            row.termMonths === input.loanTermMonths
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-semibold'
                              : 'hover:bg-white dark:hover:bg-slate-950'
                          }
                        >
                          <td className="py-2.5 pr-3">
                            {row.termMonths} {t('unitMo')}
                          </td>
                          <td className="py-2.5 px-2 text-right">{fmtMoney(row.cbMonthly, sym, 2)}</td>
                          <td className="py-2.5 px-2 text-right">{fmtMoney(row.liMonthly, sym, 2)}</td>
                          <td className="py-2.5 px-2 text-right">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                row.winner === 'cashback'
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300'
                              }`}
                            >
                              {row.winner === 'cashback' ? t('cashBackOption') : t('lowInterestOption')}
                            </span>
                          </td>
                          <td className="py-2.5 pl-2 text-right font-bold">{fmtMoney(row.savings, sym)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Option 3: Cash Back + Credit Union Refinance Hybrid */}
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/30 p-4 text-xs space-y-2">
                <div className="font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  {t('refiHybridTitle')} ({t('colMonth')} {result.refiHybrid.refiMonth} → {input.refiAprPct}% APR)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t('refiMonthlyLabel')}</div>
                    <div className="font-extrabold text-sm">{fmtMoney(result.refiHybrid.monthlyAfterRefi, sym, 2)}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t('totalOutOfPocket')}</div>
                    <div className="font-extrabold text-sm">{fmtMoney(result.refiHybrid.totalOutOfPocket, sym)}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t('refiVsCbLabel')}</div>
                    <div className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">
                      {result.refiHybrid.savingsVsCashBack >= 0 ? '+' : ''}
                      {fmtMoney(result.refiHybrid.savingsVsCashBack, sym)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t('refiVsLiLabel')}</div>
                    <div className="font-extrabold text-sm text-indigo-600 dark:text-indigo-400">
                      {result.refiHybrid.savingsVsLowApr >= 0 ? '+' : ''}
                      {fmtMoney(result.refiHybrid.savingsVsLowApr, sym)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Monthly Balance & Early Payoff Schedule */}
          {activeTab === 'schedule' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {t('scheduleTitle')} ({input.loanTermMonths} {t('unitMo')})
                </h4>
              </div>
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="py-2 px-2 font-semibold">{t('colMonth')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colCbBalance')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colCbNetCost')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colLiBalance')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colLiNetCost')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colNetDiff')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {result.schedule.map((r) => (
                      <tr
                        key={r.month}
                        className={
                          r.month === result.crossoverMonth
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/30 font-semibold'
                            : 'hover:bg-white dark:hover:bg-slate-950'
                        }
                      >
                        <td className="py-2 px-2 font-medium">{r.month}</td>
                        <td className="py-2 px-2 text-right">{fmtMoney(r.cbBalance, sym)}</td>
                        <td className="py-2 px-2 text-right text-emerald-600 dark:text-emerald-400">
                          {fmtMoney(r.cbNetCost, sym)}
                        </td>
                        <td className="py-2 px-2 text-right">{fmtMoney(r.liBalance, sym)}</td>
                        <td className="py-2 px-2 text-right text-sky-600 dark:text-sky-400">
                          {fmtMoney(r.liNetCost, sym)}
                        </td>
                        <td className="py-2 px-2 text-right font-semibold">
                          {r.diffLiMinusCb >= 0 ? '+' : ''}
                          {fmtMoney(r.diffLiMinusCb, sym)}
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
