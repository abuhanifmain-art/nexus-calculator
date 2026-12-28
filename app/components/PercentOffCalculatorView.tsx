'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  DISCOUNT_CURRENCIES,
  DiscountCurrencyCode,
  PERCENT_OFF_PRESETS,
  PercentOffInput,
  PercentOffPresetId,
  PercentOffTab,
  calculatePercentOff,
  exportPercentOffCsv,
} from '@/lib/utils/percentOffEngine';

interface Props {
  calcDef?: CalculatorDef;
}

function defaultPresetForLocale(locale: string): PercentOffPresetId {
  if (locale === 'fr') return 'fr_soldes';
  if (locale === 'de') return 'de_rabatt';
  return 'us_stacked';
}

function fmtMoney(val: number, symbol: string): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  return `${sign}${symbol}${abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const PercentOffCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('PercentOffCalculator');
  const locale = useLocale();

  const initPreset = defaultPresetForLocale(locale);
  const [presetId, setPresetId] = useState<PercentOffPresetId>(initPreset);
  const [input, setInput] = useState<PercentOffInput>(PERCENT_OFF_PRESETS[initPreset].input);
  const [activeTab, setActiveTab] = useState<PercentOffTab>('stacked');
  const [copied, setCopied] = useState<boolean>(false);

  // Hydrate URL params once
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tab = q.get('tab');
    if (tab === 'stacked' || tab === 'reverse' || tab === 'margin' || tab === 'table') {
      setActiveTab(tab);
    }
    const p = q.get('preset');
    if (p === 'us_stacked' || p === 'us_bogo' || p === 'fr_soldes' || p === 'de_rabatt') {
      setPresetId(p);
      setInput(PERCENT_OFF_PRESETS[p].input);
    }
    const overrides: Partial<PercentOffInput> = {};
    let hasOverride = false;
    const cur = q.get('currency');
    if (cur === 'USD' || cur === 'EUR' || cur === 'GBP' || cur === 'CAD') {
      overrides.currency = cur;
      hasOverride = true;
    }
    const numKeys: (keyof PercentOffInput)[] = [
      'originalPrice',
      'primaryDiscountPct',
      'extraDiscountPct',
      'fixedCoupon',
      'salesTaxPct',
      'quantity',
      'unitCost',
    ];
    for (const k of numKeys) {
      const raw = q.get(k);
      if (raw !== null && Number.isFinite(Number(raw))) {
        (overrides as Record<string, number>)[k] = Number(raw);
        hasOverride = true;
      }
    }
    if (hasOverride) {
      setInput((prev) => ({ ...prev, ...overrides }));
    }
  }, []);

  const result = useMemo(() => calculatePercentOff(input), [input]);
  const sym = DISCOUNT_CURRENCIES[input.currency].symbol;

  const updateField = <K extends keyof PercentOffInput>(key: K, value: PercentOffInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (id: PercentOffPresetId) => {
    setPresetId(id);
    setInput({ ...PERCENT_OFF_PRESETS[id].input });
  };

  const handleReset = () => {
    applyPreset(initPreset);
    setActiveTab('stacked');
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', activeTab);
    url.searchParams.set('preset', presetId);
    url.searchParams.set('currency', input.currency);
    url.searchParams.set('originalPrice', String(input.originalPrice));
    url.searchParams.set('primaryDiscountPct', String(input.primaryDiscountPct));
    url.searchParams.set('extraDiscountPct', String(input.extraDiscountPct));
    url.searchParams.set('fixedCoupon', String(input.fixedCoupon));
    url.searchParams.set('salesTaxPct', String(input.salesTaxPct));
    url.searchParams.set('quantity', String(input.quantity));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    const csv = exportPercentOffCsv(result, [
      t('colDiscountPct'),
      t('colSavings'),
      t('colSubtotal'),
      t('colTax'),
      t('colFinalPrice'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `percent-off-table-${Math.round(input.originalPrice)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: Stacked Price Waterfall Bars
  const waterfallSvg = useMemo(() => {
    const maxVal = Math.max(10, result.originalPrice, result.finalUnitPrice);
    const steps = [
      { label: t('originalPrice'), val: result.originalPrice, color: '#64748b' },
      { label: `${t('afterDisc1Label')} (-${input.primaryDiscountPct}%)`, val: result.priceAfterDisc1, color: '#0ea5e9' },
      { label: `${t('afterDisc2Label')} (-${input.extraDiscountPct}%)`, val: result.priceAfterDisc2, color: '#6366f1' },
      { label: t('finalPrice'), val: result.finalUnitPrice, color: '#10b981' },
    ];
    return { steps, maxVal };
  }, [result, input.primaryDiscountPct, input.extraDiscountPct, t]);

  // SVG #2: Retailer Post-Discount Margin Curve (0%..45% Discount)
  const svgW = 640;
  const svgH = 230;
  const padL = 56;
  const padR = 20;
  const padT = 18;
  const padB = 32;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const marginSvg = useMemo(() => {
    const pts = result.marginCurve;
    const maxM = Math.max(20, Math.ceil(result.preMarginPct / 10) * 10 + 10);
    const minM = Math.min(0, ...pts.map((p) => p.postMarginPct));
    const n = Math.max(1, pts.length - 1);
    const xAt = (i: number) => padL + (i / n) * plotW;
    const yAt = (v: number) => padT + plotH - ((v - minM) / (maxM - minM)) * plotH;

    const pathD = `M ${pts.map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.postMarginPct).toFixed(1)}`).join(' L ')}`;
    const zeroY = yAt(0);
    const yTicks = [minM, 0, maxM * 0.5, maxM].filter((v, idx, a) => a.indexOf(v) === idx).map((v) => ({ y: yAt(v), val: v }));
    return { pts, pathD, zeroY, yTicks, xAt };
  }, [result.marginCurve, result.preMarginPct, plotW, plotH]);

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm overflow-hidden">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            {t('badge2026')}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            {t('effectiveOffBadge')}: {result.effectiveDiscountPct.toFixed(1)}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {copied ? t('copiedBtn') : t('shareBtn')}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {t('exportCsvBtn')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {t('resetBtn')}
          </button>
        </div>
      </div>

      {/* Preset Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 sm:px-6 bg-white dark:bg-slate-950">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
          {t('presetLabel')}
        </span>
        {(
          [
            ['us_stacked', t('presetUsStacked')],
            ['us_bogo', t('presetUsBogo')],
            ['fr_soldes', t('presetFrSoldes')],
            ['de_rabatt', t('presetDeRabatt')],
          ] as [PercentOffPresetId, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => applyPreset(id)}
            className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
              presetId === id
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            {label}
          </button>
        ))}

        <div className="ml-auto flex items-center gap-1.5">
          {(['USD', 'EUR', 'GBP', 'CAD'] as DiscountCurrencyCode[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => updateField('currency', c)}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold border transition ${
                input.currency === c
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6">
        {/* Left Inputs */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('sectionDiscountInputs')}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('originalPrice')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={input.originalPrice}
                  onChange={(e) => updateField('originalPrice', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('quantityLabel')}
                </span>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={input.quantity}
                  onChange={(e) => updateField('quantity', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('discountPercent')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={input.primaryDiscountPct}
                  onChange={(e) => updateField('primaryDiscountPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('extraDiscountLabel')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={input.extraDiscountPct}
                  onChange={(e) => updateField('extraDiscountPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('fixedCouponLabel')} ({sym})
                </span>
                <input
                  type="number"
                  min={0}
                  step={5}
                  value={input.fixedCoupon}
                  onChange={(e) => updateField('fixedCoupon', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t('salesTax')} (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step={0.25}
                  value={input.salesTaxPct}
                  onChange={(e) => updateField('salesTaxPct', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                />
              </label>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={input.taxIncludedInPrice}
                onChange={(e) => updateField('taxIncludedInPrice', e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t('toggleVatIncluded')}</span>
            </label>
          </div>
        </div>

        {/* Right Outputs */}
        <div className="lg:col-span-8 space-y-5">
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {t('finalPrice')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {fmtMoney(result.cartFinalTotal, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {input.quantity > 1
                  ? `${fmtMoney(result.finalUnitPrice, sym)} × ${input.quantity}`
                  : `${t('priceBeforeTax')}: ${fmtMoney(result.netExTaxPrice, sym)}`}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('youSave')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-rose-600 dark:text-rose-400">
                {fmtMoney(result.cartSavingsTotal, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {result.effectiveDiscountPct.toFixed(2)}% {t('effectiveShort')}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiStackedReal')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {result.stackedPctOnly.toFixed(2)}%
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {result.stackingIllusionGapPct > 0
                  ? `${t('illusionGapShort')}: -${result.stackingIllusionGapPct.toFixed(1)}%`
                  : t('singleDiscountShort')}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {input.taxIncludedInPrice ? t('kpiEmbeddedVat') : t('taxAmount')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-amber-600 dark:text-amber-400">
                {fmtMoney(result.cartTaxTotal, sym)}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {input.salesTaxPct}% {input.taxIncludedInPrice ? t('vatInclShort') : t('taxAddedShort')}
              </div>
            </div>
          </div>

          {/* 4-Tab Bar */}
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-1.5">
            {(
              [
                ['stacked', t('tabStacked')],
                ['reverse', t('tabReverse')],
                ['margin', t('tabMargin')],
                ['table', t('tabTable')],
              ] as [PercentOffTab, string][]
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`flex-1 min-w-[120px] rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  activeTab === tabId
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: Stacked Waterfall SVG #1 & Deal Comparison */}
          {activeTab === 'stacked' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
                  {t('chartWaterfallTitle')}
                </h4>
                <svg viewBox="0 0 640 185" className="w-full h-auto" role="img" aria-label={t('chartWaterfallTitle')}>
                  {waterfallSvg.steps.map((st, idx) => {
                    const y = 12 + idx * 44;
                    const barX = 166;
                    const maxW = 370;
                    const w = (st.val / waterfallSvg.maxVal) * maxW;
                    return (
                      <g key={st.label}>
                        <text
                          x={barX - 10}
                          y={y + 17}
                          textAnchor="end"
                          className="fill-slate-700 dark:fill-slate-300 text-[11px] font-semibold"
                        >
                          {st.label}
                        </text>
                        <rect x={barX} y={y} width={Math.max(4, w)} height={24} rx={4} fill={st.color} fillOpacity={0.85} />
                        <text
                          x={barX + Math.max(4, w) + 8}
                          y={y + 17}
                          className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold"
                        >
                          {fmtMoney(st.val, sym)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
                  {t('dealCompareTitle')}
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">{t('colOfferType')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('effectiveOffBadge')}</th>
                        <th className="py-2 px-2 font-semibold text-right">{t('colSavings')}</th>
                        <th className="py-2 pl-2 font-semibold text-right">{t('colFinalPrice')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {result.dealComparisons.map((d) => (
                        <tr
                          key={d.id}
                          className={
                            d.id === 'current'
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-semibold'
                              : 'hover:bg-white dark:hover:bg-slate-950'
                          }
                        >
                          <td className="py-2.5 pr-3">
                            {d.id === 'current'
                              ? t('dealCurrent')
                              : d.id === 'bogo50'
                              ? t('dealBogo50')
                              : d.id === 'b2g1'
                              ? t('dealB2g1')
                              : t('dealBogo100')}
                          </td>
                          <td className="py-2.5 px-2 text-right font-bold">{d.effectivePctOff.toFixed(1)}%</td>
                          <td className="py-2.5 px-2 text-right text-rose-600 dark:text-rose-400">
                            {fmtMoney(d.unitSavings, sym)}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-semibold">{fmtMoney(d.unitFinalPrice, sym)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Reverse Original Price & % Off Solver */}
          {activeTab === 'reverse' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t('reverseTitle')}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t('reverseSalePriceLabel')} ({sym})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    value={input.reverseSalePrice}
                    onChange={(e) => updateField('reverseSalePrice', Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t('reverseDiscPctLabel')} (%)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={99}
                    step={1}
                    value={input.reverseDiscountPct}
                    onChange={(e) => updateField('reverseDiscountPct', Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-950 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t('recoveredOrigLabel')}</div>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {fmtMoney(result.recoveredOriginalFromSale, sym)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {fmtMoney(input.reverseSalePrice, sym)} ÷ (1 − {input.reverseDiscountPct}%)
                  </div>
                </div>

                <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-950 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t('impliedPctLabel')}</div>
                  <div className="mt-1 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                    {result.impliedPctOffFromPrices.toFixed(2)}%
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {fmtMoney(input.originalPrice, sym)} → {fmtMoney(input.reverseSalePrice, sym)} (
                    {fmtMoney(result.impliedSavingsFromPrices, sym)})
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Retailer Margin & Breakeven Volume SVG #2 */}
          {activeTab === 'margin' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t('marginChartTitle')}
                  </h4>
                  <label className="inline-flex items-center gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-400">{t('unitCostLabel')} ({sym})</span>
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={input.unitCost}
                      onChange={(e) => updateField('unitCost', Number(e.target.value))}
                      className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </label>
                </div>

                <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label={t('marginChartTitle')}>
                  {marginSvg.yTicks.map((tk, idx) => (
                    <g key={idx}>
                      <line
                        x1={padL}
                        x2={svgW - padR}
                        y1={tk.y}
                        y2={tk.y}
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={padL - 8}
                        y={tk.y + 4}
                        textAnchor="end"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {tk.val.toFixed(0)}%
                      </text>
                    </g>
                  ))}

                  <line
                    x1={padL}
                    x2={svgW - padR}
                    y1={marginSvg.zeroY}
                    y2={marginSvg.zeroY}
                    stroke="#f43f5e"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                  />
                  <path d={marginSvg.pathD} fill="none" stroke="#10b981" strokeWidth={2.5} />

                  {marginSvg.pts.map((pt, idx) =>
                    idx % 2 === 0 ? (
                      <text
                        key={pt.discountPct}
                        x={marginSvg.xAt(idx)}
                        y={svgH - 10}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        -{pt.discountPct}%
                      </text>
                    ) : null
                  )}
                </svg>

                <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5">
                    <div className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      {t('preMarginLabel')}
                    </div>
                    <div className="mt-1 font-extrabold">{result.preMarginPct.toFixed(1)}%</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5">
                    <div className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      {t('postMarginLabel')}
                    </div>
                    <div
                      className={`mt-1 font-extrabold ${
                        result.postMarginPct > 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {result.postMarginPct.toFixed(1)}%
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5">
                    <div className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      {t('beVolumeLiftLabel')}
                    </div>
                    <div className="mt-1 font-extrabold text-amber-600 dark:text-amber-400">
                      {result.breakevenVolumeLiftPct !== null
                        ? `+${result.breakevenVolumeLiftPct.toFixed(0)}%`
                        : t('belowCostLabel')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: 5% to 80% Quick Reference Cheat Sheet */}
          {activeTab === 'table' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3">
                {t('refTableTitle')} ({fmtMoney(input.originalPrice, sym)})
              </h4>
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="py-2 px-2 font-semibold">{t('colDiscountPct')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colSavings')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colSubtotal')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colTax')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colFinalPrice')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {result.referenceRows.map((r) => (
                      <tr
                        key={r.percentOff}
                        className={
                          r.percentOff === Math.round(input.primaryDiscountPct)
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 font-semibold'
                            : 'hover:bg-white dark:hover:bg-slate-950'
                        }
                      >
                        <td className="py-2 px-2 font-bold">{r.percentOff}%</td>
                        <td className="py-2 px-2 text-right text-rose-600 dark:text-rose-400">
                          -{fmtMoney(r.savingsAmount, sym)}
                        </td>
                        <td className="py-2 px-2 text-right">{fmtMoney(r.discountedSubtotal, sym)}</td>
                        <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">
                          {fmtMoney(r.taxAmount, sym)}
                        </td>
                        <td className="py-2 px-2 text-right font-extrabold text-emerald-600 dark:text-emerald-400">
                          {fmtMoney(r.finalPrice, sym)}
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
};
