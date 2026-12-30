'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { CalculatorDef } from '@/lib/types';
import { useLocale, useTranslations } from 'next-intl';
import {
  TrendingUp,
  Copy,
  Check,
  Share2,
  Printer,
  Download,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Target,
  Table2,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  calculateFutureValue,
  buildCompoundingComparison,
  solveFutureValueGoal,
  buildFutureValueCsv,
  FUTURE_VALUE_PRESETS,
  CompoundingFrequency,
  DepositFrequency,
  DepositTiming,
  FutureValueInput,
} from '@/lib/utils/futureValueEngine';

interface FutureValueCalculatorViewProps {
  calcDef: CalculatorDef;
}

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'CHF', symbol: 'CHF' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'AUD', symbol: 'A$' },
] as const;

type CurrencyCode = (typeof CURRENCIES)[number]['code'];
type BottomTab = 'schedule' | 'compounding' | 'goal';

function parseNum(raw: string, allowNegative = false): number {
  if (!raw || !raw.trim()) return 0;
  const n = Number(raw.replace(/,/g, '.'));
  if (!Number.isFinite(n)) return 0;
  return allowNegative ? n : Math.max(0, n);
}

export function FutureValueCalculatorView({ calcDef: _calcDef }: FutureValueCalculatorViewProps) {
  const locale = useLocale();
  const t = useTranslations('FutureValueCalculator');

  const isEuLocale = locale !== 'en';
  const defaultCurrency: CurrencyCode = isEuLocale ? 'EUR' : 'USD';
  const defaultPreset = isEuLocale ? FUTURE_VALUE_PRESETS.euSavings : FUTURE_VALUE_PRESETS.monthlyAnnuity;

  const [currency, setCurrency] = useState<CurrencyCode>(defaultCurrency);
  const [pvStr, setPvStr] = useState<string>(String(defaultPreset.presentValue));
  const [pmtStr, setPmtStr] = useState<string>(String(defaultPreset.periodicDeposit));
  const [depositFreq, setDepositFreq] = useState<DepositFrequency>(defaultPreset.depositFrequency);
  const [depositTiming, setDepositTiming] = useState<DepositTiming>(defaultPreset.depositTiming);
  const [rateStr, setRateStr] = useState<string>(String(defaultPreset.annualRatePct));
  const [compFreq, setCompFreq] = useState<CompoundingFrequency>(defaultPreset.compoundingFrequency);
  const [yearsStr, setYearsStr] = useState<string>(String(defaultPreset.years));
  const [inflationStr, setInflationStr] = useState<string>(String(defaultPreset.inflationRatePct ?? 2.5));
  const [stepUpStr, setStepUpStr] = useState<string>(String(defaultPreset.annualStepUpPct ?? 0));
  const [taxStr, setTaxStr] = useState<string>(String(defaultPreset.capitalGainsTaxPct ?? 0));

  const [showAdvanced, setShowAdvanced] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<BottomTab>('schedule');
  const [goalTargetStr, setGoalTargetStr] = useState<string>('500000');
  const [hoveredYearIdx, setHoveredYearIdx] = useState<number | null>(null);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  // Hydrate URL query parameters on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;

    const cur = params.get('cur')?.toUpperCase();
    if (cur && CURRENCIES.some((c) => c.code === cur)) setCurrency(cur as CurrencyCode);

    const pv = params.get('pv');
    if (pv !== null && Number.isFinite(Number(pv))) setPvStr(pv);
    const pmt = params.get('pmt');
    if (pmt !== null && Number.isFinite(Number(pmt))) setPmtStr(pmt);
    const pf = params.get('pf');
    if (pf === 'monthly' || pf === 'quarterly' || pf === 'semiannually' || pf === 'annually') {
      setDepositFreq(pf);
    }
    const pt = params.get('pt');
    if (pt === 'end' || pt === 'beginning') setDepositTiming(pt);
    const rt = params.get('rt');
    if (rt !== null && Number.isFinite(Number(rt))) setRateStr(rt);
    const cf = params.get('cf');
    if (
      cf === 'annually' ||
      cf === 'semiannually' ||
      cf === 'quarterly' ||
      cf === 'monthly' ||
      cf === 'daily' ||
      cf === 'continuous'
    ) {
      setCompFreq(cf);
    }
    const yr = params.get('yr');
    if (yr !== null && Number.isFinite(Number(yr))) setYearsStr(yr);
    const inf = params.get('inf');
    if (inf !== null && Number.isFinite(Number(inf))) setInflationStr(inf);
    const su = params.get('su');
    if (su !== null && Number.isFinite(Number(su))) setStepUpStr(su);
    const tx = params.get('tx');
    if (tx !== null && Number.isFinite(Number(tx))) setTaxStr(tx);
  }, []);

  const currSym = useMemo(
    () => CURRENCIES.find((c) => c.code === currency)?.symbol ?? '$',
    [currency]
  );

  const fmtMoney = useCallback(
    (amount: number, decimals = 0) => {
      const safe = Number.isFinite(amount) ? amount : 0;
      const formatted = new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(safe);
      if (currency === 'CHF') return `${formatted} CHF`;
      if (currency === 'EUR' && locale !== 'en') return `${formatted} €`;
      return `${currSym}${formatted}`;
    },
    [currency, currSym, locale]
  );

  const fmtCompact = useCallback(
    (val: number) => {
      const abs = Math.abs(val);
      if (abs >= 1_000_000) return `${currSym}${(val / 1_000_000).toFixed(1)}M`;
      if (abs >= 1_000) return `${currSym}${(val / 1_000).toFixed(0)}k`;
      return `${currSym}${Math.round(val)}`;
    },
    [currSym]
  );

  const fvInput: FutureValueInput = useMemo(
    () => ({
      presentValue: parseNum(pvStr),
      periodicDeposit: parseNum(pmtStr),
      depositFrequency: depositFreq,
      depositTiming,
      annualRatePct: parseNum(rateStr, true),
      compoundingFrequency: compFreq,
      years: parseNum(yearsStr),
      inflationRatePct: parseNum(inflationStr, true),
      annualStepUpPct: parseNum(stepUpStr),
      capitalGainsTaxPct: parseNum(taxStr),
    }),
    [pvStr, pmtStr, depositFreq, depositTiming, rateStr, compFreq, yearsStr, inflationStr, stepUpStr, taxStr]
  );

  const result = useMemo(() => calculateFutureValue(fvInput), [fvInput]);
  const compoundingRows = useMemo(() => buildCompoundingComparison(fvInput), [fvInput]);
  const goalResult = useMemo(
    () => solveFutureValueGoal(parseNum(goalTargetStr), fvInput),
    [goalTargetStr, fvInput]
  );

  const freqLabelMap: Record<CompoundingFrequency, string> = useMemo(
    () => ({
      annually: t('freqAnnually'),
      semiannually: t('freqSemiannually'),
      quarterly: t('freqQuarterly'),
      monthly: t('freqMonthly'),
      daily: t('freqDaily'),
      continuous: t('freqContinuous'),
    }),
    [t]
  );

  const applyPreset = (p: FutureValueInput) => {
    setPvStr(String(p.presentValue));
    setPmtStr(String(p.periodicDeposit));
    setDepositFreq(p.depositFrequency);
    setDepositTiming(p.depositTiming);
    setRateStr(String(p.annualRatePct));
    setCompFreq(p.compoundingFrequency);
    setYearsStr(String(p.years));
    setInflationStr(String(p.inflationRatePct ?? 2.5));
    setStepUpStr(String(p.annualStepUpPct ?? 0));
    setTaxStr(String(p.capitalGainsTaxPct ?? 0));
  };

  const handleReset = () => {
    setCurrency(defaultCurrency);
    applyPreset(defaultPreset);
    setGoalTargetStr('500000');
  };

  const handleCopy = async () => {
    const text = t('copyTemplate', {
      fv: fmtMoney(result.futureValue, 2),
      real: fmtMoney(result.realFutureValue, 2),
      inv: fmtMoney(result.totalInvested, 2),
      int: fmtMoney(result.totalInterest, 2),
      ear: result.effectiveAnnualRatePct.toFixed(2),
      yrs: String(fvInput.years),
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard ignored
    }
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('cur', currency);
    url.searchParams.set('pv', String(fvInput.presentValue));
    url.searchParams.set('pmt', String(fvInput.periodicDeposit));
    url.searchParams.set('pf', depositFreq);
    url.searchParams.set('pt', depositTiming);
    url.searchParams.set('rt', String(fvInput.annualRatePct));
    url.searchParams.set('cf', compFreq);
    url.searchParams.set('yr', String(fvInput.years));
    url.searchParams.set('inf', String(fvInput.inflationRatePct ?? 0));
    if ((fvInput.annualStepUpPct ?? 0) > 0) url.searchParams.set('su', String(fvInput.annualStepUpPct));
    else url.searchParams.delete('su');
    if ((fvInput.capitalGainsTaxPct ?? 0) > 0) url.searchParams.set('tx', String(fvInput.capitalGainsTaxPct));
    else url.searchParams.delete('tx');

    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Ignore
    }
  };

  const handleExportCsv = () => {
    const csv = buildFutureValueCsv(fvInput, result, compoundingRows, currency);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `future-value-schedule-${fvInput.years}yr.csv`;
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  // Decomposition bar shares (PV Growth vs Annuity Growth)
  const pvSharePct =
    result.futureValue > 0 ? Math.max(0, Math.min(100, (result.fvFromPv / result.futureValue) * 100)) : 50;
  const pmtSharePct = Math.max(0, 100 - pvSharePct);

  // Native SVG Chart Geometry
  const chartRows = result.schedule;
  const chartW = 680;
  const chartH = 240;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const maxY = useMemo(() => {
    let m = 100;
    for (const r of chartRows) {
      m = Math.max(m, r.endingBalance, r.cumulativeInvested, r.realEndingBalance);
    }
    return m * 1.08;
  }, [chartRows]);

  const maxYear = Math.max(0.1, chartRows[chartRows.length - 1]?.year ?? 1);
  const xPos = (yr: number) => padL + (yr / maxYear) * plotW;
  const yPos = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

  const nominalPath = useMemo(() => {
    if (chartRows.length < 2) return '';
    return chartRows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xPos(r.year).toFixed(1)} ${yPos(r.endingBalance).toFixed(1)}`)
      .join(' ');
  }, [chartRows, maxY, maxYear]);

  const nominalArea = useMemo(() => {
    if (chartRows.length < 2) return '';
    const last = chartRows[chartRows.length - 1];
    return `${nominalPath} L ${xPos(last.year).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${padL} ${(padT + plotH).toFixed(1)} Z`;
  }, [nominalPath, chartRows, maxYear]);

  const investedPath = useMemo(() => {
    if (chartRows.length < 2) return '';
    return chartRows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xPos(r.year).toFixed(1)} ${yPos(r.cumulativeInvested).toFixed(1)}`)
      .join(' ');
  }, [chartRows, maxY, maxYear]);

  const investedArea = useMemo(() => {
    if (chartRows.length < 2) return '';
    const last = chartRows[chartRows.length - 1];
    return `${investedPath} L ${xPos(last.year).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${padL} ${(padT + plotH).toFixed(1)} Z`;
  }, [investedPath, chartRows, maxYear]);

  const realPath = useMemo(() => {
    if (chartRows.length < 2 || (fvInput.inflationRatePct ?? 0) === 0) return '';
    return chartRows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xPos(r.year).toFixed(1)} ${yPos(r.realEndingBalance).toFixed(1)}`)
      .join(' ');
  }, [chartRows, maxY, maxYear, fvInput.inflationRatePct]);

  const hoveredRow =
    hoveredYearIdx !== null && chartRows[hoveredYearIdx] ? chartRows[hoveredYearIdx] : null;

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* Top Scenario & Action Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 print:hidden">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1">
            {t('presetLabel')}:
          </span>
          <button
            type="button"
            onClick={() => applyPreset(FUTURE_VALUE_PRESETS.lumpSum)}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-600 hover:text-white transition-colors"
          >
            {t('presetLumpSum')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(FUTURE_VALUE_PRESETS.monthlyAnnuity)}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-600 hover:text-white transition-colors"
          >
            {t('presetMonthlyAnnuity')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(FUTURE_VALUE_PRESETS.euSavings)}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-600 hover:text-white transition-colors"
          >
            {t('presetEuSavings')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(FUTURE_VALUE_PRESETS.retirement)}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-600 hover:text-white transition-colors"
          >
            {t('presetRetirement')}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 print:hidden">
          <select
            aria-label={t('currencyLabel')}
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            {copiedSummary ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
            {copiedSummary ? t('copiedResult') : t('copyResult')}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            {copiedShare ? <Check size={13} className="text-emerald-500" /> : <Share2 size={13} />}
            {copiedShare ? t('linkCopied') : t('shareLink')}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <Download size={13} />
            {t('exportCsv')}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <Printer size={13} />
            {t('printPdf')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            title={t('resetBtn')}
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Main 12-Col Sidebar-Safe Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
        {/* LEFT PANE: Inputs */}
        <div className="xl:col-span-5 min-w-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 shadow-sm">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
            {t('inputsTitle')}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3">
            {/* Present Value */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="fv-pv" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('pvLabel')}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold text-slate-400">{currSym}</span>
                <input
                  id="fv-pv"
                  type="number"
                  min="0"
                  step="100"
                  value={pvStr}
                  onChange={(e) => setPvStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Periodic Deposit */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="fv-pmt" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('pmtLabel')}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold text-slate-400">{currSym}</span>
                <input
                  id="fv-pmt"
                  type="number"
                  min="0"
                  step="50"
                  value={pmtStr}
                  onChange={(e) => setPmtStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Deposit Frequency */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="fv-pmt-freq" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('depositFreqLabel')}
              </label>
              <select
                id="fv-pmt-freq"
                value={depositFreq}
                onChange={(e) => setDepositFreq(e.target.value as DepositFrequency)}
                className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="monthly">{t('freqMonthly')}</option>
                <option value="quarterly">{t('freqQuarterly')}</option>
                <option value="semiannually">{t('freqSemiannually')}</option>
                <option value="annually">{t('freqAnnually')}</option>
              </select>
            </div>

            {/* Compounding Frequency */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="fv-comp-freq" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('compoundingLabel')}
              </label>
              <select
                id="fv-comp-freq"
                value={compFreq}
                onChange={(e) => setCompFreq(e.target.value as CompoundingFrequency)}
                className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="monthly">{t('freqMonthly')}</option>
                <option value="annually">{t('freqAnnually')}</option>
                <option value="semiannually">{t('freqSemiannually')}</option>
                <option value="quarterly">{t('freqQuarterly')}</option>
                <option value="daily">{t('freqDaily')}</option>
                <option value="continuous">{t('freqContinuous')}</option>
              </select>
            </div>

            {/* Nominal Annual Rate */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="fv-rate" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('annualRateLabel')}
              </label>
              <div className="relative flex items-center">
                <input
                  id="fv-rate"
                  type="number"
                  min="-50"
                  max="100"
                  step="0.1"
                  value={rateStr}
                  onChange={(e) => setRateStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 pr-8 text-sm font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none tabular-nums"
                />
                <span className="absolute right-3 text-xs font-bold text-slate-400">%</span>
              </div>
            </div>

            {/* Years */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="fv-years" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('yearsLabel')}
              </label>
              <input
                id="fv-years"
                type="number"
                min="0.1"
                max="100"
                step="0.5"
                value={yearsStr}
                onChange={(e) => setYearsStr(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          {/* Deposit Timing Segmented Toggle */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t('depositTimingLabel')}
            </div>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setDepositTiming('end')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  depositTiming === 'end'
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {t('timingEnd')}
              </button>
              <button
                type="button"
                onClick={() => setDepositTiming('beginning')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  depositTiming === 'beginning'
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {t('timingBeginning')}
              </button>
            </div>
            {fvInput.periodicDeposit > 0 && result.annuityDueBonus > 0 && (
              <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                {t('annuityDueBonusHint', { bonus: fmtMoney(result.annuityDueBonus, 2) })}
              </p>
            )}
          </div>

          {/* Collapsible Advanced Realism Section */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-3">
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              className="w-full flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              <span className="flex items-center gap-1.5">
                <Sparkles size={14} className="text-indigo-500" />
                {t('advancedToggle')}
              </span>
              {showAdvanced ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {showAdvanced && (
              <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3 gap-2.5">
                <div className="min-w-0 space-y-1">
                  <label htmlFor="fv-inf" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 truncate">
                    {t('inflationLabel')}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="fv-inf"
                      type="number"
                      min="0"
                      max="30"
                      step="0.1"
                      value={inflationStr}
                      onChange={(e) => setInflationStr(e.target.value)}
                      className="w-full min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 pr-6 text-xs font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none tabular-nums"
                    />
                    <span className="absolute right-2 text-[11px] text-slate-400">%</span>
                  </div>
                </div>

                <div className="min-w-0 space-y-1">
                  <label htmlFor="fv-stepup" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 truncate">
                    {t('stepUpLabel')}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="fv-stepup"
                      type="number"
                      min="0"
                      max="30"
                      step="0.5"
                      value={stepUpStr}
                      onChange={(e) => setStepUpStr(e.target.value)}
                      className="w-full min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 pr-6 text-xs font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none tabular-nums"
                    />
                    <span className="absolute right-2 text-[11px] text-slate-400">%</span>
                  </div>
                </div>

                <div className="min-w-0 space-y-1">
                  <label htmlFor="fv-tax" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 truncate">
                    {t('taxLabel')}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="fv-tax"
                      type="number"
                      min="0"
                      max="60"
                      step="0.5"
                      value={taxStr}
                      onChange={(e) => setTaxStr(e.target.value)}
                      className="w-full min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 pr-6 text-xs font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none tabular-nums"
                    />
                    <span className="absolute right-2 text-[11px] text-slate-400">%</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* EAR & Rule of 72 Pill */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 px-3 py-2.5 space-y-1 text-xs">
            <div className="font-bold text-slate-800 dark:text-slate-100 tabular-nums">
              {t('earBadge', { ear: result.effectiveAnnualRatePct.toFixed(3) })}
            </div>
            {result.exactDoublingYears && result.ruleOf72Years && (
              <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                {t('doublingBadge', {
                  years: result.exactDoublingYears.toFixed(1),
                  r72: result.ruleOf72Years.toFixed(1),
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: 2x2 KPIs + Decomposition + Full-Width Native SVG Chart */}
        <div className="xl:col-span-7 min-w-0 flex flex-col gap-4">
          {/* 2x2 Sidebar-Safe KPI Cards */}
          <div className="grid grid-cols-2 gap-3">
            {/* KPI 1: Nominal FV */}
            <div className="min-w-0 rounded-2xl p-4 bg-indigo-600 dark:bg-indigo-600/90 text-white shadow-sm">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-100 truncate">
                {t('kpiFutureValue')}
              </div>
              <div className="text-xl sm:text-2xl font-black mt-1 tabular-nums truncate">
                {fmtMoney(result.futureValue, 2)}
              </div>
              <div className="text-[11px] text-indigo-100/90 mt-1 tabular-nums truncate">
                {t('kpiMultipleSub', { mult: result.growthMultiple.toFixed(2) })}
              </div>
            </div>

            {/* KPI 2: Real Inflation-Adjusted FV */}
            <div className="min-w-0 rounded-2xl p-4 bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 truncate">
                {t('kpiRealFv')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-1 tabular-nums truncate">
                {fmtMoney(result.realFutureValue, 2)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 tabular-nums truncate">
                {(fvInput.capitalGainsTaxPct ?? 0) > 0
                  ? t('kpiAfterTaxSub', {
                      tax: (fvInput.capitalGainsTaxPct ?? 0).toFixed(1),
                      amount: fmtMoney(result.afterTaxFutureValue, 0),
                    })
                  : t('kpiRealFvSub', { inf: (fvInput.inflationRatePct ?? 0).toFixed(1) })}
              </div>
            </div>

            {/* KPI 3: Total Principal Invested */}
            <div className="min-w-0 rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                {t('kpiTotalInvested')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums truncate">
                {fmtMoney(result.totalInvested, 2)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums truncate">
                {t('kpiPrincipalSplit', {
                  pv: fmtMoney(fvInput.presentValue, 0),
                  pmt: fmtMoney(result.totalContributions, 0),
                })}
              </div>
            </div>

            {/* KPI 4: Total Compound Interest */}
            <div className="min-w-0 rounded-2xl p-4 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60">
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 truncate">
                {t('kpiTotalInterest')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-blue-900 dark:text-blue-200 mt-1 tabular-nums truncate">
                {fmtMoney(result.totalInterest, 2)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 tabular-nums truncate">
                {t('kpiInterestShare', { pct: result.interestSharePct.toFixed(1) })}
              </div>
            </div>
          </div>

          {/* Lump Sum vs. Annuity Decomposition Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
              <span>{t('decompTitle')}</span>
              <span className="tabular-nums text-slate-500 dark:text-slate-400">
                {t('decompPvGrowth')}: {fmtMoney(result.fvFromPv, 0)} ({pvSharePct.toFixed(1)}%) •{' '}
                {t('decompPmtGrowth')}: {fmtMoney(result.fvFromPmt, 0)} ({pmtSharePct.toFixed(1)}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
              <div
                style={{ width: `${pvSharePct}%` }}
                className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
              />
              <div
                style={{ width: `${pmtSharePct}%` }}
                className="h-full bg-sky-500 dark:bg-sky-400 transition-all duration-300"
              />
            </div>
          </div>

          {/* Full-Width Native SVG Stacked Area + Real Line Chart */}
          <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                {t('chartTitle')}
              </h4>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" />
                  {t('chartLegendNominal')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-slate-400" />
                  {t('chartLegendInvested')}
                </span>
                {(fvInput.inflationRatePct ?? 0) > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-emerald-500 border-t border-dashed border-emerald-500" />
                    {t('chartLegendReal')}
                  </span>
                )}
              </div>
            </div>

            {/* Interactive Hover Readout */}
            <div className="min-h-[22px] text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums flex flex-wrap items-center gap-x-4 gap-y-1">
              {hoveredRow ? (
                <>
                  <span className="text-indigo-700 dark:text-indigo-400 font-bold">
                    {t('yearLabel', { yr: hoveredRow.year })}
                  </span>
                  <span>
                    {t('colEndBal')}: <strong>{fmtMoney(hoveredRow.endingBalance, 0)}</strong>
                  </span>
                  <span>
                    {t('chartLegendInvested')}: <strong>{fmtMoney(hoveredRow.cumulativeInvested, 0)}</strong>
                  </span>
                  {(fvInput.inflationRatePct ?? 0) > 0 && (
                    <span className="text-emerald-700 dark:text-emerald-400">
                      {t('colRealBal')}: <strong>{fmtMoney(hoveredRow.realEndingBalance, 0)}</strong>
                    </span>
                  )}
                </>
              ) : (
                <span className="text-slate-400 dark:text-slate-500 font-normal">
                  {t('yearLabel', { yr: fvInput.years })}: {fmtMoney(result.futureValue, 0)} ({t('colRealBal')}:{' '}
                  {fmtMoney(result.realFutureValue, 0)})
                </span>
              )}
            </div>

            <div className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-56 select-none"
                role="img"
                aria-label={t('chartTitle')}
                onMouseLeave={() => setHoveredYearIdx(null)}
              >
                {/* Horizontal Gridlines */}
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const yVal = maxY * frac;
                  const y = yPos(yVal);
                  return (
                    <g key={frac}>
                      <line
                        x1={padL}
                        x2={chartW - padR}
                        y1={y}
                        y2={y}
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeDasharray={frac === 0 ? undefined : '3 3'}
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 text-[10px] font-semibold"
                      >
                        {fmtCompact(yVal)}
                      </text>
                    </g>
                  );
                })}

                {/* Stacked Areas */}
                {nominalArea && <path d={nominalArea} className="fill-indigo-500/15 dark:fill-indigo-400/20" />}
                {investedArea && <path d={investedArea} className="fill-slate-400/20 dark:fill-slate-500/20" />}

                {/* Curves */}
                {investedPath && (
                  <path d={investedPath} fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="2" />
                )}
                {nominalPath && (
                  <path d={nominalPath} fill="none" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2.5" />
                )}
                {realPath && (
                  <path
                    d={realPath}
                    fill="none"
                    className="stroke-emerald-500 dark:stroke-emerald-400"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />
                )}

                {/* X-Axis Labels */}
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const yr = Number((maxYear * frac).toFixed(1));
                  return (
                    <text
                      key={frac}
                      x={xPos(yr)}
                      y={chartH - 8}
                      textAnchor="middle"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-semibold"
                    >
                      {yr % 1 === 0 ? `${yr}y` : `${yr}y`}
                    </text>
                  );
                })}

                {/* Interactive Hover Vertical Guide + Hit Strips */}
                {hoveredRow && (
                  <g>
                    <line
                      x1={xPos(hoveredRow.year)}
                      x2={xPos(hoveredRow.year)}
                      y1={padT}
                      y2={padT + plotH}
                      className="stroke-indigo-400/70"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={xPos(hoveredRow.year)}
                      cy={yPos(hoveredRow.endingBalance)}
                      r="4.5"
                      className="fill-indigo-600 stroke-white dark:stroke-slate-900"
                      strokeWidth="2"
                    />
                  </g>
                )}

                {chartRows.map((row, idx) => {
                  const stripW = plotW / Math.max(1, chartRows.length);
                  const cx = xPos(row.year);
                  return (
                    <rect
                      key={`hit-${row.year}-${idx}`}
                      x={Math.max(padL, cx - stripW / 2)}
                      y={padT}
                      width={Math.max(8, stripW)}
                      height={plotH}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredYearIdx(idx)}
                    />
                  );
                })}
              </svg>
            </div>

            {/* Adaptive SVG #2: Compounding Frequency FV Lift Bar */}
            {compoundingRows.length > 0 && (
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                <svg viewBox="0 0 540 96" className="w-full h-24" role="img" aria-label={t('chartTitle')}>
                  {(() => {
                    const maxFv = Math.max(1, ...compoundingRows.map((r) => r.fvEnd));
                    return compoundingRows.slice(0, 4).map((r, i) => {
                      const y = 6 + i * 22;
                      const w = (Math.max(0, r.fvEnd) / maxFv) * 300;
                      return (
                        <g key={r.frequency}>
                          <text x={2} y={y + 12} className="fill-slate-600 dark:fill-slate-300 text-[10px] font-semibold uppercase">
                            {r.frequency.slice(0, 10)}
                          </text>
                          <rect x={95} y={y + 1} width={Math.max(4, w)} height={14} rx={3} className="fill-indigo-600 dark:fill-indigo-500" />
                          <text x={402} y={y + 12} className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">
                            {fmtCompact(r.fvEnd)} ({r.effectiveAnnualRatePct.toFixed(2)}%)
                          </text>
                        </g>
                      );
                    });
                  })()}
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Interactive Tabs: Schedule | Compounding Comparison | Reverse Goal Solver */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 px-3 pt-2.5 gap-1.5 print:hidden">
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'schedule'
                ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Table2 size={15} />
            {t('tabSchedule')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('compounding')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'compounding'
                ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Layers size={15} />
            {t('tabCompounding')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('goal')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'goal'
                ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Target size={15} />
            {t('tabGoalSolver')}
          </button>
        </div>

        <div className="p-4 sm:p-5">
          {/* TAB 1: Year-by-Year Schedule */}
          {activeTab === 'schedule' && (
            <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="sticky top-0 bg-white dark:bg-slate-900 z-10">
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-bold">{t('colYear')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colStartBal')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colDeposits')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colInterest')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colEndBal')}</th>
                    <th className="py-2.5 pl-2.5 font-bold text-right">{t('colRealBal')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {result.schedule.slice(1).map((row) => (
                    <tr
                      key={`yr-${row.year}`}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2 pr-3 font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                        {row.year}
                      </td>
                      <td className="py-2 px-2.5 text-right text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                        {fmtMoney(row.startingBalance, 2)}
                      </td>
                      <td className="py-2 px-2.5 text-right text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                        {fmtMoney(row.annualContribution, 2)}
                      </td>
                      <td className="py-2 px-2.5 text-right font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                        {fmtMoney(row.annualInterest, 2)}
                      </td>
                      <td className="py-2 px-2.5 text-right font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                        {fmtMoney(row.endingBalance, 2)}
                      </td>
                      <td className="py-2 pl-2.5 text-right text-indigo-700 dark:text-indigo-400 font-semibold tabular-nums whitespace-nowrap">
                        {fmtMoney(row.realEndingBalance, 2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 2: 6-Frequency Compounding Comparison Matrix */}
          {activeTab === 'compounding' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-bold">{t('compColFreq')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('compColEar')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('compColPeriodRate')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('compColFvEnd')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('compColFvBeg')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('compColGain')}</th>
                    <th className="py-2.5 pl-2.5 font-bold text-right print:hidden">{t('compColAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {compoundingRows.map((row) => {
                    const isCurrent = compFreq === row.frequency;
                    return (
                      <tr
                        key={row.frequency}
                        className={
                          isCurrent
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/35'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }
                      >
                        <td className="py-2.5 pr-3 font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                          {freqLabelMap[row.frequency]}
                        </td>
                        <td className="py-2.5 px-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                          {row.effectiveAnnualRatePct.toFixed(3)}%
                        </td>
                        <td className="py-2.5 px-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                          {row.periodicRatePct.toFixed(4)}%
                        </td>
                        <td className="py-2.5 px-2.5 text-right tabular-nums font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {fmtMoney(row.fvEnd, 2)}
                        </td>
                        <td className="py-2.5 px-2.5 text-right tabular-nums font-semibold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
                          {fmtMoney(row.fvBeginning, 2)}
                        </td>
                        <td className="py-2.5 px-2.5 text-right tabular-nums font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                          {row.deltaVsAnnual >= 0 ? '+' : ''}
                          {fmtMoney(row.deltaVsAnnual, 2)}
                        </td>
                        <td className="py-2.5 pl-2.5 text-right print:hidden">
                          <button
                            type="button"
                            onClick={() => setCompFreq(row.frequency)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                              isCurrent
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-600 hover:text-white'
                            }`}
                          >
                            {isCurrent ? t('activeBtn') : t('applyBtn')}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: Reverse Goal Solver */}
          {activeTab === 'goal' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-1 max-w-xl">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('goalTitle')}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('goalSubtitle')}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="space-y-1">
                    <label
                      htmlFor="fv-goal-target"
                      className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                    >
                      {t('goalTargetLabel')}
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-xs font-bold text-slate-400">{currSym}</span>
                      <input
                        id="fv-goal-target"
                        type="number"
                        min="0"
                        step="5000"
                        value={goalTargetStr}
                        onChange={(e) => setGoalTargetStr(e.target.value)}
                        className="w-44 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold ${
                  goalResult.onTrack
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                }`}
              >
                {goalResult.onTrack ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                {goalResult.onTrack
                  ? t('goalOnTrack', { diff: fmtMoney(goalResult.shortfallOrSurplus, 0) })
                  : t('goalShortfall', { diff: fmtMoney(Math.abs(goalResult.shortfallOrSurplus), 0) })}
              </div>

              {/* 3 Reverse-Solve Action Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {t('goalReqPmtTitle')}
                    </div>
                    <div className="text-xl font-black text-indigo-700 dark:text-indigo-400 mt-1 tabular-nums">
                      {fmtMoney(goalResult.requiredPmtWithCurrentPv, 2)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {t('goalReqPmtSub', { pv: fmtMoney(fvInput.presentValue, 0) })}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPmtStr(goalResult.requiredPmtWithCurrentPv.toFixed(2))}
                    className="w-full py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                  >
                    {t('goalApplyPmt')}
                  </button>
                </div>

                <div className="rounded-xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {t('goalReqPvTitle')}
                    </div>
                    <div className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                      {fmtMoney(goalResult.requiredPvWithCurrentPmt, 2)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {t('goalReqPvSub', { pmt: fmtMoney(fvInput.periodicDeposit, 0) })}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPvStr(goalResult.requiredPvWithCurrentPmt.toFixed(2))}
                    className="w-full py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                  >
                    {t('goalApplyPv')}
                  </button>
                </div>

                <div className="rounded-xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {t('goalReqPvOnlyTitle')}
                    </div>
                    <div className="text-xl font-black text-slate-900 dark:text-white mt-1 tabular-nums">
                      {fmtMoney(goalResult.requiredPvOnly, 2)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {t('goalReqPvOnlySub')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPvStr(goalResult.requiredPvOnly.toFixed(2));
                      setPmtStr('0');
                    }}
                    className="w-full py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white transition-colors"
                  >
                    {t('goalApplyPv')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
