'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { CalculatorDef } from '@/lib/types';
import { useLocale, useTranslations } from 'next-intl';
import {
  TrendingUp,
  Copy,
  Check,
  Share2,
  Download,
  Printer,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  Table2,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateDrip,
  buildDripCsv,
  DRIP_PRESETS,
  TAX_REGIME_PRESETS,
  DripInput,
  DripPresetConfig,
  PayoutFrequency,
  ContributionFrequency,
  DripStrategyComparisonRow,
} from '@/lib/utils/dripEngine';

interface DripCalculatorViewProps {
  calcDef?: CalculatorDef;
}

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'CHF', symbol: 'CHF' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'AUD', symbol: 'A$' },
] as const;

type CurrencyCode = (typeof CURRENCIES)[number]['code'];
type ChartMode = 'wealth' | 'income';
type BottomTab = 'schedule' | 'strategies' | 'taxAudit';

function parseNum(raw: string, allowNegative = false): number {
  if (!raw || !raw.trim()) return 0;
  const n = Number(raw.replace(/,/g, '.'));
  if (!Number.isFinite(n)) return 0;
  return allowNegative ? n : Math.max(0, n);
}

function getLocalePreset(locale: string): DripPresetConfig {
  if (locale === 'es') return DRIP_PRESETS.esDgi;
  if (locale === 'fr') return DRIP_PRESETS.frPea;
  if (locale === 'de') return DRIP_PRESETS.deDax;
  return DRIP_PRESETS.usSchd;
}

