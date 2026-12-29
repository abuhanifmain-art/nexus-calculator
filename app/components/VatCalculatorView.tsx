"use client";

import React, { useState, useMemo, useEffect } from "react";
import { CalculatorDef } from "../../lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  Calculator, Receipt, Copy, Check, Share2, Plus, Trash2, Download,
  Printer, Globe, Percent, AlertTriangle, CheckCircle2, Sparkles, ChevronDown, ChevronUp
} from "lucide-react";
import {
  VAT_COUNTRIES,
  GLOBAL_VAT_BENCHMARKS,
  getDefaultCountryForLocale,
  getVatCountryByCode,
  calculateSingleVat,
  calculateVatInvoice,
  calculateVatReturn,
  buildVatInvoiceCsv,
  type VatCalcMode,
  type InvoicePriceBasis,
} from "@/lib/utils/vatEngine";

interface Props {
  calcDef: CalculatorDef;
}

interface InvoiceLineState {
  id: string;
  description: string;
  quantityStr: string;
  unitPriceStr: string;
  vatRateStr: string;
}

const CURRENCY_OPTIONS = [
  { code: "GBP", label: "£ GBP" },
  { code: "EUR", label: "€ EUR" },
  { code: "USD", label: "$ USD" },
  { code: "CHF", label: "CHF" },
  { code: "PLN", label: "zł PLN" },
  { code: "SEK", label: "kr SEK" },
  { code: "AUD", label: "A$ AUD" },
  { code: "CAD", label: "C$ CAD" },
  { code: "MXN", label: "MX$ MXN" },
  { code: "JPY", label: "¥ JPY" },
];

