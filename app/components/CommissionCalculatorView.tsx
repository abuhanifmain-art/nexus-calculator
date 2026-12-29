'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalculatorDef } from '@/lib/types';
import {
  COMM_CURRENCIES,
  COMMISSION_PRESETS,
  CommCurrencyCode,
  CommPresetId,
  CommissionInput,
  CommissionTab,
  DrawType,
  RealEstateSide,
  TierModel,
  calculateCommission,
  exportCommissionCsv,
} from '@/lib/utils/commissionEngine';

interface Props {
  calcDef?: CalculatorDef;
}

function defaultPresetForLocale(locale: string): CommPresetId {
  if (locale === 'de' || locale === 'fr' || locale === 'es') return 'eu_b2b';
  return 'saas_ote';
}

function fmtMoney(val: number, symbol: string, decimals = 0): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  return `${sign}${symbol}${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const CommissionCalculatorView: React.FC<Props> = () => {
  const t = useTranslations('CommissionCalculator');
  const locale = useLocale();

  const initPreset = defaultPresetForLocale(locale);
  const [presetId, setPresetId] = useState<CommPresetId>(initPreset);
  const [input, setInput] = useState<CommissionInput>({
    ...COMMISSION_PRESETS[initPreset].input,
  });
  const [activeTab, setActiveTab] = useState<CommissionTab>('tiered');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const q = new URLSearchParams(window.location.search);
    const tab = q.get('tab');
    if (tab === 'tiered' || tab === 'realestate' || tab === 'margin' || tab === 'table') {
      setActiveTab(tab);
    }
    const p = q.get('preset');
    if (p === 'saas_ote' || p === 'us_realestate' || p === 'eu_b2b' || p === 'draw_audit') {
      setPresetId(p);
      setInput({ ...COMMISSION_PRESETS[p].input });
    }
    const overrides: Partial<CommissionInput> = {};
    let hasOverride = false;
    const cur = q.get('currency');
    if (cur === 'USD' || cur === 'EUR' || cur === 'GBP' || cur === 'CAD' || cur === 'CHF') {
      overrides.currency = cur;
      hasOverride = true;
    }
    const numKeys: (keyof CommissionInput)[] = [
      'baseSalary',
      'annualQuota',
      'closedRevenue',
      'tier1RatePct',
      'tier2RatePct',
      'tier3RatePct',
      'tier4RatePct',
      'drawAmount',
      'propertyPrice',
      'listingSidePct',
      'buyerSidePct',
      'agentSplitPct',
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

  const result = useMemo(() => calculateCommission(input), [input]);
  const sym = COMM_CURRENCIES[input.currency].symbol;

  const updateField = <K extends keyof CommissionInput>(
    key: K,
    value: CommissionInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (id: CommPresetId) => {
    setPresetId(id);
    setInput({ ...COMMISSION_PRESETS[id].input });
    if (id === 'us_realestate') setActiveTab('realestate');
    else setActiveTab('tiered');
  };

  const handleReset = () => {
    applyPreset(initPreset);
    setActiveTab('tiered');
  };

  const handleShare = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', activeTab);
    url.searchParams.set('preset', presetId);
    url.searchParams.set('currency', input.currency);
    url.searchParams.set('baseSalary', String(input.baseSalary));
    url.searchParams.set('annualQuota', String(input.annualQuota));
    url.searchParams.set('closedRevenue', String(input.closedRevenue));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCsv = () => {
    if (typeof window === 'undefined') return;
    const csv = exportCommissionCsv(input, result, [
      t('csvColAttainment'),
      t('csvColRevenue'),
      t('csvColProgressive'),
      t('csvColLinear'),
      t('csvColTotalComp'),
      t('csvColNetComm'),
    ]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `commission-schedule-${input.currency.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SVG #1: Attainment Curve (Progressive vs Linear Payout)
  const cW = 620;
  const cH = 215;
  const padL = 64;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const plotW = cW - padL - padR;
  const plotH = cH - padT - padB;
  const maxY =
    Math.max(
      1000,
      ...result.attainmentCurve.map((pt) =>
        Math.max(pt.progressiveCommission, pt.linearCommission)
      )
    ) * 1.1;

  const cx = (att: number) => padL + ((att - 25) / (200 - 25)) * plotW;
  const cy = (v: number) => padT + plotH - (Math.min(v, maxY) / maxY) * plotH;

  const progLine = result.attainmentCurve
    .map((pt) => `${cx(pt.attainmentPct).toFixed(1)},${cy(pt.progressiveCommission).toFixed(1)}`)
    .join(' ');
  const linLine = result.attainmentCurve
    .map((pt) => `${cx(pt.attainmentPct).toFixed(1)},${cy(pt.linearCommission).toFixed(1)}`)
    .join(' ');
  const clampedAtt = Math.min(200, Math.max(25, result.quotaAttainmentPct));
  const dotX = cx(clampedAtt);
  const dotY = cy(result.progressiveCommission);

  // SVG #2: Real Estate Split Waterfall Bars
  const reBars = [
    {
      label: t('reBarSideGci'),
      val: result.sideGrossGci,
      barClass: 'fill-indigo-600 dark:fill-indigo-400',
    },
    {
      label: t('reBarFranchise'),
      val: result.franchiseFeeAmount,
      barClass: 'fill-amber-500 dark:fill-amber-400',
    },
    {
      label: t('reBarBrokerage'),
      val: result.brokerageCutAmount,
      barClass: 'fill-orange-500 dark:fill-orange-400',
    },
    {
      label: t('reBarAgentPreTax'),
      val: result.agentPreTaxNet,
      barClass: 'fill-emerald-600 dark:fill-emerald-400',
    },
    {
      label: t('reBarAgentNet'),
      val: result.agentAfterTaxNet,
      barClass: 'fill-teal-600 dark:fill-teal-400',
    },
  ];
  const reMax = Math.max(1, ...reBars.map((b) => b.val));

  return (
    <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-lg overflow-hidden">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-indigo-100 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            {t('engineBadge')}
          </span>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-0.5">
            {(Object.keys(COMM_CURRENCIES) as CommCurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => updateField('currency', code)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  input.currency === code
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {copied ? t('copiedLabel') : t('shareBtn')}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {t('exportCsvBtn')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {t('resetBtn')}
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
          {t('presetsLabel')}
        </span>
        {(
          [
            ['saas_ote', t('presetSaasOte')],
            ['us_realestate', t('presetRealEstate')],
            ['eu_b2b', t('presetEuB2b')],
            ['draw_audit', t('presetDrawAudit')],
          ] as [CommPresetId, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => applyPreset(id)}
            className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
              presetId === id
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5">
        {/* Left Controls */}
        <div className="lg:col-span-4 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {t('inputsHeading')}
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelBaseSalary')}
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                value={input.baseSalary}
                onChange={(e) => updateField('baseSalary', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelAnnualQuota')}
              </label>
              <input
                type="number"
                min={1000}
                step={25000}
                value={input.annualQuota}
                onChange={(e) => updateField('annualQuota', Number(e.target.value) || 1000)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('labelClosedRevenue')}
            </label>
            <input
              type="number"
              min={0}
              step={10000}
              value={input.closedRevenue}
              onChange={(e) => updateField('closedRevenue', Number(e.target.value) || 0)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('labelTierModel')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['progressive', 'cliff'] as TierModel[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateField('tierModel', m)}
                  className={`rounded-lg py-1.5 text-xs font-semibold border transition-colors ${
                    input.tierModel === m
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {m === 'progressive' ? t('modelProgressive') : t('modelCliff')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('labelTier1')}
              </label>
              <input
                type="number"
                min={0}
                max={50}
                step={0.5}
                value={input.tier1RatePct}
                onChange={(e) => updateField('tier1RatePct', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('labelTier2')}
              </label>
              <input
                type="number"
                min={0}
                max={60}
                step={0.5}
                value={input.tier2RatePct}
                onChange={(e) => updateField('tier2RatePct', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('labelTier3')}
              </label>
              <input
                type="number"
                min={0}
                max={75}
                step={0.5}
                value={input.tier3RatePct}
                onChange={(e) => updateField('tier3RatePct', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {t('labelTier4')}
              </label>
              <input
                type="number"
                min={0}
                max={90}
                step={0.5}
                value={input.tier4RatePct}
                onChange={(e) => updateField('tier4RatePct', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelDrawAmount')}
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={input.drawAmount}
                onChange={(e) => updateField('drawAmount', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('labelDrawType')}
              </label>
              <select
                value={input.drawType}
                onChange={(e) => updateField('drawType', e.target.value as DrawType)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs font-semibold text-slate-900 dark:text-white"
              >
                <option value="recoverable">{t('drawRecoverable')}</option>
                <option value="non_recoverable">{t('drawNonRecoverable')}</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={input.useIrsSupplemental}
                onChange={(e) => updateField('useIrsSupplemental', e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              {t('labelIrsSupplemental')}
            </label>
            {!input.useIrsSupplemental && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t('labelCustomTax')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={65}
                  step={1}
                  value={input.customTaxRatePct}
                  onChange={(e) => updateField('customTaxRatePct', Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right KPIs & Tabs */}
        <div className="lg:col-span-8 space-y-5">
          {/* 4 Hero KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                {t('kpiGrossComm')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-indigo-900 dark:text-indigo-100">
                {fmtMoney(result.grossCommission, sym)}
              </div>
              <div className="mt-1 text-[11px] text-indigo-700/80 dark:text-indigo-300/80">
                {result.effectiveCommRatePct.toFixed(2)}% {t('effRateSuffix')}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {t('kpiNetComm')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-100">
                {fmtMoney(result.netCommissionTakeHome, sym)}
              </div>
              <div className="mt-1 text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                -{fmtMoney(result.taxWithheld, sym)} ({result.effectiveTaxRatePct.toFixed(0)}%)
              </div>
            </div>

            <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                {t('kpiTotalComp')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-sky-900 dark:text-sky-100">
                {fmtMoney(result.actualTotalComp, sym)}
              </div>
              <div className="mt-1 text-[11px] text-sky-700/80 dark:text-sky-300/80">
                {t('targetOtePrefix')} {fmtMoney(result.targetOte, sym)}
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/50 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                {t('kpiAttainment')}
              </div>
              <div className="mt-1 text-xl font-extrabold text-amber-950 dark:text-amber-100">
                {result.quotaAttainmentPct.toFixed(1)}%
              </div>
              <div className="mt-1 text-[11px] text-amber-800/80 dark:text-amber-300/80">
                {result.drawDeficitCarryForward > 0
                  ? `${t('drawDeficitShort')} ${fmtMoney(result.drawDeficitCarryForward, sym)}`
                  : `${t('checkAfterDrawShort')} ${fmtMoney(result.additionalCheckAfterDraw, sym)}`}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
            {(
              [
                ['tiered', t('tabTiered')],
                ['realestate', t('tabRealEstate')],
                ['margin', t('tabMargin')],
                ['table', t('tabTable')],
              ] as [CommissionTab, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setActiveTab(k)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeTab === k
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* TAB 1: Tiered Accelerators + SVG #1 + Reverse Target Solver */}
          {activeTab === 'tiered' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {t('chartCurveTitle')}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                      {t('legendProgressive')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-500" />
                      {t('legendLinear')}
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${cW} ${cH}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('chartCurveTitle')}
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const y = padT + plotH * (1 - frac);
                    return (
                      <g key={frac}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={cW - padR}
                          y2={y}
                          strokeWidth={1}
                          className="stroke-slate-200 dark:stroke-slate-800"
                        />
                        <text
                          x={padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                        >
                          {fmtMoney(maxY * frac, sym)}
                        </text>
                      </g>
                    );
                  })}
                  <polyline
                    fill="none"
                    strokeWidth={2}
                    strokeDasharray="5 3"
                    points={linLine}
                    className="stroke-slate-400 dark:stroke-slate-500"
                  />
                  <polyline
                    fill="none"
                    strokeWidth={2.5}
                    points={progLine}
                    className="stroke-indigo-600 dark:stroke-indigo-400"
                  />
                  <circle
                    cx={dotX}
                    cy={dotY}
                    r={5.5}
                    className="fill-emerald-600 dark:fill-emerald-400 stroke-white dark:stroke-slate-950"
                    strokeWidth={2}
                  />
                  {[25, 50, 75, 100, 125, 150, 175, 200].map((att) => (
                    <text
                      key={att}
                      x={cx(att)}
                      y={cH - 10}
                      textAnchor="middle"
                      className="fill-slate-600 dark:fill-slate-400 text-[10px] font-medium"
                    >
                      {att}%
                    </text>
                  ))}
                </svg>
              </div>

              {/* Reverse Target Earnings Solver */}
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/60 dark:bg-indigo-950/30 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                    {t('reverseSolverTitle')}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {t('targetCommLabel')}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={input.targetCommissionGoal}
                      onChange={(e) =>
                        updateField('targetCommissionGoal', Number(e.target.value) || 0)
                      }
                      className="w-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400">
                    {t('requiredRevLabel')}
                  </div>
                  <div className="text-xl font-extrabold text-indigo-700 dark:text-indigo-300">
                    {fmtMoney(result.requiredRevenueForTarget, sym)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Post-NAR 2026 Real Estate Splits + SVG #2 */}
          {activeTab === 'realestate' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('rePriceLabel')}
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={10000}
                    value={input.propertyPrice}
                    onChange={(e) => updateField('propertyPrice', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('reListingPctLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    step={0.25}
                    value={input.listingSidePct}
                    onChange={(e) => updateField('listingSidePct', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('reBuyerPctLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    step={0.25}
                    value={input.buyerSidePct}
                    onChange={(e) => updateField('buyerSidePct', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('reSideSelectLabel')}
                  </label>
                  <select
                    value={input.representingSide}
                    onChange={(e) =>
                      updateField('representingSide', e.target.value as RealEstateSide)
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="listing">{t('reSideListing')}</option>
                    <option value="buyer">{t('reSideBuyer')}</option>
                    <option value="dual">{t('reSideDual')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('reAgentSplitLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    value={input.agentSplitPct}
                    onChange={(e) => updateField('agentSplitPct', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('reFranchiseFeeLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    step={0.5}
                    value={input.franchiseFeePct}
                    onChange={(e) => updateField('franchiseFeePct', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* SVG #2: Real Estate Commission Split Waterfall */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {t('reChartTitle')}
                  </h3>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t('reSellerTotalPrefix')} {fmtMoney(result.sellerTotalCommissionPaid, sym)} (
                    {result.totalPropertyCommissionPct.toFixed(2)}%)
                  </span>
                </div>
                <svg
                  viewBox="0 0 620 180"
                  className="w-full h-auto"
                  role="img"
                  aria-label={t('reChartTitle')}
                >
                  {reBars.map((b, idx) => {
                    const y = 8 + idx * 33;
                    const maxW = 350;
                    const w = Math.max(4, (b.val / reMax) * maxW);
                    return (
                      <g key={b.label}>
                        <text
                          x={168}
                          y={y + 16}
                          textAnchor="end"
                          className="fill-slate-700 dark:fill-slate-300 text-[11px] font-medium"
                        >
                          {b.label}
                        </text>
                        <rect
                          x={178}
                          y={y + 4}
                          width={maxW}
                          height={18}
                          rx={5}
                          className="fill-slate-200 dark:fill-slate-800"
                        />
                        <rect
                          x={178}
                          y={y + 4}
                          width={w}
                          height={18}
                          rx={5}
                          className={b.barClass}
                        />
                        <text
                          x={178 + maxW + 10}
                          y={y + 17}
                          className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold"
                        >
                          {fmtMoney(b.val, sym, 2)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}

          {/* TAB 3: Gross-Margin vs Revenue Commission & Partner Split */}
          {activeTab === 'margin' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('marginListPriceLabel')}
                  </label>
                  <input
                    type="number"
                    min={100}
                    step={5000}
                    value={input.dealListPrice}
                    onChange={(e) => updateField('dealListPrice', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('marginDiscountLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    step={1}
                    value={input.dealDiscountPct}
                    onChange={(e) => updateField('dealDiscountPct', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('marginCogsLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={95}
                    step={1}
                    value={input.dealCogsPct}
                    onChange={(e) => updateField('dealCogsPct', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('marginRevRateLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    step={0.5}
                    value={input.revCommRatePct}
                    onChange={(e) => updateField('revCommRatePct', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('marginGpRateLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    step={1}
                    value={input.marginCommRatePct}
                    onChange={(e) =>
                      updateField('marginCommRatePct', Number(e.target.value) || 0)
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('marginPartnerSplitLabel')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    value={input.partnerSplitPct}
                    onChange={(e) => updateField('partnerSplitPct', Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                  <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t('cardGrossProfit')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                    {fmtMoney(result.grossProfitDollars, sym)}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    {result.grossMarginPct.toFixed(1)}% ({fmtMoney(result.discountedSalePrice, sym)})
                  </div>
                </div>
                <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-4">
                  <div className="text-[11px] font-bold uppercase text-amber-800 dark:text-amber-300">
                    {t('cardRevComm')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-amber-950 dark:text-amber-100">
                    {fmtMoney(result.revCommissionAmount, sym)}
                  </div>
                  <div className="text-amber-800/80 dark:text-amber-300/80">
                    {result.revCommShareOfProfitPct.toFixed(1)}% {t('ofGrossProfitSuffix')}
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-4">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                    {t('cardMarginComm')}
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-100">
                    {fmtMoney(result.marginCommissionAmount, sym)}
                  </div>
                  <div className="text-emerald-700/80 dark:text-emerald-300/80">
                    {t('partnerSplitSummary')}: {fmtMoney(result.leadRepPayout, sym)} /{' '}
                    {fmtMoney(result.partnerPayout, sym)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Quota Attainment Schedule */}
          {activeTab === 'table' && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 uppercase text-[11px]">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">{t('csvColAttainment')}</th>
                    <th className="px-3 py-2.5 font-semibold text-right">{t('csvColRevenue')}</th>
                    <th className="px-3 py-2.5 font-semibold text-right">
                      {t('csvColProgressive')}
                    </th>
                    <th className="px-3 py-2.5 font-semibold text-right">{t('csvColLinear')}</th>
                    <th className="px-3 py-2.5 font-semibold text-right">
                      {t('csvColTotalComp')}
                    </th>
                    <th className="px-3 py-2.5 font-semibold text-right">{t('csvColNetComm')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                  {result.attainmentCurve.map((pt) => (
                    <tr
                      key={pt.attainmentPct}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-900/60 ${
                        pt.attainmentPct === 100
                          ? 'bg-indigo-50/70 dark:bg-indigo-950/30 font-semibold'
                          : ''
                      }`}
                    >
                      <td className="px-3 py-2 font-semibold">{pt.attainmentPct}%</td>
                      <td className="px-3 py-2 text-right">{fmtMoney(pt.revenue, sym)}</td>
                      <td className="px-3 py-2 text-right font-semibold text-indigo-700 dark:text-indigo-300">
                        {fmtMoney(pt.progressiveCommission, sym)}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-600 dark:text-slate-400">
                        {fmtMoney(pt.linearCommission, sym)}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold">
                        {fmtMoney(pt.totalGrossComp, sym)}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                        {fmtMoney(pt.netCommission, sym)}
                      </td>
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
};