export function DripCalculatorView({ calcDef: _calcDef }: DripCalculatorViewProps) {
  const locale = useLocale();
  const t = useTranslations('DripCalculator');

  const initialPreset = getLocalePreset(locale);

  const [currency, setCurrency] = useState<CurrencyCode>(initialPreset.currency);
  const [startInvStr, setStartInvStr] = useState<string>(String(initialPreset.input.startingInvestment));
  const [sharePriceStr, setSharePriceStr] = useState<string>(String(initialPreset.input.sharePrice));
  const [yieldStr, setYieldStr] = useState<string>(String(initialPreset.input.dividendYieldPct));
  const [dgrStr, setDgrStr] = useState<string>(String(initialPreset.input.dividendGrowthPct));
  const [priceGrowthStr, setPriceGrowthStr] = useState<string>(
    String(initialPreset.input.priceAppreciationPct)
  );
  const [yearsStr, setYearsStr] = useState<string>(String(initialPreset.input.years));
  const [payoutFreq, setPayoutFreq] = useState<PayoutFrequency>(initialPreset.input.payoutFrequency);
  const [contribStr, setContribStr] = useState<string>(String(initialPreset.input.periodicContribution));
  const [contribFreq, setContribFreq] = useState<ContributionFrequency>(
    initialPreset.input.contributionFrequency
  );
  const [taxStr, setTaxStr] = useState<string>(String(initialPreset.input.dividendTaxRatePct));

  const [chartMode, setChartMode] = useState<ChartMode>('wealth');
  const [activeTab, setActiveTab] = useState<BottomTab>('schedule');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  // Hydrate URL query parameters on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;

    const cur = params.get('cur')?.toUpperCase();
    if (cur && CURRENCIES.some((c) => c.code === cur)) setCurrency(cur as CurrencyCode);
    const inv = params.get('inv');
    if (inv !== null && Number.isFinite(Number(inv))) setStartInvStr(inv);
    const px = params.get('px');
    if (px !== null && Number.isFinite(Number(px))) setSharePriceStr(px);
    const yld = params.get('yld');
    if (yld !== null && Number.isFinite(Number(yld))) setYieldStr(yld);
    const dgr = params.get('dgr');
    if (dgr !== null && Number.isFinite(Number(dgr))) setDgrStr(dgr);
    const pg = params.get('pg');
    if (pg !== null && Number.isFinite(Number(pg))) setPriceGrowthStr(pg);
    const yr = params.get('yr');
    if (yr !== null && Number.isFinite(Number(yr))) setYearsStr(yr);
    const pf = params.get('pf');
    if (pf === 'monthly' || pf === 'quarterly' || pf === 'semiannually' || pf === 'annually') {
      setPayoutFreq(pf);
    }
    const ct = params.get('ct');
    if (ct !== null && Number.isFinite(Number(ct))) setContribStr(ct);
    const cf = params.get('cf');
    if (cf === 'monthly' || cf === 'quarterly' || cf === 'annually') setContribFreq(cf);
    const tx = params.get('tx');
    if (tx !== null && Number.isFinite(Number(tx))) setTaxStr(tx);
  }, []);

  const currSym = useMemo(
    () => CURRENCIES.find((c) => c.code === currency)?.symbol ?? '$',
    [currency]
  );

  const fmtMoney = useCallback(
    (amount: number, decimals = 2) => {
      const safe = Number.isFinite(amount) ? amount : 0;
      const formatted = new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(safe);
      if (currency === 'CHF') return `${formatted} CHF`;
      if (currency === 'EUR' && locale !== 'en') return `${formatted} €`;
      return `${currSym}${formatted}`;
    },
    [currency, currSym, locale]
  );

  const fmtCompact = useCallback(
    (val: number) => {
      const abs = Math.abs(val);
      if (abs >= 1_000_000) return `${currSym}${(val / 1_000_000).toFixed(1)}M`;
      if (abs >= 1_000) return `${currSym}${(val / 1_000).toFixed(0)}k`;
      return `${currSym}${Math.round(val)}`;
    },
    [currSym]
  );

  const dripInput: DripInput = useMemo(
    () => ({
      startingInvestment: parseNum(startInvStr),
      sharePrice: Math.max(0.01, parseNum(sharePriceStr) || 50),
      dividendYieldPct: parseNum(yieldStr),
      dividendGrowthPct: parseNum(dgrStr, true),
      priceAppreciationPct: parseNum(priceGrowthStr, true),
      payoutFrequency: payoutFreq,
      periodicContribution: parseNum(contribStr),
      contributionFrequency: contribFreq,
      years: Math.max(1, Math.round(parseNum(yearsStr) || 1)),
      dividendTaxRatePct: parseNum(taxStr),
    }),
    [
      startInvStr,
      sharePriceStr,
      yieldStr,
      dgrStr,
      priceGrowthStr,
      payoutFreq,
      contribStr,
      contribFreq,
      yearsStr,
      taxStr,
    ]
  );

  const result = useMemo(() => calculateDrip(dripInput), [dripInput]);

  const applyPreset = (p: DripPresetConfig, keepCurrency = false) => {
    if (!keepCurrency) setCurrency(p.currency);
    setStartInvStr(String(p.input.startingInvestment));
    setSharePriceStr(String(p.input.sharePrice));
    setYieldStr(String(p.input.dividendYieldPct));
    setDgrStr(String(p.input.dividendGrowthPct));
    setPriceGrowthStr(String(p.input.priceAppreciationPct));
    setPayoutFreq(p.input.payoutFrequency);
    setContribStr(String(p.input.periodicContribution));
    setContribFreq(p.input.contributionFrequency);
    setYearsStr(String(p.input.years));
    setTaxStr(String(p.input.dividendTaxRatePct));
  };

  const applyStrategyRow = (row: DripStrategyComparisonRow) => {
    setYieldStr(String(row.yieldPct));
    setDgrStr(String(row.dgrPct));
    setPriceGrowthStr(String(row.priceGrowthPct));
  };

  const handleReset = () => applyPreset(getLocalePreset(locale), false);

  const handleCopy = async () => {
    const text = t('copyTemplate', {
      yrs: String(dripInput.years),
      yld: dripInput.dividendYieldPct.toFixed(1),
      dgr: dripInput.dividendGrowthPct.toFixed(1),
      val: fmtMoney(result.endingPortfolioDrip, 2),
      shares: result.endingSharesDrip.toFixed(2),
      inc: fmtMoney(result.endingAnnualIncomeDripGross, 2),
      yoc: result.endingYieldOnCostGrossPct.toFixed(2),
      bonus: fmtMoney(result.dripWealthAdvantage, 2),
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('cur', currency);
    url.searchParams.set('inv', String(dripInput.startingInvestment));
    url.searchParams.set('px', String(dripInput.sharePrice));
    url.searchParams.set('yld', String(dripInput.dividendYieldPct));
    url.searchParams.set('dgr', String(dripInput.dividendGrowthPct));
    url.searchParams.set('pg', String(dripInput.priceAppreciationPct));
    url.searchParams.set('yr', String(dripInput.years));
    url.searchParams.set('pf', payoutFreq);
    url.searchParams.set('ct', String(dripInput.periodicContribution));
    url.searchParams.set('cf', contribFreq);
    url.searchParams.set('tx', String(dripInput.dividendTaxRatePct));
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Ignore
    }
  };

  const handleExportCsv = () => {
    const csv = buildDripCsv(dripInput, result, currency);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `drip-snowball-${dripInput.years}yr-report.csv`;
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  const taxPresetLabelMap: Record<string, string> = useMemo(
    () => ({
      taxFree: t('taxTaxFree'),
      usQualified: t('taxUsQualified'),
      esIrpf: t('taxEsIrpf'),
      deAbgeltung: t('taxDeAbgeltung'),
      frPfu: t('taxFrPfu'),
    }),
    [t]
  );

  const strategyLabelMap: Record<DripStrategyComparisonRow['id'], string> = useMemo(
    () => ({
      growthCore: t('stratGrowthCore'),
      dividendAristocrats: t('stratDividendAristocrats'),
      highYieldIncome: t('stratHighYieldIncome'),
    }),
    [t]
  );

  // Native SVG Dual Snowball Chart Geometry
  const chartPoints = useMemo(() => {
    const startDiv = dripInput.startingInvestment * (dripInput.dividendYieldPct / 100);
    return [
      {
        year: 0,
        dripVal: dripInput.startingInvestment,
        noDripVal: dripInput.startingInvestment,
        contrib: dripInput.startingInvestment,
        incGross: startDiv,
        incNet: startDiv * (1 - dripInput.dividendTaxRatePct / 100),
      },
      ...result.schedule.map((r) => ({
        year: r.year,
        dripVal: r.dripPortfolioValue,
        noDripVal: r.noDripTotalWealth,
        contrib: r.totalContributed,
        incGross: r.annualDividendDripGross,
        incNet: r.annualDividendDripNet,
      })),
    ];
  }, [result.schedule, dripInput]);

  const chartW = 680;
  const chartH = 225;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const maxY = useMemo(() => {
    let m = 100;
    for (const pt of chartPoints) {
      if (chartMode === 'wealth') {
        m = Math.max(m, pt.dripVal, pt.noDripVal, pt.contrib);
      } else {
        m = Math.max(m, pt.incGross, pt.incNet);
      }
    }
    return m * 1.1;
  }, [chartPoints, chartMode]);

  const maxYr = Math.max(1, chartPoints[chartPoints.length - 1]?.year ?? 1);
  const xPos = (yr: number) => padL + (yr / maxYr) * plotW;
  const yPos = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

  const primaryPath = useMemo(
    () =>
      chartPoints
        .map(
          (pt, i) =>
            `${i === 0 ? 'M' : 'L'} ${xPos(pt.year).toFixed(1)} ${yPos(
              chartMode === 'wealth' ? pt.dripVal : pt.incGross
            ).toFixed(1)}`
        )
        .join(' '),
    [chartPoints, chartMode, maxY, maxYr]
  );

  const primaryArea = useMemo(() => {
    if (chartPoints.length < 2) return '';
    const last = chartPoints[chartPoints.length - 1];
    return `${primaryPath} L ${xPos(last.year).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${padL} ${(padT + plotH).toFixed(1)} Z`;
  }, [primaryPath, chartPoints, maxYr]);

  const secondaryPath = useMemo(
    () =>
      chartPoints
        .map(
          (pt, i) =>
            `${i === 0 ? 'M' : 'L'} ${xPos(pt.year).toFixed(1)} ${yPos(
              chartMode === 'wealth' ? pt.noDripVal : pt.incNet
            ).toFixed(1)}`
        )
        .join(' '),
    [chartPoints, chartMode, maxY, maxYr]
  );

  const contribPath = useMemo(
    () =>
      chartMode === 'wealth'
        ? chartPoints
            .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xPos(pt.year).toFixed(1)} ${yPos(pt.contrib).toFixed(1)}`)
            .join(' ')
        : '',
    [chartPoints, chartMode, maxY, maxYr]
  );

  const hoveredPt = hoveredIdx !== null && chartPoints[hoveredIdx] ? chartPoints[hoveredIdx] : null;
  const year1Div = dripInput.startingInvestment * (dripInput.dividendYieldPct / 100);

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* Top Scenario & Action Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 print:hidden">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1">
            {t('presetLabel')}:
          </span>
          <button
            type="button"
            onClick={() => applyPreset(DRIP_PRESETS.usSchd, locale !== 'en')}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white transition-colors"
          >
            {t('presetSchd')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(DRIP_PRESETS.usVoo, locale !== 'en')}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white transition-colors"
          >
            {t('presetVoo')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(DRIP_PRESETS.highYieldReit, locale !== 'en')}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white transition-colors"
          >
            {t('presetReit')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(getLocalePreset(locale), false)}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white transition-colors"
          >
            {t('presetPea')}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 print:hidden">
          <select
            aria-label={t('currencyLabel')}
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            {copiedSummary ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
            {copiedSummary ? t('copiedResult') : t('copyResult')}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            {copiedShare ? <Check size={13} className="text-emerald-500" /> : <Share2 size={13} />}
            {copiedShare ? t('linkCopied') : t('shareLink')}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <Download size={13} />
            {t('exportCsv')}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <Printer size={13} />
            {t('printPdf')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            title={t('resetBtn')}
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Main Sidebar-Safe 12-Col Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
        {/* LEFT PANE: DRIP Inputs */}
        <div className="xl:col-span-5 min-w-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 shadow-sm">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            {t('inputsTitle')}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3">
            {/* Starting Investment */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="drip-inv" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('startInvLabel')}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold text-slate-400">{currSym}</span>
                <input
                  id="drip-inv"
                  type="number"
                  min="0"
                  step="1000"
                  value={startInvStr}
                  onChange={(e) => setStartInvStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Share Price */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="drip-px" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('sharePriceLabel')}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold text-slate-400">{currSym}</span>
                <input
                  id="drip-px"
                  type="number"
                  min="0.01"
                  step="5"
                  value={sharePriceStr}
                  onChange={(e) => setSharePriceStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Starting Dividend Yield % */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="drip-yld" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('yieldLabel')}
              </label>
              <div className="relative flex items-center">
                <input
                  id="drip-yld"
                  type="number"
                  min="0"
                  max="40"
                  step="0.1"
                  value={yieldStr}
                  onChange={(e) => setYieldStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 pr-8 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
                <span className="absolute right-3 text-xs font-bold text-slate-400">%</span>
              </div>
            </div>

            {/* Annual Dividend Growth Rate (DGR %) */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="drip-dgr" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('dgrLabel')}
              </label>
              <div className="relative flex items-center">
                <input
                  id="drip-dgr"
                  type="number"
                  min="-20"
                  max="40"
                  step="0.5"
                  value={dgrStr}
                  onChange={(e) => setDgrStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 pr-8 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
                <span className="absolute right-3 text-xs font-bold text-slate-400">%</span>
              </div>
            </div>

            {/* Annual Share Price Appreciation % */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="drip-pg" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('priceGrowthLabel')}
              </label>
              <div className="relative flex items-center">
                <input
                  id="drip-pg"
                  type="number"
                  min="-20"
                  max="40"
                  step="0.5"
                  value={priceGrowthStr}
                  onChange={(e) => setPriceGrowthStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 pr-8 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
                <span className="absolute right-3 text-xs font-bold text-slate-400">%</span>
              </div>
            </div>

            {/* Holding Period (Years) */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="drip-yrs" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('yearsLabel')}
              </label>
              <input
                id="drip-yrs"
                type="number"
                min="1"
                max="50"
                step="1"
                value={yearsStr}
                onChange={(e) => setYearsStr(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
              />
            </div>

            {/* Payout Frequency */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="drip-pf" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('payoutFreqLabel')}
              </label>
              <select
                id="drip-pf"
                value={payoutFreq}
                onChange={(e) => setPayoutFreq(e.target.value as PayoutFrequency)}
                className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="quarterly">{t('freqQuarterly')}</option>
                <option value="monthly">{t('freqMonthly')}</option>
                <option value="semiannually">{t('freqSemiannually')}</option>
                <option value="annually">{t('freqAnnually')}</option>
              </select>
            </div>

            {/* Periodic Cash Contribution */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="drip-ct" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('contribLabel')}
              </label>
              <div className="flex gap-1.5">
                <div className="relative flex items-center flex-1 min-w-0">
                  <span className="absolute left-2.5 text-xs font-bold text-slate-400">{currSym}</span>
                  <input
                    id="drip-ct"
                    type="number"
                    min="0"
                    step="50"
                    value={contribStr}
                    onChange={(e) => setContribStr(e.target.value)}
                    className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-7 pr-2 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                  />
                </div>
                <select
                  aria-label={t('contribFreqLabel')}
                  value={contribFreq}
                  onChange={(e) => setContribFreq(e.target.value as ContributionFrequency)}
                  className="w-24 shrink-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="monthly">{t('freqMonthly')}</option>
                  <option value="quarterly">{t('freqQuarterly')}</option>
                  <option value="annually">{t('freqAnnually')}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Dividend Tax & Quick Regime Pills */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="drip-tax" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('taxRateLabel')}
              </label>
              <div className="relative flex items-center w-24">
                <input
                  id="drip-tax"
                  type="number"
                  min="0"
                  max="60"
                  step="0.5"
                  value={taxStr}
                  onChange={(e) => setTaxStr(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 pr-6 text-xs font-bold text-slate-900 dark:text-white tabular-nums"
                />
                <span className="absolute right-2 text-[11px] text-slate-400">%</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 print:hidden">
              {TAX_REGIME_PRESETS.map((tp) => {
                const isActive = Math.abs(dripInput.dividendTaxRatePct - tp.ratePct) < 0.01;
                return (
                  <button
                    key={tp.id}
                    type="button"
                    onClick={() => setTaxStr(String(tp.ratePct))}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold border transition-colors ${
                      isActive
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {taxPresetLabelMap[tp.id]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Starting Shares & Year-1 Dividend Badge */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
            {t('startSharesBadge', {
              shares: result.startingShares.toFixed(2),
              div: fmtMoney(year1Div, 0),
            })}
          </div>
        </div>

        {/* RIGHT PANE: 2x2 KPI Cards + DRIP Snowball & Tax-Drag Banners + Native SVG Chart */}
        <div className="xl:col-span-7 min-w-0 flex flex-col gap-4">
          {/* 2x2 Sidebar-Safe KPI Cards */}
          <div className="grid grid-cols-2 gap-3">
            {/* KPI 1: Ending Value (With DRIP) */}
            <div className="min-w-0 rounded-2xl p-4 bg-emerald-600 text-white shadow-sm">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-100 truncate">
                {t('kpiDripValue')}
              </div>
              <div className="text-xl sm:text-2xl font-black mt-1 tabular-nums truncate">
                {fmtMoney(result.endingPortfolioDrip, 2)}
              </div>
              <div className="text-[11px] text-emerald-100/90 mt-1 tabular-nums truncate">
                {t('kpiDripSub', {
                  mult: result.totalReturnMultiple.toFixed(2),
                  inv: fmtMoney(result.totalContributed, 0),
                })}
              </div>
            </div>

            {/* KPI 2: Ending Annual Passive Dividend Income */}
            <div className="min-w-0 rounded-2xl p-4 bg-blue-50/80 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800/60">
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 truncate">
                {t('kpiAnnualIncome')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-blue-900 dark:text-blue-200 mt-1 tabular-nums truncate">
                {fmtMoney(result.endingAnnualIncomeDripGross, 2)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 tabular-nums truncate">
                {t('kpiIncomeSub', {
                  monthly: fmtMoney(result.endingMonthlyIncomeDripNet, 0),
                  boost: result.dripIncomeBoostPct.toFixed(1),
                })}
              </div>
            </div>

            {/* KPI 3: Yield on Cost (YoC) */}
            <div className="min-w-0 rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                {t('kpiYieldOnCost')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-indigo-700 dark:text-indigo-400 mt-1 tabular-nums truncate">
                {result.endingYieldOnCostGrossPct.toFixed(2)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums truncate">
                {t('kpiYocSub', {
                  netYoc: result.endingYieldOnCostNetPct.toFixed(2),
                  mkt: result.currentMarketYieldEndPct.toFixed(2),
                })}
              </div>
            </div>

            {/* KPI 4: Ending Shares Accumulated */}
            <div className="min-w-0 rounded-2xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                {t('kpiSharesOwned')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums truncate">
                {result.endingSharesDrip.toFixed(2)}
              </div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-1 tabular-nums truncate">
                {t('kpiSharesSub', {
                  free: result.freeSharesFromDrip.toFixed(2),
                  pct: result.shareCountGrowthPct.toFixed(1),
                })}
              </div>
            </div>
          </div>

          {/* DRIP Snowball Advantage Banner */}
          {result.dripWealthAdvantage > 0 && (
            <div className="rounded-xl p-3.5 bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-100 text-xs flex items-start gap-2.5">
              <Sparkles size={16} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <div className="space-y-0.5 min-w-0">
                <div className="font-extrabold">
                  {t('dripBonusBannerTitle', { bonus: fmtMoney(result.dripWealthAdvantage, 2) })}
                </div>
                <p className="opacity-90 leading-relaxed">
                  {t('dripBonusBannerBody', {
                    noDrip: fmtMoney(result.endingTotalWealthNoDrip, 0),
                    bonus: fmtMoney(result.dripWealthAdvantage, 0),
                    boost: result.dripIncomeBoostPct.toFixed(1),
                  })}
                </p>
              </div>
            </div>
          )}

          {/* Tax-Drag Alert Banner */}
          {result.taxFreeAudit.wealthLostToTaxDrag > 10 && (
            <div className="rounded-xl p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/70 text-amber-900 dark:text-amber-100 text-xs flex items-start gap-2.5">
              <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="space-y-0.5 min-w-0">
                <div className="font-extrabold">
                  {t('taxDragBannerTitle', { lost: fmtMoney(result.taxFreeAudit.wealthLostToTaxDrag, 0) })}
                </div>
                <p className="opacity-90 leading-relaxed">
                  {t('taxDragBannerBody', {
                    taxFreeVal: fmtMoney(result.taxFreeAudit.taxFreeEndingValue, 0),
                    lostInc: fmtMoney(result.taxFreeAudit.annualIncomeLostToTaxDrag, 0),
                  })}
                </p>
              </div>
            </div>
          )}

          {/* Full-Width Native SVG Chart (Wealth vs. Annual Dividend Income Toggle) */}
          <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                {t('chartTitle')}
              </h4>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 print:hidden">
                <button
                  type="button"
                  onClick={() => setChartMode('wealth')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                    chartMode === 'wealth'
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {t('chartModeWealth')}
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('income')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                    chartMode === 'income'
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {t('chartModeIncome')}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <div className="flex flex-wrap items-center gap-3">
                {chartMode === 'wealth' ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                      {t('chartLegendDrip')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-0.5 bg-blue-500 border-t border-dashed border-blue-500" />
                      {t('chartLegendNoDrip')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-slate-400" />
                      {t('chartLegendContrib')}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
                      {t('chartLegendIncomeGross')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-0.5 bg-emerald-500 border-t border-dashed border-emerald-500" />
                      {t('chartLegendIncomeNet')}
                    </span>
                  </>
                )}
              </div>
              {hoveredPt && (
                <div className="tabular-nums text-emerald-700 dark:text-emerald-400 font-bold">
                  {t('yearLabel', { yr: hoveredPt.year })}:{' '}
                  {chartMode === 'wealth'
                    ? `${fmtMoney(hoveredPt.dripVal, 0)} vs ${fmtMoney(hoveredPt.noDripVal, 0)}`
                    : `${fmtMoney(hoveredPt.incGross, 0)} (${fmtMoney(hoveredPt.incNet, 0)} net)`}
                </div>
              )}
            </div>

            <div className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-52 select-none"
                role="img"
                aria-label={t('chartTitle')}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <defs>
                  <linearGradient id="dripMainGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={chartMode === 'wealth' ? '#10b981' : '#2563eb'}
                      stopOpacity="0.4"
                    />
                    <stop
                      offset="100%"
                      stopColor={chartMode === 'wealth' ? '#10b981' : '#2563eb'}
                      stopOpacity="0.03"
                    />
                  </linearGradient>
                </defs>

                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const yVal = maxY * frac;
                  const y = yPos(yVal);
                  return (
                    <g key={frac}>
                      <line
                        x1={padL}
                        x2={chartW - padR}
                        y1={y}
                        y2={y}
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeDasharray={frac === 0 ? undefined : '3 3'}
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 text-[10px] font-semibold"
                      >
                        {fmtCompact(yVal)}
                      </text>
                    </g>
                  );
                })}

                {primaryArea && <path d={primaryArea} fill="url(#dripMainGrad)" />}
                {contribPath && (
                  <path d={contribPath} fill="none" stroke="#94a3b8" strokeWidth="1.8" />
                )}
                {secondaryPath && (
                  <path
                    d={secondaryPath}
                    fill="none"
                    stroke={chartMode === 'wealth' ? '#3b82f6' : '#10b981'}
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />
                )}
                {primaryPath && (
                  <path
                    d={primaryPath}
                    fill="none"
                    stroke={chartMode === 'wealth' ? '#10b981' : '#2563eb'}
                    strokeWidth="2.6"
                  />
                )}

                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const yr = Math.round(maxYr * frac);
                  return (
                    <text
                      key={frac}
                      x={xPos(yr)}
                      y={chartH - 8}
                      textAnchor="middle"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-semibold"
                    >
                      {yr}y
                    </text>
                  );
                })}

                {hoveredPt && (
                  <g>
                    <line
                      x1={xPos(hoveredPt.year)}
                      x2={xPos(hoveredPt.year)}
                      y1={padT}
                      y2={padT + plotH}
                      className="stroke-emerald-400/70"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={xPos(hoveredPt.year)}
                      cy={yPos(chartMode === 'wealth' ? hoveredPt.dripVal : hoveredPt.incGross)}
                      r="4.5"
                      className={
                        chartMode === 'wealth'
                          ? 'fill-emerald-600 stroke-white dark:stroke-slate-900'
                          : 'fill-blue-600 stroke-white dark:stroke-slate-900'
                      }
                      strokeWidth="2"
                    />
                  </g>
                )}

                {chartPoints.map((pt, idx) => {
                  const stripW = plotW / Math.max(1, chartPoints.length);
                  const cx = xPos(pt.year);
                  return (
                    <rect
                      key={`hit-${pt.year}`}
                      x={Math.max(padL, cx - stripW / 2)}
                      y={padT}
                      width={Math.max(8, stripW)}
                      height={plotH}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 px-3 pt-2.5 gap-1.5 print:hidden">
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'schedule'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Table2 size={15} />
            {t('tabSchedule')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('strategies')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'strategies'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Layers size={15} />
            {t('tabStrategies')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('taxAudit')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'taxAudit'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ShieldCheck size={15} />
            {t('tabTaxAudit')}
          </button>
        </div>

        <div className="p-4 sm:p-5">
          {/* TAB 1: Year-by-Year DRIP Schedule */}
          {activeTab === 'schedule' && (
            <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="sticky top-0 bg-white dark:bg-slate-900 z-10">
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-2 font-bold">{t('colYear')}</th>
                    <th className="py-2.5 px-2 font-bold text-right">{t('colPrice')}</th>
                    <th className="py-2.5 px-2 font-bold text-right">{t('colShares')}</th>
                    <th className="py-2.5 px-2 font-bold text-right">{t('colExtraShares')}</th>
                    <th className="py-2.5 px-2 font-bold text-right">{t('colAnnDiv')}</th>
                    <th className="py-2.5 px-2 font-bold text-right">{t('colYoc')}</th>
                    <th className="py-2.5 px-2 font-bold text-right">{t('colDripVal')}</th>
                    <th className="py-2.5 pl-2 font-bold text-right">{t('colNoDripVal')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {result.schedule.map((row) => (
                    <tr key={`yr-${row.year}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2 pr-2 font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                        {row.year}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {fmtMoney(row.sharePrice, 2)}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {row.sharesDrip.toFixed(2)}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold whitespace-nowrap">
                        +{row.extraSharesFromDrip.toFixed(2)}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                        {fmtMoney(row.annualDividendDripGross, 2)}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums font-bold text-indigo-700 dark:text-indigo-400">
                        {row.yieldOnCostGrossPct.toFixed(2)}%
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {fmtMoney(row.dripPortfolioValue, 0)}
                      </td>
                      <td className="py-2 pl-2 text-right tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {fmtMoney(row.noDripTotalWealth, 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 2: 3-Strategy Archetype Comparison */}
          {activeTab === 'strategies' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-bold">{t('stratColName')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('stratColYield')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('stratColDgr')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('stratColPrice')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('stratColVal')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('stratColInc')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('stratColYoc')}</th>
                    <th className="py-2.5 pl-2.5 font-bold text-right print:hidden">{t('stratColAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {result.strategyMatrix.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {strategyLabelMap[row.id]}
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        {row.yieldPct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        +{row.dgrPct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        +{row.priceGrowthPct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {fmtMoney(row.endingValue, 0)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                        {fmtMoney(row.endingAnnualIncomeGross, 0)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                        {row.yieldOnCostPct.toFixed(2)}%
                      </td>
                      <td className="py-2.5 pl-2.5 text-right print:hidden">
                        <button
                          type="button"
                          onClick={() => applyStrategyRow(row)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white transition-colors"
                        >
                          {t('applyBtn')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: Taxable vs. Tax-Free Account Audit */}
          {activeTab === 'taxAudit' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('taxAuditTitle')}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {t('taxAuditCardTaxable', { pct: result.taxFreeAudit.taxRatePct.toFixed(2) })}
                  </div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                    {fmtMoney(result.endingPortfolioDrip, 2)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    {t('taxAuditIncomeLine', { inc: fmtMoney(result.endingAnnualIncomeDripGross, 0) })}
                  </div>
                </div>
                <div className="rounded-xl p-4 bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800">
                  <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    {t('taxAuditCardTaxFree')}
                  </div>
                  <div className="text-lg font-extrabold text-emerald-900 dark:text-emerald-200 mt-1 tabular-nums">
                    {fmtMoney(result.taxFreeAudit.taxFreeEndingValue, 2)}
                  </div>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                    {t('taxAuditIncomeLine', { inc: fmtMoney(result.taxFreeAudit.taxFreeAnnualIncome, 0) })}
                  </div>
                </div>
                <div className="rounded-xl p-4 bg-rose-50/80 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800">
                  <div className="text-[11px] font-bold text-rose-700 dark:text-rose-400">
                    {t('taxAuditCardDrag')}
                  </div>
                  <div className="text-lg font-extrabold text-rose-800 dark:text-rose-200 mt-1 tabular-nums">
                    −{fmtMoney(result.taxFreeAudit.wealthLostToTaxDrag, 2)}
                  </div>
                  <div className="text-[11px] text-rose-700 dark:text-rose-300 mt-1 tabular-nums">
                    −{fmtMoney(result.taxFreeAudit.annualIncomeLostToTaxDrag, 0)}/yr
                  </div>
                </div>
                <div className="rounded-xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {t('taxAuditCardCumTax')}
                  </div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                    {fmtMoney(result.cumulativeTaxPaid, 2)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    {dripInput.years} yrs
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
