"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  Users,
  Share2,
  Printer,
  Download,
  Globe,
  Coins,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Plus,
  Trash2,
  RotateCcw,
  Receipt,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  calculateTipSplit,
  parseTipQueryParams,
  buildGroupSplitShareText,
  generateTipCsv,
  formatMoney,
  TIP_CURRENCIES,
  REGIONAL_TIP_CUSTOMS,
  type SplitMode,
  type TaxMode,
  type TipBasis,
  type AmountOrPercent,
  type DiscountTiming,
  type RoundTarget,
  type RoundDirection,
  type DinerEntry,
} from "@/lib/utils/tipEngine";

interface TipCalculatorViewProps {
  calcDef?: CalculatorDef;
  locale?: string;
}

interface DinerDraft {
  id: string;
  name: string;
  amountStr: string;
}

const CHART_STYLES = [
  { strokeClass: "text-emerald-600 dark:text-emerald-400", fillClass: "fill-emerald-600 dark:fill-emerald-400", dotClass: "bg-emerald-600 dark:bg-emerald-400" },
  { strokeClass: "text-sky-500 dark:text-sky-400", fillClass: "fill-sky-500 dark:fill-sky-400", dotClass: "bg-sky-500 dark:bg-sky-400" },
  { strokeClass: "text-indigo-500 dark:text-indigo-400", fillClass: "fill-indigo-500 dark:fill-indigo-400", dotClass: "bg-indigo-500 dark:bg-indigo-400" },
  { strokeClass: "text-amber-500 dark:text-amber-400", fillClass: "fill-amber-500 dark:fill-amber-400", dotClass: "bg-amber-500 dark:bg-amber-400" },
];

