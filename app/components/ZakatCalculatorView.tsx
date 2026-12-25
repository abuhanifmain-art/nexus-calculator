"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  Coins,
  Gem,
  Wheat,
  Share2,
  Check,
  RotateCcw,
  Download,
  Sparkles,
  BarChart3,
  CheckCircle2,
  Info,
  Scale,
} from "lucide-react";
import type { CalculatorDef } from "@/lib/types";
import {
  ZAKAT_CURRENCIES,
  ZAKAT_PRESETS,
  calculateZakat,
  generateZakatCsv,
  type ZakatMode,
  type ZakatCurrencyCode,
  type NisabMetal,
  type NisabWeightStandard,
  type CalendarRateType,
  type IrrigationType,
  type ZakatPreset,
} from "@/lib/utils/zakatEngine";

interface ZakatCalculatorViewProps {
  calcDef?: CalculatorDef;
}

function toNum(v: string, fallback = 0): number {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

export function ZakatCalculatorView({ calcDef: _calcDef }: ZakatCalculatorViewProps) {
  const t = useTranslations("ZakatCalculator");
  const locale = useLocale();

  const initialPreset = useMemo<ZakatPreset>(() => {
    const l = locale.toLowerCase();
    if (l.startsWith("de")) return ZAKAT_PRESETS[1];
    if (l.startsWith("fr") || l.startsWith("es")) return ZAKAT_PRESETS[2];
    return ZAKAT_PRESETS[0];
  }, [locale]);

  const [mode, setMode] = useState<ZakatMode>("wealth");
  const [currency, setCurrency] = useState<ZakatCurrencyCode>(initialPreset.input.currency);
  const [nisabMetal, setNisabMetal] = useState<NisabMetal>(initialPreset.input.nisabMetal);
  const [nisabWeightStandard, setNisabWeightStandard] = useState<NisabWeightStandard>(
    initialPreset.input.nisabWeightStandard
  );
  const [calendarRateType, setCalendarRateType] = useState<CalendarRateType>(
    initialPreset.input.calendarRateType
  );
  const [goldPricePerGram, setGoldPricePerGram] = useState(
    String(initialPreset.input.goldPricePerGram)
  );
  const [silverPricePerGram, setSilverPricePerGram] = useState(
    String(initialPreset.input.silverPricePerGram)
  );

  // Wealth inputs
  const [cashAndBank, setCashAndBank] = useState(String(initialPreset.input.cashAndBank));
  const [receivables, setReceivables] = useState(String(initialPreset.input.receivables));
  const [gold24k, setGold24k] = useState(String(initialPreset.input.gold.k24));
  const [gold22k, setGold22k] = useState(String(initialPreset.input.gold.k22));
  const [gold21k, setGold21k] = useState(String(initialPreset.input.gold.k21));
  const [gold18k, setGold18k] = useState(String(initialPreset.input.gold.k18));
  const [gold14k, setGold14k] = useState(String(initialPreset.input.gold.k14));
  const [silverGrams, setSilverGrams] = useState(String(initialPreset.input.silverGrams));
  const [includePersonalJewelry, setIncludePersonalJewelry] = useState<boolean>(
    initialPreset.input.includePersonalJewelry
  );

  const [activeStocksAndCrypto, setActiveStocksAndCrypto] = useState(
    String(initialPreset.input.activeStocksAndCrypto)
  );
  const [longTermInvestments, setLongTermInvestments] = useState(
    String(initialPreset.input.longTermInvestments)
  );
  const [longTermZakatablePct, setLongTermZakatablePct] = useState(
    String(initialPreset.input.longTermZakatablePct)
  );
  const [rentalSavings, setRentalSavings] = useState(String(initialPreset.input.rentalSavings));
  const [businessCashAndInventory, setBusinessCashAndInventory] = useState(
    String(initialPreset.input.businessCashAndInventory)
  );
  const [immediateDebtsAndBills, setImmediateDebtsAndBills] = useState(
    String(initialPreset.input.immediateDebtsAndBills)
  );
  const [taxesAndDueInstallments, setTaxesAndDueInstallments] = useState(
    String(initialPreset.input.taxesAndDueInstallments)
  );

  // Mode 3: Agricultural Ushur
  const [harvestValue, setHarvestValue] = useState(String(initialPreset.input.harvestValue));
  const [irrigationType, setIrrigationType] = useState<IrrigationType>(
    initialPreset.input.irrigationType
  );
  const [copied, setCopied] = useState(false);

  // URL hydration once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    const m = p.get("m");
    if (m === "wealth" || m === "jewelry" || m === "ushur") setMode(m);
    const cur = p.get("cur") as ZakatCurrencyCode | null;
    if (cur && cur in ZAKAT_CURRENCIES) {
      setCurrency(cur);
      setGoldPricePerGram(String(ZAKAT_CURRENCIES[cur].defaultGoldPerGram));
      setSilverPricePerGram(String(ZAKAT_CURRENCIES[cur].defaultSilverPerGram));
    }
    if (p.get("gp") !== null) setGoldPricePerGram(p.get("gp")!);
    if (p.get("sp") !== null) setSilverPricePerGram(p.get("sp")!);
    const nm = p.get("nm");
    if (nm === "gold" || nm === "silver") setNisabMetal(nm);
    const nw = p.get("nw");
    if (nw === "classical" || nw === "hanafi") setNisabWeightStandard(nw);
    const cal = p.get("cal");
    if (cal === "lunar" || cal === "solar") setCalendarRateType(cal);
    if (p.get("cash") !== null) setCashAndBank(p.get("cash")!);
    if (p.get("g22") !== null) setGold22k(p.get("g22")!);
    if (p.get("g18") !== null) setGold18k(p.get("g18")!);
    if (p.get("stk") !== null) setActiveStocksAndCrypto(p.get("stk")!);
    if (p.get("lt") !== null) setLongTermInvestments(p.get("lt")!);
    if (p.get("deb") !== null) setImmediateDebtsAndBills(p.get("deb")!);
  }, []);

  const handleCurrencyChange = useCallback((nextCur: ZakatCurrencyCode) => {
    setCurrency(nextCur);
    setGoldPricePerGram(String(ZAKAT_CURRENCIES[nextCur].defaultGoldPerGram));
    setSilverPricePerGram(String(ZAKAT_CURRENCIES[nextCur].defaultSilverPerGram));
  }, []);

  const fmtCurrency = useCallback(
    (val: number, decimals = 2) => {
      const cfg = ZAKAT_CURRENCIES[currency];
      try {
        return new Intl.NumberFormat(locale, {
          style: "currency",
          currency: cfg.code,
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(val);
      } catch {
        return `${cfg.symbol}${val.toFixed(decimals)}`;
      }
    },
    [currency, locale]
  );

  const applyPreset = useCallback((preset: ZakatPreset) => {
    const inp = preset.input;
    setCurrency(inp.currency);
    setNisabMetal(inp.nisabMetal);
    setNisabWeightStandard(inp.nisabWeightStandard);
    setCalendarRateType(inp.calendarRateType);
    setGoldPricePerGram(String(inp.goldPricePerGram));
    setSilverPricePerGram(String(inp.silverPricePerGram));
    setCashAndBank(String(inp.cashAndBank));
    setReceivables(String(inp.receivables));
    setGold24k(String(inp.gold.k24));
    setGold22k(String(inp.gold.k22));
    setGold21k(String(inp.gold.k21));
    setGold18k(String(inp.gold.k18));
    setGold14k(String(inp.gold.k14));
    setSilverGrams(String(inp.silverGrams));
    setIncludePersonalJewelry(inp.includePersonalJewelry);
    setActiveStocksAndCrypto(String(inp.activeStocksAndCrypto));
    setLongTermInvestments(String(inp.longTermInvestments));
    setLongTermZakatablePct(String(inp.longTermZakatablePct));
    setRentalSavings(String(inp.rentalSavings));
    setBusinessCashAndInventory(String(inp.businessCashAndInventory));
    setImmediateDebtsAndBills(String(inp.immediateDebtsAndBills));
    setTaxesAndDueInstallments(String(inp.taxesAndDueInstallments));
    setHarvestValue(String(inp.harvestValue));
    setIrrigationType(inp.irrigationType);
  }, []);

  const handleReset = useCallback(() => {
    applyPreset(initialPreset);
  }, [applyPreset, initialPreset]);

  const zakatInput = useMemo(
    () => ({
      currency,
      nisabMetal,
      nisabWeightStandard,
      calendarRateType,
      goldPricePerGram: Math.max(0.01, toNum(goldPricePerGram, ZAKAT_CURRENCIES[currency].defaultGoldPerGram)),
      silverPricePerGram: Math.max(0.01, toNum(silverPricePerGram, ZAKAT_CURRENCIES[currency].defaultSilverPerGram)),
      cashAndBank: Math.max(0, toNum(cashAndBank, 0)),
      receivables: Math.max(0, toNum(receivables, 0)),
      gold: {
        k24: Math.max(0, toNum(gold24k, 0)),
        k22: Math.max(0, toNum(gold22k, 0)),
        k21: Math.max(0, toNum(gold21k, 0)),
        k18: Math.max(0, toNum(gold18k, 0)),
        k14: Math.max(0, toNum(gold14k, 0)),
      },
      silverGrams: Math.max(0, toNum(silverGrams, 0)),
      includePersonalJewelry,
      activeStocksAndCrypto: Math.max(0, toNum(activeStocksAndCrypto, 0)),
      longTermInvestments: Math.max(0, toNum(longTermInvestments, 0)),
      longTermZakatablePct: Math.max(0, Math.min(100, toNum(longTermZakatablePct, 25))),
      rentalSavings: Math.max(0, toNum(rentalSavings, 0)),
      businessCashAndInventory: Math.max(0, toNum(businessCashAndInventory, 0)),
      immediateDebtsAndBills: Math.max(0, toNum(immediateDebtsAndBills, 0)),
      taxesAndDueInstallments: Math.max(0, toNum(taxesAndDueInstallments, 0)),
      harvestValue: Math.max(0, toNum(harvestValue, 0)),
      irrigationType,
    }),
    [
      currency,
      nisabMetal,
      nisabWeightStandard,
      calendarRateType,
      goldPricePerGram,
      silverPricePerGram,
      cashAndBank,
      receivables,
      gold24k,
      gold22k,
      gold21k,
      gold18k,
      gold14k,
      silverGrams,
      includePersonalJewelry,
      activeStocksAndCrypto,
      longTermInvestments,
      longTermZakatablePct,
      rentalSavings,
      businessCashAndInventory,
      immediateDebtsAndBills,
      taxesAndDueInstallments,
      harvestValue,
      irrigationType,
    ]
  );

  const result = useMemo(() => calculateZakat(zakatInput), [zakatInput]);

  const handleShare = useCallback(async () => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams();
    p.set("m", mode);
    p.set("cur", currency);
    p.set("nm", nisabMetal);
    p.set("nw", nisabWeightStandard);
    p.set("cal", calendarRateType);
    p.set("gp", goldPricePerGram);
    p.set("sp", silverPricePerGram);
    p.set("cash", cashAndBank);
    if (toNum(gold22k, 0) > 0) p.set("g22", gold22k);
    if (toNum(gold18k, 0) > 0) p.set("g18", gold18k);
    if (toNum(activeStocksAndCrypto, 0) > 0) p.set("stk", activeStocksAndCrypto);
    if (toNum(longTermInvestments, 0) > 0) p.set("lt", longTermInvestments);
    if (toNum(immediateDebtsAndBills, 0) > 0) p.set("deb", immediateDebtsAndBills);
    const url = `${window.location.origin}${window.location.pathname}?${p.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.history.replaceState(null, "", `?${p.toString()}`);
    }
  }, [
    mode,
    currency,
    nisabMetal,
    nisabWeightStandard,
    calendarRateType,
    goldPricePerGram,
    silverPricePerGram,
    cashAndBank,
    gold22k,
    gold18k,
    activeStocksAndCrypto,
    longTermInvestments,
    immediateDebtsAndBills,
  ]);

  const handleExportCsv = useCallback(() => {
    const csv = generateZakatCsv(zakatInput, result, {
      category: t("csvCategory"),
      amount: t("csvAmount"),
      cash: t("barCash"),
      metals: t("barMetals"),
      investments: t("barInvestments"),
      business: t("barBusiness"),
      grossAssets: t("grossAssetsLabel"),
      liabilities: t("liabilitiesLabel"),
      netWealth: t("netWealthLabel"),
      nisabThreshold: t("nisabThresholdLabel"),
      wealthZakat: t("wealthZakatLabel"),
      ushur: t("ushurDueLabel"),
      totalZakat: t("grandTotalZakatLabel"),
    });
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `zakat-report-${currency.toLowerCase()}-2026.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [zakatInput, result, currency, t]);

  // SVG Chart 1: Asset Composition Stacked Bar
  const allocationBar = useMemo(() => {
    const total = Math.max(1, result.grossZakatableAssets);
    return {
      cashPct: (result.cashTotal / total) * 100,
      metalsPct: (result.metalsZakatableValue / total) * 100,
      invPct: (result.investmentsTotal / total) * 100,
      bizPct: (result.businessTotal / total) * 100,
    };
  }, [result]);

  // SVG Chart 2: Gross Assets vs Liabilities vs Net Wealth & Nisab Threshold Marker
  const nisabGauge = useMemo(() => {
    const maxVal = Math.max(1, result.grossZakatableAssets, result.activeNisabThreshold * 1.15);
    return {
      grossW: (result.grossZakatableAssets / maxVal) * 440,
      liabW: (result.totalDeductibleLiabilities / maxVal) * 440,
      netW: (result.netZakatableWealth / maxVal) * 440,
      nisabX: 140 + (result.activeNisabThreshold / maxVal) * 440,
    };
  }, [result]);

  const asnafPlan = useMemo(
    () => [
      { key: "asnafFuqara", pct: 40 },
      { key: "asnafMasakin", pct: 30 },
      { key: "asnafGharimin", pct: 15 },
      { key: "asnafSabil", pct: 10 },
      { key: "asnafOther", pct: 5 },
    ],
    []
  );

  const sym = ZAKAT_CURRENCIES[currency].symbol.trim();

  return (
    <div className="w-full space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
            {(
              [
                { id: "wealth" as const, label: t("modeWealth"), Icon: Coins },
                { id: "jewelry" as const, label: t("modeJewelry"), Icon: Gem },
                { id: "ushur" as const, label: t("modeUshur"), Icon: Wheat },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    active
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700/70 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="zakat-currency">
              {t("currencyLabel")}
            </label>
            <select
              id="zakat-currency"
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value as ZakatCurrencyCode)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {Object.values(ZAKAT_CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol.trim()})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copied ? t("copied") : t("shareLink")}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t("exportCsv")}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label={t("reset")}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("reset")}</span>
            </button>
          </div>
        </div>

        {/* Presets Row */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
            {t("presetsLabel")}:
          </span>
          {(
            [
              { preset: ZAKAT_PRESETS[0], label: t("presetUs") },
              { preset: ZAKAT_PRESETS[1], label: t("presetDe") },
              { preset: ZAKAT_PRESETS[2], label: t("presetFrEs") },
              { preset: ZAKAT_PRESETS[3], label: t("presetUkSilver") },
            ] as const
          ).map(({ preset, label }) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Inputs */}
        <div className="space-y-4 lg:col-span-5">
          {/* Card 1: Nisab Standards & Spot Prices */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="mb-3.5 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              {t("nisabSettingsTitle")}
            </h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "gold" as const, label: `${t("nisabGoldLabel")} (${result.goldNisabGrams}g)` },
                    { id: "silver" as const, label: `${t("nisabSilverLabel")} (${result.silverNisabGrams}g)` },
                  ] as const
                ).map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setNisabMetal(id)}
                    className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                      nisabMetal === id
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={nisabWeightStandard}
                  onChange={(e) => setNisabWeightStandard(e.target.value as NisabWeightStandard)}
                  aria-label={t("weightStandardLabel")}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <option value="classical">{t("stdClassical")}</option>
                  <option value="hanafi">{t("stdHanafi")}</option>
                </select>
                <select
                  value={calendarRateType}
                  onChange={(e) => setCalendarRateType(e.target.value as CalendarRateType)}
                  aria-label={t("calendarRateLabel")}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <option value="lunar">{t("rateLunar")}</option>
                  <option value="solar">{t("rateSolar")}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("goldSpotLabel")} ({sym}/g)
                  </label>
                  <input
                    type="number"
                    min={0.01}
                    step={0.5}
                    value={goldPricePerGram}
                    onChange={(e) => setGoldPricePerGram(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("silverSpotLabel")} ({sym}/g)
                  </label>
                  <input
                    type="number"
                    min={0.01}
                    step={0.05}
                    value={silverPricePerGram}
                    onChange={(e) => setSilverPricePerGram(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {mode === "wealth" && (
            <>
              {/* Card 2: Cash, Investments & Business */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <h2 className="mb-3.5 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                  {t("assetsTitle")}
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("cashAndBankLabel")} ({sym})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={cashAndBank}
                      onChange={(e) => setCashAndBank(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("receivablesLabel")} ({sym})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={receivables}
                      onChange={(e) => setReceivables(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("activeStocksLabel")} ({sym})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={activeStocksAndCrypto}
                      onChange={(e) => setActiveStocksAndCrypto(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("longTermInvLabel")} ({sym})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={longTermInvestments}
                      onChange={(e) => setLongTermInvestments(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("longTermProxyPctLabel")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={5}
                      value={longTermZakatablePct}
                      onChange={(e) => setLongTermZakatablePct(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("businessInventoryLabel")} ({sym})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={businessCashAndInventory}
                      onChange={(e) => setBusinessCashAndInventory(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("rentalSavingsLabel")} ({sym})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={rentalSavings}
                      onChange={(e) => setRentalSavings(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Card 3: Deductible Short-Term Liabilities */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                  {t("liabilitiesTitle")}
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("immediateDebtsLabel")} ({sym})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={immediateDebtsAndBills}
                      onChange={(e) => setImmediateDebtsAndBills(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("taxesDueLabel")} ({sym})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={taxesAndDueInstallments}
                      onChange={(e) => setTaxesAndDueInstallments(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
                <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {t("liabilitiesNote")}
                </p>
              </div>
            </>
          )}

          {mode === "jewelry" && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
              <h2 className="mb-3.5 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                {t("jewelryInputsTitle")}
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    24K (999 — 100%) (g)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={gold24k}
                    onChange={(e) => setGold24k(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    22K (916 — 91.7%) (g)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={gold22k}
                    onChange={(e) => setGold22k(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    21K (875 — 87.5%) (g)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={gold21k}
                    onChange={(e) => setGold21k(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    18K (750 — 75.0%) (g)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={gold18k}
                    onChange={(e) => setGold18k(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    14K (585 — 58.3%) (g)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={gold14k}
                    onChange={(e) => setGold14k(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("silverGramsLabel")} (g)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    value={silverGrams}
                    onChange={(e) => setSilverGrams(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={includePersonalJewelry}
                  onChange={(e) => setIncludePersonalJewelry(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>{t("includeJewelryToggle")}</span>
              </label>
            </div>
          )}

          {mode === "ushur" && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
              <h2 className="mb-3.5 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                {t("ushurInputsTitle")}
              </h2>
              <div className="space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("harvestValueLabel")} ({sym})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={harvestValue}
                    onChange={(e) => setHarvestValue(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("irrigationTypeLabel")}
                  </label>
                  <select
                    value={irrigationType}
                    onChange={(e) => setIrrigationType(e.target.value as IrrigationType)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="rain">{t("irrigRain")}</option>
                    <option value="irrigated">{t("irrigArtificial")}</option>
                    <option value="mixed">{t("irrigMixed")}</option>
                  </select>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {t("ushurNote")}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Live Summary, SVG Visuals & Breakdown */}
        <div className="space-y-5 lg:col-span-7">
          {/* Nisab Eligibility Banner */}
          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 ${
              result.meetsNisab
                ? "border-emerald-200 bg-emerald-50/90 dark:border-emerald-800/60 dark:bg-emerald-950/30"
                : "border-slate-200 bg-slate-50/90 dark:border-slate-700 dark:bg-slate-800/60"
            }`}
          >
            {result.meetsNisab ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />
            )}
            <div className="text-xs sm:text-sm">
              <p className="font-bold text-slate-900 dark:text-white">
                {result.meetsNisab ? t("nisabMetTitle") : t("nisabExemptTitle")}
              </p>
              <p className="mt-0.5 text-slate-700 dark:text-slate-300">
                {t("nisabThresholdLabel")}: <strong>{fmtCurrency(result.activeNisabThreshold)}</strong>{" "}
                ({nisabMetal === "gold" ? `${result.goldNisabGrams}g` : `${result.silverNisabGrams}g`})
              </p>
            </div>
          </div>

          {/* 4 Primary KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-emerald-300/80 bg-emerald-50/80 p-3.5 dark:border-emerald-800/60 dark:bg-emerald-950/40">
              <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                {t("grandTotalZakatLabel")}
              </p>
              <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                {fmtCurrency(result.grandTotalZakatDue)}
              </p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                {result.zakatRatePct.toFixed(result.zakatRatePct === 2.5 ? 1 : 4)}% •{" "}
                {fmtCurrency(result.monthlyInstallment)}/{t("monthShort")}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
              <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                {t("netWealthLabel")}
              </p>
              <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                {fmtCurrency(result.netZakatableWealth)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {t("grossAssetsLabel")}: {fmtCurrency(result.grossZakatableAssets, 0)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
              <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                {t("goldNisabCardLabel")}
              </p>
              <p className="mt-1 text-lg font-extrabold text-amber-700 dark:text-amber-400 sm:text-xl">
                {fmtCurrency(result.goldNisabThreshold, 0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {result.goldNisabGrams}g 24K
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
              <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                {t("silverNisabCardLabel")}
              </p>
              <p className="mt-1 text-lg font-extrabold text-slate-700 dark:text-slate-300 sm:text-xl">
                {fmtCurrency(result.silverNisabThreshold, 0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {result.silverNisabGrams}g 999
              </p>
            </div>
          </div>

          {/* SVG Chart 1: Zakatable Asset Allocation */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  <BarChart3 className="h-4 w-4 text-emerald-500" />
                  {t("chart1Title")}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t("chart1Subtitle")}</p>
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                  {t("barCash")} ({fmtCurrency(result.cashTotal, 0)})
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                  {t("barMetals")} ({fmtCurrency(result.metalsZakatableValue, 0)})
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
                  {t("barInvestments")} ({fmtCurrency(result.investmentsTotal, 0)})
                </span>
                {result.businessTotal > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-purple-500" />
                    {t("barBusiness")} ({fmtCurrency(result.businessTotal, 0)})
                  </span>
                )}
              </div>
            </div>
            <svg viewBox="0 0 640 44" className="h-auto w-full" role="img" aria-label={t("chart1Title")}>
              <rect x={0} y={8} width={Math.max(0, (allocationBar.cashPct / 100) * 640)} height={28} rx={5} fill="#10b981" />
              <rect
                x={(allocationBar.cashPct / 100) * 640}
                y={8}
                width={Math.max(0, (allocationBar.metalsPct / 100) * 640)}
                height={28}
                fill="#f59e0b"
              />
              <rect
                x={((allocationBar.cashPct + allocationBar.metalsPct) / 100) * 640}
                y={8}
                width={Math.max(0, (allocationBar.invPct / 100) * 640)}
                height={28}
                fill="#6366f1"
              />
              {allocationBar.bizPct > 0 && (
                <rect
                  x={((allocationBar.cashPct + allocationBar.metalsPct + allocationBar.invPct) / 100) * 640}
                  y={8}
                  width={Math.max(2, (allocationBar.bizPct / 100) * 640)}
                  height={28}
                  rx={4}
                  fill="#a855f7"
                />
              )}
            </svg>
          </div>

          {/* SVG Chart 2: Assets vs Liabilities vs Net Wealth & Nisab Marker */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <h3 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
              <Scale className="h-4 w-4 text-emerald-500" />
              {t("chart2Title")}
            </h3>
            <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">{t("chart2Subtitle")}</p>
            <svg viewBox="0 0 640 154" className="h-auto w-full" role="img" aria-label={t("chart2Title")}>
              {[
                { label: t("grossAssetsLabel"), w: nisabGauge.grossW, val: result.grossZakatableAssets, color: "#10b981", y: 14 },
                { label: t("liabilitiesLabel"), w: nisabGauge.liabW, val: result.totalDeductibleLiabilities, color: "#f43f5e", y: 58 },
                { label: t("netWealthLabel"), w: nisabGauge.netW, val: result.netZakatableWealth, color: "#6366f1", y: 102 },
              ].map((row) => (
                <g key={row.label}>
                  <text
                    x={132}
                    y={row.y + 18}
                    textAnchor="end"
                    className="fill-slate-700 text-[11px] font-semibold dark:fill-slate-200"
                  >
                    {row.label}
                  </text>
                  <rect x={140} y={row.y + 2} width={Math.max(3, row.w)} height={24} rx={5} fill={row.color} />
                  <text
                    x={140 + Math.max(3, row.w) + 8}
                    y={row.y + 18}
                    className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
                  >
                    {fmtCurrency(row.val, 0)}
                  </text>
                </g>
              ))}
              {/* Vertical Nisab threshold line */}
              <line
                x1={Math.min(585, nisabGauge.nisabX)}
                x2={Math.min(585, nisabGauge.nisabX)}
                y1={6}
                y2={138}
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="4 3"
              />
              <text
                x={Math.min(585, nisabGauge.nisabX)}
                y={150}
                textAnchor="middle"
                className="fill-amber-600 text-[10px] font-bold dark:fill-amber-400"
              >
                {t("nisabLineLabel")}: {fmtCurrency(result.activeNisabThreshold, 0)}
              </text>
            </svg>
          </div>

          {/* Mode-Specific Detail Table */}
          {mode === "jewelry" && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
              <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                {t("karatTableTitle")}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-2 pr-3 font-semibold">{t("colKarat")}</th>
                      <th className="py-2 pr-3 font-semibold">{t("colPurity")}</th>
                      <th className="py-2 pr-3 font-semibold">{t("colGrossG")}</th>
                      <th className="py-2 pr-3 font-semibold">{t("colPureG")}</th>
                      <th className="py-2 font-semibold">{t("colValue")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {result.karatBreakdown.map((r) => (
                      <tr key={r.karat} className="text-slate-700 dark:text-slate-200">
                        <td className="py-2 pr-3 font-bold uppercase">{r.karat.replace("k", "")}K</td>
                        <td className="py-2 pr-3">{r.purityPct.toFixed(1)}%</td>
                        <td className="py-2 pr-3">{r.grossGrams.toFixed(1)} g</td>
                        <td className="py-2 pr-3 font-semibold">{r.pureGrams.toFixed(2)} g</td>
                        <td className="py-2 font-bold">{fmtCurrency(r.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
                {t("hanafiDeltaNote")}: <strong>{fmtCurrency(result.hanafiMetalsDeltaZakat)}</strong>
              </p>
            </div>
          )}

          {mode === "ushur" && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
              <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("wealthZakatLabel")}
                  </p>
                  <p className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                    {fmtCurrency(result.wealthZakatDue)}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50/80 p-3 dark:bg-amber-950/30">
                  <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                    {t("ushurDueLabel")} ({result.ushurRatePct}%)
                  </p>
                  <p className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                    {fmtCurrency(result.ushurDue)}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50/80 p-3 dark:bg-emerald-950/30">
                  <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                    {t("grandTotalZakatLabel")}
                  </p>
                  <p className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                    {fmtCurrency(result.grandTotalZakatDue)}
                  </p>
                </div>
              </div>

              <h3 className="mb-2.5 text-sm font-bold text-slate-900 dark:text-white">
                {t("asnafTitle")}
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {asnafPlan.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {t(item.key)} ({item.pct}%)
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {fmtCurrency((result.grandTotalZakatDue * item.pct) / 100)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
