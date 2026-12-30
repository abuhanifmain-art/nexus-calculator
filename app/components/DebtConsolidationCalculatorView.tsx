'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { CalculatorDef } from '@/lib/types';
import { useLocale, useTranslations } from 'next-intl';
import {
  CreditCard,
  Plus,
  Trash2,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Copy,
  Check,
  Share2,
  Download,
  Printer,
  RotateCcw,
  Zap,
  Layers,
  ClipboardList,
  Table2,
  Filter,
} from 'lucide-react';
import {
  calculateDebtConsolidation,
  buildDebtConsolidationCsv,
  CONSOLIDATION_PRESETS,
  ConsolidationPreset,
  DebtItemInput,
  FeeMode,
} from '@/lib/utils/debtConsolidationEngine';

interface DebtConsolidationCalculatorViewProps {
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
type BottomTab = 'terms' | 'audit' | 'schedule';

interface DebtDraft {
  id: string;
  name: string;
  balanceStr: string;
  aprStr: string;
  paymentStr: string;
}

function parsePositive(raw: string): number {
  if (!raw || !raw.trim()) return 0;
  const n = Number(raw.replace(/,/g, '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function presetToDrafts(debts: DebtItemInput[]): DebtDraft[] {
  return debts.map((d) => ({
    id: d.id,
    name: d.name,
    balanceStr: String(d.balance),
    aprStr: String(d.aprPct),
    paymentStr: Number.isInteger(d.monthlyPayment)
      ? String(d.monthlyPayment)
      : d.monthlyPayment.toFixed(2),
  }));
}

function getLocalePreset(locale: string): ConsolidationPreset {
  if (locale === 'es') return CONSOLIDATION_PRESETS.esReunificacion;
  if (locale === 'fr') return CONSOLIDATION_PRESETS.frRachat;
  if (locale === 'de') return CONSOLIDATION_PRESETS.deUmschuldung;
  return CONSOLIDATION_PRESETS.usCards;
}

export function DebtConsolidationCalculatorView({
  calcDef: _calcDef,
}: DebtConsolidationCalculatorViewProps) {
  const locale = useLocale();
  const t = useTranslations('DebtConsolidationCalculator');

  const initialPreset = getLocalePreset(locale);

  const [currency, setCurrency] = useState<CurrencyCode>(initialPreset.currency);
  const [debts, setDebts] = useState<DebtDraft[]>(() => presetToDrafts(initialPreset.debts));
  const [newAprStr, setNewAprStr] = useState<string>(String(initialPreset.newAprPct));
  const [newTermStr, setNewTermStr] = useState<string>(String(initialPreset.newTermMonths));
  const [origFeeStr, setOrigFeeStr] = useState<string>(String(initialPreset.originationFeePct));
  const [flatFeeStr, setFlatFeeStr] = useState<string>(String(initialPreset.flatFeeAmount));
  const [feeMode, setFeeMode] = useState<FeeMode>(initialPreset.feeMode);

  const [activeTab, setActiveTab] = useState<BottomTab>('terms');
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  // Hydrate URL query parameters on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;

    const cur = params.get('cur')?.toUpperCase();
    if (cur && CURRENCIES.some((c) => c.code === cur)) setCurrency(cur as CurrencyCode);
    const apr = params.get('apr');
    if (apr !== null && Number.isFinite(Number(apr))) setNewAprStr(apr);
    const term = params.get('term');
    if (term !== null && Number.isFinite(Number(term))) setNewTermStr(term);
    const fee = params.get('fee');
    if (fee !== null && Number.isFinite(Number(fee))) setOrigFeeStr(fee);
    const flat = params.get('flat');
    if (flat !== null && Number.isFinite(Number(flat))) setFlatFeeStr(flat);
    const fm = params.get('fm');
    if (fm === 'financed' || fm === 'upfront') setFeeMode(fm);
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

  const numericDebts: DebtItemInput[] = useMemo(
    () =>
      debts.map((d) => ({
        id: d.id,
        name: d.name,
        balance: parsePositive(d.balanceStr),
        aprPct: parsePositive(d.aprStr),
        monthlyPayment: parsePositive(d.paymentStr),
      })),
    [debts]
  );

  const result = useMemo(
    () =>
      calculateDebtConsolidation({
        debts: numericDebts,
        newAprPct: parsePositive(newAprStr),
        newTermMonths: Math.max(1, Math.round(parsePositive(newTermStr) || 1)),
        originationFeePct: parsePositive(origFeeStr),
        flatFeeAmount: parsePositive(flatFeeStr),
        feeMode,
      }),
    [numericDebts, newAprStr, newTermStr, origFeeStr, flatFeeStr, feeMode]
  );

  const analysisById = useMemo(
    () => new Map(result.debtAnalyses.map((a) => [a.id, a])),
    [result.debtAnalyses]
  );

  const applyPreset = (p: ConsolidationPreset) => {
    setCurrency(p.currency);
    setDebts(presetToDrafts(p.debts));
    setNewAprStr(String(p.newAprPct));
    setNewTermStr(String(p.newTermMonths));
    setOrigFeeStr(String(p.originationFeePct));
    setFlatFeeStr(String(p.flatFeeAmount));
    setFeeMode(p.feeMode);
  };

  const handleAddDebt = () => {
    if (debts.length >= 12) return;
    const nextIdx = debts.length + 1;
    setDebts((prev) => [
      ...prev,
      {
        id: `d-${Date.now()}-${nextIdx}`,
        name: t('defaultDebtName', { num: nextIdx }),
        balanceStr: '3000',
        aprStr: '19.9',
        paymentStr: '100',
      },
    ]);
  };

  const handleRemoveDebt = (id: string) => {
    if (debts.length <= 1) return;
    setDebts((prev) => prev.filter((d) => d.id !== id));
  };

  const handleUpdateDebt = (id: string, field: keyof DebtDraft, value: string) => {
    setDebts((prev) => prev.map((d) => (d.id === id ? { ...d, [field]: value } : d)));
  };

  const handleExcludeLowerAprDebts = () => {
    const excludeSet = new Set(result.lowerAprDebtIds);
    const remaining = debts.filter((d) => !excludeSet.has(d.id));
    if (remaining.length > 0) setDebts(remaining);
  };

  const handleReset = () => {
    applyPreset(getLocalePreset(locale));
  };

  const handleCopy = async () => {
    const netText = Number.isFinite(result.netTotalSavings)
      ? fmtMoney(result.netTotalSavings, 2)
      : t('kpiNetSavingsNegAmort');
    const text = t('copyTemplate', {
      newPmt: fmtMoney(result.newMonthlyPayment, 2),
      term: String(result.newTermMonths),
      apr: result.newAprPct.toFixed(2),
      trueApr: result.trueAprPct.toFixed(2),
      curPmt: fmtMoney(result.currentTotalMonthly, 2),
      wApr: result.weightedAvgAprPct.toFixed(2),
      net: netText,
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
    url.searchParams.set('apr', String(result.newAprPct));
    url.searchParams.set('term', String(result.newTermMonths));
    url.searchParams.set('fee', String(parsePositive(origFeeStr)));
    url.searchParams.set('flat', String(parsePositive(flatFeeStr)));
    url.searchParams.set('fm', feeMode);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Ignore
    }
  };

  const handleExportCsv = () => {
    const csv = buildDebtConsolidationCsv(result, currency);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `debt-consolidation-${result.newTermMonths}mo-report.csv`;
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  // Native SVG Dual Payoff Balance Curve Geometry
  const curve = result.balanceCurve;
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
    for (const pt of curve) {
      m = Math.max(m, pt.currentRemaining, pt.consolidatedRemaining);
    }
    return m * 1.08;
  }, [curve]);

  const maxMonth = Math.max(1, curve[curve.length - 1]?.month ?? 1);
  const xPos = (m: number) => padL + (m / maxMonth) * plotW;
  const yPos = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

  const currentLinePath = useMemo(() => {
    if (curve.length < 2) return '';
    return curve
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xPos(pt.month).toFixed(1)} ${yPos(pt.currentRemaining).toFixed(1)}`)
      .join(' ');
  }, [curve, maxY, maxMonth]);

  const consolidatedLinePath = useMemo(() => {
    if (curve.length < 2) return '';
    return curve
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xPos(pt.month).toFixed(1)} ${yPos(pt.consolidatedRemaining).toFixed(1)}`)
      .join(' ');
  }, [curve, maxY, maxMonth]);

  const consolidatedAreaPath = useMemo(() => {
    if (curve.length < 2) return '';
    const last = curve[curve.length - 1];
    return `${consolidatedLinePath} L ${xPos(last.month).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${padL} ${(padT + plotH).toFixed(1)} Z`;
  }, [consolidatedLinePath, curve, maxMonth]);

  const hoveredPoint =
    hoveredMonthIdx !== null && curve[hoveredMonthIdx] ? curve[hoveredMonthIdx] : null;

  const verdictTone = result.hasNegativeAmortization
    ? 'emerald'
    : result.isStretchTrap
      ? 'amber'
      : result.isViable
        ? 'emerald'
        : 'rose';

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
            onClick={() => applyPreset(CONSOLIDATION_PRESETS.usCards)}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white transition-colors"
          >
            {t('presetUsCards')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(CONSOLIDATION_PRESETS.esReunificacion)}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white transition-colors"
          >
            {t('presetEs')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(CONSOLIDATION_PRESETS.frRachat)}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white transition-colors"
          >
            {t('presetFr')}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(CONSOLIDATION_PRESETS.deUmschuldung)}
            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white transition-colors"
          >
            {t('presetDe')}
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
        {/* LEFT PANE: Current Debts + Proposed Consolidation Loan */}
        <div className="xl:col-span-5 min-w-0 space-y-4">
          {/* Current Debts Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3.5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CreditCard size={16} className="text-blue-600 dark:text-blue-400 shrink-0" />
                {t('currentDebts')}
              </h3>
              <button
                type="button"
                onClick={handleAddDebt}
                disabled={debts.length >= 12}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-40 print:hidden"
              >
                <Plus size={14} />
                {t('addDebt')}
              </button>
            </div>

            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-3 py-2 tabular-nums">
              {t('weightedAprBadge', {
                apr: result.weightedAvgAprPct.toFixed(2),
                monthly: fmtMoney(result.currentTotalMonthly, 2),
              })}
            </div>

            {result.lowerAprDebtIds.length > 0 && result.lowerAprDebtIds.length < result.activeDebtCount && (
              <button
                type="button"
                onClick={handleExcludeLowerAprDebts}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors print:hidden"
              >
                <Filter size={13} />
                {t('excludeLowerAprBtn', { count: result.lowerAprDebtIds.length })}
              </button>
            )}

            <div className="space-y-2.5">
              {debts.map((debt) => {
                const analysis = analysisById.get(debt.id);
                const isNeg = analysis?.isNegativeAmortization;
                const isLowerApr = analysis?.shouldExcludeLowerApr;
                return (
                  <div
                    key={debt.id}
                    className={`rounded-xl p-3 border space-y-2 transition-colors ${
                      isNeg
                        ? 'bg-rose-50/60 dark:bg-rose-950/25 border-rose-300 dark:border-rose-800/70'
                        : isLowerApr
                          ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/70'
                          : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/90 dark:border-slate-700/80'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        aria-label={t('debtName')}
                        value={debt.name}
                        onChange={(e) => handleUpdateDebt(debt.id, 'name', e.target.value)}
                        className="flex-1 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveDebt(debt.id)}
                        disabled={debts.length <= 1}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors disabled:opacity-30 print:hidden"
                        aria-label="Remove debt"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="min-w-0">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 truncate mb-0.5">
                          {t('balance')}
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="100"
                          value={debt.balanceStr}
                          onChange={(e) => handleUpdateDebt(debt.id, 'balanceStr', e.target.value)}
                          className="w-full min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none tabular-nums"
                        />
                      </div>
                      <div className="min-w-0">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 truncate mb-0.5">
                          {t('interestRate')}
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          value={debt.aprStr}
                          onChange={(e) => handleUpdateDebt(debt.id, 'aprStr', e.target.value)}
                          className="w-full min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none tabular-nums"
                        />
                      </div>
                      <div className="min-w-0">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 truncate mb-0.5">
                          {t('monthlyPayment')}
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="10"
                          value={debt.paymentStr}
                          onChange={(e) => handleUpdateDebt(debt.id, 'paymentStr', e.target.value)}
                          className="w-full min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none tabular-nums"
                        />
                      </div>
                    </div>

                    {isNeg && analysis && (
                      <div className="text-[11px] font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1">
                        <AlertTriangle size={12} className="shrink-0" />
                        {t('negAmortInline', { min: fmtMoney(analysis.minAmortizingPayment, 0) })}
                      </div>
                    )}
                    {!isNeg && isLowerApr && (
                      <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
                        <AlertTriangle size={12} className="shrink-0" />
                        {t('lowerAprInline')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Proposed Consolidation Loan Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3.5 shadow-sm">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ArrowRight size={16} className="text-blue-600 dark:text-blue-400 shrink-0" />
              {t('consolidatedLoan')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3">
              <div className="min-w-0 space-y-1">
                <label htmlFor="dc-apr" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('newAprLabel')}
                </label>
                <div className="relative flex items-center">
                  <input
                    id="dc-apr"
                    type="number"
                    min="0"
                    max="60"
                    step="0.1"
                    value={newAprStr}
                    onChange={(e) => setNewAprStr(e.target.value)}
                    className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 pr-8 text-sm font-bold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none tabular-nums"
                  />
                  <span className="absolute right-3 text-xs font-bold text-slate-400">%</span>
                </div>
              </div>

              <div className="min-w-0 space-y-1">
                <label htmlFor="dc-term" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('loanTerm')}
                </label>
                <input
                  id="dc-term"
                  type="number"
                  min="6"
                  max="180"
                  step="6"
                  value={newTermStr}
                  onChange={(e) => setNewTermStr(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none tabular-nums"
                />
              </div>

              <div className="min-w-0 space-y-1">
                <label htmlFor="dc-orig-fee" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('originationFee')}
                </label>
                <div className="relative flex items-center">
                  <input
                    id="dc-orig-fee"
                    type="number"
                    min="0"
                    max="20"
                    step="0.25"
                    value={origFeeStr}
                    onChange={(e) => setOrigFeeStr(e.target.value)}
                    className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 pr-8 text-sm font-bold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none tabular-nums"
                  />
                  <span className="absolute right-3 text-xs font-bold text-slate-400">%</span>
                </div>
              </div>

              <div className="min-w-0 space-y-1">
                <label htmlFor="dc-flat-fee" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('flatFeeLabel', { currency })}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-xs font-bold text-slate-400">{currSym}</span>
                  <input
                    id="dc-flat-fee"
                    type="number"
                    min="0"
                    step="25"
                    value={flatFeeStr}
                    onChange={(e) => setFlatFeeStr(e.target.value)}
                    className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-sm font-bold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none tabular-nums"
                  />
                </div>
              </div>
            </div>

            {/* Fee Mode Toggle */}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('feeModeLabel')}
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setFeeMode('financed')}
                  className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    feeMode === 'financed'
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t('feeFinanced')}
                </button>
                <button
                  type="button"
                  onClick={() => setFeeMode('upfront')}
                  className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    feeMode === 'upfront'
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t('feeUpfront')}
                </button>
              </div>
            </div>

            {/* True APR & Break-Even Strip */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 px-3 py-2 space-y-0.5 text-xs tabular-nums">
              <div className="font-bold text-slate-800 dark:text-slate-100">
                {t('trueAprBadge', {
                  apr: result.trueAprPct.toFixed(2),
                  taeg: result.effectiveTaegPct.toFixed(2),
                })}
              </div>
              {result.totalFees > 0 && result.breakEvenMonths !== null && (
                <div className="text-slate-500 dark:text-slate-400">
                  {t('breakEvenBadge', { months: result.breakEvenMonths.toFixed(1) })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT PANE: Verdict + 2x2 KPIs + Accelerated Payoff + Native SVG Dual Payoff Curve */}
        <div className="xl:col-span-7 min-w-0 flex flex-col gap-4">
          {/* Verdict Banner */}
          <div
            className={`rounded-2xl p-4 border flex items-start gap-3 shadow-sm ${
              verdictTone === 'emerald'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-100'
                : verdictTone === 'amber'
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800/70 text-amber-900 dark:text-amber-100'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-100'
            }`}
          >
            {verdictTone === 'emerald' ? (
              <CheckCircle2 size={20} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
            ) : verdictTone === 'amber' ? (
              <AlertTriangle size={20} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            ) : (
              <XCircle size={20} className="shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            )}
            <div className="space-y-0.5 min-w-0">
              <div className="text-sm font-extrabold">
                {result.hasNegativeAmortization
                  ? t('verdictNegAmortTitle')
                  : result.isStretchTrap
                    ? t('verdictTrapTitle')
                    : result.isViable
                      ? t('verdictViableTitle')
                      : t('verdictStayTitle')}
              </div>
              <p className="text-xs opacity-90 leading-relaxed">
                {result.hasNegativeAmortization
                  ? t('verdictNegAmortBody', { term: result.newTermMonths })
                  : result.isStretchTrap
                    ? t('verdictTrapBody', {
                        monthly: fmtMoney(result.monthlySavings, 2),
                        term: result.newTermMonths,
                        extra: fmtMoney(Math.abs(result.netTotalSavings), 2),
                      })
                    : result.isViable
                      ? t('verdictViableBody', {
                          net: fmtMoney(result.netTotalSavings, 2),
                          count: result.activeDebtCount,
                        })
                      : t('verdictStayBody', {
                          extra: fmtMoney(Math.abs(result.netTotalSavings), 2),
                        })}
              </p>
            </div>
          </div>

          {/* 2x2 Sidebar-Safe KPI Grid */}
          <div className="grid grid-cols-2 gap-3">
            {/* KPI 1: Net Interest & Fee Savings */}
            <div
              className={`min-w-0 rounded-2xl p-4 shadow-sm ${
                result.isViable
                  ? 'bg-blue-600 text-white'
                  : 'bg-rose-600 text-white'
              }`}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-white/85 truncate">
                {t('kpiNetSavings')}
              </div>
              <div className="text-xl sm:text-2xl font-black mt-1 tabular-nums truncate">
                {Number.isFinite(result.netTotalSavings)
                  ? `${result.netTotalSavings >= 0 ? '+' : '−'}${fmtMoney(Math.abs(result.netTotalSavings), 2)}`
                  : t('kpiNetSavingsNegAmort')}
              </div>
              <div className="text-[11px] text-white/85 mt-1 tabular-nums truncate">
                {Number.isFinite(result.currentTotalInterest)
                  ? t('kpiNetSavingsSub', {
                      cur: fmtMoney(result.currentTotalInterest, 0),
                      new: fmtMoney(result.newTotalFinancingCost, 0),
                    })
                  : t('kpiNeverCurrent')}
              </div>
            </div>

            {/* KPI 2: Monthly Cash-Flow Impact */}
            <div className="min-w-0 rounded-2xl p-4 bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 truncate">
                {t('kpiMonthlyDiff')}
              </div>
              <div
                className={`text-xl sm:text-2xl font-extrabold mt-1 tabular-nums truncate ${
                  result.monthlySavings >= 0
                    ? 'text-emerald-800 dark:text-emerald-200'
                    : 'text-rose-700 dark:text-rose-300'
                }`}
              >
                {result.monthlySavings >= 0 ? '−' : '+'}
                {fmtMoney(Math.abs(result.monthlySavings), 2)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 truncate">
                {result.monthlySavings >= 0 ? t('kpiYouSavePerMo') : t('kpiYouPayMorePerMo')}
              </div>
            </div>

            {/* KPI 3: New Monthly Payment */}
            <div className="min-w-0 rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                {t('kpiNewPayment')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums truncate">
                {fmtMoney(result.newMonthlyPayment, 2)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums truncate">
                {t('kpiNewPaymentSub', {
                  term: result.newTermMonths,
                  principal: fmtMoney(result.newLoanPrincipal, 0),
                })}
              </div>
            </div>

            {/* KPI 4: Payoff Timeline Change */}
            <div className="min-w-0 rounded-2xl p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                {t('kpiPayoffTime')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums truncate">
                {Number.isFinite(result.monthsSaved)
                  ? result.monthsSaved >= 0
                    ? t('kpiMonthsFaster', { months: result.monthsSaved })
                    : t('kpiMonthsLonger', { months: Math.abs(result.monthsSaved) })
                  : `${result.newTermMonths} mo`}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate tabular-nums">
                {Number.isFinite(result.currentLongestMonths)
                  ? `${result.currentLongestMonths} → ${result.newTermMonths} mo`
                  : t('kpiNeverCurrent')}
              </div>
            </div>
          </div>

          {/* Accelerated Payoff Callout */}
          {result.accelerated.enabled && result.accelerated.extraInterestSavedVsStandard > 10 && (
            <div className="rounded-2xl p-3.5 bg-indigo-50/80 dark:bg-indigo-950/35 border border-indigo-200 dark:border-indigo-800/70 flex items-start gap-2.5 text-indigo-900 dark:text-indigo-100">
              <Zap size={17} className="shrink-0 mt-0.5 text-indigo-600 dark:text-indigo-400" />
              <div className="space-y-0.5 text-xs min-w-0">
                <div className="font-extrabold">
                  {t('accelTitle', { budget: fmtMoney(result.accelerated.monthlyBudget, 2) })}
                </div>
                <p className="opacity-90 leading-relaxed">
                  {t('accelBody', {
                    savings: fmtMoney(result.monthlySavings, 2),
                    months: result.accelerated.monthsToPayoff,
                    extra: fmtMoney(result.accelerated.extraInterestSavedVsStandard, 2),
                  })}
                </p>
              </div>
            </div>
          )}

          {/* Full-Width Native SVG Dual Balance Decline Curve */}
          <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                {t('chartTitle')}
              </h4>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-rose-500 border-t border-dashed border-rose-500" />
                  {t('chartLegendCurrent')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
                  {t('chartLegendConsolidated')}
                </span>
              </div>
            </div>

            <div className="min-h-[20px] text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums flex flex-wrap items-center gap-x-4 gap-y-1">
              {hoveredPoint ? (
                <>
                  <span className="text-blue-700 dark:text-blue-400 font-bold">
                    {t('monthLabel', { m: hoveredPoint.month })}
                  </span>
                  <span className="text-rose-600 dark:text-rose-400">
                    {t('chartLegendCurrent')}: <strong>{fmtMoney(hoveredPoint.currentRemaining, 0)}</strong>
                  </span>
                  <span className="text-blue-700 dark:text-blue-300">
                    {t('chartLegendConsolidated')}: <strong>{fmtMoney(hoveredPoint.consolidatedRemaining, 0)}</strong>
                  </span>
                </>
              ) : (
                <span className="text-slate-400 dark:text-slate-500 font-normal">
                  {t('monthLabel', { m: 0 })}: {fmtMoney(result.totalCurrentBalance, 0)} →{' '}
                  {t('monthLabel', { m: result.newTermMonths })}: {fmtMoney(0, 0)}
                </span>
              )}
            </div>

            <div className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-52 select-none"
                role="img"
                aria-label={t('chartTitle')}
                onMouseLeave={() => setHoveredMonthIdx(null)}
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

                {consolidatedAreaPath && (
                  <path d={consolidatedAreaPath} className="fill-blue-600/15 dark:fill-blue-400/20" />
                )}
                {currentLinePath && (
                  <path
                    d={currentLinePath}
                    fill="none"
                    className="stroke-rose-500 dark:stroke-rose-400"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />
                )}
                {consolidatedLinePath && (
                  <path
                    d={consolidatedLinePath}
                    fill="none"
                    className="stroke-blue-600 dark:stroke-blue-400"
                    strokeWidth="2.6"
                  />
                )}

                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const m = Math.round(maxMonth * frac);
                  return (
                    <text
                      key={frac}
                      x={xPos(m)}
                      y={chartH - 8}
                      textAnchor="middle"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-semibold"
                    >
                      {m}m
                    </text>
                  );
                })}

                {hoveredPoint && (
                  <g>
                    <line
                      x1={xPos(hoveredPoint.month)}
                      x2={xPos(hoveredPoint.month)}
                      y1={padT}
                      y2={padT + plotH}
                      className="stroke-blue-400/70"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={xPos(hoveredPoint.month)}
                      cy={yPos(hoveredPoint.consolidatedRemaining)}
                      r="4.5"
                      className="fill-blue-600 stroke-white dark:stroke-slate-900"
                      strokeWidth="2"
                    />
                    <circle
                      cx={xPos(hoveredPoint.month)}
                      cy={yPos(hoveredPoint.currentRemaining)}
                      r="4"
                      className="fill-rose-500 stroke-white dark:stroke-slate-900"
                      strokeWidth="2"
                    />
                  </g>
                )}

                {curve.map((pt, idx) => {
                  const stripW = plotW / Math.max(1, curve.length);
                  const cx = xPos(pt.month);
                  return (
                    <rect
                      key={`hit-${pt.month}`}
                      x={Math.max(padL, cx - stripW / 2)}
                      y={padT}
                      width={Math.max(6, stripW)}
                      height={plotH}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredMonthIdx(idx)}
                    />
                  );
                })}
              </svg>
            </div>

            {/* Adaptive SVG #2: Total Repayment Cost Comparison Bar */}
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
              <svg viewBox="0 0 540 62" className="w-full h-16" role="img" aria-label={t('chartTitle')}>
                {(() => {
                  const maxCost = Math.max(1, result.currentTotalCost, result.newTotalRepayment);
                  const wCur = (Math.max(0, result.currentTotalCost) / maxCost) * 320;
                  const wNew = (Math.max(0, result.newTotalRepayment) / maxCost) * 320;
                  return (
                    <g>
                      <text x={2} y={18} className="fill-rose-700 dark:fill-rose-400 text-[10px] font-bold">
                        {t('chartLegendCurrent')}
                      </text>
                      <rect x={125} y={6} width={Math.max(4, wCur)} height={16} rx={4} className="fill-rose-500 dark:fill-rose-400" />
                      <text x={452} y={18} className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">
                        {fmtCompact(result.currentTotalCost)}
                      </text>
                      <text x={2} y={46} className="fill-blue-700 dark:fill-blue-400 text-[10px] font-bold">
                        {t('chartLegendConsolidated')}
                      </text>
                      <rect x={125} y={34} width={Math.max(4, wNew)} height={16} rx={4} className="fill-blue-600 dark:fill-blue-500" />
                      <text x={452} y={46} className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">
                        {fmtCompact(result.newTotalRepayment)}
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
                ? 'border-blue-600 text-blue-700 dark:text-blue-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Layers size={15} />
            {t('tabTerms')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'audit'
                ? 'border-blue-600 text-blue-700 dark:text-blue-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ClipboardList size={15} />
            {t('tabAudit')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'schedule'
                ? 'border-blue-600 text-blue-700 dark:text-blue-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Table2 size={15} />
            {t('tabSchedule')}
          </button>
        </div>

        <div className="p-4 sm:p-5">
          {/* TAB 1: 6-Term Stretch-Trap Matrix */}
          {activeTab === 'terms' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-bold">{t('colTerm')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colMonthly')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colMonthlyDiff')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colTotalCost')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colNetSavings')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colTrueApr')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-center">{t('colStatus')}</th>
                    <th className="py-2.5 pl-2.5 font-bold text-right print:hidden">{t('colAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {result.termMatrix.map((row) => {
                    const isCurrent = row.termMonths === result.newTermMonths;
                    return (
                      <tr
                        key={row.termMonths}
                        className={
                          isCurrent
                            ? 'bg-blue-50/70 dark:bg-blue-950/35'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }
                      >
                        <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-white whitespace-nowrap tabular-nums">
                          {row.termMonths} mo
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                          {fmtMoney(row.monthlyPayment, 2)}
                        </td>
                        <td
                          className={`py-2.5 px-2.5 text-right font-semibold tabular-nums whitespace-nowrap ${
                            row.monthlySavings >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {row.monthlySavings >= 0 ? '−' : '+'}
                          {fmtMoney(Math.abs(row.monthlySavings), 2)}
                        </td>
                        <td className="py-2.5 px-2.5 text-right text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                          {fmtMoney(row.totalFinancingCost, 2)}
                        </td>
                        <td
                          className={`py-2.5 px-2.5 text-right font-bold tabular-nums whitespace-nowrap ${
                            !Number.isFinite(row.netSavings) || row.netSavings >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {Number.isFinite(row.netSavings)
                            ? `${row.netSavings >= 0 ? '+' : '−'}${fmtMoney(Math.abs(row.netSavings), 2)}`
                            : t('statusSaves')}
                        </td>
                        <td className="py-2.5 px-2.5 text-right text-slate-600 dark:text-slate-300 tabular-nums">
                          {row.trueAprPct.toFixed(2)}%
                        </td>
                        <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              row.isStretchTrap
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                : row.isViable
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            }`}
                          >
                            {row.isStretchTrap
                              ? t('statusTrap')
                              : row.isViable
                                ? t('statusSaves')
                                : t('statusCostsMore')}
                          </span>
                        </td>
                        <td className="py-2.5 pl-2.5 text-right print:hidden">
                          <button
                            type="button"
                            onClick={() => setNewTermStr(String(row.termMonths))}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                              isCurrent
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white'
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

          {/* TAB 2: Debt-by-Debt Audit */}
          {activeTab === 'audit' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-bold">{t('auditColDebt')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('auditColBal')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('auditColApr')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('auditColPmt')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('auditColMonths')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('auditColInt')}</th>
                    <th className="py-2.5 pl-2.5 font-bold text-right">{t('auditColRec')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {result.debtAnalyses.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {d.name}
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {fmtMoney(d.balance, 2)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums font-semibold text-slate-700 dark:text-slate-200">
                        {d.aprPct.toFixed(2)}%
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {fmtMoney(d.monthlyPayment, 2)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {Number.isFinite(d.monthsCeil) ? `${d.monthsCeil} mo` : t('auditNever')}
                      </td>
                      <td className="py-2.5 px-2.5 text-right tabular-nums font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap">
                        {Number.isFinite(d.totalInterest) ? fmtMoney(d.totalInterest, 2) : '∞'}
                      </td>
                      <td className="py-2.5 pl-2.5 text-right whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            d.isNegativeAmortization
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                              : d.shouldExcludeLowerApr
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          }`}
                        >
                          {d.isNegativeAmortization
                            ? t('auditFixSpiral')
                            : d.shouldExcludeLowerApr
                              ? t('auditKeepSeparate')
                              : t('auditConsolidate')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: Consolidated Loan Amortization Schedule */}
          {activeTab === 'schedule' && (
            <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="sticky top-0 bg-white dark:bg-slate-900 z-10">
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-bold">{t('schedColMonth')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('schedColPayment')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('schedColPrincipal')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('schedColInterest')}</th>
                    <th className="py-2.5 pl-2.5 font-bold text-right">{t('schedColBalance')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {result.balanceCurve
                    .filter((pt) => pt.month >= 1 && pt.month <= result.newTermMonths)
                    .map((pt) => (
                      <tr key={`m-${pt.month}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2 pr-3 font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                          {pt.month}
                        </td>
                        <td className="py-2 px-2.5 text-right tabular-nums text-slate-700 dark:text-slate-200 whitespace-nowrap">
                          {fmtMoney(pt.consolidatedPayment, 2)}
                        </td>
                        <td className="py-2 px-2.5 text-right tabular-nums font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                          {fmtMoney(pt.consolidatedPrincipal, 2)}
                        </td>
                        <td className="py-2 px-2.5 text-right tabular-nums text-rose-600 dark:text-rose-400 whitespace-nowrap">
                          {fmtMoney(pt.consolidatedInterest, 2)}
                        </td>
                        <td className="py-2 pl-2.5 text-right tabular-nums font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {fmtMoney(pt.consolidatedRemaining, 2)}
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