function parseSafeNumber(raw: string): number {
  const cleaned = raw.replace(/,/g, "").trim();
  if (cleaned === "" || cleaned === ".") return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function getLocaleDefaults(locale: string) {
  if (locale === "de") return { country: "DE", currency: "EUR", tip: 10 };
  if (locale === "fr") return { country: "FR", currency: "EUR", tip: 10 };
  if (locale === "es") return { country: "ES", currency: "EUR", tip: 10 };
  return { country: "US", currency: "USD", tip: 18 };
}

const INITIAL_DINERS: DinerDraft[] = [
  { id: "d1", name: "Alex", amountStr: "42" },
  { id: "d2", name: "Sam", amountStr: "28" },
  { id: "d3", name: "Jordan", amountStr: "54" },
];

export function TipCalculatorView({ locale: propLocale }: TipCalculatorViewProps) {
  const hookLocale = useLocale();
  const locale = hookLocale || propLocale || "en";
  const t = useTranslations("TipCalculator");
  const defaults = useMemo(() => getLocaleDefaults(locale), [locale]);

  // Core Mode & Parameters
  const [mode, setMode] = useState<SplitMode>("even");
  const [billStr, setBillStr] = useState<string>("100");
  const [currency, setCurrency] = useState<string>(defaults.currency);
  const [tipStr, setTipStr] = useState<string>(String(defaults.tip));
  const [peopleStr, setPeopleStr] = useState<string>("2");

  // Itemized Mode State
  const [diners, setDiners] = useState<DinerDraft[]>(INITIAL_DINERS);
  const [sharedStr, setSharedStr] = useState<string>("24");

  // Smart Rounding State
  const [roundTarget, setRoundTarget] = useState<RoundTarget>("none");
  const [roundDirection, setRoundDirection] = useState<RoundDirection>("up");

  // Advanced Tax / Discount / Service Charge State
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [taxStr, setTaxStr] = useState<string>("0");
  const [taxMode, setTaxMode] = useState<TaxMode>("excluded");
  const [tipBasis, setTipBasis] = useState<TipBasis>("pre-tax");
  const [discountStr, setDiscountStr] = useState<string>("0");
  const [discountType, setDiscountType] = useState<AmountOrPercent>("percent");
  const [discountTiming, setDiscountTiming] = useState<DiscountTiming>("after-tip");
  const [serviceStr, setServiceStr] = useState<string>("0");
  const [serviceType, setServiceType] = useState<AmountOrPercent>("percent");

  // Regional Customs
  const [selectedCountry, setSelectedCountry] = useState<string>(defaults.country);

  // Feedback
  const [notification, setNotification] = useState<string | null>(null);
  const [copiedSplit, setCopiedSplit] = useState<boolean>(false);
  const [isClient, setIsClient] = useState<boolean>(false);

  const showToast = useCallback((msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2800);
  }, []);

  // Hydrate universal query params (?bill= / ?bill_amount=, ?tip= / ?tip_percent=, ?people= / ?split_count=)
  useEffect(() => {
    setIsClient(true);
    if (typeof window === "undefined" || !window.location.search) return;
    const hydrated = parseTipQueryParams(window.location.search);
    if (hydrated.billAmount !== undefined) setBillStr(String(hydrated.billAmount));
    if (hydrated.numberOfPeople !== undefined) setPeopleStr(String(hydrated.numberOfPeople));
    if (hydrated.taxRate !== undefined) {
      setTaxStr(String(hydrated.taxRate));
      if (hydrated.taxRate > 0) setShowAdvanced(true);
    }
    if (hydrated.currencyCode) setCurrency(hydrated.currencyCode);
    if (hydrated.countryCode) {
      setSelectedCountry(hydrated.countryCode);
      const region = REGIONAL_TIP_CUSTOMS.find((r) => r.code === hydrated.countryCode);
      if (region && hydrated.tipPercentage === undefined) {
        setTipStr(String(region.defaultTip));
      }
    }
    if (hydrated.tipPercentage !== undefined) setTipStr(String(hydrated.tipPercentage));
  }, []);

  const currentCurrencySymbol = useMemo(() => {
    return TIP_CURRENCIES.find((c) => c.code === currency)?.symbol || "$";
  }, [currency]);

  const activeRegion = useMemo(() => {
    return REGIONAL_TIP_CUSTOMS.find((r) => r.code === selectedCountry) || REGIONAL_TIP_CUSTOMS[0];
  }, [selectedCountry]);

  const tipPercentageNum = parseSafeNumber(tipStr);
  const peopleCountNum = Math.max(1, Math.min(100, Math.floor(parseSafeNumber(peopleStr)) || 1));

  const parsedDiners: DinerEntry[] = useMemo(
    () =>
      diners.map((d) => ({
        id: d.id,
        name: d.name,
        amount: parseSafeNumber(d.amountStr),
      })),
    [diners]
  );

  // Real-time Calculation Engine
  const calc = useMemo(
    () =>
      calculateTipSplit({
        mode,
        billAmount: parseSafeNumber(billStr),
        numberOfPeople: peopleCountNum,
        diners: parsedDiners,
        sharedAmount: parseSafeNumber(sharedStr),
        tipPercentage: tipPercentageNum,
        taxRate: parseSafeNumber(taxStr),
        taxMode,
        tipBasis,
        discountValue: parseSafeNumber(discountStr),
        discountType,
        discountTiming,
        serviceChargeValue: parseSafeNumber(serviceStr),
        serviceChargeType: serviceType,
        roundTarget,
        roundDirection,
      }),
    [
      mode,
      billStr,
      peopleCountNum,
      parsedDiners,
      sharedStr,
      tipPercentageNum,
      taxStr,
      taxMode,
      tipBasis,
      discountStr,
      discountType,
      discountTiming,
      serviceStr,
      serviceType,
      roundTarget,
      roundDirection,
    ]
  );

  const serviceBadge = useMemo(() => {
    if (tipPercentageNum <= 5) return { text: t("servicePoor"), cls: "bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100" };
    if (tipPercentageNum <= 10) return { text: t("serviceAverage"), cls: "bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300" };
    if (tipPercentageNum <= 15) return { text: t("serviceGood"), cls: "bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300" };
    if (tipPercentageNum <= 19) return { text: t("serviceGreat"), cls: "bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300" };
    if (tipPercentageNum <= 25) return { text: t("serviceExcellent"), cls: "bg-emerald-700 dark:bg-emerald-600 text-white" };
    return { text: t("serviceExceptional"), cls: "bg-indigo-600 text-white" };
  }, [tipPercentageNum, t]);

  const handleCountryChange = (code: string) => {
    setSelectedCountry(code);
    const region = REGIONAL_TIP_CUSTOMS.find((r) => r.code === code);
    if (region) {
      setTipStr(String(region.defaultTip));
      setCurrency(region.currencyCode);
    }
  };

  const handleAddDiner = () => {
    if (diners.length >= 25) return;
    setDiners((prev) => [
      ...prev,
      { id: `d-${Date.now()}-${prev.length}`, name: `Guest ${prev.length + 1}`, amountStr: "25" },
    ]);
  };

  const handleUpdateDiner = (id: string, field: "name" | "amountStr", val: string) => {
    setDiners((prev) => prev.map((d) => (d.id === id ? { ...d, [field]: val } : d)));
  };

  const handleRemoveDiner = (id: string) => {
    if (diners.length <= 1) return;
    setDiners((prev) => prev.filter((d) => d.id !== id));
  };

  const handleReset = () => {
    setBillStr("100");
    setTipStr(String(defaults.tip));
    setPeopleStr("2");
    setCurrency(defaults.currency);
    setSelectedCountry(defaults.country);
    setDiners(INITIAL_DINERS);
    setSharedStr("24");
    setRoundTarget("none");
    setRoundDirection("up");
    setTaxStr("0");
    setTaxMode("excluded");
    setTipBasis("pre-tax");
    setDiscountStr("0");
    setDiscountType("percent");
    setDiscountTiming("after-tip");
    setServiceStr("0");
    setServiceType("percent");
  };

  const handleCopyGroupSplit = async () => {
    const text = buildGroupSplitShareText(calc, currentCurrencySymbol, mode);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSplit(true);
      showToast(t("notifCopiedSplit"));
      setTimeout(() => setCopiedSplit(false), 2200);
    } catch {
      // clipboard denied
    }
  };

  const handleShareLink = async () => {
    if (typeof window === "undefined") return;
    const baseUrl = window.location.origin + window.location.pathname;
    const q = new URLSearchParams({
      bill: String(calc.rawInputBill.toFixed(2)),
      tip: String(tipPercentageNum),
      people: String(calc.peopleCount),
      curr: currency,
      country: selectedCountry,
    });
    if (parseSafeNumber(taxStr) > 0) q.set("tax", taxStr);
    try {
      await navigator.clipboard.writeText(`${baseUrl}?${q.toString()}`);
      showToast(t("notifCopiedLink"));
    } catch {
      // clipboard denied
    }
  };

  const handleExportCsv = () => {
    const csv = generateTipCsv(calc, currentCurrencySymbol, mode);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus-tip-split-${mode}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(t("notifCsv"));
  };

  const chartData = useMemo(() => {
    const raw = [
      { name: t("chartBase"), value: Number(calc.netPreTaxSubtotal.toFixed(2)), ...CHART_STYLES[0] },
      { name: t("chartTax"), value: Number(calc.taxAmt.toFixed(2)), ...CHART_STYLES[1] },
      { name: t("chartService"), value: Number(calc.serviceChargeAmt.toFixed(2)), ...CHART_STYLES[2] },
      { name: t("chartTip"), value: Number(calc.tipAmt.toFixed(2)), ...CHART_STYLES[3] },
    ].filter((d) => d.value > 0);
    const total = raw.reduce((sum, d) => sum + d.value, 0) || 1;
    const radius = 54;
    const circ = 2 * Math.PI * radius;
    return raw.map((d, idx) => {
      const pct = (d.value / total) * 100;
      const dash = (d.value / total) * circ;
      const offset = raw.slice(0, idx).reduce((acc, prev) => acc + (prev.value / total) * circ, 0);
      const startPct = raw.slice(0, idx).reduce((acc, prev) => acc + (prev.value / total) * 100, 0);
      return { ...d, pct, dash, offset, startPct, circ, radius };
    });
  }, [calc, t]);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl bg-emerald-600 text-white text-xs sm:text-sm font-semibold"
        >
          <CheckCircle2 size={18} className="shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Studio Header & Mode Switcher */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {t("studioTitle")}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t("studioSubtitle")}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedCountry}
              onChange={(e) => handleCountryChange(e.target.value)}
              aria-label={t("countryLabel")}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold py-1.5 px-2.5 rounded-xl text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#518231]"
            >
              {REGIONAL_TIP_CUSTOMS.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.name[locale] || r.name.en} ({r.defaultTip}%)
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t("resetBtn")}</span>
            </button>
          </div>
        </div>

        {/* 2 Mode Tabs: Even Split vs Itemized / Uneven Split */}
        <div className="grid grid-cols-2 gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "even"}
            onClick={() => setMode("even")}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
              mode === "even"
                ? "bg-emerald-700 dark:bg-emerald-600 text-white border-emerald-700 dark:border-emerald-600 shadow-sm"
                : "bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-600/60"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{t("tabEven")}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "itemized"}
            onClick={() => setMode("itemized")}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
              mode === "itemized"
                ? "bg-emerald-700 dark:bg-emerald-600 text-white border-emerald-700 dark:border-emerald-600 shadow-sm"
                : "bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-600/60"
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>{t("tabItemized")}</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT COLUMN: Controls */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-sm space-y-6">
            {mode === "even" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Bill Amount */}
                <div className="space-y-1.5">
                  <label htmlFor="tip-bill-amount" className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                    {t("billAmount")}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-sm">
                      {currentCurrencySymbol}
                    </span>
                    <input
                      id="tip-bill-amount"
                      name="bill_amount"
                      type="number"
                      min={0}
                      step="0.01"
                      value={billStr}
                      onChange={(e) => setBillStr(e.target.value)}
                      className="block w-full pl-9 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#518231] text-base font-extrabold text-slate-900 dark:text-white"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Currency */}
                <div className="space-y-1.5">
                  <label htmlFor="tip-currency" className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                    {t("currency")}
                  </label>
                  <select
                    id="tip-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="block w-full px-3.5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#518231] text-sm font-semibold text-slate-800 dark:text-slate-100"
                  >
                    {TIP_CURRENCIES.map((curr) => (
                      <option key={curr.code} value={curr.code}>
                        {curr.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              /* ITEMIZED / UNEVEN SPLIT INPUTS */
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    {t("dinersHeading")} ({diners.length})
                  </h3>
                  <div className="flex items-center gap-2">
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      aria-label={t("currency")}
                      className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950 text-xs font-bold text-slate-700 dark:text-slate-200"
                    >
                      {TIP_CURRENCIES.map((curr) => (
                        <option key={curr.code} value={curr.code}>
                          {curr.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddDiner}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t("addDiner")}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {diners.map((d, idx) => (
                    <div key={d.id} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={d.name}
                        onChange={(e) => handleUpdateDiner(d.id, "name", e.target.value)}
                        placeholder={`${t("dinerNamePlaceholder")} ${idx + 1}`}
                        className="col-span-6 px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231]"
                      />
                      <div className="col-span-5 relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 font-bold text-xs">
                          {currentCurrencySymbol}
                        </span>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={d.amountStr}
                          onChange={(e) => handleUpdateDiner(d.id, "amountStr", e.target.value)}
                          className="w-full pl-8 pr-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231]"
                          placeholder="0.00"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveDiner(d.id)}
                        disabled={diners.length <= 1}
                        aria-label={t("removeDiner")}
                        className="col-span-1 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-30 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Shared Appetizers / Drinks */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                  <label htmlFor="tip-shared-amount" className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {t("sharedItemsLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-sm">
                      {currentCurrencySymbol}
                    </span>
                    <input
                      id="tip-shared-amount"
                      type="number"
                      min={0}
                      step="0.01"
                      value={sharedStr}
                      onChange={(e) => setSharedStr(e.target.value)}
                      className="block w-full pl-9 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231]"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tip Percentage Controls (Decimal-Safe — supports 12.5%, 17.5%, etc.) */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <label htmlFor="tip-percent-input" className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                  {t("tipPercentage")}
                </label>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${serviceBadge.cls}`}>
                    {serviceBadge.text}
                  </span>
                  <span className="text-[#518231] dark:text-[#78ba4b] font-black text-base tabular-nums">
                    {tipPercentageNum}%
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={0.5}
                  value={Math.min(40, tipPercentageNum)}
                  onChange={(e) => setTipStr(e.target.value)}
                  className="w-full accent-[#518231] h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                  aria-label={t("tipPercentage")}
                />
                <div className="relative w-24 shrink-0">
                  <input
                    id="tip-percent-input"
                    name="tip_percent"
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    value={tipStr}
                    onChange={(e) => setTipStr(e.target.value)}
                    className="w-full pl-3 pr-7 py-2 text-center border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 font-extrabold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231] text-sm"
                  />
                  <span className="absolute inset-y-0 right-2.5 flex items-center pointer-events-none text-slate-400 text-xs font-bold">
                    %
                  </span>
                </div>
              </div>

              {/* Quick Percentage Buttons (including 12.5% UK standard!) */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {[0, 5, 10, 12.5, 15, 18, 20, 25].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setTipStr(String(pct))}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      Math.abs(tipPercentageNum - pct) < 1e-6
                        ? "bg-emerald-700 dark:bg-emerald-600 border-emerald-700 dark:border-emerald-600 text-white shadow-xs"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-600/60"
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            {/* Split People (Even Mode) + Smart Rounding */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-slate-100 dark:border-slate-800">
              {mode === "even" && (
                <div className="space-y-1.5">
                  <label htmlFor="tip-split-people" className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                    {t("splitPeople")}
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPeopleStr(String(Math.max(1, peopleCountNum - 1)))}
                      className="w-11 h-11 flex items-center justify-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-black text-slate-700 dark:text-slate-200 transition-colors"
                      aria-label="Decrease guests"
                    >
                      −
                    </button>
                    <input
                      id="tip-split-people"
                      name="split_count"
                      type="number"
                      min={1}
                      max={100}
                      value={peopleStr}
                      onChange={(e) => setPeopleStr(e.target.value)}
                      className="flex-1 h-11 text-center border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-base font-extrabold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231]"
                    />
                    <button
                      type="button"
                      onClick={() => setPeopleStr(String(Math.min(100, peopleCountNum + 1)))}
                      className="w-11 h-11 flex items-center justify-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-black text-slate-700 dark:text-slate-200 transition-colors"
                      aria-label="Increase guests"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Consistent Smart Rounding */}
              <div className={`space-y-1.5 ${mode === "itemized" ? "sm:col-span-2" : ""}`}>
                <label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 block">
                  {t("roundingTitle")}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={roundTarget}
                    onChange={(e) => setRoundTarget(e.target.value as RoundTarget)}
                    aria-label={t("roundingTitle")}
                    className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#518231]"
                  >
                    <option value="none">{t("roundTargetNone")}</option>
                    <option value="tip">{t("roundTargetTip")}</option>
                    <option value="total">{t("roundTargetTotal")}</option>
                    <option value="per-person">{t("roundTargetPerPerson")}</option>
                  </select>
                  <select
                    value={roundDirection}
                    disabled={roundTarget === "none"}
                    onChange={(e) => setRoundDirection(e.target.value as RoundDirection)}
                    aria-label="Rounding direction"
                    className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 disabled:opacity-40 focus:ring-2 focus:ring-[#518231]"
                  >
                    <option value="up">{t("roundUp")}</option>
                    <option value="nearest">{t("roundNearest")}</option>
                    <option value="down">{t("roundDown")}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Advanced Tax, Discounts & Service Charge Accordion */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => setShowAdvanced((s) => !s)}
              aria-expanded={showAdvanced}
              className="w-full px-6 py-4 flex items-center justify-between font-bold text-sm text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#518231] dark:text-[#78ba4b]" />
                <span>{t("advancedTitle")}</span>
              </div>
              {showAdvanced ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {showAdvanced && (
              <div className="p-5 sm:p-6 border-t border-slate-100 dark:border-slate-800 space-y-5">
                {/* Sales Tax + Pre-Tax / Post-Tax Basis */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="space-y-1.5">
                    <label htmlFor="tip-tax-rate" className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {t("taxRate")}
                    </label>
                    <div className="relative">
                      <input
                        id="tip-tax-rate"
                        name="tax_rate"
                        type="number"
                        min={0}
                        max={50}
                        step="0.1"
                        value={taxStr}
                        onChange={(e) => setTaxStr(e.target.value)}
                        className="w-full pl-3 pr-7 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
                      />
                      <span className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 text-xs font-bold">%</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block">{t("taxMode")}</span>
                    <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/70 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setTaxMode("excluded")}
                        className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                          taxMode === "excluded"
                            ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {t("taxExcluded")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTaxMode("included")}
                        className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                          taxMode === "included"
                            ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {t("taxIncluded")}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block">{t("tipBasis")}</span>
                    <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/70 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setTipBasis("pre-tax")}
                        className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                          tipBasis === "pre-tax"
                            ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {t("tipPreTax")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTipBasis("post-tax")}
                        className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                          tipBasis === "post-tax"
                            ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {t("tipPostTax")}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Coupon / Discount */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-1.5">
                    <label htmlFor="tip-discount-val" className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {t("discountValue")}
                    </label>
                    <div className="relative">
                      <input
                        id="tip-discount-val"
                        type="number"
                        min={0}
                        step="0.01"
                        value={discountStr}
                        onChange={(e) => setDiscountStr(e.target.value)}
                        className="w-full pl-3 pr-8 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
                      />
                      <span className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 text-xs font-bold">
                        {discountType === "percent" ? "%" : currentCurrencySymbol}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block">{t("discountType")}</span>
                    <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/70 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setDiscountType("percent")}
                        className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                          discountType === "percent"
                            ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {t("typePercent")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiscountType("amount")}
                        className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                          discountType === "amount"
                            ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {t("typeFixed")}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block">{t("discountTiming")}</span>
                    <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/70 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setDiscountTiming("after-tip")}
                        className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                          discountTiming === "after-tip"
                            ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {t("discountAfterTip")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiscountTiming("before-tip")}
                        className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                          discountTiming === "before-tip"
                            ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {t("discountBeforeTip")}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Service Charge / Auto-Gratuity */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-1.5">
                    <label htmlFor="tip-service-val" className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {t("serviceCharge")}
                    </label>
                    <div className="relative">
                      <input
                        id="tip-service-val"
                        type="number"
                        min={0}
                        step="0.01"
                        value={serviceStr}
                        onChange={(e) => setServiceStr(e.target.value)}
                        className="w-full pl-3 pr-8 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-bold text-slate-900 dark:text-white"
                      />
                      <span className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 text-xs font-bold">
                        {serviceType === "percent" ? "%" : currentCurrencySymbol}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block">{t("chargeType")}</span>
                    <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/70 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setServiceType("percent")}
                        className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                          serviceType === "percent"
                            ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {t("typePercent")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setServiceType("amount")}
                        className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                          serviceType === "amount"
                            ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {t("typeFixed")}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Double-Tip Guard Warning */}
          {calc.doubleTipWarning && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-200">
                  {t("doubleTipTitle")}
                </div>
                <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                  {t("doubleTipDesc")}
                </p>
              </div>
            </div>
          )}

          {/* Instant 10% / 15% / 18% / 20% / 25% Side-by-Side Comparison Strip */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              {t("quickCompareTitle")}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {calc.comparisonTiers.map((tier) => {
                const isActive = Math.abs(tipPercentageNum - tier.percent) < 1e-6;
                return (
                  <button
                    key={tier.percent}
                    type="button"
                    onClick={() => setTipStr(String(tier.percent))}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      isActive
                        ? "bg-emerald-600/10 dark:bg-emerald-500/20 border-emerald-600 dark:border-emerald-500 text-slate-900 dark:text-white"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-600/60"
                    }`}
                  >
                    <div className="text-xs font-black text-emerald-700 dark:text-emerald-400">{tier.percent}%</div>
                    <div className="text-[11px] font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {formatMoney(tier.tipAmount, currentCurrencySymbol)}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatMoney(tier.totalAmount, currentCurrencySymbol)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Regional Customs Box */}
          <div className="bg-emerald-50/50 dark:bg-slate-900 border border-[#518231]/25 dark:border-slate-800 rounded-3xl p-5 flex gap-3.5 items-start">
            <Globe className="text-[#518231] dark:text-[#78ba4b] shrink-0 mt-0.5" size={20} />
            <div className="space-y-1">
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                {t("customBoxTitle")}: {activeRegion.name[locale] || activeRegion.name.en} ({activeRegion.defaultTip}%)
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {activeRegion.custom[locale] || activeRegion.custom.en}
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Pro Receipt & Breakdown Card */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-3xl p-6 shadow-xl space-y-5">
            {/* Hero KPI */}
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                {mode === "itemized" ? t("grandTotal") : t("totalPerPerson")}
              </span>
              <div className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white mt-1 tabular-nums tracking-tight flex items-baseline flex-wrap gap-x-1.5">
                <span>
                  {formatMoney(mode === "itemized" ? calc.totalWithTip : calc.totalPerPerson, currentCurrencySymbol)}
                </span>
                {mode === "even" && (
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{t("perPersonSuffix")}</span>
                )}
              </div>
              {chartData.length > 0 && (
                <svg
                  viewBox="0 0 100 6"
                  preserveAspectRatio="none"
                  className="w-full h-2.5 mt-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                  role="img"
                  aria-label={t("grandTotal")}
                >
                  {chartData.map((seg) =>
                    seg.pct > 0 ? (
                      <rect
                        key={seg.name}
                        x={seg.startPct}
                        y={0}
                        width={seg.pct}
                        height={6}
                        className={seg.fillClass}
                      />
                    ) : null
                  )}
                </svg>
              )}
            </div>

            {/* Per-Person Split Sub-KPIs */}
            <div className="grid grid-cols-2 gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                  {t("tipPerPerson")}
                </span>
                <span className="text-amber-600 dark:text-amber-400 font-extrabold text-lg tabular-nums">
                  {formatMoney(calc.tipPerPerson, currentCurrencySymbol)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                  {t("billPerPerson")}
                </span>
                <span className="text-slate-900 dark:text-white font-extrabold text-lg tabular-nums">
                  {formatMoney(calc.billPerPerson, currentCurrencySymbol)}
                </span>
              </div>
            </div>

            {/* Itemized Receipt Math (Strictly Additive!) */}
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                <span>{t("preTaxSubtotal")}</span>
                <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                  {formatMoney(calc.netPreTaxSubtotal, currentCurrencySymbol)}
                </span>
              </div>

              {calc.discountAmt > 0 && (
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                  <span>{t("discountLine")}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">
                    -{formatMoney(calc.discountAmt, currentCurrencySymbol)}
                  </span>
                </div>
              )}

              {calc.taxAmt > 0 && (
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                  <span>
                    {t("salesTaxLine")} ({parseSafeNumber(taxStr)}%)
                  </span>
                  <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                    {formatMoney(calc.taxAmt, currentCurrencySymbol)}
                  </span>
                </div>
              )}

              {calc.serviceChargeAmt > 0 && (
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                  <span>{t("serviceChargeLine")}</span>
                  <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                    {formatMoney(calc.serviceChargeAmt, currentCurrencySymbol)}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                <span>
                  {t("totalTipLine")}{" "}
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">
                    ({t("effectiveTip")} {calc.effectiveTipPct.toFixed(1)}%)
                  </span>
                </span>
                <span className="text-amber-600 dark:text-amber-400 font-bold tabular-nums">
                  {formatMoney(calc.tipAmt, currentCurrencySymbol)}
                </span>
              </div>

              {Math.abs(calc.roundingAdjustment) > 0.004 && (
                <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-[11px]">
                  <span>{t("roundingDelta")}</span>
                  <span className="tabular-nums">
                    {calc.roundingAdjustment > 0 ? "+" : ""}
                    {formatMoney(calc.roundingAdjustment, currentCurrencySymbol)}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center text-sm font-extrabold pt-3 border-t border-slate-200 dark:border-slate-800">
                <span className="text-slate-900 dark:text-white">{t("grandTotal")}</span>
                <span className="text-amber-600 dark:text-amber-400 text-lg tabular-nums">
                  {formatMoney(calc.totalWithTip, currentCurrencySymbol)}
                </span>
              </div>
            </div>

            {/* Action Buttons: Copy Group Chat Split, Share Link, Print, CSV */}
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={handleCopyGroupSplit}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                {copiedSplit ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedSplit ? t("copiedSplit") : t("copySplitBtn")}</span>
              </button>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleShareLink}
                  className="flex flex-col items-center justify-center py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-colors border border-slate-200 dark:border-slate-700 gap-1"
                >
                  <Share2 size={15} />
                  <span className="text-[10px] font-semibold">{t("shareLinkBtn")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex flex-col items-center justify-center py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-colors border border-slate-200 dark:border-slate-700 gap-1"
                >
                  <Printer size={15} />
                  <span className="text-[10px] font-semibold">{t("printBtn")}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="flex flex-col items-center justify-center py-2 bg-amber-500 hover:bg-amber-600 rounded-xl transition-colors text-slate-950 font-bold gap-1"
                >
                  <Download size={15} />
                  <span className="text-[10px] font-bold">{t("csvBtn")}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Pure SVG Composition Donut Chart (Native SVG) */}
          {isClient && chartData.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm">
              <h4 className="text-xs font-extrabold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-3">
                {t("chartTitle")}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="flex items-center justify-center">
                  <svg
                    viewBox="0 0 150 150"
                    className="w-40 h-40 shrink-0"
                    role="img"
                    aria-label={t("chartTitle")}
                  >
                    <circle
                      cx="75"
                      cy="75"
                      r={54}
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-100 dark:text-slate-800"
                      strokeWidth="22"
                    />
                    {chartData.map((entry) => (
                      <circle
                        key={entry.name}
                        cx="75"
                        cy="75"
                        r={entry.radius}
                        fill="none"
                        stroke="currentColor"
                        className={entry.strokeClass}
                        strokeWidth="22"
                        strokeDasharray={`${entry.dash} ${entry.circ}`}
                        strokeDashoffset={-entry.offset}
                        transform="rotate(-90 75 75)"
                      />
                    ))}
                    <text
                      x="75"
                      y="73"
                      textAnchor="middle"
                      className="fill-slate-900 dark:fill-white text-[12px] font-black tabular-nums"
                    >
                      {formatMoney(calc.totalWithTip, currentCurrencySymbol)}
                    </text>
                    <text
                      x="75"
                      y="88"
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[9px] font-bold"
                    >
                      {calc.effectiveTipPct.toFixed(1)}%
                    </text>
                  </svg>
                </div>
                <div className="space-y-2">
                  {chartData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-xs gap-2">
                      <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-semibold">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.dotClass}`} />
                        {item.name}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                        {formatMoney(item.value, currentCurrencySymbol)}{" "}
                        <span className="text-[10px] font-medium text-slate-400">({item.pct.toFixed(0)}%)</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FAIR ITEMIZED / UNEVEN SPLIT BREAKDOWN TABLE */}
      {mode === "itemized" && calc.dinerBreakdowns.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mb-4">
            {t("itemizedResultsTitle")}
          </h3>
          <div className="w-full overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs sm:text-sm text-right border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-2.5 px-3.5 text-left font-bold">{t("colDiner")}</th>
                  <th className="py-2.5 px-3.5 font-bold">{t("colSubtotal")}</th>
                  <th className="py-2.5 px-3.5 font-bold">{t("colTaxFees")}</th>
                  <th className="py-2.5 px-3.5 font-bold">{t("colTip")}</th>
                  <th className="py-2.5 px-3.5 font-bold">{t("colOwes")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {calc.dinerBreakdowns.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3.5 text-left font-bold text-slate-900 dark:text-white">
                      {d.name}{" "}
                      <span className="text-[11px] font-medium text-slate-400">({d.sharePercent.toFixed(1)}%)</span>
                    </td>
                    <td className="py-2.5 px-3.5 text-slate-600 dark:text-slate-300">
                      {formatMoney(d.preTaxShare, currentCurrencySymbol)}
                    </td>
                    <td className="py-2.5 px-3.5 text-slate-600 dark:text-slate-300">
                      {formatMoney(d.taxShare + d.serviceChargeShare, currentCurrencySymbol)}
                    </td>
                    <td className="py-2.5 px-3.5 font-semibold text-amber-600 dark:text-amber-400">
                      {formatMoney(d.tipShare, currentCurrencySymbol)}
                    </td>
                    <td className="py-2.5 px-3.5 font-black text-[#518231] dark:text-[#78ba4b]">
                      {formatMoney(d.totalOwed, currentCurrencySymbol)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
