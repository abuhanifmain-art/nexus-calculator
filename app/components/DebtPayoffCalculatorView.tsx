'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_DEBT_PRESETS,
  calculateDebtPayoff,
  exportDebtPayoffCsv,
  localeToDebtRegion,
  type DebtItem,
  type DebtMode,
  type DebtPayoffInput,
  type DebtRegionCode,
} from '@/lib/utils/debtPayoffEngine';
import {
  Flame,
  ListOrdered,
  GitCompare,
  Table2,
  Download,
  Share2,
  Check,
  RotateCcw,
  Plus,
  Trash2,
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

export function DebtPayoffCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('DebtPayoffCalculator');
  const defaultRegion = localeToDebtRegion(locale);

  const [input, setInput] = useState<DebtPayoffInput>(() => ({
    ...REGIONAL_DEBT_PRESETS[defaultRegion].input,
    debts: REGIONAL_DEBT_PRESETS[defaultRegion].input.debts.map((d) => ({ ...d })),
  }));
  const [mode, setMode] = useState<DebtMode>('overview');
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('reg') && !params.has('ex') && !params.has('wf')) return;
    const regParam = params.get('reg') as DebtRegionCode | null;
    const base =
      regParam && regParam in REGIONAL_DEBT_PRESETS
        ? REGIONAL_DEBT_PRESETS[regParam].input
        : REGIONAL_DEBT_PRESETS[defaultRegion].input;

    const next: DebtPayoffInput = {
      ...base,
      debts: base.debts.map((d) => ({ ...d })),
      extraMonthlyPayment: params.has('ex') ? parseNonNeg(params.get('ex')!, base.extraMonthlyPayment) : base.extraMonthlyPayment,
      oneTimeWindfall: params.has('wf') ? parseNonNeg(params.get('wf')!, base.oneTimeWindfall) : base.oneTimeWindfall,
      consolidationAprPct: params.has('capr') ? parseNonNeg(params.get('capr')!, base.consolidationAprPct) : base.consolidationAprPct,
      consolidationTermMonths: params.has('cterm') ? parseNonNeg(params.get('cterm')!, base.consolidationTermMonths) : base.consolidationTermMonths,
    };
    const m = params.get('m') as DebtMode | null;
    if (m === 'overview' || m === 'order' || m === 'consolidation' || m === 'schedule') {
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

  const fmtNum = useCallback(
    (val: number, decimals = 1) =>
      new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const fmtDebtFreeDate = useCallback(
    (monthsFromNow: number) => {
      const base = new Date(2026, 11, 1); // Stable reference month (Dec 2026) to avoid SSR hydration drift
      const dt = new Date(base.getFullYear(), base.getMonth() + monthsFromNow, 1);
      return new Intl.DateTimeFormat(intlLocale, { month: 'short', year: 'numeric' }).format(dt);
    },
    [intlLocale]
  );

  const result = useMemo(() => calculateDebtPayoff(input), [input]);

  const updateField = <K extends keyof DebtPayoffInput>(key: K, val: DebtPayoffInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const updateDebt = (id: string, patch: Partial<DebtItem>) => {
    setInput((prev) => ({
      ...prev,
      debts: prev.debts.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const addDebt = () => {
    if (input.debts.length >= 8) return;
    const nextIdx = input.debts.length + 1;
    setInput((prev) => ({
      ...prev,
      debts: [
        ...prev.debts,
        {
          id: `d${Date.now()}`,
          name: `${t('debtDefaultName')} #${nextIdx}`,
          balance: 3000,
          aprPct: 16.5,
          minPayment: 90,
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

  const applyPreset = (region: DebtRegionCode) => {
    const p = REGIONAL_DEBT_PRESETS[region].input;
    setInput({
      ...p,
      debts: p.debts.map((d) => ({ ...d })),
    });
  };

  const handleReset = () => {
    applyPreset(defaultRegion);
    setMode('overview');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      ex: String(input.extraMonthlyPayment),
      wf: String(input.oneTimeWindfall),
      capr: String(input.consolidationAprPct),
      cterm: String(input.consolidationTermMonths),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadCsv = () => {
    const csv = exportDebtPayoffCsv(result.timeline, [
      t('colMonth'),
      t('lblAvalanche'),
      t('lblSnowball'),
      t('lblMinOnly'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `debt-payoff-plan-${input.region.toLowerCase()}-2026.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // ── SVG 1: Balance Burn-Down Curve (Avalanche vs Snowball vs Min-Only) ──
  const burnSvg = useMemo(() => {
    const W = 640;
    const H = 225;
    const padL = 62;
    const padR = 18;
    const padT = 16;
    const padB = 32;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const pts = result.timeline;
    const maxMo = Math.max(1, pts[pts.length - 1]?.month ?? 1);
    const maxVal = Math.max(result.totalDebt, 1000) * 1.06;

    const xOf = (mo: number) => padL + (mo / maxMo) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

    const step = Math.max(1, Math.floor(pts.length / 60));
    const sampled = pts.filter((_, i) => i % step === 0 || i === pts.length - 1);

    const avPath = sampled.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.month).toFixed(1)} ${yOf(p.avalancheBalance).toFixed(1)}`).join(' ');
    const sbPath = sampled.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.month).toFixed(1)} ${yOf(p.snowballBalance).toFixed(1)}`).join(' ');
    const minPath = sampled.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.month).toFixed(1)} ${yOf(p.minimumOnlyBalance).toFixed(1)}`).join(' ');

    const yTicks = [0, 0.5, 1].map((f) => ({ val: maxVal * f, y: yOf(maxVal * f) }));
    const xTicks = [0, Math.round(maxMo / 3), Math.round((2 * maxMo) / 3), maxMo];

    return { W, H, padL, padR, padT, padB, xOf, avPath, sbPath, minPath, yTicks, xTicks };
  }, [result.timeline, result.totalDebt]);

  // ── SVG 2: Total Interest Paid Bar Comparison (4 Strategies) ──
  const intSvg = useMemo(() => {
    const W = 640;
    const H = 195;
    const padL = 136;
    const padR = 74;
    const padT = 14;
    const padB = 14;
    const plotW = W - padL - padR;

    const rows = [
      { id: 'av', label: t('lblAvalanche'), val: result.avalanche.totalInterest, color: '#10b981' },
      { id: 'sb', label: t('lblSnowball'), val: result.snowball.totalInterest, color: '#6366f1' },
      { id: 'co', label: t('lblConsolidation'), val: result.consolidation.totalInterestAndFees, color: '#f59e0b' },
      { id: 'mn', label: t('lblMinOnly'), val: result.minimumOnly.totalInterest, color: '#f43f5e' },
    ];
    const maxV = Math.max(...rows.map((r) => r.val), 500) * 1.12;
    const rowH = (H - padT - padB) / rows.length;

    const bars = rows.map((r, i) => ({
      ...r,
      y: padT + i * rowH + 6,
      h: Math.max(20, rowH - 14),
      w: Math.max(6, (Math.max(0, r.val) / maxV) * plotW),
    }));

    return { W, H, padL, bars };
  }, [result, t]);

  const activeSummary =
    input.activeStrategy === 'snowball' ? result.snowball : result.avalanche;

  const annualTimeline = useMemo(() => {
    const out = [];
    for (let i = 0; i < result.timeline.length; i += 6) {
      out.push(result.timeline[i]);
    }
    const last = result.timeline[result.timeline.length - 1];
    if (last && out[out.length - 1]?.month !== last.month) out.push(last);
    return out;
  }, [result.timeline]);

  const tabs: Array<{ id: DebtMode; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: t('tabOverview'), icon: <Flame className="w-4 h-4" /> },
    { id: 'order', label: t('tabOrder'), icon: <ListOrdered className="w-4 h-4" /> },
    { id: 'consolidation', label: t('tabConsolidation'), icon: <GitCompare className="w-4 h-4" /> },
    { id: 'schedule', label: t('tabSchedule'), icon: <Table2 className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6" data-calculator={calcDef?.slug || 'debt-payoff-calculator'}>
      {/* Regional Presets & Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            {t('regionLabel')}
          </span>
          {(['US', 'DE', 'FR', 'ES'] as DebtRegionCode[]).map((reg) => {
            const active = input.region === reg;
            return (
              <button
                key={reg}
                type="button"
                onClick={() => applyPreset(reg)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {REGIONAL_DEBT_PRESETS[reg].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            {copiedLink ? t('copied') : t('sharePlan')}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {t('exportCsv')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            title={t('reset')}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 bg-slate-100 dark:bg-slate-900/70 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                active
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-sm border border-emerald-200 dark:border-emerald-700/50'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Editable Debts & Accelerators */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              {t('debtsHeading')} ({input.debts.length})
            </h2>
            {input.debts.length < 8 && (
              <button
                type="button"
                onClick={addDebt}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                {t('addDebtBtn')}
              </button>
            )}
          </div>

          {/* Debt List */}
          <div className="space-y-2.5">
            {input.debts.map((debt) => (
              <div
                key={debt.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/70 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={debt.name}
                    onChange={(e) => updateDebt(debt.id, { name: e.target.value })}
                    className="w-full bg-transparent text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
                  />
                  {input.debts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDebt(debt.id)}
                      className="text-slate-400 hover:text-rose-500 transition-colors"
                      aria-label={t('removeDebt')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 mb-0.5">
                      {t('balanceShort')} ({currencySymbol})
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={debt.balance}
                      onChange={(e) => updateDebt(debt.id, { balance: parseNonNeg(e.target.value, 0) })}
                      className="w-full px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 mb-0.5">
                      {t('aprShort')} (%)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={0.1}
                      value={debt.aprPct}
                      onChange={(e) => updateDebt(debt.id, { aprPct: parseNonNeg(e.target.value, 0) })}
                      className="w-full px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400 mb-0.5">
                      {t('minShort')} ({currencySymbol})
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={10}
                      value={debt.minPayment}
                      onChange={(e) => updateDebt(debt.id, { minPayment: parseNonNeg(e.target.value, 0) })}
                      className="w-full px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Extra Monthly & One-Time Windfall */}
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                {t('extraMonthly')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={25}
                value={input.extraMonthlyPayment}
                onChange={(e) => updateField('extraMonthlyPayment', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/30 text-slate-900 dark:text-white text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('windfallLabel')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={250}
                value={input.oneTimeWindfall}
                onChange={(e) => updateField('oneTimeWindfall', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>
          </div>

          {/* Consolidation Loan Terms */}
          {mode === 'consolidation' && (
            <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('consolApr')} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={35}
                  step={0.1}
                  value={input.consolidationAprPct}
                  onChange={(e) => updateField('consolidationAprPct', parseNonNeg(e.target.value, 9))}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('consolMonths')}
                </label>
                <input
                  type="number"
                  min={6}
                  max={120}
                  step={6}
                  value={input.consolidationTermMonths}
                  onChange={(e) => updateField('consolidationTermMonths', parseNonNeg(e.target.value, 48))}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('consolFee')} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={15}
                  step={0.5}
                  value={input.consolidationFeePct}
                  onChange={(e) => updateField('consolidationFeePct', parseNonNeg(e.target.value, 0))}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
                />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Hero KPIs & Active Mode */}
        <div className="lg:col-span-7 space-y-5">
          {/* 4 Hero KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-4 rounded-2xl shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                {t('kpiDebtFreeDate')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold mt-1">
                {fmtDebtFreeDate(result.avalanche.monthsToPayoff)}
              </div>
              <div className="text-[11px] text-emerald-100 mt-0.5">
                {result.avalanche.monthsToPayoff} {t('mosShort')} ({t('lblAvalanche')})
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiInterestSaved')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtMoney(result.avalancheInterestSavedVsMin)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                −{result.avalancheMonthsSavedVsMin} {t('mosShort')} {t('vsMinShort')}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiAvVsSb')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {fmtMoney(Math.max(0, result.avalancheInterestAdvantageVsSnowball))}
              </div>
              <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
                {t('sbFirstWinShort')}: M{result.snowball.firstDebtPayoffMonth}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiTotalDebt')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtCompact(result.totalDebt)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {fmtNum(result.weightedAvgAprPct, 2)}% {t('avgAprShort')}
              </div>
            </div>
          </div>

          {/* MODE 1: BURN-DOWN & INTEREST BAR SVGS */}
          {mode === 'overview' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('chartBurnTitle')}</h3>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />{t('lblAvalanche')}</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />{t('lblSnowball')}</span>
                    <span className="inline-flex items-center gap-1"><span className="w-3 h-0.5 bg-rose-500" />{t('lblMinOnly')}</span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${burnSvg.W} ${burnSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartBurnTitle')}>
                  {burnSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line x1={burnSvg.padL} x2={burnSvg.W - burnSvg.padR} y1={tk.y} y2={tk.y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                      <text x={burnSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {fmtCompact(tk.val)}
                      </text>
                    </g>
                  ))}
                  {burnSvg.xTicks.map((mo) => (
                    <text key={mo} x={burnSvg.xOf(mo)} y={burnSvg.H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      M{mo}
                    </text>
                  ))}
                  <path d={burnSvg.minPath} fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="5 3" />
                  <path d={burnSvg.sbPath} fill="none" stroke="#6366f1" strokeWidth="2.25" />
                  <path d={burnSvg.avPath} fill="none" stroke="#10b981" strokeWidth="2.75" strokeLinecap="round" />
                </svg>
              </div>

              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">{t('chartIntTitle')}</h3>
                <svg viewBox={`0 0 ${intSvg.W} ${intSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartIntTitle')}>
                  {intSvg.bars.map((b) => (
                    <g key={b.id}>
                      <text x={intSvg.padL - 10} y={b.y + b.h / 2 + 4} textAnchor="end" className="fill-slate-700 dark:fill-slate-300 text-xs font-bold">
                        {b.label}
                      </text>
                      <rect x={intSvg.padL} y={b.y} width={b.w} height={b.h} rx={7} fill={b.color} />
                      <text x={intSvg.padL + b.w + 8} y={b.y + b.h / 2 + 4} className="fill-slate-900 dark:fill-white text-xs font-extrabold">
                        {fmtMoney(b.val)}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          )}

          {/* MODE 2: DEBT-BY-DEBT PAYOFF ORDER & MILESTONES */}
          {mode === 'order' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('orderHeading')}</h3>
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs">
                  {(['avalanche', 'snowball'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateField('activeStrategy', st)}
                      className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                        input.activeStrategy === st
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {st === 'avalanche' ? t('lblAvalanche') : t('lblSnowball')}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">{t('colAccount')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('balanceShort')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('aprShort')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colPayoffMo')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colIntPaid')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {activeSummary.milestones.map((ms, idx) => (
                      <tr key={ms.id} className={idx === 0 ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''}>
                        <td className="py-2.5 pr-2 font-bold text-slate-900 dark:text-white">
                          {idx + 1}. {ms.name}
                        </td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">{fmtMoney(ms.originalBalance)}</td>
                        <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-400">{fmtNum(ms.aprPct, 1)}%</td>
                        <td className="py-2.5 px-2 text-right font-extrabold text-emerald-600 dark:text-emerald-400">
                          M{ms.payoffMonth} ({fmtDebtFreeDate(ms.payoffMonth)})
                        </td>
                        <td className="py-2.5 pl-2 text-right font-semibold text-rose-600 dark:text-rose-400">{fmtMoney(ms.totalInterestPaid)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 3: CONSOLIDATION LOAN VS AVALANCHE */}
          {mode === 'consolidation' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('consolHeading')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('consolSubtitle')}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('consolMonthlyTitle')}</div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {fmtMoney(result.consolidation.monthlyPayment)}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {result.consolidation.months} {t('mosShort')} · {t('consolFee')}: {fmtMoney(result.consolidation.originationFee)}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('consolTotalCostTitle')}</div>
                  <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                    {fmtMoney(result.consolidation.totalInterestAndFees)}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {t('lblAvalanche')}: {fmtMoney(result.avalanche.totalInterest)}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('consolNetDiffTitle')}</div>
                  <div
                    className={`text-xl font-extrabold mt-1 ${
                      result.consolidation.savingsVsAvalanche > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {result.consolidation.savingsVsAvalanche > 0 ? '+' : ''}
                    {fmtMoney(result.consolidation.savingsVsAvalanche)}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {result.consolidation.savingsVsAvalanche > 0 ? t('consolWinsTag') : t('avalancheWinsTag')}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODE 4: SEMI-ANNUAL BALANCE SCHEDULE */}
          {mode === 'schedule' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">{t('scheduleHeading')}</h3>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-2 font-semibold">{t('colMonth')}</th>
                    <th className="py-2 px-2 font-semibold text-right">{t('lblAvalanche')}</th>
                    <th className="py-2 px-2 font-semibold text-right">{t('lblSnowball')}</th>
                    <th className="py-2 pl-2 font-semibold text-right">{t('lblMinOnly')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {annualTimeline.map((pt) => (
                    <tr key={pt.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2 pr-2 font-bold text-slate-900 dark:text-white">M{pt.month}</td>
                      <td className="py-2 px-2 text-right font-bold text-emerald-600 dark:text-emerald-400">{fmtMoney(pt.avalancheBalance)}</td>
                      <td className="py-2 px-2 text-right font-semibold text-indigo-600 dark:text-indigo-400">{fmtMoney(pt.snowballBalance)}</td>
                      <td className="py-2 pl-2 text-right text-rose-600 dark:text-rose-400">{fmtMoney(pt.minimumOnlyBalance)}</td>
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
}
