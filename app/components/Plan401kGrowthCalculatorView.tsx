'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  GROWTH_401K_PRESETS,
  GROWTH_CURRENCIES,
  Growth401kInput,
  Growth401kPresetId,
  Growth401kTab,
  GrowthCurrencyCode,
  IRS_2026_GROWTH_CAPS,
  VestingScheduleId,
  calculate401kGrowth,
  export401kGrowthCsv,
} from '@/lib/utils/plan401kGrowthEngine';

interface Props {
  calcDef?: CalculatorDef;
}

function defaultPresetForLocale(locale: string): Growth401kPresetId {
  if (locale === 'fr') return 'fr_per';
  if (locale === 'de') return 'de_bav';
  return 'us_career';
}

function fmtMoney(val: number, symbol: string, compact = false): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (compact) {
    if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(2)}M`;
    if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(0)}k`;
  }
  return `${sign}${symbol}${Math.round(abs).toLocaleString('en-US')}`;
}

export const Plan401kGrowthCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('Plan401kGrowthCalculator');
  const locale = useLocale();

  const initialPreset = defaultPresetForLocale(locale);
  const [presetId, setPresetId] = useState<Growth401kPresetId>(initialPreset);
  const [input, setInput] = useState<Growth401kInput>(GROWTH_401K_PRESETS[initialPreset].input);
  const [activeTab, setActiveTab] = useState<Growth401kTab>('trajectory');
  const [showReal, setShowReal] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Hydrate shareable URL params once on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tab = q.get('tab');
    if (tab === 'trajectory' || tab === 'ladder' || tab === 'stress' || tab === 'ledger') {
      setActiveTab(tab);
    }
    const p = q.get('preset');
    if (p === 'us_career' || p === 'us_catchup' || p === 'fr_per' || p === 'de_bav') {
      setPresetId(p);
      setInput(GROWTH_401K_PRESETS[p].input);
    }
    const numKeys: (keyof Growth401kInput)[] = [
      'currentAge',
      'retirementAge',
      'currentBalance',
      'annualSalary',
      'salaryGrowthPct',
      'employeeContribPct',
      'employerMatchPct',
      'employerMatchCapPct',
      'annualReturnPct',
      'expenseRatioPct',
      'inflationPct',
    ];
    const overrides: Partial<Growth401kInput> = {};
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

  const result = useMemo(() => calculate401kGrowth(input), [input]);
  const sym = GROWTH_CURRENCIES[input.currency].symbol;

  const updateField = <K extends keyof Growth401kInput>(key: K, value: Growth401kInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (id: Growth401kPresetId) => {
    setPresetId(id);
    setInput({ ...GROWTH_401K_PRESETS[id].input });
  };

  const handleReset = () => {
    applyPreset(initialPreset);
    setShowReal(false);
    setActiveTab('trajectory');
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', activeTab);
    url.searchParams.set('preset', presetId);
    url.searchParams.set('currency', input.currency);
    url.searchParams.set('currentAge', String(input.currentAge));
    url.searchParams.set('retirementAge', String(input.retirementAge));
    url.searchParams.set('currentBalance', String(input.currentBalance));
    url.searchParams.set('annualSalary', String(input.annualSalary));
    url.searchParams.set('employeeContribPct', String(input.employeeContribPct));
    url.searchParams.set('employerMatchPct', String(input.employerMatchPct));
    url.searchParams.set('employerMatchCapPct', String(input.employerMatchCapPct));
    url.searchParams.set('annualReturnPct', String(input.annualReturnPct));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    const csv = export401kGrowthCsv(result, [
      t('colYear'),
      t('colAge'),
      t('colSalary'),
      t('colEmployee'),
      t('colMatch'),
      t('colGrowth'),
      t('colNominalBalance'),
      t('colRealBalance'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `401k-growth-${input.currentAge}-to-${input.retirementAge}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: Stacked Career Growth Trajectory
  const svgW = 640;
  const svgH = 260;
  const padL = 62;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const trajectorySvg = useMemo(() => {
    const rows = result.schedule;
    const maxVal = Math.max(10_000, rows[rows.length - 1]?.nominalBalance || 10_000);
    const n = Math.max(1, rows.length - 1);
    const xAt = (i: number) => padL + (i / n) * plotW;
    const yAt = (v: number) => padT + plotH - (Math.max(0, v) / maxVal) * plotH;

    const empBaseLine = rows.map((r, i) => `${xAt(i).toFixed(1)},${yAt(result.startingBalance + r.cumEmployee).toFixed(1)}`);
    const matchLine = rows.map(
      (r, i) => `${xAt(i).toFixed(1)},${yAt(result.startingBalance + r.cumEmployee + r.cumEmployer).toFixed(1)}`
    );
    const totalLine = rows.map((r, i) => `${xAt(i).toFixed(1)},${yAt(r.nominalBalance).toFixed(1)}`);
    const realLine = rows.map((r, i) => `${xAt(i).toFixed(1)},${yAt(r.realBalance).toFixed(1)}`);

    const bottomRight = `${xAt(n).toFixed(1)},${(padT + plotH).toFixed(1)}`;
    const bottomLeft = `${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)}`;

    const empArea = `M ${empBaseLine.join(' L ')} L ${bottomRight} L ${bottomLeft} Z`;
    const matchArea = `M ${matchLine.join(' L ')} L ${[...empBaseLine].reverse().join(' L ')} Z`;
    const growthArea = `M ${totalLine.join(' L ')} L ${[...matchLine].reverse().join(' L ')} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
      y: padT + plotH - frac * plotH,
      val: maxVal * frac,
    }));

    const xTickCount = Math.min(6, n);
    const xTicks: { x: number; age: number }[] = [];
    for (let j = 0; j <= xTickCount; j++) {
      const idx = Math.round((j / xTickCount) * n);
      xTicks.push({ x: xAt(idx), age: rows[idx].age });
    }

    const milIdx = rows.findIndex((r) => r.nominalBalance >= 1_000_000);
    const milPoint = milIdx > 0 ? { x: xAt(milIdx), y: yAt(rows[milIdx].nominalBalance), age: rows[milIdx].age } : null;

    return {
      empArea,
      matchArea,
      growthArea,
      totalPath: `M ${totalLine.join(' L ')}`,
      realPath: `M ${realLine.join(' L ')}`,
      yTicks,
      xTicks,
      milPoint,
    };
  }, [result, plotW, plotH]);

  // SVG #2: 3-Regime Market Stress Multi-Curve
  const stressSvg = useMemo(() => {
    const pts = result.stress.points;
    const maxVal = Math.max(10_000, result.stress.aggressiveFinalNominal);
    const n = Math.max(1, pts.length - 1);
    const xAt = (i: number) => padL + (i / n) * plotW;
    const yAt = (v: number) => padT + plotH - (Math.max(0, v) / maxVal) * plotH;

    const consCoords = pts.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.conservative).toFixed(1)}`);
    const baseCoords = pts.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.baseline).toFixed(1)}`);
    const aggCoords = pts.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.aggressive).toFixed(1)}`);
    const bandArea = `M ${aggCoords.join(' L ')} L ${[...consCoords].reverse().join(' L ')} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
      y: padT + plotH - frac * plotH,
      val: maxVal * frac,
    }));
    const xTickCount = Math.min(6, n);
    const xTicks: { x: number; age: number }[] = [];
    for (let j = 0; j <= xTickCount; j++) {
      const idx = Math.round((j / xTickCount) * n);
      xTicks.push({ x: xAt(idx), age: pts[idx].age });
    }

    return {
      bandArea,
      consPath: `M ${consCoords.join(' L ')}`,
      basePath: `M ${baseCoords.join(' L ')}`,
      aggPath: `M ${aggCoords.join(' L ')}`,
      yTicks,
      xTicks,
    };
  }, [result.stress, plotW, plotH]);

  const displayedFinal = showReal ? result.finalRealBalance : result.finalNominalBalance;
  const displayedMonthly4Pct = showReal ? result.monthlyIncome4PctReal : result.monthlyIncome4PctNominal;

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm overflow-hidden">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {t('badge2026')}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            {t('netReturnLabel')}: {result.netReturnPct}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowReal((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              showReal
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {showReal ? t('toggleRealActive') : t('toggleNominalActive')}
          </button>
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
            ['us_career', t('presetUsCareer')],
            ['us_catchup', t('presetUsCatchUp')],
            ['fr_per', t('presetFrPer')],
            ['de_bav', t('presetDeBav')],
          ] as [Growth401kPresetId, string][]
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
          {(['USD', 'EUR', 'GBP', 'CAD'] as GrowthCurrencyCode[]).map((c) => (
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
        {/* Left Inputs Column */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('sectionCareerInputs')}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelCurrentAge')}
                </span>
                <input
                  type="number"
                  min={18}
                  max={74}
                  value={input.currentAge}
                  onChange={(e) => updateField('currentAge', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelRetirementAge')}
                </span>
                <input
                  type="number"
                  min={input.currentAge + 1}
                  max={80}
                  value={input.retirementAge}
                  onChange={(e) => updateField('retirementAge', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelCurrentBalance')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={input.currentBalance}
                  onChange={(e) => updateField('currentBalance', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelAnnualSalary')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={input.annualSalary}
                  onChange={(e) => updateField('annualSalary', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelEmployeeContrib')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={input.employeeContribPct}
                  onChange={(e) => updateField('employeeContribPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelSalaryGrowth')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={15}
                  step={0.25}
                  value={input.salaryGrowthPct}
                  onChange={(e) => updateField('salaryGrowthPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelEmployerMatch')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={200}
                  step={5}
                  value={input.employerMatchPct}
                  onChange={(e) => updateField('employerMatchPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelMatchCap')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.5}
                  value={input.employerMatchCapPct}
                  onChange={(e) => updateField('employerMatchCapPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelReturn')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  step={0.25}
                  value={input.annualReturnPct}
                  onChange={(e) => updateField('annualReturnPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelFee')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={3}
                  step={0.02}
                  value={input.expenseRatioPct}
                  onChange={(e) => updateField('expenseRatioPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelInflation')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={0.25}
                  value={input.inflationPct}
                  onChange={(e) => updateField('inflationPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Plan Rules Card */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('sectionPlanRules')}
            </h3>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t('labelVesting')}
              </span>
              <select
                value={input.vestingSchedule}
                onChange={(e) => updateField('vestingSchedule', e.target.value as VestingScheduleId)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                <option value="immediate">{t('vestingImmediate')}</option>
                <option value="cliff3">{t('vestingCliff3')}</option>
                <option value="graded6">{t('vestingGraded6')}</option>
              </select>
            </label>

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.enforceIrsCaps}
                  onChange={(e) => updateField('enforceIrsCaps', e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
                />
                <span>{t('toggleIrsCaps')}</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.indexIrsCaps}
                  disabled={!input.enforceIrsCaps}
                  onChange={(e) => updateField('indexIrsCaps', e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500 disabled:opacity-40"
                />
                <span>{t('toggleIndexCaps')}</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.hasTrueUp}
                  onChange={(e) => updateField('hasTrueUp', e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
                />
                <span>{t('toggleTrueUp')}</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Outputs & Charts Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {showReal ? t('kpiFinalReal') : t('kpiFinalNominal')}
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {fmtMoney(displayedFinal, sym, true)}
              </div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {fmtMoney(displayedFinal, sym)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiMonthly4Pct')}
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold text-sky-600 dark:text-sky-400">
                {fmtMoney(displayedMonthly4Pct, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('kpiPerMonth')} ({result.years} {t('unitYrs')})
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiMatchWealth')}
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                +{fmtMoney(result.matchWealthAddedNominal, sym, true)}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('kpiMatchDeposits')}: {fmtMoney(result.totalEmployerMatch, sym, true)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiMillionaireAge')}
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {result.millionaireAge !== null ? `${t('unitAge')} ${result.millionaireAge}` : '—'}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('kpiRealToday')}: {fmtMoney(result.finalRealBalance, sym, true)}
              </div>
            </div>
          </div>

          {/* Compliance / Opportunity Alerts */}
          {(result.mandatoryRothCatchUpApplies ||
            (result.trueUp.maxesOutEarly && !input.hasTrueUp && result.trueUp.forfeitedMatchWithoutTrueUp > 0) ||
            result.year1LeftOnTableMatch > 0) && (
            <div className="space-y-2">
              {result.mandatoryRothCatchUpApplies && (
                <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 px-4 py-2.5 text-xs text-indigo-900 dark:text-indigo-200">
                  <strong className="font-semibold">{t('alertRothCatchUpTitle')}: </strong>
                  {t('alertRothCatchUpBody')}
                </div>
              )}
              {result.trueUp.maxesOutEarly && !input.hasTrueUp && result.trueUp.forfeitedMatchWithoutTrueUp > 0 && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
                  <strong className="font-semibold">{t('alertTrueUpTitle')}: </strong>
                  {t('alertTrueUpPrefix')} #{result.trueUp.paycheckCapHitNumber}/{input.payPeriodsPerYear} →{' '}
                  <strong>{fmtMoney(result.trueUp.forfeitedMatchWithoutTrueUp, sym)}</strong> {t('alertTrueUpSuffix')}
                </div>
              )}
              {result.year1LeftOnTableMatch > 0 && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-900 dark:text-rose-200">
                  <strong className="font-semibold">{t('alertLeftMatchTitle')}: </strong>
                  {fmtMoney(result.year1LeftOnTableMatch, sym)}/{t('unitYr')} {t('alertLeftMatchBody')}
                </div>
              )}
            </div>
          )}

          {/* 4-Tab Bar */}
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-1.5">
            {(
              [
                ['trajectory', t('tabTrajectory')],
                ['ladder', t('tabLadder')],
                ['stress', t('tabStress')],
                ['ledger', t('tabLedger')],
              ] as [Growth401kTab, string][]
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

          {/* TAB 1: Trajectory & Milestones */}
          {activeTab === 'trajectory' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('chartTrajectoryTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> {t('legendEmployee')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> {t('legendMatch')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> {t('legendGrowth')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-0.5 w-3 bg-indigo-500 inline-block" /> {t('legendReal')}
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
                        {fmtMoney(tk.val, sym, true)}
                      </text>
                    </g>
                  ))}

                  <path d={trajectorySvg.growthArea} fill="#10b981" fillOpacity={0.28} />
                  <path d={trajectorySvg.matchArea} fill="#f59e0b" fillOpacity={0.42} />
                  <path d={trajectorySvg.empArea} fill="#0ea5e9" fillOpacity={0.45} />
                  <path d={trajectorySvg.totalPath} fill="none" stroke="#10b981" strokeWidth={2.5} />
                  <path d={trajectorySvg.realPath} fill="none" stroke="#6366f1" strokeWidth={2} strokeDasharray="5 4" />

                  {trajectorySvg.milPoint && (
                    <g>
                      <circle cx={trajectorySvg.milPoint.x} cy={trajectorySvg.milPoint.y} r={5} fill="#6366f1" />
                      <text
                        x={trajectorySvg.milPoint.x}
                        y={Math.max(14, trajectorySvg.milPoint.y - 10)}
                        textAnchor="middle"
                        className="fill-slate-900 dark:fill-slate-100 text-[10px] font-bold"
                      >
                        {sym}1M ({t('unitAge')} {trajectorySvg.milPoint.age})
                      </text>
                    </g>
                  )}

                  {trajectorySvg.xTicks.map((tk, idx) => (
                    <text
                      key={idx}
                      x={tk.x}
                      y={svgH - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {t('unitAge')} {tk.age}
                    </text>
                  ))}
                </svg>
              </div>

              {/* Wealth Milestones Grid */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
                  {t('milestonesTitle')}
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {result.milestones.map((m) => (
                    <div
                      key={m.target}
                      className={`rounded-lg border p-2.5 text-center ${
                        m.reached
                          ? 'border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-950'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/50 opacity-60'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {fmtMoney(m.target, sym, true)}
                      </div>
                      <div className="mt-1 text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                        {m.reached ? `${t('unitAge')} ${m.age}` : '—'}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {m.reached ? `${t('colYear')} ${m.year}` : t('notReached')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Composition + 2026 IRS Caps Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 text-xs space-y-2">
                  <div className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('compositionTitle')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('labelStartingBal')}</span>
                    <span className="font-semibold">{fmtMoney(result.startingBalance, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('legendEmployee')}</span>
                    <span className="font-semibold text-sky-600 dark:text-sky-400">
                      {fmtMoney(result.totalEmployeeContributions, sym)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('legendMatch')}</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      {fmtMoney(result.totalEmployerMatch, sym)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2">
                    <span className="text-slate-600 dark:text-slate-400">{t('legendGrowth')}</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {fmtMoney(result.totalInvestmentGrowth, sym)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 text-xs space-y-2">
                  <div className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('irs2026SummaryTitle')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('irsBaseCap')}</span>
                    <span className="font-semibold">${IRS_2026_GROWTH_CAPS.electiveDeferral.toLocaleString('en-US')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('irsCatchUp50')}</span>
                    <span className="font-semibold">+$8,000 ($32,500)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('irsSuperCatchUp')}</span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">+$11,250 ($35,750)</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2">
                    <span className="text-slate-600 dark:text-slate-400">{t('vestingYr2Risk')}</span>
                    <span className="font-semibold">
                      {result.vestedPctAtYear2}% ({fmtMoney(result.unvestedMatchAtYear2, sym)} {t('atRiskLabel')})
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Rate & Match Ladder */}
          {activeTab === 'ladder' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
                  {t('ladderTitle')}
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">{t('colScenario')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colDeferral')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colMonthlyExtra')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colFinalBalance')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colExtraWealth')}</th>
                        <th className="py-2 pl-2 font-semibold text-right">{t('kpiMillionaireAge')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {result.rateLadder.map((row) => (
                        <tr
                          key={row.id}
                          className={
                            row.id === 'current'
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-semibold'
                              : 'hover:bg-white dark:hover:bg-slate-950'
                          }
                        >
                          <td className="py-2.5 pr-3 text-slate-800 dark:text-slate-200">
                            {row.id === 'current'
                              ? t('ladderCurrent')
                              : row.id === 'plus1'
                              ? '+1%'
                              : row.id === 'plus2'
                              ? '+2%'
                              : row.id === 'plus3'
                              ? '+3%'
                              : t('ladderMaxIrs')}
                          </td>
                          <td className="py-2.5 px-2 text-right">{row.contribPct}%</td>
                          <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-400">
                            +{fmtMoney(row.year1MonthlyExtra, sym)}/mo
                          </td>
                          <td className="py-2.5 px-2 text-right font-semibold">
                            {fmtMoney(showReal ? row.finalReal : row.finalNominal, sym)}
                          </td>
                          <td className="py-2.5 px-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                            +{fmtMoney(row.extraWealthNominal, sym)}
                          </td>
                          <td className="py-2.5 pl-2 text-right">
                            {row.millionaireAge !== null ? `${t('unitAge')} ${row.millionaireAge}` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 text-xs space-y-1.5">
                  <div className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('matchComparisonTitle')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('withMatchLabel')}</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {fmtMoney(result.finalNominalBalance, sym)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('withoutMatchLabel')}</span>
                    <span className="font-semibold">{fmtMoney(result.withoutMatchFinalNominal, sym)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-1.5">
                    <span className="text-slate-600 dark:text-slate-400">{t('matchNetBoostLabel')}</span>
                    <span className="font-extrabold text-amber-600 dark:text-amber-400">
                      +{fmtMoney(result.matchWealthAddedNominal, sym)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 text-xs space-y-1.5">
                  <div className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('trueUpCardTitle')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('year1DeferralLabel')}</span>
                    <span className="font-semibold">{fmtMoney(result.year1EmployeeContribution, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('year1MatchLabel')}</span>
                    <span className="font-semibold">{fmtMoney(result.year1EmployerMatch, sym)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-1.5">
                    <span className="text-slate-600 dark:text-slate-400">{t('trueUpStatusLabel')}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {result.trueUp.maxesOutEarly && !input.hasTrueUp && result.trueUp.forfeitedMatchWithoutTrueUp > 0
                        ? `-${fmtMoney(result.trueUp.forfeitedMatchWithoutTrueUp, sym)}/${t('unitYr')}`
                        : t('trueUpProtected')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Market Stress Test & Cost of Waiting */}
          {activeTab === 'stress' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('chartStressTitle')}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> {t('regimeConservative')} (
                      {result.stress.conservativeReturnPct}%)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> {t('regimeBaseline')} (
                      {result.stress.baselineReturnPct}%)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> {t('regimeAggressive')} (
                      {result.stress.aggressiveReturnPct}%)
                    </span>
                  </div>
                </div>

                <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label={t('chartStressTitle')}>
                  {stressSvg.yTicks.map((tk, idx) => (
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
                        {fmtMoney(tk.val, sym, true)}
                      </text>
                    </g>
                  ))}

                  <path d={stressSvg.bandArea} fill="#10b981" fillOpacity={0.14} />
                  <path d={stressSvg.consPath} fill="none" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 4" />
                  <path d={stressSvg.basePath} fill="none" stroke="#10b981" strokeWidth={2.5} />
                  <path d={stressSvg.aggPath} fill="none" stroke="#0ea5e9" strokeWidth={2.5} />

                  {stressSvg.xTicks.map((tk, idx) => (
                    <text
                      key={idx}
                      x={tk.x}
                      y={svgH - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {t('unitAge')} {tk.age}
                    </text>
                  ))}
                </svg>

                <div className="grid grid-cols-3 gap-2.5 mt-3">
                  <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-white dark:bg-slate-950 p-2.5 text-center">
                    <div className="text-[10px] font-semibold uppercase text-amber-600 dark:text-amber-400">
                      {t('regimeConservative')} ({result.stress.conservativeReturnPct}%)
                    </div>
                    <div className="mt-1 text-sm font-extrabold">
                      {fmtMoney(
                        showReal ? result.stress.conservativeFinalReal : result.stress.conservativeFinalNominal,
                        sym,
                        true
                      )}
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-950 p-2.5 text-center">
                    <div className="text-[10px] font-semibold uppercase text-emerald-600 dark:text-emerald-400">
                      {t('regimeBaseline')} ({result.stress.baselineReturnPct}%)
                    </div>
                    <div className="mt-1 text-sm font-extrabold">
                      {fmtMoney(
                        showReal ? result.stress.baselineFinalReal : result.stress.baselineFinalNominal,
                        sym,
                        true
                      )}
                    </div>
                  </div>
                  <div className="rounded-lg border border-sky-200 dark:border-sky-900/60 bg-white dark:bg-slate-950 p-2.5 text-center">
                    <div className="text-[10px] font-semibold uppercase text-sky-600 dark:text-sky-400">
                      {t('regimeAggressive')} ({result.stress.aggressiveReturnPct}%)
                    </div>
                    <div className="mt-1 text-sm font-extrabold">
                      {fmtMoney(
                        showReal ? result.stress.aggressiveFinalReal : result.stress.aggressiveFinalNominal,
                        sym,
                        true
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Delay Cost Table */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
                  {t('delayCostTitle')}
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">{t('colDelay')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colStartAge')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colFinalBalance')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colWealthLost')}</th>
                        <th className="py-2 pl-2 font-semibold text-right">{t('colMonthlyLost')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {result.delayCosts.map((d) => (
                        <tr key={d.delayYears} className="hover:bg-white dark:hover:bg-slate-950">
                          <td className="py-2.5 pr-3 font-semibold text-slate-800 dark:text-slate-200">
                            +{d.delayYears} {t('unitYrs')}
                          </td>
                          <td className="py-2.5 px-2 text-right">
                            {t('unitAge')} {d.startAge}
                          </td>
                          <td className="py-2.5 px-2 text-right">{fmtMoney(d.finalNominal, sym)}</td>
                          <td className="py-2.5 px-2 text-right font-bold text-rose-600 dark:text-rose-400">
                            -{fmtMoney(d.wealthLostNominal, sym)}
                          </td>
                          <td className="py-2.5 pl-2 text-right text-rose-600 dark:text-rose-400">
                            -{fmtMoney(d.monthlyIncomeLost4Pct, sym)}/mo
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Year-by-Year Career Ledger */}
          {activeTab === 'ledger' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {t('ledgerTitle')} ({result.schedule.length - 1} {t('unitYrs')})
                </h4>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t('irsCapYearsLabel')}: {result.irsCapHitYears} | {t('superCatchUpYearsLabel')}:{' '}
                  {result.superCatchUpYears}
                </span>
              </div>
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="py-2 px-2 font-semibold">{t('colYear')}</th>
                      <th className="py-2 px-2 font-semibold">{t('colAge')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colSalary')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colEmployee')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colMatch')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colGrowth')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colNominalBalance')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colRealBalance')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {result.schedule.map((r) => (
                      <tr
                        key={r.year}
                        className={
                          r.isSuperCatchUpYear
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/30'
                            : 'hover:bg-white dark:hover:bg-slate-950'
                        }
                      >
                        <td className="py-2 px-2 font-medium">{r.year}</td>
                        <td className="py-2 px-2">{r.age}</td>
                        <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                          {fmtMoney(r.salary, sym)}
                        </td>
                        <td className="py-2 px-2 text-right text-sky-600 dark:text-sky-400">
                          {fmtMoney(r.employeeContribution, sym)}
                        </td>
                        <td className="py-2 px-2 text-right text-amber-600 dark:text-amber-400">
                          {fmtMoney(r.employerMatch, sym)}
                        </td>
                        <td className="py-2 px-2 text-right text-emerald-600 dark:text-emerald-400">
                          {fmtMoney(r.annualGrowth, sym)}
                        </td>
                        <td className="py-2 px-2 text-right font-semibold">{fmtMoney(r.nominalBalance, sym)}</td>
                        <td className="py-2 px-2 text-right text-indigo-600 dark:text-indigo-400">
                          {fmtMoney(r.realBalance, sym)}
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
