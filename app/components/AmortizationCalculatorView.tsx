"use client";

import React, { useState, useEffect, useMemo } from "react";
import { CalculatorDef } from "@/lib/types";
import { useTranslations, useLocale } from "next-intl";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Calendar,
  Download,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  TrendingDown,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Landmark,
  Flag,
} from "lucide-react";
import {
  calculateAmortization,
  buildAmortizationScheduleCsv,
  type AmortizationMethod,
  type CompoundingMode,
  type PaymentFrequency,
} from "@/lib/utils/amortizationEngine";

interface AmortizationCalculatorViewProps {
  calcDef: CalculatorDef;
}

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "CAD", symbol: "C$" },
  { code: "AUD", symbol: "A$" },
  { code: "CHF", symbol: "CHF " },
] as const;

function parseNum(raw: string, fallback = 0): number {
  if (raw.trim() === "") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

export function AmortizationCalculatorView({ calcDef }: AmortizationCalculatorViewProps) {
  const t = useTranslations("AmortizationCalculator");
  const locale = useLocale();

  const isEuroLocale = locale === "de" || locale === "fr" || locale === "es";
  const defaultCurrency = isEuroLocale ? "EUR" : "USD";
  const defaultLoanAmount = Number(calcDef?.defaultValues?.loanAmount ?? 300000);
  const defaultRate = Number(calcDef?.defaultValues?.interestRate ?? (isEuroLocale ? 3.8 : 6.25));
  const defaultYears = Number(calcDef?.defaultValues?.loanTerm ?? 30);

  const [currencyCode, setCurrencyCode] = useState<string>(defaultCurrency);
  const [loanAmountStr, setLoanAmountStr] = useState<string>(String(defaultLoanAmount));
  const [interestRateStr, setInterestRateStr] = useState<string>(String(defaultRate));
  const [yearsStr, setYearsStr] = useState<string>(String(defaultYears));
  const [monthsStr, setMonthsStr] = useState<string>("0");

  const [startMonth, setStartMonth] = useState<number>(12);
  const [startYear, setStartYear] = useState<number>(2026);
  const [paymentFreq, setPaymentFreq] = useState<PaymentFrequency>("monthly");
  const [method, setMethod] = useState<AmortizationMethod>("fixedPayment");
  const [compounding, setCompounding] = useState<CompoundingMode>("monthly");

  // 3-layer extra payment controls
  const [showExtras, setShowExtras] = useState<boolean>(true);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [extraMonthlyStr, setExtraMonthlyStr] = useState<string>("0");
  const [extraYearlyStr, setExtraYearlyStr] = useState<string>("0");
  const [extraYearlyMonth, setExtraYearlyMonth] = useState<number>(12);
  const [extraOneTimeStr, setExtraOneTimeStr] = useState<string>("0");
  const [extraOneTimeMonthStr, setExtraOneTimeMonthStr] = useState<string>("12");

  // Chart & schedule UI state
  const [chartTab, setChartTab] = useState<"curve" | "donut">("curve");
  const [scheduleTab, setScheduleTab] = useState<"annual" | "monthly">("annual");
  const [showAllMonths, setShowAllMonths] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const currencySymbol = useMemo(
    () => CURRENCIES.find((c) => c.code === currencyCode)?.symbol || "$",
    [currencyCode]
  );

  // Hydrate inputs from URL query parameters on mount (fixes financeMatrices.ts deep-links!)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;

    const amt = params.get("loan_amount") ?? params.get("amount") ?? params.get("principal");
    const rate = params.get("interest_rate") ?? params.get("apr") ?? params.get("rate");
    const termY = params.get("loan_term") ?? params.get("years");
    const termM = params.get("months") ?? params.get("loan_term_months");
    const exMo = params.get("extra_monthly") ?? params.get("extra");
    const exYr = params.get("extra_yearly");
    const exOne = params.get("extra_onetime");
    const qMethod = params.get("method");
    const qComp = params.get("compounding");

    if (amt !== null && !Number.isNaN(Number(amt))) {
      setLoanAmountStr(String(Math.max(0, Number(amt))));
    }
    if (rate !== null && !Number.isNaN(Number(rate))) {
      setInterestRateStr(String(Math.max(0, Number(rate))));
    }
    if (termY !== null && !Number.isNaN(Number(termY))) {
      setYearsStr(String(Math.max(0, Math.round(Number(termY)))));
      setMonthsStr("0");
    } else if (termM !== null && !Number.isNaN(Number(termM))) {
      const totalM = Math.max(1, Math.round(Number(termM)));
      setYearsStr(String(Math.floor(totalM / 12)));
      setMonthsStr(String(totalM % 12));
    }
    if (exMo !== null && !Number.isNaN(Number(exMo))) {
      setExtraMonthlyStr(String(Math.max(0, Number(exMo))));
      if (Number(exMo) > 0) setShowExtras(true);
    }
    if (exYr !== null && !Number.isNaN(Number(exYr))) {
      setExtraYearlyStr(String(Math.max(0, Number(exYr))));
      if (Number(exYr) > 0) setShowExtras(true);
    }
    if (exOne !== null && !Number.isNaN(Number(exOne))) {
      setExtraOneTimeStr(String(Math.max(0, Number(exOne))));
      if (Number(exOne) > 0) setShowExtras(true);
    }
    if (qMethod === "fixedPayment" || qMethod === "fixedPrincipal") {
      setMethod(qMethod);
      if (qMethod === "fixedPrincipal") setShowAdvanced(true);
    }
    if (qComp === "monthly" || qComp === "semiAnnual") {
      setCompounding(qComp);
      if (qComp === "semiAnnual") setShowAdvanced(true);
    }
  }, []);

  const loanAmount = parseNum(loanAmountStr, 0);
  const interestRate = parseNum(interestRateStr, 0);
  const termYears = Math.round(parseNum(yearsStr, 0));
  const termMonths = Math.round(parseNum(monthsStr, 0));
  const extraMonthly = parseNum(extraMonthlyStr, 0);
  const extraYearly = parseNum(extraYearlyStr, 0);
  const extraOneTime = parseNum(extraOneTimeStr, 0);
  const extraOneTimeMonth = Math.max(1, Math.round(parseNum(extraOneTimeMonthStr, 12)));

  const result = useMemo(
    () =>
      calculateAmortization({
        loanAmount,
        interestRate,
        termYears,
        termMonths,
        startYear,
        startMonth,
        method,
        compounding,
        extraMonthly,
        extraMonthlyStartMonth: 1,
        extraYearly,
        extraYearlyMonth,
        extraOneTime,
        extraOneTimeMonth,
      }),
    [
      loanAmount,
      interestRate,
      termYears,
      termMonths,
      startYear,
      startMonth,
      method,
      compounding,
      extraMonthly,
      extraYearly,
      extraYearlyMonth,
      extraOneTime,
      extraOneTimeMonth,
    ]
  );

  const fmtMoney = (val: number, decimals = 2) => {
    const safe = Number.isFinite(val) ? val : 0;
    const formatted = Math.abs(safe).toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    const sign = safe < 0 ? "-" : "";
    return currencyCode === "EUR" ? `${sign}${formatted} €` : `${sign}${currencySymbol}${formatted}`;
  };

  const fmtMonthsDuration = (totalMo: number) => {
    const y = Math.floor(totalMo / 12);
    const m = totalMo % 12;
    const parts: string[] = [];
    if (y > 0) parts.push(`${y} ${y === 1 ? t("yearShort") : t("yearsShort")}`);
    if (m > 0 || parts.length === 0) parts.push(`${m} ${m === 1 ? t("monthShort") : t("monthsShort")}`);
    return parts.join(" ");
  };

  const applyPreset = (amt: number, rate: number, yrs: number, mos = 0) => {
    setLoanAmountStr(String(amt));
    setInterestRateStr(String(rate));
    setYearsStr(String(yrs));
    setMonthsStr(String(mos));
  };

  const handleReset = () => {
    setLoanAmountStr(String(defaultLoanAmount));
    setInterestRateStr(String(defaultRate));
    setYearsStr(String(defaultYears));
    setMonthsStr("0");
    setStartMonth(12);
    setStartYear(2026);
    setPaymentFreq("monthly");
    setMethod("fixedPayment");
    setCompounding("monthly");
    setExtraMonthlyStr("0");
    setExtraYearlyStr("0");
    setExtraYearlyMonth(12);
    setExtraOneTimeStr("0");
    setExtraOneTimeMonthStr("12");
  };

  const handleCopyLink = async () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("loan_amount", String(loanAmount));
    url.searchParams.set("interest_rate", String(interestRate));
    url.searchParams.set("years", String(termYears));
    if (termMonths > 0) url.searchParams.set("months", String(termMonths));
    if (extraMonthly > 0) url.searchParams.set("extra_monthly", String(extraMonthly));
    if (extraYearly > 0) url.searchParams.set("extra_yearly", String(extraYearly));
    if (extraOneTime > 0) url.searchParams.set("extra_onetime", String(extraOneTime));
    if (method !== "fixedPayment") url.searchParams.set("method", method);
    if (compounding !== "monthly") url.searchParams.set("compounding", compounding);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleExportCsv = () => {
    if (!result.valid || result.monthlySchedule.length === 0) return;
    const csv = buildAmortizationScheduleCsv(result.monthlySchedule, currencySymbol);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = "amortization-schedule.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  };

  const donutData = useMemo(
    () => [
      { name: t("principalLabel"), value: result.loanAmount, color: "#518231" },
      { name: t("interestLabel"), value: result.totalInterest, color: "#f59e0b" },
    ],
    [result.loanAmount, result.totalInterest, t]
  );

  const monthLabels = [
    t("m1"), t("m2"), t("m3"), t("m4"), t("m5"), t("m6"),
    t("m7"), t("m8"), t("m9"), t("m10"), t("m11"), t("m12"),
  ];

  const displayedMonths = showAllMonths
    ? result.monthlySchedule
    : result.monthlySchedule.slice(0, 24);

  const inputBaseClass =
    "w-full py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#518231] focus:border-[#518231] transition-all text-sm font-semibold shadow-sm";

  return (
    <div className="space-y-6">
      {/* Main Interactive Calculator Container */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-black/30 border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Top Bar: Title, Currency, Share, Reset & 1-Click Presets */}
        <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#518231]/15 text-[#518231] dark:text-[#6fa844] flex items-center justify-center">
                <Landmark className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {calcDef.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5">
                <label htmlFor="amort-currency" className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t("currencyLabel")}:
                </label>
                <select
                  id="amort-currency"
                  value={currencyCode}
                  onChange={(e) => setCurrencyCode(e.target.value)}
                  className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code} className="bg-white dark:bg-slate-900">
                      {c.code} ({c.symbol.trim()})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#518231] hover:text-[#518231] transition-colors"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedLink ? t("copied") : t("copyLink")}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t("reset")}
              </button>
            </div>
          </div>

          {/* 1-Click Loan Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
              {t("presetsLabel")}:
            </span>
            {[
              { label: t("presetMortgage30"), amt: 350000, rate: isEuroLocale ? 3.8 : 6.25, yrs: 30 },
              { label: t("presetMortgage15"), amt: 350000, rate: isEuroLocale ? 3.4 : 5.65, yrs: 15 },
              { label: t("presetAuto5"), amt: 30000, rate: isEuroLocale ? 5.49 : 6.25, yrs: 5 },
              { label: t("presetPersonal10"), amt: 25000, rate: 7.5, yrs: 10 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.amt, p.rate, p.yrs, 0)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#518231] hover:text-[#518231] dark:hover:text-[#7ac14d] transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT: Inputs (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Loan Amount */}
            <div className="space-y-1.5">
              <label htmlFor="amort-loan-amount" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("loanAmount")}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                  {currencySymbol.trim()}
                </span>
                <input
                  id="amort-loan-amount"
                  type="number"
                  min={0}
                  step={1000}
                  value={loanAmountStr}
                  onChange={(e) => setLoanAmountStr(e.target.value)}
                  className={`${inputBaseClass} pl-9 pr-4`}
                />
              </div>
            </div>

            {/* Interest Rate (0% APR Safe!) */}
            <div className="space-y-1.5">
              <label htmlFor="amort-interest-rate" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("interestRate")}
              </label>
              <div className="relative">
                <input
                  id="amort-interest-rate"
                  type="number"
                  min={0}
                  max={50}
                  step="0.05"
                  value={interestRateStr}
                  onChange={(e) => setInterestRateStr(e.target.value)}
                  className={`${inputBaseClass} pl-4 pr-9`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">%</span>
              </div>
            </div>

            {/* Loan Term: Years + Months + Quick Pills */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t("loanTerm")}</label>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <input
                    aria-label={t("years")}
                    type="number"
                    min={0}
                    max={50}
                    value={yearsStr}
                    onChange={(e) => setYearsStr(e.target.value)}
                    className={`${inputBaseClass} pl-3.5 pr-16`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                    {t("years")}
                  </span>
                </div>
                <div className="relative">
                  <input
                    aria-label={t("months")}
                    type="number"
                    min={0}
                    max={600}
                    value={monthsStr}
                    onChange={(e) => setMonthsStr(e.target.value)}
                    className={`${inputBaseClass} pl-3.5 pr-16`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                    {t("months")}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[5, 10, 15, 20, 30].map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => {
                      setYearsStr(String(y));
                      setMonthsStr("0");
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      termYears === y && termMonths === 0
                        ? "bg-[#518231] text-white border-[#518231]"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#518231]"
                    }`}
                  >
                    {y} {t("years")}
                  </button>
                ))}
              </div>
            </div>

            {/* Start Date Picker */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#518231]" />
                {t("startDateLabel")}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <select
                  aria-label={t("month")}
                  value={startMonth}
                  onChange={(e) => setStartMonth(Number(e.target.value))}
                  className={`${inputBaseClass} px-3 cursor-pointer`}
                >
                  {monthLabels.map((lbl, idx) => (
                    <option key={lbl} value={idx + 1} className="bg-white dark:bg-slate-900">
                      {lbl}
                    </option>
                  ))}
                </select>
                <input
                  aria-label={t("colYear")}
                  type="number"
                  min={2000}
                  max={2075}
                  value={startYear}
                  onChange={(e) => setStartYear(Number(e.target.value) || 2026)}
                  className={`${inputBaseClass} px-3.5`}
                />
              </div>
            </div>

            {/* 3-Layer Extra Payments Panel */}
            <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowExtras((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/40 dark:hover:bg-emerald-900/30 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4" />
                  {t("extraPaymentsHeading")}
                </span>
                {showExtras ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showExtras && (
                <div className="px-4 pb-4 pt-2 space-y-3 border-t border-emerald-200/60 dark:border-emerald-900/50">
                  <div className="space-y-1">
                    <label htmlFor="amort-extra-monthly" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t("extraMonthly")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                        {currencySymbol.trim()}
                      </span>
                      <input
                        id="amort-extra-monthly"
                        type="number"
                        min={0}
                        step={50}
                        value={extraMonthlyStr}
                        onChange={(e) => setExtraMonthlyStr(e.target.value)}
                        className={`${inputBaseClass} pl-8 pr-3`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2 space-y-1">
                      <label htmlFor="amort-extra-yearly" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t("extraYearly")}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                          {currencySymbol.trim()}
                        </span>
                        <input
                          id="amort-extra-yearly"
                          type="number"
                          min={0}
                          step={250}
                          value={extraYearlyStr}
                          onChange={(e) => setExtraYearlyStr(e.target.value)}
                          className={`${inputBaseClass} pl-8 pr-2`}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="amort-extra-yearly-mo" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t("month")}
                      </label>
                      <select
                        id="amort-extra-yearly-mo"
                        value={extraYearlyMonth}
                        onChange={(e) => setExtraYearlyMonth(Number(e.target.value))}
                        className={`${inputBaseClass} px-2 cursor-pointer`}
                      >
                        {monthLabels.map((lbl, idx) => (
                          <option key={lbl} value={idx + 1} className="bg-white dark:bg-slate-900">
                            {lbl}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2 space-y-1">
                      <label htmlFor="amort-extra-onetime" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t("extraOneTime")}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                          {currencySymbol.trim()}
                        </span>
                        <input
                          id="amort-extra-onetime"
                          type="number"
                          min={0}
                          step={1000}
                          value={extraOneTimeStr}
                          onChange={(e) => setExtraOneTimeStr(e.target.value)}
                          className={`${inputBaseClass} pl-8 pr-2`}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="amort-extra-onetime-mo" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t("extraOneTimeMonth")}
                      </label>
                      <input
                        id="amort-extra-onetime-mo"
                        type="number"
                        min={1}
                        max={600}
                        value={extraOneTimeMonthStr}
                        onChange={(e) => setExtraOneTimeMonthStr(e.target.value)}
                        className={`${inputBaseClass} px-2.5`}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Advanced Method & Compounding */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/40 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#518231]" />
                  {t("advancedHeading")}
                </span>
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showAdvanced && (
                <div className="px-4 pb-4 pt-2 space-y-3 border-t border-slate-200/70 dark:border-slate-800">
                  <div className="space-y-1">
                    <label htmlFor="amort-method" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("methodLabel")}
                    </label>
                    <select
                      id="amort-method"
                      value={method}
                      onChange={(e) => setMethod(e.target.value as AmortizationMethod)}
                      className={`${inputBaseClass} px-3 cursor-pointer`}
                    >
                      <option value="fixedPayment" className="bg-white dark:bg-slate-900">
                        {t("methodFixedPayment")}
                      </option>
                      <option value="fixedPrincipal" className="bg-white dark:bg-slate-900">
                        {t("methodFixedPrincipal")}
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="amort-compounding" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("compoundingLabel")}
                    </label>
                    <select
                      id="amort-compounding"
                      value={compounding}
                      onChange={(e) => setCompounding(e.target.value as CompoundingMode)}
                      className={`${inputBaseClass} px-3 cursor-pointer`}
                    >
                      <option value="monthly" className="bg-white dark:bg-slate-900">
                        {t("compoundingMonthly")}
                      </option>
                      <option value="semiAnnual" className="bg-white dark:bg-slate-900">
                        {t("compoundingSemiAnnual")}
                      </option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Results, Savings Banner, Milestones & Charts (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="bg-slate-50 dark:bg-slate-950/70 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 flex-1 flex flex-col gap-5">
              {!result.valid ? (
                <div className="flex-1 flex items-center justify-center text-center text-slate-500 dark:text-slate-400 text-sm font-medium min-h-[260px] px-4">
                  {t("invalidPrompt")}
                </div>
              ) : (
                <>
                  {/* Hero Payment + Monthly / Biweekly Toggle */}
                  <div className="text-center pb-5 border-b border-slate-200 dark:border-slate-800">
                    {method === "fixedPayment" && (
                      <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-1 mb-3">
                        <button
                          type="button"
                          onClick={() => setPaymentFreq("monthly")}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                            paymentFreq === "monthly"
                              ? "bg-[#518231] text-white"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {t("modeMonthly")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentFreq("biweekly")}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                            paymentFreq === "biweekly"
                              ? "bg-[#518231] text-white"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {t("modeBiweekly")}
                        </button>
                      </div>
                    )}

                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">
                      {method === "fixedPrincipal"
                        ? t("firstMonthPayment")
                        : paymentFreq === "biweekly"
                        ? t("biweeklyPayment")
                        : t("monthlyPayment")}
                    </div>

                    <div className="text-4xl sm:text-5xl font-extrabold text-[#518231] dark:text-[#7ac14d] tracking-tight">
                      {fmtMoney(
                        method === "fixedPayment" && paymentFreq === "biweekly"
                          ? result.biweeklyPayment
                          : result.firstMonthlyPayment
                      )}
                      <span className="text-base sm:text-lg font-semibold text-slate-500 dark:text-slate-400 ml-1">
                        {method === "fixedPayment" && paymentFreq === "biweekly"
                          ? t("everyTwoWeeks")
                          : t("perMonth")}
                      </span>
                    </div>

                    {method === "fixedPrincipal" && (
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1.5">
                        {t("finalPaymentNote", { last: fmtMoney(result.lastMonthlyPayment) })}
                      </p>
                    )}

                    {method === "fixedPayment" && paymentFreq === "biweekly" && result.biweeklyInterestSaved > 1 && (
                      <p className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                        <Sparkles className="w-3.5 h-3.5" />
                        {t("biweeklySavingsBadge", {
                          interest: fmtMoney(result.biweeklyInterestSaved, 0),
                          time: fmtMonthsDuration(result.biweeklyMonthsSaved),
                          date: result.biweeklyPayoffDateLabel,
                        })}
                      </p>
                    )}
                  </div>

                  {/* Extra-Payment Savings Celebration Banner */}
                  {result.hasExtraPayments && result.interestSaved > 0.5 && (
                    <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
                      <div className="text-sm sm:text-base font-extrabold flex items-center gap-2">
                        <TrendingDown className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        {t("extraSavingsHeadline", { interest: fmtMoney(result.interestSaved, 0) })}
                      </div>
                      <p className="text-xs mt-1 opacity-90">
                        {t("extraSavingsDetail", {
                          time: fmtMonthsDuration(result.monthsSaved),
                          date: result.payoffDateLabel,
                          baselineDate: result.baselinePayoffDateLabel,
                          extra: fmtMoney(result.totalExtraPaid, 0),
                        })}
                      </p>
                    </div>
                  )}

                  {/* Principal vs Interest Visual Ratio Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-[#518231] dark:text-[#7ac14d]">
                        {t("principalLabel")}: {result.principalPercent.toFixed(1)}%
                      </span>
                      <span className="text-amber-600 dark:text-amber-400">
                        {t("interestLabel")}: {result.interestPercent.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800 flex">
                      <div
                        className="h-full bg-[#518231] transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(0, result.principalPercent))}%` }}
                      />
                      <div
                        className="h-full bg-amber-500 transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(0, result.interestPercent))}%` }}
                      />
                    </div>
                  </div>

                  {/* 4-Card KPI Summary */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {t("totalInterest")}
                      </div>
                      <div className="text-base font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
                        {fmtMoney(result.totalInterest, 0)}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {t("totalPaid")}
                      </div>
                      <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                        {fmtMoney(result.totalPaid, 0)}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {t("payoffDateLabel")}
                      </div>
                      <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                        {result.payoffDateLabel}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {t("effectiveAprLabel")}
                      </div>
                      <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                        {result.effectiveAnnualAprPct.toFixed(2)}%
                      </div>
                    </div>
                  </div>

                  {/* Milestones Strip (Tipping Point + 50% Principal Paid) */}
                  {(result.tippingPointMonth || result.halfwayMonth) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {result.tippingPointMonth && (
                        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                          <Flag className="w-4 h-4 text-[#518231] shrink-0" />
                          <div>
                            <div className="text-slate-500 dark:text-slate-400 font-medium">
                              {t("tippingPointLabel")}
                            </div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              {t("monthPrefix")} {result.tippingPointMonth} ({result.tippingPointDateLabel})
                            </div>
                          </div>
                        </div>
                      )}
                      {result.halfwayMonth && (
                        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                          <Sparkles className="w-4 h-4 text-blue-500 shrink-0" />
                          <div>
                            <div className="text-slate-500 dark:text-slate-400 font-medium">
                              {t("halfwayLabel")}
                            </div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              {t("monthPrefix")} {result.halfwayMonth} ({result.halfwayDateLabel})
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Dual Interactive Charts (Zero "Yr undefined"!) */}
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-bold">
                        <button
                          type="button"
                          onClick={() => setChartTab("curve")}
                          className={`px-3 py-1 rounded-md transition-colors ${
                            chartTab === "curve"
                              ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {t("chartTabCurve")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setChartTab("donut")}
                          className={`px-3 py-1 rounded-md transition-colors ${
                            chartTab === "donut"
                              ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {t("chartTabDonut")}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        {chartTab === "curve" ? (
                          <>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#518231]" />
                              {t("legendBalance")}
                            </span>
                            {result.hasExtraPayments && (
                              <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                                {t("legendBaseline")}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                              {t("legendCumInterest")}
                            </span>
                          </>
                        ) : (
                          donutData.map((d) => (
                            <span key={d.name} className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                              {d.name}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="w-full h-[240px]">
                      <ResponsiveContainer width="100%" height="100%">
                        {chartTab === "curve" ? (
                          <AreaChart data={result.chartSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} />
                            <YAxis
                              tick={{ fontSize: 11, fill: "#64748b" }}
                              tickFormatter={(v) =>
                                `${currencySymbol.trim()}${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`
                              }
                              width={52}
                            />
                            <RechartsTooltip
                              formatter={(value: any) => fmtMoney(Number(value), 0)}
                              contentStyle={{
                                borderRadius: "12px",
                                border: "1px solid #334155",
                                backgroundColor: "#0f172a",
                                color: "#f8fafc",
                                fontSize: "12px",
                              }}
                            />
                            {result.hasExtraPayments && (
                              <Area
                                type="monotone"
                                dataKey="baselineBalance"
                                name={t("legendBaseline")}
                                stroke="#94a3b8"
                                strokeDasharray="5 5"
                                fill="none"
                                strokeWidth={2}
                              />
                            )}
                            <Area
                              type="monotone"
                              dataKey="balance"
                              name={t("legendBalance")}
                              stroke="#518231"
                              fill="#518231"
                              fillOpacity={0.22}
                              strokeWidth={2.5}
                            />
                            <Area
                              type="monotone"
                              dataKey="cumulativeInterest"
                              name={t("legendCumInterest")}
                              stroke="#f59e0b"
                              fill="#f59e0b"
                              fillOpacity={0.14}
                              strokeWidth={2}
                            />
                          </AreaChart>
                        ) : (
                          <PieChart>
                            <Pie
                              data={donutData}
                              cx="50%"
                              cy="50%"
                              innerRadius={62}
                              outerRadius={94}
                              paddingAngle={4}
                              dataKey="value"
                              stroke="none"
                            >
                              {donutData.map((entry, idx) => (
                                <Cell key={`cell-${idx}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <RechartsTooltip
                              formatter={(value: any) => fmtMoney(Number(value), 2)}
                              contentStyle={{
                                borderRadius: "12px",
                                border: "1px solid #334155",
                                backgroundColor: "#0f172a",
                                color: "#f8fafc",
                                fontSize: "12px",
                              }}
                              itemStyle={{ color: "#f8fafc" }}
                            />
                          </PieChart>
                        )}
                      </ResponsiveContainer>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full Annual & Monthly Amortization Schedule Table + CSV Export */}
      {result.valid && result.monthlySchedule.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t("scheduleTitle")}</h3>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setScheduleTab("annual")}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    scheduleTab === "annual"
                      ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {t("scheduleTabAnnual")}
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleTab("monthly")}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    scheduleTab === "monthly"
                      ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {t("scheduleTabMonthly")}
                </button>
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#518231]/10 text-[#518231] dark:text-[#7ac14d] border border-[#518231]/30 hover:bg-[#518231] hover:text-white transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                {t("downloadCsv")}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
            {scheduleTab === "annual" ? (
              <table className="w-full min-w-[600px] text-left text-xs sm:text-sm border-collapse">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950 z-10 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                  <tr>
                    <th className="py-3 pr-3 font-bold">{t("colYear")}</th>
                    <th className="py-3 px-3 font-bold">{t("colStartBal")}</th>
                    <th className="py-3 px-3 font-bold">{t("colPayment")}</th>
                    <th className="py-3 px-3 font-bold">{t("colPrincipal")}</th>
                    <th className="py-3 px-3 font-bold">{t("colInterest")}</th>
                    {result.hasExtraPayments && <th className="py-3 px-3 font-bold">{t("colExtra")}</th>}
                    <th className="py-3 pl-3 font-bold text-right">{t("colBalance")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {result.yearlySchedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {row.year} <span className="text-slate-400 font-normal">({row.calendarYear})</span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{fmtMoney(row.startingBalance)}</td>
                      <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">{fmtMoney(row.totalPayment)}</td>
                      <td className="py-2.5 px-3 text-emerald-700 dark:text-emerald-400 font-semibold">
                        {fmtMoney(row.principal)}
                      </td>
                      <td className="py-2.5 px-3 text-amber-700 dark:text-amber-400">{fmtMoney(row.interest)}</td>
                      {result.hasExtraPayments && (
                        <td className="py-2.5 px-3 text-blue-600 dark:text-blue-400 font-semibold">
                          {row.extraPayment > 0 ? fmtMoney(row.extraPayment) : "—"}
                        </td>
                      )}
                      <td className="py-2.5 pl-3 text-right font-bold text-slate-900 dark:text-white">
                        {fmtMoney(row.endingBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <>
                <table className="w-full min-w-[640px] text-left text-xs sm:text-sm border-collapse">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950 z-10 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="py-3 pr-2 font-bold">{t("colMonth")}</th>
                      <th className="py-3 px-2 font-bold">{t("colDate")}</th>
                      <th className="py-3 px-2 font-bold">{t("colStartBal")}</th>
                      <th className="py-3 px-2 font-bold">{t("colPrincipal")}</th>
                      <th className="py-3 px-2 font-bold">{t("colInterest")}</th>
                      {result.hasExtraPayments && <th className="py-3 px-2 font-bold">{t("colExtra")}</th>}
                      <th className="py-3 pl-2 font-bold text-right">{t("colBalance")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {displayedMonths.map((row) => (
                      <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2 pr-2 font-bold text-slate-500 dark:text-slate-400">{row.month}</td>
                        <td className="py-2 px-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">{row.dateLabel}</td>
                        <td className="py-2 px-2 text-slate-600 dark:text-slate-400">{fmtMoney(row.startingBalance)}</td>
                        <td className="py-2 px-2 text-emerald-700 dark:text-emerald-400 font-semibold">
                          {fmtMoney(row.principal)}
                        </td>
                        <td className="py-2 px-2 text-amber-700 dark:text-amber-400">{fmtMoney(row.interest)}</td>
                        {result.hasExtraPayments && (
                          <td className="py-2 px-2 text-blue-600 dark:text-blue-400 font-semibold">
                            {row.extraPayment > 0 ? fmtMoney(row.extraPayment) : "—"}
                          </td>
                        )}
                        <td className="py-2 pl-2 text-right font-bold text-slate-900 dark:text-white">
                          {fmtMoney(row.endingBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {result.monthlySchedule.length > 24 && (
                  <div className="mt-4 text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllMonths((v) => !v)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                    >
                      {showAllMonths
                        ? t("collapseMonths")
                        : t("showAllMonths", { count: result.monthlySchedule.length })}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
