'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { CalculatorDef } from '@/lib/types';
import { useLocale, useTranslations } from 'next-intl';
import {
  Caravan,
  Copy,
  Check,
  Share2,
  Download,
  Printer,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  Zap,
  ShieldCheck,
  Layers,
  Scale,
  Table2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  calculateRvLoan,
  buildRvLoanCsv,
  RV_PRESETS,
  RV_TERM_OPTIONS,
  RvClassId,
  RvLoanInput,
  RvPresetConfig,
} from '@/lib/utils/rvLoanEngine';

interface RvLoanCalculatorViewProps {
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
type BottomTab = 'terms' | 'resale' | 'schedule';

function parsePos(raw: string): number {
  if (!raw || !raw.trim()) return 0;
  const n = Number(raw.replace(/,/g, '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function getLocalePreset(locale: string): RvPresetConfig {
  if (locale === 'es') return RV_PRESETS.esAutocaravana;
  if (locale === 'fr') return RV_PRESETS.frCampingCar;
  if (locale === 'de') return RV_PRESETS.deWohnmobil;
  return RV_PRESETS.usClassC;
}

export function RvLoanCalculatorView({ calcDef: _calcDef }: RvLoanCalculatorViewProps) {
  const locale = useLocale();
  const t = useTranslations('RvLoanCalculator');

  const initialPreset = getLocalePreset(locale);

  const [currency, setCurrency] = useState<CurrencyCode>(initialPreset.currency);
  const [rvClass, setRvClass] = useState<RvClassId>(initialPreset.input.rvClass ?? 'classC');
  const [rvPriceStr, setRvPriceStr] = useState<string>(String(initialPreset.input.rvPrice));
  const [downStr, setDownStr] = useState<string>(String(initialPreset.input.downPayment));
  const [aprStr, setAprStr] = useState<string>(String(initialPreset.input.aprPct));
  const [termStr, setTermStr] = useState<string>(String(initialPreset.input.termMonths));
  const [extraStr, setExtraStr] = useState<string>(String(initialPreset.input.extraMonthlyPayment ?? 0));

  const [salesTaxStr, setSalesTaxStr] = useState<string>(String(initialPreset.input.salesTaxPct ?? 0));
  const [feesStr, setFeesStr] = useState<string>(String(initialPreset.input.dealerFees ?? 0));
  const [tradeInStr, setTradeInStr] = useState<string>(String(initialPreset.input.tradeInValue ?? 0));
  const [tradePayoffStr, setTradePayoffStr] = useState<string>(String(initialPreset.input.tradeInPayoff ?? 0));
  const [includeTaxFees, setIncludeTaxFees] = useState<boolean>(
    initialPreset.input.includeTaxFeesInLoan ?? true
  );

  const [storageStr, setStorageStr] = useState<string>(String(initialPreset.input.monthlyStorage ?? 120));
  const [insuranceStr, setInsuranceStr] = useState<string>(String(initialPreset.input.monthlyInsurance ?? 100));
  const [maintStr, setMaintStr] = useState<string>(String(initialPreset.input.monthlyMaintenance ?? 85));

  const [qualifiesSecondHome, setQualifiesSecondHome] = useState<boolean>(
    initialPreset.input.qualifiesSecondHome ?? false
  );
  const [taxBracketStr, setTaxBracketStr] = useState<string>(
    String(initialPreset.input.marginalTaxBracketPct ?? (locale === 'en' ? 22 : 0))
  );
  const [resaleYear, setResaleYear] = useState<number>(initialPreset.input.resaleExitYear ?? 5);

  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<BottomTab>('terms');
  const [hoveredYrIdx, setHoveredYrIdx] = useState<number | null>(null);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  // Hydrate URL query parameters on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;

    const cur = params.get('cur')?.toUpperCase();
    if (cur && CURRENCIES.some((c) => c.code === cur)) setCurrency(cur as CurrencyCode);
    const p = params.get('price');
    if (p !== null && Number.isFinite(Number(p))) setRvPriceStr(p);
    const d = params.get('down');
    if (d !== null && Number.isFinite(Number(d))) setDownStr(d);
    const apr = params.get('apr');
    if (apr !== null && Number.isFinite(Number(apr))) setAprStr(apr);
    const term = params.get('term');
    if (term !== null && Number.isFinite(Number(term))) setTermStr(term);
    const ex = params.get('extra');
    if (ex !== null && Number.isFinite(Number(ex))) setExtraStr(ex);
    const cls = params.get('cls');
    if (cls === 'travelTrailer' || cls === 'classB' || cls === 'classC' || cls === 'classA') {
      setRvClass(cls);
    }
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

  const loanInput: RvLoanInput = useMemo(
    () => ({
      rvPrice: parsePos(rvPriceStr),
      downPayment: parsePos(downStr),
      tradeInValue: parsePos(tradeInStr),
      tradeInPayoff: parsePos(tradePayoffStr),
      tradeInReducesTax: true,
      salesTaxPct: parsePos(salesTaxStr),
      dealerFees: parsePos(feesStr),
      includeTaxFeesInLoan: includeTaxFees,
      aprPct: parsePos(aprStr),
      termMonths: Math.max(12, Math.round(parsePos(termStr) || 120)),
      extraMonthlyPayment: parsePos(extraStr),
      rvClass,
      resaleExitYear: resaleYear,
      monthlyStorage: parsePos(storageStr),
      monthlyInsurance: parsePos(insuranceStr),
      monthlyMaintenance: parsePos(maintStr),
      qualifiesSecondHome,
      marginalTaxBracketPct: parsePos(taxBracketStr),
    }),
    [
      rvPriceStr,
      downStr,
      tradeInStr,
      tradePayoffStr,
      salesTaxStr,
      feesStr,
      includeTaxFees,
      aprStr,
      termStr,
      extraStr,
      rvClass,
      resaleYear,
      storageStr,
      insuranceStr,
      maintStr,
      qualifiesSecondHome,
      taxBracketStr,
    ]
  );

  const result = useMemo(() => calculateRvLoan(loanInput), [loanInput]);

  const applyPreset = (p: RvPresetConfig, keepCurrentCurrency = false) => {
    if (!keepCurrentCurrency) setCurrency(p.currency);
    setRvClass(p.input.rvClass ?? 'classC');
    setRvPriceStr(String(p.input.rvPrice));
    setDownStr(String(p.input.downPayment));
    setAprStr(String(p.input.aprPct));
    setTermStr(String(p.input.termMonths));
    setExtraStr(String(p.input.extraMonthlyPayment ?? 0));
    setSalesTaxStr(String(p.input.salesTaxPct ?? 0));
    setFeesStr(String(p.input.dealerFees ?? 0));
    setTradeInStr(String(p.input.tradeInValue ?? 0));
    setTradePayoffStr(String(p.input.tradeInPayoff ?? 0));
    setStorageStr(String(p.input.monthlyStorage ?? 120));
    setInsuranceStr(String(p.input.monthlyInsurance ?? 100));
    setMaintStr(String(p.input.monthlyMaintenance ?? 85));
    setResaleYear(p.input.resaleExitYear ?? 5);
    setQualifiesSecondHome(p.input.qualifiesSecondHome ?? false);
    setTaxBracketStr(String(p.input.marginalTaxBracketPct ?? 0));
  };

  const handleReset = () => applyPreset(getLocalePreset(locale), false);

  const handleCopy = async () => {
    const text = t('copyTemplate', {
      principal: fmtMoney(result.loanPrincipal, 0),
      apr: result.aprPct.toFixed(2),
      term: String(result.termMonths),
      pmt: fmtMoney(result.monthlyPayment, 2),
      int: fmtMoney(result.totalInterest, 2),
      yr5: fmtMoney(result.balanceAtYear5, 2),
      budget: fmtMoney(result.ownershipBudget.totalMonthlyBudget, 2),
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
    url.searchParams.set('price', String(loanInput.rvPrice));
    url.searchParams.set('down', String(loanInput.downPayment));
    url.searchParams.set('apr', String(loanInput.aprPct));
    url.searchParams.set('term', String(loanInput.termMonths));
    url.searchParams.set('cls', rvClass);
    if ((loanInput.extraMonthlyPayment ?? 0) > 0) {
      url.searchParams.set('extra', String(loanInput.extraMonthlyPayment));
    } else {
      url.searchParams.delete('extra');
    }
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Ignore
    }
  };

  const handleExportCsv = () => {
    const csv = buildRvLoanCsv(result, currency);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `rv-loan-${result.termMonths}mo-equity-report.csv`;
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  // Native SVG Equity Curve (Year 0 .. Year N)
  const chartPoints = useMemo(() => {
    const pts = [
      {
        year: 0,
        loanBal: result.loanPrincipal,
        extraBal: result.loanPrincipal,
        rvVal: result.rvPrice,
      },
      ...result.yearlySchedule.map((r) => ({
        year: r.year,
        loanBal: r.endingBalance,
        extraBal: r.extraEndingBalance,
        rvVal: r.estimatedRvValue,
      })),
    ];
    return pts;
  }, [result]);

  const chartW = 680;
  const chartH = 225;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const maxY = useMemo(() => {
    let m = 1000;
    for (const pt of chartPoints) m = Math.max(m, pt.loanBal, pt.rvVal);
    return m * 1.08;
  }, [chartPoints]);

  const maxYr = Math.max(1, chartPoints[chartPoints.length - 1]?.year ?? 1);
  const xPos = (yr: number) => padL + (yr / maxYr) * plotW;
  const yPos = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

  const loanPath = useMemo(
    () =>
      chartPoints
        .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xPos(pt.year).toFixed(1)} ${yPos(pt.loanBal).toFixed(1)}`)
        .join(' '),
    [chartPoints, maxY, maxYr]
  );

  const rvValPath = useMemo(
    () =>
      chartPoints
        .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xPos(pt.year).toFixed(1)} ${yPos(pt.rvVal).toFixed(1)}`)
        .join(' '),
    [chartPoints, maxY, maxYr]
  );

  const extraPath = useMemo(() => {
    if (!result.extraPayoff.enabled) return '';
    return chartPoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xPos(pt.year).toFixed(1)} ${yPos(pt.extraBal).toFixed(1)}`)
      .join(' ');
  }, [chartPoints, maxY, maxYr, result.extraPayoff.enabled]);

  const hoveredPt = hoveredYrIdx !== null && chartPoints[hoveredYrIdx] ? chartPoints[hoveredYrIdx] : null;
  const totalTermYears = Math.max(1, Math.ceil(result.termMonths / 12));
  const extraSavedYrs = Math.floor(result.extraPayoff.monthsSaved / 12);
  const extraSavedRemMo = result.extraPayoff.monthsSaved % 12;

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* Top Presets & Action Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 print:hidden">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1">
            {t('presetLabel')}:
          </span>
          <button
            type="button"
            onClick={() => applyPreset(getLocalePreset(locale), false)}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white transition-colors"
          >
            {t('presetClassC')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(RV_PRESETS.travelTrailer, locale !== 'en')}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white transition-colors"
          >
            {t('presetTrailer')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(RV_PRESETS.classBVan, locale !== 'en')}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white transition-colors"
          >
            {t('presetClassB')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(RV_PRESETS.classADiesel, locale !== 'en')}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white transition-colors"
          >
            {t('presetClassA')}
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
        {/* LEFT PANE: RV Financing Inputs */}
        <div className="xl:col-span-5 min-w-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 shadow-sm">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Caravan size={17} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            {t('inputsTitle')}
          </h3>

          {/* RV Class Selector */}
          <div className="space-y-1">
            <label htmlFor="rv-class" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t('rvClassLabel')}
            </label>
            <select
              id="rv-class"
              value={rvClass}
              onChange={(e) => setRvClass(e.target.value as RvClassId)}
              className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="travelTrailer">{t('classTravelTrailer')}</option>
              <option value="classB">{t('classB')}</option>
              <option value="classC">{t('classC')}</option>
              <option value="classA">{t('classA')}</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3">
            {/* RV Price */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="rv-price" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('rvPriceLabel')}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold text-slate-400">{currSym}</span>
                <input
                  id="rv-price"
                  type="number"
                  min="0"
                  step="1000"
                  value={rvPriceStr}
                  onChange={(e) => setRvPriceStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Down Payment */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="rv-down" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('downPaymentLabel')}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold text-slate-400">{currSym}</span>
                <input
                  id="rv-down"
                  type="number"
                  min="0"
                  step="500"
                  value={downStr}
                  onChange={(e) => setDownStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
              </div>
              <div className="flex gap-1 pt-0.5 print:hidden">
                {[10, 15, 20, 25].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setDownStr(String(Math.round((parsePos(rvPriceStr) * pct) / 100)))}
                    className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-600 hover:text-white transition-colors"
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            {/* APR */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="rv-apr" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('aprLabel')}
              </label>
              <div className="relative flex items-center">
                <input
                  id="rv-apr"
                  type="number"
                  min="0"
                  max="35"
                  step="0.05"
                  value={aprStr}
                  onChange={(e) => setAprStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 pr-8 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
                <span className="absolute right-3 text-xs font-bold text-slate-400">%</span>
              </div>
            </div>

            {/* Extra Monthly Principal */}
            <div className="min-w-0 space-y-1">
              <label htmlFor="rv-extra" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('extraMonthlyLabel')}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold text-slate-400">{currSym}</span>
                <input
                  id="rv-extra"
                  type="number"
                  min="0"
                  step="25"
                  value={extraStr}
                  onChange={(e) => setExtraStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Loan Term Quick Pills (60 to 240 months!) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="rv-term" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('termLabel')}
              </label>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {(result.termMonths / 12).toFixed(1).replace(/\.0$/, '')} yrs
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {RV_TERM_OPTIONS.map((mo) => (
                <button
                  key={mo}
                  type="button"
                  onClick={() => setTermStr(String(mo))}
                  className={`py-1.5 rounded-lg text-xs font-bold tabular-nums border transition-all ${
                    result.termMonths === mo
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                  }`}
                >
                  {mo}
                </button>
              ))}
            </div>
            <input
              id="rv-term"
              type="number"
              min="12"
              max="240"
              step="12"
              value={termStr}
              onChange={(e) => setTermStr(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
            />
          </div>

          {/* Collapsible Advanced Panel: Taxes, Trade-In, Ownership Costs & IRS Deduction */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-3">
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              className="w-full flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              <span className="flex items-center gap-1.5">
                <SlidersHorizontal size={14} className="text-emerald-500" />
                {t('advancedToggle')}
              </span>
              {showAdvanced ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {showAdvanced && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label htmlFor="rv-tax" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      {t('salesTaxLabel')}
                    </label>
                    <input
                      id="rv-tax"
                      type="number"
                      min="0"
                      max="25"
                      step="0.25"
                      value={salesTaxStr}
                      onChange={(e) => setSalesTaxStr(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="rv-fees" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      {t('dealerFeesLabel')}
                    </label>
                    <input
                      id="rv-fees"
                      type="number"
                      min="0"
                      step="100"
                      value={feesStr}
                      onChange={(e) => setFeesStr(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="rv-trade" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      {t('tradeInValLabel')}
                    </label>
                    <input
                      id="rv-trade"
                      type="number"
                      min="0"
                      step="500"
                      value={tradeInStr}
                      onChange={(e) => setTradeInStr(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="rv-payoff" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      {t('tradeInPayoffLabel')}
                    </label>
                    <input
                      id="rv-payoff"
                      type="number"
                      min="0"
                      step="500"
                      value={tradePayoffStr}
                      onChange={(e) => setTradePayoffStr(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white tabular-nums"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeTaxFees}
                    onChange={(e) => setIncludeTaxFees(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  {t('includeTaxFeesLabel')}
                </label>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('ownershipSectionLabel')}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label htmlFor="rv-storage" className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                        {t('storageLabel')}
                      </label>
                      <input
                        id="rv-storage"
                        type="number"
                        min="0"
                        step="10"
                        value={storageStr}
                        onChange={(e) => setStorageStr(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs font-bold text-slate-900 dark:text-white tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="rv-ins" className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                        {t('insuranceLabel')}
                      </label>
                      <input
                        id="rv-ins"
                        type="number"
                        min="0"
                        step="10"
                        value={insuranceStr}
                        onChange={(e) => setInsuranceStr(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs font-bold text-slate-900 dark:text-white tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="rv-maint" className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                        {t('maintenanceLabel')}
                      </label>
                      <input
                        id="rv-maint"
                        type="number"
                        min="0"
                        step="10"
                        value={maintStr}
                        onChange={(e) => setMaintStr(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs font-bold text-slate-900 dark:text-white tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('irsSectionLabel')}
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={qualifiesSecondHome}
                      onChange={(e) => setQualifiesSecondHome(e.target.checked)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    {t('irsQualifiesLabel')}
                  </label>
                  {qualifiesSecondHome && (
                    <div className="space-y-1">
                      <label htmlFor="rv-bracket" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                        {t('taxBracketLabel')}
                      </label>
                      <input
                        id="rv-bracket"
                        type="number"
                        min="0"
                        max="45"
                        step="1"
                        value={taxBracketStr}
                        onChange={(e) => setTaxBracketStr(e.target.value)}
                        className="w-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white tabular-nums"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Loan Principal & LTV Pill */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
            {t('ltvBadge', {
              principal: fmtMoney(result.loanPrincipal, 0),
              downPct: result.downPaymentPct.toFixed(1),
              ltv: result.ltvPct.toFixed(1),
            })}
          </div>
        </div>

        {/* RIGHT PANE: 2x2 KPIs + Month-1 Split + Alerts + Native SVG Equity Curve */}
        <div className="xl:col-span-7 min-w-0 flex flex-col gap-4">
          {/* 2x2 Sidebar-Safe KPI Cards */}
          <div className="grid grid-cols-2 gap-3">
            {/* KPI 1: Monthly Loan Payment */}
            <div className="min-w-0 rounded-2xl p-4 bg-emerald-600 text-white shadow-sm">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-100 truncate">
                {t('kpiMonthlyPmt')}
              </div>
              <div className="text-xl sm:text-2xl font-black mt-1 tabular-nums truncate">
                {fmtMoney(result.monthlyPayment, 2)}
              </div>
              <div className="text-[11px] text-emerald-100/90 mt-1 tabular-nums truncate">
                {t('kpiMonthlySub', {
                  term: result.termMonths,
                  yrs: (result.termMonths / 12).toFixed(1).replace(/\.0$/, ''),
                  apr: result.aprPct.toFixed(2),
                })}
              </div>
            </div>

            {/* KPI 2: True Monthly RV Ownership Budget */}
            <div className="min-w-0 rounded-2xl p-4 bg-blue-50/80 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800/60">
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 truncate">
                {t('kpiTotalBudget')}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-blue-900 dark:text-blue-200 mt-1 tabular-nums truncate">
                {fmtMoney(result.ownershipBudget.totalMonthlyBudget, 2)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 tabular-nums truncate">
                {t('kpiTotalBudgetSub', {
                  extra: fmtMoney(
                    result.ownershipBudget.storage +
                      result.ownershipBudget.insurance +
                      result.ownershipBudget.maintenance,
                    0
                  ),
                })}
              </div>
            </div>

            {/* KPI 3: Total Interest Paid */}
            <div className="min-w-0 rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                {t('kpiTotalInterest')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-rose-700 dark:text-rose-400 mt-1 tabular-nums truncate">
                {fmtMoney(result.totalInterest, 2)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums truncate">
                {t('kpiInterestSub', { total: fmtMoney(result.totalPayments, 0) })}
              </div>
            </div>

            {/* KPI 4: 5-Year Residual Balance (CRD_60 / Restschuld) */}
            <div className="min-w-0 rounded-2xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                {t('kpiYear5Bal')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums truncate">
                {fmtMoney(result.balanceAtYear5, 2)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                {t('kpiYear5Sub')}
              </div>
            </div>
          </div>

          {/* Month-1 Interest vs Principal Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
              <span>{t('mo1SplitTitle')}</span>
              <span>
                <span className="text-rose-600 dark:text-rose-400">
                  {t('mo1InterestLbl', { pct: result.month1InterestSharePct.toFixed(1) })}:{' '}
                  {fmtMoney(result.month1Interest, 2)}
                </span>{' '}
                •{' '}
                <span className="text-emerald-600 dark:text-emerald-400">
                  {t('mo1PrincipalLbl', { pct: (100 - result.month1InterestSharePct).toFixed(1) })}:{' '}
                  {fmtMoney(result.month1Principal, 2)}
                </span>
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
              <div
                style={{ width: `${Math.min(100, result.month1InterestSharePct)}%` }}
                className="h-full bg-rose-500 transition-all duration-300"
              />
              <div
                style={{ width: `${Math.max(0, 100 - result.month1InterestSharePct)}%` }}
                className="h-full bg-emerald-500 transition-all duration-300"
              />
            </div>
          </div>

          {/* Dynamic Alerts: Extra Payoff Savings / Underwater Resale / IRS Pub 936 */}
          {result.extraPayoff.enabled && result.extraPayoff.interestSaved > 1 && (
            <div className="rounded-xl p-3 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 text-indigo-900 dark:text-indigo-100 text-xs flex items-start gap-2.5">
              <Zap size={16} className="shrink-0 mt-0.5 text-indigo-600 dark:text-indigo-400" />
              <div className="space-y-0.5">
                <div className="font-extrabold">
                  {t('extraSavingsBannerTitle', {
                    extra: fmtMoney(result.extraPayoff.extraMonthly, 0),
                    saved: fmtMoney(result.extraPayoff.interestSaved, 2),
                  })}
                </div>
                <p className="opacity-90">
                  {t('extraSavingsBannerBody', {
                    months: result.extraPayoff.payoffMonths,
                    savedMo: result.extraPayoff.monthsSaved,
                    yrs: extraSavedYrs,
                    remMo: extraSavedRemMo,
                  })}
                </p>
              </div>
            </div>
          )}

          {result.resaleSnapshot.isUnderwaterAtExit ? (
            <div className="rounded-xl p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/70 text-amber-900 dark:text-amber-100 text-xs flex items-start gap-2.5">
              <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="space-y-0.5">
                <div className="font-extrabold">
                  {t('underwaterAlertTitle', { yr: result.resaleSnapshot.exitYear })}
                </div>
                <p className="opacity-90">
                  {t('underwaterAlertBody', {
                    val: fmtMoney(result.resaleSnapshot.estimatedValueAtExit, 0),
                    gap: fmtMoney(Math.abs(result.resaleSnapshot.netEquityAtExit), 0),
                    bal: fmtMoney(result.resaleSnapshot.loanBalanceAtExit, 0),
                  })}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl p-3 bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-100 text-xs flex items-start gap-2.5">
              <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <div className="space-y-0.5">
                <div className="font-extrabold">
                  {t('positiveEquityBannerTitle', {
                    yr: result.resaleSnapshot.exitYear,
                    equity: fmtMoney(result.resaleSnapshot.netEquityAtExit, 0),
                  })}
                </div>
                <p className="opacity-90">
                  {t('positiveEquityBannerBody', {
                    val: fmtMoney(result.resaleSnapshot.estimatedValueAtExit, 0),
                    bal: fmtMoney(result.resaleSnapshot.loanBalanceAtExit, 0),
                  })}
                </p>
              </div>
            </div>
          )}

          {result.taxDeduction.qualifies && result.taxDeduction.year1TaxSavings > 0 && (
            <div className="rounded-xl p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 text-xs flex items-start gap-2.5">
              <ShieldCheck size={16} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <div className="space-y-0.5">
                <div className="font-bold">{t('irsBannerTitle')}</div>
                <p className="opacity-90 tabular-nums">
                  {t('irsBannerBody', {
                    y1Int: fmtMoney(result.taxDeduction.year1Interest, 0),
                    y1Save: fmtMoney(result.taxDeduction.year1TaxSavings, 0),
                    bracket: result.taxDeduction.marginalBracketPct.toFixed(0),
                    lifeSave: fmtMoney(result.taxDeduction.lifetimeTaxSavings, 0),
                    effApr: result.taxDeduction.effectiveAfterTaxAprPct.toFixed(2),
                  })}
                </p>
              </div>
            </div>
          )}

          {/* Full-Width Native SVG Equity Curve (Loan Balance vs. RV Market Value) */}
          <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                {t('chartTitle')}
              </h4>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
                  {t('chartLegendLoan')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                  {t('chartLegendValue')}
                </span>
                {result.extraPayoff.enabled && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-indigo-500 border-t border-dashed border-indigo-500" />
                    {t('chartLegendExtra')}
                  </span>
                )}
              </div>
            </div>

            <div className="min-h-[20px] text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums flex flex-wrap items-center gap-x-4 gap-y-1">
              {hoveredPt ? (
                <>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                    {t('yearLabel', { yr: hoveredPt.year })}
                  </span>
                  <span className="text-rose-600 dark:text-rose-400">
                    {t('chartLegendLoan')}: <strong>{fmtMoney(hoveredPt.loanBal, 0)}</strong>
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-300">
                    {t('chartLegendValue')}: <strong>{fmtMoney(hoveredPt.rvVal, 0)}</strong>
                  </span>
                </>
              ) : (
                <span className="text-slate-400 dark:text-slate-500 font-normal">
                  {t('yearLabel', { yr: 5 })}: {t('chartLegendLoan')} {fmtMoney(result.balanceAtYear5, 0)} •{' '}
                  {t('chartLegendValue')} {fmtMoney(result.resaleSnapshot.estimatedValueAtExit, 0)}
                </span>
              )}
            </div>

            <div className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-52 select-none"
                role="img"
                aria-label={t('chartTitle')}
                onMouseLeave={() => setHoveredYrIdx(null)}
              >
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

                <path d={rvValPath} fill="none" className="stroke-emerald-500 dark:stroke-emerald-400" strokeWidth="2.5" />
                <path d={loanPath} fill="none" className="stroke-rose-500 dark:stroke-rose-400" strokeWidth="2.5" />
                {extraPath && (
                  <path
                    d={extraPath}
                    fill="none"
                    className="stroke-indigo-500 dark:stroke-indigo-400"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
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
                      cy={yPos(hoveredPt.loanBal)}
                      r="4.5"
                      className="fill-rose-500 stroke-white dark:stroke-slate-900"
                      strokeWidth="2"
                    />
                    <circle
                      cx={xPos(hoveredPt.year)}
                      cy={yPos(hoveredPt.rvVal)}
                      r="4.5"
                      className="fill-emerald-500 stroke-white dark:stroke-slate-900"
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
                      onMouseEnter={() => setHoveredYrIdx(idx)}
                    />
                  );
                })}
              </svg>
            </div>

            {/* Adaptive SVG #2: Year-5 RV Resale Value vs. Remaining Balance Bar */}
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
              <svg viewBox="0 0 540 60" className="w-full h-16" role="img" aria-label={t('chartTitle')}>
                {(() => {
                  const maxYr5 = Math.max(1, result.resaleSnapshot.estimatedValueAtExit, result.balanceAtYear5);
                  const wVal = (Math.max(0, result.resaleSnapshot.estimatedValueAtExit) / maxYr5) * 300;
                  const wBal = (Math.max(0, result.balanceAtYear5) / maxYr5) * 300;
                  return (
                    <g>
                      <text x={2} y={18} className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-bold">
                        {t('chartLegendValue')} ({t('yearLabel', { yr: 5 })})
                      </text>
                      <rect x={155} y={6} width={Math.max(4, wVal)} height={15} rx={4} className="fill-emerald-500 dark:fill-emerald-400" />
                      <text x={462} y={18} className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">
                        {fmtCompact(result.resaleSnapshot.estimatedValueAtExit)}
                      </text>
                      <text x={2} y={45} className="fill-rose-700 dark:fill-rose-400 text-[10px] font-bold">
                        {t('chartLegendLoan')} ({t('yearLabel', { yr: 5 })})
                      </text>
                      <rect x={155} y={33} width={Math.max(4, wBal)} height={15} rx={4} className="fill-rose-500 dark:fill-rose-400" />
                      <text x={462} y={45} className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">
                        {fmtCompact(result.balanceAtYear5)}
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Analytics Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 px-3 pt-2.5 gap-1.5 print:hidden">
          <button
            type="button"
            onClick={() => setActiveTab('terms')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'terms'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Layers size={15} />
            {t('tabTerms')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('resale')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'resale'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Scale size={15} />
            {t('tabResale')}
          </button>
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
        </div>

        <div className="p-4 sm:p-5">
          {/* TAB 1: 6-Term Comparison Matrix (60 -> 240 mo) */}
          {activeTab === 'terms' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-bold">{t('colTerm')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colMonthly')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colMo1Int')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colYr5Bal')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colTotInt')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colTotPay')}</th>
                    <th className="py-2.5 pl-2.5 font-bold text-right print:hidden">{t('colAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {result.termMatrix.map((row) => {
                    const isCurrent = row.termMonths === result.termMonths;
                    return (
                      <tr
                        key={row.termMonths}
                        className={
                          isCurrent
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/35'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }
                      >
                        <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-white whitespace-nowrap tabular-nums">
                          {row.termMonths} mo ({row.years}y)
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                          {fmtMoney(row.monthlyPayment, 2)}
                        </td>
                        <td
                          className={`py-2.5 px-2.5 text-right font-semibold tabular-nums ${
                            row.month1InterestSharePct >= 65
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {row.month1InterestSharePct.toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-2.5 text-right text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                          {fmtMoney(row.balanceAtYear5, 2)}
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-bold text-rose-700 dark:text-rose-400 tabular-nums whitespace-nowrap">
                          {fmtMoney(row.totalInterest, 2)}
                        </td>
                        <td className="py-2.5 px-2.5 text-right text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                          {fmtMoney(row.totalPayments, 2)}
                        </td>
                        <td className="py-2.5 pl-2.5 text-right print:hidden">
                          <button
                            type="button"
                            onClick={() => setTermStr(String(row.termMonths))}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                              isCurrent
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white'
                            }`}
                          >
                            {isCurrent ? t('activeBtn') : t('applyBtn')}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 2: Resale & Underwater Check */}
          {activeTab === 'resale' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('resaleTitle')}
                </h4>
                <div className="flex items-center gap-3">
                  <label htmlFor="rv-exit-yr" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t('resaleExitLabel')}: <strong>{result.resaleSnapshot.exitYear}</strong>
                  </label>
                  <input
                    id="rv-exit-yr"
                    type="range"
                    min={1}
                    max={totalTermYears}
                    value={Math.min(resaleYear, totalTermYears)}
                    onChange={(e) => setResaleYear(Number(e.target.value))}
                    className="w-36 accent-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {t('resaleCardBal', { yr: result.resaleSnapshot.exitYear })}
                  </div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                    {fmtMoney(result.resaleSnapshot.loanBalanceAtExit, 2)}
                  </div>
                </div>
                <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {t('resaleCardVal')}
                  </div>
                  <div className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                    {fmtMoney(result.resaleSnapshot.estimatedValueAtExit, 2)}
                  </div>
                </div>
                <div
                  className={`rounded-xl p-3.5 border ${
                    result.resaleSnapshot.isUnderwaterAtExit
                      ? 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800'
                      : 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800'
                  }`}
                >
                  <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {t('resaleCardEquity')}
                  </div>
                  <div
                    className={`text-lg font-extrabold mt-1 tabular-nums ${
                      result.resaleSnapshot.isUnderwaterAtExit
                        ? 'text-rose-700 dark:text-rose-300'
                        : 'text-emerald-800 dark:text-emerald-300'
                    }`}
                  >
                    {result.resaleSnapshot.netEquityAtExit >= 0 ? '+' : '−'}
                    {fmtMoney(Math.abs(result.resaleSnapshot.netEquityAtExit), 2)}
                  </div>
                  <div className="text-[10px] font-bold uppercase mt-0.5">
                    {result.resaleSnapshot.isUnderwaterAtExit
                      ? t('resaleUnderwaterTag')
                      : t('resalePositiveTag')}
                  </div>
                </div>
                <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {t('resaleCardIntPaid', { yr: result.resaleSnapshot.exitYear })}
                  </div>
                  <div className="text-lg font-extrabold text-rose-700 dark:text-rose-400 mt-1 tabular-nums">
                    {fmtMoney(result.resaleSnapshot.interestPaidByExit, 2)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Year-by-Year Amortization & Equity Schedule */}
          {activeTab === 'schedule' && (
            <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="sticky top-0 bg-white dark:bg-slate-900 z-10">
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-bold">{t('schedColYear')}</th>
                    <th className="py-2.5 px-2 font-bold text-right">{t('schedColPay')}</th>
                    <th className="py-2.5 px-2 font-bold text-right">{t('schedColPrin')}</th>
                    <th className="py-2.5 px-2 font-bold text-right">{t('schedColInt')}</th>
                    <th className="py-2.5 px-2 font-bold text-right">{t('schedColBal')}</th>
                    <th className="py-2.5 px-2 font-bold text-right">{t('schedColVal')}</th>
                    <th className="py-2.5 pl-2 font-bold text-right">{t('schedColEq')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {result.yearlySchedule.map((row) => (
                    <tr key={`yr-${row.year}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2 pr-3 font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                        {row.year}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {fmtMoney(row.annualPayment, 0)}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        {fmtMoney(row.annualPrincipal, 0)}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums text-rose-600 dark:text-rose-400 whitespace-nowrap">
                        {fmtMoney(row.annualInterest, 0)}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {fmtMoney(row.endingBalance, 0)}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {fmtMoney(row.estimatedRvValue, 0)}
                      </td>
                      <td
                        className={`py-2 pl-2 text-right tabular-nums font-bold whitespace-nowrap ${
                          row.isUnderwater
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {row.netEquity >= 0 ? '+' : '−'}
                        {fmtMoney(Math.abs(row.netEquity), 0)}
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
}
