'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { CalculatorDef } from '@/lib/types';
import {
  VA_PRESETS,
  calculateVaMortgage,
  exportVaScheduleCsv,
  type VaLoanPurpose,
  type VaMode,
  type VaMortgageInput,
  type VaPresetId,
  type VaUsageTier,
} from '@/lib/utils/vaMortgageEngine';
import {
  ShieldCheck,
  GitCompare,
  Award,
  Table2,
  Download,
  Share2,
  Check,
  RotateCcw,
  ChevronDown,
  ChevronUp,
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

export function VAMortgageCalculatorView({
  calcDef,
}: {
  calcDef?: CalculatorDef;
}) {
  const locale = useLocale();
  const t = useTranslations('VAMortgageCalculator');

  const [input, setInput] = useState<VaMortgageInput>(() => ({
    ...VA_PRESETS.first_zero.input,
  }));
  const [mode, setMode] = useState<VaMode>('payment');
  const [showAllRows, setShowAllRows] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate optional URL query state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('hp') && !params.has('pre')) return;
    const pre = params.get('pre') as VaPresetId | null;
    const base = pre && pre in VA_PRESETS ? VA_PRESETS[pre].input : VA_PRESETS.first_zero.input;

    const pur = params.get('pur') as VaLoanPurpose | null;
    const use = params.get('use') as VaUsageTier | null;
    const next: VaMortgageInput = {
      ...base,
      homePrice: params.has('hp') ? parseNonNeg(params.get('hp')!, base.homePrice) : base.homePrice,
      downPaymentPct: params.has('dp') ? parseNonNeg(params.get('dp')!, base.downPaymentPct) : base.downPaymentPct,
      interestRatePct: params.has('rt') ? parseNonNeg(params.get('rt')!, base.interestRatePct) : base.interestRatePct,
      loanTermYears: params.has('tm') ? parseNonNeg(params.get('tm')!, base.loanTermYears) : base.loanTermYears,
      loanPurpose: pur === 'purchase' || pur === 'irrrl' || pur === 'cashout' ? pur : base.loanPurpose,
      usageTier: use === 'first' || use === 'subsequent' ? use : base.usageTier,
      isDisabilityExempt: params.has('exm') ? params.get('exm') === '1' : base.isDisabilityExempt,
      rollFundingFee: params.has('rll') ? params.get('rll') === '1' : base.rollFundingFee,
      extraMonthlyPrincipal: params.has('ext') ? parseNonNeg(params.get('ext')!, base.extraMonthlyPrincipal) : base.extraMonthlyPrincipal,
      priorActiveVaLoanBalance: params.has('pri') ? parseNonNeg(params.get('pri')!, base.priorActiveVaLoanBalance) : base.priorActiveVaLoanBalance,
    };
    const m = params.get('m') as VaMode | null;
    if (m === 'payment' || m === 'compare' || m === 'entitlement' || m === 'schedule') {
      setMode(m);
    }
    setInput(next);
  }, []);

  const intlLocale = INTL_LOCALE_MAP[locale] || 'en-US';

  const fmtUsd = useCallback(
    (val: number) =>
      new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const fmtCompact = useCallback(
    (val: number) =>
      new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency: 'USD',
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const fmtNum = useCallback(
    (val: number, decimals = 2) =>
      new Intl.NumberFormat(intlLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0),
    [intlLocale]
  );

  const result = useMemo(() => calculateVaMortgage(input), [input]);

  const updateField = <K extends keyof VaMortgageInput>(key: K, val: VaMortgageInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (pid: VaPresetId) => {
    setInput({ ...VA_PRESETS[pid].input });
  };

  const handleReset = () => {
    applyPreset('first_zero');
    setMode('payment');
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      pre: input.presetId,
      m: mode,
      hp: String(input.homePrice),
      dp: String(input.downPaymentPct),
      rt: String(input.interestRatePct),
      tm: String(input.loanTermYears),
      pur: input.loanPurpose,
      use: input.usageTier,
      exm: input.isDisabilityExempt ? '1' : '0',
      rll: input.rollFundingFee ? '1' : '0',
      ext: String(input.extraMonthlyPrincipal),
      pri: String(input.priorActiveVaLoanBalance),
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
    const csv = exportVaScheduleCsv(result.schedule, [
      t('colYear'),
      t('colAnnualPrin'),
      t('colAnnualInt'),
      t('colEndBal'),
      t('colCumInt'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `va-mortgage-schedule-2026.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const getCompLabel = (id: 'va_std' | 'va_exempt' | 'fha' | 'conv5') => {
    if (id === 'va_std') return t('cmpVaStd');
    if (id === 'va_exempt') return t('cmpVaExempt');
    if (id === 'fha') return t('cmpFha');
    return t('cmpConv5');
  };

  // ── SVG 1: Monthly PITI Donut ──
  const donutSegments = useMemo(() => {
    const items = [
      { key: 'pi', label: t('itemPi'), val: result.monthlyPi, color: '#10b981' },
      { key: 'tax', label: t('itemTax'), val: result.monthlyPropertyTax, color: '#6366f1' },
      { key: 'ins', label: t('itemIns'), val: result.monthlyHomeInsurance, color: '#f59e0b' },
      { key: 'hoa', label: t('itemHoa'), val: result.monthlyHoa, color: '#8b5cf6' },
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
  }, [result, t]);

  // ── SVG 2: Baseline vs. Extra-Principal Balance Payoff Curve ──
  const balSvg = useMemo(() => {
    const W = 640;
    const H = 210;
    const padL = 62;
    const padR = 18;
    const padT = 16;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const pts = [
      { year: 0, base: result.financedLoanAmount, extra: result.financedLoanAmount },
      ...result.schedule.map((r) => ({ year: r.year, base: r.endingBalanceBase, extra: r.endingBalanceExtra })),
    ];
    const maxYr = Math.max(1, pts[pts.length - 1]?.year ?? 30);
    const maxVal = Math.max(result.financedLoanAmount, 10000) * 1.06;

    const xOf = (yr: number) => padL + (yr / maxYr) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

    const basePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.year).toFixed(1)} ${yOf(p.base).toFixed(1)}`).join(' ');
    const extraPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.year).toFixed(1)} ${yOf(p.extra).toFixed(1)}`).join(' ');
    const yTicks = [0, 0.5, 1].map((f) => ({ val: maxVal * f, y: yOf(maxVal * f) }));
    const xTicks = [0, Math.round(maxYr / 3), Math.round((2 * maxYr) / 3), maxYr];

    return { W, H, padL, padR, padT, padB, xOf, basePath, extraPath, yTicks, xTicks };
  }, [result.schedule, result.financedLoanAmount]);

  const visibleSchedule = showAllRows ? result.schedule : result.schedule.slice(0, 12);

  const tabs: Array<{ id: VaMode; label: string; icon: React.ReactNode }> = [
    { id: 'payment', label: t('tabPayment'), icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'compare', label: t('tabCompare'), icon: <GitCompare className="w-4 h-4" /> },
    { id: 'entitlement', label: t('tabEntitlement'), icon: <Award className="w-4 h-4" /> },
    { id: 'schedule', label: t('tabSchedule'), icon: <Table2 className="w-4 h-4" /> },
  ];

  const presetOrder: VaPresetId[] = ['first_zero', 'exempt_zero', 'subsequent', 'partial_entitlement'];

  return (
    <div className="space-y-6" data-calculator={calcDef?.slug || 'va-mortgage-calculator'}>
      {/* Presets & Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            {t('presetLabel')}
          </span>
          {presetOrder.map((pid) => {
            const active = input.presetId === pid;
            const lbl =
              pid === 'first_zero'
                ? t('presetFirstZero')
                : pid === 'exempt_zero'
                ? t('presetExemptZero')
                : pid === 'subsequent'
                ? t('presetSubsequent')
                : t('presetPartial');
            return (
              <button
                key={pid}
                type="button"
                onClick={() => applyPreset(pid)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {lbl}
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
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t('inputsHeading')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('homePrice')} ($)
              </label>
              <input
                type="number"
                min={25000}
                step={5000}
                value={input.homePrice}
                onChange={(e) => updateField('homePrice', parseNonNeg(e.target.value, 25000))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('downPaymentPct')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={80}
                step={1}
                value={input.downPaymentPct}
                onChange={(e) => updateField('downPaymentPct', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('interestRate')} (%)
              </label>
              <input
                type="number"
                min={0}
                max={18}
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
                max={30}
                step={5}
                value={input.loanTermYears}
                onChange={(e) => updateField('loanTermYears', parseNonNeg(e.target.value, 30))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('loanPurpose')}
              </label>
              <select
                value={input.loanPurpose}
                onChange={(e) => updateField('loanPurpose', e.target.value as VaLoanPurpose)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
              >
                <option value="purchase">{t('purposePurchase')}</option>
                <option value="irrrl">{t('purposeIrrrl')}</option>
                <option value="cashout">{t('purposeCashout')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('usageTier')}
              </label>
              <select
                value={input.usageTier}
                onChange={(e) => updateField('usageTier', e.target.value as VaUsageTier)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
              >
                <option value="first">{t('usageFirst')}</option>
                <option value="subsequent">{t('usageSubsequent')}</option>
              </select>
            </div>
          </div>

          {/* Toggles: Disability Exemption & Roll Funding Fee */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300 font-medium">
              <input
                type="checkbox"
                checked={input.isDisabilityExempt}
                onChange={(e) => updateField('isDisabilityExempt', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t('exemptLabel')}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300 font-medium">
              <input
                type="checkbox"
                checked={input.rollFundingFee}
                onChange={(e) => updateField('rollFundingFee', e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t('rollFeeLabel')}</span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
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
                onChange={(e) => updateField('propertyTaxRatePct', parseNonNeg(e.target.value, 1.15))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('annualIns')} ($)
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={input.annualHomeInsurance}
                onChange={(e) => updateField('annualHomeInsurance', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('extraPrincipal')} ($)
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={input.extraMonthlyPrincipal}
                onChange={(e) => updateField('extraMonthlyPrincipal', parseNonNeg(e.target.value, 0))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('priorVaBalance')} ($)
              </label>
              <input
                type="number"
                min={0}
                step={10000}
                value={input.priorActiveVaLoanBalance}
                onChange={(e) => updateField('priorActiveVaLoanBalance', parseNonNeg(e.target.value, 0))}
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
                {t('kpiMonthlyPiti')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold mt-1">
                {fmtUsd(result.totalMonthlyPiti)}
              </div>
              <div className="text-[11px] text-emerald-100 mt-0.5">
                {t('zeroPmiTag')}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiFundingFee')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {fmtUsd(result.fundingFeeDollar)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {fmtNum(result.fundingFeeRatePct, 2)}% ({input.rollFundingFee ? t('rolledTag') : t('upfrontTag')})
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiCashToClose')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {fmtUsd(result.cashToClose)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {t('downShort')}: {fmtCompact(result.downPaymentAmount)}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('kpiFinancedLoan')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {fmtCompact(result.financedLoanAmount)}
              </div>
              <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
                {t('totalIntShort')}: {fmtCompact(result.totalInterestExtra)}
              </div>
            </div>
          </div>

          {/* MODE 1: PITI DONUT & EXTRA-PRINCIPAL PAYOFF CURVE */}
          {mode === 'payment' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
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
                      {t('kpiMonthlyPiti')}
                    </text>
                    <text x="90" y="104" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[17px] font-extrabold">
                      {fmtUsd(result.totalMonthlyPiti)}
                    </text>
                  </svg>
                </div>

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
                        {fmtUsd(seg.val)} ({fmtNum(seg.pct, 0)}%)
                      </span>
                    </div>
                  ))}
                  {result.fundingFeeInterestCostIfRolled > 0 && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-amber-600 dark:text-amber-400">
                      {t('rolledFeeIntNote')}: <strong>{fmtUsd(result.fundingFeeInterestCostIfRolled)}</strong>
                    </div>
                  )}
                  {result.interestSavedByExtra > 0 && (
                    <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      {t('extraSavedNote')}: {fmtUsd(result.interestSavedByExtra)} ({result.monthsSavedByExtra} {t('mosShort')})
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('chartBalTitle')}</h3>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1"><span className="w-3 h-0.5 bg-slate-400" />{t('legendBase')}</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />{t('legendExtra')}</span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${balSvg.W} ${balSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t('chartBalTitle')}>
                  {balSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line x1={balSvg.padL} x2={balSvg.W - balSvg.padR} y1={tk.y} y2={tk.y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                      <text x={balSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {fmtCompact(tk.val)}
                      </text>
                    </g>
                  ))}
                  {balSvg.xTicks.map((yr) => (
                    <text key={yr} x={balSvg.xOf(yr)} y={balSvg.H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                      {yr}{t('yrShort')}
                    </text>
                  ))}
                  <path d={balSvg.basePath} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 3" />
                  <path d={balSvg.extraPath} fill="none" stroke="#10b981" strokeWidth="2.75" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          )}

          {/* MODE 2: VA VS FHA VS CONVENTIONAL 4-LOAN MATRIX */}
          {mode === 'compare' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">{t('compareHeading')}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{t('compareSubtitle')}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">{t('colLoanType')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colCashClose')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colMonthlyMi')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('kpiMonthlyPiti')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('col5YrOutflow')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.comparison.map((c) => (
                      <tr key={c.id} className={c.id.startsWith('va') ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''}>
                        <td className="py-2.5 pr-2 font-bold text-slate-900 dark:text-white">
                          {getCompLabel(c.id)}
                          <span className="block text-[10px] font-normal text-slate-500 dark:text-slate-400">
                            {fmtNum(c.ratePct, 2)}%
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-semibold text-slate-800 dark:text-slate-200">{fmtUsd(c.cashToClose)}</td>
                        <td className="py-2.5 px-2 text-right text-rose-600 dark:text-rose-400">{fmtUsd(c.monthlyMi)}</td>
                        <td className="py-2.5 px-2 text-right font-extrabold text-emerald-600 dark:text-emerald-400">{fmtUsd(c.totalMonthlyPiti)}</td>
                        <td className="py-2.5 pl-2 text-right font-semibold text-slate-900 dark:text-white">{fmtCompact(c.totalCost5Yr)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODE 3: 2026 PARTIAL ENTITLEMENT & RESIDUAL INCOME */}
          {mode === 'entitlement' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('entitlementHeading')}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t('entitlementSubtitle')}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-white">{t('entStatusTitle')}</div>
                  <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                    {result.hasFullEntitlement ? t('entFullLabel') : fmtUsd(result.maxZeroDownPricePartial)}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {result.hasFullEntitlement
                      ? t('entFullDesc')
                      : `${t('entMinDownLabel')}: ${fmtUsd(result.minRequiredDownPartial)}`}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-white">{t('resIncomeTitle')}</div>
                  <div className={`text-lg font-extrabold ${result.passesResidualGuideline ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {fmtUsd(result.estimatedResidualIncome)} / {t('moShort')}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {t('resGuidelineLabel')}: {fmtUsd(result.vaResidualGuideline)} · DTI: {fmtNum(result.backEndDtiPct, 1)}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODE 4: YEAR-BY-YEAR AMORTIZATION SCHEDULE */}
          {mode === 'schedule' && (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('scheduleHeading')}</h3>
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
                      <th className="py-2 px-2 font-semibold text-right">{t('colAnnualPrin')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colAnnualInt')}</th>
                      <th className="py-2 px-2 font-semibold text-right">{t('colEndBal')}</th>
                      <th className="py-2 pl-2 font-semibold text-right">{t('colCumInt')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {visibleSchedule.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2 pr-2 font-bold text-slate-900 dark:text-white">{row.year}</td>
                        <td className="py-2 px-2 text-right text-emerald-600 dark:text-emerald-400 font-semibold">{fmtUsd(row.annualPrincipal)}</td>
                        <td className="py-2 px-2 text-right text-rose-600 dark:text-rose-400">{fmtUsd(row.annualInterest)}</td>
                        <td className="py-2 px-2 text-right font-bold text-slate-900 dark:text-white">{fmtUsd(row.endingBalanceExtra)}</td>
                        <td className="py-2 pl-2 text-right text-slate-600 dark:text-slate-400">{fmtUsd(row.cumulativeInterestExtra)}</td>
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
