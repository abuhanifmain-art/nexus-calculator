'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  REGIONAL_PRESETS,
  US_STATES_2026,
  calculateSalesTax,
  exportSalesTaxReceiptCsv,
  localeToRegion,
  type ReceiptLineItem,
  type RegionCode,
  type SalesTaxInput,
  type SalesTaxMode,
} from '@/lib/utils/salesTaxEngine';
import {
  Receipt,
  Percent,
  Search,
  Globe2,
  Download,
  Share2,
  Check,
  RotateCcw,
  Plus,
  Trash2,
  AlertTriangle,
  Tag,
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

export function SalesTaxCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('SalesTaxCalculator');
  const defaultRegion = localeToRegion(locale);

  const [input, setInput] = useState<SalesTaxInput>(() => ({
    ...REGIONAL_PRESETS[defaultRegion].input,
    items: REGIONAL_PRESETS[defaultRegion].input.items.map((x) => ({ ...x })),
  }));
  const [mode, setMode] = useState<SalesTaxMode>('single');
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('a') && !params.has('sr') && !params.has('reg')) return;
    const regParam = params.get('reg') as RegionCode | null;
    const base =
      regParam && regParam in REGIONAL_PRESETS
        ? REGIONAL_PRESETS[regParam].input
        : REGIONAL_PRESETS[defaultRegion].input;

    const next: SalesTaxInput = {
      ...base,
      items: base.items.map((x) => ({ ...x })),
      direction: params.get('dir') === 'extract' ? 'extract' : base.direction,
      amount: params.has('a') ? parseNonNeg(params.get('a')!, base.amount) : base.amount,
      stateRatePct: params.has('sr') ? parseNonNeg(params.get('sr')!, base.stateRatePct) : base.stateRatePct,
      localRatePct: params.has('lr') ? parseNonNeg(params.get('lr')!, base.localRatePct) : base.localRatePct,
      preTaxDiscountPct: params.has('disc') ? parseNonNeg(params.get('disc')!, base.preTaxDiscountPct) : base.preTaxDiscountPct,
      postTaxCoupon: params.has('cpn') ? parseNonNeg(params.get('cpn')!, base.postTaxCoupon) : base.postTaxCoupon,
    };
    const st = params.get('st');
    if (st && US_STATES_2026.some((s) => s.code === st)) next.selectedUsState = st;
    const m = params.get('m') as SalesTaxMode | null;
    if (m === 'single' || m === 'receipt' || m === 'reverse_rate' || m === 'compare') {
      setMode(m);
    }
    setInput(next);
  }, [defaultRegion]);

  const intlLocale = INTL_LOCALE_MAP[locale] || 'en-US';
  const currencySymbol = input.currency === 'EUR' ? '€' : '$';
  const preset = REGIONAL_PRESETS[input.region];

  const fmtMoney = useCallback(
    (val: number, decimals = 2) =>
      new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: input.currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale, input.currency]
  );

  const result = useMemo(() => calculateSalesTax(input), [input]);

  const applyPreset = (region: RegionCode) => {
    const p = REGIONAL_PRESETS[region].input;
    setInput({ ...p, items: p.items.map((x) => ({ ...x })) });
  };

  const updateField = <K extends keyof SalesTaxInput>(
    key: K,
    val: SalesTaxInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const selectUsState = (code: string) => {
    const found = US_STATES_2026.find((s) => s.code === code);
    if (!found) return;
    setInput((prev) => ({
      ...prev,
      selectedUsState: code,
      stateRatePct: found.stateRate,
      localRatePct: Math.max(0, found.avgLocalRate),
    }));
  };

  const updateItem = (idx: number, patch: Partial<ReceiptLineItem>) => {
    setInput((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  };

  const addItem = () => {
    setInput((prev) => {
      if (prev.items.length >= 8) return prev;
      return {
        ...prev,
        items: [
          ...prev.items,
          {
            id: `it-${Date.now()}`,
            name: `Item ${prev.items.length + 1}`,
            qty: 1,
            unitPrice: 25,
            taxRatePct: prev.stateRatePct + prev.localRatePct,
          },
        ],
      };
    });
  };

  const removeItem = (idx: number) => {
    setInput((prev) => {
      if (prev.items.length <= 1) return prev;
      return { ...prev, items: prev.items.filter((_, i) => i !== idx) };
    });
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      reg: input.region,
      m: mode,
      dir: input.direction,
      a: String(input.amount),
      sr: String(input.stateRatePct),
      lr: String(input.localRatePct),
      disc: String(input.preTaxDiscountPct),
      cpn: String(input.postTaxCoupon),
      st: input.selectedUsState,
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCsvExport = () => {
    const csv = exportSalesTaxReceiptCsv(result.receipt, {
      item: t('colItem'),
      qty: t('colQty'),
      unitPrice: t('colUnitPrice'),
      taxRate: t('colTaxRate'),
      netTotal: t('netPrice'),
      taxAmount: t('taxAmount'),
      grossTotal: t('grossPrice'),
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-tax-receipt-${input.region.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeStateObj = useMemo(
    () => US_STATES_2026.find((s) => s.code === input.selectedUsState),
    [input.selectedUsState]
  );

  // Proportions for Pure Stacked Bar (Net + State Tax + Local Tax)
  const grossDenom = Math.max(result.single.grossPrice, 0.01);
  const netPct = (result.single.netPrice / grossDenom) * 100;
  const statePct = (result.single.stateTaxAmount / grossDenom) * 100;
  const localPct = (result.single.localTaxAmount / grossDenom) * 100;

  // Max value for Cross-Jurisdiction Horizontal SVG Chart
  const maxCompareGross = Math.max(...result.compare.map((r) => r.grossTotal), 1);

  const tabs: {
    id: SalesTaxMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'single', label: t('modeSingle'), icon: Percent },
    { id: 'receipt', label: t('modeReceipt'), icon: Receipt },
    { id: 'reverse_rate', label: t('modeReverseRate'), icon: Search },
    { id: 'compare', label: t('modeCompare'), icon: Globe2 },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="p-5 md:p-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
            <Receipt className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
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

      {/* Regional Presets */}
      <div className="px-5 md:px-7 py-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
          {t('presetLabel')}:
        </span>
        {(['US', 'DE', 'FR', 'ES'] as RegionCode[]).map((reg) => {
          const active = input.region === reg;
          const k =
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
              {t(k)}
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

      {/* Main Grid */}
      <div className="p-5 md:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT: Inputs */}
        <div className="lg:col-span-5 space-y-5">
          {(mode === 'single' || mode === 'compare') && (
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
              {/* Direction Toggle */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                  {t('calculationMode')}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateField('direction', 'add')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-colors ${
                      input.direction === 'add'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {t('addTax')}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField('direction', 'extract')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-colors ${
                      input.direction === 'extract'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {t('extractTax')}
                  </button>
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {input.direction === 'add' ? t('amountNetLabel') : t('amountGrossLabel')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={10}
                    value={input.amount}
                    onChange={(e) => updateField('amount', parseNonNeg(e.target.value, 0))}
                    className="w-full pl-7 pr-3 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              {/* 50 US States + DC 2026 Selector (visible in US preset) */}
              {input.region === 'US' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t('usStateLookupLabel')}
                  </label>
                  <select
                    value={input.selectedUsState}
                    onChange={(e) => selectUsState(e.target.value)}
                    className="w-full px-3 py-2 text-xs md:text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-semibold dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    {US_STATES_2026.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.name} ({s.code}) — {s.combinedRate.toFixed(2)}% ({s.stateRate}% + {Math.max(0, s.avgLocalRate).toFixed(2)}%)
                      </option>
                    ))}
                  </select>
                  {activeStateObj && (
                    <div className="flex flex-wrap gap-1.5 mt-1.5 text-[11px]">
                      {activeStateObj.noStateTax && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 font-semibold">
                          {t('badgeNomadZero')}
                        </span>
                      )}
                      {activeStateObj.groceryExempt && (
                        <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 font-semibold">
                          {t('badgeGroceryExempt')}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Quick Rate Pills */}
              <div>
                <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  {t('quickRatesLabel')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {preset.quickRates.map((qr) => (
                    <button
                      key={qr.label}
                      type="button"
                      onClick={() =>
                        setInput((prev) => ({
                          ...prev,
                          stateRatePct: qr.stateRate,
                          localRatePct: qr.localRate,
                        }))
                      }
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
                    >
                      {qr.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* State + Local Split */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t('stateRateLabel')} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    step={0.05}
                    value={input.stateRatePct}
                    onChange={(e) =>
                      updateField('stateRatePct', parseNonNeg(e.target.value, 0))
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t('localRateLabel')} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step={0.05}
                    value={input.localRatePct}
                    onChange={(e) =>
                      updateField('localRatePct', parseNonNeg(e.target.value, 0))
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>

              {/* Pre-Tax Discount vs Post-Tax Coupon (Forward Mode) */}
              {input.direction === 'add' && mode === 'single' && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-emerald-600" />
                    {t('sectionDiscounts')}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {t('preTaxDiscountPct')} (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={1}
                        value={input.preTaxDiscountPct}
                        onChange={(e) =>
                          updateField('preTaxDiscountPct', parseNonNeg(e.target.value, 0))
                        }
                        className="w-full px-2.5 py-1.5 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {t('postTaxCoupon')} ({currencySymbol})
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={5}
                        value={input.postTaxCoupon}
                        onChange={(e) =>
                          updateField('postTaxCoupon', parseNonNeg(e.target.value, 0))
                        }
                        className="w-full px-2.5 py-1.5 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODE 2: Receipt Line-Item Editor */}
          {mode === 'receipt' && (
            <div className="bg-emerald-50/70 dark:bg-emerald-900/15 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/50 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  {t('sectionReceiptItems')}
                </h3>
                {input.items.length < 8 && (
                  <button
                    type="button"
                    onClick={addItem}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t('addItemBtn')}
                  </button>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.receiptPricesIncludeTax}
                  onChange={(e) =>
                    updateField('receiptPricesIncludeTax', e.target.checked)
                  }
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                {t('receiptTaxInclusiveToggle')}
              </label>

              <div className="space-y-2.5">
                {input.items.map((it, idx) => (
                  <div
                    key={it.id}
                    className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={it.name}
                        onChange={(e) => updateItem(idx, { name: e.target.value })}
                        className="flex-1 px-2 py-1 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg dark:text-white"
                      />
                      {input.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          aria-label={t('removeItemBtn')}
                          className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">{t('colQty')}</span>
                        <input
                          type="number"
                          min={1}
                          value={it.qty}
                          onChange={(e) =>
                            updateItem(idx, { qty: Math.max(1, parseNonNeg(e.target.value, 1)) })
                          }
                          className="w-full mt-0.5 px-2 py-1 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg dark:text-white"
                        />
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">{t('colUnitPrice')}</span>
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={it.unitPrice}
                          onChange={(e) =>
                            updateItem(idx, { unitPrice: parseNonNeg(e.target.value, 0) })
                          }
                          className="w-full mt-0.5 px-2 py-1 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg dark:text-white"
                        />
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">{t('colTaxRate')} (%)</span>
                        <input
                          type="number"
                          min={0}
                          max={50}
                          step={0.1}
                          value={it.taxRatePct}
                          onChange={(e) =>
                            updateItem(idx, { taxRatePct: parseNonNeg(e.target.value, 0) })
                          }
                          className="w-full mt-0.5 px-2 py-1 text-xs font-bold bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODE 3: Reverse Effective Tax Rate Finder Inputs */}
          {mode === 'reverse_rate' && (
            <div className="bg-blue-50/70 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-200 dark:border-blue-800/50 space-y-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                {t('sectionReverseRate')}
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('knownNetPrice')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    value={input.knownNetPrice}
                    onChange={(e) =>
                      updateField('knownNetPrice', parseNonNeg(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('knownGrossPaid')}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    value={input.knownGrossPaid}
                    onChange={(e) =>
                      updateField('knownGrossPaid', parseNonNeg(e.target.value, 0))
                    }
                    className="w-full pl-7 pr-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Results & Pure Inline SVG Visuals */}
        <div className="lg:col-span-7 space-y-5">
          {/* MODE 1: SINGLE RESULTS */}
          {mode === 'single' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-emerald-50 dark:bg-emerald-900/25 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/50">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                    {result.single.postTaxCouponApplied > 0 ? t('finalPayable') : t('grossPrice')}
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-1">
                    {fmtMoney(result.single.finalPayable)}
                  </div>
                  <div className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 mt-0.5">
                    {t('combinedRateLabel')}: {result.single.combinedRatePct.toFixed(2)}%
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t('netPrice')}
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {fmtMoney(result.single.netPrice)}
                  </div>
                  {result.single.discountAmount > 0 && (
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {t('discountSavedLabel')}: -{fmtMoney(result.single.discountAmount)}
                    </div>
                  )}
                </div>

                <div className="bg-rose-50 dark:bg-rose-900/20 p-4 rounded-2xl border border-rose-200 dark:border-rose-800/40">
                  <div className="text-[11px] font-bold uppercase text-rose-600 dark:text-rose-400">
                    {t('taxAmount')}
                  </div>
                  <div className="text-2xl font-extrabold text-rose-700 dark:text-rose-300 mt-1">
                    +{fmtMoney(result.single.totalTaxAmount)}
                  </div>
                  <div className="text-[11px] text-rose-600/80 dark:text-rose-400/80 mt-0.5">
                    {result.single.taxShareOfGrossPct.toFixed(2)}% {t('ofTotalLabel')}
                  </div>
                </div>
              </div>

              {/* Pure Stacked Breakdown Bar (Net vs State Tax vs Local Tax) */}
              <div className="bg-white dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {t('chartBreakdownTitle')}
                </h3>
                <div className="w-full h-5 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
                  <div className="bg-emerald-500 h-full" style={{ width: `${netPct.toFixed(2)}%` }} />
                  <div className="bg-rose-500 h-full" style={{ width: `${statePct.toFixed(2)}%` }} />
                  {localPct > 0.05 && (
                    <div className="bg-amber-500 h-full" style={{ width: `${localPct.toFixed(2)}%` }} />
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="flex items-center justify-between sm:justify-start gap-2">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {t('netPrice')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {fmtMoney(result.single.netPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between sm:justify-start gap-2">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      {t('stateTaxLabel')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {fmtMoney(result.single.stateTaxAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between sm:justify-start gap-2">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      {t('localTaxLabel')}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {fmtMoney(result.single.localTaxAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Reverse-Tax Division Trap Callout (Extract mode) */}
              {input.direction === 'extract' && result.single.naiveReverseErrorAmount > 0.005 && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/25 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <div>
                    <div className="font-bold">{t('reverseTrapTitle')}</div>
                    <p className="mt-0.5">
                      {t('reverseTrapBody')}:{' '}
                      <strong>{fmtMoney(result.single.naiveReverseErrorAmount)}</strong>
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* MODE 2: MULTI-ITEM RECEIPT RESULTS */}
          {mode === 'receipt' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/25 border border-emerald-200 dark:border-emerald-800/50">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                    {t('receiptGrandTotal')}
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-1">
                    {fmtMoney(result.receipt.grandTotal)}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t('receiptNetSubtotal')}
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {fmtMoney(result.receipt.subtotalNet)}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/40">
                  <div className="text-[11px] font-bold uppercase text-rose-600 dark:text-rose-400">
                    {t('receiptTotalTax')}
                  </div>
                  <div className="text-2xl font-extrabold text-rose-700 dark:text-rose-300 mt-1">
                    {fmtMoney(result.receipt.totalTax)}
                  </div>
                  <div className="text-[11px] text-rose-600/80 dark:text-rose-400/80">
                    {t('blendedRateLabel')}: {result.receipt.blendedEffectiveRatePct.toFixed(2)}%
                  </div>
                </div>
              </div>

              {/* Tax Bracket Summary Table */}
              <div className="bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {t('receiptTierTitle')}
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                      <tr>
                        <th className="px-3 py-2 font-bold">{t('colTaxRate')}</th>
                        <th className="px-3 py-2 font-bold">{t('netPrice')}</th>
                        <th className="px-3 py-2 font-bold">{t('taxAmount')}</th>
                        <th className="px-3 py-2 font-bold text-right">{t('grossPrice')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {result.receipt.tiers.map((tr) => (
                        <tr key={tr.taxRatePct}>
                          <td className="px-3 py-2 font-bold text-slate-800 dark:text-slate-200">
                            {tr.taxRatePct.toFixed(2)}%
                          </td>
                          <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                            {fmtMoney(tr.netTotal)}
                          </td>
                          <td className="px-3 py-2 text-rose-600 dark:text-rose-400 font-semibold">
                            {fmtMoney(tr.taxAmount)}
                          </td>
                          <td className="px-3 py-2 text-right font-bold text-slate-900 dark:text-white">
                            {fmtMoney(tr.grossTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* MODE 3: REVERSE EFFECTIVE RATE RESULT */}
          {mode === 'reverse_rate' && (
            <div className="bg-white dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
              {!result.reverseRate.valid ? (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{t('reverseRateInvalid')}</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/25 border border-blue-200 dark:border-blue-800/50">
                    <div className="text-[11px] font-bold uppercase text-blue-700 dark:text-blue-400">
                      {t('effectiveTaxRateLabel')}
                    </div>
                    <div className="text-2xl font-extrabold text-blue-900 dark:text-blue-200 mt-1">
                      {result.reverseRate.effectiveTaxRatePct.toFixed(3)}%
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/40">
                    <div className="text-[11px] font-bold uppercase text-rose-600 dark:text-rose-400">
                      {t('taxAmount')}
                    </div>
                    <div className="text-2xl font-extrabold text-rose-700 dark:text-rose-300 mt-1">
                      {fmtMoney(result.reverseRate.impliedTaxAmount)}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                      {t('taxShareOfTotalLabel')}
                    </div>
                    <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                      {result.reverseRate.taxShareOfGrossPct.toFixed(2)}%
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODE 4: CROSS-JURISDICTION SVG BAR COMPARATOR */}
          {mode === 'compare' && (
            <div className="bg-white dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('compareHeadline')} ({fmtMoney(result.single.netPrice)})
              </h3>
              <svg
                viewBox={`0 0 600 ${result.compare.length * 40 + 14}`}
                className="w-full h-auto"
                role="img"
                aria-label={t('compareHeadline')}
              >
                {result.compare.map((row, idx) => {
                  const y = idx * 40 + 8;
                  const barW = (row.grossTotal / maxCompareGross) * 320;
                  const isMin = row.deltaVsCheapest === 0;
                  return (
                    <g key={row.code}>
                      <text
                        x="0"
                        y={y + 18}
                        className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold"
                      >
                        {row.label} ({row.ratePct}%)
                      </text>
                      <rect
                        x="175"
                        y={y + 4}
                        width={Math.max(8, barW)}
                        height="22"
                        rx="6"
                        fill={isMin ? '#10b981' : '#3b82f6'}
                        fillOpacity={isMin ? '0.9' : '0.75'}
                      />
                      <text
                        x={182 + Math.max(8, barW)}
                        y={y + 19}
                        className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold"
                      >
                        {fmtMoney(row.grossTotal)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
