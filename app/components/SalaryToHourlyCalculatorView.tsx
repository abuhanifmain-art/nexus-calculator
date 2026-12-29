'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  SALARY_CURRENCIES,
  SALARY_TO_HOURLY_PRESETS,
  SalaryCurrencyCode,
  SalaryToHourlyInput,
  SalaryToHourlyPresetId,
  SalaryToHourlyTab,
  calculateSalaryToHourly,
  exportSalaryToHourlyCsv,
} from '@/lib/utils/salaryToHourlyEngine';

interface Props {
  calcDef?: CalculatorDef;
}

function defaultPresetForLocale(locale: string): SalaryToHourlyPresetId {
  if (locale === 'fr') return 'fr_cadre_35h';
  if (locale === 'de') return 'de_tarif_385h';
  return 'us_salaried';
}

function fmtMoney(val: number, symbol: string, decimals = 2): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  return `${sign}${symbol}${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const SalaryToHourlyCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('SalaryToHourlyCalculator');
  const locale = useLocale();

  const initPreset = defaultPresetForLocale(locale);
  const [presetId, setPresetId] = useState<SalaryToHourlyPresetId>(initPreset);
  const [input, setInput] = useState<SalaryToHourlyInput>(
    SALARY_TO_HOURLY_PRESETS[initPreset].input
  );
  const [activeTab, setActiveTab] = useState<SalaryToHourlyTab>('breakdown');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tab = q.get('tab');
    if (tab === 'breakdown' || tab === 'overtime' || tab === 'totalcomp' || tab === 'table') {
      setActiveTab(tab);
    }
    const p = q.get('preset');
    if (
      p === 'us_salaried' ||
      p === 'us_exempt_ot' ||
      p === 'fr_cadre_35h' ||
      p === 'de_tarif_385h'
    ) {
      setPresetId(p);
      setInput({ ...SALARY_TO_HOURLY_PRESETS[p].input });
    }
    const overrides: Partial<SalaryToHourlyInput> = {};
    let hasOverride = false;
    const cur = q.get('currency');
    if (cur === 'USD' || cur === 'EUR' || cur === 'GBP' || cur === 'CAD' || cur === 'CHF') {
      overrides.currency = cur;
      hasOverride = true;
    }
    const numKeys: (keyof SalaryToHourlyInput)[] = [
      'annualSalary',
      'contractHoursPerWeek',
      'actualHoursPerWeek',
      'daysPerWeek',
      'paidVacationDays',
      'paidHolidays',
      'unpaidWeeksOff',
      'dailyCommuteMinutes',
      'effectiveTaxRatePct',
      'annualBonus',
      'employerMatchPct',
      'employerBenefitsAnnual',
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

  const result = useMemo(() => calculateSalaryToHourly(input), [input]);
  const sym = SALARY_CURRENCIES[input.currency].symbol;

  const updateField = <K extends keyof SalaryToHourlyInput>(
    key: K,
    value: SalaryToHourlyInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (id: SalaryToHourlyPresetId) => {
    setPresetId(id);
    setInput({ ...SALARY_TO_HOURLY_PRESETS[id].input });
  };

  const handleReset = () => {
    applyPreset(initPreset);
    setActiveTab('breakdown');
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', activeTab);
    url.searchParams.set('preset', presetId);
    url.searchParams.set('currency', input.currency);
    url.searchParams.set('annualSalary', String(input.annualSalary));
    url.searchParams.set('contractHoursPerWeek', String(input.contractHoursPerWeek));
    url.searchParams.set('actualHoursPerWeek', String(input.actualHoursPerWeek));
    url.searchParams.set('paidVacationDays', String(input.paidVacationDays));
    url.searchParams.set('paidHolidays', String(input.paidHolidays));
    url.searchParams.set('dailyCommuteMinutes', String(input.dailyCommuteMinutes));
    url.searchParams.set('effectiveTaxRatePct', String(input.effectiveTaxRatePct));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    if (typeof window === 'undefined') return;
    const csv = exportSalaryToHourlyCsv(input, result, [
      t('csvColSalary'),
      t('csvCol40h'),
      t('csvCol385h'),
      t('csvCol35h'),
      t('csvColActual'),
      t('csvColNet'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salary-to-hourly-${input.currency.toLowerCase()}-${Math.round(input.annualSalary)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Waterfall bar data (SVG #1)
  const waterfallBars = [
    {
      label: t('wfTotalComp'),
      value: result.totalCompWorkedHourly,
      barClass: 'fill-indigo-600 dark:fill-indigo-400',
    },
    {
      label: t('wfPtoAdjusted'),
      value: result.ptoAdjustedHourly,
      barClass: 'fill-emerald-600 dark:fill-emerald-400',
    },
    {
      label: t('wfNominal'),
      value: result.nominalHourly,
      barClass: 'fill-sky-600 dark:fill-sky-400',
    },
    {
      label: t('wfActualWorked'),
      value: result.actualWorkedHourly,
      barClass:
        result.unpaidOvertimeHoursPerWeek > 0
          ? 'fill-amber-500 dark:fill-amber-400'
          : 'fill-teal-600 dark:fill-teal-400',
    },
    {
      label: t('wfCommuteDiluted'),
      value: result.commuteDilutedHourly,
      barClass: 'fill-orange-500 dark:fill-orange-400',
    },
    {
      label: t('wfNetEffective'),
      value: result.netEffectiveHourly,
      barClass: 'fill-rose-600 dark:fill-rose-400',
    },
  ];
  const wfMax = Math.max(1, ...waterfallBars.map((b) => b.value));

  // Workweek curve geometry (SVG #2)
  const curveW = 620;
  const curveH = 220;
  const padL = 56;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const plotW = curveW - padL - padR;
  const plotH = curveH - padT - padB;
  const curveMaxY = Math.max(
    10,
    ...result.workweekCurve.map((pt) => pt.hourlyWorked)
  ) * 1.12;

  const xForHrs = (h: number) => padL + ((h - 35) / (60 - 35)) * plotW;
  const yForVal = (v: number) => padT + plotH - (Math.min(v, curveMaxY) / curveMaxY) * plotH;

  const grossPolyline = result.workweekCurve
    .map((pt) => `${xForHrs(pt.hoursPerWeek).toFixed(1)},${yForVal(pt.hourlyWorked).toFixed(1)}`)
    .join(' ');
  const netPolyline = result.workweekCurve
    .map((pt) => `${xForHrs(pt.hoursPerWeek).toFixed(1)},${yForVal(pt.netWorkedHourly).toFixed(1)}`)
    .join(' ');
  const clampedUserHrs = Math.min(60, Math.max(35, input.actualHoursPerWeek));
  const userMarkerX = xForHrs(clampedUserHrs);
  const userMarkerY = yForVal(result.actualWorkedHourly);

  const periodLabels: Record<string, string> = {
    hourly_nominal: t('periodHourlyNominal'),
    hourly_worked: t('periodHourlyWorked'),
    daily: t('periodDaily'),
    weekly: t('periodWeekly'),
    biweekly: t('periodBiweekly'),
    semimonthly: t('periodSemimonthly'),
    monthly: t('periodMonthly'),
    annual: t('periodAnnual'),
  };

  const totalCompSum = Math.max(1, result.totalAnnualCompensation);
  const baseSharePct = (result.actualAnnualBasePay / totalCompSum) * 100;
  const bonusSharePct = (input.annualBonus / totalCompSum) * 100;
  const matchSharePct = (result.employerMatchAnnual / totalCompSum) * 100;
  const benefitsSharePct = (input.employerBenefitsAnnual / totalCompSum) * 100;

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-lg overflow-hidden">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            {t('engineBadge')}
          </span>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-0.5">
            {(Object.keys(SALARY_CURRENCIES) as SalaryCurrencyCode[]).map((code) => (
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
            ['us_salaried', t('presetUsSalaried')],
            ['us_exempt_ot', t('presetUsExemptOt')],
            ['fr_cadre_35h', t('presetFrCadre')],
            ['de_tarif_385h', t('presetDeTarif')],
          ] as [SalaryToHourlyPresetId, string][]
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5">
        {/* Left Inputs Panel */}
        <div className="lg:col-span-4 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {t('inputsHeading')}
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('labelAnnualSalary')}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                {sym}
              </span>
              <input
                type="number"
                min={0}
                step={1000}
                value={input.annualSalary}
                onChange={(e) => updateField('annualSalary', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 pr-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelContractHours')}
              </label>
              <input
                type="number"
                min={1}
                max={100}
                step={0.5}
                value={input.contractHoursPerWeek}
                onChange={(e) =>
                  updateField('contractHoursPerWeek', Number(e.target.value) || 1)
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelActualHours')}
              </label>
              <input
                type="number"
                min={1}
                max={120}
                step={0.5}
                value={input.actualHoursPerWeek}
                onChange={(e) =>
                  updateField('actualHoursPerWeek', Number(e.target.value) || 1)
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Standard Workweek Quick Chips */}
          <div>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t('labelQuickWorkweek')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[35, 37.5, 38.5, 40, 45, 50].map((hrs) => (
                <button
                  key={hrs}
                  type="button"
                  onClick={() => updateField('actualHoursPerWeek', hrs)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold border transition-colors ${
                    input.actualHoursPerWeek === hrs
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {hrs}h
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelPaidVacation')}
              </label>
              <input
                type="number"
                min={0}
                max={90}
                step={1}
                value={input.paidVacationDays}
                onChange={(e) => updateField('paidVacationDays', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelPaidHolidays')}
              </label>
              <input
                type="number"
                min={0}
                max={30}
                step={1}
                value={input.paidHolidays}
                onChange={(e) => updateField('paidHolidays', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelDaysPerWeek')}
              </label>
              <input
                type="number"
                min={1}
                max={7}
                step={1}
                value={input.daysPerWeek}
                onChange={(e) => updateField('daysPerWeek', Number(e.target.value) || 5)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelUnpaidWeeks')}
              </label>
              <input
                type="number"
                min={0}
                max={50}
                step={1}
                value={input.unpaidWeeksOff}
                onChange={(e) => updateField('unpaidWeeksOff', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelDailyCommute')}
              </label>
              <input
                type="number"
                min={0}
                max={360}
                step={5}
                value={input.dailyCommuteMinutes}
                onChange={(e) =>
                  updateField('dailyCommuteMinutes', Number(e.target.value) || 0)
                }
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
                max={75}
                step={1}
                value={input.effectiveTaxRatePct}
                onChange={(e) =>
                  updateField('effectiveTaxRatePct', Number(e.target.value) || 0)
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Right Results & Tabs Panel */}
        <div className="lg:col-span-8 space-y-5">
          {/* 4 Hero KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                {t('kpiNominalTitle')}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-indigo-900 dark:text-indigo-100">
                {fmtMoney(result.nominalHourly, sym)}
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
                  {t('perHourUnit')}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-indigo-700/80 dark:text-indigo-300/80">
                {Math.round(result.nominalAnnualHours).toLocaleString('en-US')} {t('hrsPerYearUnit')}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {t('kpiActualWorkedTitle')}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-900 dark:text-emerald-100">
                {fmtMoney(result.actualWorkedHourly, sym)}
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-300">
                  {t('perHourUnit')}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                {Math.round(result.actualWorkedAnnualHours).toLocaleString('en-US')} {t('workedHrsUnit')}
              </div>
            </div>

            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                {t('kpiNetEffectiveTitle')}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-rose-900 dark:text-rose-100">
                {fmtMoney(result.netEffectiveHourly, sym)}
                <span className="text-xs font-medium text-rose-600 dark:text-rose-300">
                  {t('perHourUnit')}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-rose-700/80 dark:text-rose-300/80">
                {t('netWorkedPrefix')} {fmtMoney(result.netWorkedHourly, sym)}
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                {t('kpiTotalCompTitle')}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-amber-950 dark:text-amber-100">
                {fmtMoney(result.totalCompWorkedHourly, sym)}
                <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                  {t('perHourUnit')}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-amber-800/80 dark:text-amber-300/80">
                +{result.benefitsUpliftPct.toFixed(1)}% ({fmtMoney(result.totalAnnualCompensation, sym, 0)})
              </div>
            </div>
          </div>

          {/* Insight Banner */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-xs text-slate-700 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
            <span>
              {result.unpaidOvertimeHoursPerWeek > 0 ? (
                <>
                  <strong className="text-amber-700 dark:text-amber-400">
                    {t('insightOvertimeAlert')}
                  </strong>{' '}
                  {Math.round(result.unpaidOvertimeAnnualHours)} {t('hrsPerYearUnit')} (
                  {result.overtimeDilutionPct.toFixed(1)}%) — {t('insightUnpaidWorth')}{' '}
                  <strong>{fmtMoney(result.unpaidOvertimeValueAt1x, sym, 0)}</strong> (1.0x) /{' '}
                  <strong>{fmtMoney(result.unpaidOvertimeValueAt15x, sym, 0)}</strong> (1.5x).
                </>
              ) : (
                <>
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    {t('insightPtoBoost')}
                  </strong>{' '}
                  {result.paidOffDays} {t('daysOffUnit')} (+{result.ptoBoostPct.toFixed(1)}%{' '}
                  {t('ptoLiftSuffix')}) · {Math.round(result.annualCommuteHours)}{' '}
                  {t('commuteHrsSuffix')}.
                </>
              )}
            </span>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
            {(
              [
                ['breakdown', t('tabBreakdown')],
                ['overtime', t('tabOvertime')],
                ['totalcomp', t('tabTotalComp')],
                ['table', t('tabTable')],
              ] as [SalaryToHourlyTab, string][]
            ).map(([tabKey, tabLabel]) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => setActiveTab(tabKey)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeTab === tabKey
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {tabLabel}
              </button>
            ))}
          </div>

          {/* TAB 1: Breakdown + SVG #1 Waterfall */}
          {activeTab === 'breakdown' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {t('waterfallTitle')}
                  </h3>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {result.workingDays} {t('workingDaysUnit')} · {result.workingWeeks.toFixed(1)}{' '}
                    {t('workingWeeksUnit')}
                  </span>
                </div>
                <svg
                  viewBox="0 0 620 212"
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('waterfallTitle')}
                >
                  {waterfallBars.map((bar, idx) => {
                    const y = 10 + idx * 33;
                    const maxBarW = 350;
                    const bw = Math.max(4, (bar.value / wfMax) * maxBarW);
                    return (
                      <g key={bar.label}>
                        <text
                          x={168}
                          y={y + 16}
                          textAnchor="end"
                          className="fill-slate-700 dark:fill-slate-300 text-[11px] font-medium"
                        >
                          {bar.label}
                        </text>
                        <rect
                          x={178}
                          y={y + 4}
                          width={maxBarW}
                          height={18}
                          rx={5}
                          className="fill-slate-200 dark:fill-slate-800"
                        />
                        <rect
                          x={178}
                          y={y + 4}
                          width={bw}
                          height={18}
                          rx={5}
                          className={bar.barClass}
                        />
                        <text
                          x={178 + maxBarW + 10}
                          y={y + 17}
                          className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold"
                        >
                          {fmtMoney(bar.value, sym)}
                          {t('perHourUnit')}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Pay Period Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">{t('colPayPeriod')}</th>
                      <th className="px-4 py-2.5 font-semibold text-right">{t('colGrossPay')}</th>
                      <th className="px-4 py-2.5 font-semibold text-right">
                        {t('colEstNetPay')} ({100 - input.effectiveTaxRatePct}%)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                    {result.periodRows.map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-900/60"
                      >
                        <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                          {periodLabels[row.id]}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                          {fmtMoney(row.gross, sym, row.id.startsWith('hourly') ? 2 : 0)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                          {fmtMoney(row.net, sym, row.id.startsWith('hourly') ? 2 : 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: Overtime Erosion Curve (SVG #2) & FLSA Check */}
          {activeTab === 'overtime' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {t('curveTitle')}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                      {t('legendGrossWorked')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                      {t('legendNetWorked')}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${curveW} ${curveH}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('curveTitle')}
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const y = padT + plotH * (1 - frac);
                    const val = curveMaxY * frac;
                    return (
                      <g key={frac}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={curveW - padR}
                          y2={y}
                          className="stroke-slate-200 dark:stroke-slate-800"
                          strokeWidth={1}
                        />
                        <text
                          x={padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                        >
                          {fmtMoney(val, sym, 0)}
                        </text>
                      </g>
                    );
                  })}

                  <line
                    x1={userMarkerX}
                    y1={padT}
                    x2={userMarkerX}
                    y2={padT + plotH}
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    className="stroke-amber-500 dark:stroke-amber-400"
                  />

                  <polyline
                    fill="none"
                    strokeWidth={2.5}
                    points={grossPolyline}
                    className="stroke-indigo-600 dark:stroke-indigo-400"
                  />
                  <polyline
                    fill="none"
                    strokeWidth={2.5}
                    strokeDasharray="5 3"
                    points={netPolyline}
                    className="stroke-emerald-600 dark:stroke-emerald-400"
                  />

                  {result.workweekCurve.map((pt) => {
                    const cx = xForHrs(pt.hoursPerWeek);
                    return (
                      <g key={pt.hoursPerWeek}>
                        <circle
                          cx={cx}
                          cy={yForVal(pt.hourlyWorked)}
                          r={3.5}
                          className="fill-indigo-600 dark:fill-indigo-400"
                        />
                        <circle
                          cx={cx}
                          cy={yForVal(pt.netWorkedHourly)}
                          r={3}
                          className="fill-emerald-600 dark:fill-emerald-400"
                        />
                        <text
                          x={cx}
                          y={curveH - 12}
                          textAnchor="middle"
                          className="fill-slate-600 dark:fill-slate-400 text-[10px] font-medium"
                        >
                          {pt.hoursPerWeek}h
                        </text>
                      </g>
                    );
                  })}

                  <circle
                    cx={userMarkerX}
                    cy={userMarkerY}
                    r={5.5}
                    className="fill-amber-500 dark:fill-amber-400 stroke-white dark:stroke-slate-950"
                    strokeWidth={2}
                  />
                </svg>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
                  <div className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t('otHoursCard')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                    {Math.round(result.unpaidOvertimeAnnualHours)} {t('hrsPerYearUnit')}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    +{result.unpaidOvertimeHoursPerWeek.toFixed(1)}h / wk
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
                  <div className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t('otValue1xCard')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-amber-700 dark:text-amber-400">
                    {fmtMoney(result.unpaidOvertimeValueAt1x, sym, 0)}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    1.5x FLSA: {fmtMoney(result.unpaidOvertimeValueAt15x, sym, 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
                  <div className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t('commuteCostCard')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-rose-700 dark:text-rose-400">
                    {Math.round(result.annualCommuteHours)} {t('hrsPerYearUnit')}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    {result.commuteDilutionPct.toFixed(1)}% {t('rateDilutionLabel')}
                  </div>
                </div>
              </div>

              {/* 2026 Federal FLSA Exempt Salary Floor Card */}
              <div
                className={`rounded-xl border p-4 text-xs ${
                  result.meetsFederalFlsaThreshold
                    ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : 'border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                }`}
              >
                <div className="font-bold mb-1">
                  {result.meetsFederalFlsaThreshold
                    ? t('flsaAboveTitle')
                    : t('flsaBelowTitle')}
                </div>
                <p className="leading-relaxed opacity-90">{t('flsaNoteBody')}</p>
              </div>
            </div>
          )}

          {/* TAB 3: Total Compensation Builder */}
          {activeTab === 'totalcomp' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('labelAnnualBonus')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={input.annualBonus}
                    onChange={(e) => updateField('annualBonus', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('labelEmployerMatch')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    step={0.5}
                    value={input.employerMatchPct}
                    onChange={(e) =>
                      updateField('employerMatchPct', Number(e.target.value) || 0)
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('labelEmployerBenefits')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={250}
                    value={input.employerBenefitsAnnual}
                    onChange={(e) =>
                      updateField('employerBenefitsAnnual', Number(e.target.value) || 0)
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Stacked Composition Bar */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-300">
                    {t('totalPackageHeading')}
                  </span>
                  <span className="text-indigo-700 dark:text-indigo-300">
                    {fmtMoney(result.totalAnnualCompensation, sym, 0)} ({fmtMoney(result.totalCompWorkedHourly, sym)}
                    {t('perHourUnit')})
                  </span>
                </div>
                <div className="h-4 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
                  <div
                    style={{ width: `${baseSharePct}%` }}
                    className="bg-indigo-600 dark:bg-indigo-500"
                  />
                  <div
                    style={{ width: `${bonusSharePct}%` }}
                    className="bg-emerald-500"
                  />
                  <div
                    style={{ width: `${matchSharePct}%` }}
                    className="bg-sky-500"
                  />
                  <div
                    style={{ width: `${benefitsSharePct}%` }}
                    className="bg-amber-500"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t('compBase')}</div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {fmtMoney(result.actualAnnualBasePay, sym, 0)} ({baseSharePct.toFixed(1)}%)
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t('compBonus')}</div>
                    <div className="font-bold text-emerald-700 dark:text-emerald-400">
                      {fmtMoney(input.annualBonus, sym, 0)} ({bonusSharePct.toFixed(1)}%)
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t('compMatch')}</div>
                    <div className="font-bold text-sky-700 dark:text-sky-400">
                      {fmtMoney(result.employerMatchAnnual, sym, 0)} ({matchSharePct.toFixed(1)}%)
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">{t('compBenefits')}</div>
                    <div className="font-bold text-amber-700 dark:text-amber-400">
                      {fmtMoney(input.employerBenefitsAnnual, sym, 0)} ({benefitsSharePct.toFixed(1)}%)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Salary Reference Conversion Table */}
          {activeTab === 'table' && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 uppercase text-[11px]">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">{t('csvColSalary')}</th>
                    <th className="px-3 py-2.5 font-semibold text-right">{t('csvCol40h')}</th>
                    <th className="px-3 py-2.5 font-semibold text-right">{t('csvCol385h')}</th>
                    <th className="px-3 py-2.5 font-semibold text-right">{t('csvCol35h')}</th>
                    <th className="px-3 py-2.5 font-semibold text-right">{t('csvColActual')}</th>
                    <th className="px-3 py-2.5 font-semibold text-right">{t('csvColNet')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                  {result.referenceTable.map((row) => (
                    <tr
                      key={row.annualSalary}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-900/60 ${
                        Math.abs(row.annualSalary - input.annualSalary) < 500
                          ? 'bg-indigo-50/70 dark:bg-indigo-950/30 font-semibold'
                          : ''
                      }`}
                    >
                      <td className="px-3 py-2 font-semibold text-slate-900 dark:text-slate-100">
                        {fmtMoney(row.annualSalary, sym, 0)}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">
                        {fmtMoney(row.hourly40h, sym)}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">
                        {fmtMoney(row.hourly385h, sym)}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">
                        {fmtMoney(row.hourly35h, sym)}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-indigo-700 dark:text-indigo-300">
                        {fmtMoney(row.hourlyAtActualSchedule, sym)}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                        {fmtMoney(row.netNominalHourly, sym)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
