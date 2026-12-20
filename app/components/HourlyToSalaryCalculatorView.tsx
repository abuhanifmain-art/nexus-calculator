'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  AlertCircle,
  Briefcase,
  Check,
  Clock,
  Copy,
  Download,
  Printer,
  RotateCcw,
  Scale,
  Share2,
  Sparkles,
} from 'lucide-react';
import type { CalculatorDef } from '@/lib/types';
import type { UsFilingStatus } from '@/lib/utils/biweeklyPaycheckEngine';
import {
  buildHourlyToSalaryCsv,
  calculateHourlyToSalary,
  HOURLY_PRESETS,
  type HourlyCurrency,
  type HourlyPresetConfig,
  type HourlyTaxMode,
  type HourlyToSalaryInput,
} from '@/lib/utils/hourlyToSalaryEngine';

interface HourlyToSalaryCalculatorViewProps {
  calcDef?: CalculatorDef;
}

const CURRENCY_META: Record<HourlyCurrency, { symbol: string }> = {
  USD: { symbol: '$' },
  EUR: { symbol: '€' },
  GBP: { symbol: '£' },
  CAD: { symbol: 'CA$' },
  CHF: { symbol: 'CHF ' },
};

function getDefaultPresetForLocale(locale: string): HourlyPresetConfig {
  if (locale === 'es') return HOURLY_PRESETS.es1850Full;
  if (locale === 'fr') return HOURLY_PRESETS.fr2250_39h;
  if (locale === 'de') return HOURLY_PRESETS.de24Full;
  return HOURLY_PRESETS.us30FullTime;
}

