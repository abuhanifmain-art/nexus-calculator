'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  BlendedOvertimeInput,
  DailyJurisdiction,
  DailyShiftInput,
  FilingStatus,
  OVERTIME_CURRENCIES,
  OVERTIME_SCENARIOS,
  OvertimeCurrency,
  OvertimeMode,
  StandardOvertimeInput,
  ToilComparisonInput,
  ToilTaxRegime,
  calculateBlendedOvertime,
  calculateDailyShiftOvertime,
  calculateStandardOvertime,
  calculateToilComparison,
  generateOvertimeCsv,
} from '@/lib/utils/overtimePayEngine';

interface Props {
  calcDef?: CalculatorDef;
}

const DEFAULT_STANDARD: StandardOvertimeInput = {
  hourlyRate: 28,
  regularHours: 40,
  tier1Hours: 8,
  tier1Multiplier: 1.5,
  tier2Hours: 0,
  tier2Multiplier: 2.0,
  nonDiscretionaryBonus: 0,
  weeksPerYear: 52,
  marginalIncomeTaxPct: 22,
  payrollFicaTaxPct: 7.65,
  filingStatus: 'single',
  annualMagi: 85000,
  flsaWeeklyThreshold: 40,
  isUsFlsaEligible: true,
};

const DEFAULT_DAILY: DailyShiftInput = {
  jurisdiction: 'us_ca',
  hourlyRate: 28,
  dailyHours: [8, 10, 14, 8, 8, 6, 0],
  contractualOtMultiplier: 1.5,
  sundayHolidayMultiplier: 2.0,
  marginalTaxPct: 22,
};

const DEFAULT_BLENDED: BlendedOvertimeInput = {
  job1Hours: 30,
  job1Rate: 24,
  job2Hours: 18,
  job2Rate: 30,
  nonDiscretionaryBonus: 96,
  flsaThreshold: 40,
};

const DEFAULT_TOIL: ToilComparisonInput = {
  hourlyRate: 28,
  otHours: 10,
  otMultiplier: 1.5,
  toilFactor: 1.5,
  marginalIncomeTaxPct: 22,
  payrollTaxPct: 7.65,
  taxRegime: 'us_code_tt',
};

function defaultCurrencyForLocale(locale: string): OvertimeCurrency {
  if (locale === 'es' || locale === 'fr' || locale === 'de') return 'EUR';
  return 'USD';
}

function defaultDailyForLocale(locale: string): DailyShiftInput {
  if (locale === 'fr') {
    return {
      jurisdiction: 'fr',
      hourlyRate: 20,
      dailyHours: [9, 9, 10, 9, 9, 0, 0],
      contractualOtMultiplier: 1.25,
      sundayHolidayMultiplier: 1.5,
      marginalTaxPct: 30,
    };
  }
  if (locale === 'de') {
    return {
      jurisdiction: 'de',
      hourlyRate: 26,
      dailyHours: [9, 9, 10, 9, 9, 0, 4],
      contractualOtMultiplier: 1.5,
      sundayHolidayMultiplier: 2.0,
      marginalTaxPct: 32,
    };
  }
  if (locale === 'es') {
    return {
      jurisdiction: 'es',
      hourlyRate: 18,
      dailyHours: [9, 9, 10, 9, 9, 2, 0],
      contractualOtMultiplier: 1.5,
      sundayHolidayMultiplier: 2.0,
      marginalTaxPct: 30,
    };
  }
  return { ...DEFAULT_DAILY };
}

