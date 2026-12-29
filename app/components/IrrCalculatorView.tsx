"use client";

import React, { useState, useMemo, useEffect } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  TrendingUp, Calculator, Plus, Trash2, Share2, Printer, Download,
  AlertTriangle, CheckCircle2, Sparkles, Calendar, ClipboardPaste,
  ChevronDown, ChevronUp, BarChart3, LineChart, Table2
} from "lucide-react";
import {
  calculateRegularIrr,
  calculateXirr,
  parseBulkCashFlows,
  buildIrrScheduleCsv,
  type IrrMode,
  type IrrFrequency,
} from "@/lib/utils/irrEngine";

interface XirrRowState {
  id: string;
  date: string;
  amountStr: string;
}

const CURRENCIES = [
  { code: "USD", label: "$ USD" },
  { code: "EUR", label: "€ EUR" },
  { code: "GBP", label: "£ GBP" },
  { code: "CHF", label: "CHF" },
  { code: "CAD", label: "C$ CAD" },
  { code: "AUD", label: "A$ AUD" },
];

function parseSigned(s: string, fallback = 0): number {
  const n = parseFloat(s.replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : fallback;
}

function parseNonNeg(s: string, fallback = 0): number {
  const n = parseFloat(s.replace(/,/g, "").trim());
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

export function IrrCalculatorView({ calcDef }: { calcDef?: CalculatorDef }) {
  void calcDef;
  const locale = useLocale();
  const t = useTranslations("IrrCalculator");

  const defaultCurrency = locale === "de" || locale === "es" || locale === "fr" ? "EUR" : "USD";
  const numberLocale = locale === "de" ? "de-DE" : locale === "fr" ? "fr-FR" : locale === "es" ? "es-ES" : "en-US";

  // Mode, Currency & Frequency
  const [mode, setMode] = useState<IrrMode>("regular");
  const [currencyCode, setCurrencyCode] = useState<string>(defaultCurrency);
  const [frequency, setFrequency] = useState<IrrFrequency>("annual");

  // Regular IRR / MIRR inputs (zero-safe & negative-safe strings)
  const [initialStr, setInitialStr] = useState<string>("100000");
  const [discountStr, setDiscountStr] = useState<string>("8");
  const [showMirrRates, setShowMirrRates] = useState<boolean>(false);
  const [financeRateStr, setFinanceRateStr] = useState<string>("8");
  const [reinvestRateStr, setReinvestRateStr] = useState<string>("8");
  const [cashFlowStrs, setCashFlowStrs] = useState<string[]>(["8000", "8000", "8000", "8000", "128000"]);

  // XIRR Irregular Calendar Dates inputs
  const [xirrRows, setXirrRows] = useState<XirrRowState[]>([
    { id: "x-1", date: "2026-01-15", amountStr: "-100000" },
    { id: "x-2", date: "2026-08-20", amountStr: "-25000" },
    { id: "x-3", date: "2027-04-10", amountStr: "35000" },
    { id: "x-4", date: "2028-02-01", amountStr: "48000" },
    { id: "x-5", date: "2028-11-15", amountStr: "95000" },
  ]);

  // Bulk Paste & UI State
  const [showBulkPaste, setShowBulkPaste] = useState<boolean>(false);
  const [bulkText, setBulkText] = useState<string>("");
  const [bulkError, setBulkError] = useState<boolean>(false);
  const [chartTab, setChartTab] = useState<"npv" | "cumulative">("npv");
  const [toast, setToast] = useState<string | null>(null);

  // URL Hydration on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const cur = params.get("cur");
    if (cur && CURRENCIES.some((c) => c.code === cur.toUpperCase())) {
      setCurrencyCode(cur.toUpperCase());
    }
    const m = params.get("mode");
    if (m === "regular" || m === "xirr") setMode(m);
    const freq = params.get("freq");
    if (freq === "annual" || freq === "quarterly" || freq === "monthly") setFrequency(freq);
    if (params.get("init") && Number.isFinite(Number(params.get("init")))) {
      setInitialStr(String(Math.abs(Number(params.get("init")))));
    }
    if (params.get("dr") && Number.isFinite(Number(params.get("dr")))) {
      setDiscountStr(params.get("dr")!);
      setFinanceRateStr(params.get("dr")!);
      setReinvestRateStr(params.get("dr")!);
    }
    if (params.get("fr") && Number.isFinite(Number(params.get("fr")))) {
      setFinanceRateStr(params.get("fr")!);
      setShowMirrRates(true);
    }
    if (params.get("rr") && Number.isFinite(Number(params.get("rr")))) {
      setReinvestRateStr(params.get("rr")!);
      setShowMirrRates(true);
    }
    const cfParam = params.get("cf");
    if (cfParam) {
      const parsed = cfParam
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s !== "" && Number.isFinite(Number(s)));
      if (parsed.length >= 1) setCashFlowStrs(parsed.slice(0, 50));
    }
  }, []);

  const formatMoney = (val: number, decimals = 0) => {
    const safe = Number.isFinite(val) ? val : 0;
    try {
      return new Intl.NumberFormat(numberLocale, {
        style: "currency",
        currency: currencyCode,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(safe);
    } catch {
      return `${currencyCode} ${safe.toFixed(decimals)}`;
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

  // Run Institutional Engine
  const result = useMemo(() => {
    const dr = parseSigned(discountStr, 10);
    if (mode === "xirr") {
      return calculateXirr({
        entries: xirrRows.map((r) => ({ date: r.date, amount: parseSigned(r.amountStr, 0) })),
        discountRatePct: dr,
      });
    }
    return calculateRegularIrr({
      initialInvestment: parseNonNeg(initialStr, 0),
      cashFlows: cashFlowStrs.map((s) => parseSigned(s, 0)),
      discountRatePct: dr,
      financeRatePct: showMirrRates ? parseSigned(financeRateStr, dr) : dr,
      reinvestRatePct: showMirrRates ? parseSigned(reinvestRateStr, dr) : dr,
      frequency,
    });
  }, [mode, initialStr, discountStr, showMirrRates, financeRateStr, reinvestRateStr, cashFlowStrs, frequency, xirrRows]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  // Institutional Presets
  const applyPreset = (preset: "realestate" | "vc" | "capex" | "xirr") => {
    if (preset === "realestate") {
      setMode("regular");
      setFrequency("annual");
      setInitialStr("100000");
      setDiscountStr("8");
      setFinanceRateStr("7");
      setReinvestRateStr("8");
      setCashFlowStrs(["8000", "8000", "8000", "8000", "128000"]);
    } else if (preset === "vc") {
      setMode("regular");
      setFrequency("annual");
      setInitialStr("250000");
      setDiscountStr("20");
      setFinanceRateStr("12");
      setReinvestRateStr("15");
      setShowMirrRates(true);
      setCashFlowStrs(["-50000", "0", "50000", "180000", "820000"]);
    } else if (preset === "capex") {
      setMode("regular");
      setFrequency("annual");
      setInitialStr("500000");
      setDiscountStr("10");
      setFinanceRateStr("9");
      setReinvestRateStr("10");
      setCashFlowStrs(["120000", "150000", "175000", "190000", "210000"]);
    } else {
      setMode("xirr");
      setDiscountStr("10");
      setXirrRows([
        { id: "x-1", date: "2026-01-15", amountStr: "-100000" },
        { id: "x-2", date: "2026-08-20", amountStr: "-25000" },
        { id: "x-3", date: "2027-04-10", amountStr: "35000" },
        { id: "x-4", date: "2028-02-01", amountStr: "48000" },
        { id: "x-5", date: "2028-11-15", amountStr: "95000" },
      ]);
    }
  };

  const handleApplyBulkPaste = () => {
    const parsed = parseBulkCashFlows(bulkText);
    if (!parsed) {
      setBulkError(true);
      return;
    }
    setBulkError(false);
    setMode("regular");
    setInitialStr(String(parsed.initialInvestment));
    setCashFlowStrs(parsed.cashFlows.map(String));
    setShowBulkPaste(false);
    setBulkText("");
    showToast(t("bulkPasteSuccess"));
  };

  const handleShareLink = () => {
    if (typeof window === "undefined") return;
    const baseUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams({
      mode,
      dr: discountStr || "10",
      cur: currencyCode,
    });
    if (mode === "regular") {
      params.set("init", initialStr || "0");
      params.set("freq", frequency);
      params.set("cf", cashFlowStrs.map((s) => String(parseSigned(s, 0))).join(","));
      if (showMirrRates) {
        params.set("fr", financeRateStr);
        params.set("rr", reinvestRateStr);
      }
    }
    navigator.clipboard?.writeText(`${baseUrl}?${params.toString()}`);
    showToast(t("shareToast"));
  };

  const handleExportCsv = () => {
    const csv = buildIrrScheduleCsv(result, currencyCode);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus_${mode}_dcf_analysis.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(t("csvToast"));
  };

  const periodPrefix =
    frequency === "monthly"
      ? t("periodPrefixMonth")
      : frequency === "quarterly"
      ? t("periodPrefixQuarter")
      : t("periodPrefixYear");

  // SVG Chart 1: NPV Profile Curve (NPV vs Discount Rate)
  const npvSvg = useMemo(() => {
    const pts = result.npvProfile;
    if (pts.length < 2) return null;
    const W = 620;
    const H = 240;
    const padL = 68;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const maxRate = Math.max(1, pts[pts.length - 1].ratePct);
    const vals = pts.map((p) => p.npv);
    const rawMin = Math.min(0, ...vals);
    const rawMax = Math.max(0, ...vals);
    const span = Math.max(1, rawMax - rawMin);
    const minY = rawMin - span * 0.08;
    const maxY = rawMax + span * 0.08;

    const xOf = (rPct: number) => padL + (rPct / maxRate) * innerW;
    const yOf = (val: number) => padT + innerH - ((val - minY) / (maxY - minY)) * innerH;

    const linePath = pts
      .map((p, i) => `${i === 0 ? "M" : "L"} ${xOf(p.ratePct).toFixed(1)} ${yOf(p.npv).toFixed(1)}`)
      .join(" ");

    const zeroY = yOf(0);
    const yTicks = [minY, 0, maxY].map((v) => ({ val: v, y: yOf(v) }));
    const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(maxRate * f));

    const irrInPlot =
      result.annualizedIrrPct !== null &&
      result.annualizedIrrPct >= 0 &&
      result.annualizedIrrPct <= maxRate;

    return { W, H, padL, padR, padT, padB, xOf, yOf, linePath, zeroY, yTicks, xTicks, irrInPlot };
  }, [result.npvProfile, result.annualizedIrrPct]);

  // SVG Chart 2: Cumulative Cash Flow vs Discounted Cumulative PV
  const cumSvg = useMemo(() => {
    const rows = result.schedule;
    if (rows.length < 2) return null;
    const W = 620;
    const H = 240;
    const padL = 68;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const maxX = Math.max(1, rows[rows.length - 1].yearFraction);
    const allVals = rows.flatMap((r) => [r.cumulativeCashFlow, r.cumulativePresentValue]);
    const rawMin = Math.min(0, ...allVals);
    const rawMax = Math.max(0, ...allVals);
    const span = Math.max(1, rawMax - rawMin);
    const minY = rawMin - span * 0.08;
    const maxY = rawMax + span * 0.08;

    const xOf = (yr: number) => padL + (yr / maxX) * innerW;
    const yOf = (val: number) => padT + innerH - ((val - minY) / (maxY - minY)) * innerH;

    const cfPath = rows
      .map((r, i) => `${i === 0 ? "M" : "L"} ${xOf(r.yearFraction).toFixed(1)} ${yOf(r.cumulativeCashFlow).toFixed(1)}`)
      .join(" ");
    const pvPath = rows
      .map((r, i) => `${i === 0 ? "M" : "L"} ${xOf(r.yearFraction).toFixed(1)} ${yOf(r.cumulativePresentValue).toFixed(1)}`)
      .join(" ");

    const zeroY = yOf(0);
    const yTicks = [minY, 0, maxY].map((v) => ({ val: v, y: yOf(v) }));
    const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Number((maxX * f).toFixed(1)));

    return { W, H, padL, padR, padT, padB, xOf, yOf, cfPath, pvPath, zeroY, yTicks, xTicks };
  }, [result.schedule]);

  const compactTick = (val: number) => {
    const abs = Math.abs(val);
    const sign = val < 0 ? "-" : "";
    if (abs >= 1_000_000) return `${sign}${currencySymbol}${(abs / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${sign}${currencySymbol}${(abs / 1_000).toFixed(0)}k`;
    return `${sign}${currencySymbol}${Math.round(abs)}`;
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-[#518231] text-white text-sm font-semibold shadow-xl">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Quick Institutional Presets */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3 print:hidden">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mr-1">
          <Sparkles size={13} className="text-[#518231]" />
          {t("presetsLabel")}:
        </span>
        {(
          [
            { id: "realestate", label: t("presetRealEstate") },
            { id: "vc", label: t("presetVc") },
            { id: "capex", label: t("presetCapex") },
            { id: "xirr", label: t("presetXirr") },
          ] as const
        ).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p.id)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#518231] hover:text-[#518231] transition-colors"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Main Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Top Mode & Currency Strip */}
        <div className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 px-5 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="inline-flex bg-slate-200/70 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 self-start">
            <button
              type="button"
              onClick={() => setMode("regular")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                mode === "regular"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Calculator size={14} /> {t("modeRegular")}
            </button>
            <button
              type="button"
              onClick={() => setMode("xirr")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                mode === "xirr"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Calendar size={14} /> {t("modeXirr")}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {mode === "regular" && (
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t("frequencyLabel")}:</span>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as IrrFrequency)}
                  className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value="annual">{t("freqAnnual")}</option>
                  <option value="quarterly">{t("freqQuarterly")}</option>
                  <option value="monthly">{t("freqMonthly")}</option>
                </select>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t("currencyLabel")}:</span>
              <select
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value)}
                className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12">
          {/* LEFT: Cash Flow Inputs (6 cols) */}
          <div className="xl:col-span-6 p-5 sm:p-6 border-b xl:border-b-0 xl:border-r border-slate-200 dark:border-slate-800 space-y-5">
            {/* Discount Rate (Shared) + Initial Investment (Regular Mode) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {mode === "regular" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    {t("initialInvestmentLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs font-bold">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="any"
                      value={initialStr}
                      onChange={(e) => setInitialStr(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-[#518231]"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{t("initialInvestmentHint")}</p>
                </div>
              )}

              <div className={`space-y-1.5 ${mode === "xirr" ? "sm:col-span-2" : ""}`}>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                  {t("discountRateLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.25"
                    value={discountStr}
                    onChange={(e) => setDiscountStr(e.target.value)}
                    className="w-full px-3 pr-8 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-[#518231]"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-slate-400 text-xs font-bold">%</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t("discountRateHint")}</p>
              </div>
            </div>

            {/* Collapsible MIRR Finance & Reinvestment Rates (Regular Mode) */}
            {mode === "regular" && (
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowMirrRates(!showMirrRates)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  <span>{t("mirrRatesToggle")}</span>
                  {showMirrRates ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
                {showMirrRates && (
                  <div className="p-3.5 grid grid-cols-2 gap-3 bg-white dark:bg-slate-900">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        {t("financeRateLabel")}
                      </label>
                      <input
                        type="number"
                        step="0.25"
                        value={financeRateStr}
                        onChange={(e) => setFinanceRateStr(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        {t("reinvestRateLabel")}
                      </label>
                      <input
                        type="number"
                        step="0.25"
                        value={reinvestRateStr}
                        onChange={(e) => setReinvestRateStr(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Regular Cash Flow Rows */}
            {mode === "regular" ? (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {t("futureCashFlowsLabel")}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowBulkPaste(!showBulkPaste)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#518231] dark:text-[#86c959] hover:underline print:hidden"
                  >
                    <ClipboardPaste size={13} /> {t("bulkPasteToggle")}
                  </button>
                </div>

                {showBulkPaste && (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                    <textarea
                      rows={3}
                      value={bulkText}
                      onChange={(e) => {
                        setBulkText(e.target.value);
                        setBulkError(false);
                      }}
                      placeholder={t("bulkPastePlaceholder")}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-white"
                    />
                    {bulkError && <p className="text-[11px] text-red-500 font-semibold">{t("bulkPasteError")}</p>}
                    <button
                      type="button"
                      onClick={handleApplyBulkPaste}
                      className="px-3 py-1.5 rounded-lg bg-[#518231] hover:bg-[#436a28] text-white text-xs font-bold"
                    >
                      {t("bulkPasteApply")}
                    </button>
                  </div>
                )}

                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {cashFlowStrs.map((cfStr, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-16 shrink-0 text-center py-2 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs font-mono">
                        {periodPrefix} {idx + 1}
                      </span>
                      <div className="relative flex-1">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs font-bold">
                          {currencySymbol}
                        </span>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={cfStr}
                          onChange={(e) => {
                            const next = [...cashFlowStrs];
                            next[idx] = e.target.value;
                            setCashFlowStrs(next);
                          }}
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#518231]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (cashFlowStrs.length > 1) {
                            setCashFlowStrs(cashFlowStrs.filter((_, i) => i !== idx));
                          }
                        }}
                        disabled={cashFlowStrs.length <= 1}
                        className="p-2 text-slate-400 hover:text-red-500 disabled:opacity-25 transition-colors print:hidden"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setCashFlowStrs([...cashFlowStrs, "0"])}
                  className="w-full py-2.5 border-2 border-dashed border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#518231] hover:text-[#518231] rounded-xl text-xs font-bold transition-colors print:hidden"
                >
                  {t("addPeriodBtn")}
                </button>
              </div>
            ) : (
              /* XIRR Irregular Calendar Dates Rows */
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t("xirrHint")}</p>
                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {xirrRows.map((row, idx) => (
                    <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="date"
                        value={row.date}
                        onChange={(e) => {
                          const next = [...xirrRows];
                          next[idx] = { ...row, date: e.target.value };
                          setXirrRows(next);
                        }}
                        className="col-span-5 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-mono"
                      />
                      <div className="col-span-6 relative">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 text-xs font-bold">
                          {currencySymbol}
                        </span>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={row.amountStr}
                          onChange={(e) => {
                            const next = [...xirrRows];
                            next[idx] = { ...row, amountStr: e.target.value };
                            setXirrRows(next);
                          }}
                          className="w-full pl-8 pr-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-mono font-semibold"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (xirrRows.length > 2) {
                            setXirrRows(xirrRows.filter((r) => r.id !== row.id));
                          }
                        }}
                        disabled={xirrRows.length <= 2}
                        className="col-span-1 flex justify-center p-1.5 text-slate-400 hover:text-red-500 disabled:opacity-25 print:hidden"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const lastDate = xirrRows[xirrRows.length - 1]?.date || "2026-01-01";
                    const d = new Date(lastDate + "T00:00:00Z");
                    d.setUTCFullYear(d.getUTCFullYear() + 1);
                    setXirrRows([
                      ...xirrRows,
                      { id: `x-${Date.now()}`, date: d.toISOString().slice(0, 10), amountStr: "25000" },
                    ]);
                  }}
                  className="w-full py-2.5 border-2 border-dashed border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#518231] hover:text-[#518231] rounded-xl text-xs font-bold transition-colors print:hidden"
                >
                  <span className="inline-flex items-center gap-1">
                    <Plus size={14} /> {t("addDateRowBtn")}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* RIGHT: Executive KPI Dashboard (6 cols) */}
          <div className="xl:col-span-6 p-5 sm:p-6 space-y-5">
            {/* Adaptive Light + Dark Hero IRR + NPV Panel */}
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-slate-900 dark:text-white space-y-4 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Hero IRR / XIRR */}
                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/70 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {mode === "xirr" ? t("xirrLabel") : t("irrLabel")}
                    </span>
                    {result.isCalculable && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          result.beatsHurdle
                            ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40"
                            : "bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40"
                        }`}
                      >
                        {result.beatsHurdle ? t("beatsHurdleBadge") : t("belowHurdleBadge")}
                      </span>
                    )}
                  </div>
                  {result.isCalculable && result.annualizedIrrPct !== null ? (
                    <div className="text-3xl font-black font-mono text-[#518231] dark:text-[#9ad96e]">
                      {result.annualizedIrrPct.toFixed(2)}%
                    </div>
                  ) : (
                    <div className="text-lg font-extrabold text-red-600 dark:text-red-400">{t("cannotCalculate")}</div>
                  )}
                  {result.isCalculable && result.periodsPerYear > 1 && result.periodicIrrPct !== null && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 font-mono">
                      {t("periodicIrrNote", { rate: result.periodicIrrPct.toFixed(2) })}
                    </p>
                  )}
                  {!result.isCalculable && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {result.reason === "no-sign-change" ? t("noSignChangeHint") : t("noConvergenceHint")}
                    </p>
                  )}
                </div>

                {/* Hero NPV / XNPV */}
                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/70 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {mode === "xirr" ? t("xnpvLabel") : t("npvLabel")}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        result.npv >= 0
                          ? "bg-blue-100 dark:bg-blue-500/20 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-500/40"
                          : "bg-red-100 dark:bg-red-500/20 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-500/40"
                      }`}
                    >
                      {result.npv >= 0 ? t("valueAddedBadge") : t("valueDestroyedBadge")}
                    </span>
                  </div>
                  <div
                    className={`text-3xl font-black font-mono ${
                      result.npv >= 0 ? "text-blue-700 dark:text-blue-300" : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {formatMoney(result.npv, 0)}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    @ {result.discountRatePct.toFixed(2)}% WACC
                  </p>
                </div>
              </div>

              {/* Multiple-IRR Descartes Sign-Change Warning */}
              {result.multipleIrrWarning && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/35 text-xs text-amber-900 dark:text-amber-200 flex gap-2.5">
                  <AlertTriangle size={16} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">{t("multipleIrrTitle", { count: result.signChanges })}</p>
                    <p className="text-[11px] opacity-90">{t("multipleIrrBody", { count: result.signChanges })}</p>
                  </div>
                </div>
              )}

              {/* 6-Cell Institutional Capital Budgeting Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase block">{t("mirrLabel")}</span>
                  <span className="font-mono font-extrabold text-sm text-slate-900 dark:text-white">
                    {result.mirrPct !== null ? `${result.mirrPct.toFixed(2)}%` : "—"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase block">{t("piLabel")}</span>
                  <span className="font-mono font-extrabold text-sm text-slate-900 dark:text-white">
                    {result.profitabilityIndex !== null ? `${result.profitabilityIndex.toFixed(2)}×` : "—"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase block">{t("moicLabel")}</span>
                  <span className="font-mono font-extrabold text-sm text-emerald-700 dark:text-emerald-300">
                    {result.equityMultiple !== null ? `${result.equityMultiple.toFixed(2)}×` : "—"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase block">{t("paybackLabel")}</span>
                  <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                    {result.paybackYears !== null
                      ? `${result.paybackYears.toFixed(2)} ${t("yearsSuffix")}`
                      : t("notRecovered")}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase block">{t("discPaybackLabel")}</span>
                  <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                    {result.discountedPaybackYears !== null
                      ? `${result.discountedPaybackYears.toFixed(2)} ${t("yearsSuffix")}`
                      : t("notRecovered")}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase block">
                    {t("netProfitLabel")} / {t("totalRoiLabel")}
                  </span>
                  <span
                    className={`font-mono font-bold text-sm ${
                      result.netProfit >= 0 ? "text-emerald-700 dark:text-emerald-300" : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {formatMoney(result.netProfit, 0)} ({result.totalRoiPct.toFixed(1)}%)
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-3 gap-2 pt-1 print:hidden">
                <button
                  type="button"
                  onClick={handleShareLink}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white"
                >
                  <Share2 size={14} /> {t("shareBtn")}
                </button>
                <button
                  type="button"
                  onClick={() => typeof window !== "undefined" && window.print()}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white"
                >
                  <Printer size={14} /> {t("printBtn")}
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#518231] hover:bg-[#436a28] text-white text-xs font-bold"
                >
                  <Download size={14} /> {t("exportCsvBtn")}
                </button>
              </div>
            </div>

            {/* Dual Native SVG Chart Panel (NPV Profile Curve vs Cumulative Breakeven) */}
            <div className="bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <TrendingUp size={15} className="text-[#518231]" />
                  {chartTab === "npv" ? t("npvChartTitle") : t("cumChartTitle")}
                </h3>
                <div className="inline-flex bg-slate-200/70 dark:bg-slate-900 p-0.5 rounded-lg text-[11px] font-bold print:hidden">
                  <button
                    type="button"
                    onClick={() => setChartTab("npv")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md ${
                      chartTab === "npv"
                        ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    <LineChart size={12} /> {t("chartTabNpv")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartTab("cumulative")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md ${
                      chartTab === "cumulative"
                        ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    <BarChart3 size={12} /> {t("chartTabCumulative")}
                  </button>
                </div>
              </div>

              {chartTab === "npv" && npvSvg && (
                <svg viewBox={`0 0 ${npvSvg.W} ${npvSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t("npvChartTitle")}>
                  {npvSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line
                        x1={npvSvg.padL}
                        x2={npvSvg.W - npvSvg.padR}
                        y1={tk.y}
                        y2={tk.y}
                        stroke="currentColor"
                        className={tk.val === 0 ? "text-slate-400 dark:text-slate-600" : "text-slate-200 dark:text-slate-800"}
                        strokeDasharray={tk.val === 0 ? "4 3" : undefined}
                        strokeWidth={tk.val === 0 ? "1.5" : "1"}
                      />
                      <text x={npvSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
                        {compactTick(tk.val)}
                      </text>
                    </g>
                  ))}
                  {npvSvg.xTicks.map((rVal, i) => (
                    <text key={i} x={npvSvg.xOf(rVal)} y={npvSvg.H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
                      {rVal}%
                    </text>
                  ))}
                  <path d={npvSvg.linePath} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinejoin="round" />
                  {npvSvg.irrInPlot && result.annualizedIrrPct !== null && (
                    <g>
                      <circle
                        cx={npvSvg.xOf(result.annualizedIrrPct)}
                        cy={npvSvg.zeroY}
                        r="5.5"
                        fill="#518231"
                        className="stroke-white dark:stroke-slate-950"
                        strokeWidth="2"
                      />
                      <text
                        x={npvSvg.xOf(result.annualizedIrrPct)}
                        y={Math.max(16, npvSvg.zeroY - 11)}
                        textAnchor="middle"
                        className="fill-[#518231] dark:fill-[#86c959] text-[11px] font-mono font-bold"
                      >
                        {t("irrCrossingTag", { rate: result.annualizedIrrPct.toFixed(2) })}
                      </text>
                    </g>
                  )}
                </svg>
              )}

              {chartTab === "cumulative" && cumSvg && (
                <>
                  <div className="flex items-center gap-4 text-[11px] font-semibold">
                    <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <span className="w-3 h-1 rounded bg-[#518231] inline-block" /> {t("legendCumCf")}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <span className="w-3 h-0.5 border-t-2 border-dashed border-blue-500 inline-block" /> {t("legendCumPv")}
                    </span>
                  </div>
                  <svg viewBox={`0 0 ${cumSvg.W} ${cumSvg.H}`} className="w-full h-auto overflow-visible" role="img" aria-label={t("cumChartTitle")}>
                    {cumSvg.yTicks.map((tk, i) => (
                      <g key={i}>
                        <line
                          x1={cumSvg.padL}
                          x2={cumSvg.W - cumSvg.padR}
                          y1={tk.y}
                          y2={tk.y}
                          stroke="currentColor"
                          className={tk.val === 0 ? "text-slate-400 dark:text-slate-600" : "text-slate-200 dark:text-slate-800"}
                          strokeDasharray={tk.val === 0 ? "4 3" : undefined}
                          strokeWidth={tk.val === 0 ? "1.5" : "1"}
                        />
                        <text x={cumSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
                          {compactTick(tk.val)}
                        </text>
                      </g>
                    ))}
                    {cumSvg.xTicks.map((yr, i) => (
                      <text key={i} x={cumSvg.xOf(yr)} y={cumSvg.H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
                        {t("periodPrefixYear")} {yr}
                      </text>
                    ))}
                    <path d={cumSvg.pvPath} fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="5 4" />
                    <path d={cumSvg.cfPath} fill="none" stroke="#518231" strokeWidth="2.5" strokeLinejoin="round" />
                  </svg>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Discounted Cash Flow (DCF) Schedule Table */}
      {result.schedule.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Table2 size={17} className="text-[#518231]" />
              {t("dcfTableTitle")}
            </h3>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 print:hidden"
            >
              <Download size={13} /> {t("exportCsvBtn")}
            </button>
          </div>
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-xs text-left border-collapse min-w-[640px]">
              <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] uppercase text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-3.5 py-3">{mode === "xirr" ? t("dateCol") : t("colPeriod")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colYears")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colCf")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colDf")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colPv")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colCumCf")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colCumPv")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                {result.schedule.map((row) => (
                  <tr key={row.index} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="px-3.5 py-2.5 font-bold text-slate-800 dark:text-slate-200">
                      {mode === "xirr" ? row.date : `${periodPrefix} ${row.index}`}
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-slate-500">{row.yearFraction.toFixed(2)}</td>
                    <td
                      className={`px-3.5 py-2.5 text-right font-bold ${
                        row.cashFlow >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {formatMoney(row.cashFlow, 2)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-slate-500">{row.discountFactor.toFixed(4)}</td>
                    <td className="px-3.5 py-2.5 text-right text-slate-800 dark:text-slate-200">
                      {formatMoney(row.presentValue, 2)}
                    </td>
                    <td
                      className={`px-3.5 py-2.5 text-right font-semibold ${
                        row.cumulativeCashFlow >= 0
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {formatMoney(row.cumulativeCashFlow, 2)}
                    </td>
                    <td
                      className={`px-3.5 py-2.5 text-right font-semibold ${
                        row.cumulativePresentValue >= 0
                          ? "text-blue-700 dark:text-blue-400"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {formatMoney(row.cumulativePresentValue, 2)}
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
