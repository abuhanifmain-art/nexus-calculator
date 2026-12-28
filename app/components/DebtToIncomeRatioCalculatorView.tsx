'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_DTI_PRESETS,
  calculateDti,
  exportDtiCsv,
  localeToDtiRegion,
  type DtiDebtLineItem,
  type DtiInput,
  type DtiLineItem,
  type DtiMode,
  type DtiProgramStatus,
  type DtiRegionCode,
} from '@/lib/utils/dtiEngine';
import {
  Gauge,
  ShieldCheck,
  Wrench,
  PieChart as PieChartIcon,
  Download,
  Share2,
  Check,
  RotateCcw,
  Plus,
  Trash2,
  Home,
  CreditCard,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

const INTL_LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
};

function parseNonNeg(raw: string, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function clonePreset(region: DtiRegionCode): DtiInput {
  const base = REGIONAL_DTI_PRESETS[region].input;
  return {
    ...base,
    incomes: base.incomes.map((i) => ({ ...i })),
    debts: base.debts.map((d) => ({ ...d })),
  };
}

export function DebtToIncomeRatioCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('DebtToIncomeCalculator');
  const defaultRegion = localeToDtiRegion(locale);

  const [input, setInput] = useState<DtiInput>(() => clonePreset(defaultRegion));
  const [mode, setMode] = useState<DtiMode>('ratio');
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('reg') && !params.has('tgt') && !params.has('rate')) return;
    const regParam = params.get('reg') as DtiRegionCode | null;
    const base =
      regParam && regParam in REGIONAL_DTI_PRESETS
        ? clonePreset(regParam)
        : clonePreset(defaultRegion);

    const next: DtiInput = {
      ...base,
      targetBackEndDtiPct: params.has('tgt')
        ? parseNonNeg(params.get('tgt')!, base.targetBackEndDtiPct)
        : base.targetBackEndDtiPct,
      benchmarkMortgageRatePct: params.has('rate')
        ? parseNonNeg(params.get('rate')!, base.benchmarkMortgageRatePct)
        : base.benchmarkMortgageRatePct,
      benchmarkTermYears: params.has('term')
        ? parseNonNeg(params.get('term')!, base.benchmarkTermYears)
        : base.benchmarkTermYears,
    };

    const m = params.get('m') as DtiMode | null;
    if (m === 'ratio' || m === 'programs' || m === 'fix' || m === 'allocation') {
      setMode(m);
    }
    setInput(next);
  }, [defaultRegion]);

  const intlLocale = INTL_LOCALE_MAP[locale] || 'en-US';
  const currencySymbol = input.currency === 'EUR' ? '€' : '$';

  const fmtMoney = useCallback(
    (val: number) =>
      new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: input.currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale, input.currency]
  );

  const fmtPct = useCallback(
    (val: number, decimals = 1) =>
      `${new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0)}%`,
    [intlLocale]
  );

  const result = useMemo(() => calculateDti(input), [input]);

  const selectRegion = (region: DtiRegionCode) => {
    setInput(clonePreset(region));
  };

  const updateField = <K extends keyof DtiInput>(key: K, val: DtiInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const updateIncome = (id: string, patch: Partial<DtiLineItem>) => {
    setInput((prev) => ({
      ...prev,
      incomes: prev.incomes.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    }));
  };

  const addIncome = () => {
    if (input.incomes.length >= 6) return;
    const idx = input.incomes.length + 1;
    setInput((prev) => ({
      ...prev,
      incomes: [
        ...prev.incomes,
        { id: `i${Date.now()}`, name: `${t('incomeDefaultName')} #${idx}`, amount: 1000 },
      ],
    }));
  };

  const removeIncome = (id: string) => {
    if (input.incomes.length <= 1) return;
    setInput((prev) => ({
      ...prev,
      incomes: prev.incomes.filter((i) => i.id !== id),
    }));
  };

  const updateDebt = (id: string, patch: Partial<DtiDebtLineItem>) => {
    setInput((prev) => ({
      ...prev,
      debts: prev.debts.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const addDebt = () => {
    if (input.debts.length >= 10) return;
    const idx = input.debts.length + 1;
    setInput((prev) => ({
      ...prev,
      debts: [
        ...prev.debts,
        {
          id: `d${Date.now()}`,
          name: `${t('debtDefaultName')} #${idx}`,
          amount: 200,
          category: 'other',
        },
      ],
    }));
  };

  const removeDebt = (id: string) => {
    if (input.debts.length <= 1) return;
    setInput((prev) => ({
      ...prev,
      debts: prev.debts.filter((d) => d.id !== id),
    }));
  };

  const handleReset = () => {
    setInput(clonePreset(defaultRegion));
    setMode('ratio');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      tgt: String(input.targetBackEndDtiPct),
      rate: String(input.benchmarkMortgageRatePct),
      term: String(input.benchmarkTermYears),
      m: mode,
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      window.history.replaceState(null, '', `?${params.toString()}`);
    }
  };

  const handleExportCsv = () => {
    if (typeof window === 'undefined') return;
    const csv = exportDtiCsv(input, result, [
      t('colCategory'),
      t('colItem'),
      t('colAmount'),
      t('colShare'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dti-analysis-${input.region.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const programLabel = (id: DtiProgramStatus['id']) => {
    switch (id) {
      case 'conv2836':
        return t('progConv2836');
      case 'fha3143':
        return t('progFha3143');
      case 'va41':
        return t('progVa41');
      case 'qm43':
        return t('progQm43');
      case 'eu35':
        return t('progEu35');
      case 'eu40':
        return t('progEu40');
    }
  };

  const tierMeta = useMemo(() => {
    switch (result.riskTier) {
      case 'excellent':
        return {
          label: t('tierExcellent'),
          badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
          accentText: 'text-emerald-600 dark:text-emerald-400',
        };
      case 'good':
        return {
          label: t('tierGood'),
          badgeCls: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
          accentText: 'text-sky-600 dark:text-sky-400',
        };
      case 'caution':
        return {
          label: t('tierCaution'),
          badgeCls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
          accentText: 'text-amber-600 dark:text-amber-400',
        };
      case 'high':
        return {
          label: t('tierHigh'),
          badgeCls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
          accentText: 'text-rose-600 dark:text-rose-400',
        };
    }
  }, [result.riskTier, t]);

  // SVG 1: DTI Underwriting Threshold Scale (0% -> 60%)
  const gaugeMax = 60;
  const gaugeX = (pct: number) => 20 + (Math.min(gaugeMax, Math.max(0, pct)) / gaugeMax) * 520;
  const frontX = gaugeX(result.frontEndDtiPct);
  const backX = gaugeX(result.backEndDtiPct);
  const targetX = gaugeX(result.targetBackEndDtiPct);

  // SVG 2: Income Allocation Donut geometry
  const donutRadius = 64;
  const donutCirc = 2 * Math.PI * donutRadius;
  const totalBase = Math.max(1, result.totalMonthlyIncome);
  const housingRatio = Math.min(1, result.housingDebtMonthly / totalBase);
  const otherRatio = Math.min(1 - housingRatio, result.nonHousingDebtMonthly / totalBase);
  const freeRatio = Math.max(0, 1 - housingRatio - otherRatio);

  const housingLen = housingRatio * donutCirc;
  const otherLen = otherRatio * donutCirc;
  const freeLen = freeRatio * donutCirc;

  const headingTitle = calcDef?.title || t('title');
  const headingDesc = calcDef?.description || t('description');

  const regionButtons: { code: DtiRegionCode; label: string }[] = [
    { code: 'US', label: t('regionUS') },
    { code: 'DE', label: t('regionDE') },
    { code: 'FR', label: t('regionFR') },
    { code: 'ES', label: t('regionES') },
  ];

  const modeTabs: { id: DtiMode; label: string; icon: React.ReactNode }[] = [
    { id: 'ratio', label: t('tabRatio'), icon: <Gauge className="w-4 h-4" /> },
    { id: 'programs', label: t('tabPrograms'), icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'fix', label: t('tabFix'), icon: <Wrench className="w-4 h-4" /> },
    { id: 'allocation', label: t('tabAllocation'), icon: <PieChartIcon className="w-4 h-4" /> },
  ];

  return (
    <div
      className="w-full rounded-3xl bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-2xl overflow-hidden"
      aria-label={headingTitle}
    >
      {/* Top Bar: Region Presets & Utility Controls */}
      <div className="px-5 py-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
            {t('badge')}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
            {input.incomeBasis === 'gross' ? t('basisGross') : t('basisNet')}
          </span>
          <span className="sr-only">{headingDesc}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
            {copiedLink ? t('copiedBtn') : t('shareBtn')}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {t('csvBtn')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:border-slate-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('resetBtn')}
          </button>
        </div>
      </div>

      {/* Regional Market Presets */}
      <div className="px-5 py-3 sm:px-6 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/40 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
          {t('regionLabel')}
        </span>
        {regionButtons.map((btn) => {
          const active = input.region === btn.code;
          return (
            <button
              key={btn.code}
              type="button"
              onClick={() => selectRegion(btn.code)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                active
                  ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/50 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800 dark:hover:text-slate-200 dark:hover:border-slate-700'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN: Editable Income, Debt & Target Inputs */}
        <div className="lg:col-span-5 p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 space-y-6 bg-slate-50/50 dark:bg-slate-900/30">
          {/* Monthly Income Sources */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('incomesHeading')}</h3>
              <button
                type="button"
                onClick={addIncome}
                disabled={input.incomes.length >= 6}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                {t('addIncome')}
              </button>
            </div>
            <div className="space-y-2">
              {input.incomes.map((inc) => (
                <div
                  key={inc.id}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <input
                    type="text"
                    value={inc.name}
                    onChange={(e) => updateIncome(inc.id, { name: e.target.value })}
                    aria-label={t('colItem')}
                    className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                  <div className="relative w-28 shrink-0">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={inc.amount}
                      onChange={(e) =>
                        updateIncome(inc.id, { amount: parseNonNeg(e.target.value, 0) })
                      }
                      aria-label={t('colAmount')}
                      className="w-full pl-6 pr-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-right text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  {input.incomes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeIncome(inc.id)}
                      aria-label="Remove income"
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Debt Obligations */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('debtsHeading')}</h3>
              <button
                type="button"
                onClick={addDebt}
                disabled={input.debts.length >= 10}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300 disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                {t('addDebt')}
              </button>
            </div>
            <div className="space-y-2">
              {input.debts.map((debt) => (
                <div
                  key={debt.id}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <button
                    type="button"
                    onClick={() =>
                      updateDebt(debt.id, {
                        category: debt.category === 'housing' ? 'other' : 'housing',
                      })
                    }
                    title={debt.category === 'housing' ? t('catHousing') : t('catOther')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold shrink-0 border transition-colors ${
                      debt.category === 'housing'
                        ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30'
                        : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
                    }`}
                  >
                    {debt.category === 'housing' ? (
                      <Home className="w-3 h-3" />
                    ) : (
                      <CreditCard className="w-3 h-3" />
                    )}
                    {debt.category === 'housing' ? t('catHousing') : t('catOther')}
                  </button>

                  <input
                    type="text"
                    value={debt.name}
                    onChange={(e) => updateDebt(debt.id, { name: e.target.value })}
                    aria-label={t('colItem')}
                    className="flex-1 min-w-[90px] bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
                  />

                  <div className="relative w-24 shrink-0">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={25}
                      value={debt.amount}
                      onChange={(e) =>
                        updateDebt(debt.id, { amount: parseNonNeg(e.target.value, 0) })
                      }
                      aria-label={t('colAmount')}
                      className="w-full pl-5 pr-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-right text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  {input.debts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDebt(debt.id)}
                      aria-label="Remove debt"
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Underwriting Target & Mortgage Headroom Parameters */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('targetDtiLabel')}
              </label>
              <input
                type="number"
                min={15}
                max={55}
                step={1}
                value={input.targetBackEndDtiPct}
                onChange={(e) =>
                  updateField('targetBackEndDtiPct', parseNonNeg(e.target.value, 36))
                }
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('mortgageRateLabel')}
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.05}
                value={input.benchmarkMortgageRatePct}
                onChange={(e) =>
                  updateField('benchmarkMortgageRatePct', parseNonNeg(e.target.value, 6.35))
                }
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('mortgageTermLabel')}
              </label>
              <input
                type="number"
                min={5}
                max={40}
                step={5}
                value={input.benchmarkTermYears}
                onChange={(e) =>
                  updateField('benchmarkTermYears', parseNonNeg(e.target.value, 30))
                }
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: KPIs, 4-Mode Tabs & Inline SVG Visualizations */}
        <div className="lg:col-span-7 p-5 sm:p-6 space-y-6 bg-white dark:bg-slate-950">
          {/* 4-Card KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('backEndDti')}</div>
              <div className={`text-2xl font-extrabold mt-1 ${tierMeta.accentText}`}>
                {fmtPct(result.backEndDtiPct)}
              </div>
              <span
                className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${tierMeta.badgeCls}`}
              >
                {tierMeta.label}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('frontEndDti')}</div>
              <div className="text-2xl font-extrabold mt-1 text-sky-600 dark:text-sky-400">
                {fmtPct(result.frontEndDtiPct)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                {fmtMoney(result.housingDebtMonthly)}
                {t('perMonth')}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('monthlyDebt')}</div>
              <div className="text-xl sm:text-2xl font-extrabold mt-1 text-slate-900 dark:text-slate-100">
                {fmtMoney(result.totalMonthlyDebt)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                {t('totalIncome')}: {fmtMoney(result.totalMonthlyIncome)}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('remainingIncome')}</div>
              <div className="text-xl sm:text-2xl font-extrabold mt-1 text-emerald-600 dark:text-emerald-400">
                {fmtMoney(result.remainingMonthlyIncome)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                {fmtPct(freeRatio * 100)}
              </div>
            </div>
          </div>

          {/* 4-Mode Selector Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {modeTabs.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/80 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: RATIO OVERVIEW (SVG 1 Gauge + SVG 2 Donut) */}
          {mode === 'ratio' && (
            <div className="space-y-5">
              {/* SVG 1: Underwriting Threshold Gauge */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {t('gaugeTitle')}
                  </h4>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {t('targetDtiLabel')}:{' '}
                    <strong className="text-emerald-600 dark:text-emerald-300">{fmtPct(result.targetBackEndDtiPct, 0)}</strong>
                  </span>
                </div>
                <svg
                  viewBox="0 0 560 118"
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('gaugeTitle')}
                >
                  {/* Zone bands: 0-28 emerald, 28-36 sky, 36-43 amber, 43-60 rose */}
                  <rect x={20} y={42} width={gaugeX(28) - 20} height={22} rx={6} fill="#10b981" fillOpacity={0.85} />
                  <rect x={gaugeX(28)} y={42} width={gaugeX(36) - gaugeX(28)} height={22} fill="#38bdf8" fillOpacity={0.85} />
                  <rect x={gaugeX(36)} y={42} width={gaugeX(43) - gaugeX(36)} height={22} fill="#f59e0b" fillOpacity={0.85} />
                  <rect x={gaugeX(43)} y={42} width={gaugeX(60) - gaugeX(43)} height={22} rx={6} fill="#f43f5e" fillOpacity={0.85} />

                  {/* Target vertical dashed line */}
                  <line
                    x1={targetX}
                    y1={34}
                    x2={targetX}
                    y2={72}
                    className="stroke-slate-900 dark:stroke-white"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                  />

                  {/* Front-End DTI Pointer (Top) */}
                  <polygon
                    points={`${frontX},40 ${frontX - 6},29 ${frontX + 6},29`}
                    className="fill-sky-600 dark:fill-sky-400"
                  />
                  <text
                    x={frontX}
                    y={22}
                    textAnchor="middle"
                    className="fill-sky-700 dark:fill-sky-300"
                    fontSize={11}
                    fontWeight={700}
                  >
                    {t('gaugeFrontMarker')} {result.frontEndDtiPct.toFixed(1)}%
                  </text>

                  {/* Back-End DTI Pointer (Bottom) */}
                  <polygon
                    points={`${backX},66 ${backX - 7},78 ${backX + 7},78`}
                    className="fill-slate-900 dark:fill-slate-100"
                  />
                  <text
                    x={backX}
                    y={94}
                    textAnchor="middle"
                    className="fill-slate-900 dark:fill-slate-100"
                    fontSize={11}
                    fontWeight={700}
                  >
                    {t('gaugeBackMarker')} {result.backEndDtiPct.toFixed(1)}%
                  </text>

                  {/* Scale Ticks */}
                  {[0, 28, 35, 36, 43, 60].map((tick) => (
                    <text
                      key={tick}
                      x={gaugeX(tick)}
                      y={113}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400"
                      fontSize={10}
                    >
                      {tick}%
                    </text>
                  ))}
                </svg>
              </div>

              {/* SVG 2: Income Allocation Donut + Legend */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-5 flex justify-center">
                  <svg
                    viewBox="0 0 180 180"
                    className="w-40 h-40"
                    role="img"
                    aria-label={t('donutTitle')}
                  >
                    <g transform="rotate(-90 90 90)">
                      <circle
                        cx={90}
                        cy={90}
                        r={donutRadius}
                        fill="none"
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeWidth={22}
                      />
                      {/* Free cash flow */}
                      <circle
                        cx={90}
                        cy={90}
                        r={donutRadius}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth={22}
                        strokeDasharray={`${freeLen} ${donutCirc}`}
                        strokeDashoffset={-(housingLen + otherLen)}
                      />
                      {/* Other Debts */}
                      <circle
                        cx={90}
                        cy={90}
                        r={donutRadius}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={22}
                        strokeDasharray={`${otherLen} ${donutCirc}`}
                        strokeDashoffset={-housingLen}
                      />
                      {/* Housing Debt */}
                      <circle
                        cx={90}
                        cy={90}
                        r={donutRadius}
                        fill="none"
                        stroke="#0ea5e9"
                        strokeWidth={22}
                        strokeDasharray={`${housingLen} ${donutCirc}`}
                        strokeDashoffset={0}
                      />
                    </g>
                    <text
                      x={90}
                      y={86}
                      textAnchor="middle"
                      className="fill-slate-900 dark:fill-slate-100"
                      fontSize={20}
                      fontWeight={800}
                    >
                      {result.backEndDtiPct.toFixed(1)}%
                    </text>
                    <text
                      x={90}
                      y={104}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400"
                      fontSize={10}
                    >
                      DTI
                    </text>
                  </svg>
                </div>

                <div className="sm:col-span-7 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {t('donutTitle')}
                  </h4>
                  <div className="space-y-2 text-xs sm:text-sm">
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                        {t('housingDebt')}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {fmtMoney(result.housingDebtMonthly)} ({fmtPct(result.frontEndDtiPct)})
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                        {t('otherDebts')}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {fmtMoney(result.nonHousingDebtMonthly)} ({fmtPct(otherRatio * 100)})
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        {t('donutFree')}
                      </span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {fmtMoney(result.remainingMonthlyIncome)} ({fmtPct(freeRatio * 100)})
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LOAN PROGRAM QUALIFICATION MATRIX */}
          {mode === 'programs' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('programsTitle')}</h4>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {input.benchmarkMortgageRatePct}% / {input.benchmarkTermYears} {t('yearsShort')}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                      <th className="py-2.5 pr-3">{t('colProgram')}</th>
                      <th className="py-2.5 px-2">{t('colCaps')}</th>
                      <th className="py-2.5 px-2">{t('colStatus')}</th>
                      <th className="py-2.5 px-2 text-right">{t('colHeadroom')}</th>
                      <th className="py-2.5 pl-2 text-right">{t('colLoanPower')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                    {result.programs.map((p) => {
                      const statusCls =
                        p.status === 'pass'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                          : p.status === 'borderline'
                          ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
                          : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30';
                      const statusTxt =
                        p.status === 'pass'
                          ? t('statusPass')
                          : p.status === 'borderline'
                          ? t('statusBorderline')
                          : t('statusFail');

                      return (
                        <tr key={p.id} className="hover:bg-slate-100/70 dark:hover:bg-slate-800/40">
                          <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                            {programLabel(p.id)}
                          </td>
                          <td className="py-3 px-2 text-slate-600 dark:text-slate-300">
                            {p.frontCapPct !== null ? `${p.frontCapPct}% / ${p.backCapPct}%` : `— / ${p.backCapPct}%`}
                          </td>
                          <td className="py-3 px-2">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${statusCls}`}
                            >
                              {statusTxt}
                            </span>
                          </td>
                          <td
                            className={`py-3 px-2 text-right font-bold ${
                              p.monthlyHeadroom >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {p.monthlyHeadroom >= 0 ? '+' : ''}
                            {fmtMoney(p.monthlyHeadroom)}
                            {t('perMonth')}
                          </td>
                          <td className="py-3 pl-2 text-right font-semibold text-sky-600 dark:text-sky-300">
                            {p.equivalentMortgageLoan > 0
                              ? fmtMoney(p.equivalentMortgageLoan)
                              : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: FIX-MY-DTI REVERSE SOLVER */}
          {mode === 'fix' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('fixTitle')}</h4>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
                  {fmtPct(result.targetBackEndDtiPct, 0)}
                </span>
              </div>

              {result.debtCutNeededForTarget <= 0 ? (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 space-y-3">
                  <div className="text-base font-bold text-emerald-700 dark:text-emerald-300">
                    {t('fixAchievedTitle')}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{t('fixAchievedDesc')}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('colHeadroom')}</div>
                      <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                        +{fmtMoney(result.extraMonthlyHeadroomAtTarget)}
                        {t('perMonth')}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('fixExtraPower')}</div>
                      <div className="text-xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                        {fmtMoney(result.extraMortgageLoanCapacityAtTarget)}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-amber-200 dark:border-amber-500/30 space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                      <TrendingDown className="w-4 h-4" />
                      {t('fixPathDebt')}
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400">
                      −{fmtMoney(result.debtCutNeededForTarget)}
                      <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">{t('perMonth')}</span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t('fixMaxDebt')}: {fmtMoney(result.maxDebtAtTarget)}
                      {t('perMonth')}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-emerald-200 dark:border-emerald-500/30 space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <TrendingUp className="w-4 h-4" />
                      {t('fixPathIncome')}
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                      +{fmtMoney(result.incomeBoostNeededForTarget)}
                      <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">{t('perMonth')}</span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t('totalIncome')}: {fmtMoney(result.totalMonthlyIncome + result.incomeBoostNeededForTarget)}
                      {t('perMonth')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: LINE-BY-LINE ALLOCATION TABLE */}
          {mode === 'allocation' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('allocationTitle')}</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] uppercase">
                      <th className="py-2 pr-3">{t('colItem')}</th>
                      <th className="py-2 px-2">{t('colCategory')}</th>
                      <th className="py-2 px-2 text-right">{t('colAmount')}</th>
                      <th className="py-2 pl-2 text-right">{t('colShare')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                    {input.debts.map((d) => {
                      const share =
                        result.totalMonthlyIncome > 0
                          ? (d.amount / result.totalMonthlyIncome) * 100
                          : 0;
                      return (
                        <tr key={d.id} className="hover:bg-slate-100/70 dark:hover:bg-slate-800/40">
                          <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">{d.name}</td>
                          <td className="py-2.5 px-2">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                d.category === 'housing'
                                  ? 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                                  : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                              }`}
                            >
                              {d.category === 'housing' ? t('catHousing') : t('catOther')}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-right font-semibold text-slate-800 dark:text-slate-200">
                            {fmtMoney(d.amount)}
                          </td>
                          <td className="py-2.5 pl-2 text-right text-slate-600 dark:text-slate-300">
                            {fmtPct(share)}
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="bg-emerald-50/60 dark:bg-slate-950/70 font-bold">
                      <td className="py-3 pr-3 text-emerald-700 dark:text-emerald-300">{t('remainingIncome')}</td>
                      <td className="py-3 px-2 text-slate-400">—</td>
                      <td className="py-3 px-2 text-right text-emerald-700 dark:text-emerald-400">
                        {fmtMoney(result.remainingMonthlyIncome)}
                      </td>
                      <td className="py-3 pl-2 text-right text-emerald-700 dark:text-emerald-300">
                        {fmtPct(freeRatio * 100)}
                      </td>
                    </tr>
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
