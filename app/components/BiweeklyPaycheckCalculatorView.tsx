'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Calendar,
  Check,
  Copy,
  Download,
  Printer,
  RotateCcw,
  Share2,
  ShieldAlert,
  Sparkles,
  Wallet,
} from 'lucide-react';
import type { CalculatorDef } from '@/lib/types';
import {
  BIWEEKLY_PRESETS,
  buildBiweeklyCsv,
  calculateBiweeklyPaycheck,
  type BiweeklyCurrency,
  type BiweeklyInputMode,
  type BiweeklyPaycheckInput,
  type BiweeklyPresetConfig,
  type PayInputPeriod,
  type TaxModelMode,
  type UsFilingStatus,
} from '@/lib/utils/biweeklyPaycheckEngine';

interface BiweeklyPaycheckCalculatorViewProps {
  calcDef?: CalculatorDef;
}

const CURRENCY_META: Record<BiweeklyCurrency, { symbol: string; locale: string }> = {
  USD: { symbol: '$', locale: 'en-US' },
  EUR: { symbol: '€', locale: 'de-DE' },
  CAD: { symbol: 'CA$', locale: 'en-CA' },
  GBP: { symbol: '£', locale: 'en-GB' },
  CHF: { symbol: 'CHF ', locale: 'de-CH' },
};

function getDefaultPresetForLocale(locale: string): BiweeklyPresetConfig {
  if (locale === 'es') return BIWEEKLY_PRESETS.es58500;
  if (locale === 'fr') return BIWEEKLY_PRESETS.fr65kQuebec;
  if (locale === 'de') return BIWEEKLY_PRESETS.de65kEur;
  return BIWEEKLY_PRESETS.us72kSingle;
}

