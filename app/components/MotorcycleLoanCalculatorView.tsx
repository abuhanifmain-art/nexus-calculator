'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  AlertTriangle,
  BadgePercent,
  Bike,
  Check,
  Copy,
  Download,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import type { CalculatorDef } from '@/lib/types';
import {
  BIKE_CLASS_DEFAULT_INSURANCE,
  buildMotorcycleLoanCsv,
  calculateMotorcycleLoan,
  MOTORCYCLE_PRESETS,
  type MotorcycleClass,
  type MotorcycleCurrency,
  type MotorcycleLoanInput,
  type MotorcyclePresetConfig,
} from '@/lib/utils/motorcycleLoanEngine';

interface MotorcycleLoanCalculatorViewProps {
  calcDef?: CalculatorDef;
}

const CURRENCY_META: Record<MotorcycleCurrency, { symbol: string }> = {
  USD: { symbol: '$' },
  EUR: { symbol: '€' },
  GBP: { symbol: '£' },
  CAD: { symbol: 'CA$' },
  CHF: { symbol: 'CHF ' },
};

function getDefaultPresetForLocale(locale: string): MotorcyclePresetConfig {
  if (locale === 'es') return MOTORCYCLE_PRESETS.esTrail11500;
  if (locale === 'fr') return MOTORCYCLE_PRESETS.frTrail14500;
  if (locale === 'de') return MOTORCYCLE_PRESETS.deNaked14500;
  return MOTORCYCLE_PRESETS.usCruiser12k;
}

