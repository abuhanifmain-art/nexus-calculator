'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_AFFORD_PRESETS,
  calculateHouseAffordability,
  exportAffordabilityCsv,
  localeToAffordRegion,
  type AffordMode,
  type AffordRegionCode,
  type BindingConstraint,
  type HouseAffordabilityInput,
} from '@/lib/utils/houseAffordabilityEngine';
import {
  Home,
  Layers,
  Landmark,
  Activity,
  Download,
  Share2,
  Check,
  RotateCcw,
  AlertTriangle,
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

export function HouseAffordabilityCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('HouseAffordabilityCalculator');
  const defaultRegion = localeToAffordRegion(locale);

  const [input, setInput] = useState<HouseAffordabilityInput>(() => ({
    ...REGIONAL_AFFORD_PRESETS[defaultRegion].input,
  }));
  const [mode, setMode] = useState<AffordMode>('budget');
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('inc') && !params.has('reg') && !params.has('cash')) return;
    const regParam = params.get('reg') as AffordRegionCode | null;
    const base =
      regParam && regParam in REGIONAL_AFFORD_PRESETS
        ? REGIONAL_AFFORD_PRESETS[regParam].input
        : REGIONAL_AFFORD_PRESETS[defaultRegion].input;

    const next: HouseAffordabilityInput = {
      ...base,
      annualIncome: params.has('inc') ? parseNonNeg(params.get('inc')!, base.annualIncome) : base.annualIncome,
      monthlyDebts: params.has('debt') ? parseNonNeg(params.get('debt')!, base.monthlyDebts) : base.monthlyDebts,
      availableCash: params.has('cash') ? parseNonNeg(params.get('cash')!, base.availableCash) : base.availableCash,
      interestRatePct: params.has('rate') ? parseNonNeg(params.get('rate')!, base.interestRatePct) : base.interestRatePct,
      loanTermYears: params.has('term') ? parseNonNeg(params.get('term')!, base.loanTermYears) : base.loanTermYears,
      frontEndDtiPct: params.has('fdti') ? parseNonNeg(params.get('fdti')!, base.frontEndDtiPct) : base.frontEndDtiPct,
      backEndDtiPct: params.has('bdti') ? parseNonNeg(params.get('bdti')!, base.backEndDtiPct) : base.backEndDtiPct,
      propertyTaxRatePct: params.has('tax') ? parseNonNeg(params.get('tax')!, base.propertyTaxRatePct) : base.propertyTaxRatePct,
      annualInsurance: params.has('ins') ? parseNonNeg(params.get('ins')!, base.annualInsurance) : base.annualInsurance,
      monthlyHoa: params.has('hoa') ? parseNonNeg(params.get('hoa')!, base.monthlyHoa) : base.monthlyHoa,
      closingCostPct: params.has('cc') ? parseNonNeg(params.get('cc')!, base.closingCostPct) : base.closingCostPct,
      minDownPaymentPct: params.has('mdp') ? parseNonNeg(params.get('mdp')!, base.minDownPaymentPct) : base.minDownPaymentPct,
    };
    const m = params.get('m') as AffordMode | null;
    if (m === 'budget' || m === 'tiers' || m === 'programs' || m === 'stress') {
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

  const result = useMemo(() => calculateHouseAffordability(input), [input]);
  const primary = result.primary;

  const updateField = <K extends keyof HouseAffordabilityInput>(
    key: K,
    val: HouseAffordabilityInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (region: AffordRegionCode) => {
    setInput({ ...REGIONAL_AFFORD_PRESETS[region].input });
  };

  const handleReset = () => {
    applyPreset(defaultRegion);
    setMode('budget');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      inc: String(input.annualIncome),
      debt: String(input.monthlyDebts),
      cash: String(input.availableCash),
      rate: String(input.interestRatePct),
      term: String(input.loanTermYears),
      fdti: String(input.frontEndDtiPct),
      bdti: String(input.backEndDtiPct),
      tax: String(input.propertyTaxRatePct),
      ins: String(input.annualInsurance),
      hoa: String(input.monthlyHoa),
      cc: String(input.closingCostPct),
      mdp: String(input.minDownPaymentPct),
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
    const csv = exportAffordabilityCsv(result.stressRows, [
      t('colRate'),
      t('colShock'),
      t('colMaxPrice'),
      t('colPriceDiff'),
      t('colMonthlyPmt'),
      t('colLifetimeInt'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `house-affordability-${input.region.toLowerCase()}-2026.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const getConstraintLabel = (c: BindingConstraint) => {
    if (c === 'cash') return t('bindCash');
    if (c === 'back_dti') return t('bindBackDti');
    return t('bindFrontDti');
  };

  const getTierLabel = (id: 'conservative' | 'balanced' | 'stretch') => {
    if (id === 'conservative') return t('tierConservative');
    if (id === 'stretch') return t('tierStretch');
    return t('tierBalanced');
  };

  const getProgramLabel = (id: string) => {
    const map: Record<string, string> = {
      conv20: t('progConv20'),
      conv5: t('progConv5'),
      fha: t('progFha'),
      va: t('progVa'),
      eu15: t('progEu15'),
      eu20: t('progEu20'),
      eu25: t('progEu25'),
      eu30: t('progEu30'),
    };
    return map[id] || id;
  };

  // ── SVG 1: Pure Inline Monthly Housing Donut Segments ──
  const donutSegments = useMemo(() => {
    const items = [
      { key: 'pi', label: t('itemPi'), val: primary.monthlyPrincipalInterest, color: '#10b981' },
      { key: 'tax', label: t('itemTax'), val: primary.monthlyPropertyTax, color: '#6366f1' },
      { key: 'ins', label: t('itemIns'), val: primary.monthlyHomeInsurance, color: '#f59e0b' },
      {
        key: 'pmi',
        label: input.alwaysApplyInsurance ? t('itemBorrowerIns') : t('itemPmi'),
        val: primary.monthlyPmiOrBorrowerIns,
        color: '#f43f5e',
      },
      { key: 'hoa', label: t('itemHoa'), val: primary.monthlyHoa, color: '#8b5cf6' },
    ].filter((x) => x.val > 0.5);

    const total = Math.max(1, items.reduce((s, x) => s + x.val, 0));
    const R = 64;
    const C = 2 * Math.PI * R;
    let offset = 0;

    return items.map((item) => {
      const frac = item.val / total;
      const len = frac * C;
      const seg = { ...item, pct: frac * 100, dashArray: `${len.toFixed(2)} ${(C - len).toFixed(2)}`, dashOffset: -offset };
      offset += len;
      return seg;
    });
  }, [primary, input.alwaysApplyInsurance, t]);

  // ── SVG 2: Interest-Rate Stress Buying Power Curve ──
  const stressSvg = useMemo(() => {
    const W = 640;
    const H = 220;
    const padL = 68;
    const padR = 24;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const rows = result.stressRows;
    const maxVal = Math.max(...rows.map((r) => r.maxHomePrice), 100000) * 1.06;
    const minVal = Math.max(0, Math.min(...rows.map((r) => r.maxHomePrice)) * 0.85);
    const span = Math.max(1, maxVal - minVal);

    const xOf = (i: number) => padL + (i / Math.max(1, rows.length - 1)) * plotW;
    const yOf = (v: number) => padT + plotH - ((v - minVal) / span) * plotH;

    const linePath = rows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(r.maxHomePrice).toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L ${xOf(rows.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xOf(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const yTicks = [0, 0.5, 1].map((f) => {
      const val = minVal + span * f;
      return { val, y: yOf(val) };
    });

    return { W, H, padL, padR, padT, padB, rows, xOf, yOf, linePath, areaPath, yTicks };
  }, [result.stressRows]);

  const cashTotalUsed = primary.downPayment + primary.closingCosts;
  const downSharePct = cashTotalUsed > 0 ? (primary.downPayment / cashTotalUsed) * 100 : 100;

  const tabs: Array<{ id: AffordMode; label: string; icon: React.ReactNode }> = [
    { id: 'budget', label: t('tabBudget'), icon: <Home className="w-4 h-4" /> },
    { id: 'tiers', label: t('tabTiers'), icon: <Layers className="w-4 h-4" /> },
    { id: 'programs', label: t('tabPrograms'), icon: <Landmark className="w-4 h-4" /> },
    { id: 'stress', label: t('tabStress'), icon: <Activity className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6" data-calculator={calcDef?.slug || 'house-affordability-calculator'}>
      {/* Regional Presets & Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            {t('regionLabel')}
          </span>
          {(['US', 'DE', 'FR', 'ES'] as AffordRegionCode[]).map((reg) => {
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
                {REGIONAL_AFFORD_PRESETS[reg].label}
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
        {/* LEFT COLUMN: Inputs */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Home className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t('inputsHeading')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {input.incomeBasis === 'net' ? t('annualIncomeNet') : t('annualIncomeGross')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={2000}
                value={input.annualIncome}
                onChange={(e) => updateField('annualIncome', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('monthlyDebts')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={input.monthlyDebts}
                onChange={(e) => updateField('monthlyDebts', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('availableCash')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                value={input.availableCash}
                onChange={(e) => updateField('availableCash', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('interestRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.05}
                value={input.interestRatePct}
                onChange={(e) => updateField('interestRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('loanTerm')} ({t('yrsShort')})
              </label>
              <input
                type="number"
                min={5}
                max={40}
                step={1}
                value={input.loanTermYears}
                onChange={(e) => updateField('loanTermYears', parseNonNeg(e.target.value, 25))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('frontDti')} (%)
              </label>
              <input
                type="number"
                min={10}
                max={55}
                step={1}
                value={input.frontEndDtiPct}
                onChange={(e) => updateField('frontEndDtiPct', parseNonNeg(e.target.value, 28))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('backDti')} (%)
              </label>
              <input
                type="number"
                min={15}
                max={60}
                step={1}
                value={input.backEndDtiPct}
                onChange={(e) => updateField('backEndDtiPct', parseNonNeg(e.target.value, 36))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('closingCosts')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.25}
                value={input.closingCostPct}
                onChange={(e) => updateField('closingCostPct', parseNonNeg(e.target.value, 3))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('minDownPct')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                step={1}
                value={input.minDownPaymentPct}
                onChange={(e) => updateField('minDownPaymentPct', parseNonNeg(e.target.value, 5))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('propertyTax')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={5}
                step={0.05}
                value={input.propertyTaxRatePct}
                onChange={(e) => updateField('propertyTaxRatePct', parseNonNeg(e.target.value, 1))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {input.alwaysApplyInsurance ? t('borrowerInsRate') : t('pmiRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={3}
                step={0.05}
                value={input.pmiRatePct}
                onChange={(e) => updateField('pmiRatePct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('annualIns')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={input.annualInsurance}
                onChange={(e) => updateField('annualInsurance', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('monthlyHoa')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={25}
                value={input.monthlyHoa}
                onChange={(e) => updateField('monthlyHoa', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Hero KPIs & Active Mode */}
        <div className="lg:col-span-7 space-y-5">
          {/* 4 Hero KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-4 rounded-2xl shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                {t('kpiMaxPrice')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold mt-1">
                {fmtMoney(primary.maxHomePrice)}
              </div>
              <div className="text-[11px] text-emerald-100 mt-0.5">
                {t('ltvShort')}: {fmtNum(primary.ltvPct, 1)}%
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiMonthlyHousing')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {fmtMoney(primary.totalMonthlyHousing)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t('dtiShort')}: {fmtNum(primary.frontEndDtiPct, 1)}% / {fmtNum(primary.backEndDtiPct, 1)}%
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiLoanAmount')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtCompact(primary.loanAmount)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t('cashDownLabel')}: {fmtCompact(primary.downPayment)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiLeftover')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtMoney(primary.monthlyLeftover)}
              </div>
              <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
                {t('constraintLabel')}: {getConstraintLabel(primary.bindingConstraint)}
              </div>
            </div>
          </div>

          {/* Binding Constraint & Jumbo Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-slate-700 dark:text-slate-300">
              <span>
                <strong>{t('incomeCapShort')}:</strong> {fmtMoney(result.incomeCapPrice)}
              </span>
              <span className="text-slate-300 dark:text-slate-600">|</span>
              <span>
                <strong>{t('cashCapShort')}:</strong> {fmtMoney(result.cashCapPrice)}
              </span>
            </div>
            {result.isJumboLoan && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                {t('jumboAlert')}
              </span>
            )}
          </div>

          {/* MODE 1: BUDGET, SVG DONUT & CASH-TO-CLOSE SPLIT */}
          {mode === 'budget' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                {/* Inline SVG Donut */}
                <div className="md:col-span-5 flex justify-center">
                  <svg viewBox="0 0 180 180" className="w-44 h-44" role="img" aria-label={t('breakdownHeading')}>
                    <circle cx="90" cy="90" r="64" fill="none" stroke="currentColor" strokeWidth="22" className="text-slate-100 dark:text-slate-800" />
                    <g transform="rotate(-90 90 90)">
                      {donutSegments.map((seg) => (
                        <circle
                          key={seg.key}
                          cx="90"
                          cy="90"
                          r="64"
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="22"
                          strokeDasharray={seg.dashArray}
                          strokeDashoffset={seg.dashOffset}
                        />
                      ))}
                    </g>
                    <text x="90" y="84" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-semibold uppercase">
                      {t('allInHousingLabel')}
                    </text>
                    <text x="90" y="104" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[17px] font-extrabold">
                      {fmtMoney(primary.totalMonthlyHousing)}
                    </text>
                  </svg>
                </div>

                {/* Breakdown List */}
                <div className="md:col-span-7 space-y-2.5 text-xs sm:text-sm">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                    {t('breakdownHeading')}
                  </h3>
                  {donutSegments.map((seg) => (
                    <div key={seg.key} className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                        {seg.label}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {fmtMoney(seg.val)}{' '}
                        <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                          ({fmtNum(seg.pct, 0)}%)
                        </span>
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{t('bankPmtLabel')}: <strong className="text-slate-800 dark:text-slate-200">{fmtMoney(primary.monthlyBankPayment)}</strong></span>
                    <span>{t('lifetimeInterestLabel')}: <strong className="text-slate-800 dark:text-slate-200">{fmtCompact(result.totalInterestLifetime)}</strong></span>
                  </div>
                </div>
              </div>

              {/* Cash-to-Close Bar */}
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  <span>{t('cashSplitHeading')}</span>
                  <span>{fmtMoney(cashTotalUsed)}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                  <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, Math.max(0, downSharePct))}%` }} />
                  <div className="h-full bg-amber-500" style={{ width: `${Math.min(100, Math.max(0, 100 - downSharePct))}%` }} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    {t('cashDownLabel')}: <strong className="text-slate-900 dark:text-white">{fmtMoney(primary.downPayment)}</strong> ({fmtNum(downSharePct, 0)}%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    {t('cashClosingLabel')}: <strong className="text-slate-900 dark:text-white">{fmtMoney(primary.closingCosts)}</strong> ({fmtNum(100 - downSharePct, 0)}%)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* MODE 2: 3-TIER COMFORT MATRIX */}
          {mode === 'tiers' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">{t('tiersHeading')}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{t('tiersSubtitle')}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">{t('colTier')}</th>
                      <th className="py-2 px-2 font-semibold">{t('colDtiRule')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colMaxPrice')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colMonthlyPmt')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colLeftover')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colLimitBy')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.tiers.map((tr) => (
                      <tr
                        key={tr.id}
                        className={tr.id === 'balanced' ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}
                      >
                        <td className="py-2.5 pr-2 font-bold text-slate-900 dark:text-white">{getTierLabel(tr.id)}</td>
                        <td className="py-2.5 px-2 text-slate-600 dark:text-slate-400">{tr.frontDtiCapPct}% / {tr.backDtiCapPct}%</td>
                        <td className="py-2.5 px-2 text-right font-extrabold text-emerald-600 dark:text-emerald-400">{fmtMoney(tr.maxHomePrice)}</td>
                        <td className="py-2.5 px-2 text-right font-semibold text-slate-900 dark:text-white">{fmtMoney(tr.totalMonthlyHousing)}</td>
                        <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-300">{fmtMoney(tr.monthlyLeftover)}</td>
                        <td className="py-2.5 pl-2 text-right text-xs font-semibold text-amber-600 dark:text-amber-400">{getConstraintLabel(tr.bindingConstraint)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 3: LOAN PROGRAM / TERM COMPARISON */}
          {mode === 'programs' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">{t('programsHeading')}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{t('programsSubtitle')}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">{t('colProgram')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colRateTerm')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colMaxPrice')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colPmiMip')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colMonthlyPmt')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.programs.map((pr) => (
                      <tr key={pr.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 pr-2 font-bold text-slate-900 dark:text-white">{getProgramLabel(pr.id)}</td>
                        <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-400">{fmtNum(pr.ratePct, 2)}% · {pr.termYears}{t('yrsShort')}</td>
                        <td className="py-2.5 px-2 text-right font-extrabold text-emerald-600 dark:text-emerald-400">{fmtMoney(pr.maxHomePrice)}</td>
                        <td className="py-2.5 px-2 text-right text-rose-600 dark:text-rose-400">{fmtMoney(pr.monthlyPmiOrMip)}</td>
                        <td className="py-2.5 pl-2 text-right font-semibold text-slate-900 dark:text-white">{fmtMoney(pr.totalMonthlyHousing)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 4: INTEREST RATE STRESS SVG & TABLE */}
          {mode === 'stress' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{t('stressHeading')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{t('stressSubtitle')}</p>
                <svg viewBox={`0 0 ${stressSvg.W} ${stressSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartStressTitle')}>
                  {stressSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line x1={stressSvg.padL} x2={stressSvg.W - stressSvg.padR} y1={tk.y} y2={tk.y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                      <text x={stressSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {fmtCompact(tk.val)}
                      </text>
                    </g>
                  ))}
                  <path d={stressSvg.areaPath} fill="#10b981" fillOpacity="0.12" />
                  <path d={stressSvg.linePath} fill="none" stroke="#10b981" strokeWidth="2.75" strokeLinecap="round" />
                  {stressSvg.rows.map((r, i) => (
                    <g key={r.deltaPct}>
                      <circle
                        cx={stressSvg.xOf(i)}
                        cy={stressSvg.yOf(r.maxHomePrice)}
                        r={r.deltaPct === 0 ? 5.5 : 3.5}
                        fill={r.deltaPct === 0 ? '#6366f1' : '#10b981'}
                      />
                      <text x={stressSvg.xOf(i)} y={stressSvg.H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {fmtNum(r.ratePct, 2)}%
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">{t('colRate')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colShock')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colMaxPrice')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colPriceDiff')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colMonthlyPmt')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colLifetimeInt')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.stressRows.map((r) => (
                      <tr
                        key={r.deltaPct}
                        className={r.deltaPct === 0 ? 'bg-indigo-50/50 dark:bg-indigo-950/20 font-semibold' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}
                      >
                        <td className="py-2 pr-2 font-bold text-slate-900 dark:text-white">{fmtNum(r.ratePct, 2)}%</td>
                        <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                          {r.deltaPct > 0 ? '+' : ''}{fmtNum(r.deltaPct, 1)}%
                        </td>
                        <td className="py-2 px-2 text-right font-bold text-emerald-600 dark:text-emerald-400">{fmtMoney(r.maxHomePrice)}</td>
                        <td
                          className={`py-2 px-2 text-right font-semibold ${
                            r.priceDiffVsBase > 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : r.priceDiffVsBase < 0
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {r.priceDiffVsBase > 0 ? '+' : ''}
                          {fmtMoney(r.priceDiffVsBase)}
                        </td>
                        <td className="py-2 px-2 text-right text-slate-700 dark:text-slate-300">{fmtMoney(r.monthlyHousing)}</td>
                        <td className="py-2 pl-2 text-right text-slate-600 dark:text-slate-400">{fmtCompact(r.totalInterestLifetime)}</td>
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
}
