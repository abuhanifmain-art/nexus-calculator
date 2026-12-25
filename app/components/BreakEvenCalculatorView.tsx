'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_PRESETS,
  calculateBreakEven,
  exportBreakEvenCsv,
  localeToRegion,
  type BreakEvenInput,
  type BreakEvenMode,
  type RegionCode,
  type SkuItem,
} from '@/lib/utils/breakEvenEngine';
import {
  Target,
  Layers,
  Grid3X3,
  Wallet,
  Download,
  Share2,
  Check,
  RotateCcw,
  AlertTriangle,
  Plus,
  Trash2,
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

export function BreakEvenCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('BreakEvenCalculator');
  const defaultRegion = localeToRegion(locale);

  const [input, setInput] = useState<BreakEvenInput>(() => ({
    ...REGIONAL_PRESETS[defaultRegion].input,
    skus: REGIONAL_PRESETS[defaultRegion].input.skus.map((s) => ({ ...s })),
  }));
  const [mode, setMode] = useState<BreakEvenMode>('single');
  const [copiedLink, setCopiedLink] = useState(false);

  // Optional URL query hydration
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('fc') && !params.has('p') && !params.has('reg')) return;
    const regParam = params.get('reg') as RegionCode | null;
    const base =
      regParam && regParam in REGIONAL_PRESETS
        ? REGIONAL_PRESETS[regParam].input
        : REGIONAL_PRESETS[defaultRegion].input;

    const next: BreakEvenInput = {
      ...base,
      skus: base.skus.map((s) => ({ ...s })),
      fixedCosts: params.has('fc') ? parseNonNeg(params.get('fc')!, base.fixedCosts) : base.fixedCosts,
      sellingPrice: params.has('p') ? parseNonNeg(params.get('p')!, base.sellingPrice) : base.sellingPrice,
      priceIncludesVat: params.has('vat') ? params.get('vat') === '1' : base.priceIncludesVat,
      vatRatePct: params.has('vr') ? parseNonNeg(params.get('vr')!, base.vatRatePct) : base.vatRatePct,
      variableCostPerUnit: params.has('vc')
        ? parseNonNeg(params.get('vc')!, base.variableCostPerUnit)
        : base.variableCostPerUnit,
      variableFeePct: params.has('vf')
        ? parseNonNeg(params.get('vf')!, base.variableFeePct)
        : base.variableFeePct,
      currentVolume: params.has('vol')
        ? parseNonNeg(params.get('vol')!, base.currentVolume)
        : base.currentVolume,
      targetProfit: params.has('tp')
        ? parseNonNeg(params.get('tp')!, base.targetProfit)
        : base.targetProfit,
    };
    const m = params.get('m') as BreakEvenMode | null;
    if (m === 'single' || m === 'multi' || m === 'sensitivity' || m === 'cashflow') {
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

  const fmtInt = useCallback(
    (val: number) =>
      new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 0 }).format(
        Number.isFinite(val) ? val : 0
      ),
    [intlLocale]
  );

  const result = useMemo(() => calculateBreakEven(input), [input]);

  const applyPreset = (region: RegionCode) => {
    const p = REGIONAL_PRESETS[region].input;
    setInput({ ...p, skus: p.skus.map((s) => ({ ...s })) });
  };

  const updateField = <K extends keyof BreakEvenInput>(
    key: K,
    val: BreakEvenInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const updateSku = (idx: number, patch: Partial<SkuItem>) => {
    setInput((prev) => ({
      ...prev,
      skus: prev.skus.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const addSku = () => {
    setInput((prev) => {
      if (prev.skus.length >= 6) return prev;
      return {
        ...prev,
        skus: [
          ...prev.skus,
          {
            id: `sku-${Date.now()}`,
            name: `SKU ${prev.skus.length + 1}`,
            sellingPrice: 50,
            variableCost: 22,
            mixPct: 10,
          },
        ],
      };
    });
  };

  const removeSku = (idx: number) => {
    setInput((prev) => {
      if (prev.skus.length <= 2) return prev;
      return { ...prev, skus: prev.skus.filter((_, i) => i !== idx) };
    });
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      fc: String(input.fixedCosts),
      p: String(input.sellingPrice),
      vat: input.priceIncludesVat ? '1' : '0',
      vr: String(input.vatRatePct),
      vc: String(input.variableCostPerUnit),
      vf: String(input.variableFeePct),
      vol: String(input.currentVolume),
      tp: String(input.targetProfit),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCsvExport = () => {
    const csv = exportBreakEvenCsv(result.single.cvpPoints, {
      units: t('colUnits'),
      revenue: t('colRevenue'),
      fixedCost: t('colFixedCost'),
      variableCost: t('colVariableCost'),
      totalCost: t('colTotalCost'),
      profit: t('colProfit'),
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `break-even-cvp-${input.region.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure SVG geometry: Cost-Volume-Profit (CVP) Crossover Chart
  const cvpSvg = useMemo(() => {
    const pts = result.single.cvpPoints;
    const W = 620;
    const H = 240;
    const padL = 64;
    const padR = 18;
    const padT = 18;
    const padB = 32;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxU = Math.max(pts[pts.length - 1]?.units || 100, 1);
    const maxY = Math.max(
      ...pts.map((p) => Math.max(p.revenue, p.totalCost)),
      input.fixedCosts * 1.2,
      100
    );

    const xOf = (u: number) => padL + (Math.min(u, maxU) / maxU) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

    const revPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.units).toFixed(1)},${yOf(p.revenue).toFixed(1)}`)
      .join(' ');
    const costPath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.units).toFixed(1)},${yOf(p.totalCost).toFixed(1)}`)
      .join(' ');
    const fixedY = yOf(input.fixedCosts);

    const beU = result.single.breakEvenUnitsExact;
    const beR = result.single.breakEvenRevenue;
    const showBe = beU !== null && beR !== null && beU <= maxU;
    const beX = showBe ? xOf(beU!) : null;
    const beY = showBe ? yOf(beR!) : null;

    // Loss zone polygon (0 -> BE) and Profit zone polygon (BE -> maxU)
    const lossPoly =
      showBe && beX !== null && beY !== null
        ? `${xOf(0).toFixed(1)},${yOf(input.fixedCosts).toFixed(1)} ${beX.toFixed(1)},${beY.toFixed(1)} ${xOf(0).toFixed(1)},${yOf(0).toFixed(1)}`
        : null;
    const lastPt = pts[pts.length - 1];
    const profitPoly =
      showBe && beX !== null && beY !== null && lastPt
        ? `${beX.toFixed(1)},${beY.toFixed(1)} ${xOf(lastPt.units).toFixed(1)},${yOf(lastPt.revenue).toFixed(1)} ${xOf(lastPt.units).toFixed(1)},${yOf(lastPt.totalCost).toFixed(1)}`
        : null;

    const curX =
      input.currentVolume > 0 && input.currentVolume <= maxU
        ? xOf(input.currentVolume)
        : null;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
      y: yOf(maxY * frac),
      label: fmtCompact(maxY * frac),
    }));
    const xTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
      x: xOf(maxU * frac),
      label: fmtInt(Math.round(maxU * frac)),
    }));

    return {
      W,
      H,
      padL,
      padT,
      plotW,
      plotH,
      revPath,
      costPath,
      fixedY,
      beX,
      beY,
      lossPoly,
      profitPoly,
      curX,
      yTicks,
      xTicks,
    };
  }, [result.single, input.fixedCosts, input.currentVolume, fmtCompact, fmtInt]);

  // Unit Economics Stacked Bar proportions
  const netP = Math.max(result.single.netSellingPrice, 0.01);
  const directVarPct = Math.min(100, (result.single.directVariableCost / netP) * 100);
  const feePctOfPrice = Math.min(100 - directVarPct, (result.single.feePerUnit / netP) * 100);
  const cmBarPct = Math.max(0, 100 - directVarPct - feePctOfPrice);

  const tabs: {
    id: BreakEvenMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'single', label: t('modeSingle'), icon: Target },
    { id: 'multi', label: t('modeMulti'), icon: Layers },
    { id: 'sensitivity', label: t('modeSensitivity'), icon: Grid3X3 },
    { id: 'cashflow', label: t('modeCashflow'), icon: Wallet },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="p-5 md:p-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
            <Target className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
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

      {/* Regional Business Presets */}
      <div className="px-5 md:px-7 py-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
          {t('presetLabel')}:
        </span>
        {(['US', 'DE', 'FR', 'ES'] as RegionCode[]).map((reg) => {
          const active = input.region === reg;
          const key =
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
              {t(key)}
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

      {/* Main Content Grid */}
      <div className="p-5 md:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT: Inputs */}
        <div className="lg:col-span-5 space-y-5">
          {/* Core Cost & Pricing Card */}
          <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              {t('sectionCoreInputs')}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {t('fixedCosts')}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                  {currencySymbol}
                </span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={input.fixedCosts}
                  onChange={(e) => updateField('fixedCosts', parseNonNeg(e.target.value, 0))}
                  className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>

            {mode !== 'multi' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t('sellingPrice')}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={input.sellingPrice}
                        onChange={(e) =>
                          updateField('sellingPrice', parseNonNeg(e.target.value, 0))
                        }
                        className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t('variableCostPerUnit')}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={input.variableCostPerUnit}
                        onChange={(e) =>
                          updateField('variableCostPerUnit', parseNonNeg(e.target.value, 0))
                        }
                        className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* VAT / Gross-to-Net Stripper */}
                <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                  <label className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                    <span>{t('priceIncludesVat')}</span>
                    <input
                      type="checkbox"
                      checked={input.priceIncludesVat}
                      onChange={(e) => updateField('priceIncludesVat', e.target.checked)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                  </label>
                  {input.priceIncludesVat && (
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t('vatRatePct')}
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={35}
                          step={0.5}
                          value={input.vatRatePct}
                          onChange={(e) =>
                            updateField('vatRatePct', parseNonNeg(e.target.value, 0))
                          }
                          className="w-16 px-2 py-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg font-bold dark:text-white"
                        />
                        <span className="text-xs font-bold text-slate-400">%</span>
                      </div>
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        {t('netPriceLabel')}: {fmtMoney(result.single.netSellingPrice, 2)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t('variableFeePct')} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={80}
                      step={0.5}
                      value={input.variableFeePct}
                      onChange={(e) =>
                        updateField('variableFeePct', parseNonNeg(e.target.value, 0))
                      }
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t('currentVolume')}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={10}
                      value={input.currentVolume}
                      onChange={(e) =>
                        updateField('currentVolume', parseNonNeg(e.target.value, 0))
                      }
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('targetProfit')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={input.targetProfit}
                    onChange={(e) => updateField('targetProfit', parseNonNeg(e.target.value, 0))}
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t('startupCapex')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={input.startupCapex}
                    onChange={(e) => updateField('startupCapex', parseNonNeg(e.target.value, 0))}
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Cash-Flow Adjustments (Mode 4) */}
          {mode === 'cashflow' && (
            <div className="bg-indigo-50/70 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-200 dark:border-indigo-800/50 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
                {t('sectionCashflowInputs')}
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('monthlyDepreciation')}
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={input.monthlyDepreciation}
                  onChange={(e) =>
                    updateField('monthlyDepreciation', parseNonNeg(e.target.value, 0))
                  }
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('monthlyDebtPrincipal')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={input.monthlyDebtPrincipal}
                    onChange={(e) =>
                      updateField('monthlyDebtPrincipal', parseNonNeg(e.target.value, 0))
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('monthlyCapexReserve')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={input.monthlyCapexReserve}
                    onChange={(e) =>
                      updateField('monthlyCapexReserve', parseNonNeg(e.target.value, 0))
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Multi-Product SKU Editor (Mode 2) */}
          {mode === 'multi' && (
            <div className="bg-emerald-50/70 dark:bg-emerald-900/15 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/50 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  {t('sectionMultiInputs')}
                </h3>
                {input.skus.length < 6 && (
                  <button
                    type="button"
                    onClick={addSku}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t('addSkuBtn')}
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {input.skus.map((sku, idx) => (
                  <div
                    key={sku.id}
                    className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={sku.name}
                        onChange={(e) => updateSku(idx, { name: e.target.value })}
                        className="flex-1 px-2 py-1 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg dark:text-white"
                      />
                      {input.skus.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeSku(idx)}
                          aria-label={t('removeSkuBtn')}
                          className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">{t('skuPrice')}</span>
                        <input
                          type="number"
                          min={0}
                          value={sku.sellingPrice}
                          onChange={(e) =>
                            updateSku(idx, { sellingPrice: parseNonNeg(e.target.value, 0) })
                          }
                          className="w-full mt-0.5 px-2 py-1 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg dark:text-white"
                        />
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">{t('skuVarCost')}</span>
                        <input
                          type="number"
                          min={0}
                          value={sku.variableCost}
                          onChange={(e) =>
                            updateSku(idx, { variableCost: parseNonNeg(e.target.value, 0) })
                          }
                          className="w-full mt-0.5 px-2 py-1 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg dark:text-white"
                        />
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">{t('skuMixPct')}</span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={sku.mixPct}
                          onChange={(e) =>
                            updateSku(idx, { mixPct: parseNonNeg(e.target.value, 0) })
                          }
                          className="w-full mt-0.5 px-2 py-1 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {result.multi.mixWarning && (
                <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {t('mixSumWarning')} ({result.multi.mixSumPct.toFixed(0)}%)
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: Results & Pure SVG Visuals */}
        <div className="lg:col-span-7 space-y-5">
          {/* Unviable Unit Economics Guard */}
          {mode !== 'multi' && result.single.unviableMargin && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-900/25 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <div className="font-bold text-sm">{t('unviableTitle')}</div>
                <p>{t('unviableBody')}</p>
              </div>
            </div>
          )}

          {/* MODE 1: SINGLE-PRODUCT CVP */}
          {mode === 'single' && (
            <>
              {/* Top KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-emerald-50 dark:bg-emerald-900/25 p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-800/50">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                    {t('kpiBreakEvenUnits')}
                  </div>
                  <div className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-1">
                    {result.single.breakEvenUnitsCeil !== null
                      ? fmtInt(result.single.breakEvenUnitsCeil)
                      : '—'}
                  </div>
                  <div className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80">
                    {result.single.breakEvenRevenue !== null
                      ? fmtMoney(result.single.breakEvenRevenue)
                      : t('unreachableLabel')}
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/25 p-3.5 rounded-2xl border border-blue-200 dark:border-blue-800/50">
                  <div className="text-[11px] font-bold uppercase text-blue-700 dark:text-blue-400">
                    {t('kpiUnitCm')}
                  </div>
                  <div className="text-xl font-extrabold text-blue-900 dark:text-blue-200 mt-1">
                    {fmtMoney(result.single.unitContributionMargin, 2)}
                  </div>
                  <div className="text-[11px] text-blue-700/80 dark:text-blue-400/80">
                    {result.single.contributionMarginRatioPct.toFixed(1)}% {t('kpiCmRatio')}
                  </div>
                </div>

                <div className="bg-indigo-50 dark:bg-indigo-900/25 p-3.5 rounded-2xl border border-indigo-200 dark:border-indigo-800/50">
                  <div className="text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-400">
                    {t('kpiTargetUnits')}
                  </div>
                  <div className="text-xl font-extrabold text-indigo-900 dark:text-indigo-200 mt-1">
                    {result.single.targetProfitUnitsCeil !== null
                      ? fmtInt(result.single.targetProfitUnitsCeil)
                      : '—'}
                  </div>
                  <div className="text-[11px] text-indigo-700/80 dark:text-indigo-400/80">
                    {result.single.targetProfitRevenue !== null
                      ? fmtMoney(result.single.targetProfitRevenue)
                      : '—'}
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t('kpiMarginOfSafety')}
                  </div>
                  <div
                    className={`text-xl font-extrabold mt-1 ${
                      (result.single.marginOfSafetyPct ?? -1) >= 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {result.single.marginOfSafetyPct !== null
                      ? `${result.single.marginOfSafetyPct.toFixed(1)}%`
                      : '—'}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t('kpiCurrentEbit')}: {fmtMoney(result.single.currentEbit)}
                  </div>
                </div>
              </div>

              {/* Operating Leverage + Payback + Discount Trap Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 dark:text-slate-400">{t('kpiDol')}</span>
                  <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {result.single.degreeOfOperatingLeverage !== null
                      ? `${result.single.degreeOfOperatingLeverage.toFixed(2)}×`
                      : '—'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-500 dark:text-slate-400">{t('kpiPayback')}</span>
                  <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {result.single.paybackMonths !== null
                      ? `${result.single.paybackMonths.toFixed(1)} ${t('monthsUnit')}`
                      : '—'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50">
                  <span className="text-amber-800 dark:text-amber-300">{t('kpiDiscountTrap')}</span>
                  <div className="text-base font-extrabold text-amber-900 dark:text-amber-200 mt-0.5">
                    {result.single.discountTrapExtraUnitsPct !== null
                      ? `+${result.single.discountTrapExtraUnitsPct.toFixed(1)}%`
                      : '—'}
                  </div>
                </div>
              </div>

              {/* Pure Inline SVG: CVP Break-Even Crossover Chart */}
              <div className="bg-white dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {t('chartCvpTitle')}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px]">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-3 h-0.5 bg-emerald-500 inline-block" />
                      {t('legendRevenue')}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-3 h-0.5 bg-rose-500 inline-block" />
                      {t('legendTotalCost')}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-3 h-0.5 bg-slate-400 inline-block" />
                      {t('legendFixedCost')}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${cvpSvg.W} ${cvpSvg.H}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('chartCvpTitle')}
                >
                  {cvpSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line
                        x1={cvpSvg.padL}
                        x2={cvpSvg.padL + cvpSvg.plotW}
                        y1={tk.y}
                        y2={tk.y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={cvpSvg.padL - 8}
                        y={tk.y + 4}
                        textAnchor="end"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {tk.label}
                      </text>
                    </g>
                  ))}
                  {cvpSvg.xTicks.map((tk, i) => (
                    <text
                      key={i}
                      x={tk.x}
                      y={cvpSvg.H - 8}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {tk.label}
                    </text>
                  ))}
                  {cvpSvg.lossPoly && <polygon points={cvpSvg.lossPoly} fill="#f43f5e" fillOpacity="0.12" />}
                  {cvpSvg.profitPoly && <polygon points={cvpSvg.profitPoly} fill="#10b981" fillOpacity="0.14" />}
                  <line
                    x1={cvpSvg.padL}
                    x2={cvpSvg.padL + cvpSvg.plotW}
                    y1={cvpSvg.fixedY}
                    y2={cvpSvg.fixedY}
                    stroke="#94a3b8"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  {cvpSvg.curX !== null && (
                    <line
                      x1={cvpSvg.curX}
                      x2={cvpSvg.curX}
                      y1={cvpSvg.padT}
                      y2={cvpSvg.padT + cvpSvg.plotH}
                      stroke="#3b82f6"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                  )}
                  <path d={cvpSvg.costPath} fill="none" stroke="#f43f5e" strokeWidth="2.5" />
                  <path d={cvpSvg.revPath} fill="none" stroke="#10b981" strokeWidth="2.8" />
                  {cvpSvg.beX !== null && cvpSvg.beY !== null && (
                    <g>
                      <circle cx={cvpSvg.beX} cy={cvpSvg.beY} r="5.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
                    </g>
                  )}
                </svg>
              </div>

              {/* Unit Economics Stacked Bar */}
              <div className="bg-white dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {t('unitEconTitle')}
                  </span>
                  <span className="font-bold text-slate-600 dark:text-slate-300">
                    {t('netPriceLabel')}: {fmtMoney(result.single.netSellingPrice, 2)}
                  </span>
                </div>
                <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
                  <div className="bg-rose-500 h-full" style={{ width: `${directVarPct.toFixed(1)}%` }} />
                  {feePctOfPrice > 0 && (
                    <div className="bg-amber-500 h-full" style={{ width: `${feePctOfPrice.toFixed(1)}%` }} />
                  )}
                  <div className="bg-emerald-500 h-full" style={{ width: `${cmBarPct.toFixed(1)}%` }} />
                </div>
                <div className="flex flex-wrap gap-4 text-xs">
                  <span className="text-slate-600 dark:text-slate-300">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-500 mr-1.5" />
                    {t('barDirectVar')}: <strong>{fmtMoney(result.single.directVariableCost, 2)}</strong>
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 mr-1.5" />
                    {t('barFees')}: <strong>{fmtMoney(result.single.feePerUnit, 2)}</strong>
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5" />
                    {t('barCm')}: <strong>{fmtMoney(result.single.unitContributionMargin, 2)}</strong>
                  </span>
                </div>
              </div>
            </>
          )}

          {/* MODE 2: MULTI-PRODUCT SALES MIX */}
          {mode === 'multi' && (
            <div className="bg-white dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                    {t('multiCompositeBeRev')}
                  </div>
                  <div className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-1">
                    {result.multi.compositeBreakEvenRevenue !== null
                      ? fmtMoney(result.multi.compositeBreakEvenRevenue)
                      : '—'}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50">
                  <div className="text-[11px] font-bold uppercase text-blue-700 dark:text-blue-400">
                    {t('multiWacmRatio')}
                  </div>
                  <div className="text-xl font-extrabold text-blue-900 dark:text-blue-200 mt-1">
                    {result.multi.weightedCmRatioPct.toFixed(1)}%
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800/50">
                  <div className="text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-400">
                    {t('multiTargetRev')}
                  </div>
                  <div className="text-xl font-extrabold text-indigo-900 dark:text-indigo-200 mt-1">
                    {result.multi.compositeTargetRevenue !== null
                      ? fmtMoney(result.multi.compositeTargetRevenue)
                      : '—'}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-3 py-2 font-bold">{t('colSku')}</th>
                      <th className="px-3 py-2 font-bold">{t('skuMixPct')}</th>
                      <th className="px-3 py-2 font-bold">{t('kpiCmRatio')}</th>
                      <th className="px-3 py-2 font-bold">{t('kpiBreakEvenUnits')}</th>
                      <th className="px-3 py-2 font-bold text-right">{t('colRevenue')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.multi.rows.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2 font-bold text-slate-800 dark:text-slate-200">{r.name}</td>
                        <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{r.normalizedMixPct.toFixed(1)}%</td>
                        <td className="px-3 py-2 font-semibold text-blue-600 dark:text-blue-400">{r.cmRatioPct.toFixed(1)}%</td>
                        <td className="px-3 py-2 font-bold text-emerald-700 dark:text-emerald-400">
                          {r.breakEvenUnits !== null ? fmtInt(r.breakEvenUnits) : '—'}
                        </td>
                        <td className="px-3 py-2 text-right font-bold text-slate-900 dark:text-white">
                          {r.breakEvenRevenue !== null ? fmtMoney(r.breakEvenRevenue) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 3: 5x5 PRICE / COST SENSITIVITY MATRIX */}
          {mode === 'sensitivity' && (
            <div className="bg-white dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('sensHeadline')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('sensSubtitle')}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-center border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/50">
                      <th className="p-2 text-left font-bold text-slate-600 dark:text-slate-300">
                        {t('sensPriceAxis')} \ {t('sensCostAxis')}
                      </th>
                      {result.sensitivity.costDeltas.map((cd) => (
                        <th key={cd} className="p-2 font-bold text-slate-600 dark:text-slate-300">
                          {cd > 0 ? `+${cd}%` : `${cd}%`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.sensitivity.rows.map((row, rIdx) => {
                      const pd = result.sensitivity.priceDeltas[rIdx];
                      return (
                        <tr key={pd}>
                          <td className="p-2 text-left font-bold text-slate-700 dark:text-slate-200 bg-slate-50/70 dark:bg-slate-900/30">
                            {pd > 0 ? `+${pd}%` : `${pd}%`}
                          </td>
                          {row.map((cell, cIdx) => {
                            const isBase = pd === 0 && cell.costDeltaPct === 0;
                            const tone =
                              cell.breakEvenUnits === null
                                ? 'bg-rose-100/80 dark:bg-rose-900/40 text-rose-800 dark:text-rose-200'
                                : isBase
                                ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-900 dark:text-blue-200 font-extrabold ring-1 ring-blue-400'
                                : (cell.deltaUnitsVsBase ?? 0) < 0
                                ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-300'
                                : 'bg-amber-50/70 dark:bg-amber-900/15 text-amber-900 dark:text-amber-300';
                            return (
                              <td key={cIdx} className={`p-2 font-semibold ${tone}`}>
                                {cell.breakEvenUnits !== null ? fmtInt(cell.breakEvenUnits) : '×'}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 4: ACCOUNTING VS CASH-FLOW BREAK-EVEN */}
          {mode === 'cashflow' && (
            <div className="bg-white dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('cfHeadline')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="font-bold text-sm text-slate-800 dark:text-slate-100">
                    {t('cfAccountingCard')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t('fixedCosts')}</span>
                    <span className="font-bold dark:text-white">{fmtMoney(result.cashflow.accountingFixedCosts)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t('kpiBreakEvenUnits')}</span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                      {result.cashflow.accountingBreakEvenUnits !== null
                        ? fmtInt(result.cashflow.accountingBreakEvenUnits)
                        : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t('colRevenue')}</span>
                    <span className="font-bold dark:text-white">
                      {result.cashflow.accountingBreakEvenRevenue !== null
                        ? fmtMoney(result.cashflow.accountingBreakEvenRevenue)
                        : '—'}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800/50 space-y-2">
                  <div className="font-bold text-sm text-indigo-800 dark:text-indigo-300">
                    {t('cfCashCard')}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{t('cfCashFixedLabel')}</span>
                    <span className="font-bold dark:text-white">{fmtMoney(result.cashflow.cashFixedCosts)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{t('kpiBreakEvenUnits')}</span>
                    <span className="font-extrabold text-indigo-700 dark:text-indigo-300">
                      {result.cashflow.cashBreakEvenUnits !== null
                        ? fmtInt(result.cashflow.cashBreakEvenUnits)
                        : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{t('colRevenue')}</span>
                    <span className="font-bold dark:text-white">
                      {result.cashflow.cashBreakEvenRevenue !== null
                        ? fmtMoney(result.cashflow.cashBreakEvenRevenue)
                        : '—'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-700 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
                <span>
                  {t('cfGapLabel')}:{' '}
                  <strong>
                    {result.cashflow.unitGapCashMinusAccounting !== null
                      ? `${result.cashflow.unitGapCashMinusAccounting >= 0 ? '+' : ''}${fmtInt(result.cashflow.unitGapCashMinusAccounting)}`
                      : '—'}
                  </strong>
                </span>
                <span>
                  {t('cfCurrentCashFlow')}:{' '}
                  <strong
                    className={
                      result.cashflow.currentCashFlow >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    {fmtMoney(result.cashflow.currentCashFlow)}
                  </strong>
                </span>
              </div>
            </div>
          )}

          {/* CVP Volume Tier Table */}
          {mode !== 'multi' && (
            <div className="bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {t('tableCvpTitle')}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="px-3 py-2 font-bold">{t('colUnits')}</th>
                      <th className="px-3 py-2 font-bold">{t('colRevenue')}</th>
                      <th className="px-3 py-2 font-bold">{t('colTotalCost')}</th>
                      <th className="px-3 py-2 font-bold text-right">{t('colProfit')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.single.cvpPoints.map((pt) => (
                      <tr key={pt.units} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-3 py-2 font-bold text-slate-800 dark:text-slate-200">
                          {fmtInt(pt.units)}
                        </td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                          {fmtMoney(pt.revenue)}
                        </td>
                        <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                          {fmtMoney(pt.totalCost)}
                        </td>
                        <td
                          className={`px-3 py-2 text-right font-bold ${
                            pt.profit >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {fmtMoney(pt.profit)}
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
    </div>
  );
}