export function BiweeklyPaycheckCalculatorView({ calcDef }: BiweeklyPaycheckCalculatorViewProps) {
  void calcDef;
  const t = useTranslations('BiweeklyPaycheckCalculator');
  const locale = useLocale();

  const defaultPreset = useMemo(() => getDefaultPresetForLocale(locale), [locale]);
  const [currency, setCurrency] = useState<BiweeklyCurrency>(defaultPreset.currency);
  const [input, setInput] = useState<BiweeklyPaycheckInput>(defaultPreset.input);
  const [activeTab, setActiveTab] = useState<'paystub' | 'frequencies' | 'calendar'>('paystub');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // Hydrate optional share link query params on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (!sp.has('amt') && !sp.has('hr')) return;

    const c = sp.get('cur') as BiweeklyCurrency | null;
    if (c && c in CURRENCY_META) setCurrency(c);

    setInput((prev) => {
      const next = { ...prev };
      const mode = sp.get('mode');
      if (mode === 'salaried' || mode === 'hourlyOvertime') next.inputMode = mode;

      const amt = Number(sp.get('amt'));
      if (Number.isFinite(amt) && amt >= 0) next.amount = amt;

      const per = sp.get('per') as PayInputPeriod | null;
      if (
        per &&
        ['annually', 'biweekly', 'semimonthly', 'monthly', 'weekly', 'hourly'].includes(per)
      ) {
        next.inputPeriod = per;
      }

      const pp = Number(sp.get('pp'));
      if (pp === 26 || pp === 27) next.payPeriodsPerYear = pp;

      const hr = Number(sp.get('hr'));
      if (Number.isFinite(hr) && hr >= 0) next.hourlyRate = hr;
      const w1 = Number(sp.get('w1'));
      if (Number.isFinite(w1) && w1 >= 0) next.week1Hours = w1;
      const w2 = Number(sp.get('w2'));
      if (Number.isFinite(w2) && w2 >= 0) next.week2Hours = w2;

      const tm = sp.get('tm');
      if (tm === 'us2026' || tm === 'custom') next.taxMode = tm;
      const fs = sp.get('fs') as UsFilingStatus | null;
      if (fs && ['single', 'marriedJoint', 'headOfHousehold'].includes(fs)) {
        next.filingStatus = fs;
      }
      const st = Number(sp.get('st'));
      if (Number.isFinite(st) && st >= 0) next.stateTaxRatePct = st;
      const k4 = Number(sp.get('k4'));
      if (Number.isFinite(k4) && k4 >= 0) next.preTax401kPct = k4;
      const hl = Number(sp.get('hl'));
      if (Number.isFinite(hl) && hl >= 0) next.preTaxHealthPerCheck = hl;
      const fd = sp.get('fd');
      if (fd && /^\d{4}-\d{2}-\d{2}$/.test(fd)) next.firstPaydayIso = fd;

      return next;
    });
  }, []);

  const result = useMemo(() => calculateBiweeklyPaycheck(input), [input]);

  const monthNames = useMemo(() => {
    const parts = t('monthsShort').split(',');
    return parts.length === 12
      ? parts
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  }, [t]);

  const fmtMoney = useCallback(
    (val: number, decimals = 2) => {
      const safe = Number.isFinite(val) ? val : 0;
      const numLocale = locale === 'de' ? 'de-DE' : locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-ES' : 'en-US';
      try {
        return new Intl.NumberFormat(numLocale, {
          style: 'currency',
          currency,
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(safe);
      } catch {
        return `${CURRENCY_META[currency].symbol}${safe.toFixed(decimals)}`;
      }
    },
    [currency, locale]
  );

  const fmtShortMoney = useCallback(
    (val: number) => {
      const safe = Number.isFinite(val) ? val : 0;
      const sym = CURRENCY_META[currency].symbol;
      if (Math.abs(safe) >= 1000) return `${sym}${(safe / 1000).toFixed(1)}k`;
      return `${sym}${Math.round(safe)}`;
    },
    [currency]
  );

  const applyPreset = (presetId: BiweeklyPresetConfig['id']) => {
    const p = BIWEEKLY_PRESETS[presetId];
    setCurrency(p.currency);
    setInput(p.input);
  };

  const handleReset = () => {
    setCurrency(defaultPreset.currency);
    setInput(defaultPreset.input);
  };

  const updateField = <K extends keyof BiweeklyPaycheckInput>(
    key: K,
    val: BiweeklyPaycheckInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const threeCheckMonthLabel = useMemo(() => {
    if (result.threePaycheckMonthIndices.length === 0) return '—';
    return result.threePaycheckMonthIndices.map((idx) => monthNames[idx]).join(' & ');
  }, [result.threePaycheckMonthIndices, monthNames]);

  const handleCopySummary = async () => {
    const lines = [
      `${t('title')} (${currency})`,
      `${t('kpiNetBiweekly')}: ${fmtMoney(result.netBiweekly)} (${result.takeHomePct.toFixed(1)}%)`,
      `${t('kpiGrossBiweekly')}: ${fmtMoney(result.grossBiweekly)} (${fmtMoney(result.grossAnnual)}/yr)`,
      `${t('kpiTwoCheckMonth')}: ${fmtMoney(result.netTwoCheckMonth)}`,
      `${t('kpiThreeCheckMonth')}: ${fmtMoney(result.netThreeCheckMonth)} (${threeCheckMonthLabel})`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

  const handleShareLink = async () => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams();
    sp.set('cur', currency);
    sp.set('mode', input.inputMode);
    sp.set('amt', String(input.amount));
    sp.set('per', input.inputPeriod);
    sp.set('pp', String(input.payPeriodsPerYear));
    if (input.inputMode === 'hourlyOvertime') {
      sp.set('hr', String(input.hourlyRate));
      sp.set('w1', String(input.week1Hours));
      sp.set('w2', String(input.week2Hours));
    }
    sp.set('tm', input.taxMode);
    sp.set('fs', input.filingStatus);
    sp.set('st', String(input.stateTaxRatePct));
    sp.set('k4', String(input.preTax401kPct));
    sp.set('hl', String(input.preTaxHealthPerCheck));
    sp.set('fd', input.firstPaydayIso);

    const url = `${window.location.origin}${window.location.pathname}?${sp.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // ignore clipboard error
    }
  };

  const handleExportCsv = () => {
    const csv = buildBiweeklyCsv(input, result, currency, monthNames);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biweekly-paycheck-${result.calendarYear}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Allocation segments for Native SVG stacked bar
  const allocSegments = useMemo(() => {
    const gross = Math.max(result.grossBiweekly, 0.01);
    const fica = result.socialSecurityOrSocialPerCheck + result.medicarePerCheck;
    const preTax = result.preTax401kPerCheck + result.preTaxHealthPerCheck;
    const other = result.stateTaxPerCheck + result.postTaxPerCheck;
    const raw = [
      { key: 'net', label: t('allocNet'), val: result.netBiweekly, fillClass: 'fill-emerald-500 dark:fill-emerald-400', dotClass: 'bg-emerald-500' },
      { key: 'fed', label: t('allocFederal'), val: result.federalOrIncomeTaxPerCheck, fillClass: 'fill-indigo-500 dark:fill-indigo-400', dotClass: 'bg-indigo-500' },
      { key: 'fica', label: t('allocFica'), val: fica, fillClass: 'fill-amber-500 dark:fill-amber-400', dotClass: 'bg-amber-500' },
      { key: 'pre', label: t('allocPreTax'), val: preTax, fillClass: 'fill-sky-500 dark:fill-sky-400', dotClass: 'bg-sky-500' },
      { key: 'oth', label: t('allocOther'), val: other, fillClass: 'fill-rose-500 dark:fill-rose-400', dotClass: 'bg-rose-500' },
    ];
    return raw.map((seg, idx) => {
      const start = Math.min(
        100,
        raw.slice(0, idx).reduce((acc, prev) => acc + Math.max(0, (prev.val / gross) * 100), 0)
      );
      const pct = Math.max(0, Math.min(100 - start, (seg.val / gross) * 100));
      return { ...seg, pct, start };
    });
  }, [result, t]);

  // 12-Month Net Cash-Flow SVG Bar Chart geometry
  const maxMonthNet = useMemo(() => {
    const peak = Math.max(
      ...result.monthlyCalendar.map((m) => m.netTotal),
      result.netMonthlyAverage,
      100
    );
    return peak * 1.12;
  }, [result.monthlyCalendar, result.netMonthlyAverage]);

  const freqLabelMap: Record<string, string> = {
    weekly: t('freqWeekly'),
    biweekly: t('freqBiweekly'),
    biweekly27: t('freqBiweekly27'),
    semimonthly: t('freqSemimonthly'),
    austria14: t('freqAustria14'),
    monthly: t('freqMonthly'),
  };

  const currencySymbol = CURRENCY_META[currency].symbol;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/60 dark:shadow-black/30 border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header & Currency + Presets Bar */}
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-50/70 via-white to-indigo-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Wallet className="w-4 h-4 shrink-0" />
              <span>{t('subtitle')}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t('title')}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
              {t('currencyLabel')}:
            </span>
            {(['USD', 'EUR', 'CAD', 'GBP', 'CHF'] as BiweeklyCurrency[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  currency === c
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* One-Click Scenarios */}
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            {t('presetsLabel')}:
          </span>
          {(
            [
              ['us72kSingle', t('presetUs72k')],
              ['usHourlyOt', t('presetUsOt')],
              ['us110kFamily', t('presetUs110k')],
              ['es58500', t('presetEs58k')],
              ['fr65kQuebec', t('presetFr65k')],
              ['de65kEur', t('presetDe65k')],
            ] as Array<[BiweeklyPresetConfig['id'], string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id)}
              className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sidebar-Safe Responsive Layout: xl:grid-cols-12 */}
      <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT PANE: INPUTS */}
        <div className="xl:col-span-5 min-w-0 space-y-5">
          {/* Mode Switcher */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                {t('modeLabel')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['salaried', t('modeSalaried')],
                    ['hourlyOvertime', t('modeHourlyOt')],
                  ] as Array<[BiweeklyInputMode, string]>
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => updateField('inputMode', m)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                      input.inputMode === m
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {input.inputMode === 'salaried' ? (
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t('payAmountLabel')}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={input.amount === 0 ? '' : input.amount}
                        onChange={(e) => updateField('amount', Math.max(0, Number(e.target.value) || 0))}
                        className="w-full pl-9 pr-3 py-2.5 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t('payPeriodLabel')}
                    </label>
                    <select
                      value={input.inputPeriod}
                      onChange={(e) => updateField('inputPeriod', e.target.value as PayInputPeriod)}
                      className="w-full px-3 py-2.5 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    >
                      <option value="annually">{t('periodAnnually')}</option>
                      <option value="biweekly">{t('periodBiweekly')}</option>
                      <option value="semimonthly">{t('periodSemimonthly')}</option>
                      <option value="monthly">{t('periodMonthly')}</option>
                      <option value="weekly">{t('periodWeekly')}</option>
                      <option value="hourly">{t('periodHourly')}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('payPeriodsYearLabel')}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {([26, 27] as const).map((pp) => (
                      <button
                        key={pp}
                        type="button"
                        onClick={() => updateField('payPeriodsPerYear', pp)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                          input.payPeriodsPerYear === pp
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        {pp === 26 ? t('periods26') : t('periods27')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t('hoursPerWeekLabel')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      step="0.5"
                      value={input.hoursPerWeek}
                      onChange={(e) => updateField('hoursPerWeek', Math.max(1, Number(e.target.value) || 40))}
                      className="w-full px-2.5 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t('daysPerWeekLabel')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={7}
                      value={input.daysPerWeek}
                      onChange={(e) => updateField('daysPerWeek', Math.min(7, Math.max(1, Number(e.target.value) || 5)))}
                      className="w-full px-2.5 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t('unpaidWeeksLabel')}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={51}
                      value={input.unpaidWeeks}
                      onChange={(e) => updateField('unpaidWeeks', Math.min(51, Math.max(0, Number(e.target.value) || 0)))}
                      className="w-full px-2.5 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Hourly FLSA Split-Week Overtime Inputs */
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t('hourlyRateLabel')}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        min={0}
                        step="0.25"
                        value={input.hourlyRate}
                        onChange={(e) => updateField('hourlyRate', Math.max(0, Number(e.target.value) || 0))}
                        className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t('week1HoursLabel')}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={120}
                      step="0.5"
                      value={input.week1Hours}
                      onChange={(e) => updateField('week1Hours', Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t('week2HoursLabel')}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={120}
                      step="0.5"
                      value={input.week2Hours}
                      onChange={(e) => updateField('week2Hours', Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t('otThresholdLabel')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={80}
                      value={input.overtimeThreshold}
                      onChange={(e) => updateField('overtimeThreshold', Math.max(1, Number(e.target.value) || 40))}
                      className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t('otMultiplierLabel')}
                    </label>
                    <select
                      value={input.overtimeMultiplier}
                      onChange={(e) => updateField('overtimeMultiplier', Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                    >
                      <option value={1.5}>1.5×</option>
                      <option value={2.0}>2.0×</option>
                      <option value={1.25}>1.25×</option>
                    </select>
                  </div>
                </div>

                {result.flsaOvertime?.hasAveragingDiscrepancy && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">{t('flsaBannerTitle')}</div>
                      <p className="mt-0.5 leading-relaxed">
                        {t('flsaBannerText', {
                          delta: fmtMoney(result.flsaOvertime.flsaProtectionDelta),
                          correct: fmtMoney(result.flsaOvertime.correctBiweeklyGross),
                          averaged: fmtMoney(result.flsaOvertime.improperAveragedGross),
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2026 Taxes, 401(k), Health & Payday Calendar Anchor */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 space-y-3.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('taxSectionTitle')}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['us2026', t('taxModeUs2026')],
                  ['custom', t('taxModeCustom')],
                ] as Array<[TaxModelMode, string]>
              ).map(([tm, label]) => (
                <button
                  key={tm}
                  type="button"
                  onClick={() => updateField('taxMode', tm)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    input.taxMode === tm
                      ? 'bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-600 dark:border-emerald-500'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {input.taxMode === 'us2026' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('filingStatusLabel')}
                  </label>
                  <select
                    value={input.filingStatus}
                    onChange={(e) => updateField('filingStatus', e.target.value as UsFilingStatus)}
                    className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="single">{t('filingSingle')}</option>
                    <option value="marriedJoint">{t('filingMarriedJoint')}</option>
                    <option value="headOfHousehold">{t('filingHeadOfHousehold')}</option>
                  </select>
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('stateTaxLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step="0.25"
                    value={input.stateTaxRatePct}
                    onChange={(e) => updateField('stateTaxRatePct', Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('customIncomeTaxLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={65}
                    step="0.25"
                    value={input.customIncomeTaxRatePct}
                    onChange={(e) =>
                      updateField('customIncomeTaxRatePct', Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('customSocialTaxLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={45}
                    step="0.05"
                    value={input.customSocialTaxRatePct}
                    onChange={(e) =>
                      updateField('customSocialTaxRatePct', Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>
            )}

            {/* 401(k), Health, Post-tax */}
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('preTax401kLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.5"
                  value={input.preTax401kPct}
                  onChange={(e) => updateField('preTax401kPct', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('preTaxHealthLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="5"
                  value={input.preTaxHealthPerCheck}
                  onChange={(e) =>
                    updateField('preTaxHealthPerCheck', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('postTaxLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="5"
                  value={input.postTaxPerCheck}
                  onChange={(e) => updateField('postTaxPerCheck', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="space-y-1.5 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.age50Plus}
                    onChange={(e) => updateField('age50Plus', e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>{t('age50PlusLabel')}</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.benefitsDeducted24Times}
                    onChange={(e) => updateField('benefitsDeducted24Times', e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>{t('benefits24ToggleLabel')}</span>
                </label>
              </div>
            </div>

            {/* First Payday Date Picker for 2026 3-Paycheck Months */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{t('firstPaydayLabel')}</span>
              </label>
              <input
                type="date"
                value={input.firstPaydayIso}
                onChange={(e) => {
                  if (e.target.value) updateField('firstPaydayIso', e.target.value);
                }}
                className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(
                  [
                    ['2026-01-02', t('quickJan2'), 26],
                    ['2026-01-09', t('quickJan9'), 26],
                    ['2026-01-01', t('quickJan1'), 27],
                  ] as Array<[string, string, 26 | 27]>
                ).map(([iso, label, pp]) => (
                  <button
                    key={iso}
                    type="button"
                    onClick={() =>
                      setInput((prev) => ({
                        ...prev,
                        firstPaydayIso: iso,
                        payPeriodsPerYear: pp,
                      }))
                    }
                    className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                      input.firstPaydayIso === iso
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANE: RESULTS & VISUALS */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* 4 Hero KPI Cards (always grid-cols-2 for sidebar safety) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                {t('kpiNetBiweekly')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">
                {fmtMoney(result.netBiweekly)}
              </div>
              <div className="text-xs text-emerald-100/95 mt-1 font-medium">
                {t('kpiTakeHomeSub', {
                  pct: result.takeHomePct.toFixed(1),
                  tax: result.effectiveTotalTaxRatePct.toFixed(1),
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiGrossBiweekly')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {fmtMoney(result.grossBiweekly)}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium">
                {t('kpiHourlySub', {
                  hourly: fmtMoney(result.effectiveHourlyRate),
                  weekly: fmtMoney(result.grossWeekly),
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiTwoCheckMonth')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-700 dark:text-indigo-400 mt-1 tabular-nums">
                {fmtMoney(result.netTwoCheckMonth)}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium">
                {t('kpiMonthlyGapSub', { gap: fmtMoney(Math.max(0, result.monthlyGapNet)) })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {t('kpiThreeCheckMonth')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-800 dark:text-emerald-300 mt-1 tabular-nums">
                {fmtMoney(result.netThreeCheckMonth)}
              </div>
              <div className="text-xs text-emerald-800/90 dark:text-emerald-300/90 mt-1 font-semibold">
                {t('kpiBonusMonthsSub', {
                  months: threeCheckMonthLabel,
                  bonus: fmtMoney(result.annualThirdCheckBonusNet, 0),
                })}
              </div>
            </div>
          </div>

          {result.is27PaycheckCalendarYear && (
            <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed">
              {t('year27Warning', {
                year: String(result.calendarYear),
                cap27: fmtMoney(result.retirement401k.perCheckToMax27),
              })}
            </div>
          )}

          {/* Native SVG Paycheck Allocation Stacked Bar */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t('allocBarTitle')}
              </span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                {fmtMoney(result.grossBiweekly)}
              </span>
            </div>
            <svg
              viewBox="0 0 100 7"
              preserveAspectRatio="none"
              className="w-full h-4 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700"
              role="img"
              aria-label={t('allocBarTitle')}
            >
              {allocSegments.map((seg) =>
                seg.pct > 0 ? (
                  <rect
                    key={seg.key}
                    x={seg.start}
                    y={0}
                    width={seg.pct}
                    height={7}
                    className={seg.fillClass}
                  />
                ) : null
              )}
            </svg>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {allocSegments
                .filter((s) => s.val > 0)
                .map((seg) => (
                  <div key={seg.key} className="flex items-center gap-1.5">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${seg.dotClass}`}
                    />
                    <span>{seg.label}:</span>
                    <span className="font-bold tabular-nums">{fmtMoney(seg.val)}</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Native SVG 12-Month Net Cash-Flow Bar Chart */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {t('chartTitle')}
              </h3>
              <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex-wrap">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" />
                  {t('chart2CheckLegend')}
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                  {t('chart3CheckLegend')}
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 600 185"
                className="w-full h-auto min-w-[360px]"
                role="img"
                aria-label={t('chartTitle')}
              >
                {/* Horizontal gridlines */}
                {[0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = 152 - frac * 126;
                  return (
                    <g key={frac}>
                      <line
                        x1={46}
                        y1={y}
                        x2={590}
                        y2={y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="2 3"
                      />
                      <text
                        x={42}
                        y={y + 3}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 text-[9px] font-medium"
                      >
                        {fmtShortMoney(maxMonthNet * frac)}
                      </text>
                    </g>
                  );
                })}

                {/* Monthly Bars */}
                {result.monthlyCalendar.map((m, idx) => {
                  const barSlot = (590 - 52) / 12;
                  const barW = barSlot * 0.62;
                  const x = 52 + idx * barSlot + (barSlot - barW) / 2;
                  const barH = Math.max(2, (m.netTotal / maxMonthNet) * 126);
                  const y = 152 - barH;
                  return (
                    <g key={m.monthIndex}>
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={barH}
                        rx={4}
                        className={
                          m.isThreePaycheckMonth
                            ? 'fill-emerald-500 dark:fill-emerald-400'
                            : 'fill-indigo-500 dark:fill-indigo-400'
                        }
                      />
                      {m.isThreePaycheckMonth && (
                        <text
                          x={x + barW / 2}
                          y={Math.max(12, y - 5)}
                          textAnchor="middle"
                          className="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-extrabold"
                        >
                          3×
                        </text>
                      )}
                      <text
                        x={x + barW / 2}
                        y={168}
                        textAnchor="middle"
                        className="fill-slate-600 dark:fill-slate-400 text-[9.5px] font-semibold"
                      >
                        {monthNames[idx]}
                      </text>
                    </g>
                  );
                })}

                {/* Dashed Annual/12 Monthly Average Line */}
                {(() => {
                  const avgY = 152 - (result.netMonthlyAverage / maxMonthNet) * 126;
                  return (
                    <g>
                      <line
                        x1={46}
                        y1={avgY}
                        x2={590}
                        y2={avgY}
                        stroke="currentColor"
                        className="text-amber-500 dark:text-amber-400"
                        strokeWidth={1.75}
                        strokeDasharray="5 3"
                      />
                      <text
                        x={588}
                        y={Math.max(12, avgY - 4)}
                        textAnchor="end"
                        className="fill-amber-600 dark:fill-amber-400 text-[9px] font-bold"
                      >
                        {t('chartAvgLine')}: {fmtShortMoney(result.netMonthlyAverage)}
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>
          </div>

          {/* 3 Interactive Data Tabs */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="flex border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 overflow-x-auto">
              {(
                [
                  ['paystub', t('tabPaystub')],
                  ['frequencies', t('tabFrequencies')],
                  ['calendar', t('tabCalendar')],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`px-4 py-3 text-xs font-bold whitespace-nowrap transition-colors border-b-2 ${
                    activeTab === tabKey
                      ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* TAB 1: PAYSTUB & 2026 401(K) CAP */}
            {activeTab === 'paystub' && (
              <div className="p-4 space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                        <th className="text-left py-2 font-bold">{t('stubColItem')}</th>
                        <th className="text-right py-2 font-bold">{t('stubColPerCheck')}</th>
                        <th className="text-right py-2 font-bold">{t('stubColAnnual')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      <tr className="font-bold text-slate-900 dark:text-white">
                        <td className="py-2">{t('stubGross')}</td>
                        <td className="py-2 text-right tabular-nums">{fmtMoney(result.grossBiweekly)}</td>
                        <td className="py-2 text-right tabular-nums">{fmtMoney(result.grossAnnual)}</td>
                      </tr>
                      {result.preTax401kPerCheck > 0 && (
                        <tr className="text-sky-700 dark:text-sky-400">
                          <td className="py-2">{t('stub401k')}</td>
                          <td className="py-2 text-right tabular-nums">-{fmtMoney(result.preTax401kPerCheck)}</td>
                          <td className="py-2 text-right tabular-nums">
                            -{fmtMoney(result.retirement401k.annualContribution)}
                          </td>
                        </tr>
                      )}
                      {result.preTaxHealthPerCheck > 0 && (
                        <tr className="text-sky-700 dark:text-sky-400">
                          <td className="py-2">{t('stubHealth')}</td>
                          <td className="py-2 text-right tabular-nums">-{fmtMoney(result.preTaxHealthPerCheck)}</td>
                          <td className="py-2 text-right tabular-nums">
                            -
                            {fmtMoney(
                              result.preTaxHealthPerCheck *
                                (input.benefitsDeducted24Times ? 24 : input.payPeriodsPerYear)
                            )}
                          </td>
                        </tr>
                      )}
                      <tr className="text-slate-700 dark:text-slate-300">
                        <td className="py-2">{t('stubFederal')}</td>
                        <td className="py-2 text-right tabular-nums">
                          -{fmtMoney(result.federalOrIncomeTaxPerCheck)}
                        </td>
                        <td className="py-2 text-right tabular-nums">
                          -{fmtMoney(result.federalOrIncomeTaxPerCheck * input.payPeriodsPerYear)}
                        </td>
                      </tr>
                      <tr className="text-slate-700 dark:text-slate-300">
                        <td className="py-2">{t('stubSocial')}</td>
                        <td className="py-2 text-right tabular-nums">
                          -{fmtMoney(result.socialSecurityOrSocialPerCheck)}
                        </td>
                        <td className="py-2 text-right tabular-nums">
                          -{fmtMoney(result.socialSecurityOrSocialPerCheck * input.payPeriodsPerYear)}
                        </td>
                      </tr>
                      {result.medicarePerCheck > 0 && (
                        <tr className="text-slate-700 dark:text-slate-300">
                          <td className="py-2">{t('stubMedicare')}</td>
                          <td className="py-2 text-right tabular-nums">-{fmtMoney(result.medicarePerCheck)}</td>
                          <td className="py-2 text-right tabular-nums">
                            -{fmtMoney(result.medicarePerCheck * input.payPeriodsPerYear)}
                          </td>
                        </tr>
                      )}
                      {result.stateTaxPerCheck > 0 && (
                        <tr className="text-slate-700 dark:text-slate-300">
                          <td className="py-2">{t('stubState')}</td>
                          <td className="py-2 text-right tabular-nums">-{fmtMoney(result.stateTaxPerCheck)}</td>
                          <td className="py-2 text-right tabular-nums">
                            -{fmtMoney(result.stateTaxPerCheck * input.payPeriodsPerYear)}
                          </td>
                        </tr>
                      )}
                      {result.postTaxPerCheck > 0 && (
                        <tr className="text-rose-600 dark:text-rose-400">
                          <td className="py-2">{t('stubPostTax')}</td>
                          <td className="py-2 text-right tabular-nums">-{fmtMoney(result.postTaxPerCheck)}</td>
                          <td className="py-2 text-right tabular-nums">
                            -{fmtMoney(result.postTaxPerCheck * input.payPeriodsPerYear)}
                          </td>
                        </tr>
                      )}
                      <tr className="font-extrabold text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20">
                        <td className="py-2.5 pl-1">{t('stubNet')}</td>
                        <td className="py-2.5 text-right tabular-nums">{fmtMoney(result.netBiweekly)}</td>
                        <td className="py-2.5 pr-1 text-right tabular-nums">{fmtMoney(result.netAnnual)}</td>
                      </tr>
                      {input.benefitsDeducted24Times && input.preTaxHealthPerCheck > 0 && (
                        <tr className="font-bold text-teal-700 dark:text-teal-300">
                          <td className="py-2 pl-1">{t('stubThirdCheckBoost')}</td>
                          <td className="py-2 text-right tabular-nums">
                            {fmtMoney(result.thirdCheckNetBiweekly)}
                          </td>
                          <td className="py-2 pr-1 text-right tabular-nums">
                            +{fmtMoney(result.thirdCheckNetBiweekly - result.netBiweekly)}/check
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* 2026 401(k) Cap Tracker */}
                <div className="p-3.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-sky-900 dark:text-sky-200">{t('cap401kTitle')}</span>
                    <span className="font-extrabold text-sky-700 dark:text-sky-300 tabular-nums">
                      {result.retirement401k.utilizationPct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-sky-200 dark:bg-sky-900 overflow-hidden">
                    <div
                      className="h-full bg-sky-600 dark:bg-sky-400 rounded-full transition-all"
                      style={{ width: `${result.retirement401k.utilizationPct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-sky-800 dark:text-sky-300 flex flex-wrap justify-between gap-2">
                    <span>
                      {t('cap401kSubtitle', {
                        cap: fmtMoney(result.retirement401k.annualCap, 0),
                        room: fmtMoney(result.retirement401k.remainingRoom, 0),
                      })}
                    </span>
                    <span className="font-semibold">
                      {t('cap401kMax26', { val: fmtMoney(result.retirement401k.perCheckToMax26) })} ·{' '}
                      {t('cap401kMax27', { val: fmtMoney(result.retirement401k.perCheckToMax27) })}
                    </span>
                  </div>
                  {result.retirement401k.exceedsCap && (
                    <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      {t('cap401kOverNote')}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: 6 PAY FREQUENCIES */}
            {activeTab === 'frequencies' && (
              <div className="p-4 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                      <th className="text-left py-2 font-bold">{t('freqColSchedule')}</th>
                      <th className="text-right py-2 font-bold">{t('freqColChecks')}</th>
                      <th className="text-right py-2 font-bold">{t('freqColGross')}</th>
                      <th className="text-right py-2 font-bold">{t('freqColNet')}</th>
                      <th className="text-right py-2 font-bold">{t('freqColMonthly')}</th>
                      <th className="text-right py-2 font-bold">{t('freqColDiff')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.frequencyComparison.map((row) => {
                      const isCurrent =
                        (row.id === 'biweekly' && input.payPeriodsPerYear === 26) ||
                        (row.id === 'biweekly27' && input.payPeriodsPerYear === 27);
                      return (
                        <tr
                          key={row.id}
                          className={
                            isCurrent
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-bold text-slate-900 dark:text-white'
                              : 'text-slate-700 dark:text-slate-300'
                          }
                        >
                          <td className="py-2.5 pr-2">{freqLabelMap[row.id] ?? row.id}</td>
                          <td className="py-2.5 text-right tabular-nums">{row.periodsPerYear}</td>
                          <td className="py-2.5 text-right tabular-nums">{fmtMoney(row.grossPerCheck)}</td>
                          <td className="py-2.5 text-right tabular-nums text-emerald-700 dark:text-emerald-400">
                            {fmtMoney(row.netPerCheck)}
                          </td>
                          <td className="py-2.5 text-right tabular-nums">{fmtMoney(row.typicalMonthlyNet)}</td>
                          <td className="py-2.5 text-right tabular-nums">
                            {row.diffVsBiweeklyPct >= 0 ? '+' : ''}
                            {row.diffVsBiweeklyPct.toFixed(2)}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 3: 2026 12-MONTH PAYDAY CALENDAR */}
            {activeTab === 'calendar' && (
              <div className="p-4 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                      <th className="text-left py-2 font-bold">{t('calColMonth')}</th>
                      <th className="text-center py-2 font-bold">{t('calColCount')}</th>
                      <th className="text-left py-2 font-bold">{t('calColDates')}</th>
                      <th className="text-right py-2 font-bold">{t('calColGross')}</th>
                      <th className="text-right py-2 font-bold">{t('calColNet')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.monthlyCalendar.map((m) => (
                      <tr
                        key={m.monthIndex}
                        className={
                          m.isThreePaycheckMonth
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-semibold text-slate-900 dark:text-white'
                            : 'text-slate-700 dark:text-slate-300'
                        }
                      >
                        <td className="py-2 font-bold">{monthNames[m.monthIndex]}</td>
                        <td className="py-2 text-center">
                          {m.isThreePaycheckMonth ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white">
                              {t('calBonusBadge')}
                            </span>
                          ) : (
                            <span className="tabular-nums">{m.paycheckCount}×</span>
                          )}
                        </td>
                        <td className="py-2 text-[11px] font-mono text-slate-600 dark:text-slate-400">
                          {m.paydays.map((d) => d.slice(5)).join(', ')}
                        </td>
                        <td className="py-2 text-right tabular-nums">{fmtMoney(m.grossTotal)}</td>
                        <td className="py-2 text-right tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                          {fmtMoney(m.netTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Utility Action Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {copiedSummary ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSummary ? t('actionCopied') : t('actionCopy')}
            </button>
            <button
              type="button"
              onClick={handleShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {copiedShare ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
              {copiedShare ? t('actionShared') : t('actionShare')}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {t('actionCsv')}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              {t('actionPrint')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t('actionReset')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
