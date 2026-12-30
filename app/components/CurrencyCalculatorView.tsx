'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { CalculatorDef } from '@/lib/types';
import { useLocale, useTranslations } from 'next-intl';
import {
  ArrowLeftRight,
  RefreshCw,
  Copy,
  Check,
  Share2,
  Printer,
  Download,
  RotateCcw,
  AlertTriangle,
  Globe,
  ShieldAlert,
  Sparkles,
  Table2,
  Layers,
  Scale,
} from 'lucide-react';
import {
  FALLBACK_RATES,
  POPULAR_PAIRS,
  FX_CHANNEL_PRESETS,
  FxChannelPreset,
  getCrossRate,
  getCurrencySymbol,
  getCurrencyName,
  formatEditableAmount,
  formatExchangeRate,
  formatMoney,
  calculateFxConversion,
  convertUsdFeeToSource,
  buildChannelComparison,
  buildMultiCurrencyBoard,
  buildCheatSheetRows,
  sortCurrencyCodes,
  buildCurrencyCsv,
} from '@/lib/utils/currencyEngine';

interface CurrencyCalculatorViewProps {
  calcDef: CalculatorDef;
}

const FX_CACHE_KEY = 'nexus_fx_rates_v1';
const FX_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

interface CachedFxPayload {
  rates: Record<string, number>;
  timeLastUpdateUnix: number;
  fetchedAt: number;
}

type BottomTab = 'channels' | 'multi' | 'cheat';

