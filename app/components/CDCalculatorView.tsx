'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  CD_CURRENCIES,
  CD_PRESETS,
  CdCompounding,
  CdCurrencyCode,
  CdInput,
  CdPresetId,
  CdTab,
  calculateCd,
  exportCdScheduleCsv,
} from '@/lib/utils/cdEngine';

interface Props {
  calcDef?: CalculatorDef;
}

function defaultPresetForLocale(locale: string): CdPresetId {
  if (locale === 'de') return 'de_festgeld_24m';
  if (locale === 'fr') return 'fr_cat_12m';
  return 'us_12m';
}

function fmtMoney(val: number, symbol: string, decimals = 2): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  return `${sign}${symbol}${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const CDCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('CDCalculator');
  const locale = useLocale();

  const initPreset = defaultPresetForLocale(locale);
  const [presetId, setPresetId] = useState<CdPresetId>(initPreset);
  const [input, setInput] = useState<CdInput>({ ...CD_PRESETS[initPreset].input });
  const [activeTab, setActiveTab] = useState<CdTab>('maturity');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tab = q.get('tab');
    if (tab === 'maturity' || tab === 'hysa' || tab === 'penalty' || tab === 'ladder') {
      setActiveTab(tab);
    }
    const p = q.get('preset');
    if (
      p === 'us_12m' ||
      p === 'us_5yr_jumbo' ||
      p === 'de_festgeld_24m' ||
      p === 'fr_cat_12m'
    ) {
      setPresetId(p);
      setInput({ ...CD_PRESETS[p].input });
    }
    const overrides: Partial<CdInput> = {};
    let hasOverride = false;
    const cur = q.get('currency');
    if (cur === 'USD' || cur === 'EUR' || cur === 'GBP' || cur === 'CAD' || cur === 'CHF') {
      overrides.currency = cur;
      hasOverride = true;
    }
    const comp = q.get('compounding');
    if (
      comp === 'daily' ||
      comp === 'monthly' ||
      comp === 'quarterly' ||
      comp === 'semiannual' ||
      comp === 'annual'
    ) {
      overrides.compounding = comp;
      hasOverride = true;
    }
    const numKeys: (keyof CdInput)[] = [
      'initialDeposit',
      'apyPct',
      'termMonths',
      'rolloverCycles',
      'monthlyAddOn',
      'taxRatePct',
      'annualTaxAllowance',
      'inflationRatePct',
      'hysaStartApyPct',
      'hysaCutBps',
      'monthsElapsed',
      'penaltyMonths',
      'newCdApyPct',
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

  const result = useMemo(() => calculateCd(input), [input]);
  const sym = CD_CURRENCIES[input.currency].symbol;

  const updateField = <K extends keyof CdInput>(key: K, value: CdInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (id: CdPresetId) => {
    setPresetId(id);
    setInput({ ...CD_PRESETS[id].input });
  };

  const handleReset = () => {
    applyPreset(initPreset);
    setActiveTab('maturity');
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', activeTab);
    url.searchParams.set('preset', presetId);
    url.searchParams.set('currency', input.currency);
    url.searchParams.set('initialDeposit', String(input.initialDeposit));
    url.searchParams.set('apyPct', String(input.apyPct));
    url.searchParams.set('termMonths', String(input.termMonths));
    url.searchParams.set('compounding', input.compounding);
    url.searchParams.set('rolloverCycles', String(input.rolloverCycles));
    url.searchParams.set('taxRatePct', String(input.taxRatePct));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    if (typeof window === 'undefined') return;
    const csv = exportCdScheduleCsv(input, result, [
      t('csvColMonth'),
      t('csvColPrincipal'),
      t('csvColGrossBalance'),
      t('csvColGrossInterest'),
      t('csvColAfterTax'),
      t('csvColRealValue'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cd-schedule-${input.currency.toLowerCase()}-${input.termMonths}m.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: Compound Growth Trajectory (Gross, After-Tax, Real)
  const gW = 620;
  const gH = 220;
  const padL = 66;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = gW - padL - padR;
  const plotH = gH - padT - padB;
  const minVal = Math.min(
    input.initialDeposit,
    ...result.schedule.map((s) => s.realBalance)
  ) * 0.985;
  const maxVal = Math.max(
    input.initialDeposit * 1.01,
    ...result.schedule.map((s) => s.grossBalance)
  ) * 1.015;
  const ySpan = Math.max(1, maxVal - minVal);
  const maxM = Math.max(1, result.totalMonths);

  const gx = (m: number) => padL + (m / maxM) * plotW;
  const gy = (v: number) => padT + plotH - ((v - minVal) / ySpan) * plotH;

  const grossLine = result.schedule
    .map((pt) => `${gx(pt.month).toFixed(1)},${gy(pt.grossBalance).toFixed(1)}`)
    .join(' ');
  const afterTaxLine = result.schedule
    .map((pt) => `${gx(pt.month).toFixed(1)},${gy(pt.afterTaxBalance).toFixed(1)}`)
    .join(' ');
  const realLine = result.schedule
    .map((pt) => `${gx(pt.month).toFixed(1)},${gy(pt.realBalance).toFixed(1)}`)
    .join(' ');

  // SVG #2: CD vs HYSA Interest Comparison Bars across Rate-Cut Scenarios
  const hMaxInt = Math.max(
    1,
    ...result.hysaScenarios.map((s) =>
      Math.max(s.cdFinalGross - input.initialDeposit, s.hysaFinalGross - input.initialDeposit)
    )
  ) * 1.15;

  const compoundingLabels: Record<CdCompounding, string> = {
    daily: t('compDaily'),
    monthly: t('compMonthly'),
    quarterly: t('compQuarterly'),
    semiannual: t('compSemiannual'),
    annual: t('compAnnual'),
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-lg overflow-hidden">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-indigo-100 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            {t('engineBadge')}
          </span>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-0.5">
            {(Object.keys(CD_CURRENCIES) as CdCurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => updateField('currency', code)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  input.currency === code
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {code}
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

      {/* Regional Presets */}
      <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
          {t('presetsLabel')}
        </span>
        {(
          [
            ['us_12m', t('presetUs12m')],
            ['us_5yr_jumbo', t('presetUs5yr')],
            ['de_festgeld_24m', t('presetDe24m')],
            ['fr_cat_12m', t('presetFr12m')],
          ] as [CdPresetId, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => applyPreset(id)}
            className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
              presetId === id
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5">
        {/* Left Inputs */}
        <div className="lg:col-span-4 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {t('inputsHeading')}
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('labelDeposit')}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                {sym}
              </span>
              <input
                type="number"
                min={100}
                step={1000}
                value={input.initialDeposit}
                onChange={(e) => updateField('initialDeposit', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 pr-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelApy')}
              </label>
              <input
                type="number"
                min={0}
                max={25}
                step={0.05}
                value={input.apyPct}
                onChange={(e) => updateField('apyPct', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelTermMonths')}
              </label>
              <input
                type="number"
                min={3}
                max={120}
                step={3}
                value={input.termMonths}
                onChange={(e) => updateField('termMonths', Number(e.target.value) || 3)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Quick Term Chips */}
          <div>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t('labelQuickTerm')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[6, 12, 18, 24, 36, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateField('termMonths', m)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold border transition-colors ${
                    input.termMonths === m
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelCompounding')}
              </label>
              <select
                value={input.compounding}
                onChange={(e) => updateField('compounding', e.target.value as CdCompounding)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {(Object.keys(compoundingLabels) as CdCompounding[]).map((k) => (
                  <option key={k} value={k}>
                    {compoundingLabels[k]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelRolloverCycles')}
              </label>
              <input
                type="number"
                min={1}
                max={5}
                step={1}
                value={input.rolloverCycles}
                onChange={(e) => updateField('rolloverCycles', Number(e.target.value) || 1)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelMonthlyAddOn')}
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={input.monthlyAddOn}
                onChange={(e) => updateField('monthlyAddOn', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelTaxRate')}
              </label>
              <input
                type="number"
                min={0}
                max={60}
                step={0.5}
                value={input.taxRatePct}
                onChange={(e) => updateField('taxRatePct', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelTaxAllowance')}
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={input.annualTaxAllowance}
                onChange={(e) => updateField('annualTaxAllowance', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelInflation')}
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.1}
                value={input.inflationRatePct}
                onChange={(e) => updateField('inflationRatePct', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Right KPIs & Tabs */}
        <div className="lg:col-span-8 space-y-5">
          {/* 4 Hero KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                {t('kpiGrossMaturity')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-indigo-900 dark:text-indigo-100">
                {fmtMoney(result.maturityGross, sym, 0)}
              </div>
              <div className="mt-1 text-[11px] text-indigo-700/80 dark:text-indigo-300/80">
                APR {result.nominalAprPct.toFixed(2)}% · {result.totalMonths}m
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {t('kpiInterestEarned')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-100">
                +{fmtMoney(result.grossInterest, sym, 0)}
              </div>
              <div className="mt-1 text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                {t('netAfterTaxPrefix')} +{fmtMoney(result.netInterest, sym, 0)}
              </div>
            </div>

            <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                {t('kpiAfterTaxApy')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-sky-900 dark:text-sky-100">
                {result.afterTaxApyPct.toFixed(2)}%
              </div>
              <div className="mt-1 text-[11px] text-sky-700/80 dark:text-sky-300/80">
                {t('taxDragLabel')} {fmtMoney(result.taxDrag, sym, 0)}
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                {t('kpiRealValue')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-amber-950 dark:text-amber-100">
                {fmtMoney(result.realPurchasingPower, sym, 0)}
              </div>
              <div className="mt-1 text-[11px] text-amber-800/80 dark:text-amber-300/80">
                {result.realNetGain >= 0 ? '+' : ''}
                {fmtMoney(result.realNetGain, sym, 0)} {t('realGainSuffix')}
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
            {(
              [
                ['maturity', t('tabMaturity')],
                ['hysa', t('tabHysa')],
                ['penalty', t('tabPenalty')],
                ['ladder', t('tabLadder')],
              ] as [CdTab, string][]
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

          {/* TAB 1: Maturity & Rollover Growth Curve (SVG #1) */}
          {activeTab === 'maturity' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {t('chartGrowthTitle')}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                      {t('legendGross')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                      {t('legendAfterTax')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                      {t('legendReal')}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${gW} ${gH}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('chartGrowthTitle')}
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                    const y = padT + plotH * (1 - f);
                    const v = minVal + ySpan * f;
                    return (
                      <g key={f}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={gW - padR}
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
                          {fmtMoney(v, sym, 0)}
                        </text>
                      </g>
                    );
                  })}
                  <polyline
                    fill="none"
                    strokeWidth={2.5}
                    points={grossLine}
                    className="stroke-indigo-600 dark:stroke-indigo-400"
                  />
                  <polyline
                    fill="none"
                    strokeWidth={2.2}
                    points={afterTaxLine}
                    className="stroke-emerald-600 dark:stroke-emerald-400"
                  />
                  <polyline
                    fill="none"
                    strokeWidth={2}
                    strokeDasharray="5 3"
                    points={realLine}
                    className="stroke-amber-500 dark:stroke-amber-400"
                  />
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const m = Math.round(maxM * frac);
                    return (
                      <text
                        key={frac}
                        x={gx(m)}
                        y={gH - 10}
                        textAnchor="middle"
                        className="fill-slate-600 dark:fill-slate-400 text-[10px] font-medium"
                      >
                        M{m}
                      </text>
                    );
                  })}
                </svg>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold uppercase text-[11px]">
                    {t('cardSingleTerm')}
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {fmtMoney(result.singleTermGross, sym)}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    +{fmtMoney(result.singleTermInterest, sym)} ({input.termMonths}m)
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold uppercase text-[11px]">
                    {t('cardRolloverBonus')}
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-indigo-700 dark:text-indigo-300">
                    +{fmtMoney(result.rolloverBonusInterest, sym)}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {input.rolloverCycles}× {t('cyclesSuffix')}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold uppercase text-[11px]">
                    {t('cardTotalDeposited')}
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {fmtMoney(result.totalContributed, sym, 0)}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {t('afterTaxBalPrefix')} {fmtMoney(result.afterTaxMaturity, sym, 0)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CD vs Variable HYSA Rate-Cut Crossover (SVG #2) */}
          {activeTab === 'hysa' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('labelHysaStart')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step={0.05}
                    value={input.hysaStartApyPct}
                    onChange={(e) => updateField('hysaStartApyPct', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('labelHysaCutBps')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    step={25}
                    value={input.hysaCutBps}
                    onChange={(e) => updateField('hysaCutBps', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div
                className={`rounded-xl border p-3.5 text-xs font-medium ${
                  result.cdVsHysaDiff >= 0
                    ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                }`}
              >
                <strong>
                  {result.cdVsHysaDiff >= 0 ? t('verdictCdWins') : t('verdictHysaWins')}
                </strong>{' '}
                {fmtMoney(Math.abs(result.cdVsHysaDiff), sym)} ({t('breakEvenDropPrefix')}{' '}
                <strong>-{result.breakEvenHysaDropBps} bps</strong>).
              </div>

              {/* SVG #2: Grouped Bar Chart of CD vs HYSA Interest */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {t('chartHysaTitle')}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-sm bg-indigo-600 dark:bg-indigo-400" />
                      {t('legendFixedCd')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-teal-700 dark:text-teal-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-sm bg-teal-500 dark:bg-teal-400" />
                      {t('legendVarHysa')}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox="0 0 620 200"
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('chartHysaTitle')}
                >
                  {result.hysaScenarios.map((sc, i) => {
                    const groupX = 58 + i * 92;
                    const cdInt = Math.max(0, sc.cdFinalGross - input.initialDeposit);
                    const hyInt = Math.max(0, sc.hysaFinalGross - input.initialDeposit);
                    const cdH = (cdInt / hMaxInt) * 140;
                    const hyH = (hyInt / hMaxInt) * 140;
                    return (
                      <g key={sc.cutBps}>
                        <rect
                          x={groupX}
                          y={162 - cdH}
                          width={24}
                          height={cdH}
                          rx={4}
                          className="fill-indigo-600 dark:fill-indigo-400"
                        />
                        <rect
                          x={groupX + 28}
                          y={162 - hyH}
                          width={24}
                          height={hyH}
                          rx={4}
                          className="fill-teal-500 dark:fill-teal-400"
                        />
                        <text
                          x={groupX + 26}
                          y={180}
                          textAnchor="middle"
                          className="fill-slate-600 dark:fill-slate-400 text-[10px] font-semibold"
                        >
                          -{sc.cutBps}bp
                        </text>
                      </g>
                    );
                  })}
                  <line
                    x1={42}
                    y1={162}
                    x2={600}
                    y2={162}
                    strokeWidth={1}
                    className="stroke-slate-300 dark:stroke-slate-700"
                  />
                </svg>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-3 py-2 font-semibold">{t('colRateCut')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colEndHysa')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colCdFinal')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colHysaFinal')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colCdEdge')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                    {result.hysaScenarios.map((sc) => (
                      <tr key={sc.cutBps} className="hover:bg-slate-50 dark:hover:bg-slate-900/60">
                        <td className="px-3 py-2 font-semibold">-{sc.cutBps} bps</td>
                        <td className="px-3 py-2 text-right">{sc.endingHysaApyPct.toFixed(2)}%</td>
                        <td className="px-3 py-2 text-right font-semibold">
                          {fmtMoney(sc.cdFinalGross, sym)}
                        </td>
                        <td className="px-3 py-2 text-right">{fmtMoney(sc.hysaFinalGross, sym)}</td>
                        <td
                          className={`px-3 py-2 text-right font-bold ${
                            sc.cdAdvantage >= 0
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {sc.cdAdvantage >= 0 ? '+' : ''}
                          {fmtMoney(sc.cdAdvantage, sym)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Early Withdrawal Penalty & Switch Arbitrage */}
          {activeTab === 'penalty' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('labelMonthsElapsed')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, input.termMonths - 1)}
                    step={1}
                    value={input.monthsElapsed}
                    onChange={(e) => updateField('monthsElapsed', Number(e.target.value) || 1)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('labelPenaltyMonths')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={36}
                    step={1}
                    value={input.penaltyMonths}
                    onChange={(e) => updateField('penaltyMonths', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('labelNewCdApy')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step={0.05}
                    value={input.newCdApyPct}
                    onChange={(e) => updateField('newCdApyPct', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
                  <div className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t('cardPenaltyFee')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-rose-700 dark:text-rose-400">
                    -{fmtMoney(result.penaltyAmount, sym)}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {t('earnedToDatePrefix')} {fmtMoney(result.interestEarnedToDate, sym)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
                  <div className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t('cardNetProceeds')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                    {fmtMoney(result.earlyNetProceeds, sym)}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {result.principalInvaded > 0
                      ? `${t('principalInvadedPrefix')} -${fmtMoney(result.principalInvaded, sym)}`
                      : t('principalSafeLabel')}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
                  <div className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t('cardBreakEvenApy')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-indigo-700 dark:text-indigo-300">
                    {result.breakEvenNewApyPct.toFixed(2)}%
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {result.remainingMonths}m {t('remainingMonthsSuffix')}
                  </div>
                </div>
              </div>

              <div
                className={`rounded-xl border p-4 text-xs ${
                  result.netSwitchProfit > 0
                    ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                }`}
              >
                <div className="font-bold mb-1">
                  {result.netSwitchProfit > 0
                    ? `${t('switchProfitTitle')} +${fmtMoney(result.netSwitchProfit, sym)}`
                    : `${t('switchLossTitle')} ${fmtMoney(result.netSwitchProfit, sym)}`}
                </div>
                <p className="opacity-90">
                  {t('switchStayLabel')}: <strong>{fmtMoney(result.stayEndingBalance, sym)}</strong>{' '}
                  vs. {t('switchNewLabel')}:{' '}
                  <strong>{fmtMoney(result.switchEndingBalance, sym)}</strong>.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: Multi-Rung CD Ladder */}
          {activeTab === 'ladder' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('labelLadderRungs')}
                  </span>
                  {([3, 4, 5] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => updateField('ladderRungs', r)}
                      className={`rounded-md px-3 py-1 text-xs font-semibold border transition-colors ${
                        input.ladderRungs === r
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  {t('blendedApyLabel')}: {result.ladderBlendedApyPct.toFixed(2)}% · +
                  {fmtMoney(result.ladderTotalInterest, sym)}
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-3 py-2 font-semibold">{t('colRung')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colTerm')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colAllocation')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colApy')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colInterest')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colMaturity')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                    {result.ladderRungsData.map((r) => (
                      <tr key={r.rung} className="hover:bg-slate-50 dark:hover:bg-slate-900/60">
                        <td className="px-3 py-2 font-semibold">#{r.rung}</td>
                        <td className="px-3 py-2 text-right">{r.termMonths}m</td>
                        <td className="px-3 py-2 text-right">{fmtMoney(r.allocation, sym, 0)}</td>
                        <td className="px-3 py-2 text-right">{r.rungApyPct.toFixed(2)}%</td>
                        <td className="px-3 py-2 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                          +{fmtMoney(r.interestEarned, sym)}
                        </td>
                        <td className="px-3 py-2 text-right font-bold">
                          {fmtMoney(r.maturityValue, sym)}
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
