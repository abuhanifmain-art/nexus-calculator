'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_JUMBO_PRESETS,
  FHFA_2026_LIMITS,
  US_2026_MORTGAGE_DEBT_CAP,
  US_2026_SALT_CAP,
  FR_2026_HCSF_MAX_DTI_PCT,
  calculateJumboMortgage,
  exportJumboScheduleCsv,
  localeToJumboRegion,
  type CountyTier,
  type JumboMode,
  type JumboMortgageInput,
  type RegionCode,
} from '@/lib/utils/jumboMortgageEngine';
import {
  Building2,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Download,
  Share2,
  Check,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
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

export function JumboMortgageCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('JumboMortgageCalculator');
  const defaultRegion = localeToJumboRegion(locale);

  const [input, setInput] = useState<JumboMortgageInput>(() => ({
    ...REGIONAL_JUMBO_PRESETS[defaultRegion].input,
  }));
  const [mode, setMode] = useState<JumboMode>('piti_reserves');
  const [showAllRows, setShowAllRows] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('hp') && !params.has('reg') && !params.has('rate')) return;
    const regParam = params.get('reg') as RegionCode | null;
    const base =
      regParam && regParam in REGIONAL_JUMBO_PRESETS
        ? REGIONAL_JUMBO_PRESETS[regParam].input
        : REGIONAL_JUMBO_PRESETS[defaultRegion].input;
    const ctParam = params.get('ct') as CountyTier | null;

    const next: JumboMortgageInput = {
      ...base,
      homePrice: params.has('hp') ? parseNonNeg(params.get('hp')!, base.homePrice) : base.homePrice,
      downPaymentPct: params.has('dp') ? parseNonNeg(params.get('dp')!, base.downPaymentPct) : base.downPaymentPct,
      interestRatePct: params.has('rate') ? parseNonNeg(params.get('rate')!, base.interestRatePct) : base.interestRatePct,
      loanTermYears: params.has('term') ? parseNonNeg(params.get('term')!, base.loanTermYears) : base.loanTermYears,
      propertyTaxRatePct: params.has('pt') ? parseNonNeg(params.get('pt')!, base.propertyTaxRatePct) : base.propertyTaxRatePct,
      annualInsurance: params.has('ins') ? parseNonNeg(params.get('ins')!, base.annualInsurance) : base.annualInsurance,
      monthlyHoa: params.has('hoa') ? parseNonNeg(params.get('hoa')!, base.monthlyHoa) : base.monthlyHoa,
      closingCostsPct: params.has('cc') ? parseNonNeg(params.get('cc')!, base.closingCostsPct) : base.closingCostsPct,
      annualGrossIncome: params.has('inc') ? parseNonNeg(params.get('inc')!, base.annualGrossIncome) : base.annualGrossIncome,
      monthlyOtherDebts: params.has('deb') ? parseNonNeg(params.get('deb')!, base.monthlyOtherDebts) : base.monthlyOtherDebts,
      reserveMonthsTarget: params.has('res') ? parseNonNeg(params.get('res')!, base.reserveMonthsTarget) : base.reserveMonthsTarget,
      countyTier: ctParam === 'high_cost' || ctParam === 'baseline' ? ctParam : base.countyTier,
      belWertVHaircutPct: params.has('bw') ? parseNonNeg(params.get('bw')!, base.belWertVHaircutPct) : base.belWertVHaircutPct,
    };
    const m = params.get('m') as JumboMode | null;
    if (m === 'piti_reserves' || m === 'ltv_tiers' || m === 'piggyback_tax' || m === 'structures') {
      setMode(m);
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

  const fmtNum = useCallback(
    (val: number, decimals = 1) =>
      new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const result = useMemo(() => calculateJumboMortgage(input), [input]);

  const updateField = <K extends keyof JumboMortgageInput>(key: K, val: JumboMortgageInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (region: RegionCode) => {
    setInput({ ...REGIONAL_JUMBO_PRESETS[region].input });
  };

  const handleReset = () => {
    setInput({ ...REGIONAL_JUMBO_PRESETS[defaultRegion].input });
    setMode('piti_reserves');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      hp: String(input.homePrice),
      dp: String(input.downPaymentPct),
      rate: String(input.interestRatePct),
      term: String(input.loanTermYears),
      pt: String(input.propertyTaxRatePct),
      ins: String(input.annualInsurance),
      hoa: String(input.monthlyHoa),
      cc: String(input.closingCostsPct),
      inc: String(input.annualGrossIncome),
      deb: String(input.monthlyOtherDebts),
      res: String(input.reserveMonthsTarget),
      ct: input.countyTier,
      bw: String(input.belWertVHaircutPct),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadCsv = () => {
    const headers = [
      t('colYear'),
      t('colAnnualPayment'),
      t('colPrincipal'),
      t('colInterest'),
      t('colEndBalance'),
      t('colCumInterest'),
      t('colEquity'),
    ];
    const csv = exportJumboScheduleCsv(result.schedule, headers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `jumbo-mortgage-${input.region.toLowerCase()}-2026.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // ── SVG 1: Monthly PITI Composition Donut ──
  const donutSegments = useMemo(() => {
    const total = Math.max(1, result.totalMonthlyPiti);
    const items = [
      { key: 'pi', val: result.monthlyPI, color: '#10b981', label: t('slicePI') },
      { key: 'tax', val: result.monthlyPropertyTax, color: '#f59e0b', label: t('sliceTax') },
      { key: 'ins', val: result.monthlyInsurance + result.monthlyBorrowerInsurance, color: '#6366f1', label: t('sliceIns') },
      { key: 'hoa', val: result.monthlyHoa, color: '#ec4899', label: t('sliceHoa') },
    ].filter((i) => i.val > 0);

    const C = 2 * Math.PI * 52;
    let offset = 0;
    return items.map((item) => {
      const frac = item.val / total;
      const len = frac * C;
      const seg = { ...item, pct: frac * 100, dashArray: `${len.toFixed(1)} ${(C - len).toFixed(1)}`, dashOffset: -offset };
      offset += len;
      return seg;
    });
  }, [result, t]);

  // ── SVG 2: Loan Balance vs. Home Equity Trajectory ──
  const amortSvg = useMemo(() => {
    const W = 640;
    const H = 240;
    const padL = 64;
    const padR = 20;
    const padT = 16;
    const padB = 32;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const rows = result.schedule;
    const n = Math.max(1, rows.length);
    const maxVal = Math.max(input.homePrice, result.loanAmount, 100000);

    const xOf = (yr: number) => padL + ((yr - 1) / Math.max(1, n - 1)) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.min(val, maxVal) / maxVal) * plotH;

    const balPath = rows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(r.year).toFixed(1)} ${yOf(r.endingBalance).toFixed(1)}`)
      .join(' ');
    const eqPath = rows
      .map((r, i) => `${i === 0 ? 'M' : 'L'} ${xOf(r.year).toFixed(1)} ${yOf(r.equityBuilt).toFixed(1)}`)
      .join(' ');

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ val: maxVal * f, y: yOf(maxVal * f) }));
    const step = Math.max(5, Math.round(n / 6 / 5) * 5);
    const xTicks: number[] = [1];
    for (let y = step; y < n; y += step) xTicks.push(y);
    if (xTicks[xTicks.length - 1] !== n) xTicks.push(n);

    return { W, H, padL, padR, padT, padB, xOf, balPath, eqPath, yTicks, xTicks };
  }, [result.schedule, input.homePrice, result.loanAmount]);

  const visibleSchedule = showAllRows ? result.schedule : result.schedule.slice(0, 12);

  const tabs: Array<{ id: JumboMode; label: string; icon: React.ReactNode }> = [
    { id: 'piti_reserves', label: t('tabPitiReserves'), icon: <Building2 className="w-4 h-4" /> },
    { id: 'ltv_tiers', label: t('tabLtvTiers'), icon: <Layers className="w-4 h-4" /> },
    { id: 'piggyback_tax', label: t('tabPiggybackTax'), icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'structures', label: t('tabStructures'), icon: <SlidersHorizontal className="w-4 h-4" /> },
  ];

  const getStructLabel = (id: 'fixed_30' | 'fixed_15' | 'arm_7_6' | 'private_bank') => {
    if (id === 'fixed_30') return t('structBaseFixed');
    if (id === 'fixed_15') return t('structFixed15');
    if (id === 'arm_7_6') return t('structArm76');
    return t('structPrivateBank');
  };

  return (
    <div className="space-y-6" data-calculator={calcDef?.slug || 'jumbo-mortgage-calculator'}>
      {/* Regional Presets & Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            {t('regionLabel')}
          </span>
          {(['US', 'DE', 'FR', 'ES'] as RegionCode[]).map((reg) => {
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
                {REGIONAL_JUMBO_PRESETS[reg].label}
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
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t('inputsHeading')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('homePrice')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={100000}
                step={25000}
                value={input.homePrice}
                onChange={(e) => updateField('homePrice', parseNonNeg(e.target.value, 100000))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('downPaymentPct')} ({fmtCompact(result.downPaymentAmount)})
              </label>
              <input
                type="number"
                min={5}
                max={80}
                step={1}
                value={input.downPaymentPct}
                onChange={(e) => updateField('downPaymentPct', parseNonNeg(e.target.value, 20))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('interestRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={18}
                step={0.125}
                value={input.interestRatePct}
                onChange={(e) => updateField('interestRatePct', parseNonNeg(e.target.value, 6))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('loanTerm')} ({t('yrsShort')})
              </label>
              <input
                type="number"
                min={10}
                max={40}
                step={5}
                value={input.loanTermYears}
                onChange={(e) => updateField('loanTermYears', parseNonNeg(e.target.value, 30))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('closingCosts')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={0.25}
                value={input.closingCostsPct}
                onChange={(e) => updateField('closingCostsPct', parseNonNeg(e.target.value, 3))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('propertyTax')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={5}
                step={0.05}
                value={input.propertyTaxRatePct}
                onChange={(e) => updateField('propertyTaxRatePct', parseNonNeg(e.target.value, 1))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('annualInsurance')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={200}
                value={input.annualInsurance}
                onChange={(e) => updateField('annualInsurance', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('monthlyHoa')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={input.monthlyHoa}
                onChange={(e) => updateField('monthlyHoa', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('annualIncome')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={12000}
                step={10000}
                value={input.annualGrossIncome}
                onChange={(e) => updateField('annualGrossIncome', parseNonNeg(e.target.value, 12000))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('otherDebtsMo')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={input.monthlyOtherDebts}
                onChange={(e) => updateField('monthlyOtherDebts', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Reserve Months & Region-Specific Controls */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('reserveMonthsLabel')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[6, 12, 18].map((mo) => (
                  <button
                    key={mo}
                    type="button"
                    onClick={() => updateField('reserveMonthsTarget', mo)}
                    className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      input.reserveMonthsTarget === mo
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {mo} {t('moShort')}
                  </button>
                ))}
              </div>
            </div>

            {input.region === 'US' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('countyTierLabel')}
                  </label>
                  <select
                    value={input.countyTier}
                    onChange={(e) => updateField('countyTier', e.target.value as CountyTier)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="baseline">{t('tierBaseline')}</option>
                    <option value="high_cost">{t('tierHighCost')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('helocRateLabel')} (%)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={18}
                    step={0.25}
                    value={input.helocPiggybackRatePct}
                    onChange={(e) => updateField('helocPiggybackRatePct', parseNonNeg(e.target.value, 8))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}

            {input.region === 'DE' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t('deHaircutLabel')}
                  </label>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    −{input.belWertVHaircutPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  step={5}
                  value={input.belWertVHaircutPct}
                  onChange={(e) => updateField('belWertVHaircutPct', Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Classification Banner, KPIs & Active Mode */}
        <div className="lg:col-span-7 space-y-5">
          {/* Classification Banner */}
          <div
            className={`p-5 rounded-2xl border shadow-sm ${
              result.loanClassification === 'jumbo'
                ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-emerald-500'
                : 'bg-gradient-to-br from-indigo-600 to-slate-800 text-white border-indigo-500'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/85">
                {result.loanClassification === 'jumbo' ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                {result.loanClassification === 'jumbo'
                  ? t('badgeJumbo')
                  : result.loanClassification === 'high_cost_conforming'
                    ? t('badgeHighCost')
                    : t('badgeConforming')}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/15">
                LTV {fmtNum(result.ltvPct, 1)}% · DTI {fmtNum(result.backEndDtiPct, 1)}%
              </span>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-3 mt-2">
              <div>
                <div className="text-xs text-white/80">{t('heroMonthlyPiti')}</div>
                <div className="text-2xl sm:text-3xl font-extrabold">
                  {fmtMoney(result.totalMonthlyPiti, 2)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-white/80">{t('heroLoanAmount')}</div>
                <div className="text-lg sm:text-xl font-bold">{fmtMoney(result.loanAmount)}</div>
              </div>
            </div>

            {input.region === 'US' && (
              <div className="text-xs text-white/90 mt-2">
                {t('fhfaLimitNote')}: <strong>{fmtMoney(result.fhfaApplicableLimit)}</strong>
                {result.amountOverConforming > 0 && (
                  <> · {t('overLimitPrefix')} <strong>+{fmtMoney(result.amountOverConforming)}</strong></>
                )}
              </div>
            )}
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiMonthlyPI')}
              </div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtMoney(result.monthlyPI)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {fmtNum(input.interestRatePct, 3)}% · {input.loanTermYears}{t('yrShort')}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiReserves')}
              </div>
              <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                {fmtCompact(result.requiredLiquidReserves)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {input.reserveMonthsTarget} {t('moShort')} PITI
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiDay1Liquidity')}
              </div>
              <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtCompact(result.totalDay1LiquidityNeeded)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t('cashToCloseShort')}: {fmtCompact(result.totalCashToClose)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiTotalInterest')}
              </div>
              <div className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {fmtCompact(result.totalInterest)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {fmtMoney(result.totalInterest)}
              </div>
            </div>
          </div>

          {/* MODE 1: PITI DONUT, RESERVES & AMORTIZATION SVG */}
          {mode === 'piti_reserves' && (
            <div className="space-y-5">
              {/* SVG 1: Monthly PITI Composition + Reserve Liquidity Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white self-start mb-2">
                    {t('chartPitiTitle')}
                  </h3>
                  <svg viewBox="0 0 140 140" className="w-36 h-36" role="img" aria-label={t('chartPitiTitle')}>
                    <g transform="rotate(-90 70 70)">
                      {donutSegments.map((seg) => (
                        <circle
                          key={seg.key}
                          cx="70"
                          cy="70"
                          r="52"
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="18"
                          strokeDasharray={seg.dashArray}
                          strokeDashoffset={seg.dashOffset}
                        />
                      ))}
                    </g>
                    <text x="70" y="66" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-extrabold">
                      {fmtCompact(result.totalMonthlyPiti)}
                    </text>
                    <text x="70" y="82" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px]">
                      /{t('moShort')}
                    </text>
                  </svg>
                  <div className="w-full space-y-1 mt-2 text-xs">
                    {donutSegments.map((seg) => (
                      <div key={seg.key} className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                          {seg.label}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {fmtMoney(seg.val)} ({fmtNum(seg.pct, 0)}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5 text-xs">
                  <h3 className="font-bold text-slate-900 dark:text-white">{t('liquidityHeading')}</h3>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400">{t('rowDownPayment')}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{fmtMoney(result.downPaymentAmount)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400">{t('rowClosingCosts')}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{fmtMoney(result.closingCostsAmount)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400">{t('rowLiquidReserves')}</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">{fmtMoney(result.requiredLiquidReserves)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400">{t('rowRetireReserves')}</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{fmtMoney(result.reservesIfInRetirementAccount)}</span>
                  </div>
                  <div className="flex justify-between pt-1.5 font-bold text-sm text-emerald-700 dark:text-emerald-400">
                    <span>{t('rowTotalLiquidity')}</span>
                    <span>{fmtMoney(result.totalDay1LiquidityNeeded)}</span>
                  </div>
                </div>
              </div>

              {/* SVG 2: Loan Balance vs. Equity Built */}
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('chartAmortTitle')}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      {t('legendBalance')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {t('legendEquity')}
                    </span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${amortSvg.W} ${amortSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartAmortTitle')}>
                  {amortSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line x1={amortSvg.padL} x2={amortSvg.W - amortSvg.padR} y1={tk.y} y2={tk.y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                      <text x={amortSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {fmtCompact(tk.val)}
                      </text>
                    </g>
                  ))}
                  {amortSvg.xTicks.map((yr) => (
                    <text key={yr} x={amortSvg.xOf(yr)} y={amortSvg.H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {yr}{t('yrShort')}
                    </text>
                  ))}
                  <path d={amortSvg.balPath} fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
                  <path d={amortSvg.eqPath} fill="none" stroke="#10b981" strokeWidth="2.75" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          )}

          {/* MODE 2: LTV EQUITY TIERS & BELWERTV MATRIX */}
          {mode === 'ltv_tiers' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {t('ltvHeading')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t('ltvSubtitle')}
                </p>
              </div>

              {input.region === 'DE' && input.belWertVHaircutPct > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-300">
                  <strong>BelWertV (−{input.belWertVHaircutPct}%):</strong> {fmtMoney(input.homePrice)} →{' '}
                  <strong>{fmtMoney(result.deBelWertVValuation)}</strong> · {t('deEffectiveLtvLabel')}:{' '}
                  <strong>{fmtNum(result.deEffectiveBankLtvPct, 1)}%</strong>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">LTV</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colDownPay')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colRate')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colMonthlyPI')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colIntSaved80')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.ltvTiers.map((row) => (
                      <tr
                        key={row.ltvPct}
                        className={
                          Math.abs(row.ltvPct - result.ltvPct) < 2
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/25 font-semibold'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }
                      >
                        <td className="py-2.5 pr-2 font-bold text-slate-900 dark:text-white">
                          {row.ltvPct}%
                          {input.region === 'DE' && input.belWertVHaircutPct > 0 && (
                            <span className="block text-[10px] font-normal text-amber-600 dark:text-amber-400">
                              Bank: {fmtNum(row.bankBelWertVLtvPct, 1)}%
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">
                          {fmtCompact(row.downPaymentAmount)}
                        </td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">
                          {fmtNum(row.effectiveRatePct, 3)}%
                        </td>
                        <td className="py-2.5 px-2 text-right font-bold text-slate-900 dark:text-white">
                          {fmtMoney(row.monthlyPI)}
                        </td>
                        <td
                          className={`py-2.5 pl-2 text-right font-bold ${
                            row.interestSavedVs80 >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {row.interestSavedVs80 >= 0 ? '+' : '−'}
                          {fmtCompact(Math.abs(row.interestSavedVs80))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 3: 80-10-10 PIGGYBACK, IRS $750K PRORATION & REGIONAL RULES */}
          {mode === 'piggyback_tax' && (
            <div className="space-y-4">
              {input.region === 'US' && (
                <>
                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-sm space-y-3">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {t('usTaxCapHeading')}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                        <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('usDeductRatioTitle')}</div>
                        <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                          {fmtNum(result.usDeductibleRatioPct, 1)}%
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          {fmtMoney(US_2026_MORTGAGE_DEBT_CAP)} / {fmtMoney(result.loanAmount)} ({fmtMoney(result.usYear1DeductibleInterest)})
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                        <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('usTaxSavingsTitle')}</div>
                        <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                          {fmtMoney(result.usYear1EstimatedTaxSavings)}/{t('yrShort')}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          2026 SALT ≤ {fmtMoney(US_2026_SALT_CAP)} · FHFA: {fmtMoney(FHFA_2026_LIMITS.baseline[1])}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {t('piggybackHeading')}
                    </h3>
                    {result.piggyback.applicable ? (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                          <div className="text-slate-500 dark:text-slate-400">{t('piggyFirstLien')}</div>
                          <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                            {fmtMoney(result.piggyback.firstLienAmount)}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400">{fmtNum(result.piggyback.firstLienRatePct, 3)}%</div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                          <div className="text-slate-500 dark:text-slate-400">{t('piggyHeloc')}</div>
                          <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                            {fmtMoney(result.piggyback.secondLienHelocAmount)}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400">{fmtNum(result.piggyback.helocRatePct, 2)}%</div>
                        </div>
                        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                          <div className="text-emerald-800 dark:text-emerald-300">{t('piggyReservesFreed')}</div>
                          <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5">
                            {fmtMoney(result.piggyback.estimatedReserveSavings)}
                          </div>
                          <div className="text-emerald-800 dark:text-emerald-300">
                            PI: {result.piggyback.monthlyDiffPiggybackVsJumbo >= 0 ? '+' : '−'}
                            {fmtMoney(Math.abs(result.piggyback.monthlyDiffPiggybackVsJumbo))}/{t('moShort')}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                        {t('alreadyConformingNote')}
                      </p>
                    )}
                  </div>
                </>
              )}

              {input.region === 'DE' && (
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-sm space-y-3 text-xs sm:text-sm">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('deUnderwritingHeading')}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                      <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('deBelWertVValTitle')}</div>
                      <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                        {fmtMoney(result.deBelWertVValuation)}
                      </div>
                      <div className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                        {t('deEffectiveLtvLabel')}: <strong>{fmtNum(result.deEffectiveBankLtvPct, 1)}%</strong>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                      <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{t('deRealkreditTitle')}</div>
                      <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                        {fmtMoney(result.ltvTiers[0].interestSavedVs80)}
                      </div>
                      <div className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                        60% vs. 80% LTV ({fmtNum(result.ltvTiers[0].effectiveRatePct, 2)}% vs. {fmtNum(result.ltvTiers[2].effectiveRatePct, 2)}%)
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {input.region === 'FR' && (
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-sm space-y-3 text-xs sm:text-sm">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('frHcsfHeading')}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                      <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('frEffortRateTitle')}</div>
                      <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                        {fmtNum(result.frHcsfEffortRatePct, 1)}% / {FR_2026_HCSF_MAX_DTI_PCT}%
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        {result.frPassesHcsf35 ? t('frHcsfPass') : t('frHcsfWaiver')}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                      <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{t('frResteTitle')}</div>
                      <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                        {fmtMoney(result.frMonthlyResteAVivre)}/{t('moShort')}
                      </div>
                      <div className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                        {t('frResteNote')}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {input.region === 'ES' && (
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-sm space-y-3 text-xs sm:text-sm">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('esLuxuryItpHeading')}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                      <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('esCatalunaItpTitle')}</div>
                      <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                        {fmtMoney(result.esCatalunaItpAmount)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        10% → 11% (&gt;600k) → 12% (&gt;900k) → 13% (&gt;1.5M)
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                      <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{t('esMadridItpTitle')}</div>
                      <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                        {fmtMoney(result.esMadridItpAmount)}
                      </div>
                      <div className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                        {t('esSpreadNote')}: <strong>{fmtMoney(result.esItpSpreadAmount)}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODE 4: STRUCTURES COMPARATOR */}
          {mode === 'structures' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                {t('structuresHeading')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                {t('structuresSubtitle')}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">{t('colStructure')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colRate')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colMonthlyPI')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colTotalInt')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colVsBase')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.structures.map((st) => (
                      <tr key={st.id} className={st.id === 'fixed_30' ? 'bg-emerald-50/70 dark:bg-emerald-950/25 font-semibold' : ''}>
                        <td className="py-2.5 pr-2 font-bold text-slate-900 dark:text-white">
                          {getStructLabel(st.id)}
                        </td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">
                          {fmtNum(st.ratePct, 3)}%
                        </td>
                        <td className="py-2.5 px-2 text-right font-bold text-slate-900 dark:text-white">
                          {fmtMoney(st.monthlyPI)}
                        </td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">
                          {fmtCompact(st.totalInterest)}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                          {st.interestDiffVsBase === 0 ? '—' : `−${fmtCompact(Math.abs(st.interestDiffVsBase))}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Amortization Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {t('scheduleHeading')}
          </h3>
          <button
            type="button"
            onClick={() => setShowAllRows((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            {showAllRows ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showAllRows ? t('showLess') : `${t('showAll')} (${result.schedule.length})`}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-2 font-semibold">{t('colYear')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colPrincipal')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colInterest')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colEndBalance')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colCumInterest')}</th>
                <th className="py-2 pl-2 font-semibold text-right">{t('colEquity')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {visibleSchedule.map((row) => (
                <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2 pr-2 font-bold text-slate-900 dark:text-white">{row.year}</td>
                  <td className="py-2 px-2 text-right font-medium text-emerald-600 dark:text-emerald-400">
                    {fmtMoney(row.principalPaid)}
                  </td>
                  <td className="py-2 px-2 text-right text-rose-600 dark:text-rose-400">
                    {fmtMoney(row.interestPaid)}
                  </td>
                  <td className="py-2 px-2 text-right font-semibold text-slate-900 dark:text-white">
                    {fmtMoney(row.endingBalance)}
                  </td>
                  <td className="py-2 px-2 text-right text-slate-500 dark:text-slate-400">
                    {fmtMoney(row.cumulativeInterest)}
                  </td>
                  <td className="py-2 pl-2 text-right font-bold text-indigo-600 dark:text-indigo-400">
                    {fmtMoney(row.equityBuilt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
