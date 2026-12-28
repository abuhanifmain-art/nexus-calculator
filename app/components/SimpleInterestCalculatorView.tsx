'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  DayCountBasis,
  SIMPLE_CURRENCIES,
  SIMPLE_INTEREST_PRESETS,
  SimpleCurrencyCode,
  SimpleInterestInput,
  SimpleInterestTab,
  SimplePresetId,
  SimpleSolveFor,
  SimpleTimeUnit,
  calculateSimpleInterest,
  exportSimpleInterestCsv,
} from '@/lib/utils/simpleInterestEngine';

interface Props {
  calcDef?: CalculatorDef;
}

function defaultPresetForLocale(locale: string): SimplePresetId {
  if (locale === 'fr') return 'fr_court';
  if (locale === 'de') return 'de_30_360';
  return 'us_note';
}

function fmtMoney(val: number, symbol: string, decimals = 2): string {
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
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(1)}k`;
  return `${sign}${symbol}${Math.round(abs)}`;
}

export function SimpleInterestCalculatorView({}: Props) {
  const t = useTranslations('SimpleInterestCalculator');
  const locale = useLocale();

  const initPreset = defaultPresetForLocale(locale);
  const [presetId, setPresetId] = useState<SimplePresetId>(initPreset);
  const [input, setInput] = useState<SimpleInterestInput>(SIMPLE_INTEREST_PRESETS[initPreset].input);
  const [activeTab, setActiveTab] = useState<SimpleInterestTab>('overview');
  const [copied, setCopied] = useState<boolean>(false);

  // Hydrate URL params once
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tab = q.get('tab');
    if (tab === 'overview' || tab === 'comparison' || tab === 'daycount' || tab === 'schedule') {
      setActiveTab(tab);
    }
    const p = q.get('preset');
    if (p === 'us_note' || p === 'us_tbill' || p === 'fr_court' || p === 'de_30_360') {
      setPresetId(p);
      setInput(SIMPLE_INTEREST_PRESETS[p].input);
    }
    const sf = q.get('solveFor');
    const overrides: Partial<SimpleInterestInput> = {};
    let hasOverride = false;
    if (sf === 'interest' || sf === 'principal' || sf === 'rate' || sf === 'time') {
      overrides.solveFor = sf;
      hasOverride = true;
    }
    const tu = q.get('timeUnit');
    if (tu === 'years' || tu === 'months' || tu === 'weeks' || tu === 'days') {
      overrides.timeUnit = tu;
      hasOverride = true;
    }
    const cur = q.get('currency');
    if (cur === 'USD' || cur === 'EUR' || cur === 'GBP' || cur === 'CAD') {
      overrides.currency = cur;
      hasOverride = true;
    }
    const basis = Number(q.get('dayCountBasis'));
    if (basis === 365 || basis === 360 || basis === 366) {
      overrides.dayCountBasis = basis;
      hasOverride = true;
    }
    const numKeys: (keyof SimpleInterestInput)[] = [
      'principal',
      'targetTotal',
      'annualRatePct',
      'timeValue',
      'taxRatePct',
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

  const result = useMemo(() => calculateSimpleInterest(input), [input]);
  const sym = SIMPLE_CURRENCIES[input.currency].symbol;

  const updateField = <K extends keyof SimpleInterestInput>(key: K, value: SimpleInterestInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (id: SimplePresetId) => {
    setPresetId(id);
    setInput({ ...SIMPLE_INTEREST_PRESETS[id].input });
  };

  const handleReset = () => {
    applyPreset(initPreset);
    setActiveTab('overview');
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', activeTab);
    url.searchParams.set('preset', presetId);
    url.searchParams.set('solveFor', input.solveFor);
    url.searchParams.set('currency', input.currency);
    url.searchParams.set('principal', String(input.principal));
    url.searchParams.set('targetTotal', String(input.targetTotal));
    url.searchParams.set('annualRatePct', String(input.annualRatePct));
    url.searchParams.set('timeValue', String(input.timeValue));
    url.searchParams.set('timeUnit', input.timeUnit);
    url.searchParams.set('dayCountBasis', String(input.dayCountBasis));
    url.searchParams.set('taxRatePct', String(input.taxRatePct));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    const csv = exportSimpleInterestCsv(result, [
      t('colPeriod'),
      t('colPeriodInterest'),
      t('colCumInterest'),
      t('colSimpleBalance'),
      t('colNetBalance'),
      t('colCompoundBalance'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simple-interest-${input.dayCountBasis}-schedule.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: Donut Breakdown (Principal vs Net Interest vs Tax)
  const donutSvg = useMemo(() => {
    const total = Math.max(1, result.finalBalance);
    const r = 64;
    const circ = 2 * Math.PI * r;
    const pFrac = Math.max(0, result.principal / total);
    const netFrac = Math.max(0, result.netInterest / total);
    const taxFrac = Math.max(0, result.taxAmount / total);

    const pLen = pFrac * circ;
    const netLen = netFrac * circ;
    const taxLen = taxFrac * circ;

    return { r, circ, pLen, netLen, taxLen, pPct: pFrac * 100, netPct: netFrac * 100, taxPct: taxFrac * 100 };
  }, [result]);

  // SVG #2: Linear Simple Interest vs. Exponential Compounding Curve
  const svgW = 640;
  const svgH = 250;
  const padL = 66;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const curveSvg = useMemo(() => {
    const rows = result.schedule;
    const minVal = Math.max(0, result.principal * 0.96);
    const maxVal = Math.max(minVal + 100, result.compoundMonthlyTotal * 1.03, result.finalBalance * 1.03);
    const n = Math.max(1, rows.length - 1);

    const xAt = (i: number) => padL + (i / n) * plotW;
    const yAt = (v: number) => padT + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;

    const simplePts = rows.map((r, i) => `${xAt(i).toFixed(1)},${yAt(r.simpleBalance).toFixed(1)}`);
    const netPts = rows.map((r, i) => `${xAt(i).toFixed(1)},${yAt(r.netSimpleBalance).toFixed(1)}`);
    const compPts = rows.map((r, i) => `${xAt(i).toFixed(1)},${yAt(r.compoundMonthlyBalance).toFixed(1)}`);
    const gapArea = `M ${compPts.join(' L ')} L ${[...simplePts].reverse().join(' L ')} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const val = minVal + f * (maxVal - minVal);
      return { y: yAt(val), val };
    });

    const xTickCount = Math.min(5, n);
    const xTicks: { x: number; step: number }[] = [];
    for (let j = 0; j <= xTickCount; j++) {
      const idx = Math.round((j / xTickCount) * n);
      xTicks.push({ x: xAt(idx), step: rows[idx].step });
    }

    return {
      simplePath: `M ${simplePts.join(' L ')}`,
      netPath: `M ${netPts.join(' L ')}`,
      compPath: `M ${compPts.join(' L ')}`,
      gapArea,
      yTicks,
      xTicks,
    };
  }, [result, plotW, plotH]);

  const unitLabel =
    input.timeUnit === 'years'
      ? t('years')
      : input.timeUnit === 'months'
      ? t('months')
      : input.timeUnit === 'weeks'
      ? t('weeks')
      : t('days');

  const stepUnitLabel =
    result.stepUnit === 'year' ? t('unitYrShort') : result.stepUnit === 'month' ? t('unitMoShort') : t('unitDayShort');

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm overflow-hidden">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {t('badge2026')}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            {t('basisLabel')}: {input.dayCountBasis}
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
            ['us_note', t('presetUsNote')],
            ['us_tbill', t('presetUsTBill')],
            ['fr_court', t('presetFrCourt')],
            ['de_30_360', t('presetDe360')],
          ] as [SimplePresetId, string][]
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
          {(['USD', 'EUR', 'GBP', 'CAD'] as SimpleCurrencyCode[]).map((c) => (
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
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-3.5">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                {t('solveForLabel')}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['interest', t('solveInterest')],
                    ['principal', t('solvePrincipal')],
                    ['rate', t('solveRate')],
                    ['time', t('solveTime')],
                  ] as [SimpleSolveFor, string][]
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => updateField('solveFor', m)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      input.solveFor === m
                        ? 'border-emerald-500 bg-emerald-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {input.solveFor !== 'principal' && (
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('principal')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={input.principal}
                  onChange={(e) => updateField('principal', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            )}

            {input.solveFor !== 'interest' && (
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('targetTotalLabel')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={input.targetTotal}
                  onChange={(e) => updateField('targetTotal', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            )}

            {input.solveFor !== 'rate' && (
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('interestRate')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.25}
                  value={input.annualRatePct}
                  onChange={(e) => updateField('annualRatePct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            )}

            {input.solveFor !== 'time' && (
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t('time')}
                  </span>
                  <input
                    type="number"
                    min={0.01}
                    step={1}
                    value={input.timeValue}
                    onChange={(e) => updateField('timeValue', Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t('timeUnitLabel')}
                  </span>
                  <select
                    value={input.timeUnit}
                    onChange={(e) => updateField('timeUnit', e.target.value as SimpleTimeUnit)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="years">{t('years')}</option>
                    <option value="months">{t('months')}</option>
                    <option value="weeks">{t('weeks')}</option>
                    <option value="days">{t('days')}</option>
                  </select>
                </label>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('dayCountLabel')}
                </span>
                <select
                  value={input.dayCountBasis}
                  onChange={(e) => updateField('dayCountBasis', Number(e.target.value) as DayCountBasis)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                >
                  <option value={365}>{t('basis365')}</option>
                  <option value={360}>{t('basis360')}</option>
                  <option value={366}>{t('basis366')}</option>
                </select>
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('taxRateLabel')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={60}
                  step={0.5}
                  value={input.taxRatePct}
                  onChange={(e) => updateField('taxRatePct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right Outputs */}
        <div className="lg:col-span-8 space-y-5">
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {input.solveFor === 'principal'
                  ? t('solvedPrincipalKpi')
                  : input.solveFor === 'rate'
                  ? t('solvedRateKpi')
                  : input.solveFor === 'time'
                  ? t('solvedTimeKpi')
                  : t('totalBalance')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {input.solveFor === 'principal'
                  ? fmtMoney(result.principal, sym)
                  : input.solveFor === 'rate'
                  ? `${result.annualRatePct.toFixed(2)}%`
                  : input.solveFor === 'time'
                  ? `${result.timeInSelectedUnit.toFixed(2)} ${unitLabel}`
                  : fmtMoney(result.finalBalance, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {t('netAfterTaxShort')}: {fmtMoney(result.netFinalBalance, sym)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('totalInterest')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-sky-600 dark:text-sky-400">
                {fmtMoney(result.grossInterest, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('netInterestShort')}: {fmtMoney(result.netInterest, sym)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiAccrualRate')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-amber-600 dark:text-amber-400">
                {fmtMoney(result.monthlyInterest, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('perDayShort')}: {fmtMoney(result.dailyInterest, sym)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiCompoundGap')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                +{fmtMoney(result.compoundAdvantageMonthly, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('eqCagrShort')}: {result.equivalentAnnualCagrPct.toFixed(2)}%
              </div>
            </div>
          </div>

          {/* 4-Tab Bar */}
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-1.5">
            {(
              [
                ['overview', t('tabOverview')],
                ['comparison', t('tabComparison')],
                ['daycount', t('tabDayCount')],
                ['schedule', t('tabSchedule')],
              ] as [SimpleInterestTab, string][]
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

          {/* TAB 1: Overview & Breakdown Donut SVG #1 */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 flex flex-col items-center justify-center">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 self-start">
                  {t('visualSummary')}
                </h4>
                <svg viewBox="0 0 180 180" className="w-44 h-44" role="img" aria-label={t('visualSummary')}>
                  <circle
                    cx="90"
                    cy="90"
                    r={donutSvg.r}
                    fill="none"
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth="22"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r={donutSvg.r}
                    fill="none"
                    stroke="#0ea5e9"
                    strokeWidth="22"
                    strokeDasharray={`${donutSvg.pLen} ${donutSvg.circ}`}
                    transform="rotate(-90 90 90)"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r={donutSvg.r}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="22"
                    strokeDasharray={`${donutSvg.netLen} ${donutSvg.circ}`}
                    strokeDashoffset={-donutSvg.pLen}
                    transform="rotate(-90 90 90)"
                  />
                  {donutSvg.taxLen > 0.5 && (
                    <circle
                      cx="90"
                      cy="90"
                      r={donutSvg.r}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="22"
                      strokeDasharray={`${donutSvg.taxLen} ${donutSvg.circ}`}
                      strokeDashoffset={-(donutSvg.pLen + donutSvg.netLen)}
                      transform="rotate(-90 90 90)"
                    />
                  )}
                  <text
                    x="90"
                    y="86"
                    textAnchor="middle"
                    className="fill-slate-900 dark:fill-slate-100 text-sm font-extrabold"
                  >
                    {fmtCompact(result.finalBalance, sym)}
                  </text>
                  <text
                    x="90"
                    y="102"
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                  >
                    {t('totalBalance')}
                  </text>
                </svg>

                <div className="flex flex-wrap justify-center gap-3 text-[11px] text-slate-600 dark:text-slate-400 mt-2">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> {t('principalLabel')} ({donutSvg.pPct.toFixed(0)}%)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> {t('netInterestShort')} ({donutSvg.netPct.toFixed(0)}%)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> {t('taxLabel')} ({donutSvg.taxPct.toFixed(0)}%)
                  </span>
                </div>
              </div>

              <div className="sm:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 text-xs space-y-2.5">
                <h4 className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {t('breakdownTitle')}
                </h4>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">{t('principalLabel')} (P)</span>
                  <span className="font-semibold">{fmtMoney(result.principal, sym)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">{t('interestRate')} (r)</span>
                  <span className="font-semibold">{result.annualRatePct.toFixed(3)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">{t('timeYearsLabel')} (t)</span>
                  <span className="font-semibold">
                    {result.timeYears.toFixed(4)} {t('years')} ({Math.round(result.totalDays)} {t('days')})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">{t('grossInterestLabel')} (I = P·r·t)</span>
                  <span className="font-bold text-sky-600 dark:text-sky-400">{fmtMoney(result.grossInterest, sym)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">
                    {t('taxLabel')} ({input.taxRatePct}%)
                  </span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400">-{fmtMoney(result.taxAmount, sym)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2">
                  <span className="font-bold">{t('netAfterTaxBalance')}</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                    {fmtMoney(result.netFinalBalance, sym)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">{t('afterTaxYieldLabel')}</span>
                  <span className="font-semibold">{result.effectiveAfterTaxRatePct.toFixed(3)}%</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Simple vs. Compound Divergence SVG #2 */}
          {activeTab === 'comparison' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('chartCompareTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> {t('legendSimple')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" /> {t('legendCompoundMonthly')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-0.5 w-3 bg-amber-500 inline-block" /> {t('legendNetSimple')}
                    </span>
                  </div>
                </div>

                <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label={t('chartCompareTitle')}>
                  {curveSvg.yTicks.map((tk, idx) => (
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

                  <path d={curveSvg.gapArea} fill="#6366f1" fillOpacity={0.16} />
                  <path d={curveSvg.compPath} fill="none" stroke="#6366f1" strokeWidth={2.5} />
                  <path d={curveSvg.simplePath} fill="none" stroke="#10b981" strokeWidth={2.5} />
                  <path d={curveSvg.netPath} fill="none" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 4" />

                  {curveSvg.xTicks.map((tk, idx) => (
                    <text
                      key={idx}
                      x={tk.x}
                      y={svgH - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {stepUnitLabel} {tk.step}
                    </text>
                  ))}
                </svg>

                <div className="grid grid-cols-3 gap-2.5 mt-3 text-center text-xs">
                  <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-950 p-2.5">
                    <div className="text-[10px] font-semibold uppercase text-emerald-600 dark:text-emerald-400">
                      {t('legendSimple')}
                    </div>
                    <div className="mt-1 font-extrabold">{fmtMoney(result.finalBalance, sym)}</div>
                  </div>
                  <div className="rounded-lg border border-indigo-200 dark:border-indigo-900/60 bg-white dark:bg-slate-950 p-2.5">
                    <div className="text-[10px] font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                      {t('legendCompoundMonthly')}
                    </div>
                    <div className="mt-1 font-extrabold">{fmtMoney(result.compoundMonthlyTotal, sym)}</div>
                  </div>
                  <div className="rounded-lg border border-sky-200 dark:border-sky-900/60 bg-white dark:bg-slate-950 p-2.5">
                    <div className="text-[10px] font-semibold uppercase text-sky-600 dark:text-sky-400">
                      {t('legendCompoundDaily')}
                    </div>
                    <div className="mt-1 font-extrabold">{fmtMoney(result.compoundDailyTotal, sym)}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Day-Count Conventions (Exact/365 vs Banker's 360 vs Leap/366) */}
          {activeTab === 'daycount' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t('dayCountTableTitle')} ({Math.round(result.totalDays)} {t('days')})
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-3 font-semibold">{t('colConvention')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colYearFraction')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('totalInterest')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('totalBalance')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colDelta365')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {result.dayCountRows.map((row) => (
                      <tr
                        key={row.basis}
                        className={
                          row.basis === input.dayCountBasis
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-semibold'
                            : 'hover:bg-white dark:hover:bg-slate-950'
                        }
                      >
                        <td className="py-2.5 pr-3">
                          {row.basis === 365
                            ? t('basis365')
                            : row.basis === 360
                            ? t('basis360')
                            : t('basis366')}
                        </td>
                        <td className="py-2.5 px-2 text-right">{row.timeYears.toFixed(4)}</td>
                        <td className="py-2.5 px-2 text-right font-semibold">{fmtMoney(row.grossInterest, sym)}</td>
                        <td className="py-2.5 px-2 text-right">{fmtMoney(row.finalBalance, sym)}</td>
                        <td className="py-2.5 pl-2 text-right font-bold text-amber-600 dark:text-amber-400">
                          {row.deltaVs365 >= 0 ? '+' : ''}
                          {fmtMoney(row.deltaVs365, sym)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t('bankersRuleNote')} <strong>+{fmtMoney(result.bankersRuleExtraVs365, sym)}</strong>
              </p>
            </div>
          )}

          {/* TAB 4: Period Accrual Schedule */}
          {activeTab === 'schedule' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
                {t('scheduleTitle')}
              </h4>
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="py-2 px-2 font-semibold">{t('colPeriod')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colPeriodInterest')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colCumInterest')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colSimpleBalance')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colNetBalance')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colCompoundBalance')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {result.schedule.map((r) => (
                      <tr key={r.step} className="hover:bg-white dark:hover:bg-slate-950">
                        <td className="py-2 px-2 font-medium">
                          {stepUnitLabel} {r.step}
                        </td>
                        <td className="py-2 px-2 text-right">{fmtMoney(r.periodInterest, sym)}</td>
                        <td className="py-2 px-2 text-right text-sky-600 dark:text-sky-400">
                          {fmtMoney(r.cumSimpleInterest, sym)}
                        </td>
                        <td className="py-2 px-2 text-right font-semibold">{fmtMoney(r.simpleBalance, sym)}</td>
                        <td className="py-2 px-2 text-right text-emerald-600 dark:text-emerald-400">
                          {fmtMoney(r.netSimpleBalance, sym)}
                        </td>
                        <td className="py-2 px-2 text-right text-indigo-600 dark:text-indigo-400">
                          {fmtMoney(r.compoundMonthlyBalance, sym)}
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