function parsePositive(s: string, fallback = 0): number {
  const n = parseFloat(s.replace(/,/g, "").trim());
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

export const VatCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations("VatCalculator");

  const defaultCountry = useMemo(() => getDefaultCountryForLocale(locale), [locale]);

  // Workspace tab
  const [activeTab, setActiveTab] = useState<"quick" | "invoice" | "return">("quick");
  const [salesNetStr, setSalesNetStr] = useState<string>("50000");
  const [purchasesNetStr, setPurchasesNetStr] = useState<string>("22000");
  const [reverseChargeStr, setReverseChargeStr] = useState<string>("10000");

  // Country & Currency
  const [countryCode, setCountryCode] = useState<string>(defaultCountry.code);
  const [currencyCode, setCurrencyCode] = useState<string>(defaultCountry.currency);

  // Quick VAT Calculator State (zero-safe strings)
  const [mode, setMode] = useState<VatCalcMode>("add");
  const [amountStr, setAmountStr] = useState<string>("100");
  const [vatRateStr, setVatRateStr] = useState<string>(String(defaultCountry.standardRate));
  const [showQtyDiscount, setShowQtyDiscount] = useState<boolean>(false);
  const [qtyStr, setQtyStr] = useState<string>("1");
  const [discountStr, setDiscountStr] = useState<string>("0");

  // Multi-Line Mixed-Rate VAT Invoice State
  const [priceBasis, setPriceBasis] = useState<InvoicePriceBasis>("net");
  const [invoiceLines, setInvoiceLines] = useState<InvoiceLineState[]>(() => {
    const reduced = defaultCountry.reducedRates[0] ?? 5;
    return [
      { id: "ln-1", description: t("defaultItem1"), quantityStr: "2", unitPriceStr: "250", vatRateStr: String(defaultCountry.standardRate) },
      { id: "ln-2", description: t("defaultItem2"), quantityStr: "1", unitPriceStr: "120", vatRateStr: String(reduced) },
      { id: "ln-3", description: t("defaultItem3"), quantityStr: "1", unitPriceStr: "80", vatRateStr: "0" },
    ];
  });

  // Feedback / Copy state
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const selectedCountry = useMemo(
    () => getVatCountryByCode(countryCode) || defaultCountry,
    [countryCode, defaultCountry]
  );

  // Hydrate URL query parameters on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const cParam = params.get("country");
    if (cParam) {
      const matched = getVatCountryByCode(cParam);
      if (matched) {
        setCountryCode(matched.code);
        setCurrencyCode(matched.currency);
        setVatRateStr(String(matched.standardRate));
      }
    }
    const curParam = params.get("currency");
    if (curParam && CURRENCY_OPTIONS.some((c) => c.code === curParam.toUpperCase())) {
      setCurrencyCode(curParam.toUpperCase());
    }
    const modeParam = params.get("mode");
    if (modeParam === "add" || modeParam === "remove" || modeParam === "from-vat") {
      setMode(modeParam);
    }
    if (params.get("amount") && Number.isFinite(Number(params.get("amount")))) {
      setAmountStr(params.get("amount")!);
    }
    if (params.get("rate") && Number.isFinite(Number(params.get("rate")))) {
      setVatRateStr(params.get("rate")!);
    }
    if (params.get("qty") && Number(params.get("qty")) > 1) {
      setQtyStr(params.get("qty")!);
      setShowQtyDiscount(true);
    }
    if (params.get("disc") && Number(params.get("disc")) > 0) {
      setDiscountStr(params.get("disc")!);
      setShowQtyDiscount(true);
    }
    if (params.get("tab") === "invoice") {
      setActiveTab("invoice");
    } else if (params.get("tab") === "return") {
      setActiveTab("return");
    }
  }, []);

  const handleCountryChange = (newCode: string) => {
    setCountryCode(newCode);
    const matched = getVatCountryByCode(newCode);
    if (matched) {
      setVatRateStr(String(matched.standardRate));
      if (CURRENCY_OPTIONS.some((c) => c.code === matched.currency)) {
        setCurrencyCode(matched.currency);
      }
    }
  };

  const numberLocale = locale === "de" ? "de-DE" : locale === "fr" ? "fr-FR" : locale === "es" ? "es-ES" : "en-GB";

  const formatMoney = (val: number) => {
    const safe = Number.isFinite(val) ? val : 0;
    try {
      return new Intl.NumberFormat(numberLocale, {
        style: "currency",
        currency: currencyCode,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(safe);
    } catch {
      return `${currencyCode} ${safe.toFixed(2)}`;
    }
  };

  const currencySymbol = useMemo(() => {
    try {
      const parts = new Intl.NumberFormat(numberLocale, { style: "currency", currency: currencyCode }).formatToParts(0);
      return parts.find((p) => p.type === "currency")?.value || currencyCode;
    } catch {
      return currencyCode;
    }
  }, [numberLocale, currencyCode]);

  // Quick VAT Engine calculation
  const quickResult = useMemo(
    () =>
      calculateSingleVat({
        mode,
        amount: parsePositive(amountStr, 0),
        vatRate: parsePositive(vatRateStr, 0),
        quantity: showQtyDiscount ? Math.max(1, parsePositive(qtyStr, 1)) : 1,
        discountPct: showQtyDiscount ? Math.min(100, parsePositive(discountStr, 0)) : 0,
      }),
    [mode, amountStr, vatRateStr, showQtyDiscount, qtyStr, discountStr]
  );

  // Multi-Line Invoice Engine calculation
  const invoiceResult = useMemo(
    () =>
      calculateVatInvoice(
        invoiceLines.map((ln) => ({
          id: ln.id,
          description: ln.description,
          quantity: parsePositive(ln.quantityStr, 0),
          unitPrice: parsePositive(ln.unitPriceStr, 0),
          vatRate: parsePositive(ln.vatRateStr, 0),
        })),
        priceBasis
      ),
    [invoiceLines, priceBasis]
  );

  // B2B VAT Return (Output VAT - Input VAT)
  const returnResult = useMemo(() => {
    const rate = parsePositive(vatRateStr, selectedCountry.standardRate);
    return calculateVatReturn({
      taxableSalesNet: parsePositive(salesNetStr, 0),
      outputVatRatePct: rate,
      deductiblePurchasesNet: parsePositive(purchasesNetStr, 0),
      inputVatRatePct: rate,
      reverseChargePurchasesNet: parsePositive(reverseChargeStr, 0),
    });
  }, [salesNetStr, purchasesNetStr, reverseChargeStr, vatRateStr, selectedCountry.standardRate]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleCopyValue = (field: string, val: number) => {
    if (typeof navigator === "undefined") return;
    navigator.clipboard?.writeText(val.toFixed(2));
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1600);
  };

  const handleShareLink = () => {
    if (typeof window === "undefined") return;
    const baseUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams({
      mode,
      amount: amountStr || "0",
      rate: vatRateStr || "0",
      country: countryCode,
      currency: currencyCode,
    });
    if (showQtyDiscount && parsePositive(qtyStr, 1) > 1) params.set("qty", qtyStr);
    if (showQtyDiscount && parsePositive(discountStr, 0) > 0) params.set("disc", discountStr);
    navigator.clipboard?.writeText(`${baseUrl}?${params.toString()}`);
    showToast(t("shareCopiedToast"));
  };

  const addInvoiceLine = () => {
    setInvoiceLines((prev) => [
      ...prev,
      {
        id: `ln-${Date.now()}`,
        description: "",
        quantityStr: "1",
        unitPriceStr: "100",
        vatRateStr: String(selectedCountry.standardRate),
      },
    ]);
  };

  const updateInvoiceLine = (id: string, patch: Partial<InvoiceLineState>) => {
    setInvoiceLines((prev) => prev.map((ln) => (ln.id === id ? { ...ln, ...patch } : ln)));
  };

  const removeInvoiceLine = (id: string) => {
    setInvoiceLines((prev) => (prev.length > 1 ? prev.filter((ln) => ln.id !== id) : prev));
  };

  const handleCopyInvoiceSummary = () => {
    if (typeof navigator === "undefined") return;
    const linesText = invoiceResult.rateBreakdown
      .map(
        (g) =>
          `${g.ratePct.toFixed(1)}% ${t("vatShort")}: ${t("netShort")} ${formatMoney(g.netSubtotal)} | ${t("vatShort")} ${formatMoney(g.vatSubtotal)} | ${t("grossShort")} ${formatMoney(g.grossSubtotal)}`
      )
      .join("\n");
    const summary = `${t("subtotalRow")}\n${linesText}\n---\n${t("netShort")}: ${formatMoney(invoiceResult.totalNet)}\n${t("vatShort")}: ${formatMoney(invoiceResult.totalVat)}\n${t("grossShort")}: ${formatMoney(invoiceResult.totalGross)}`;
    navigator.clipboard?.writeText(summary);
    showToast(t("summaryCopiedToast"));
  };

  const handleExportInvoiceCsv = () => {
    const csv = buildVatInvoiceCsv(invoiceResult, currencyCode);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus_vat_invoice_${countryCode.toLowerCase()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(t("csvExportedToast"));
  };

  // Distinct rate chips for the chosen country
  const countryRateChips = useMemo(() => {
    const all = [
      { rate: selectedCountry.standardRate, tag: t("standardRateTag") },
      ...selectedCountry.reducedRates.map((r) => ({
        rate: r,
        tag: r === 0 ? t("zeroRateTag") : t("reducedRateTag"),
      })),
    ];
    const seen = new Set<number>();
    return all.filter((item) => {
      if (seen.has(item.rate)) return false;
      seen.add(item.rate);
      return true;
    });
  }, [selectedCountry, t]);

  const heroLabel =
    mode === "remove" ? t("totalNet") : t("totalGross");
  const heroValue =
    mode === "remove" ? quickResult.netAmount : quickResult.grossAmount;
  const secondaryLabel =
    mode === "remove" ? t("originalGross") : t("originalNet");
  const secondaryValue =
    mode === "remove" ? quickResult.grossAmount : quickResult.netAmount;

  return (
    <div className="flex flex-col gap-6 pb-4">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-[#518231] text-white text-sm font-semibold shadow-xl">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header + Workspace Tabs */}
        <div className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 px-5 sm:px-6 pt-5 pb-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Calculator className="text-[#518231]" size={20} />
                {t("title")}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{t("desc")}</p>
            </div>
          </div>

          {/* 3 Tabs: Quick Calculator, Multi-Line Invoice, B2B VAT Return */}
          <div className="flex flex-wrap gap-1 print:hidden">
            <button
              type="button"
              onClick={() => setActiveTab("quick")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
                activeTab === "quick"
                  ? "border-[#518231] text-[#518231] dark:text-[#86c959] bg-white dark:bg-slate-900 rounded-t-lg"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Percent size={15} />
              {t("tabQuick")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("invoice")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
                activeTab === "invoice"
                  ? "border-[#518231] text-[#518231] dark:text-[#86c959] bg-white dark:bg-slate-900 rounded-t-lg"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Receipt size={15} />
              {t("tabInvoice")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("return")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
                activeTab === "return"
                  ? "border-[#518231] text-[#518231] dark:text-[#86c959] bg-white dark:bg-slate-900 rounded-t-lg"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Globe size={15} />
              {t("tabB2bReturn")}
            </button>
          </div>
        </div>

        {/* Country & Currency Top Bar (Shared across both tabs) */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50/50 dark:bg-slate-950/30 border-b border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-8 space-y-1">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Globe size={13} className="text-[#518231]" />
              {t("countryPresetLabel")}
            </label>
            <select
              value={countryCode}
              onChange={(e) => handleCountryChange(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231]"
            >
              {VAT_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.taxLabel} {c.standardRate}%
                  {c.reducedRates.filter((r) => r > 0).length > 0
                    ? ` · ${c.reducedRates.filter((r) => r > 0).join("% / ")}%`
                    : ""}
                  )
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4 space-y-1">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">{t("currencyLabel")}</label>
            <select
              value={currencyCode}
              onChange={(e) => setCurrencyCode(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231]"
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TAB 1: QUICK 3-MODE VAT CALCULATOR */}
        {activeTab === "quick" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Inputs (6 cols) */}
            <div className="lg:col-span-6 space-y-5">
              {/* 3-Mode Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t("calculationType")}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { id: "add", title: t("addVatTitle"), desc: t("addVatDesc") },
                      { id: "remove", title: t("removeVatTitle"), desc: t("removeVatDesc") },
                      { id: "from-vat", title: t("fromVatTitle"), desc: t("fromVatDesc") },
                    ] as const
                  ).map((m) => {
                    const active = mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMode(m.id)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          active
                            ? "border-[#518231] bg-emerald-50/70 dark:bg-[#518231]/15 ring-1 ring-[#518231]"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-600"
                        }`}
                      >
                        <div className={`text-xs font-extrabold ${active ? "text-[#518231] dark:text-[#86c959]" : "text-slate-800 dark:text-slate-200"}`}>
                          {m.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {m.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Amount Input */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {mode === "add" ? t("amountNet") : mode === "remove" ? t("amountGross") : t("amountVatOnly")}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-sm">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={amountStr}
                    onChange={(e) => setAmountStr(e.target.value)}
                    className="w-full pl-11 pr-3 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231] font-bold text-lg font-mono"
                    aria-label={mode === "add" ? t("amountNet") : mode === "remove" ? t("amountGross") : t("amountVatOnly")}
                  />
                </div>
              </div>

              {/* VAT Rate Input + Country Rate Chips */}
              <div className="space-y-2.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex justify-between">
                  <span>{t("vatRate")}</span>
                  <span className="text-xs font-mono text-[#518231] dark:text-[#86c959] font-bold">
                    {selectedCountry.name} ({selectedCountry.taxLabel})
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={100}
                    step="0.1"
                    value={vatRateStr}
                    onChange={(e) => setVatRateStr(e.target.value)}
                    className="w-full pl-3.5 pr-9 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#518231] font-bold font-mono"
                    aria-label={t("vatRate")}
                  />
                  <span className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-slate-400 font-bold">%</span>
                </div>

                {/* Selected country standard & reduced chips */}
                <div className="flex flex-wrap gap-1.5">
                  {countryRateChips.map((chip) => {
                    const isSelected = Math.abs(parsePositive(vatRateStr, -1) - chip.rate) < 0.01;
                    return (
                      <button
                        key={chip.rate}
                        type="button"
                        onClick={() => setVatRateStr(String(chip.rate))}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                          isSelected
                            ? "bg-[#518231] text-white border-[#518231]"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#518231]"
                        }`}
                      >
                        {chip.rate}% <span className="opacity-75 text-[10px]">({chip.tag})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Collapsible Quantity & Pre-VAT Discount */}
              {mode !== "from-vat" && (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowQtyDiscount(!showQtyDiscount)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span className="flex items-center gap-1.5">
                      <Sparkles size={13} className="text-[#518231]" />
                      {t("qtyDiscountToggle")}
                    </span>
                    {showQtyDiscount ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  {showQtyDiscount && (
                    <div className="p-4 grid grid-cols-2 gap-3 bg-white dark:bg-slate-900">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">{t("quantityLabel")}</label>
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={qtyStr}
                          onChange={(e) => setQtyStr(e.target.value)}
                          className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">{t("discountLabel")}</label>
                        <div className="relative">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={0.5}
                            value={discountStr}
                            onChange={(e) => setDiscountStr(e.target.value)}
                            className="w-full pl-3 pr-7 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                          />
                          <span className="absolute inset-y-0 right-2.5 flex items-center text-xs text-slate-400">%</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {quickResult.zeroRateFromVatWarning && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex gap-2">
                  <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                  <span>{t("zeroRateFromVatWarn")}</span>
                </div>
              )}
            </div>

            {/* Right Results Panel (6 cols) */}
            <div className="lg:col-span-6 space-y-4">
              {/* Hero Output Card (Adaptive Light + Dark Mode) */}
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 text-slate-900 dark:text-white space-y-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      {heroLabel}
                    </span>
                    <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-slate-900 dark:text-white mt-1">
                      {formatMoney(heroValue)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyValue("hero", heroValue)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors print:hidden"
                  >
                    {copiedField === "hero" ? <Check size={13} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={13} />}
                    {copiedField === "hero" ? t("copiedBtn") : t("copyBtn")}
                  </button>
                </div>

                {quickResult.discountAmount > 0 && (
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {t("discountAppliedNote", { amount: formatMoney(quickResult.discountAmount) })}
                  </div>
                )}

                {/* Secondary 2-Column Outputs */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">{secondaryLabel}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyValue("sec", secondaryValue)}
                        className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white print:hidden"
                        aria-label={t("copyBtn")}
                      >
                        {copiedField === "sec" ? <Check size={12} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={12} />}
                      </button>
                    </div>
                    <div className="text-lg font-extrabold font-mono text-slate-900 dark:text-white mt-1">
                      {formatMoney(secondaryValue)}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] uppercase font-bold text-amber-800 dark:text-amber-300">
                        {t("vatAmount")} ({quickResult.vatRate}%)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyValue("vat", quickResult.vatAmount)}
                        className="text-amber-700 dark:text-amber-300 hover:text-amber-950 dark:hover:text-white print:hidden"
                        aria-label={t("copyBtn")}
                      >
                        {copiedField === "vat" ? <Check size={12} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={12} />}
                      </button>
                    </div>
                    <div className="text-lg font-extrabold font-mono text-amber-700 dark:text-amber-300 mt-1">
                      {formatMoney(quickResult.vatAmount)}
                    </div>
                  </div>
                </div>

                {quickResult.quantity > 1 && (
                  <p className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
                    {t("perUnitSummary", {
                      qty: quickResult.quantity,
                      net: formatMoney(quickResult.unitNet),
                      vat: formatMoney(quickResult.unitVat),
                      gross: formatMoney(quickResult.unitGross),
                    })}
                  </p>
                )}

                <div className="flex gap-2 pt-1 print:hidden">
                  <button
                    type="button"
                    onClick={handleShareLink}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white transition-colors"
                  >
                    <Share2 size={14} /> {t("shareLinkBtn")}
                  </button>
                  <button
                    type="button"
                    onClick={() => typeof window !== "undefined" && window.print()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white transition-colors"
                  >
                    <Printer size={14} /> {t("printBtn")}
                  </button>
                </div>
              </div>

              {/* SVG #1: Adaptive Net vs. VAT Proportion Breakdown */}
              <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{t("breakdown")}</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {quickResult.netSharePct.toFixed(1)}% / {quickResult.vatSharePct.toFixed(1)}%
                  </span>
                </div>
                <svg
                  viewBox="0 0 460 54"
                  className="w-full h-auto"
                  role="img"
                  aria-label={t("breakdown")}
                >
                  <rect
                    x={0}
                    y={6}
                    width={460}
                    height={26}
                    rx={8}
                    className="fill-slate-200 dark:fill-slate-800"
                  />
                  <rect
                    x={0}
                    y={6}
                    width={Math.max(0, (quickResult.netSharePct / 100) * 460)}
                    height={26}
                    rx={8}
                    className="fill-emerald-600 dark:fill-emerald-500"
                  />
                  {quickResult.vatSharePct > 0 && (
                    <rect
                      x={(quickResult.netSharePct / 100) * 460}
                      y={6}
                      width={Math.max(4, (quickResult.vatSharePct / 100) * 460)}
                      height={26}
                      rx={4}
                      className="fill-amber-500 dark:fill-amber-400"
                    />
                  )}
                  <text
                    x={4}
                    y={48}
                    className="fill-slate-700 dark:fill-slate-300 text-[11px] font-semibold"
                  >
                    {t("basePriceLabel")}: {formatMoney(quickResult.netAmount)} ({t("netShort")})
                  </text>
                  <text
                    x={456}
                    y={48}
                    textAnchor="end"
                    className="fill-amber-700 dark:fill-amber-400 text-[11px] font-bold"
                  >
                    +{formatMoney(quickResult.vatAmount)} ({t("taxLabel")} · {t("vatShort")})
                  </text>
                </svg>
              </div>

              {/* Exact Formula & Reverse-VAT Proof Card */}
              <div className="bg-emerald-50/50 dark:bg-[#518231]/10 border border-[#518231]/25 rounded-xl p-4 space-y-2 text-xs">
                <div className="font-bold text-slate-800 dark:text-slate-100">{t("formulaCardTitle")}</div>
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400 block">{t("multiplierLabel")}</span>
                    <span className="font-bold text-slate-900 dark:text-white">× {quickResult.multiplier.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                    <span className="text-slate-500 dark:text-slate-400 block">{t("vatFractionLabel")}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{quickResult.vatFractionOfGrossPct.toFixed(2)}%</span>
                  </div>
                </div>
                <p className="font-mono text-[11px] text-[#518231] dark:text-[#86c959] font-semibold">
                  {mode === "add"
                    ? t("formulaAddLine", { mult: quickResult.multiplier.toFixed(3).replace(/0+$/, "").replace(/\.$/, "") })
                    : mode === "remove"
                    ? t("formulaRemoveLine", { mult: quickResult.multiplier.toFixed(3).replace(/0+$/, "").replace(/\.$/, "") })
                    : t("formulaFromVatLine", { rate: quickResult.vatRate })}
                </p>
                {mode === "remove" && quickResult.naiveSubtractionError > 0.005 && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t("subtractionTrapNote", {
                      rate: quickResult.vatRate,
                      error: formatMoney(quickResult.naiveSubtractionError),
                      naive: formatMoney(quickResult.grossAmount * (quickResult.vatRate / 100)),
                      trueVat: formatMoney(quickResult.vatAmount),
                    })}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MULTI-LINE MIXED-RATE VAT INVOICE BUILDER */}
        {activeTab === "invoice" && (
          <div className="p-5 sm:p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{t("invoiceTitle")}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t("invoiceDesc")}</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">{t("priceBasisLabel")}</span>
                <div className="inline-flex bg-slate-100 dark:bg-slate-950 p-1 rounded-lg font-semibold">
                  <button
                    type="button"
                    onClick={() => setPriceBasis("net")}
                    className={`px-3 py-1 rounded-md transition-colors ${
                      priceBasis === "net"
                        ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {t("basisNet")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriceBasis("gross")}
                    className={`px-3 py-1 rounded-md transition-colors ${
                      priceBasis === "gross"
                        ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {t("basisGross")}
                  </button>
                </div>
              </div>
            </div>

            {/* Editable Line Items Table */}
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-xs text-left border-collapse min-w-[680px]">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] uppercase text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-3">{t("itemCol")}</th>
                    <th className="px-2 py-3 w-20 text-right">{t("qtyCol")}</th>
                    <th className="px-2 py-3 w-28 text-right">{t("unitPriceCol")}</th>
                    <th className="px-2 py-3 w-24 text-right">{t("rateCol")}</th>
                    <th className="px-3 py-3 text-right">{t("netCol")}</th>
                    <th className="px-3 py-3 text-right">{t("vatCol")}</th>
                    <th className="px-3 py-3 text-right">{t("grossCol")}</th>
                    <th className="px-2 py-3 w-10 print:hidden" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {invoiceLines.map((ln, idx) => {
                    const computed = invoiceResult.lines[idx];
                    return (
                      <tr key={ln.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={ln.description}
                            placeholder={t("itemPlaceholder")}
                            onChange={(e) => updateInvoiceLine(ln.id, { description: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={ln.quantityStr}
                            onChange={(e) => updateInvoiceLine(ln.id, { quantityStr: e.target.value })}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs text-right font-mono"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={ln.unitPriceStr}
                            onChange={(e) => updateInvoiceLine(ln.id, { unitPriceStr: e.target.value })}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs text-right font-mono"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step="0.1"
                            value={ln.vatRateStr}
                            onChange={(e) => updateInvoiceLine(ln.id, { vatRateStr: e.target.value })}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs text-right font-mono"
                          />
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-slate-700 dark:text-slate-300">
                          {formatMoney(computed?.netTotal ?? 0)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-amber-600 dark:text-amber-400 font-semibold">
                          {formatMoney(computed?.vatTotal ?? 0)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-bold text-slate-900 dark:text-white">
                          {formatMoney(computed?.grossTotal ?? 0)}
                        </td>
                        <td className="px-2 py-2 text-center print:hidden">
                          <button
                            type="button"
                            onClick={() => removeInvoiceLine(ln.id)}
                            disabled={invoiceLines.length <= 1}
                            aria-label={t("removeRowAria")}
                            className="p-1.5 text-slate-400 hover:text-red-500 disabled:opacity-30 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <button
                type="button"
                onClick={addInvoiceLine}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-bold transition-colors"
              >
                <Plus size={14} /> {t("addItemBtn")}
              </button>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyInvoiceSummary}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <Copy size={14} /> {t("copySummaryBtn")}
                </button>
                <button
                  type="button"
                  onClick={() => typeof window !== "undefined" && window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <Printer size={14} /> {t("printBtn")}
                </button>
                <button
                  type="button"
                  onClick={handleExportInvoiceCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#518231] hover:bg-[#436a28] text-white text-xs font-bold transition-colors"
                >
                  <Download size={14} /> {t("exportCsvBtn")}
                </button>
              </div>
            </div>

            {/* Grouped VAT Rate Rollup Table */}
            <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t("rateSummaryTitle")}</h4>
                <span className="text-xs font-mono font-bold text-[#518231] dark:text-[#86c959]">
                  {t("effectiveRateLabel")}: {invoiceResult.effectiveVatRatePct.toFixed(2)}%
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="text-[10px] uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2 pr-3">{t("rateCol")}</th>
                      <th className="py-2 px-3 text-right">{t("netCol")}</th>
                      <th className="py-2 px-3 text-right">{t("vatCol")}</th>
                      <th className="py-2 pl-3 text-right">{t("grossCol")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800 font-mono">
                    {invoiceResult.rateBreakdown.map((g) => (
                      <tr key={g.ratePct}>
                        <td className="py-2 pr-3 font-sans font-semibold text-slate-700 dark:text-slate-200">
                          {g.ratePct}%{" "}
                          <span className="text-slate-400 font-normal">
                            ({t("linesCount", { count: g.lineCount })})
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right text-slate-700 dark:text-slate-300">
                          {formatMoney(g.netSubtotal)}
                        </td>
                        <td className="py-2 px-3 text-right text-amber-600 dark:text-amber-400 font-bold">
                          {formatMoney(g.vatSubtotal)}
                        </td>
                        <td className="py-2 pl-3 text-right font-bold text-slate-900 dark:text-white">
                          {formatMoney(g.grossSubtotal)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-white dark:bg-slate-900 font-extrabold text-sm">
                      <td className="py-3 pr-3 font-sans text-slate-900 dark:text-white">{t("subtotalRow")}</td>
                      <td className="py-3 px-3 text-right text-slate-900 dark:text-white">
                        {formatMoney(invoiceResult.totalNet)}
                      </td>
                      <td className="py-3 px-3 text-right text-amber-600 dark:text-amber-400">
                        {formatMoney(invoiceResult.totalVat)}
                      </td>
                      <td className="py-3 pl-3 text-right text-[#518231] dark:text-[#86c959]">
                        {formatMoney(invoiceResult.totalGross)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: B2B VAT RETURN & 2026 GLOBAL RATE BENCHMARK (SVG #2) */}
        {activeTab === "return" && (
          <div className="p-5 sm:p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{t("b2bReturnTitle")}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t("b2bReturnDesc")}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("b2bSalesNetLabel")}
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={salesNetStr}
                  onChange={(e) => setSalesNetStr(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("b2bPurchasesNetLabel")}
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={purchasesNetStr}
                  onChange={(e) => setPurchasesNetStr(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("b2bReverseChargeLabel")}
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={reverseChargeStr}
                  onChange={(e) => setReverseChargeStr(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  {t("b2bOutputVatCard")}
                </div>
                <div className="mt-1 text-xl font-extrabold font-mono text-slate-900 dark:text-white">
                  {formatMoney(returnResult.outputVatCollected)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  {t("b2bInputVatCard")}
                </div>
                <div className="mt-1 text-xl font-extrabold font-mono text-emerald-700 dark:text-emerald-400">
                  -{formatMoney(returnResult.inputVatPaid)}
                </div>
              </div>
              <div
                className={`rounded-xl border p-4 ${
                  returnResult.isRefundDue
                    ? "border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40"
                    : "border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40"
                }`}
              >
                <div className="text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300">
                  {returnResult.isRefundDue ? t("b2bRefundDueCard") : t("b2bNetPayableCard")}
                </div>
                <div className="mt-1 text-xl font-extrabold font-mono text-slate-900 dark:text-white">
                  {formatMoney(Math.abs(returnResult.netVatPayable))}
                </div>
              </div>
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/40 p-4">
                <div className="text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                  {t("b2bReverseChargeSavedCard")}
                </div>
                <div className="mt-1 text-xl font-extrabold font-mono text-indigo-900 dark:text-indigo-100">
                  {formatMoney(returnResult.reverseChargeCashFlowSaved)}
                </div>
              </div>
            </div>

            {/* SVG #2: 2026 Global Standard VAT Rate Comparison */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                {t("globalRatesChartTitle")}
              </div>
              <svg
                viewBox="0 0 600 185"
                className="w-full h-auto"
                role="img"
                aria-label={t("globalRatesChartTitle")}
              >
                {GLOBAL_VAT_BENCHMARKS.map((item, idx) => {
                  const x = 22 + idx * 57;
                  const barH = (item.rate / 30) * 125;
                  const isActive = item.code === selectedCountry.code;
                  return (
                    <g key={item.code}>
                      <rect
                        x={x}
                        y={145 - barH}
                        width={36}
                        height={barH}
                        rx={5}
                        className={
                          isActive
                            ? "fill-emerald-600 dark:fill-emerald-400"
                            : "fill-slate-300 dark:fill-slate-700"
                        }
                      />
                      <text
                        x={x + 18}
                        y={139 - barH}
                        textAnchor="middle"
                        className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold"
                      >
                        {item.rate}%
                      </text>
                      <text
                        x={x + 18}
                        y={165}
                        textAnchor="middle"
                        className={
                          isActive
                            ? "fill-emerald-700 dark:fill-emerald-300 text-[11px] font-extrabold"
                            : "fill-slate-500 dark:fill-slate-400 text-[10px] font-semibold"
                        }
                      >
                        {item.label}
                      </text>
                    </g>
                  );
                })}
                <line
                  x1={14}
                  y1={145}
                  x2={586}
                  y2={145}
                  strokeWidth={1}
                  className="stroke-slate-300 dark:stroke-slate-700"
                />
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
