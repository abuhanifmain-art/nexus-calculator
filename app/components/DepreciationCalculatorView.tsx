'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_DEP_PRESETS,
  US_2026_SEC179_MAX,
  US_2026_SEC179_PHASEOUT_START,
  DE_2026_GWG_NET_CAP,
  DE_2026_DEGRESSIVE_MAX_PCT,
  calculateDepreciation,
  exportDepreciationCsv,
  localeToDepRegion,
  type DepMethod,
  type DepMode,
  type DepreciationInput,
  type RegionCode,
} from '@/lib/utils/depreciationEngine';
import {
  TrendingDown,
  BarChart3,
  Landmark,
  Factory,
  Download,
  Share2,
  Check,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Sparkles,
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

export function DepreciationCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('DepreciationCalculator');
  const defaultRegion = localeToDepRegion(locale);

  const [input, setInput] = useState<DepreciationInput>(() => ({
    ...REGIONAL_DEP_PRESETS[defaultRegion].input,
  }));
  const [mode, setMode] = useState<DepMode>('schedule');
  const [showAllRows, setShowAllRows] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('cost') && !params.has('reg') && !params.has('meth')) return;
    const regParam = params.get('reg') as RegionCode | null;
    const base =
      regParam && regParam in REGIONAL_DEP_PRESETS
        ? REGIONAL_DEP_PRESETS[regParam].input
        : REGIONAL_DEP_PRESETS[defaultRegion].input;

    const methParam = params.get('meth') as DepMethod | null;
    const validMeths: DepMethod[] = [
      'straight_line',
      'ddb_200',
      'db_150',
      'syd',
      'macrs_gds',
      'de_degressive_30',
      'de_ev_75',
      'fr_degressif',
    ];
    const macrsRaw = Number(params.get('mc'));
    const macrsClass: 3 | 5 | 7 | 15 =
      macrsRaw === 3 || macrsRaw === 5 || macrsRaw === 7 || macrsRaw === 15
        ? macrsRaw
        : base.macrsClassYears;

    const next: DepreciationInput = {
      ...base,
      assetCost: params.has('cost') ? parseNonNeg(params.get('cost')!, base.assetCost) : base.assetCost,
      salvageValue: params.has('salv') ? parseNonNeg(params.get('salv')!, base.salvageValue) : base.salvageValue,
      usefulLifeYears: params.has('life') ? parseNonNeg(params.get('life')!, base.usefulLifeYears) : base.usefulLifeYears,
      purchaseMonth: params.has('pm') ? parseNonNeg(params.get('pm')!, base.purchaseMonth) : base.purchaseMonth,
      method: methParam && validMeths.includes(methParam) ? methParam : base.method,
      corporateTaxRatePct: params.has('tax') ? parseNonNeg(params.get('tax')!, base.corporateTaxRatePct) : base.corporateTaxRatePct,
      discountRatePct: params.has('wacc') ? parseNonNeg(params.get('wacc')!, base.discountRatePct) : base.discountRatePct,
      macrsClassYears: macrsClass,
    };
    const m = params.get('m') as DepMode | null;
    if (m === 'schedule' || m === 'compare' || m === 'statutory' || m === 'units') {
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

  const result = useMemo(() => calculateDepreciation(input), [input]);

  const updateField = <K extends keyof DepreciationInput>(key: K, val: DepreciationInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (region: RegionCode) => {
    setInput({ ...REGIONAL_DEP_PRESETS[region].input });
  };

  const applyAssetQuickPreset = (kind: 'it' | 'ev' | 'machinery' | 'building') => {
    setInput((prev) => {
      if (kind === 'it') {
        return { ...prev, assetCost: 3500, salvageValue: 0, usefulLifeYears: 3, macrsClassYears: 5 };
      }
      if (kind === 'ev') {
        return {
          ...prev,
          assetCost: 60000,
          salvageValue: prev.region === 'US' ? 12000 : 0,
          usefulLifeYears: 6,
          macrsClassYears: 5,
          method: prev.region === 'DE' ? 'de_ev_75' : prev.method,
        };
      }
      if (kind === 'machinery') {
        return { ...prev, assetCost: 50000, salvageValue: prev.region === 'US' ? 5000 : 0, usefulLifeYears: 8, macrsClassYears: 7 };
      }
      return {
        ...prev,
        assetCost: 350000,
        salvageValue: 0,
        usefulLifeYears: prev.region === 'DE' ? 33 : 28,
        method: 'straight_line',
      };
    });
  };

  const handleReset = () => {
    setInput({ ...REGIONAL_DEP_PRESETS[defaultRegion].input });
    setMode('schedule');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      cost: String(input.assetCost),
      salv: String(input.salvageValue),
      life: String(input.usefulLifeYears),
      pm: String(input.purchaseMonth),
      meth: input.method,
      tax: String(input.corporateTaxRatePct),
      wacc: String(input.discountRatePct),
      mc: String(input.macrsClassYears),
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
      t('colMonths'),
      t('colBegBv'),
      t('colExpense'),
      t('colAccum'),
      t('colEndBv'),
      t('colTaxShield'),
    ];
    const csv = exportDepreciationCsv(result.schedule, headers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `depreciation-${input.method}-${input.region.toLowerCase()}-2026.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const getMethodLabel = (m: DepMethod) => {
    if (m === 'straight_line') return t('methStraight');
    if (m === 'ddb_200') return t('methDdb200');
    if (m === 'db_150') return t('methDb150');
    if (m === 'syd') return t('methSyd');
    if (m === 'macrs_gds') return t('methMacrs');
    if (m === 'de_degressive_30') return t('methDe30');
    if (m === 'de_ev_75') return t('methDeEv75');
    return t('methFrDeg');
  };

  // ── SVG 1: Book-Value Decay Curve (Active Method vs Straight-Line) ──
  const bvSvg = useMemo(() => {
    const W = 640;
    const H = 230;
    const padL = 60;
    const padR = 20;
    const padT = 16;
    const padB = 32;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxYears = Math.max(result.schedule.length, result.straightLineSchedule.length, 1);
    const maxVal = Math.max(result.assetCost, 100);

    const xOf = (yr: number) => padL + (yr / maxYears) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

    const activePts = [{ yr: 0, bv: result.assetCost }, ...result.schedule.map((r) => ({ yr: r.year, bv: r.endingBookValue }))];
    const slPts = [{ yr: 0, bv: result.assetCost }, ...result.straightLineSchedule.map((r) => ({ yr: r.year, bv: r.endingBookValue }))];

    const activePath = activePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.yr).toFixed(1)} ${yOf(p.bv).toFixed(1)}`).join(' ');
    const slPath = slPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.yr).toFixed(1)} ${yOf(p.bv).toFixed(1)}`).join(' ');

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ val: maxVal * f, y: yOf(maxVal * f) }));
    const step = maxYears <= 10 ? 1 : Math.ceil(maxYears / 8);
    const xTicks: number[] = [];
    for (let y = 0; y <= maxYears; y += step) xTicks.push(y);
    if (xTicks[xTicks.length - 1] !== maxYears) xTicks.push(maxYears);

    return { W, H, padL, padR, padT, padB, xOf, activePath, slPath, yTicks, xTicks };
  }, [result]);

  // ── SVG 2: Annual Depreciation & Tax Shield Bar Chart ──
  const barSvg = useMemo(() => {
    const W = 640;
    const H = 200;
    const padL = 60;
    const padR = 16;
    const padT = 16;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const rows = result.schedule.slice(0, 15);
    const maxExp = Math.max(...rows.map((r) => r.depreciationExpense), 100);
    const colW = plotW / Math.max(1, rows.length);
    const barW = Math.min(34, colW * 0.62);

    const bars = rows.map((r, i) => {
      const cx = padL + i * colW + colW / 2;
      const expH = (r.depreciationExpense / maxExp) * plotH;
      const shH = (r.taxShield / maxExp) * plotH;
      return {
        year: r.year,
        x: cx - barW / 2,
        cx,
        barW,
        expY: padT + plotH - expH,
        expH,
        shY: padT + plotH - shH,
        shH,
      };
    });

    const yTicks = [0, 0.5, 1].map((f) => ({ val: maxExp * f, y: padT + plotH - f * plotH }));
    return { W, H, padL, padR, padT, padB, bars, yTicks };
  }, [result.schedule]);

  const visibleSchedule = showAllRows ? result.schedule : result.schedule.slice(0, 12);

  const tabs: Array<{ id: DepMode; label: string; icon: React.ReactNode }> = [
    { id: 'schedule', label: t('tabSchedule'), icon: <TrendingDown className="w-4 h-4" /> },
    { id: 'compare', label: t('tabCompare'), icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'statutory', label: t('tabStatutory'), icon: <Landmark className="w-4 h-4" /> },
    { id: 'units', label: t('tabUnits'), icon: <Factory className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6" data-calculator={calcDef?.slug || 'depreciation-calculator'}>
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
                {REGIONAL_DEP_PRESETS[reg].label}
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
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              {t('inputsHeading')}
            </h2>
          </div>

          {/* Quick Asset Presets */}
          <div className="flex flex-wrap gap-1.5">
            {(['it', 'ev', 'machinery', 'building'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => applyAssetQuickPreset(k)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
              >
                {k === 'it'
                  ? t('presetIt')
                  : k === 'ev'
                    ? t('presetEv')
                    : k === 'machinery'
                      ? t('presetMachinery')
                      : t('presetBuilding')}
              </button>
            ))}
          </div>

          {/* Method Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t('methodLabel')}
            </label>
            <select
              value={input.method}
              onChange={(e) => updateField('method', e.target.value as DepMethod)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="straight_line">{t('methStraight')}</option>
              <option value="ddb_200">{t('methDdb200')}</option>
              <option value="db_150">{t('methDb150')}</option>
              <option value="syd">{t('methSyd')}</option>
              <option value="macrs_gds">{t('methMacrs')}</option>
              <option value="de_degressive_30">{t('methDe30')}</option>
              <option value="de_ev_75">{t('methDeEv75')}</option>
              <option value="fr_degressif">{t('methFrDeg')}</option>
            </select>
          </div>

          {/* Asset Cost & Salvage Value */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('assetCost')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={100}
                step={500}
                value={input.assetCost}
                onChange={(e) => updateField('assetCost', parseNonNeg(e.target.value, 100))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('salvageValue')} ({currencySymbol})
              </label>
              <input
                type="number"
                min={0}
                step={250}
                value={input.salvageValue}
                onChange={(e) => updateField('salvageValue', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Useful Life & Purchase Month */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('usefulLife')} ({t('yrsShort')})
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={input.usefulLifeYears}
                onChange={(e) => updateField('usefulLifeYears', parseNonNeg(e.target.value, 5))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('purchaseMonth')} (1–12)
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={input.purchaseMonth}
                onChange={(e) => updateField('purchaseMonth', parseNonNeg(e.target.value, 1))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Tax Rate, WACC & MACRS Class */}
          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('taxRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={55}
                step={1}
                value={input.corporateTaxRatePct}
                onChange={(e) => updateField('corporateTaxRatePct', parseNonNeg(e.target.value, 25))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('waccRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={25}
                step={0.5}
                value={input.discountRatePct}
                onChange={(e) => updateField('discountRatePct', parseNonNeg(e.target.value, 7))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                MACRS
              </label>
              <select
                value={input.macrsClassYears}
                onChange={(e) => updateField('macrsClassYears', Number(e.target.value) as 3 | 5 | 7 | 15)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value={3}>3 {t('yrsShort')}</option>
                <option value={5}>5 {t('yrsShort')}</option>
                <option value={7}>7 {t('yrsShort')}</option>
                <option value={15}>15 {t('yrsShort')}</option>
              </select>
            </div>
          </div>

          {mode === 'units' && (
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('totalUnitsLabel')}
                </label>
                <input
                  type="number"
                  min={1}
                  step={5000}
                  value={input.totalUnitsCapacity}
                  onChange={(e) => updateField('totalUnitsCapacity', parseNonNeg(e.target.value, 100000))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('unitsYr1Label')}
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={input.unitsUsedYear1}
                  onChange={(e) => updateField('unitsUsedYear1', parseNonNeg(e.target.value, 20000))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
                />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: KPIs & Mode Content */}
        <div className="lg:col-span-7 space-y-5">
          {/* 4 Hero KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-4 rounded-2xl shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                {t('kpiYr1Expense')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold mt-1">
                {fmtCompact(result.year1Expense)}
              </div>
              <div className="text-[11px] text-emerald-100 mt-0.5">
                {fmtMoney(result.year1Expense)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiYr1TaxShield')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtCompact(result.year1TaxShield)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {fmtNum(input.corporateTaxRatePct, 0)}% {t('taxShort')}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiTaxShieldNpv')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {fmtCompact(result.taxShieldNpv)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                WACC {fmtNum(input.discountRatePct, 1)}%
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiEndBv')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtMoney(result.endingBookValue)}
              </div>
              <div className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-0.5">
                {result.switchYear !== null
                  ? `${t('switchBadge')} ${t('colYear')} ${result.switchYear}`
                  : t('fullRecovery')}
              </div>
            </div>
          </div>

          {/* MODE 1: BOOK VALUE CURVE & ANNUAL BARS */}
          {mode === 'schedule' && (
            <div className="space-y-5">
              {/* SVG 1: Book Value Decay Curve */}
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('chartBookValueTitle')}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {getMethodLabel(result.activeMethod)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-slate-400" />
                      {t('methStraight')}
                    </span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${bvSvg.W} ${bvSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartBookValueTitle')}>
                  {bvSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line x1={bvSvg.padL} x2={bvSvg.W - bvSvg.padR} y1={tk.y} y2={tk.y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                      <text x={bvSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {fmtCompact(tk.val)}
                      </text>
                    </g>
                  ))}
                  {bvSvg.xTicks.map((yr) => (
                    <text key={yr} x={bvSvg.xOf(yr)} y={bvSvg.H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {yr}{t('yrShort')}
                    </text>
                  ))}
                  <path d={bvSvg.slPath} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" />
                  <path d={bvSvg.activePath} fill="none" stroke="#10b981" strokeWidth="2.75" strokeLinecap="round" />
                </svg>
              </div>

              {/* SVG 2: Annual Expense & Tax Shield Bars */}
              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('chartBarsTitle')}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" />
                      {t('colExpense')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                      {t('colTaxShield')}
                    </span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${barSvg.W} ${barSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartBarsTitle')}>
                  {barSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line x1={barSvg.padL} x2={barSvg.W - barSvg.padR} y1={tk.y} y2={tk.y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                      <text x={barSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {fmtCompact(tk.val)}
                      </text>
                    </g>
                  ))}
                  {barSvg.bars.map((b) => (
                    <g key={b.year}>
                      <rect x={b.x} y={b.expY} width={b.barW} height={Math.max(1, b.expH)} rx="4" fill="#6366f1" opacity="0.85" />
                      <rect x={b.x} y={b.shY} width={b.barW} height={Math.max(1, b.shH)} rx="3" fill="#10b981" />
                      <text x={b.cx} y={barSvg.H - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {b.year}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          )}

          {/* MODE 2: 4-METHOD COMPARISON MATRIX */}
          {mode === 'compare' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('compareHeading')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('compareSubtitle')}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">{t('colMethod')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colYr1')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colFirst3')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colNpvShield')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colSwitchYr')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.methodComparisons.map((c) => (
                      <tr
                        key={c.method}
                        className={c.method === result.activeMethod ? 'bg-emerald-50/70 dark:bg-emerald-950/25 font-semibold' : ''}
                      >
                        <td className="py-2.5 pr-2 font-bold text-slate-900 dark:text-white">{getMethodLabel(c.method)}</td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">{fmtMoney(c.year1Expense)}</td>
                        <td className="py-2.5 px-2 text-right text-slate-700 dark:text-slate-300">{fmtMoney(c.first3YearsExpense)}</td>
                        <td className="py-2.5 px-2 text-right font-bold text-emerald-600 dark:text-emerald-400">{fmtMoney(c.taxShieldNpv)}</td>
                        <td className="py-2.5 pl-2 text-right text-amber-600 dark:text-amber-400">
                          {c.switchYear !== null ? `${t('colYear')} ${c.switchYear}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 3: 2026 STATUTORY TAX WRITE-OFFS */}
          {mode === 'statutory' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {t('statutoryHeading')} ({input.region} 2026)
              </h3>

              {input.region === 'US' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                    <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('usSec179Title')}</div>
                    <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                      {fmtMoney(result.statutory.usSec179EligibleDeduction)}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      2026 Cap: {fmtCompact(US_2026_SEC179_MAX)} · Phaseout: {fmtCompact(US_2026_SEC179_PHASEOUT_START)}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                    <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{t('usBonus100Title')}</div>
                    <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                      {fmtMoney(result.statutory.usImmediateTaxSavings)}
                    </div>
                    <div className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                      100% OBBBA Bonus ({fmtMoney(result.statutory.usBonusYear1Deduction)}) × {input.corporateTaxRatePct}%
                    </div>
                  </div>
                </div>
              )}

              {input.region === 'DE' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                    <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{t('deBoosterTitle')}</div>
                    <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                      {fmtMoney(result.statutory.deDegressiveYear1Amount)} ({fmtNum(result.statutory.deDegressiveRatePct, 1)}%)
                    </div>
                    <div className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                      § 7 Abs. 2 EStG (max {DE_2026_DEGRESSIVE_MAX_PCT}% / 3× Linear) · E-Auto 75%: {fmtMoney(result.statutory.deEvYear1Amount)}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                    <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('deGwgSonderTitle')}</div>
                    <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                      {result.statutory.deIsGwgEligible
                        ? t('deGwgYes')
                        : `${fmtMoney(result.statutory.deSonderAfa40Amount)} (40%)`}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      GWG § 6 Abs. 2: ≤ {fmtMoney(DE_2026_GWG_NET_CAP)} · § 7g Sonder-AfA 40%
                    </div>
                  </div>
                </div>
              )}

              {input.region === 'FR' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                    <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{t('frCoeffTitle')}</div>
                    <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                      ×{fmtNum(result.statutory.frCoefficient, 2)} → {fmtNum(result.statutory.frDegressifRatePct, 2)}%
                    </div>
                    <div className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                      CGI Art. 39 A (1,25 / 1,75 / 2,25)
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                    <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('frBasculeTitle')}</div>
                    <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                      {result.statutory.frSwitchYear !== null ? `${t('colYear')} ${result.statutory.frSwitchYear}` : '—'}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {t('frBasculeDesc')}
                    </div>
                  </div>
                </div>
              )}

              {input.region === 'ES' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                    <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('esLisTitle')}</div>
                    <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                      {fmtNum(result.statutory.esLinearRatePct, 2)}% / {t('yrShort')}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      LIS Art. 12: IT 25% · Vehíc. 16% · Maq. 12% · Edif. 2%
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                    <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{t('esPyme2xTitle')}</div>
                    <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                      {fmtMoney(result.statutory.esPyme2xYear1Amount)}
                    </div>
                    <div className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                      {t('colTaxShield')}: <strong>{fmtMoney(result.statutory.esPyme2xTaxSavingsYr1)}</strong> (Art. 103 LIS)
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODE 4: UNITS OF PRODUCTION */}
          {mode === 'units' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('unitsHeading')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('unitsSubtitle')}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('unitsRateLabel')}</div>
                  <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {fmtMoney(result.units.depreciationPerUnit, 4)}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{t('kpiYr1Expense')}</div>
                  <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                    {fmtMoney(result.units.year1Expense)}
                  </div>
                  <div className="text-xs text-emerald-700 dark:text-emerald-300">
                    {fmtNum(result.units.pctCapacityUsedYr1, 1)}% · {t('colTaxShield')}: {fmtMoney(result.units.year1TaxShield)}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400 font-semibold">{t('kpiEndBv')}</div>
                  <div className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                    {fmtMoney(result.units.endingBookValueYr1)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Schedule Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {t('scheduleHeading')}
          </h3>
          {result.schedule.length > 12 && (
            <button
              type="button"
              onClick={() => setShowAllRows((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {showAllRows ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {showAllRows ? t('showLess') : `${t('showAll')} (${result.schedule.length})`}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-2 font-semibold">{t('colYear')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colBegBv')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colExpense')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colAccum')}</th>
                <th className="py-2 px-2 font-semibold text-right">{t('colEndBv')}</th>
                <th className="py-2 pl-2 font-semibold text-right">{t('colTaxShield')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {visibleSchedule.map((row) => (
                <tr key={row.year} className={row.switchedToLinear ? 'bg-amber-50/60 dark:bg-amber-950/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}>
                  <td className="py-2 pr-2 font-bold text-slate-900 dark:text-white">
                    {row.year}
                    {row.switchedToLinear && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-[9px] text-amber-800 dark:text-amber-300 uppercase">
                        {t('switchBadge')}
                      </span>
                    )}
                  </td>
                  <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                    {fmtMoney(row.beginningBookValue, 2)}
                  </td>
                  <td className="py-2 px-2 text-right font-semibold text-indigo-600 dark:text-indigo-400">
                    {fmtMoney(row.depreciationExpense, 2)}
                  </td>
                  <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                    {fmtMoney(row.accumulatedDepreciation, 2)}
                  </td>
                  <td className="py-2 px-2 text-right font-bold text-slate-900 dark:text-white">
                    {fmtMoney(row.endingBookValue, 2)}
                  </td>
                  <td className="py-2 pl-2 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                    {fmtMoney(row.taxShield, 2)}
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