function fmtMoney(val: number, symbol: string, decimals = 2): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  return `${sign}${symbol}${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const OvertimePayCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('OvertimePayCalculator');
  const locale = useLocale();

  const [mode, setMode] = useState<OvertimeMode>('standard');
  const [currency, setCurrency] = useState<OvertimeCurrency>(() =>
    defaultCurrencyForLocale(locale)
  );
  const [std, setStd] = useState<StandardOvertimeInput>(() => ({
    ...DEFAULT_STANDARD,
    isUsFlsaEligible: locale === 'en',
  }));
  const [daily, setDaily] = useState<DailyShiftInput>(() =>
    defaultDailyForLocale(locale)
  );
  const [blended, setBlended] = useState<BlendedOvertimeInput>({
    ...DEFAULT_BLENDED,
  });
  const [toil, setToil] = useState<ToilComparisonInput>(() => ({
    ...DEFAULT_TOIL,
    taxRegime:
      locale === 'fr' ? 'fr_tepa' : locale === 'de' ? 'de_sfn' : locale === 'es' ? 'none' : 'us_code_tt',
  }));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const m = q.get('mode');
    if (m === 'standard' || m === 'daily' || m === 'blended' || m === 'toil') {
      setMode(m);
    }
    const c = q.get('currency');
    if (c === 'USD' || c === 'EUR' || c === 'GBP' || c === 'CAD' || c === 'CHF') {
      setCurrency(c);
    }
    const rate = q.get('hourlyRate');
    const regH = q.get('regularHours');
    const t1H = q.get('otHours');
    const t1M = q.get('otMultiplier');
    const t2H = q.get('doubleTimeHours');
    if (rate || regH || t1H || t1M || t2H) {
      setStd((prev) => ({
        ...prev,
        hourlyRate: rate && Number.isFinite(Number(rate)) ? Number(rate) : prev.hourlyRate,
        regularHours: regH && Number.isFinite(Number(regH)) ? Number(regH) : prev.regularHours,
        tier1Hours: t1H && Number.isFinite(Number(t1H)) ? Number(t1H) : prev.tier1Hours,
        tier1Multiplier: t1M && Number.isFinite(Number(t1M)) ? Number(t1M) : prev.tier1Multiplier,
        tier2Hours: t2H && Number.isFinite(Number(t2H)) ? Number(t2H) : prev.tier2Hours,
      }));
    }
  }, []);

  const sym = OVERTIME_CURRENCIES[currency].symbol;

  const stdRes = useMemo(() => calculateStandardOvertime(std), [std]);
  const dailyRes = useMemo(() => calculateDailyShiftOvertime(daily), [daily]);
  const blendedRes = useMemo(() => calculateBlendedOvertime(blended), [blended]);
  const toilRes = useMemo(() => calculateToilComparison(toil), [toil]);

  const applyPreset = (presetId: string) => {
    const p = OVERTIME_SCENARIOS.find((s) => s.id === presetId);
    if (!p) return;
    setMode(p.mode);
    setCurrency(p.currency);
    if (p.standard) setStd((prev) => ({ ...prev, ...p.standard }));
    if (p.daily) setDaily((prev) => ({ ...prev, ...p.daily }));
    if (p.blended) setBlended((prev) => ({ ...prev, ...p.blended }));
    if (p.toil) setToil((prev) => ({ ...prev, ...p.toil }));
  };

  const handleReset = () => {
    setMode('standard');
    setCurrency(defaultCurrencyForLocale(locale));
    setStd({ ...DEFAULT_STANDARD, isUsFlsaEligible: locale === 'en' });
    setDaily(defaultDailyForLocale(locale));
    setBlended({ ...DEFAULT_BLENDED });
    setToil({
      ...DEFAULT_TOIL,
      taxRegime:
        locale === 'fr' ? 'fr_tepa' : locale === 'de' ? 'de_sfn' : locale === 'es' ? 'none' : 'us_code_tt',
    });
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('mode', mode);
    url.searchParams.set('currency', currency);
    url.searchParams.set('hourlyRate', String(std.hourlyRate));
    url.searchParams.set('regularHours', String(std.regularHours));
    url.searchParams.set('otHours', String(std.tier1Hours));
    url.searchParams.set('otMultiplier', String(std.tier1Multiplier));
    url.searchParams.set('doubleTimeHours', String(std.tier2Hours));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const dayLabels = [
    t('dayMon'),
    t('dayTue'),
    t('dayWed'),
    t('dayThu'),
    t('dayFri'),
    t('daySat'),
    t('daySun'),
  ];

  const handleExportCsv = () => {
    let csv = '';
    if (mode === 'standard') {
      csv = generateOvertimeCsv(
        mode,
        currency,
        ['Component', 'Hours', 'Amount'],
        [
          ['Regular Pay', stdRes.regularHours, stdRes.regularPay],
          ['Tier 1 Overtime', stdRes.tier1Hours, stdRes.tier1Pay],
          ['Tier 2 Double-Time', stdRes.tier2Hours, stdRes.tier2Pay],
          ['Non-Discretionary Bonus', 0, stdRes.bonusPay],
          ['Total Weekly Gross', stdRes.totalHours, stdRes.totalGrossWeekly],
          ['Blended Hourly Rate', 1, stdRes.blendedHourlyRate],
          ['2026 IRS Code TT Weekly Qualified', stdRes.flsaWeeklyOtHours, stdRes.qualifiedWeeklyCodeTT],
          ['2026 IRS Code TT Annual Tax Saved', std.weeksPerYear, stdRes.annualFederalTaxSavedCodeTT],
        ]
      );
    } else if (mode === 'daily') {
      csv = generateOvertimeCsv(
        mode,
        currency,
        ['Day', 'Total Hours', 'Regular', 'Tier 1 OT', 'Tier 2 OT', 'Gross Pay'],
        dailyRes.rows.map((r) => [
          dayLabels[r.dayIndex],
          r.totalHours,
          r.regularHours,
          r.tier1Hours,
          r.tier2Hours,
          r.grossPay,
        ])
      );
    } else if (mode === 'blended') {
      csv = generateOvertimeCsv(
        mode,
        currency,
        ['Metric', 'Value'],
        [
          ['Total Hours', blendedRes.totalHours],
          ['Overtime Hours', blendedRes.otHours],
          ['Total Eligible Comp', blendedRes.totalEligibleComp],
          ['Blended Regular Rate', blendedRes.blendedRegularRate],
          ['FLSA 0.5x OT Premium', blendedRes.flsaOtPremium],
          ['Total Weekly Gross', blendedRes.totalGrossWeekly],
          ['Weekly Underpayment Risk vs Lowest Rate', blendedRes.underpaymentRiskWeekly],
        ]
      );
    } else {
      csv = generateOvertimeCsv(
        mode,
        currency,
        ['Metric', 'Value'],
        [
          ['Gross Overtime Pay', toilRes.grossOtPay],
          ['Tax-Exempt / Deductible Portion', toilRes.taxExemptPortion],
          ['Total Tax Paid', toilRes.totalTaxPaid],
          ['Net Cash Overtime Pay', toilRes.netCashOtPay],
          ['Effective Keep Rate %', toilRes.effectiveKeepRatePct],
          ['TOIL Hours Banked', toilRes.toilHoursBanked],
          ['Cash Foregone Per Free Hour', toilRes.impliedCashForegonePerFreeHour],
        ]
      );
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `overtime-pay-${mode}-2026.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Composition values for Adaptive SVG #1
  const compSegments = useMemo(() => {
    if (mode === 'daily') {
      return [
        { label: t('kpiRegularPay'), value: dailyRes.regularPay, cls: 'fill-indigo-600 dark:fill-indigo-500' },
        { label: t('kpiTier1Pay'), value: dailyRes.tier1Pay, cls: 'fill-emerald-600 dark:fill-emerald-500' },
        { label: t('kpiTier2Pay'), value: dailyRes.tier2Pay, cls: 'fill-amber-500 dark:fill-amber-400' },
      ];
    }
    if (mode === 'blended') {
      return [
        { label: t('kpiRegularPay'), value: blendedRes.totalStraightPay, cls: 'fill-indigo-600 dark:fill-indigo-500' },
        { label: t('kpiBonusPay'), value: blendedRes.nonDiscretionaryBonus, cls: 'fill-sky-500 dark:fill-sky-400' },
        { label: t('kpiOtPremium'), value: blendedRes.flsaOtPremium, cls: 'fill-emerald-600 dark:fill-emerald-500' },
      ];
    }
    if (mode === 'toil') {
      return [
        { label: t('toilCashNet'), value: toilRes.netCashOtPay, cls: 'fill-emerald-600 dark:fill-emerald-500' },
        { label: t('toilTaxPaid'), value: toilRes.totalTaxPaid, cls: 'fill-rose-500 dark:fill-rose-400' },
      ];
    }
    return [
      { label: t('kpiRegularPay'), value: stdRes.regularPay, cls: 'fill-indigo-600 dark:fill-indigo-500' },
      { label: t('kpiTier1Pay'), value: stdRes.tier1Pay, cls: 'fill-emerald-600 dark:fill-emerald-500' },
      { label: t('kpiTier2Pay'), value: stdRes.tier2Pay, cls: 'fill-amber-500 dark:fill-amber-400' },
      { label: t('kpiBonusPay'), value: stdRes.bonusPay, cls: 'fill-sky-500 dark:fill-sky-400' },
    ];
  }, [mode, stdRes, dailyRes, blendedRes, toilRes, t]);

  const compTotal = Math.max(
    1,
    compSegments.reduce((acc, s) => acc + Math.max(0, s.value), 0)
  );

  // Progression SVG #2 geometry
  const prog = stdRes.progression;
  const maxRate = Math.max(
    10,
    ...prog.map((p) => Math.max(p.blendedGrossRate, p.netMarginalOtRate, p.baseRate))
  ) * 1.12;
  const svgW = 540;
  const svgH = 190;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const px = (idx: number) =>
    padL + (idx / Math.max(1, prog.length - 1)) * plotW;
  const py = (val: number) =>
    padT + plotH - (Math.max(0, val) / maxRate) * plotH;

  const pathFor = (getter: (p: (typeof prog)[number]) => number) =>
    prog
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${px(i).toFixed(1)} ${py(getter(pt)).toFixed(1)}`)
      .join(' ');

  const presetLabels: Record<string, string> = {
    us_flsa_48: t('presetUsFlsa'),
    ca_54_double: t('presetCaDouble'),
    flsa_blended_bonus: t('presetFlsaBlended'),
    fr_46_35h: t('presetFr35h'),
    de_50_sfn: t('presetDeSfn'),
    es_48_cap: t('presetEsCap'),
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-indigo-50/70 via-white to-emerald-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60">
              {t('badge')}
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {t('title')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              {t('description')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
              <span className="px-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('currencyLabel')}
              </span>
              {(Object.keys(OVERTIME_CURRENCIES) as OvertimeCurrency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-2 py-1 rounded text-xs font-semibold transition-colors ${
                    currency === c
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleShare}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              {copied ? t('copied') : t('share')}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60"
            >
              {t('exportCsv')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              {t('reset')}
            </button>
          </div>
        </div>

        {/* 1-Click Scenario Presets */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t('presetsLabel')}
          </span>
          {OVERTIME_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => applyPreset(sc.id)}
              className="px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
            >
              {presetLabels[sc.id]}
            </button>
          ))}
        </div>

        {/* 4 Mode Tabs */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              ['standard', t('tabStandard')],
              ['daily', t('tabDaily')],
              ['blended', t('tabBlended')],
              ['toil', t('tabToil')],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all text-center ${
                mode === id
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Body Grid */}
      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs Column */}
        <div className="lg:col-span-5 space-y-4">
          {mode === 'standard' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('hourlyRate')} ({sym})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={std.hourlyRate}
                    onChange={(e) =>
                      setStd({ ...std, hourlyRate: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('regularHours')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    step={0.5}
                    value={std.regularHours}
                    onChange={(e) =>
                      setStd({ ...std, regularHours: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('tier1Hours')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    step={0.5}
                    value={std.tier1Hours}
                    onChange={(e) =>
                      setStd({ ...std, tier1Hours: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('tier1Mult')}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={4}
                    step={0.05}
                    value={std.tier1Multiplier}
                    onChange={(e) =>
                      setStd({
                        ...std,
                        tier1Multiplier: Number(e.target.value) || 1,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('tier2Hours')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={0.5}
                    value={std.tier2Hours}
                    onChange={(e) =>
                      setStd({ ...std, tier2Hours: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('tier2Mult')}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={4}
                    step={0.25}
                    value={std.tier2Multiplier}
                    onChange={(e) =>
                      setStd({
                        ...std,
                        tier2Multiplier: Number(e.target.value) || 2,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('nonDiscBonus')} ({sym})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={10}
                    value={std.nonDiscretionaryBonus}
                    onChange={(e) =>
                      setStd({
                        ...std,
                        nonDiscretionaryBonus: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('weeksPerYear')}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={52}
                    step={1}
                    value={std.weeksPerYear}
                    onChange={(e) =>
                      setStd({ ...std, weeksPerYear: Number(e.target.value) || 1 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('marginalTax')} (%)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={1}
                    value={std.marginalIncomeTaxPct}
                    onChange={(e) =>
                      setStd({
                        ...std,
                        marginalIncomeTaxPct: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('payrollFica')} (%)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={35}
                    step={0.05}
                    value={std.payrollFicaTaxPct}
                    onChange={(e) =>
                      setStd({
                        ...std,
                        payrollFicaTaxPct: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('filingStatus')}
                  </span>
                  <select
                    value={std.filingStatus}
                    onChange={(e) =>
                      setStd({
                        ...std,
                        filingStatus: e.target.value as FilingStatus,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="single">{t('filingSingle')}</option>
                    <option value="married">{t('filingMarried')}</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('annualMagi')} ({sym})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={std.annualMagi}
                    onChange={(e) =>
                      setStd({ ...std, annualMagi: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={std.isUsFlsaEligible}
                  onChange={(e) =>
                    setStd({ ...std, isUsFlsaEligible: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t('usFlsaEligible')}
                </span>
              </label>
            </div>
          )}

          {mode === 'daily' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <label className="block col-span-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('jurisdiction')}
                  </span>
                  <select
                    value={daily.jurisdiction}
                    onChange={(e) =>
                      setDaily({
                        ...daily,
                        jurisdiction: e.target.value as DailyJurisdiction,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="us_flsa">{t('jurUsFlsa')}</option>
                    <option value="us_ca">{t('jurUsCa')}</option>
                    <option value="fr">{t('jurFr')}</option>
                    <option value="de">{t('jurDe')}</option>
                    <option value="es">{t('jurEs')}</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('hourlyRate')} ({sym})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={daily.hourlyRate}
                    onChange={(e) =>
                      setDaily({
                        ...daily,
                        hourlyRate: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('contractualMult')}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={3}
                    step={0.05}
                    value={daily.contractualOtMultiplier}
                    onChange={(e) =>
                      setDaily({
                        ...daily,
                        contractualOtMultiplier: Number(e.target.value) || 1.5,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              {(daily.jurisdiction === 'de' || daily.jurisdiction === 'es') && (
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('sundayMult')}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={3}
                    step={0.25}
                    value={daily.sundayHolidayMultiplier}
                    onChange={(e) =>
                      setDaily({
                        ...daily,
                        sundayHolidayMultiplier: Number(e.target.value) || 2.0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              )}

              <div className="grid grid-cols-7 gap-1.5 pt-2">
                {dayLabels.map((lbl, idx) => (
                  <label key={lbl} className="block text-center">
                    <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      {lbl}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={24}
                      step={0.5}
                      value={daily.dailyHours[idx]}
                      onChange={(e) => {
                        const next = [...daily.dailyHours] as DailyShiftInput['dailyHours'];
                        next[idx] = Number(e.target.value) || 0;
                        setDaily({ ...daily, dailyHours: next });
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1 py-1.5 text-center text-xs font-bold text-slate-900 dark:text-white"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {mode === 'blended' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('job1Hours')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={blended.job1Hours}
                    onChange={(e) =>
                      setBlended({
                        ...blended,
                        job1Hours: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('job1Rate')} ({sym})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={blended.job1Rate}
                    onChange={(e) =>
                      setBlended({
                        ...blended,
                        job1Rate: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('job2Hours')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={blended.job2Hours}
                    onChange={(e) =>
                      setBlended({
                        ...blended,
                        job2Hours: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('job2Rate')} ({sym})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={blended.job2Rate}
                    onChange={(e) =>
                      setBlended({
                        ...blended,
                        job2Rate: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('nonDiscBonus')} ({sym})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={10}
                    value={blended.nonDiscretionaryBonus}
                    onChange={(e) =>
                      setBlended({
                        ...blended,
                        nonDiscretionaryBonus: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('flsaThreshold')}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    step={1}
                    value={blended.flsaThreshold}
                    onChange={(e) =>
                      setBlended({
                        ...blended,
                        flsaThreshold: Number(e.target.value) || 40,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>
            </div>
          )}

          {mode === 'toil' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('hourlyRate')} ({sym})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={toil.hourlyRate}
                    onChange={(e) =>
                      setToil({ ...toil, hourlyRate: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('toilOtHours')}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={0.5}
                    value={toil.otHours}
                    onChange={(e) =>
                      setToil({ ...toil, otHours: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('toilOtMult')}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={3}
                    step={0.25}
                    value={toil.otMultiplier}
                    onChange={(e) =>
                      setToil({ ...toil, otMultiplier: Number(e.target.value) || 1.5 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('toilFactor')}
                  </span>
                  <input
                    type="number"
                    min={0.5}
                    max={3}
                    step={0.25}
                    value={toil.toilFactor}
                    onChange={(e) =>
                      setToil({ ...toil, toilFactor: Number(e.target.value) || 1 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('marginalTax')} (%)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={1}
                    value={toil.marginalIncomeTaxPct}
                    onChange={(e) =>
                      setToil({
                        ...toil,
                        marginalIncomeTaxPct: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('payrollFica')} (%)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={35}
                    step={0.05}
                    value={toil.payrollTaxPct}
                    onChange={(e) =>
                      setToil({ ...toil, payrollTaxPct: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('taxRegime')}
                </span>
                <select
                  value={toil.taxRegime}
                  onChange={(e) =>
                    setToil({ ...toil, taxRegime: e.target.value as ToilTaxRegime })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                >
                  <option value="none">{t('regimeNone')}</option>
                  <option value="us_code_tt">{t('regimeCodeTt')}</option>
                  <option value="fr_tepa">{t('regimeFrTepa')}</option>
                  <option value="de_sfn">{t('regimeDeSfn')}</option>
                </select>
              </label>
            </div>
          )}

          {/* SVG Chart #1: Stacked Weekly Pay Composition */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {t('chart1Title')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('chart1Subtitle')}
            </p>
            <svg
              viewBox="0 0 420 56"
              className="w-full h-14 mt-3"
              role="img"
              aria-label={t('chart1Title')}
            >
              <rect
                x={0}
                y={12}
                width={420}
                height={28}
                rx={8}
                className="fill-slate-100 dark:fill-slate-800"
              />
              {(() => {
                let offset = 0;
                return compSegments.map((seg, i) => {
                  const w = (Math.max(0, seg.value) / compTotal) * 420;
                  const x = offset;
                  offset += w;
                  if (w <= 0.5) return null;
                  return (
                    <rect
                      key={`${seg.label}-${i}`}
                      x={x}
                      y={12}
                      width={w}
                      height={28}
                      rx={i === 0 ? 6 : 0}
                      className={seg.cls}
                    />
                  );
                });
              })()}
            </svg>
            <div className="mt-2 flex flex-wrap gap-3 text-xs">
              {compSegments
                .filter((s) => s.value > 0)
                .map((seg, i) => (
                  <div key={`${seg.label}-leg-${i}`} className="flex items-center gap-1.5">
                    <span
                      className={`inline-block w-2.5 h-2.5 rounded-sm ${
                        i === 0
                          ? 'bg-indigo-600 dark:bg-indigo-500'
                          : i === 1
                          ? 'bg-emerald-600 dark:bg-emerald-500'
                          : i === 2
                          ? 'bg-amber-500 dark:bg-amber-400'
                          : 'bg-sky-500 dark:bg-sky-400'
                      }`}
                    />
                    <span className="text-slate-600 dark:text-slate-300 font-medium">
                      {seg.label}: <strong className="text-slate-900 dark:text-white">{fmtMoney(seg.value, sym)}</strong>
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Right Outputs & Charts Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Mode 1 Outputs */}
          {mode === 'standard' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl p-3.5 bg-indigo-600 text-white shadow-sm">
                  <div className="text-[11px] font-semibold uppercase tracking-wide opacity-90">
                    {t('kpiWeeklyGross')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold">
                    {fmtMoney(stdRes.totalGrossWeekly, sym)}
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-85">
                    {stdRes.totalHours}h
                  </div>
                </div>

                <div className="rounded-xl p-3.5 border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                    {t('kpiBlendedRate')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">
                    {fmtMoney(stdRes.blendedHourlyRate, sym)}/h
                  </div>
                  <div className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                    +{stdRes.effectiveUpliftPct.toFixed(1)}%
                  </div>
                </div>

                <div className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                    {t('kpiWeeklyNet')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                    {fmtMoney(stdRes.weeklyTotalNetTakeHome, sym)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    OT: {fmtMoney(stdRes.netMarginalOtHourRate, sym)}/h
                  </div>
                </div>

                <div className="rounded-xl p-3.5 border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                    {t('kpiCodeTtSaved')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-amber-900 dark:text-amber-200">
                    {fmtMoney(stdRes.annualFederalTaxSavedCodeTT, sym, 0)}/yr
                  </div>
                  <div className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-400">
                    {fmtMoney(stdRes.qualifiedWeeklyCodeTT, sym)}/wk
                  </div>
                </div>
              </div>

              {/* Pay Frequency & 2026 IRS Code TT Isolation Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('kpiRegularPay')}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{fmtMoney(stdRes.regularPay, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('kpiTier1Pay')} ({std.tier1Multiplier}x)</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">{fmtMoney(stdRes.tier1Pay, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('kpiTier2Pay')} ({std.tier2Multiplier}x)</span>
                    <span className="font-bold text-amber-700 dark:text-amber-400">{fmtMoney(stdRes.tier2Pay, sym)}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('kpiBiweeklyGross')}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{fmtMoney(stdRes.totalGrossBiweekly, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('kpiMonthlyGross')}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{fmtMoney(stdRes.totalGrossMonthly, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('kpiAnnualGross')}</span>
                    <span className="font-bold text-indigo-700 dark:text-indigo-400">{fmtMoney(stdRes.totalGrossAnnual, sym, 0)}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/50 dark:bg-indigo-950/20 p-4 space-y-2 text-xs">
                  <div className="font-bold text-indigo-900 dark:text-indigo-200">
                    {t('codeTtBoxTitle')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('codeTtQualified')}</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">{fmtMoney(stdRes.qualifiedWeeklyCodeTT, sym)}/wk</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('codeTtExcluded')}</span>
                    <span className="font-bold text-rose-700 dark:text-rose-400">{fmtMoney(stdRes.excludedWeeklyPremium, sym)}/wk</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('codeTtAnnualCap')}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{fmtMoney(stdRes.deductibleAnnualCodeTT, sym, 0)} / {fmtMoney(stdRes.effectiveAnnualCapCodeTT, sym, 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('codeTtTaxSaved')}</span>
                    <span className="font-bold text-indigo-700 dark:text-indigo-300">{fmtMoney(stdRes.annualFederalTaxSavedCodeTT, sym)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('codeTtKeepRate')}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{stdRes.otEffectiveKeepRatePct.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Mode 2 Outputs (7-Day Daily Shift & Statutory Rulebook) */}
          {mode === 'daily' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl p-3.5 bg-indigo-600 text-white shadow-sm">
                  <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiWeeklyGross')}</div>
                  <div className="mt-1 text-xl font-extrabold">{fmtMoney(dailyRes.totalGrossWeekly, sym)}</div>
                  <div className="mt-0.5 text-[11px] opacity-85">{dailyRes.totalHours}h</div>
                </div>
                <div className="rounded-xl p-3.5 border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30">
                  <div className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">{t('kpiBlendedRate')}</div>
                  <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">{fmtMoney(dailyRes.blendedHourlyRate, sym)}/h</div>
                </div>
                <div className="rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
                  <div className="text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">{t('kpiTier1Pay')}</div>
                  <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{fmtMoney(dailyRes.tier1Pay, sym)}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{dailyRes.tier1Hours}h</div>
                </div>
                <div className="rounded-xl p-3.5 border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30">
                  <div className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">{t('kpiTier2Pay')}</div>
                  <div className="mt-1 text-xl font-extrabold text-amber-900 dark:text-amber-200">{fmtMoney(dailyRes.tier2Pay, sym)}</div>
                  <div className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-400">{dailyRes.tier2Hours}h</div>
                </div>
              </div>

              {/* Statutory Alerts & Jurisdiction Insights */}
              <div className="flex flex-wrap gap-2 text-xs">
                {dailyRes.exceedsEu48hCap && (daily.jurisdiction === 'fr' || daily.jurisdiction === 'de' || daily.jurisdiction === 'es') && (
                  <span className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 font-semibold">
                    {t('warnEu48h')}
                  </span>
                )}
                {dailyRes.isSevenConsecutiveDays && daily.jurisdiction === 'us_ca' && (
                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-semibold">
                    {t('warnCa7th')}
                  </span>
                )}
                {dailyRes.exceedsDailyLimitCount > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 font-semibold">
                    {t('warnDailyCap')} ({dailyRes.exceedsDailyLimitCount})
                  </span>
                )}
                {daily.jurisdiction === 'es' && dailyRes.spainWeeksTo80hCap !== null && (
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300 font-semibold">
                    {t('insightSpainCap')}: {dailyRes.spainWeeksTo80hCap} wks
                  </span>
                )}
                {daily.jurisdiction === 'fr' && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-semibold">
                    {t('insightFrTepa')}: {fmtMoney(dailyRes.franceAnnualTepaProjection, sym, 0)}/yr
                  </span>
                )}
                {daily.jurisdiction === 'de' && (
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-semibold">
                    {t('insightDeSfn')}: {fmtMoney(dailyRes.taxAdvantagedWeeklyAmount, sym)}/wk
                  </span>
                )}
              </div>

              {/* 7-Day Shift Breakdown Table */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200">
                  {t('dailyTableTitle')}
                </div>
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50/60 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-3 py-2 font-semibold">{t('colDay')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colTotalHrs')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colRegHrs')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colTier1Hrs')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colTier2Hrs')}</th>
                      <th className="px-3 py-2 font-semibold text-right">{t('colDayPay')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {dailyRes.rows.map((r) => (
                      <tr key={r.dayIndex} className="bg-white dark:bg-slate-900">
                        <td className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-200">
                          {dayLabels[r.dayIndex]}
                        </td>
                        <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">{r.totalHours}h</td>
                        <td className="px-3 py-2 text-right text-slate-700 dark:text-slate-300">{r.regularHours}h</td>
                        <td className="px-3 py-2 text-right text-emerald-700 dark:text-emerald-400 font-medium">
                          {r.tier1Hours}h ({r.tier1Multiplier}x)
                        </td>
                        <td className="px-3 py-2 text-right text-amber-700 dark:text-amber-400 font-medium">
                          {r.tier2Hours}h ({r.tier2Multiplier}x)
                        </td>
                        <td className="px-3 py-2 text-right font-bold text-slate-900 dark:text-white">
                          {fmtMoney(r.grossPay, sym)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Mode 3 Outputs (FLSA Blended Multi-Rate & Bonus) */}
          {mode === 'blended' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-xl p-3.5 bg-indigo-600 text-white shadow-sm">
                  <div className="text-[11px] font-semibold uppercase opacity-90">{t('kpiWeeklyGross')}</div>
                  <div className="mt-1 text-xl font-extrabold">{fmtMoney(blendedRes.totalGrossWeekly, sym)}</div>
                  <div className="mt-0.5 text-[11px] opacity-85">{blendedRes.totalHours}h ({blendedRes.otHours}h OT)</div>
                </div>
                <div className="rounded-xl p-3.5 border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30">
                  <div className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">{t('blendedRegRate')}</div>
                  <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">{fmtMoney(blendedRes.blendedRegularRate, sym)}/h</div>
                  <div className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                    {t('blendedHalfRate')}: {fmtMoney(blendedRes.halfTimePremiumRate, sym)}/h
                  </div>
                </div>
                <div className="rounded-xl p-3.5 border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 col-span-2 sm:col-span-1">
                  <div className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">{t('kpiOtPremium')}</div>
                  <div className="mt-1 text-xl font-extrabold text-amber-900 dark:text-amber-200">{fmtMoney(blendedRes.flsaOtPremium, sym)}</div>
                </div>
              </div>

              <div className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/60 dark:bg-rose-950/20 p-4 space-y-2 text-xs">
                <div className="font-bold text-rose-900 dark:text-rose-200">
                  {t('blendedAuditTitle')}
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-700 dark:text-slate-300">{t('blendedUnderpayRisk')}</span>
                  <span className="font-extrabold text-rose-700 dark:text-rose-300">
                    {fmtMoney(blendedRes.underpaymentRiskWeekly, sym)}/wk ({fmtMoney(blendedRes.underpaymentRiskAnnual, sym, 0)}/yr)
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t('blendedCompliantNote')}
                </p>
              </div>
            </>
          )}

          {/* Mode 4 Outputs (Cash OT vs TOIL) */}
          {mode === 'toil' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-xl p-3.5 bg-emerald-600 text-white shadow-sm">
                  <div className="text-[11px] font-semibold uppercase opacity-90">{t('toilCashNet')}</div>
                  <div className="mt-1 text-xl font-extrabold">{fmtMoney(toilRes.netCashOtPay, sym)}</div>
                  <div className="mt-0.5 text-[11px] opacity-90">
                    {toilRes.effectiveKeepRatePct.toFixed(1)}% · {fmtMoney(toilRes.netCashPerOtHour, sym)}/h
                  </div>
                </div>
                <div className="rounded-xl p-3.5 border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/30">
                  <div className="text-[11px] font-semibold uppercase text-indigo-700 dark:text-indigo-300">{t('toilHoursBanked')}</div>
                  <div className="mt-1 text-xl font-extrabold text-indigo-900 dark:text-indigo-200">{toilRes.toilHoursBanked}h</div>
                  <div className="mt-0.5 text-[11px] text-indigo-700 dark:text-indigo-400">
                    {toilRes.toilDaysBanked.toFixed(2)} d
                  </div>
                </div>
                <div className="rounded-xl p-3.5 border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 col-span-2 sm:col-span-1">
                  <div className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">{t('toilForegonePerHr')}</div>
                  <div className="mt-1 text-xl font-extrabold text-amber-900 dark:text-amber-200">
                    {fmtMoney(toilRes.impliedCashForegonePerFreeHour, sym)}/h
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-4 space-y-2 text-xs">
                <div className="font-bold text-slate-900 dark:text-white">{t('toilSummaryTitle')}</div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">{t('toilTaxExempt')}</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">{fmtMoney(toilRes.taxExemptPortion, sym)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">{t('toilTaxPaid')}</span>
                  <span className="font-bold text-rose-700 dark:text-rose-400">
                    {fmtMoney(toilRes.totalTaxPaid, sym)} ({toilRes.effectiveTaxPctOnOt.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </>
          )}

          {/* SVG Chart #2: Weekly Hours vs Blended Gross & Net Marginal OT Rate Curve */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {t('chart2Title')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('chart2Subtitle')}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
                <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <span className="inline-block w-3 h-0.5 bg-slate-400 dark:bg-slate-500" />
                  {t('legendBase')}
                </span>
                <span className="flex items-center gap-1 text-indigo-700 dark:text-indigo-400">
                  <span className="inline-block w-3 h-0.5 bg-indigo-600 dark:bg-indigo-400" />
                  {t('legendBlended')}
                </span>
                <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                  <span className="inline-block w-3 h-0.5 bg-emerald-600 dark:bg-emerald-400" />
                  {t('legendNetOt')}
                </span>
              </div>
            </div>

            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-48 mt-2"
              role="img"
              aria-label={t('chart2Title')}
            >
              {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                const y = padT + plotH * (1 - f);
                const val = maxRate * f;
                return (
                  <g key={f}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeWidth={1}
                    />
                    <text
                      x={padL - 6}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {sym}
                      {Math.round(val)}
                    </text>
                  </g>
                );
              })}

              {/* Base Rate Line */}
              <path
                d={pathFor((p) => p.baseRate)}
                fill="none"
                strokeWidth={1.75}
                strokeDasharray="4 4"
                className="stroke-slate-400 dark:stroke-slate-500"
              />
              {/* Blended Gross Hourly Rate */}
              <path
                d={pathFor((p) => p.blendedGrossRate)}
                fill="none"
                strokeWidth={2.5}
                className="stroke-indigo-600 dark:stroke-indigo-400"
              />
              {/* Net Marginal OT Rate */}
              <path
                d={pathFor((p) => p.netMarginalOtRate)}
                fill="none"
                strokeWidth={2.5}
                className="stroke-emerald-600 dark:stroke-emerald-400"
              />

              {/* X-axis labels & data points */}
              {prog.map((pt, i) => (
                <g key={pt.totalHours}>
                  <circle
                    cx={px(i)}
                    cy={py(pt.blendedGrossRate)}
                    r={3}
                    className="fill-indigo-600 dark:fill-indigo-400"
                  />
                  <circle
                    cx={px(i)}
                    cy={py(pt.netMarginalOtRate)}
                    r={3}
                    className="fill-emerald-600 dark:fill-emerald-400"
                  />
                  {i % 2 === 0 && (
                    <text
                      x={px(i)}
                      y={svgH - 8}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {pt.totalHours}h
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
