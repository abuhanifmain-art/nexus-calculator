'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_PRESETS,
  calculateMortgagePayoff,
  exportPayoffScheduleCsv,
  localeToRegion,
  type MortgagePayoffInput,
  type PayoffMode,
  type PrepaymentRule,
  type RegionCode,
  type ScheduleMode,
} from '@/lib/utils/mortgagePayoffEngine';
import {
  Home,
  TrendingDown,
  Scale,
  BarChart3,
  RefreshCw,
  Download,
  Share2,
  Check,
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const INTL_LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
};

function parsePositive(raw: string, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function MortgagePayoffCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('MortgagePayoffCalculator');
  const defaultRegion = localeToRegion(locale);

  const [input, setInput] = useState<MortgagePayoffInput>(
    () => ({ ...REGIONAL_PRESETS[defaultRegion].input })
  );
  const [mode, setMode] = useState<PayoffMode>('accelerate');
  const [tableView, setTableView] = useState<'annual' | 'monthly'>('annual');
  const [showAllRows, setShowAllRows] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query params cleanly on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('bal') && !params.has('r') && !params.has('reg')) return;
    const regParam = params.get('reg') as RegionCode | null;
    const base =
      regParam && regParam in REGIONAL_PRESETS
        ? { ...REGIONAL_PRESETS[regParam].input }
        : { ...REGIONAL_PRESETS[defaultRegion].input };

    const next: MortgagePayoffInput = {
      ...base,
      remainingBalance: params.has('bal')
        ? parsePositive(params.get('bal')!, base.remainingBalance)
        : base.remainingBalance,
      originalLoanAmount: params.has('orig')
        ? parsePositive(params.get('orig')!, base.originalLoanAmount)
        : base.originalLoanAmount,
      interestRate: params.has('r')
        ? parsePositive(params.get('r')!, base.interestRate)
        : base.interestRate,
      remainingYears: params.has('yrs')
        ? parsePositive(params.get('yrs')!, base.remainingYears)
        : base.remainingYears,
      extraMonthly: params.has('em')
        ? parsePositive(params.get('em')!, base.extraMonthly)
        : base.extraMonthly,
      extraAnnual: params.has('ea')
        ? parsePositive(params.get('ea')!, base.extraAnnual)
        : base.extraAnnual,
      lumpSum: params.has('ls')
        ? parsePositive(params.get('ls')!, base.lumpSum)
        : base.lumpSum,
      lumpSumMonth: params.has('lsm')
        ? Math.max(1, parsePositive(params.get('lsm')!, base.lumpSumMonth))
        : base.lumpSumMonth,
    };
    const sched = params.get('sm') as ScheduleMode | null;
    if (sched === 'monthly' || sched === 'biweekly_true' || sched === 'biweekly_equiv') {
      next.scheduleMode = sched;
    }
    const tab = params.get('m') as PayoffMode | null;
    if (tab === 'accelerate' || tab === 'recast' || tab === 'invest' || tab === 'refinance') {
      setMode(tab);
    }
    setInput(next);
  }, [defaultRegion]);

  const intlLocale = INTL_LOCALE_MAP[locale] || 'en-US';
  const currencySymbol = input.currency === 'EUR' ? '€' : '$';

  const fmtMoney = useCallback(
    (val: number, decimals = 0) =>
      new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: input.currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale, input.currency]
  );

  const fmtCompact = useCallback(
    (val: number) =>
      new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: input.currency,
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale, input.currency]
  );

  const fmtDuration = useCallback(
    (totalMonths: number) => {
      const m = Math.max(0, Math.round(totalMonths));
      const yrs = Math.floor(m / 12);
      const rem = m % 12;
      if (yrs === 0) return `${rem}${t('monthsShort')}`;
      if (rem === 0) return `${yrs}${t('yearsShort')}`;
      return `${yrs}${t('yearsShort')} ${rem}${t('monthsShort')}`;
    },
    [t]
  );

  const result = useMemo(() => calculateMortgagePayoff(input), [input]);

  const applyPreset = (region: RegionCode) => {
    setInput({ ...REGIONAL_PRESETS[region].input });
  };

  const updateField = <K extends keyof MortgagePayoffInput>(
    key: K,
    val: MortgagePayoffInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      orig: String(input.originalLoanAmount),
      bal: String(input.remainingBalance),
      r: String(input.interestRate),
      yrs: String(input.remainingYears),
      sm: input.scheduleMode,
      em: String(input.extraMonthly),
      ea: String(input.extraAnnual),
      ls: String(input.lumpSum),
      lsm: String(input.lumpSumMonth),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCsvExport = () => {
    const csv = exportPayoffScheduleCsv(result.accelerated.rows, {
      month: t('colMonth'),
      year: t('colYear'),
      scheduledPayment: t('colScheduled'),
      principal: t('colPrincipal'),
      interest: t('colInterest'),
      extra: t('colExtra'),
      insurance: t('monthlyInsuranceOrPmi'),
      penalty: t('colPenalty'),
      totalOutflow: t('colScheduled'),
      endingBalance: t('colEndingBalance'),
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mortgage-payoff-${input.region.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure SVG geometry: Remaining Balance Trajectory (Baseline vs Accelerated)
  const balanceSvg = useMemo(() => {
    const pts = result.chartPoints;
    const W = 620;
    const H = 220;
    const padL = 62;
    const padR = 16;
    const padT = 16;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxY = Math.max(input.remainingBalance, 1);
    const maxX = Math.max(pts[pts.length - 1]?.year || 1, 1);

    const xOf = (yr: number) => padL + (yr / maxX) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

    const baseLine = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.year).toFixed(1)},${yOf(p.baselineBalance).toFixed(1)}`)
      .join(' ');
    const accelLine = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.year).toFixed(1)},${yOf(p.acceleratedBalance).toFixed(1)}`)
      .join(' ');
    const accelArea = `${accelLine} L${xOf(pts[pts.length - 1]?.year || 0).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
      y: yOf(maxY * frac),
      label: fmtCompact(maxY * frac),
    }));
    const xStep = maxX <= 10 ? 2 : maxX <= 20 ? 5 : 5;
    const xTicks: { x: number; label: string }[] = [];
    for (let yr = 0; yr <= maxX; yr += xStep) {
      xTicks.push({ x: xOf(yr), label: `${yr}${t('yearsShort')}` });
    }
    if (xTicks[xTicks.length - 1]?.label !== `${maxX}${t('yearsShort')}`) {
      xTicks.push({ x: xOf(maxX), label: `${maxX}${t('yearsShort')}` });
    }

    const accelZeroYr = Math.min(maxX, result.accelerated.totalMonths / 12);
    return {
      W,
      H,
      padL,
      padT,
      plotW,
      plotH,
      baseLine,
      accelLine,
      accelArea,
      yTicks,
      xTicks,
      accelEndX: xOf(accelZeroYr),
      accelEndY: yOf(0),
    };
  }, [result.chartPoints, result.accelerated.totalMonths, input.remainingBalance, fmtCompact, t]);

  // Pure SVG geometry: Invest vs Payoff Net Wealth Crossover
  const investSvg = useMemo(() => {
    const pts = result.investVsPayoff.crossoverPoints;
    const W = 620;
    const H = 210;
    const padL = 64;
    const padR = 16;
    const padT = 16;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const allVals = pts.flatMap((p) => [p.payoffPathWealth, p.investPathWealth]);
    const minY = Math.min(...allVals, 0);
    const maxY = Math.max(...allVals, 1000);
    const spanY = Math.max(maxY - minY, 1);
    const maxX = Math.max(pts[pts.length - 1]?.year || 1, 1);

    const xOf = (yr: number) => padL + (yr / maxX) * plotW;
    const yOf = (val: number) => padT + plotH - ((val - minY) / spanY) * plotH;

    const payoffLine = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.year).toFixed(1)},${yOf(p.payoffPathWealth).toFixed(1)}`)
      .join(' ');
    const investLine = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.year).toFixed(1)},${yOf(p.investPathWealth).toFixed(1)}`)
      .join(' ');
    const zeroY = yOf(0);
    const yTicks = [0, 0.5, 1].map((frac) => {
      const v = minY + spanY * frac;
      return { y: yOf(v), label: fmtCompact(v) };
    });

    return { W, H, padL, padT, plotW, plotH, payoffLine, investLine, zeroY, yTicks, maxX };
  }, [result.investVsPayoff.crossoverPoints, fmtCompact]);

  // Cash outflow stacked bar proportions (strictly actual cash outflows — zero double counting!)
  const totalActualOutflow =
    input.remainingBalance + result.accelerated.totalInterest + result.accelerated.totalPenalty;
  const principalPct =
    totalActualOutflow > 0 ? (input.remainingBalance / totalActualOutflow) * 100 : 100;
  const interestPct =
    totalActualOutflow > 0 ? (result.accelerated.totalInterest / totalActualOutflow) * 100 : 0;
  const penaltyPct =
    totalActualOutflow > 0 ? (result.accelerated.totalPenalty / totalActualOutflow) * 100 : 0;

  const displayedAnnualRows = showAllRows
    ? result.accelerated.annualRows
    : result.accelerated.annualRows.slice(0, 10);
  const displayedMonthlyRows = showAllRows
    ? result.accelerated.rows
    : result.accelerated.rows.slice(0, 24);

  const tabs: { id: PayoffMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'accelerate', label: t('modeAccelerate'), icon: TrendingDown },
    { id: 'recast', label: t('modeRecast'), icon: Scale },
    { id: 'invest', label: t('modeInvest'), icon: BarChart3 },
    { id: 'refinance', label: t('modeRefinance'), icon: RefreshCw },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="p-5 md:p-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
            <Home className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">
                {t('title') || calcDef?.title}
              </h2>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                {t('badge2026')}
              </span>
            </div>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {t('description')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            {copiedLink ? t('copiedLink') : t('shareLink')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(input.region)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-slate-400 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('resetBtn')}
          </button>
          <button
            type="button"
            onClick={handleCsvExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {t('exportCsv')}
          </button>
        </div>
      </div>

      {/* Regional Presets Bar */}
      <div className="px-5 md:px-7 py-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
          {t('presetLabel')}:
        </span>
        {(['US', 'DE', 'FR', 'ES'] as RegionCode[]).map((reg) => {
          const active = input.region === reg;
          const labelKey =
            reg === 'US'
              ? 'presetUS'
              : reg === 'DE'
              ? 'presetDE'
              : reg === 'FR'
              ? 'presetFR'
              : 'presetES';
          return (
            <button
              key={reg}
              type="button"
              onClick={() => applyPreset(reg)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {t(labelKey)}
            </button>
          );
        })}
      </div>

      {/* Mode Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex overflow-x-auto px-5 md:px-7 gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs md:text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 dark:border-emerald-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid */}
      <div className="p-5 md:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT: Inputs */}
        <div className="lg:col-span-5 space-y-5">
          {/* Loan Core Card */}
          <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Home className="w-4 h-4 text-emerald-600" />
              {t('sectionLoan')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('remainingBalance')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={input.remainingBalance}
                    onChange={(e) =>
                      updateField('remainingBalance', parsePositive(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('originalLoanAmount')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={input.originalLoanAmount}
                    onChange={(e) =>
                      updateField('originalLoanAmount', parsePositive(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('interestRate')}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step={0.05}
                    value={input.interestRate}
                    onChange={(e) =>
                      updateField('interestRate', parsePositive(e.target.value, 0))
                    }
                    className="w-full pl-2.5 pr-6 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    %
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('remainingYears')}
                </label>
                <input
                  type="number"
                  min={1}
                  max={45}
                  value={input.remainingYears}
                  onChange={(e) =>
                    updateField('remainingYears', parsePositive(e.target.value, 1))
                  }
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('loanAgeYears')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={input.loanAgeYears}
                  onChange={(e) =>
                    updateField('loanAgeYears', parsePositive(e.target.value, 0))
                  }
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('customMonthlyPayment')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={10}
                    placeholder={`${t('autoPlaceholder')}: ${result.baseMonthlyPI.toFixed(0)}`}
                    value={input.customMonthlyPayment || ''}
                    onChange={(e) =>
                      updateField('customMonthlyPayment', parsePositive(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none placeholder:font-normal placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('monthlyInsuranceOrPmi')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    value={input.monthlyInsuranceOrPmi}
                    onChange={(e) =>
                      updateField('monthlyInsuranceOrPmi', parsePositive(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {result.negativeAmortizationWarning && (
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{t('negAmortWarning')}</span>
              </div>
            )}
          </div>

          {/* Extra Payoff & Schedule Strategy */}
          <div className="bg-emerald-50/70 dark:bg-emerald-900/15 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/50 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              {t('sectionStrategy')}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('scheduleModeLabel')}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['monthly', 'scheduleMonthly'],
                    ['biweekly_true', 'scheduleBiweeklyTrue'],
                    ['biweekly_equiv', 'scheduleBiweeklyEquiv'],
                  ] as [ScheduleMode, string][]
                ).map(([sMode, lKey]) => (
                  <button
                    key={sMode}
                    type="button"
                    onClick={() => updateField('scheduleMode', sMode)}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition-colors ${
                      input.scheduleMode === sMode
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {t(lKey)}
                  </button>
                ))}
              </div>
              {input.scheduleMode !== 'monthly' && (
                <p className="text-[11px] text-emerald-800 dark:text-emerald-300 mt-1.5">
                  {t('biweeklyHalfNote')}: <strong>{fmtMoney(result.biweeklyPayment, 2)}</strong>
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('extraMonthly')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={25}
                    value={input.extraMonthly}
                    onChange={(e) =>
                      updateField('extraMonthly', parsePositive(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('extraAnnual')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={250}
                    value={input.extraAnnual}
                    onChange={(e) =>
                      updateField('extraAnnual', parsePositive(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('lumpSum')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={input.lumpSum}
                    onChange={(e) =>
                      updateField('lumpSum', parsePositive(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('lumpSumMonth')}
                </label>
                <input
                  type="number"
                  min={1}
                  max={result.remainingTotalMonths}
                  value={input.lumpSumMonth}
                  onChange={(e) =>
                    updateField('lumpSumMonth', Math.max(1, parsePositive(e.target.value, 1)))
                  }
                  className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Regional Prepayment Law Card */}
          <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              {t('sectionRegionalRules')}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {t('prepaymentRuleLabel')}
              </label>
              <select
                value={input.prepaymentRule}
                onChange={(e) =>
                  updateField('prepaymentRule', e.target.value as PrepaymentRule)
                }
                className="w-full px-3 py-2 text-xs md:text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="none">{t('ruleNone')}</option>
                <option value="de_sondertilgung">{t('ruleDeSondertilgung')}</option>
                <option value="fr_ira">{t('ruleFrIra')}</option>
                <option value="es_lcci_fixed">{t('ruleEsLcciFixed')}</option>
                <option value="es_lcci_variable">{t('ruleEsLcciVariable')}</option>
                <option value="custom_pct">{t('ruleCustomPct')}</option>
              </select>
            </div>

            {input.prepaymentRule === 'custom_pct' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('customPenaltyPct')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={0.1}
                  value={input.customPenaltyPct}
                  onChange={(e) =>
                    updateField('customPenaltyPct', parsePositive(e.target.value, 0))
                  }
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                />
              </div>
            )}

            {input.prepaymentRule === 'de_sondertilgung' && (
              <div className="space-y-1.5 text-xs">
                <p className="text-slate-600 dark:text-slate-300">
                  {result.regionalStatus.monthsUntilBgb489Free === 0
                    ? t('deBgb489Eligible')
                    : `${t('deBgb489Countdown')}: ${fmtDuration(result.regionalStatus.monthsUntilBgb489Free)}`}
                </p>
                {result.regionalStatus.exceedsDeAnnualCap && (
                  <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      {t('deCapWarning')} ({fmtMoney(result.regionalStatus.annualFreeAllowance)}/yr)
                    </span>
                  </div>
                )}
              </div>
            )}

            {result.regionalStatus.belowFrMinThreshold && (
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  {t('frMinThresholdWarning')} ({fmtMoney(result.regionalStatus.frMinPartialThreshold)})
                </span>
              </div>
            )}

            {(input.prepaymentRule === 'es_lcci_fixed' ||
              input.prepaymentRule === 'es_lcci_variable') && (
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {t('esLcciCapNote')}: <strong>{result.regionalStatus.esLcciEffectiveCapPct.toFixed(2)}%</strong>
              </p>
            )}
          </div>

          {/* Mode-Specific Secondary Inputs */}
          {mode === 'recast' && (
            <div className="bg-indigo-50/70 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-200 dark:border-indigo-800/50 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
                {t('sectionRecastInputs')}
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('recastFee')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={input.recastFee}
                    onChange={(e) =>
                      updateField('recastFee', parsePositive(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {mode === 'invest' && (
            <div className="bg-blue-50/70 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-200 dark:border-blue-800/50 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                {t('sectionInvestInputs')}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('expectedInvestReturn')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    step={0.25}
                    value={input.expectedInvestReturn}
                    onChange={(e) =>
                      updateField('expectedInvestReturn', parsePositive(e.target.value, 0))
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('investmentTaxRate')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={55}
                    step={0.125}
                    value={input.investmentTaxRate}
                    onChange={(e) =>
                      updateField('investmentTaxRate', parsePositive(e.target.value, 0))
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.mortgageInterestDeductible}
                  onChange={(e) =>
                    updateField('mortgageInterestDeductible', e.target.checked)
                  }
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                {t('mortgageInterestDeductible')}
              </label>
              {input.mortgageInterestDeductible && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('marginalTaxRate')} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={55}
                    step={1}
                    value={input.marginalTaxRate}
                    onChange={(e) =>
                      updateField('marginalTaxRate', parsePositive(e.target.value, 0))
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              )}
            </div>
          )}

          {mode === 'refinance' && (
            <div className="bg-blue-50/70 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-200 dark:border-blue-800/50 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                {t('sectionRefinanceInputs')}
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('refiRate')} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step={0.05}
                    value={input.refiRate}
                    onChange={(e) =>
                      updateField('refiRate', parsePositive(e.target.value, 0))
                    }
                    className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('refiTermYears')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={input.refiTermYears}
                    onChange={(e) =>
                      updateField('refiTermYears', parsePositive(e.target.value, 15))
                    }
                    className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('refiClosingCosts')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={250}
                    value={input.refiClosingCosts}
                    onChange={(e) =>
                      updateField('refiClosingCosts', parsePositive(e.target.value, 0))
                    }
                    className="w-full px-2.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.rollClosingCostsIntoLoan}
                  onChange={(e) =>
                    updateField('rollClosingCostsIntoLoan', e.target.checked)
                  }
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                {t('rollClosingCostsIntoLoan')}
              </label>
            </div>
          )}
        </div>

        {/* RIGHT: Interactive Results & Pure SVG Visuals */}
        <div className="lg:col-span-7 space-y-5">
          {/* Core KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-emerald-50 dark:bg-emerald-900/25 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/50">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {t('kpiNetSavings')}
              </div>
              <div className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-1">
                {fmtMoney(result.netTotalSavings)}
              </div>
              <div className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 mt-0.5">
                {t('kpiInterestSaved')}: {fmtMoney(result.interestSaved)}
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/25 p-4 rounded-2xl border border-blue-200 dark:border-blue-800/50">
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                {t('kpiTimeSaved')}
              </div>
              <div className="text-xl font-extrabold text-blue-900 dark:text-blue-200 mt-1">
                {fmtDuration(result.monthsSaved)}
              </div>
              <div className="text-[11px] text-blue-700/80 dark:text-blue-400/80 mt-0.5">
                {t('kpiNewPayoff')}: {fmtDuration(result.accelerated.totalMonths)}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 col-span-2 sm:col-span-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiBaselinePI')}
              </div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtMoney(result.effectiveMonthlyPI, 2)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t('kpiBaselinePayoff')}: {fmtDuration(result.baseline.totalMonths)}
              </div>
            </div>
          </div>

          {/* Secondary Telemetry Bar (Real Paydown Progress + Penalty + Insurance Saved) */}
          <div className="bg-white dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {t('kpiEquityProgress')}:{' '}
                <span className="text-emerald-600 dark:text-emerald-400">
                  {result.paidSoFarPercent.toFixed(1)}%
                </span>
              </span>
              <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400">
                {result.accelerated.biweeklyPeriods > 0 && (
                  <span>
                    {result.accelerated.biweeklyPeriods} {t('periodsSuffix')}
                  </span>
                )}
                {result.insuranceSaved > 0 && (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    {t('kpiInsuranceSaved')}: {fmtMoney(result.insuranceSaved)}
                  </span>
                )}
                {result.accelerated.totalPenalty > 0 && (
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">
                    {t('kpiTotalPenalty')}: {fmtMoney(result.accelerated.totalPenalty)}
                  </span>
                )}
              </div>
            </div>
            <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, result.paidSoFarPercent))}%` }}
              />
            </div>
          </div>

          {/* MODE 1: ACCELERATE CHARTS (Pure Inline SVGs — Zero Recharts!) */}
          {mode === 'accelerate' && (
            <>
              {/* Remaining Balance Trajectory SVG */}
              <div className="bg-white dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {t('chartBalanceTitle')}
                  </h3>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-3 h-0.5 bg-rose-500 inline-block" />
                      {t('chartBaseline')}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-3 h-0.5 bg-emerald-500 inline-block" />
                      {t('chartAccelerated')}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${balanceSvg.W} ${balanceSvg.H}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('chartBalanceTitle')}
                >
                  <defs>
                    <linearGradient id="mpAccelFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {balanceSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line
                        x1={balanceSvg.padL}
                        x2={balanceSvg.padL + balanceSvg.plotW}
                        y1={tk.y}
                        y2={tk.y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={balanceSvg.padL - 8}
                        y={tk.y + 4}
                        textAnchor="end"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {tk.label}
                      </text>
                    </g>
                  ))}
                  {balanceSvg.xTicks.map((tk, i) => (
                    <text
                      key={i}
                      x={tk.x}
                      y={balanceSvg.H - 8}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {tk.label}
                    </text>
                  ))}
                  <path d={balanceSvg.accelArea} fill="url(#mpAccelFill)" />
                  <path
                    d={balanceSvg.baseLine}
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />
                  <path
                    d={balanceSvg.accelLine}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.8"
                  />
                  <circle
                    cx={balanceSvg.accelEndX}
                    cy={balanceSvg.accelEndY}
                    r="4.5"
                    fill="#10b981"
                  />
                </svg>
              </div>

              {/* True Cash Outflow Stacked Bar (Zero Double-Counting!) */}
              <div className="bg-white dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {t('chartOutflowTitle')}
                  </h3>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                    {t('chartSavedCallout')}: {fmtMoney(result.interestSaved)}
                  </span>
                </div>
                <div className="w-full h-5 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
                  <div
                    className="bg-emerald-500 h-full"
                    style={{ width: `${principalPct.toFixed(2)}%` }}
                    title={t('chartPrincipal')}
                  />
                  <div
                    className="bg-rose-500 h-full"
                    style={{ width: `${interestPct.toFixed(2)}%` }}
                    title={t('chartAccelInterest')}
                  />
                  {penaltyPct > 0.1 && (
                    <div
                      className="bg-amber-500 h-full"
                      style={{ width: `${penaltyPct.toFixed(2)}%` }}
                      title={t('chartPenaltyFees')}
                    />
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="flex items-center justify-between sm:justify-start gap-2">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {t('chartPrincipal')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {fmtMoney(input.remainingBalance)} ({principalPct.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between sm:justify-start gap-2">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      {t('chartAccelInterest')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {fmtMoney(result.accelerated.totalInterest)} ({interestPct.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between sm:justify-start gap-2">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      {t('chartPenaltyFees')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {fmtMoney(result.accelerated.totalPenalty)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* MODE 2: TERM REDUCTION VS MORTGAGE RECAST */}
          {mode === 'recast' && (
            <div className="bg-white dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('recastHeadline')}
                </h3>
                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-900/40 px-2.5 py-0.5 rounded-full">
                  {fmtMoney(result.recast.lumpSumUsed)} @ M{result.recast.lumpSumMonth}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 space-y-2 text-xs">
                  <div className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                    {t('recastColTermReduction')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('recastMonthlyPI')}</span>
                    <span className="font-bold dark:text-white">{fmtMoney(result.recast.originalMonthlyPI, 2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('recastMonthsSaved')}</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {fmtDuration(result.recast.termReductionMonthsSaved)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('recastTotalInterest')}</span>
                    <span className="font-bold dark:text-white">{fmtMoney(result.recast.termReductionTotalInterest)}</span>
                  </div>
                  <div className="flex justify-between border-t border-emerald-200 dark:border-emerald-800 pt-2">
                    <span className="font-bold text-slate-700 dark:text-slate-200">{t('recastNetBenefit')}</span>
                    <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
                      {fmtMoney(result.recast.termReductionNetSavingsVsBaseline)}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800/50 space-y-2 text-xs">
                  <div className="text-sm font-bold text-indigo-800 dark:text-indigo-300">
                    {t('recastColRecast')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('recastMonthlyPI')}</span>
                    <span className="font-bold dark:text-white">{fmtMoney(result.recast.recastMonthlyPI, 2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('recastMonthlyFreed')}</span>
                    <span className="font-bold text-indigo-700 dark:text-indigo-400">
                      +{fmtMoney(result.recast.monthlyCashFlowFreed, 2)}/mo
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">{t('recastFeesAndPenalty')}</span>
                    <span className="font-bold dark:text-white">
                      {fmtMoney(result.recast.recastFee + result.recast.prepaymentPenalty)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-indigo-200 dark:border-indigo-800 pt-2">
                    <span className="font-bold text-slate-700 dark:text-slate-200">{t('recastNetBenefit')}</span>
                    <span className="font-extrabold text-indigo-700 dark:text-indigo-300">
                      {fmtMoney(result.recast.recastNetInterestSavingsVsBaseline)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-700 dark:text-slate-300">
                <strong>{t('recastTakeaway')}:</strong>{' '}
                {fmtMoney(result.recast.extraInterestSavedByTermReduction)} ({t('recastColTermReduction')}) vs.{' '}
                +{fmtMoney(result.recast.monthlyCashFlowFreed, 2)}/mo ({t('recastColRecast')}).
              </div>
            </div>
          )}

          {/* MODE 3: PAYOFF VS INVEST (EQUAL-CASHFLOW AFTER-TAX MODEL) */}
          {mode === 'invest' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('investHeadline')}
                  </h3>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      result.investVsPayoff.winner === 'payoff'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                        : result.investVsPayoff.winner === 'invest'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {result.investVsPayoff.winner === 'payoff'
                      ? t('investWinnerPayoff')
                      : result.investVsPayoff.winner === 'invest'
                      ? t('investWinnerMarket')
                      : t('investWinnerTie')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-slate-500 dark:text-slate-400">{t('investEffectiveMortgageRate')}</div>
                    <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {result.investVsPayoff.effectiveMortgageRateAfterTax.toFixed(2)}%
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40">
                    <div className="text-amber-700 dark:text-amber-400">{t('investRequiredPreTaxHurdle')}</div>
                    <div className="text-lg font-extrabold text-amber-900 dark:text-amber-200 mt-0.5">
                      {result.investVsPayoff.requiredPreTaxInvestReturn.toFixed(2)}%
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40">
                    <div className="text-blue-700 dark:text-blue-400">{t('investAfterTaxReturn')}</div>
                    <div className="text-lg font-extrabold text-blue-900 dark:text-blue-200 mt-0.5">
                      {result.investVsPayoff.afterTaxInvestReturn.toFixed(2)}%
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50">
                    <div className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      {t('investPayoffFinalWealth')}
                    </div>
                    <div className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-1">
                      {fmtMoney(result.investVsPayoff.payoffPathFinalWealth)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50">
                    <div className="text-blue-700 dark:text-blue-400 font-semibold">
                      {t('investMarketFinalWealth')}
                    </div>
                    <div className="text-xl font-extrabold text-blue-900 dark:text-blue-200 mt-1">
                      {fmtMoney(result.investVsPayoff.investPathFinalWealth)}
                    </div>
                  </div>
                </div>

                {/* Net Wealth Crossover SVG */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t('investChartTitle')}
                    </span>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <span className="w-3 h-0.5 bg-emerald-500 inline-block" />
                        {t('investLegendPayoff')}
                      </span>
                      <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <span className="w-3 h-0.5 bg-blue-500 inline-block" />
                        {t('investLegendMarket')}
                      </span>
                    </div>
                  </div>
                  <svg
                    viewBox={`0 0 ${investSvg.W} ${investSvg.H}`}
                    className="w-full h-auto"
                    role="img"
                    aria-label={t('investChartTitle')}
                  >
                    {investSvg.yTicks.map((tk, i) => (
                      <g key={i}>
                        <line
                          x1={investSvg.padL}
                          x2={investSvg.padL + investSvg.plotW}
                          y1={tk.y}
                          y2={tk.y}
                          stroke="currentColor"
                          className="text-slate-200 dark:text-slate-700"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={investSvg.padL - 8}
                          y={tk.y + 4}
                          textAnchor="end"
                          className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                        >
                          {tk.label}
                        </text>
                      </g>
                    ))}
                    <line
                      x1={investSvg.padL}
                      x2={investSvg.padL + investSvg.plotW}
                      y1={investSvg.zeroY}
                      y2={investSvg.zeroY}
                      stroke="#94a3b8"
                      strokeWidth="1"
                    />
                    <path
                      d={investSvg.payoffLine}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.5"
                    />
                    <path
                      d={investSvg.investLine}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2.5"
                    />
                  </svg>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t('investEqualCashflowNote')}
                </p>
              </div>
            </div>
          )}

          {/* MODE 4: REFINANCE VS EXTRA PAYMENTS */}
          {mode === 'refinance' && (
            <div className="bg-white dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('refiHeadline')}
                </h3>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300">
                  {result.refinance.recommendedStrategy === 'refinance'
                    ? t('refiRecRefinance')
                    : result.refinance.recommendedStrategy === 'accelerate'
                    ? t('refiRecAccelerate')
                    : t('refiRecKeep')}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-slate-500 dark:text-slate-400">{t('refiNewMonthlyPI')}</div>
                  <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {fmtMoney(result.refinance.newMonthlyPI, 2)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/40">
                  <div className="text-emerald-700 dark:text-emerald-400">{t('refiMonthlySavings')}</div>
                  <div className="text-base font-extrabold text-emerald-900 dark:text-emerald-200 mt-0.5">
                    {fmtMoney(result.refinance.monthlyPaymentSavings, 2)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40">
                  <div className="text-amber-700 dark:text-amber-400">{t('refiUpfrontAndPenalty')}</div>
                  <div className="text-base font-extrabold text-amber-900 dark:text-amber-200 mt-0.5">
                    {fmtMoney(result.refinance.totalUpfrontCost)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/40">
                  <div className="text-blue-700 dark:text-blue-400">{t('refiBreakEven')}</div>
                  <div className="text-base font-extrabold text-blue-900 dark:text-blue-200 mt-0.5">
                    {result.refinance.breakEvenMonths !== null
                      ? fmtDuration(result.refinance.breakEvenMonths)
                      : t('refiNoBreakEven')}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {t('refiVsBaseline')}
                  </span>
                  <span
                    className={`text-base font-extrabold ${
                      result.refinance.netSavingsVsBaseline >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {fmtMoney(result.refinance.netSavingsVsBaseline)}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    {t('refiVsAccelerated')}
                  </span>
                  <span
                    className={`text-base font-extrabold ${
                      result.refinance.netSavingsVsAccelerated >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {fmtMoney(result.refinance.netSavingsVsAccelerated)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Amortization Schedule Table (Always Accessible Below) */}
          <div className="bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {t('scheduleTitle')}
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setTableView('annual');
                    setShowAllRows(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    tableView === 'annual'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t('scheduleViewAnnual')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTableView('monthly');
                    setShowAllRows(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    tableView === 'monthly'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t('scheduleViewMonthly')}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                  <tr>
                    <th className="px-3 py-2 font-bold">
                      {tableView === 'annual' ? t('colYear') : t('colMonth')}
                    </th>
                    <th className="px-3 py-2 font-bold">{t('colPrincipal')}</th>
                    <th className="px-3 py-2 font-bold">{t('colInterest')}</th>
                    <th className="px-3 py-2 font-bold">{t('colExtra')}</th>
                    <th className="px-3 py-2 font-bold">{t('colPenalty')}</th>
                    <th className="px-3 py-2 font-bold text-right">{t('colEndingBalance')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {tableView === 'annual'
                    ? displayedAnnualRows.map((row) => (
                        <tr key={row.year} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="px-3 py-2 font-bold text-slate-800 dark:text-slate-200">
                            {row.year}
                          </td>
                          <td className="px-3 py-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                            {fmtMoney(row.principalPaid)}
                          </td>
                          <td className="px-3 py-2 text-rose-600 dark:text-rose-400">
                            {fmtMoney(row.interestPaid)}
                          </td>
                          <td className="px-3 py-2 text-blue-600 dark:text-blue-400 font-semibold">
                            {row.extraPaid > 0 ? fmtMoney(row.extraPaid) : '—'}
                          </td>
                          <td className="px-3 py-2 text-amber-600 dark:text-amber-400">
                            {row.penaltyPaid > 0 ? fmtMoney(row.penaltyPaid) : '—'}
                          </td>
                          <td className="px-3 py-2 text-right font-bold text-slate-900 dark:text-white">
                            {fmtMoney(row.endingBalance)}
                          </td>
                        </tr>
                      ))
                    : displayedMonthlyRows.map((row) => (
                        <tr key={row.month} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="px-3 py-2 font-bold text-slate-800 dark:text-slate-200">
                            {row.month}
                          </td>
                          <td className="px-3 py-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                            {fmtMoney(row.principalPaid, 2)}
                          </td>
                          <td className="px-3 py-2 text-rose-600 dark:text-rose-400">
                            {fmtMoney(row.interestPaid, 2)}
                          </td>
                          <td className="px-3 py-2 text-blue-600 dark:text-blue-400 font-semibold">
                            {row.extraPaid > 0 ? fmtMoney(row.extraPaid, 2) : '—'}
                          </td>
                          <td className="px-3 py-2 text-amber-600 dark:text-amber-400">
                            {row.penaltyPaid > 0 ? fmtMoney(row.penaltyPaid, 2) : '—'}
                          </td>
                          <td className="px-3 py-2 text-right font-bold text-slate-900 dark:text-white">
                            {fmtMoney(row.endingBalance, 2)}
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>

            {((tableView === 'annual' && result.accelerated.annualRows.length > 10) ||
              (tableView === 'monthly' && result.accelerated.rows.length > 24)) && (
              <button
                type="button"
                onClick={() => setShowAllRows((prev) => !prev)}
                className="w-full py-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1"
              >
                {showAllRows ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    {t('showFewerRows')}
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    {t('showAllRows')} (
                    {tableView === 'annual'
                      ? result.accelerated.annualRows.length
                      : result.accelerated.rows.length}
                    )
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