export function HourlyToSalaryCalculatorView({ calcDef }: HourlyToSalaryCalculatorViewProps) {
  void calcDef;
  const t = useTranslations('HourlyToSalaryCalculator');
  const locale = useLocale();

  const defaultPreset = useMemo(() => getDefaultPresetForLocale(locale), [locale]);
  const [currency, setCurrency] = useState<HourlyCurrency>(defaultPreset.currency);
  const [input, setInput] = useState<HourlyToSalaryInput>(defaultPreset.input);
  const [activeTab, setActiveTab] = useState<'periods' | 'offer' | 'matrix'>('periods');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // Hydrate optional share link query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (!sp.has('hr')) return;

    const c = sp.get('cur') as HourlyCurrency | null;
    if (c && c in CURRENCY_META) setCurrency(c);

    setInput((prev) => {
      const next = { ...prev };
      const num = (k: string) => {
        const v = Number(sp.get(k));
        return sp.has(k) && Number.isFinite(v) && v >= 0 ? v : null;
      };
      const hr = num('hr'); if (hr !== null) next.hourlyWage = hr;
      const hw = num('hw'); if (hw !== null && hw >= 1) next.hoursPerWeek = hw;
      const dw = num('dw'); if (dw !== null && dw >= 1) next.daysPerWeek = Math.min(7, dw);
      const uw = num('uw'); if (uw !== null) next.unpaidWeeks = Math.min(51, uw);
      const ot = num('ot'); if (ot !== null) next.overtimeHoursPerWeek = ot;
      const om = num('om'); if (om !== null && om >= 1) next.overtimeMultiplier = om;
      const bn = num('bn'); if (bn !== null) next.annualBonus = bn;
      const up = num('up'); if (up !== null) next.upliftPct = up;
      const tm = sp.get('tm');
      if (tm === 'us2026' || tm === 'custom') next.taxMode = tm;
      const fs = sp.get('fs') as UsFilingStatus | null;
      if (fs && ['single', 'marriedJoint', 'headOfHousehold'].includes(fs)) next.filingStatus = fs;
      const st = num('st'); if (st !== null) next.stateTaxRatePct = st;
      const k4 = num('k4'); if (k4 !== null) next.preTax401kPct = k4;
      const cs = num('cs'); if (cs !== null) next.competingAnnualSalary = cs;
      return next;
    });
  }, []);

  const result = useMemo(() => calculateHourlyToSalary(input), [input]);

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

  const fmtShort = useCallback(
    (val: number) => {
      const safe = Number.isFinite(val) ? val : 0;
      const sym = CURRENCY_META[currency].symbol;
      if (Math.abs(safe) >= 1000) return `${sym}${(safe / 1000).toFixed(1)}k`;
      return `${sym}${Math.round(safe)}`;
    },
    [currency]
  );

  const updateField = <K extends keyof HourlyToSalaryInput>(
    key: K,
    val: HourlyToSalaryInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (id: HourlyPresetConfig['id']) => {
    const p = HOURLY_PRESETS[id];
    setCurrency(p.currency);
    setInput(p.input);
  };

  const handleReset = () => {
    setCurrency(defaultPreset.currency);
    setInput(defaultPreset.input);
  };

  const handleCopySummary = async () => {
    const lines = [
      `${t('title')} (${currency})`,
      `${t('hourlyWageLabel')}: ${fmtMoney(input.hourlyWage)}/hr (${input.hoursPerWeek}h/wk · ${result.paidWeeksPerYear} wks)`,
      `${t('kpiAnnualGross')}: ${fmtMoney(result.annualGross)} | ${t('kpiAnnualNet')}: ${fmtMoney(result.annualNet)}`,
      `${t('kpiMonthlyGross')}: ${fmtMoney(result.monthlyGross12)} | Biweekly: ${fmtMoney(result.biweeklyGross)}`,
      `${t('kpiFreelanceRate')}: ${fmtMoney(result.freelanceEquivalency.requiredBillableHourlyRate)}/hr`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore restricted clipboard
    }
  };

  const handleShareLink = async () => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams();
    sp.set('cur', currency);
    sp.set('hr', String(input.hourlyWage));
    sp.set('hw', String(input.hoursPerWeek));
    sp.set('dw', String(input.daysPerWeek));
    if (input.unpaidWeeks > 0) sp.set('uw', String(input.unpaidWeeks));
    if (input.overtimeHoursPerWeek > 0) {
      sp.set('ot', String(input.overtimeHoursPerWeek));
      sp.set('om', String(input.overtimeMultiplier));
    }
    if (input.annualBonus > 0) sp.set('bn', String(input.annualBonus));
    if (input.upliftPct > 0) sp.set('up', String(input.upliftPct));
    sp.set('tm', input.taxMode);
    sp.set('fs', input.filingStatus);
    sp.set('st', String(input.stateTaxRatePct));
    sp.set('k4', String(input.preTax401kPct));
    sp.set('cs', String(input.competingAnnualSalary));

    const url = `${window.location.origin}${window.location.pathname}?${sp.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleExportCsv = () => {
    const csv = buildHourlyToSalaryCsv(input, result, currency);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hourly-to-salary-${input.hourlyWage}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Stacked Allocation Bar geometry
  const allocSegments = useMemo(() => {
    const gross = Math.max(result.annualGross, 0.01);
    const fica = result.socialSecurityAnnual + result.medicareAnnual;
    const raw = [
      { key: 'net', label: t('allocNet'), val: result.annualNet, color: '#10b981' },
      { key: 'fed', label: t('allocFederal'), val: result.federalOrIncomeTaxAnnual, color: '#6366f1' },
      { key: 'fica', label: t('allocFica'), val: fica, color: '#f59e0b' },
      { key: 'pre', label: t('allocPreTax'), val: result.preTax401kAnnual, color: '#0ea5e9' },
      { key: 'st', label: t('allocState'), val: result.stateTaxAnnual, color: '#f43f5e' },
    ];
    let acc = 0;
    return raw.map((seg) => {
      const pct = Math.max(0, Math.min(100 - acc, (seg.val / gross) * 100));
      const start = acc;
      acc += pct;
      return { ...seg, pct, start };
    });
  }, [result, t]);

  // 4-Bar Annual Gross Comparison SVG Data
  const compBars = useMemo(() => {
    const base52 = input.hourlyWage * input.hoursPerWeek * 52;
    const unpaid48 = input.hourlyWage * input.hoursPerWeek * 48;
    const items = [
      { key: 'full52', label: t('barFull52'), val: base52, color: '#6366f1' },
      { key: 'unpaid48', label: t('barUnpaid48'), val: unpaid48, color: '#94a3b8' },
      { key: 'current', label: t('barCurrent'), val: result.annualGross, color: '#10b981' },
      { key: 'offer', label: t('barOffer'), val: input.competingAnnualSalary, color: '#f59e0b' },
    ];
    const maxV = Math.max(...items.map((i) => i.val), 100) * 1.15;
    return { items, maxV };
  }, [input.hourlyWage, input.hoursPerWeek, input.competingAnnualSalary, result.annualGross, t]);

  const sym = CURRENCY_META[currency].symbol;

  const periodLabels: Record<string, string> = {
    annual: t('pAnnual'),
    monthly12: t('pMonthly12'),
    monthly13: t('pMonthly13'),
    monthly14: t('pMonthly14'),
    semimonthly24: t('pSemimonthly24'),
    biweekly26: t('pBiweekly26'),
    weekly: t('pWeekly'),
    daily: t('pDaily'),
    hourly: t('pHourly'),
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/60 dark:shadow-black/30 border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header & Currency + Presets */}
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-indigo-50/70 via-white to-emerald-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Clock className="w-4 h-4 shrink-0" />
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
            {(['USD', 'EUR', 'GBP', 'CAD', 'CHF'] as HourlyCurrency[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  currency === c
                    ? 'bg-indigo-600 text-white shadow-sm'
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
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            {t('presetsLabel')}:
          </span>
          {(
            [
              ['us30FullTime', t('presetUs30')],
              ['us30UnpaidPto', t('presetUsUnpaid')],
              ['us30OtVsOffer', t('presetUsOt')],
              ['es1850Full', t('presetEs1850')],
              ['fr2250_39h', t('presetFr39h')],
              ['de24Full', t('presetDe24')],
              ['deMinWage2026', t('presetDeMin')],
            ] as Array<[HourlyPresetConfig['id'], string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id)}
              className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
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
          {/* Section 1: Hourly Wage, Workweek & Overtime */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 space-y-3.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('wageSectionTitle')}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('hourlyWageLabel')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="0.25"
                    value={input.hourlyWage === 0 ? '' : input.hourlyWage}
                    onChange={(e) => updateField('hourlyWage', Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-bold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('hoursPerWeekLabel')}
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  step="0.5"
                  value={input.hoursPerWeek}
                  onChange={(e) => updateField('hoursPerWeek', Math.max(1, Number(e.target.value) || 40))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            {/* Regional Standard Workweek Chips */}
            <div>
              <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                {t('quickWeekChipsLabel')}:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[35, 37.5, 38.5, 40, 42].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => updateField('hoursPerWeek', h)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                      Math.abs(input.hoursPerWeek - h) < 0.01
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('daysPerWeekLabel')}
                </label>
                <input
                  type="number"
                  min={1}
                  max={7}
                  value={input.daysPerWeek}
                  onChange={(e) => updateField('daysPerWeek', Math.min(7, Math.max(1, Number(e.target.value) || 5)))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('unpaidWeeksLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={51}
                  value={input.unpaidWeeks}
                  onChange={(e) => updateField('unpaidWeeks', Math.min(51, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('otHoursLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  step="0.5"
                  value={input.overtimeHoursPerWeek}
                  onChange={(e) => updateField('overtimeHoursPerWeek', Math.max(0, Number(e.target.value) || 0))}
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
                  <option value={1.5}>1.5× (FLSA / +50%)</option>
                  <option value={1.25}>1.25× (FR 39h / +25%)</option>
                  <option value={2.0}>2.0× (Double Time)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('annualBonusLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="250"
                  value={input.annualBonus}
                  onChange={(e) => updateField('annualBonus', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('upliftPctLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step="1"
                  value={input.upliftPct}
                  onChange={(e) => updateField('upliftPct', Math.min(50, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* Section 2: 2026 Tax & Retirement */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('taxSectionTitle')}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['us2026', t('taxModeUs2026')],
                  ['custom', t('taxModeCustom')],
                ] as Array<[HourlyTaxMode, string]>
              ).map(([tm, label]) => (
                <button
                  key={tm}
                  type="button"
                  onClick={() => updateField('taxMode', tm)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    input.taxMode === tm
                      ? 'bg-slate-900 dark:bg-indigo-600 text-white border-slate-900 dark:border-indigo-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {input.taxMode === 'us2026' ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('filingStatusLabel')}
                  </label>
                  <select
                    value={input.filingStatus}
                    onChange={(e) => updateField('filingStatus', e.target.value as UsFilingStatus)}
                    className="w-full px-2.5 py-2 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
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
                    onChange={(e) => updateField('customIncomeTaxRatePct', Math.max(0, Number(e.target.value) || 0))}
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
                    step="0.1"
                    value={input.customSocialTaxRatePct}
                    onChange={(e) => updateField('customSocialTaxRatePct', Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>
            )}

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
                  {t('competingSalaryLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="1000"
                  value={input.competingAnnualSalary}
                  onChange={(e) => updateField('competingAnnualSalary', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* Section 3: W-2 Benefits & 1099 Freelance Assumptions */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('offerSectionTitle')}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('empHealthLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="500"
                  value={input.employerHealthAnnual}
                  onChange={(e) => updateField('employerHealthAnnual', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('empMatchLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  step="0.5"
                  value={input.employer401kMatchPct}
                  onChange={(e) => updateField('employer401kMatchPct', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="min-w-0">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('flUnpaidLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={26}
                  value={input.freelanceUnpaidWeeks}
                  onChange={(e) => updateField('freelanceUnpaidWeeks', Math.min(26, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('flNonBillLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  step="5"
                  value={input.freelanceNonBillablePct}
                  onChange={(e) => updateField('freelanceNonBillablePct', Math.min(60, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('flOverheadLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="500"
                  value={input.freelanceOverheadAnnual}
                  onChange={(e) => updateField('freelanceOverheadAnnual', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANE: RESULTS & VISUALS */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* 4 Hero KPI Cards (grid-cols-2 for sidebar safety) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-700 text-white shadow-md">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-100">
                {t('kpiAnnualGross')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">
                {fmtMoney(result.annualGross, 0)}
              </div>
              <div className="text-xs text-indigo-100/95 mt-1 font-medium">
                {t('kpiPaidHoursSub', {
                  hours: Math.round(result.totalPaidHoursPerYear).toLocaleString(),
                  moHrs: result.paidHoursPerMonthAvg.toFixed(2),
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {t('kpiAnnualNet')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-800 dark:text-emerald-300 mt-1 tabular-nums">
                {fmtMoney(result.annualNet, 0)}
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300/90 mt-1 font-medium">
                {t('kpiTakeHomeSub', {
                  pct: result.takeHomePct.toFixed(1),
                  tax: result.effectiveTaxRatePct.toFixed(1),
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiMonthlyGross')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {fmtMoney(result.monthlyGross12)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 font-medium">
                {t('kpiBiweeklySub', {
                  biw: fmtMoney(result.biweeklyGross, 0),
                  wk: fmtMoney(result.weeklyGross, 0),
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                {t('kpiFreelanceRate')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-amber-900 dark:text-amber-200 mt-1 tabular-nums">
                {fmtMoney(result.freelanceEquivalency.requiredBillableHourlyRate)}/hr
              </div>
              <div className="text-[11px] text-amber-800/90 dark:text-amber-300/90 mt-1 font-semibold">
                {t('kpiFreelanceSub', {
                  mult: result.freelanceEquivalency.multiplierVsW2Hourly.toFixed(2),
                  hrs: Math.round(result.freelanceEquivalency.billableHoursPerYear).toLocaleString(),
                })}
              </div>
            </div>
          </div>

          {/* Contextual Alert Banners */}
          {input.unpaidWeeks > 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                {t('unpaidBanner', {
                  weeks: input.unpaidWeeks,
                  loss: fmtMoney(result.unpaidLeaveLossAnnual, 0),
                  pct: result.unpaidLeaveLossPct.toFixed(2),
                  eff: fmtMoney(result.effective52WeekHourlyRate),
                })}
              </span>
            </div>
          )}

          {input.competingAnnualSalary > 0 && (
            <div
              className={`p-3 rounded-2xl border text-xs font-semibold flex items-start gap-2 ${
                result.offerComparison.hourlyWins
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200'
                  : 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/70 text-indigo-900 dark:text-indigo-200'
              }`}
            >
              <Scale className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {result.offerComparison.hourlyWins
                  ? t('offerWinHourly', {
                      hourly: fmtMoney(result.offerComparison.hourlyTotalCompGross, 0),
                      salary: fmtMoney(result.offerComparison.salariedTotalCompGross, 0),
                      diff: fmtMoney(Math.abs(result.offerComparison.annualDiffGross), 0),
                      salHr: fmtMoney(result.offerComparison.hourlyEquivalentOfSalaried),
                    })
                  : t('offerWinSalary', {
                      salary: fmtMoney(result.offerComparison.salariedTotalCompGross, 0),
                      hourly: fmtMoney(result.offerComparison.hourlyTotalCompGross, 0),
                      diff: fmtMoney(Math.abs(result.offerComparison.annualDiffGross), 0),
                      salHr: fmtMoney(result.offerComparison.hourlyEquivalentOfSalaried),
                    })}
              </span>
            </div>
          )}

          {/* Native SVG Annual Gross-to-Net Allocation Bar */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t('allocBarTitle')}
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                {fmtMoney(result.annualGross, 0)}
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
                  <rect key={seg.key} x={seg.start} y={0} width={seg.pct} height={7} fill={seg.color} />
                ) : null
              )}
            </svg>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {allocSegments
                .filter((s) => s.val > 0)
                .map((seg) => (
                  <div key={seg.key} className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span>{seg.label}:</span>
                    <span className="font-bold tabular-nums">{fmtMoney(seg.val, 0)}</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Native SVG 4-Bar Scenario Comparison Chart */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 mb-3">
              {t('compChartTitle')}
            </h3>
            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 560 175"
                className="w-full h-auto min-w-[340px]"
                role="img"
                aria-label={t('compChartTitle')}
              >
                {[0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = 142 - frac * 116;
                  return (
                    <g key={frac}>
                      <line
                        x1={48}
                        y1={y}
                        x2={548}
                        y2={y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="2 3"
                      />
                      <text
                        x={44}
                        y={y + 3}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 text-[9px] font-medium"
                      >
                        {fmtShort(compBars.maxV * frac)}
                      </text>
                    </g>
                  );
                })}
                {compBars.items.map((item, idx) => {
                  const slot = (548 - 58) / 4;
                  const barW = slot * 0.52;
                  const x = 58 + idx * slot + (slot - barW) / 2;
                  const barH = Math.max(2, (item.val / compBars.maxV) * 116);
                  const y = 142 - barH;
                  return (
                    <g key={item.key}>
                      <rect x={x} y={y} width={barW} height={barH} rx={6} fill={item.color} />
                      <text
                        x={x + barW / 2}
                        y={Math.max(12, y - 5)}
                        textAnchor="middle"
                        className="fill-slate-700 dark:fill-slate-200 text-[10px] font-extrabold"
                      >
                        {fmtShort(item.val)}
                      </text>
                      <text
                        x={x + barW / 2}
                        y={160}
                        textAnchor="middle"
                        className="fill-slate-600 dark:fill-slate-400 text-[10px] font-semibold"
                      >
                        {item.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* 3 Interactive Data Tabs */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="flex border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 overflow-x-auto">
              {(
                [
                  ['periods', t('tabPeriods')],
                  ['offer', t('tabOffer1099')],
                  ['matrix', t('tabMatrix')],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`px-4 py-3 text-xs font-bold whitespace-nowrap transition-colors border-b-2 ${
                    activeTab === tabKey
                      ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400 bg-white dark:bg-slate-900'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* TAB 1: ALL 9 PAY PERIODS */}
            {activeTab === 'periods' && (
              <div className="p-4 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                      <th className="text-left py-2 font-bold">{t('perColCadence')}</th>
                      <th className="text-right py-2 font-bold">{t('perColGross')}</th>
                      <th className="text-right py-2 font-bold">{t('perColNet')}</th>
                      <th className="text-right py-2 font-bold">{t('perColCount')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.periodBreakdown.map((row) => (
                      <tr
                        key={row.id}
                        className={
                          row.id === 'annual' || row.id === 'monthly12'
                            ? 'bg-indigo-50/50 dark:bg-indigo-950/20 font-bold text-slate-900 dark:text-white'
                            : 'text-slate-700 dark:text-slate-300'
                        }
                      >
                        <td className="py-2.5 pr-2">{periodLabels[row.id] ?? row.id}</td>
                        <td className="py-2.5 text-right tabular-nums">{fmtMoney(row.gross)}</td>
                        <td className="py-2.5 text-right tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                          {fmtMoney(row.net)}
                        </td>
                        <td className="py-2.5 text-right tabular-nums text-slate-500 dark:text-slate-400">
                          {Math.round(row.periodsPerYear).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 2: OFFER COMPARATOR & 1099 FREELANCE */}
            {activeTab === 'offer' && (
              <div className="p-4 space-y-4">
                <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 dark:text-indigo-200">
                    <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>{t('offerBoxTitle')}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('offerHourlyTotal')}</div>
                      <div className="font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {fmtMoney(result.offerComparison.hourlyTotalCompGross, 0)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('offerSalariedTotal')}</div>
                      <div className="font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {fmtMoney(result.offerComparison.salariedTotalCompGross, 0)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('offerSalariedHourlyEq')}</div>
                      <div className="font-extrabold text-indigo-700 dark:text-indigo-400 tabular-nums mt-0.5">
                        {fmtMoney(result.offerComparison.hourlyEquivalentOfSalaried)}/hr
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2.5">
                  <div className="text-xs font-bold text-amber-900 dark:text-amber-200">{t('flBoxTitle')}</div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-100 dark:border-amber-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('flTargetRev')}</div>
                      <div className="font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {fmtMoney(result.freelanceEquivalency.targetAnnualGrossRevenue, 0)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-100 dark:border-amber-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('flEmpBurden')}</div>
                      <div className="font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {fmtMoney(result.freelanceEquivalency.employerFicaAndBenefitsValue, 0)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-100 dark:border-amber-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('flBillableHrs')}</div>
                      <div className="font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {Math.round(result.freelanceEquivalency.billableHoursPerYear).toLocaleString()} h
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-100 dark:border-amber-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('flReqRate')}</div>
                      <div className="font-extrabold text-amber-700 dark:text-amber-300 tabular-nums mt-0.5">
                        {fmtMoney(result.freelanceEquivalency.requiredBillableHourlyRate)}/hr (
                        {result.freelanceEquivalency.multiplierVsW2Hourly.toFixed(2)}×)
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: WAGE MATRIX & 2026 DE MINIJOB CAP */}
            {activeTab === 'matrix' && (
              <div className="p-4 space-y-4">
                <div className="p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 text-xs text-sky-900 dark:text-sky-200">
                  <div className="font-bold">{t('minijobTitle')}</div>
                  <p className="mt-0.5">
                    {t('minijobBody', {
                      wage: fmtMoney(input.hourlyWage),
                      moHrs: result.minijobMaxMonthlyHours.toFixed(2),
                      wkHrs: result.minijobMaxWeeklyHours.toFixed(2),
                    })}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                        <th className="text-left py-2 font-bold">{t('matColWage')}</th>
                        <th className="text-right py-2 font-bold">{t('matColWeekly')}</th>
                        <th className="text-right py-2 font-bold">{t('matColMonthly')}</th>
                        <th className="text-right py-2 font-bold">{t('matCol52w')}</th>
                        <th className="text-right py-2 font-bold">{t('matCol48w')}</th>
                        <th className="text-right py-2 font-bold">{t('matCol35h')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {result.wageMatrix.map((row) => (
                        <tr
                          key={row.hourlyWage}
                          className={
                            row.isCurrent
                              ? 'bg-indigo-50/70 dark:bg-indigo-950/30 font-bold text-slate-900 dark:text-white'
                              : 'text-slate-700 dark:text-slate-300'
                          }
                        >
                          <td className="py-2 tabular-nums font-bold">{fmtMoney(row.hourlyWage)}</td>
                          <td className="py-2 text-right tabular-nums">{fmtMoney(row.weekly40h, 0)}</td>
                          <td className="py-2 text-right tabular-nums">{fmtMoney(row.monthly12, 0)}</td>
                          <td className="py-2 text-right tabular-nums font-semibold text-indigo-700 dark:text-indigo-400">
                            {fmtMoney(row.annual52Weeks, 0)}
                          </td>
                          <td className="py-2 text-right tabular-nums">{fmtMoney(row.annual48Weeks, 0)}</td>
                          <td className="py-2 text-right tabular-nums">{fmtMoney(row.annual35h52Weeks, 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Action Bar */}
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
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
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