export function MotorcycleLoanCalculatorView({ calcDef }: MotorcycleLoanCalculatorViewProps) {
  void calcDef;
  const t = useTranslations('MotorcycleLoanCalculator');
  const locale = useLocale();

  const defaultPreset = useMemo(() => getDefaultPresetForLocale(locale), [locale]);
  const [currency, setCurrency] = useState<MotorcycleCurrency>(defaultPreset.currency);
  const [input, setInput] = useState<MotorcycleLoanInput>(defaultPreset.input);
  const [activeTab, setActiveTab] = useState<'terms' | 'channels' | 'schedule'>('terms');
  const [schedView, setSchedView] = useState<'annual' | 'monthly'>('annual');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // Hydrate optional share link parameters on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (!sp.has('bp')) return;

    const c = sp.get('cur') as MotorcycleCurrency | null;
    if (c && c in CURRENCY_META) setCurrency(c);

    setInput((prev) => {
      const next = { ...prev };
      const num = (k: string) => {
        const v = Number(sp.get(k));
        return sp.has(k) && Number.isFinite(v) && v >= 0 ? v : null;
      };
      const bp = num('bp'); if (bp !== null) next.bikePrice = bp;
      const dp = num('dp'); if (dp !== null) next.downPayment = dp;
      const ti = num('ti'); if (ti !== null) next.tradeInValue = ti;
      const fd = num('fd'); if (fd !== null) next.freightAndDocFees = fd;
      const fg = num('fg'); if (fg !== null) next.financedGear = fg;
      const st = num('st'); if (st !== null) next.salesTaxPct = st;
      const of = num('of'); if (of !== null) next.originationFeePct = of;
      const apr = num('apr'); if (apr !== null) next.aprPct = apr;
      const tm = num('tm'); if (tm !== null && tm >= 6) next.termMonths = Math.round(tm);
      const bal = num('bal'); if (bal !== null) next.balloonAmount = bal;
      const ex = num('ex'); if (ex !== null) next.extraMonthlyPayment = ex;
      const cls = sp.get('cls') as MotorcycleClass | null;
      if (cls && ['cruiser', 'naked', 'adventure', 'supersport', 'scooter'].includes(cls)) {
        next.bikeClass = cls;
      }
      return next;
    });
  }, []);

  const result = useMemo(() => calculateMotorcycleLoan(input), [input]);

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

  const updateField = <K extends keyof MotorcycleLoanInput>(
    key: K,
    val: MotorcycleLoanInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const handleClassChange = (cls: MotorcycleClass) => {
    const def = BIKE_CLASS_DEFAULT_INSURANCE[cls];
    setInput((prev) => ({
      ...prev,
      bikeClass: cls,
      monthlyFullInsurance: def.fullMonthly,
      monthlyLiabilityInsurance: def.liabilityMonthly,
      monthlyMaintenanceAndTires: def.maintMonthly,
    }));
  };

  const applyPreset = (id: MotorcyclePresetConfig['id']) => {
    const p = MOTORCYCLE_PRESETS[id];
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
      `${t('kpiMonthlyPayment')}: ${fmtMoney(result.monthlyPayment)} (${input.termMonths} mo @ ${input.aprPct}% APR)`,
      `${t('kpiTotalInterest')}: ${fmtMoney(result.totalInterest)} | ${t('kpiTotalCostSub', { total: fmtMoney(result.totalBikeCost) })}`,
      `${t('kpiMonthlyTco')}: ${fmtMoney(result.monthlyTcoTotal)}/mo`,
      `${t('kpiMonth24Balance')}: ${fmtMoney(result.balanceAtMonth24)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore restricted clipboard errors
    }
  };

  const handleShareLink = async () => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams();
    sp.set('cur', currency);
    sp.set('bp', String(input.bikePrice));
    sp.set('dp', String(input.downPayment));
    if (input.tradeInValue > 0) sp.set('ti', String(input.tradeInValue));
    if (input.freightAndDocFees > 0) sp.set('fd', String(input.freightAndDocFees));
    if (input.financedGear > 0) sp.set('fg', String(input.financedGear));
    if (input.salesTaxPct > 0) sp.set('st', String(input.salesTaxPct));
    if (input.originationFeePct > 0) sp.set('of', String(input.originationFeePct));
    sp.set('apr', String(input.aprPct));
    sp.set('tm', String(input.termMonths));
    if (input.balloonAmount > 0) sp.set('bal', String(input.balloonAmount));
    if (input.extraMonthlyPayment > 0) sp.set('ex', String(input.extraMonthlyPayment));
    sp.set('cls', input.bikeClass);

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
    const csv = buildMotorcycleLoanCsv(input, result, currency);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `motorcycle-loan-${input.termMonths}mo.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Stacked Allocation Bar geometry
  const allocSegments = useMemo(() => {
    const total = Math.max(result.totalBikeCost, 0.01);
    const cleanPrincipal = Math.max(0, result.financedPrincipal - result.feeAndGearPrincipalAdded);
    const raw = [
      {
        key: 'down',
        label: t('allocDown'),
        val: result.upfrontCashRequired,
        fillClass: 'fill-sky-500 dark:fill-sky-400',
        dotClass: 'bg-sky-500',
      },
      {
        key: 'bike',
        label: t('allocBikePrincipal'),
        val: cleanPrincipal,
        fillClass: 'fill-indigo-500 dark:fill-indigo-400',
        dotClass: 'bg-indigo-500',
      },
      {
        key: 'fees',
        label: t('allocFeesGear'),
        val: result.feeAndGearPrincipalAdded,
        fillClass: 'fill-amber-500 dark:fill-amber-400',
        dotClass: 'bg-amber-500',
      },
      {
        key: 'int',
        label: t('allocInterest'),
        val: result.totalInterest,
        fillClass: 'fill-rose-500 dark:fill-rose-400',
        dotClass: 'bg-rose-500',
      },
    ];
    return raw.map((seg, idx) => {
      const start = raw
        .slice(0, idx)
        .reduce((acc, prev) => acc + Math.max(0, (prev.val / total) * 100), 0);
      const clampedStart = Math.min(100, start);
      const pct = Math.max(0, Math.min(100 - clampedStart, (seg.val / total) * 100));
      return { ...seg, pct, start: clampedStart };
    });
  }, [result, t]);

  // Native SVG Equity Curve Points (Balance vs. Estimated Resale Value)
  const equityCurve = useMemo(() => {
    const rows = result.monthlySchedule;
    const totalM = Math.max(rows.length, 1);
    const maxY = Math.max(
      input.bikePrice,
      result.financedPrincipal,
      ...rows.map((r) => Math.max(r.remainingBalance, r.estimatedResaleValue)),
      100
    ) * 1.08;

    const xOf = (m: number) => 50 + (m / totalM) * 530;
    const yOf = (v: number) => 156 - (v / maxY) * 130;

    const balPts: string[] = [`${xOf(0).toFixed(1)},${yOf(result.financedPrincipal).toFixed(1)}`];
    const valPts: string[] = [`${xOf(0).toFixed(1)},${yOf(input.bikePrice).toFixed(1)}`];

    for (const r of rows) {
      balPts.push(`${xOf(r.month).toFixed(1)},${yOf(r.remainingBalance).toFixed(1)}`);
      valPts.push(`${xOf(r.month).toFixed(1)},${yOf(r.estimatedResaleValue).toFixed(1)}`);
    }

    const m24X = totalM >= 24 ? xOf(24) : null;
    return {
      maxY,
      totalM,
      balPath: `M ${balPts.join(' L ')}`,
      valPath: `M ${valPts.join(' L ')}`,
      m24X,
    };
  }, [result.monthlySchedule, result.financedPrincipal, input.bikePrice]);

  const sym = CURRENCY_META[currency].symbol;

  const channelNames: Record<string, string> = {
    creditUnion: t('chCreditUnion'),
    oemCaptive: t('chOemCaptive'),
    unsecuredPersonal: t('chUnsecured'),
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/60 dark:shadow-black/30 border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header & Currency + Presets */}
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-orange-50/70 via-white to-indigo-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Bike className="w-4 h-4 shrink-0" />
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
            {(['USD', 'EUR', 'GBP', 'CAD', 'CHF'] as MotorcycleCurrency[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                  currency === c
                    ? 'bg-orange-600 text-white shadow-sm'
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
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            {t('presetsLabel')}:
          </span>
          {(
            [
              ['usCruiser12k', t('presetUsCruiser')],
              ['usFeePadded60m', t('presetUsPadded')],
              ['usSupersport', t('presetUsSupersport')],
              ['esTrail11500', t('presetEsTrail')],
              ['frTrail14500', t('presetFrTrail')],
              ['deNaked14500', t('presetDeNaked')],
              ['deBalloon36m', t('presetDeBalloon')],
            ] as Array<[MotorcyclePresetConfig['id'], string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id)}
              className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-orange-500 hover:text-orange-700 dark:hover:text-orange-300 transition-colors"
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
          {/* Section 1: Bike & Out-the-Door Price */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 space-y-3.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('bikeSectionTitle')}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('bikeClassLabel')}
              </label>
              <select
                value={input.bikeClass}
                onChange={(e) => handleClassChange(e.target.value as MotorcycleClass)}
                className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value="cruiser">{t('classCruiser')}</option>
                <option value="naked">{t('classNaked')}</option>
                <option value="adventure">{t('classAdventure')}</option>
                <option value="supersport">{t('classSupersport')}</option>
                <option value="scooter">{t('classScooter')}</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('bikePriceLabel')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="100"
                    value={input.bikePrice === 0 ? '' : input.bikePrice}
                    onChange={(e) => updateField('bikePrice', Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('downPaymentLabel')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="100"
                    value={input.downPayment}
                    onChange={(e) => updateField('downPayment', Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('tradeInLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="100"
                  value={input.tradeInValue}
                  onChange={(e) => updateField('tradeInValue', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('salesTaxLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  step="0.25"
                  value={input.salesTaxPct}
                  onChange={(e) => updateField('salesTaxPct', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('freightDocLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="50"
                  value={input.freightAndDocFees}
                  onChange={(e) => updateField('freightAndDocFees', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('financedGearLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="50"
                  value={input.financedGear}
                  onChange={(e) => updateField('financedGear', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 items-center">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('origFeeLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={15}
                  step="0.25"
                  value={input.originationFeePct}
                  onChange={(e) => updateField('originationFeePct', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="space-y-1.5 pt-2">
                <label className="flex items-center gap-2 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.financeOriginationFee}
                    onChange={(e) => updateField('financeOriginationFee', e.target.checked)}
                    className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span>{t('financeOrigFeeLabel')}</span>
                </label>
                <label className="flex items-center gap-2 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.tradeInReducesSalesTax}
                    onChange={(e) => updateField('tradeInReducesSalesTax', e.target.checked)}
                    className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span>{t('tradeInTaxCreditLabel')}</span>
                </label>
              </div>
            </div>
          </div>

          {/* Section 2: Loan Terms, Balloon & Extra Principal */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 space-y-3.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('loanSectionTitle')}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('aprLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={45}
                  step="0.05"
                  value={input.aprPct}
                  onChange={(e) => updateField('aprPct', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('termMonthsLabel')}
                </label>
                <input
                  type="number"
                  min={6}
                  max={96}
                  step="6"
                  value={input.termMonths}
                  onChange={(e) => updateField('termMonths', Math.min(96, Math.max(6, Number(e.target.value) || 36)))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[24, 36, 48, 60, 72].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateField('termMonths', m)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                    input.termMonths === m
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-orange-400'
                  }`}
                >
                  {t('termMonthsUnit', { n: m })}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('balloonLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="250"
                  value={input.balloonAmount}
                  onChange={(e) => updateField('balloonAmount', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('extraMonthlyLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="25"
                  value={input.extraMonthlyPayment}
                  onChange={(e) => updateField('extraMonthlyPayment', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Rider TCO, 0% Rebate & 2025-2028 Tax Check */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/70 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('tcoSectionTitle')}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="min-w-0">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('fullInsLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="5"
                  value={input.monthlyFullInsurance}
                  onChange={(e) => updateField('monthlyFullInsurance', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('liabInsLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="5"
                  value={input.monthlyLiabilityInsurance}
                  onChange={(e) => updateField('monthlyLiabilityInsurance', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('maintLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  step="5"
                  value={input.monthlyMaintenanceAndTires}
                  onChange={(e) => updateField('monthlyMaintenanceAndTires', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('cashRebateLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={35}
                  step="0.5"
                  value={input.cashRebatePct}
                  onChange={(e) => updateField('cashRebatePct', Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t('taxBracketLabel')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={37}
                  step="1"
                  value={input.marginalTaxBracketPct}
                  onChange={(e) => updateField('marginalTaxBracketPct', Math.min(37, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <label className="flex items-start gap-2 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={input.isNewUsAssembledStreetBike}
                onChange={(e) => updateField('isNewUsAssembledStreetBike', e.target.checked)}
                className="rounded border-slate-300 text-orange-600 focus:ring-orange-500 mt-0.5"
              />
              <span>{t('usAssembledLabel')}</span>
            </label>
          </div>
        </div>

        {/* RIGHT PANE: RESULTS & VISUALS */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* 4 Hero KPI Cards (grid-cols-2 for sidebar safety) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-orange-600 to-amber-600 text-white shadow-md">
              <div className="text-xs font-bold uppercase tracking-wider text-orange-100">
                {t('kpiMonthlyPayment')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">
                {fmtMoney(result.monthlyPayment)}
              </div>
              <div className="text-xs text-orange-100 mt-1 font-medium">
                {t('kpiEffectiveAprSub', {
                  apr: result.effectiveAprPct.toFixed(2),
                  months: result.actualPayoffMonths,
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiTotalInterest')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-400 mt-1 tabular-nums">
                {fmtMoney(result.totalInterest)}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium">
                {t('kpiTotalCostSub', { total: fmtMoney(result.totalBikeCost) })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiMonthlyTco')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-700 dark:text-indigo-400 mt-1 tabular-nums">
                {fmtMoney(result.monthlyTcoTotal)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 font-medium">
                {t('kpiTcoSub', {
                  loan: fmtMoney(result.monthlyPayment, 0),
                  ins: fmtMoney(input.monthlyFullInsurance, 0),
                  maint: fmtMoney(input.monthlyMaintenanceAndTires, 0),
                })}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiMonth24Balance')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {fmtMoney(result.balanceAtMonth24)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 font-medium">
                {t('kpiEquitySub', {
                  resale: fmtMoney(result.resaleAtMonth24, 0),
                  equity: `${result.equityAtMonth24 >= 0 ? '+' : ''}${fmtMoney(result.equityAtMonth24, 0)}`,
                })}
              </div>
            </div>
          </div>

          {/* Contextual Alert Banners */}
          {result.feeAndGearPrincipalAdded > 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">{t('feeTrapTitle')}</div>
                <p className="mt-0.5 leading-relaxed">
                  {t('feeTrapBody', {
                    added: fmtMoney(result.feeAndGearPrincipalAdded, 0),
                    extraInt: fmtMoney(result.feeAndGearExtraInterest),
                    cleanPmt: fmtMoney(result.cleanMonthlyPaymentNoFeesGear),
                    pmt: fmtMoney(result.monthlyPayment),
                  })}
                </p>
              </div>
            </div>
          )}

          {result.interestSavedWithExtra > 1 && (
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
              {t('extraSavedBanner', {
                saved: fmtMoney(result.interestSavedWithExtra),
                months: result.monthsSaved,
              })}
            </div>
          )}

          {result.eligibleFederalDeductionYear1 > 0 && (
            <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 text-xs font-medium text-sky-900 dark:text-sky-200">
              {t('fedDeductionBanner', {
                ded: fmtMoney(result.eligibleFederalDeductionYear1),
                save: fmtMoney(result.estimatedFederalTaxSavingsYear1),
                bracket: input.marginalTaxBracketPct,
              })}
            </div>
          )}

          {/* Native SVG Cost Allocation Bar */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t('allocBarTitle')}
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                {fmtMoney(result.totalBikeCost)}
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
                    <span className="font-bold tabular-nums">{fmtMoney(seg.val, 0)}</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Native SVG Loan Balance vs. Resale Value Curve */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {t('equityChartTitle')}
                </h3>
              </div>
              <div className="flex items-center gap-2 flex-wrap text-[11px] font-bold">
                {result.maxUnderwaterDepth > 1 ? (
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                    {t('chartUnderwaterBadge', { depth: fmtMoney(result.maxUnderwaterDepth, 0) })}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    {t('chartAlwaysPositive')}
                  </span>
                )}
                {result.maxUnderwaterDepth > 1 && result.positiveEquityMonth !== null && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    {t('chartCrossoverBadge', { month: result.positiveEquityMonth })}
                  </span>
                )}
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 600 185"
                className="w-full h-auto min-w-[360px]"
                role="img"
                aria-label={t('equityChartTitle')}
              >
                {[0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = 156 - frac * 130;
                  return (
                    <g key={frac}>
                      <line
                        x1={50}
                        y1={y}
                        x2={580}
                        y2={y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="2 3"
                      />
                      <text
                        x={45}
                        y={y + 3}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 text-[9px] font-medium"
                      >
                        {fmtShort(equityCurve.maxY * frac)}
                      </text>
                    </g>
                  );
                })}

                {equityCurve.m24X !== null && (
                  <g>
                    <line
                      x1={equityCurve.m24X}
                      y1={24}
                      x2={equityCurve.m24X}
                      y2={156}
                      stroke="currentColor"
                      className="text-slate-400 dark:text-slate-500"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={equityCurve.m24X + 4}
                      y={34}
                      className="fill-slate-500 dark:fill-slate-400 text-[9px] font-bold"
                    >
                      M24
                    </text>
                  </g>
                )}

                <path
                  d={equityCurve.valPath}
                  fill="none"
                  stroke="currentColor"
                  className="text-emerald-500 dark:text-emerald-400"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
                <path
                  d={equityCurve.balPath}
                  fill="none"
                  stroke="currentColor"
                  className="text-orange-500 dark:text-orange-400"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />

                {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                  const m = Math.round(equityCurve.totalM * f);
                  const x = 50 + f * 530;
                  return (
                    <text
                      key={f}
                      x={x}
                      y={173}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[9px] font-semibold"
                    >
                      {t('monthLabel', { n: m })}
                    </text>
                  );
                })}
              </svg>
            </div>

            <div className="mt-2 flex items-center gap-4 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-1 rounded bg-orange-500 inline-block" />
                {t('chartBalanceLegend')}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-1 rounded bg-emerald-500 inline-block" />
                {t('chartResaleLegend')}
              </span>
            </div>
          </div>

          {/* 3 Interactive Data Tabs */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="flex border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 overflow-x-auto">
              {(
                [
                  ['terms', t('tabTerms')],
                  ['channels', t('tabChannels')],
                  ['schedule', t('tabSchedule')],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`px-4 py-3 text-xs font-bold whitespace-nowrap transition-colors border-b-2 ${
                    activeTab === tabKey
                      ? 'border-orange-600 text-orange-700 dark:text-orange-400 bg-white dark:bg-slate-900'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* TAB 1: TERMS & BALLOON MATRIX */}
            {activeTab === 'terms' && (
              <div className="p-4 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                      <th className="text-left py-2 font-bold">{t('termColOption')}</th>
                      <th className="text-right py-2 font-bold">{t('termColApr')}</th>
                      <th className="text-right py-2 font-bold">{t('termColBalloon')}</th>
                      <th className="text-right py-2 font-bold">{t('termColMonthly')}</th>
                      <th className="text-right py-2 font-bold">{t('termColInterest')}</th>
                      <th className="text-right py-2 font-bold">{t('termColCrd24')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.termMatrix.map((row) => {
                      const isActive =
                        (row.id === 'balloon36' && input.balloonAmount > 0 && input.termMonths === 36) ||
                        (row.id !== 'balloon36' && input.balloonAmount === 0 && row.termMonths === input.termMonths);
                      return (
                        <tr
                          key={row.id}
                          className={
                            isActive
                              ? 'bg-orange-50/70 dark:bg-orange-950/30 font-bold text-slate-900 dark:text-white'
                              : 'text-slate-700 dark:text-slate-300'
                          }
                        >
                          <td className="py-2.5 pr-2">
                            {row.id === 'balloon36'
                              ? t('termBalloonLabel')
                              : t('termMonthsUnit', { n: row.termMonths })}
                          </td>
                          <td className="py-2.5 text-right tabular-nums">{row.aprPct.toFixed(2)}%</td>
                          <td className="py-2.5 text-right tabular-nums">{fmtMoney(row.balloonAmount, 0)}</td>
                          <td className="py-2.5 text-right tabular-nums font-bold text-orange-700 dark:text-orange-400">
                            {fmtMoney(row.monthlyPayment)}
                          </td>
                          <td className="py-2.5 text-right tabular-nums">{fmtMoney(row.totalInterest)}</td>
                          <td className="py-2.5 text-right tabular-nums">{fmtMoney(row.balanceAtMonth24, 0)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 2: LENDERS, 0% REBATE BREAK-EVEN & TCO */}
            {activeTab === 'channels' && (
              <div className="p-4 space-y-5">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                    {t('chTitle')}
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                          <th className="text-left py-2 font-bold">{t('chColChannel')}</th>
                          <th className="text-right py-2 font-bold">{t('chColApr')}</th>
                          <th className="text-right py-2 font-bold">{t('chColLoan')}</th>
                          <th className="text-right py-2 font-bold">{t('chColIns')}</th>
                          <th className="text-right py-2 font-bold">{t('chColTotal')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {result.channelComparison.map((ch) => (
                          <tr key={ch.id} className="text-slate-700 dark:text-slate-300">
                            <td className="py-2.5 pr-2 font-semibold">{channelNames[ch.id]}</td>
                            <td className="py-2.5 text-right tabular-nums">{ch.aprPct.toFixed(2)}%</td>
                            <td className="py-2.5 text-right tabular-nums">{fmtMoney(ch.monthlyLoanPayment)}</td>
                            <td className="py-2.5 text-right tabular-nums">{fmtMoney(ch.monthlyInsurance, 0)}</td>
                            <td className="py-2.5 text-right tabular-nums font-bold text-indigo-700 dark:text-indigo-400">
                              {fmtMoney(ch.totalMonthlyOutflow)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 0% Dealer Promo vs Cash Discount Break-Even */}
                <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 dark:text-indigo-200">
                    <BadgePercent className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>{t('rebateTitle')}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{t('rebateZeroLabel')}</div>
                      <div className="font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {fmtMoney(result.zeroAprVsRebate.zeroAprTotalCost)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t('rebateBankLabel', { pct: input.cashRebatePct, apr: input.aprPct })}
                      </div>
                      <div className="font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {fmtMoney(result.zeroAprVsRebate.rebateBankTotalCost)}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t('rebateBreakEvenLabel')}
                      </div>
                      <div className="font-extrabold text-indigo-700 dark:text-indigo-400 tabular-nums mt-0.5">
                        {result.zeroAprVsRebate.breakEvenRebatePct.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                    {result.zeroAprVsRebate.netSavingsWithRebate >= 0
                      ? t('rebateWinnerBank', { amt: fmtMoney(result.zeroAprVsRebate.netSavingsWithRebate) })
                      : t('rebateWinnerZero', {
                          amt: fmtMoney(Math.abs(result.zeroAprVsRebate.netSavingsWithRebate)),
                          pct: input.cashRebatePct,
                        })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: AMORTIZATION & EQUITY SCHEDULE */}
            {activeTab === 'schedule' && (
              <div className="p-4 space-y-3">
                <div className="flex gap-2">
                  {(
                    [
                      ['annual', t('schedAnnual')],
                      ['monthly', t('schedMonthly')],
                    ] as const
                  ).map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setSchedView(k)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                        schedView === k
                          ? 'bg-orange-600 dark:bg-orange-500 text-white border-orange-600 dark:border-orange-500'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto max-h-72">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-white dark:bg-slate-900">
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                        <th className="text-left py-2 font-bold">{t('schedColPeriod')}</th>
                        <th className="text-right py-2 font-bold">{t('schedColPrincipal')}</th>
                        <th className="text-right py-2 font-bold">{t('schedColInterest')}</th>
                        <th className="text-right py-2 font-bold">{t('schedColBalance')}</th>
                        <th className="text-right py-2 font-bold">{t('schedColResale')}</th>
                        <th className="text-right py-2 font-bold">{t('schedColEquity')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {schedView === 'annual'
                        ? result.annualSchedule.map((row) => (
                            <tr key={row.year} className="text-slate-700 dark:text-slate-300">
                              <td className="py-2 font-bold">{t('yearLabel', { n: row.year })}</td>
                              <td className="py-2 text-right tabular-nums">{fmtMoney(row.principalPaidYear, 0)}</td>
                              <td className="py-2 text-right tabular-nums text-rose-600 dark:text-rose-400">
                                {fmtMoney(row.interestPaidYear, 0)}
                              </td>
                              <td className="py-2 text-right tabular-nums font-semibold">
                                {fmtMoney(row.endingBalance, 0)}
                              </td>
                              <td className="py-2 text-right tabular-nums">{fmtMoney(row.estimatedResaleValue, 0)}</td>
                              <td
                                className={`py-2 text-right tabular-nums font-bold ${
                                  row.equity >= 0
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-rose-600 dark:text-rose-400'
                                }`}
                              >
                                {row.equity >= 0 ? '+' : ''}
                                {fmtMoney(row.equity, 0)}
                              </td>
                            </tr>
                          ))
                        : result.monthlySchedule.map((row) => (
                            <tr key={row.month} className="text-slate-700 dark:text-slate-300">
                              <td className="py-1.5 font-semibold">{t('monthLabel', { n: row.month })}</td>
                              <td className="py-1.5 text-right tabular-nums">
                                {fmtMoney(row.principalPaid + row.extraPrincipalPaid + row.balloonPaid)}
                              </td>
                              <td className="py-1.5 text-right tabular-nums text-rose-600 dark:text-rose-400">
                                {fmtMoney(row.interestPaid)}
                              </td>
                              <td className="py-1.5 text-right tabular-nums">{fmtMoney(row.remainingBalance)}</td>
                              <td className="py-1.5 text-right tabular-nums">
                                {fmtMoney(row.estimatedResaleValue, 0)}
                              </td>
                              <td
                                className={`py-1.5 text-right tabular-nums font-semibold ${
                                  row.equity >= 0
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-rose-600 dark:text-rose-400'
                                }`}
                              >
                                {row.equity >= 0 ? '+' : ''}
                                {fmtMoney(row.equity, 0)}
                              </td>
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
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-orange-600 text-white hover:bg-orange-700 transition-colors"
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
