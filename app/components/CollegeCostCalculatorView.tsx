'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  COLLEGE_CURRENCIES,
  COLLEGE_PRESETS,
  CollegeCostInput,
  CollegeCostTab,
  CollegeCurrencyCode,
  CollegePresetId,
  IRS_2026_529_LIMITS,
  calculateCollegeCost,
  exportCollegeCostCsv,
} from '@/lib/utils/collegeCostEngine';

interface Props {
  calcDef?: CalculatorDef;
}

function defaultPresetForLocale(locale: string): CollegePresetId {
  if (locale === 'fr') return 'fr_master';
  if (locale === 'de') return 'de_studium';
  return 'us_public';
}

function fmtMoney(val: number, symbol: string): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  return `${sign}${symbol}${Math.round(abs).toLocaleString('en-US')}`;
}

function fmtCompact(val: number, symbol: string): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(0)}k`;
  return `${sign}${symbol}${Math.round(abs)}`;
}

export const CollegeCostCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('CollegeCostCalculator');
  const locale = useLocale();

  const initPreset = defaultPresetForLocale(locale);
  const [presetId, setPresetId] = useState<CollegePresetId>(initPreset);
  const [input, setInput] = useState<CollegeCostInput>(COLLEGE_PRESETS[initPreset].input);
  const [activeTab, setActiveTab] = useState<CollegeCostTab>('projection');
  const [copied, setCopied] = useState<boolean>(false);

  // Hydrate shareable URL query state once
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tab = q.get('tab');
    if (tab === 'projection' || tab === 'plan529' || tab === 'breakdown' || tab === 'timeline') {
      setActiveTab(tab);
    }
    const p = q.get('preset');
    if (p === 'us_public' || p === 'us_private' || p === 'fr_master' || p === 'de_studium') {
      setPresetId(p);
      setInput(COLLEGE_PRESETS[p].input);
    }
    const overrides: Partial<CollegeCostInput> = {};
    let hasOverride = false;
    const cur = q.get('currency');
    if (cur === 'USD' || cur === 'EUR' || cur === 'GBP' || cur === 'CAD') {
      overrides.currency = cur;
      hasOverride = true;
    }
    const numKeys: (keyof CollegeCostInput)[] = [
      'yearsUntilCollege',
      'yearsInCollege',
      'annualTuition',
      'annualRoomBoard',
      'annualBooksOther',
      'collegeInflationPct',
      'grantScholarshipPct',
      'current529Balance',
      'monthlyContribution',
      'investmentReturnPct',
      'studentLoanAprPct',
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

  const result = useMemo(() => calculateCollegeCost(input), [input]);
  const sym = COLLEGE_CURRENCIES[input.currency].symbol;

  const updateField = <K extends keyof CollegeCostInput>(key: K, value: CollegeCostInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (id: CollegePresetId) => {
    setPresetId(id);
    setInput({ ...COLLEGE_PRESETS[id].input });
  };

  const handleReset = () => {
    applyPreset(initPreset);
    setActiveTab('projection');
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', activeTab);
    url.searchParams.set('preset', presetId);
    url.searchParams.set('currency', input.currency);
    url.searchParams.set('yearsUntilCollege', String(input.yearsUntilCollege));
    url.searchParams.set('yearsInCollege', String(input.yearsInCollege));
    url.searchParams.set('annualTuition', String(input.annualTuition));
    url.searchParams.set('annualRoomBoard', String(input.annualRoomBoard));
    url.searchParams.set('annualBooksOther', String(input.annualBooksOther));
    url.searchParams.set('collegeInflationPct', String(input.collegeInflationPct));
    url.searchParams.set('grantScholarshipPct', String(input.grantScholarshipPct));
    url.searchParams.set('current529Balance', String(input.current529Balance));
    url.searchParams.set('monthlyContribution', String(input.monthlyContribution));
    url.searchParams.set('investmentReturnPct', String(input.investmentReturnPct));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    const csv = exportCollegeCostCsv(result, [
      t('colYear'),
      t('colPhase'),
      t('colGrossCost'),
      t('colGrantAid'),
      t('colNetCost'),
      t('colDeposit'),
      t('colBalance529'),
      t('colShortfall'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `college-cost-529-plan-${input.yearsUntilCollege}y.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: 529 Accumulation & College Drawdown Curve
  const svgW = 640;
  const svgH = 250;
  const padL = 64;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const trajectorySvg = useMemo(() => {
    const rows = result.timeline;
    const maxVal = Math.max(
      10_000,
      result.totalProjectedNetCost,
      result.balanceAtEnrollment,
      ...rows.map((r) => r.endBalance)
    );
    const n = Math.max(1, rows.length - 1);
    const xAt = (i: number) => padL + (i / n) * plotW;
    const yAt = (v: number) => padT + plotH - (Math.max(0, v) / maxVal) * plotH;

    const balPts = rows.map((r, i) => `${xAt(i).toFixed(1)},${yAt(r.endBalance).toFixed(1)}`);
    const bottomRight = `${xAt(n).toFixed(1)},${(padT + plotH).toFixed(1)}`;
    const bottomLeft = `${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)}`;
    const balArea = `M ${balPts.join(' L ')} L ${bottomRight} L ${bottomLeft} Z`;

    const netCostLineY = yAt(result.totalProjectedNetCost);
    const enrollX = xAt(Math.min(input.yearsUntilCollege, n));

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: padT + plotH - f * plotH,
      val: maxVal * f,
    }));
    const xTickCount = Math.min(6, n);
    const xTicks: { x: number; year: number }[] = [];
    for (let j = 0; j <= xTickCount; j++) {
      const idx = Math.round((j / xTickCount) * n);
      xTicks.push({ x: xAt(idx), year: rows[idx].year });
    }

    return {
      balPath: `M ${balPts.join(' L ')}`,
      balArea,
      netCostLineY,
      enrollX,
      yTicks,
      xTicks,
    };
  }, [result, input.yearsUntilCollege, plotW, plotH]);

  // SVG #2: Annual College Cost Stacked Breakdown Bars
  const barSvg = useMemo(() => {
    const rows = result.collegeYears;
    const maxGross = Math.max(5000, ...rows.map((r) => r.grossCost));
    return { rows, maxGross };
  }, [result.collegeYears]);

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm overflow-hidden">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {t('badge2026')}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            {t('coverageBadge')}: {result.coveragePct.toFixed(1)}%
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
            ['us_public', t('presetUsPublic')],
            ['us_private', t('presetUsPrivate')],
            ['fr_master', t('presetFrMaster')],
            ['de_studium', t('presetDeStudium')],
          ] as [CollegePresetId, string][]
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
          {(['USD', 'EUR', 'GBP', 'CAD'] as CollegeCurrencyCode[]).map((c) => (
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
              {t('sectionCosts')}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('yearsUntilCollege')}
                </span>
                <input
                  type="number"
                  min={0}
                  max={22}
                  value={input.yearsUntilCollege}
                  onChange={(e) => updateField('yearsUntilCollege', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('yearsInCollege')}
                </span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={input.yearsInCollege}
                  onChange={(e) => updateField('yearsInCollege', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('currentTuition')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={input.annualTuition}
                  onChange={(e) => updateField('annualTuition', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('currentRoomBoard')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={input.annualRoomBoard}
                  onChange={(e) => updateField('annualRoomBoard', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('currentOtherCosts')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={200}
                  value={input.annualBooksOther}
                  onChange={(e) => updateField('annualBooksOther', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('inflationRate')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={15}
                  step={0.2}
                  value={input.collegeInflationPct}
                  onChange={(e) => updateField('collegeInflationPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('grantPctLabel')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={5}
                  value={input.grantScholarshipPct}
                  onChange={(e) => updateField('grantScholarshipPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('section529Plan')}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('current529Label')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={input.current529Balance}
                  onChange={(e) => updateField('current529Balance', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('monthlyDepositLabel')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={25}
                  value={input.monthlyContribution}
                  onChange={(e) => updateField('monthlyContribution', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('returnRateLabel')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={18}
                  step={0.25}
                  value={input.investmentReturnPct}
                  onChange={(e) => updateField('investmentReturnPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('loanAprLabel')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  step={0.1}
                  value={input.studentLoanAprPct}
                  onChange={(e) => updateField('studentLoanAprPct', Number(e.target.value))}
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
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                {t('kpiProjectedNet')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-amber-700 dark:text-amber-400">
                {fmtMoney(result.totalProjectedNetCost, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {t('grossStickerShort')}: {fmtCompact(result.totalProjectedGrossCost, sym)}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {t('kpi529AtEnroll')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {fmtMoney(result.balanceAtEnrollment, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {t('taxSavedShort')}: +{fmtMoney(result.taxFree529Advantage, sym)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {result.fundingGap > 0 ? t('kpiFundingGap') : t('kpiEndingSurplus')}
              </div>
              <div
                className={`mt-1 text-xl font-extrabold ${
                  result.fundingGap > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {result.fundingGap > 0 ? fmtMoney(result.fundingGap, sym) : fmtMoney(result.endingSurplus, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {result.fundingGap > 0
                  ? `${t('loanMonthlyShort')}: ${fmtMoney(result.loanMonthly10Yr, sym)}/mo`
                  : `${t('rothEligibleShort')}: ${fmtMoney(result.rothRolloverEligible, sym)}`}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiReqMonthly100')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {fmtMoney(result.requiredMonthlyFor100Pct, sym)}/mo
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('todayCostShort')}: {fmtCompact(result.todayDegreeTotal, sym)}
              </div>
            </div>
          </div>

          {/* 4-Tab Bar */}
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-1.5">
            {(
              [
                ['projection', t('tabProjection')],
                ['plan529', t('tabPlan529')],
                ['breakdown', t('tabBreakdown')],
                ['timeline', t('tabTimeline')],
              ] as [CollegeCostTab, string][]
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

          {/* TAB 1: 529 Accumulation & Drawdown SVG #1 */}
          {activeTab === 'projection' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('chartTrajectoryTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> {t('legendBalance529')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-0.5 w-3 bg-amber-500 inline-block" /> {t('legendNetDegreeCost')}
                    </span>
                  </div>
                </div>

                <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label={t('chartTrajectoryTitle')}>
                  {trajectorySvg.yTicks.map((tk, idx) => (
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

                  <line
                    x1={trajectorySvg.enrollX}
                    x2={trajectorySvg.enrollX}
                    y1={padT}
                    y2={padT + plotH}
                    className="stroke-slate-400 dark:stroke-slate-600"
                    strokeDasharray="4 4"
                  />
                  <line
                    x1={padL}
                    x2={svgW - padR}
                    y1={trajectorySvg.netCostLineY}
                    y2={trajectorySvg.netCostLineY}
                    stroke="#f59e0b"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  />

                  <path d={trajectorySvg.balArea} fill="#10b981" fillOpacity={0.22} />
                  <path d={trajectorySvg.balPath} fill="none" stroke="#10b981" strokeWidth={2.5} />

                  {trajectorySvg.xTicks.map((tk, idx) => (
                    <text
                      key={idx}
                      x={tk.x}
                      y={svgH - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {t('unitYrShort')} {tk.year}
                    </text>
                  ))}
                </svg>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-2">
                  <div className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('summaryFundingTitle')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('grossStickerShort')}</span>
                    <span className="font-semibold">{fmtMoney(result.totalProjectedGrossCost, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('colGrantAid')}</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      -{fmtMoney(result.totalGrantAid, sym)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('paidFrom529Label')}</span>
                    <span className="font-semibold text-sky-600 dark:text-sky-400">
                      -{fmtMoney(result.totalPaidFrom529, sym)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2">
                    <span className="font-bold">{t('kpiFundingGap')}</span>
                    <span className="font-extrabold text-rose-600 dark:text-rose-400">
                      {fmtMoney(result.fundingGap, sym)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-2">
                  <div className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('irs529BoxTitle')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('irsGiftSingle')}</span>
                    <span className="font-semibold">${IRS_2026_529_LIMITS.annualGiftExclusion.toLocaleString('en-US')}/yr</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('irsSuperfund5Yr')}</span>
                    <span className="font-semibold">${IRS_2026_529_LIMITS.superfund5YrSingle.toLocaleString('en-US')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('irsRothRollover')}</span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      ${IRS_2026_529_LIMITS.rothRolloverLifetimeCap.toLocaleString('en-US')}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2">
                    <span className="text-slate-600 dark:text-slate-400">{t('loanInterest10YrLabel')}</span>
                    <span className="font-bold">{fmtMoney(result.loanTotalInterest10Yr, sym)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 529 Targets & Cost of Waiting */}
          {activeTab === 'plan529' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
                  {t('targetsTitle')}
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">{t('colFundingTarget')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colTargetAmount')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colRequiredMonthly')}</th>
                        <th className="py-2 pl-2 font-semibold text-right">{t('colDeltaCurrent')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {result.fundingTargets.map((row) => (
                        <tr key={row.targetPct} className="hover:bg-white dark:hover:bg-slate-950">
                          <td className="py-2.5 pr-3 font-bold">{row.targetPct}%</td>
                          <td className="py-2.5 px-2 text-right">{fmtMoney(row.targetAmount, sym)}</td>
                          <td className="py-2.5 px-2 text-right font-extrabold text-emerald-600 dark:text-emerald-400">
                            {fmtMoney(row.requiredMonthlyDeposit, sym)}/mo
                          </td>
                          <td className="py-2.5 pl-2 text-right font-semibold">
                            {row.deltaVsCurrentMonthly >= 0 ? '+' : ''}
                            {fmtMoney(row.deltaVsCurrentMonthly, sym)}/mo
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {result.delayImpacts.length > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
                    {t('delayTitle')}
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-2 pr-3 font-semibold">{t('colDelay')}</th>
                          <th className="py-2 px-2 font-semibold text-right">{t('colRemYrs')}</th>
                          <th className="py-2 px-2 font-semibold text-right">{t('kpi529AtEnroll')}</th>
                          <th className="py-2 px-2 font-semibold text-right">{t('colBalLost')}</th>
                          <th className="py-2 pl-2 font-semibold text-right">{t('kpiReqMonthly100')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {result.delayImpacts.map((d) => (
                          <tr key={d.delayYears} className="hover:bg-white dark:hover:bg-slate-950">
                            <td className="py-2.5 pr-3 font-semibold">+{d.delayYears} {t('unitYrShort')}</td>
                            <td className="py-2.5 px-2 text-right">{d.remainingSavingYears}</td>
                            <td className="py-2.5 px-2 text-right">{fmtMoney(d.projectedBalanceAtEnrollment, sym)}</td>
                            <td className="py-2.5 px-2 text-right font-bold text-rose-600 dark:text-rose-400">
                              -{fmtMoney(d.balanceLost, sym)}
                            </td>
                            <td className="py-2.5 pl-2 text-right font-extrabold text-indigo-600 dark:text-indigo-400">
                              {fmtMoney(d.requiredMonthlyFor100Pct, sym)}/mo
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Annual Stacked Cost Breakdown SVG #2 */}
          {activeTab === 'breakdown' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('chartBreakdownTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" /> {t('currentTuition')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> {t('currentRoomBoard')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> {t('currentOtherCosts')}
                    </span>
                  </div>
                </div>

                <svg
                  viewBox={`0 0 640 ${Math.max(140, barSvg.rows.length * 42 + 24)}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('chartBreakdownTitle')}
                >
                  {barSvg.rows.map((row, idx) => {
                    const y = 12 + idx * 42;
                    const barX = 96;
                    const maxW = 430;
                    const wT = (row.tuition / barSvg.maxGross) * maxW;
                    const wR = (row.roomBoard / barSvg.maxGross) * maxW;
                    const wO = (row.booksOther / barSvg.maxGross) * maxW;
                    return (
                      <g key={row.collegeYear}>
                        <text
                          x={barX - 10}
                          y={y + 16}
                          textAnchor="end"
                          className="fill-slate-700 dark:fill-slate-300 text-[11px] font-semibold"
                        >
                          {t('colYear')} {row.collegeYear}
                        </text>
                        <rect x={barX} y={y} width={Math.max(2, wT)} height={22} rx={3} fill="#6366f1" />
                        <rect x={barX + wT} y={y} width={Math.max(2, wR)} height={22} fill="#0ea5e9" />
                        <rect x={barX + wT + wR} y={y} width={Math.max(2, wO)} height={22} rx={3} fill="#f59e0b" />
                        <text
                          x={barX + wT + wR + wO + 8}
                          y={y + 16}
                          className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold"
                        >
                          {fmtMoney(row.grossCost, sym)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}

          {/* TAB 4: Full Year-by-Year Timeline */}
          {activeTab === 'timeline' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
                {t('timelineTitle')}
              </h4>
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="py-2 px-2 font-semibold">{t('colYear')}</th>
                      <th className="py-2 px-2 font-semibold">{t('colPhase')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colDeposit')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colNetCost')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colBalance529')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colShortfall')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {result.timeline.map((r) => (
                      <tr
                        key={r.year}
                        className={
                          r.phase === 'enrolled'
                            ? 'bg-amber-50/50 dark:bg-amber-950/20'
                            : 'hover:bg-white dark:hover:bg-slate-950'
                        }
                      >
                        <td className="py-2 px-2 font-medium">{r.year}</td>
                        <td className="py-2 px-2">
                          {r.phase === 'saving' ? t('phaseSaving') : t('phaseEnrolled')}
                        </td>
                        <td className="py-2 px-2 text-right text-sky-600 dark:text-sky-400">
                          {fmtMoney(r.annualDeposit, sym)}
                        </td>
                        <td className="py-2 px-2 text-right font-semibold">{fmtMoney(r.netCost, sym)}</td>
                        <td className="py-2 px-2 text-right text-emerald-600 dark:text-emerald-400 font-semibold">
                          {fmtMoney(r.endBalance, sym)}
                        </td>
                        <td className="py-2 px-2 text-right text-rose-600 dark:text-rose-400 font-semibold">
                          {fmtMoney(r.shortfallGap, sym)}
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