function parsePositiveNumber(raw: string): number {
  if (!raw || !raw.trim()) return 0;
  const normalized = raw.replace(/,/g, '.');
  const num = Number(normalized);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

function getQuickAmountTiers(currencyCode: string, rates: Record<string, number>): number[] {
  const ratePerUsd = rates[currencyCode.toUpperCase()] ?? 1;
  if (ratePerUsd >= 5000) return [100000, 500000, 1000000, 5000000, 10000000];
  if (ratePerUsd >= 50) return [1000, 5000, 10000, 50000, 100000];
  return [100, 500, 1000, 2500, 5000];
}

export function CurrencyCalculatorView({ calcDef: _calcDef }: CurrencyCalculatorViewProps) {
  const locale = useLocale();
  const t = useTranslations('CurrencyCalculator');

  const isEuLocale = locale !== 'en';
  const defaultFrom = isEuLocale ? 'EUR' : 'USD';
  const defaultTo = isEuLocale ? 'USD' : 'EUR';

  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string>('');

  const [fromCurrency, setFromCurrency] = useState<string>(defaultFrom);
  const [toCurrency, setToCurrency] = useState<string>(defaultTo);
  const [editDirection, setEditDirection] = useState<'from' | 'to'>('from');
  const [rawInput, setRawInput] = useState<string>('1000');

  const [markupStr, setMarkupStr] = useState<string>('0');
  const [fixedFeeStr, setFixedFeeStr] = useState<string>('0');
  const [activeChannelId, setActiveChannelId] = useState<FxChannelPreset['id'] | 'custom'>('midMarket');

  const [activeTab, setActiveTab] = useState<BottomTab>('channels');
  const [copiedResult, setCopiedResult] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  const formatTimestamp = useCallback(
    (unixSeconds: number) => {
      try {
        const d = new Date(unixSeconds * 1000);
        return new Intl.DateTimeFormat(locale, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(d);
      } catch {
        return new Date(unixSeconds * 1000).toLocaleDateString();
      }
    },
    [locale]
  );

  const loadLiveRates = useCallback(
    async (forceRefresh = false) => {
      if (!forceRefresh && typeof window !== 'undefined') {
        try {
          const cachedRaw = window.localStorage.getItem(FX_CACHE_KEY);
          if (cachedRaw) {
            const parsed = JSON.parse(cachedRaw) as CachedFxPayload;
            if (
              parsed &&
              parsed.rates &&
              parsed.rates.USD &&
              parsed.rates.EUR &&
              Date.now() - parsed.fetchedAt < FX_CACHE_TTL_MS
            ) {
              setRates({ ...FALLBACK_RATES, ...parsed.rates });
              setIsLive(true);
              setFetchError('');
              setLastUpdated(formatTimestamp(parsed.timeLastUpdateUnix));
              return;
            }
          }
        } catch {
          // Ignore malformed localStorage cache
        }
      }

      setIsLoading(true);
      setFetchError('');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);

      try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD', {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (data && data.rates && typeof data.rates.EUR === 'number') {
          const merged = { ...FALLBACK_RATES, ...data.rates };
          const unixTs =
            typeof data.time_last_update_unix === 'number'
              ? data.time_last_update_unix
              : Math.floor(Date.now() / 1000);
          setRates(merged);
          setIsLive(true);
          setLastUpdated(formatTimestamp(unixTs));
          if (typeof window !== 'undefined') {
            try {
              const payload: CachedFxPayload = {
                rates: data.rates,
                timeLastUpdateUnix: unixTs,
                fetchedAt: Date.now(),
              };
              window.localStorage.setItem(FX_CACHE_KEY, JSON.stringify(payload));
            } catch {
              // Ignore storage quota errors
            }
          }
        } else {
          throw new Error('Unexpected API payload');
        }
      } catch {
        setIsLive(false);
        setFetchError(t('fetchError'));
        setLastUpdated(t('usingFallback'));
      } finally {
        clearTimeout(timer);
        setIsLoading(false);
      }
    },
    [formatTimestamp, t]
  );

  // Hydrate URL query params on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;

    const pFrom = params.get('from')?.toUpperCase();
    const pTo = params.get('to')?.toUpperCase();
    const pAmt = params.get('amt');
    const pMk = params.get('mk');
    const pFee = params.get('fee');

    if (pFrom && /^[A-Z]{3}$/.test(pFrom)) setFromCurrency(pFrom);
    if (pTo && /^[A-Z]{3}$/.test(pTo)) setToCurrency(pTo);
    if (pAmt && Number.isFinite(Number(pAmt)) && Number(pAmt) >= 0) {
      setEditDirection('from');
      setRawInput(pAmt);
    }
    if (pMk && Number.isFinite(Number(pMk)) && Number(pMk) >= 0) {
      setMarkupStr(pMk);
      setActiveChannelId('custom');
    }
    if (pFee && Number.isFinite(Number(pFee)) && Number(pFee) >= 0) {
      setFixedFeeStr(pFee);
      setActiveChannelId('custom');
    }
  }, []);

  useEffect(() => {
    loadLiveRates(false);
  }, [loadLiveRates]);

  const currencyCodes = useMemo(() => sortCurrencyCodes(Object.keys(rates)), [rates]);

  const currencyLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const code of currencyCodes) {
      const sym = getCurrencySymbol(code);
      const name = getCurrencyName(code, locale);
      map[code] = sym !== code ? `${code} (${sym}) — ${name}` : `${code} — ${name}`;
    }
    return map;
  }, [currencyCodes, locale]);

  const midRate = useMemo(
    () => getCrossRate(fromCurrency, toCurrency, rates),
    [fromCurrency, toCurrency, rates]
  );

  const numericFromAmount = useMemo(() => {
    const val = parsePositiveNumber(rawInput);
    if (editDirection === 'from') return val;
    return midRate > 0 ? val / midRate : 0;
  }, [rawInput, editDirection, midRate]);

  const fromInputValue = useMemo(() => {
    if (editDirection === 'from') return rawInput;
    if (!rawInput.trim()) return '';
    return formatEditableAmount(numericFromAmount, fromCurrency);
  }, [editDirection, rawInput, numericFromAmount, fromCurrency]);

  const toInputValue = useMemo(() => {
    if (editDirection === 'to') return rawInput;
    if (!rawInput.trim()) return '';
    return formatEditableAmount(numericFromAmount * midRate, toCurrency);
  }, [editDirection, rawInput, numericFromAmount, midRate, toCurrency]);

  const markupPct = useMemo(() => Math.min(parsePositiveNumber(markupStr), 99.9), [markupStr]);
  const fixedFee = useMemo(() => parsePositiveNumber(fixedFeeStr), [fixedFeeStr]);

  const conversion = useMemo(
    () =>
      calculateFxConversion({
        amount: numericFromAmount,
        fromCurrency,
        toCurrency,
        rates,
        markupPct,
        fixedFee,
      }),
    [numericFromAmount, fromCurrency, toCurrency, rates, markupPct, fixedFee]
  );

  const channelRows = useMemo(
    () => buildChannelComparison(numericFromAmount, fromCurrency, toCurrency, rates),
    [numericFromAmount, fromCurrency, toCurrency, rates]
  );

  const multiBoard = useMemo(
    () =>
      buildMultiCurrencyBoard(
        numericFromAmount,
        fromCurrency,
        toCurrency,
        rates,
        markupPct,
        fixedFee,
        locale
      ),
    [numericFromAmount, fromCurrency, toCurrency, rates, markupPct, fixedFee, locale]
  );

  const cheatSheet = useMemo(
    () => buildCheatSheetRows(fromCurrency, toCurrency, rates, markupPct),
    [fromCurrency, toCurrency, rates, markupPct]
  );

  const quickAmounts = useMemo(
    () => getQuickAmountTiers(fromCurrency, rates),
    [fromCurrency, rates]
  );

  const channelLabelMap: Record<FxChannelPreset['id'], string> = useMemo(
    () => ({
      midMarket: t('chMidMarket'),
      visaTravelCard: t('chVisaTravelCard'),
      digitalTransfer: t('chDigitalTransfer'),
      traditionalBank: t('chTraditionalBank'),
      airportKiosk: t('chAirportKiosk'),
      terminalDcc: t('chTerminalDcc'),
    }),
    [t]
  );

  // Visa comparison savings for DCC warning banner
  const visaRow = channelRows.find((c) => c.id === 'visaTravelCard');
  const savingsVsVisaSource = visaRow
    ? Math.max(0, conversion.totalCostSource - visaRow.totalCostSource)
    : 0;

  const handleFromAmountChange = (val: string) => {
    setEditDirection('from');
    setRawInput(val);
  };

  const handleToAmountChange = (val: string) => {
    setEditDirection('to');
    setRawInput(val);
  };

  const handleSwap = () => {
    const keepSourceAmt = fromInputValue || '1000';
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setEditDirection('from');
    setRawInput(keepSourceAmt);
  };

  const handleSelectPair = (from: string, to: string) => {
    setFromCurrency(from);
    setToCurrency(to);
    setEditDirection('from');
    if (!fromInputValue) setRawInput('1000');
  };

  const handleApplyChannel = (preset: FxChannelPreset) => {
    const scaledFee = convertUsdFeeToSource(preset.fixedFeeUsd, fromCurrency, rates);
    setMarkupStr(String(preset.markupPct));
    setFixedFeeStr(String(scaledFee));
    setActiveChannelId(preset.id);
  };

  const handleReset = () => {
    setFromCurrency(defaultFrom);
    setToCurrency(defaultTo);
    setEditDirection('from');
    setRawInput('1000');
    setMarkupStr('0');
    setFixedFeeStr('0');
    setActiveChannelId('midMarket');
  };

  const handleCopyResult = async () => {
    const text = t('copyTemplate', {
      fromAmt: formatMoney(conversion.amount, fromCurrency, locale, false),
      from: fromCurrency,
      toAmt: formatMoney(conversion.midMarketTarget, toCurrency, locale, false),
      to: toCurrency,
      rate: formatExchangeRate(conversion.midRate, locale),
      pct: conversion.effectiveFeePct.toFixed(2),
      netAmt: formatMoney(conversion.netTargetReceived, toCurrency, locale, false),
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedResult(true);
      setTimeout(() => setCopiedResult(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('amt', String(numericFromAmount));
    url.searchParams.set('from', fromCurrency);
    url.searchParams.set('to', toCurrency);
    if (markupPct > 0) url.searchParams.set('mk', String(markupPct));
    else url.searchParams.delete('mk');
    if (fixedFee > 0) url.searchParams.set('fee', String(fixedFee));
    else url.searchParams.delete('fee');

    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportCsv = () => {
    const csv = buildCurrencyCsv(
      conversion,
      channelRows,
      multiBoard,
      cheatSheet,
      channelLabelMap,
      lastUpdated || t('usingFallback')
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `fx-${fromCurrency.toLowerCase()}-to-${toCurrency.toLowerCase()}-report.csv`;
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  // Stacked SVG Bar Percentages
  const keepPct =
    conversion.midMarketTarget > 0
      ? Math.max(0, Math.min(100, (conversion.netTargetReceived / conversion.midMarketTarget) * 100))
      : 100;
  const fixedFeePctOfTotal =
    conversion.midMarketTarget > 0
      ? Math.max(0, Math.min(100 - keepPct, (conversion.fixedFeeCostTarget / conversion.midMarketTarget) * 100))
      : 0;
  const spreadPctOfTotal = Math.max(0, 100 - keepPct - fixedFeePctOfTotal);

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* Main Converter Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Status & Utility Toolbar */}
        <div className="px-4 py-3 sm:px-5 bg-slate-50/90 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold ${
                isLive
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70'
                  : 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              {isLive ? t('liveBadge') : t('fallbackBadge')}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {t('currenciesSupported', { count: currencyCodes.length })}
            </span>
            {lastUpdated && (
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">
                • {t('lastUpdated')}: {lastUpdated}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 print:hidden">
            <button
              type="button"
              onClick={() => loadLiveRates(true)}
              disabled={isLoading}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
              {t('refreshRates')}
            </button>
            <button
              type="button"
              onClick={handleCopyResult}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {copiedResult ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
              {copiedResult ? t('copiedResult') : t('copyResult')}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {copiedShare ? <Check size={13} className="text-emerald-600" /> : <Share2 size={13} />}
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
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              title={t('resetBtn')}
            >
              <RotateCcw size={13} />
              <span className="hidden sm:inline">{t('resetBtn')}</span>
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {fetchError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200 text-xs font-medium">
              <AlertTriangle size={15} className="shrink-0 mt-0.5" />
              <span>{fetchError}</span>
            </div>
          )}

          {/* Popular Pair Quick Pills */}
          <div className="flex flex-wrap items-center gap-1.5 print:hidden">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1">
              {t('popularPairs')}:
            </span>
            {POPULAR_PAIRS.map((pair) => {
              const isSelected = fromCurrency === pair.from && toCurrency === pair.to;
              return (
                <button
                  key={`${pair.from}-${pair.to}`}
                  type="button"
                  onClick={() => handleSelectPair(pair.from, pair.to)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all border ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300'
                  }`}
                >
                  {pair.from} → {pair.to}
                </button>
              );
            })}
          </div>

          {/* Bidirectional Converter Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 items-center">
            {/* FROM Box */}
            <div className="min-w-0 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 focus-within:border-emerald-500 dark:focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-500/15 transition-all overflow-hidden">
              <div className="px-3.5 pt-2.5 pb-1.5 border-b border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2">
                <label
                  htmlFor="fx-from-currency"
                  className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0"
                >
                  {t('fromLabel')}
                </label>
                <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 truncate">
                  {getCurrencyName(fromCurrency, locale)}
                </span>
              </div>
              <div className="px-3 py-2 border-b border-slate-200/70 dark:border-slate-700/70 bg-white/80 dark:bg-slate-900/60">
                <select
                  id="fx-from-currency"
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  className="w-full bg-transparent text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer truncate"
                >
                  {currencyCodes.map((code) => (
                    <option key={code} value={code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      {currencyLabels[code]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center px-3.5 py-3 bg-white dark:bg-slate-900">
                <span className="text-lg font-bold text-slate-400 dark:text-slate-500 mr-2 select-none shrink-0">
                  {getCurrencySymbol(fromCurrency)}
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  aria-label={t('fromLabel')}
                  value={fromInputValue}
                  onChange={(e) => handleFromAmountChange(e.target.value)}
                  placeholder="0"
                  className="w-full min-w-0 bg-transparent text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleSwap}
                aria-label={t('swap')}
                title={t('swap')}
                className="w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-500 dark:hover:text-slate-950 shadow-sm flex items-center justify-center transition-all active:scale-95"
              >
                <ArrowLeftRight size={19} />
              </button>
            </div>

            {/* TO Box */}
            <div className="min-w-0 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 focus-within:border-emerald-500 dark:focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-500/15 transition-all overflow-hidden">
              <div className="px-3.5 pt-2.5 pb-1.5 border-b border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2">
                <label
                  htmlFor="fx-to-currency"
                  className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0"
                >
                  {t('toLabel')}
                </label>
                <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 truncate">
                  {getCurrencyName(toCurrency, locale)}
                </span>
              </div>
              <div className="px-3 py-2 border-b border-slate-200/70 dark:border-slate-700/70 bg-white/80 dark:bg-slate-900/60">
                <select
                  id="fx-to-currency"
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  className="w-full bg-transparent text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer truncate"
                >
                  {currencyCodes.map((code) => (
                    <option key={code} value={code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      {currencyLabels[code]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center px-3.5 py-3 bg-white dark:bg-slate-900">
                <span className="text-lg font-bold text-slate-400 dark:text-slate-500 mr-2 select-none shrink-0">
                  {getCurrencySymbol(toCurrency)}
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  aria-label={t('toLabel')}
                  value={toInputValue}
                  onChange={(e) => handleToAmountChange(e.target.value)}
                  placeholder="0"
                  className="w-full min-w-0 bg-transparent text-2xl sm:text-3xl font-extrabold text-emerald-700 dark:text-emerald-400 outline-none tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Unit Rate + Inverse Rate + Quick Amount Bar */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-semibold tabular-nums">
                <Scale size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  1 {fromCurrency} ={' '}
                  <strong className="text-slate-900 dark:text-white">
                    {formatExchangeRate(conversion.midRate, locale)} {toCurrency}
                  </strong>
                </span>
              </div>
              <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">|</span>
              <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                {t('inverseRateMsg')}:{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  1 {toCurrency} = {formatExchangeRate(conversion.inverseMidRate, locale)} {fromCurrency}
                </strong>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 print:hidden">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-0.5">
                {t('quickAmounts')}:
              </span>
              {quickAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleFromAmountChange(String(amt))}
                  className={`px-2 py-0.5 rounded-md text-xs font-semibold tabular-nums border transition-colors ${
                    Math.abs(numericFromAmount - amt) < 1e-6
                      ? 'bg-slate-800 text-white border-slate-800 dark:bg-emerald-500 dark:text-slate-950 dark:border-emerald-500'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                  }`}
                >
                  {new Intl.NumberFormat(locale).format(amt)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Bank / Visa / DCC FX Fee Simulator & Real Payout Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
        {/* Left Pane: Fee Controls */}
        <div className="xl:col-span-5 min-w-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 shadow-sm">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              {t('feeSectionTitle')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('feeSectionSubtitle')}
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('presetLabel')}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {FX_CHANNEL_PRESETS.map((preset) => {
                const active = activeChannelId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyChannel(preset)}
                    className={`text-left px-2.5 py-2 rounded-xl border text-xs transition-all min-w-0 ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-500/20'
                        : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-400 dark:hover:border-emerald-600'
                    }`}
                  >
                    <div className="font-bold truncate">{channelLabelMap[preset.id]}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                      {preset.markupPct.toFixed(1)}%
                      {preset.fixedFeeUsd > 0
                        ? ` + ${formatMoney(convertUsdFeeToSource(preset.fixedFeeUsd, fromCurrency, rates), fromCurrency, locale)}`
                        : ''}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-3 pt-1">
            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor="fx-markup-pct"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {t('markupLabel')}
              </label>
              <div className="relative flex items-center">
                <input
                  id="fx-markup-pct"
                  type="number"
                  min="0"
                  max="50"
                  step="0.1"
                  value={markupStr}
                  onChange={(e) => {
                    setMarkupStr(e.target.value);
                    setActiveChannelId('custom');
                  }}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 pr-8 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
                <span className="absolute right-3 text-xs font-bold text-slate-400">%</span>
              </div>
            </div>

            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor="fx-fixed-fee"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {t('fixedFeeLabel', { currency: fromCurrency })}
              </label>
              <div className="relative flex items-center">
                <input
                  id="fx-fixed-fee"
                  type="number"
                  min="0"
                  step="1"
                  value={fixedFeeStr}
                  onChange={(e) => {
                    setFixedFeeStr(e.target.value);
                    setActiveChannelId('custom');
                  }}
                  className="w-full min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 pr-12 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
                <span className="absolute right-3 text-xs font-bold text-slate-400">
                  {fromCurrency}
                </span>
              </div>
            </div>
          </div>

          {/* High Markup / DCC Alert */}
          {conversion.effectiveFeePct >= 4 && savingsVsVisaSource > 0 && (
            <div className="rounded-xl p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2.5">
              <ShieldAlert size={16} className="shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <div className="space-y-0.5 min-w-0">
                <div className="font-bold">
                  {t('dccWarningTitle', { pct: conversion.effectiveFeePct.toFixed(2) })}
                </div>
                <p className="leading-relaxed">
                  {t('dccWarningBody', {
                    savings: formatMoney(savingsVsVisaSource, fromCurrency, locale, true),
                  })}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Pane: 2x2 KPI Grid + Full-Width Native SVG Visual Cost-Loss Bar */}
        <div className="xl:col-span-7 min-w-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-sm">
          {/* 2x2 Sidebar-Safe KPI Cards */}
          <div className="grid grid-cols-2 gap-3">
            {/* KPI 1: Mid-Market Value */}
            <div className="min-w-0 rounded-xl p-3.5 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 truncate">
                {t('kpiMidMarket')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums truncate">
                {formatMoney(conversion.midMarketTarget, toCurrency, locale, true)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                {t('kpiMidMarketSub')}
              </div>
            </div>

            {/* KPI 2: Net You Actually Receive */}
            <div className="min-w-0 rounded-xl p-3.5 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60">
              <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 truncate">
                {t('kpiNetReceived')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-blue-900 dark:text-blue-200 mt-1 tabular-nums truncate">
                {formatMoney(conversion.netTargetReceived, toCurrency, locale, true)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 truncate tabular-nums">
                {t('kpiAppliedRate', {
                  from: fromCurrency,
                  rate: formatExchangeRate(conversion.appliedRate, locale),
                  to: toCurrency,
                })}
              </div>
            </div>

            {/* KPI 3: Total FX & Fee Loss */}
            <div className="min-w-0 rounded-xl p-3.5 bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/60">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 truncate">
                {t('kpiTotalCost')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-rose-700 dark:text-rose-300 mt-1 tabular-nums truncate">
                {formatMoney(conversion.totalCostSource, fromCurrency, locale, true)}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 truncate tabular-nums">
                {t('kpiCostTargetSub', {
                  amount: formatMoney(conversion.totalCostTarget, toCurrency, locale, true),
                })}
              </div>
            </div>

            {/* KPI 4: Effective All-In Cost % */}
            <div className="min-w-0 rounded-xl p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 truncate">
                {t('kpiEffectiveFee')}
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                {conversion.effectiveFeePct.toFixed(2)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate tabular-nums">
                {t('kpiFeeSplit', {
                  fixed: formatMoney(conversion.fixedFeeSource, fromCurrency, locale),
                  spread: formatMoney(conversion.hiddenSpreadCostSource, fromCurrency, locale),
                })}
              </div>
            </div>
          </div>

          {/* Native SVG Stacked Visual Cost-Loss Bar */}
          <div className="rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
              <span>{t('costBarTitle')}</span>
              <span className="tabular-nums text-emerald-700 dark:text-emerald-400">
                {keepPct.toFixed(2)}% {t('barKeep')}
              </span>
            </div>

            <svg
              viewBox="0 0 1000 32"
              className="w-full h-7 rounded-lg overflow-hidden"
              role="img"
              aria-label={t('costBarTitle')}
            >
              <rect x="0" y="0" width="1000" height="32" className="fill-slate-200 dark:fill-slate-700" />
              <rect
                x="0"
                y="0"
                width={Math.max(0, keepPct * 10)}
                height="32"
                className="fill-emerald-500 dark:fill-emerald-500"
              />
              {fixedFeePctOfTotal > 0 && (
                <rect
                  x={keepPct * 10}
                  y="0"
                  width={Math.max(2, fixedFeePctOfTotal * 10)}
                  height="32"
                  className="fill-amber-500"
                />
              )}
              {spreadPctOfTotal > 0 && (
                <rect
                  x={(keepPct + fixedFeePctOfTotal) * 10}
                  y="0"
                  width={Math.max(2, spreadPctOfTotal * 10)}
                  height="32"
                  className="fill-rose-500"
                />
              )}
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                {t('barKeep')}: {keepPct.toFixed(2)}%
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
                {t('barFixedFee')}: {formatMoney(conversion.fixedFeeSource, fromCurrency, locale)} ({fixedFeePctOfTotal.toFixed(2)}%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
                {t('barSpread')}: {formatMoney(conversion.hiddenSpreadCostSource, fromCurrency, locale)} ({spreadPctOfTotal.toFixed(2)}%)
              </span>
            </div>

            {/* Adaptive SVG #2: Channel Net Payout Comparison Bars */}
            {channelRows.length > 0 && (
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                <svg
                  viewBox="0 0 540 132"
                  className="w-full h-32"
                  role="img"
                  aria-label={t('feeSectionTitle')}
                >
                  {(() => {
                    const maxPayout = Math.max(1, ...channelRows.map((c) => c.netTargetReceived));
                    return channelRows.slice(0, 5).map((row, idx) => {
                      const y = 6 + idx * 25;
                      const w = (Math.max(0, row.netTargetReceived) / maxPayout) * 280;
                      const fillCls =
                        idx === 0
                          ? 'fill-emerald-600 dark:fill-emerald-500'
                          : idx === 1
                          ? 'fill-blue-600 dark:fill-blue-500'
                          : idx === 2
                          ? 'fill-indigo-600 dark:fill-indigo-500'
                          : idx === 3
                          ? 'fill-amber-500 dark:fill-amber-400'
                          : 'fill-rose-500 dark:fill-rose-400';
                      return (
                        <g key={row.id}>
                          <text x={2} y={y + 13} className="fill-slate-700 dark:fill-slate-300 text-[10px] font-semibold">
                            {(channelLabelMap[row.id] || row.id).slice(0, 18)}
                          </text>
                          <rect x={145} y={y + 2} width={Math.max(4, w)} height={15} rx={3} className={fillCls} />
                          <text x={432} y={y + 13} className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
                            {formatMoney(row.netTargetReceived, toCurrency, locale, true)}
                          </text>
                        </g>
                      );
                    });
                  })()}
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Interactive Analytics Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 px-3 pt-2.5 gap-1.5 print:hidden">
          <button
            type="button"
            onClick={() => setActiveTab('channels')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'channels'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Layers size={15} />
            {t('tabChannels')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('multi')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'multi'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Globe size={15} />
            {t('tabMultiCurrency')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cheat')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-colors ${
              activeTab === 'cheat'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Table2 size={15} />
            {t('tabCheatSheet')}
          </button>
        </div>

        <div className="p-4 sm:p-5">
          {/* TAB 1: 6-Channel Comparison Matrix */}
          {activeTab === 'channels' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-bold">{t('colChannel')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colMarkup')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colFixedFee')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colAppliedRate')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colNetReceived')}</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">{t('colTotalCost')}</th>
                    <th className="py-2.5 pl-2.5 font-bold text-right print:hidden">{t('colAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {channelRows.map((row) => {
                    const isSelected = activeChannelId === row.id;
                    const presetObj = FX_CHANNEL_PRESETS.find((p) => p.id === row.id)!;
                    return (
                      <tr
                        key={row.id}
                        className={`transition-colors ${
                          isSelected
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-2.5 pr-3 font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                          {channelLabelMap[row.id]}
                        </td>
                        <td className="py-2.5 px-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                          {row.markupPct.toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {formatMoney(row.fixedFeeSource, fromCurrency, locale)}
                        </td>
                        <td className="py-2.5 px-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                          {formatExchangeRate(row.appliedRate, locale)}
                        </td>
                        <td className="py-2.5 px-2.5 text-right tabular-nums font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {formatMoney(row.netTargetReceived, toCurrency, locale, true)}
                        </td>
                        <td
                          className={`py-2.5 px-2.5 text-right tabular-nums font-semibold whitespace-nowrap ${
                            row.effectiveFeePct === 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : row.effectiveFeePct >= 4
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {formatMoney(row.totalCostSource, fromCurrency, locale)}{' '}
                          <span className="text-[11px] opacity-80">
                            ({row.effectiveFeePct.toFixed(2)}%)
                          </span>
                        </td>
                        <td className="py-2.5 pl-2.5 text-right print:hidden">
                          <button
                            type="button"
                            onClick={() => handleApplyChannel(presetObj)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                              isSelected
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white'
                            }`}
                          >
                            {isSelected ? t('activeBtn') : t('applyBtn')}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 2: Multi-Currency Simultaneous Board (8 Majors) */}
          {activeTab === 'multi' && (
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('multiTitle')}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('multiSubtitle', {
                    amount: formatMoney(numericFromAmount, fromCurrency, locale, true),
                  })}
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-4 gap-3">
                {multiBoard.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setToCurrency(item.code)}
                    className={`min-w-0 text-left rounded-xl p-3.5 border transition-all ${
                      item.isActiveTarget
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                        {item.code}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                          item.isActiveTarget
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {item.isActiveTarget ? t('multiActiveTag') : t('multiSwitchHint')}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {item.name}
                    </div>
                    <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-2 tabular-nums truncate">
                      {formatMoney(item.convertedMid, item.code, locale, false)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 truncate">
                      1 {fromCurrency} = {formatExchangeRate(item.midRate, locale)} {item.code}
                    </div>
                    {(markupPct > 0 || fixedFee > 0) && (
                      <div className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 tabular-nums mt-1 truncate">
                        {t('multiAfterFees', {
                          amount: formatMoney(item.convertedNet, item.code, locale, false),
                        })}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Quick Travel & Invoice Cheat-Sheet */}
          {activeTab === 'cheat' && (
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t('cheatTitle')}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t('cheatSubtitle')}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Forward table */}
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <th className="py-2 px-3 text-left font-bold">
                          {t('cheatForwardHeader', { from: fromCurrency, to: toCurrency })}
                        </th>
                        <th className="py-2 px-3 text-right font-bold">{t('cheatMidCol')}</th>
                        {markupPct > 0 && (
                          <th className="py-2 px-3 text-right font-bold">
                            {t('cheatAfterMarkupCol', { pct: markupPct.toFixed(1) })}
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {cheatSheet.map((row) => (
                        <tr
                          key={`fwd-${row.sourceAmount}`}
                          onClick={() => handleFromAmountChange(String(row.sourceAmount))}
                          className="cursor-pointer hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30 transition-colors"
                        >
                          <td className="py-2 px-3 font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                            {formatMoney(row.sourceAmount, fromCurrency, locale, true)}
                          </td>
                          <td className="py-2 px-3 text-right font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                            {formatMoney(row.midTarget, toCurrency, locale, true)}
                          </td>
                          {markupPct > 0 && (
                            <td className="py-2 px-3 text-right text-slate-600 dark:text-slate-300 tabular-nums">
                              {formatMoney(row.netTarget, toCurrency, locale, true)}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Reverse table */}
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <th className="py-2 px-3 text-left font-bold">
                          {t('cheatReverseHeader', { from: fromCurrency, to: toCurrency })}
                        </th>
                        <th className="py-2 px-3 text-right font-bold">{t('cheatMidCol')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {cheatSheet.map((row) => (
                        <tr
                          key={`rev-${row.reverseSourceAmount}`}
                          onClick={() => handleToAmountChange(String(row.reverseSourceAmount))}
                          className="cursor-pointer hover:bg-blue-50/60 dark:hover:bg-blue-950/30 transition-colors"
                        >
                          <td className="py-2 px-3 font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                            {formatMoney(row.reverseSourceAmount, toCurrency, locale, true)}
                          </td>
                          <td className="py-2 px-3 text-right font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                            {formatMoney(row.reverseMidTarget, fromCurrency, locale, true)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subtle Rate Disclosure Footer */}
      <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed px-1">
        {t('rateSourceNote')}
      </p>
    </div>
  );
}
