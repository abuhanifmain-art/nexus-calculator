"use client";

import React, { useState, useEffect, useMemo } from "react";
import { CalculatorDef } from "@/lib/types";
import { useTranslations, useLocale } from "next-intl";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  Car,
  Calculator,
  Scale,
  Download,
  Copy,
  Check,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";
import {
  calculateAutoLoan,
  calculateAffordability,
  calculateRebateVsApr,
  buildAmortizationCsv,
  CREDIT_TIER_BENCHMARKS,
  type PaymentFrequency,
} from "@/lib/utils/autoLoanEngine";

interface AutoLoanCalculatorViewProps {
  calcDef: CalculatorDef;
}

type CalculatorMode = "loan" | "affordability" | "rebate";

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

export function AutoLoanCalculatorView({ calcDef }: AutoLoanCalculatorViewProps) {
  const t = useTranslations("AutoLoanCalculator");
  const locale = useLocale();

  const defaultVehiclePrice = Number(calcDef?.defaultValues?.vehiclePrice ?? 35000);
  const defaultDownPayment = Number(calcDef?.defaultValues?.downPayment ?? 7000);
  const defaultLoanTerm = Number(calcDef?.defaultValues?.loanTerm ?? 60);
  const defaultInterestRate = Number(calcDef?.defaultValues?.interestRate ?? 6.25);
  const isUsedPreset = calcDef?.slug === "used-car-loan-calculator";
  const isEuropeanLocale = locale === "de" || locale === "fr";
  const defaultCurrency = isEuropeanLocale ? "EUR" : "USD";
  // US sticker prices exclude sales tax (~7% avg); EU/DACH prices already include VAT/MwSt/TVA
  const defaultSalesTax = locale === "en" ? 7 : 0;
  const defaultFees = locale === "en" ? 650 : 350;

  const [mode, setMode] = useState<CalculatorMode>("loan");
  const [currencyCode, setCurrencyCode] = useState<string>(defaultCurrency);
  const [paymentFreq, setPaymentFreq] = useState<PaymentFrequency>("monthly");
  const [creditVehicleType, setCreditVehicleType] = useState<"new" | "used">(
    isUsedPreset ? "used" : "new"
  );
  const [chartTab, setChartTab] = useState<"breakdown" | "balance">("breakdown");
  const [scheduleTab, setScheduleTab] = useState<"yearly" | "monthly">("yearly");
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [showAdvancedTaxes, setShowAdvancedTaxes] = useState(true);
  const [showExtraSection, setShowExtraSection] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Zero-safe string-backed numeric state (preserves "0" for 0% APR and $0 down!)
  const [vehiclePriceStr, setVehiclePriceStr] = useState<string>(String(defaultVehiclePrice));
  const [downPaymentStr, setDownPaymentStr] = useState<string>(String(defaultDownPayment));
  const [loanTermStr, setLoanTermStr] = useState<string>(String(defaultLoanTerm));
  const [interestRateStr, setInterestRateStr] = useState<string>(String(defaultInterestRate));
  const [salesTaxRateStr, setSalesTaxRateStr] = useState<string>(String(defaultSalesTax));
  const [titleFeesStr, setTitleFeesStr] = useState<string>(String(defaultFees));
  const [tradeInValueStr, setTradeInValueStr] = useState<string>("0");
  const [tradeInOwedStr, setTradeInOwedStr] = useState<string>("0");
  const [tradeInReducesTax, setTradeInReducesTax] = useState<boolean>(true);
  const [includeTaxesFeesInLoan, setIncludeTaxesFeesInLoan] = useState<boolean>(true);
  const [extraMonthlyStr, setExtraMonthlyStr] = useState<string>("0");
  const [grossIncomeStr, setGrossIncomeStr] = useState<string>("");

  // Mode 2 (Affordability) state
  const [targetMonthlyStr, setTargetMonthlyStr] = useState<string>("550");

  // Mode 3 (Rebate vs 0% APR Duel) state
  const [cashRebateStr, setCashRebateStr] = useState<string>("3000");
  const [promoAprStr, setPromoAprStr] = useState<string>("0.9");
  const [rebateTaxed, setRebateTaxed] = useState<boolean>(true);

  const currencySymbol = useMemo(
    () => CURRENCIES.find((c) => c.code === currencyCode)?.symbol || "$",
    [currencyCode]
  );

  // Hydrate inputs from URL query parameters on mount (unlocks live matrix deep-links!)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.size === 0) return;

    const vPrice = params.get("vehicle_price") ?? params.get("price");
    const dPay = params.get("down_payment") ?? params.get("down");
    const loanAmt = params.get("loan_amount");
    const rate = params.get("interest_rate") ?? params.get("apr");
    const term = params.get("loan_term_months") ?? params.get("loan_term") ?? params.get("term");
    const tax = params.get("sales_tax") ?? params.get("tax");
    const trade = params.get("trade_in");
    const owed = params.get("trade_owed");
    const fees = params.get("fees");
    const extra = params.get("extra");
    const targetM = params.get("monthly_payment");
    const qMode = params.get("mode");

    if (vPrice !== null && !Number.isNaN(Number(vPrice))) {
      setVehiclePriceStr(String(Math.max(0, Number(vPrice))));
    } else if (loanAmt !== null && !Number.isNaN(Number(loanAmt))) {
      setVehiclePriceStr(String(Math.max(0, Number(loanAmt))));
      setDownPaymentStr("0");
    }
    if (dPay !== null && !Number.isNaN(Number(dPay))) {
      setDownPaymentStr(String(Math.max(0, Number(dPay))));
    }
    if (rate !== null && !Number.isNaN(Number(rate))) {
      setInterestRateStr(String(Math.max(0, Number(rate))));
    }
    if (term !== null && !Number.isNaN(Number(term))) {
      setLoanTermStr(String(Math.max(1, Math.round(Number(term)))));
    }
    if (tax !== null && !Number.isNaN(Number(tax))) {
      setSalesTaxRateStr(String(Math.max(0, Number(tax))));
    }
    if (trade !== null && !Number.isNaN(Number(trade))) {
      setTradeInValueStr(String(Math.max(0, Number(trade))));
    }
    if (owed !== null && !Number.isNaN(Number(owed))) {
      setTradeInOwedStr(String(Math.max(0, Number(owed))));
    }
    if (fees !== null && !Number.isNaN(Number(fees))) {
      setTitleFeesStr(String(Math.max(0, Number(fees))));
    }
    if (extra !== null && !Number.isNaN(Number(extra))) {
      setExtraMonthlyStr(String(Math.max(0, Number(extra))));
      if (Number(extra) > 0) setShowExtraSection(true);
    }
    if (targetM !== null && !Number.isNaN(Number(targetM))) {
      setTargetMonthlyStr(String(Math.max(0, Number(targetM))));
    }
    if (qMode === "affordability" || qMode === "rebate" || qMode === "loan") {
      setMode(qMode);
    }
  }, []);

  const vehiclePrice = parseNum(vehiclePriceStr, 0);
  const downPayment = parseNum(downPaymentStr, 0);
  const loanTermMonths = Math.round(parseNum(loanTermStr, 0));
  const interestRate = parseNum(interestRateStr, 0);
  const salesTaxRate = parseNum(salesTaxRateStr, 0);
  const titleAndFees = parseNum(titleFeesStr, 0);
  const tradeInValue = parseNum(tradeInValueStr, 0);
  const tradeInOwed = parseNum(tradeInOwedStr, 0);
  const extraMonthlyPayment = parseNum(extraMonthlyStr, 0);
  const grossMonthlyIncome = grossIncomeStr.trim() ? parseNum(grossIncomeStr, 0) : undefined;
  const targetMonthlyPayment = parseNum(targetMonthlyStr, 0);
  const cashRebate = parseNum(cashRebateStr, 0);
  const promoApr = parseNum(promoAprStr, 0);

  const loanResult = useMemo(
    () =>
      calculateAutoLoan({
        vehiclePrice,
        downPayment,
        tradeInValue,
        tradeInOwed,
        salesTaxRate,
        tradeInReducesTax,
        titleAndFees,
        includeTaxesFeesInLoan,
        loanTermMonths,
        interestRate,
        extraMonthlyPayment,
        grossMonthlyIncome,
      }),
    [
      vehiclePrice,
      downPayment,
      tradeInValue,
      tradeInOwed,
      salesTaxRate,
      tradeInReducesTax,
      titleAndFees,
      includeTaxesFeesInLoan,
      loanTermMonths,
      interestRate,
      extraMonthlyPayment,
      grossMonthlyIncome,
    ]
  );

  const affordResult = useMemo(
    () =>
      calculateAffordability({
        targetMonthlyPayment,
        downPayment,
        tradeInValue,
        tradeInOwed,
        salesTaxRate,
        tradeInReducesTax,
        titleAndFees,
        includeTaxesFeesInLoan,
        loanTermMonths,
        interestRate,
      }),
    [
      targetMonthlyPayment,
      downPayment,
      tradeInValue,
      tradeInOwed,
      salesTaxRate,
      tradeInReducesTax,
      titleAndFees,
      includeTaxesFeesInLoan,
      loanTermMonths,
      interestRate,
    ]
  );

  const rebateResult = useMemo(
    () =>
      calculateRebateVsApr({
        vehiclePrice,
        downPayment,
        tradeInValue,
        tradeInOwed,
        salesTaxRate,
        tradeInReducesTax,
        titleAndFees,
        includeTaxesFeesInLoan,
        loanTermMonths,
        cashRebate,
        standardApr: interestRate,
        promoApr,
        rebateTaxed,
      }),
    [
      vehiclePrice,
      downPayment,
      tradeInValue,
      tradeInOwed,
      salesTaxRate,
      tradeInReducesTax,
      titleAndFees,
      includeTaxesFeesInLoan,
      loanTermMonths,
      cashRebate,
      interestRate,
      promoApr,
      rebateTaxed,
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

  const quickTermOptions = defaultLoanTerm > 84 ? [60, 84, 120, 144, 180] : [36, 48, 60, 72, 84];

  const handleReset = () => {
    setVehiclePriceStr(String(defaultVehiclePrice));
    setDownPaymentStr(String(defaultDownPayment));
    setLoanTermStr(String(defaultLoanTerm));
    setInterestRateStr(String(defaultInterestRate));
    setSalesTaxRateStr(String(defaultSalesTax));
    setTitleFeesStr(String(defaultFees));
    setTradeInValueStr("0");
    setTradeInOwedStr("0");
    setTradeInReducesTax(true);
    setIncludeTaxesFeesInLoan(true);
    setExtraMonthlyStr("0");
    setGrossIncomeStr("");
    setTargetMonthlyStr("550");
    setCashRebateStr("3000");
    setPromoAprStr("0.9");
  };

  const handleCopyShareLink = async () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("mode", mode);
    url.searchParams.set("vehicle_price", String(vehiclePrice));
    url.searchParams.set("down_payment", String(downPayment));
    url.searchParams.set("loan_term_months", String(loanTermMonths));
    url.searchParams.set("interest_rate", String(interestRate));
    if (salesTaxRate > 0) url.searchParams.set("sales_tax", String(salesTaxRate));
    if (tradeInValue > 0) url.searchParams.set("trade_in", String(tradeInValue));
    if (tradeInOwed > 0) url.searchParams.set("trade_owed", String(tradeInOwed));
    if (titleAndFees > 0) url.searchParams.set("fees", String(titleAndFees));
    if (extraMonthlyPayment > 0) url.searchParams.set("extra", String(extraMonthlyPayment));
    if (mode === "affordability") url.searchParams.set("monthly_payment", String(targetMonthlyPayment));
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handleDownloadCsv = () => {
    if (!loanResult.valid || loanResult.monthlySchedule.length === 0) return;
    const csv = buildAmortizationCsv(loanResult.monthlySchedule, currencySymbol.trim());
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = `${calcDef.slug || "auto-loan"}-amortization.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  };

  const donutData = useMemo(() => {
    const items = [
      {
        name: t("legendPrincipal"),
        value: Math.max(0, loanResult.loanPrincipal - (includeTaxesFeesInLoan ? loanResult.salesTaxAmount + loanResult.titleAndFees : 0)),
        color: "#518231",
      },
      {
        name: t("legendInterest"),
        value: Math.max(0, loanResult.interestWithExtra),
        color: "#f59e0b",
      },
    ];
    const taxFeesVal = loanResult.salesTaxAmount + loanResult.titleAndFees;
    if (taxFeesVal > 0) {
      items.push({ name: t("legendTaxFees"), value: taxFeesVal, color: "#3b82f6" });
    }
    return items.filter((d) => d.value > 0);
  }, [loanResult, includeTaxesFeesInLoan, t]);

  const balanceAreaData = useMemo(() => {
    if (!loanResult.valid) return [];
    const pts = [
      {
        label: `${t("yearLabel")} 0`,
        balance: Math.round(loanResult.loanPrincipal),
        cumInterest: 0,
      },
    ];
    for (const row of loanResult.yearlySchedule) {
      pts.push({
        label: `${t("yearLabel")} ${row.year}`,
        balance: Math.round(row.endingBalance),
        cumInterest: Math.round(row.cumulativeInterest),
      });
    }
    return pts;
  }, [loanResult, t]);

  const displayedMonths = showAllMonths
    ? loanResult.monthlySchedule
    : loanResult.monthlySchedule.slice(0, 12);

  const tierLabelMap: Record<string, string> = {
    superPrime: t("tierSuperPrime"),
    prime: t("tierPrime"),
    nearPrime: t("tierNearPrime"),
    subprime: t("tierSubprime"),
  };

  const inputBaseClass =
    "w-full py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#518231] focus:border-[#518231] transition-all text-sm font-semibold shadow-sm";

  return (
    <div className="space-y-6">
      {/* Main Interactive Calculator Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-black/30 border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header Bar with Mode Tabs + Currency & Utilities */}
        <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#518231]/15 text-[#518231] dark:text-[#6fa844] flex items-center justify-center">
                <Car className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {calcDef.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Currency Selector */}
              <div className="inline-flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5">
                <label htmlFor="auto-currency" className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t("currencyLabel")}:
                </label>
                <select
                  id="auto-currency"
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
                onClick={handleCopyShareLink}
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

          {/* 3-Mode Selector Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="tablist">
            {(
              [
                { id: "loan", label: t("tabLoan"), Icon: Calculator },
                { id: "affordability", label: t("tabAffordability"), Icon: Car },
                { id: "rebate", label: t("tabRebate"), Icon: Scale },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(id)}
                  className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    active
                      ? "bg-[#518231] text-white shadow-md shadow-[#518231]/25"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-[#518231]/50"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT COLUMN: Inputs (5 cols on lg) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Mode-Specific Primary Hero Input */}
            {mode === "affordability" ? (
              <div className="space-y-1.5">
                <label htmlFor="afford-target-pmt" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("affordTargetPayment")}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                    {currencySymbol.trim()}
                  </span>
                  <input
                    id="afford-target-pmt"
                    type="number"
                    min={0}
                    step={25}
                    value={targetMonthlyStr}
                    onChange={(e) => setTargetMonthlyStr(e.target.value)}
                    className={`${inputBaseClass} pl-9 pr-4`}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[350, 450, 550, 700, 900].map((pmt) => (
                    <button
                      key={pmt}
                      type="button"
                      onClick={() => setTargetMonthlyStr(String(pmt))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                        targetMonthlyPayment === pmt
                          ? "bg-[#518231] text-white border-[#518231]"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#518231]"
                      }`}
                    >
                      {fmtMoney(pmt, 0)}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label htmlFor="auto-vehicle-price" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("vehiclePrice")}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                    {currencySymbol.trim()}
                  </span>
                  <input
                    id="auto-vehicle-price"
                    type="number"
                    min={0}
                    step={500}
                    value={vehiclePriceStr}
                    onChange={(e) => setVehiclePriceStr(e.target.value)}
                    className={`${inputBaseClass} pl-9 pr-4`}
                  />
                </div>
              </div>
            )}

            {/* Cash Rebate vs Promo APR Extra Inputs (Mode 3) */}
            {mode === "rebate" && (
              <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/50 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="rebate-cash" className="text-xs font-bold text-amber-900 dark:text-amber-300">
                      {t("rebateCashBack")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                        {currencySymbol.trim()}
                      </span>
                      <input
                        id="rebate-cash"
                        type="number"
                        min={0}
                        step={250}
                        value={cashRebateStr}
                        onChange={(e) => setCashRebateStr(e.target.value)}
                        className={`${inputBaseClass} pl-8 pr-3`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="rebate-promo-apr" className="text-xs font-bold text-amber-900 dark:text-amber-300">
                      {t("rebatePromoApr")}
                    </label>
                    <div className="relative">
                      <input
                        id="rebate-promo-apr"
                        type="number"
                        min={0}
                        max={35}
                        step={0.1}
                        value={promoAprStr}
                        onChange={(e) => setPromoAprStr(e.target.value)}
                        className={`${inputBaseClass} pl-3 pr-7`}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">%</span>
                    </div>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rebateTaxed}
                    onChange={(e) => setRebateTaxed(e.target.checked)}
                    className="rounded border-slate-300 text-[#518231] focus:ring-[#518231]"
                  />
                  <span>{t("rebateTaxed")}</span>
                </label>
              </div>
            )}

            {/* Down Payment + Quick % Chips */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="auto-down-payment" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("downPayment")}
                </label>
                {vehiclePrice > 0 && mode !== "affordability" && (
                  <span className="text-xs font-semibold text-[#518231] dark:text-[#6fa844]">
                    {((downPayment / vehiclePrice) * 100).toFixed(0)}%
                  </span>
                )}
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                  {currencySymbol.trim()}
                </span>
                <input
                  id="auto-down-payment"
                  type="number"
                  min={0}
                  step={500}
                  value={downPaymentStr}
                  onChange={(e) => setDownPaymentStr(e.target.value)}
                  className={`${inputBaseClass} pl-9 pr-4`}
                />
              </div>
              {mode !== "affordability" && vehiclePrice > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[0, 10, 15, 20, 25].map((pct) => {
                    const targetDown = Math.round((vehiclePrice * pct) / 100);
                    const isSelected = Math.abs(downPayment - targetDown) < 2;
                    return (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setDownPaymentStr(String(targetDown))}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                          isSelected
                            ? "bg-[#518231] text-white border-[#518231]"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#518231]"
                        }`}
                      >
                        {pct}%
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Loan Term + Quick Term Pills */}
            <div className="space-y-1.5">
              <label htmlFor="auto-loan-term" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("loanTerm")}
              </label>
              <input
                id="auto-loan-term"
                type="number"
                min={1}
                max={360}
                step={1}
                value={loanTermStr}
                onChange={(e) => setLoanTermStr(e.target.value)}
                className={`${inputBaseClass} px-4`}
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {quickTermOptions.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setLoanTermStr(String(m))}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      loanTermMonths === m
                        ? "bg-[#518231] text-white border-[#518231]"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#518231]"
                    }`}
                  >
                    {m} {t("monthsSuffix")}
                  </button>
                ))}
              </div>
            </div>

            {/* Interest Rate + 2026 Credit-Score APR Presets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="auto-interest-rate" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {mode === "rebate" ? t("rebateBankApr") : t("interestRate")}
                </label>
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setCreditVehicleType("new")}
                    className={`px-2.5 py-1 ${
                      creditVehicleType === "new"
                        ? "bg-[#518231] text-white"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {t("newCar")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreditVehicleType("used")}
                    className={`px-2.5 py-1 ${
                      creditVehicleType === "used"
                        ? "bg-[#518231] text-white"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {t("usedCar")}
                  </button>
                </div>
              </div>

              <div className="relative">
                <input
                  id="auto-interest-rate"
                  type="number"
                  min={0}
                  max={45}
                  step="0.05"
                  value={interestRateStr}
                  onChange={(e) => setInterestRateStr(e.target.value)}
                  className={`${inputBaseClass} pl-4 pr-9`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">%</span>
              </div>

              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t("creditTierHeading")}:
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {CREDIT_TIER_BENCHMARKS.map((tier) => {
                    const apr = creditVehicleType === "new" ? tier.newApr : tier.usedApr;
                    const active = Math.abs(interestRate - apr) < 0.02;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setInterestRateStr(String(apr))}
                        className={`text-left px-2.5 py-1.5 rounded-xl border text-[11px] transition-colors ${
                          active
                            ? "bg-[#518231]/10 dark:bg-[#518231]/20 border-[#518231] text-[#518231] dark:text-[#86c959]"
                            : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#518231]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>{tierLabelMap[tier.id]}</span>
                          <span>{apr}%</span>
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {tier.scoreRange}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Taxes, Trade-In & Dealer Fees Collapsible Panel */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowAdvancedTaxes((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/40 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#518231]" />
                  {t("taxesFeesHeading")}
                </span>
                {showAdvancedTaxes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showAdvancedTaxes && (
                <div className="px-4 pb-4 pt-1 space-y-3 border-t border-slate-200/70 dark:border-slate-800">
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="space-y-1">
                      <label htmlFor="auto-sales-tax" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("salesTax")}
                      </label>
                      <div className="relative">
                        <input
                          id="auto-sales-tax"
                          type="number"
                          min={0}
                          max={35}
                          step="0.25"
                          value={salesTaxRateStr}
                          onChange={(e) => setSalesTaxRateStr(e.target.value)}
                          className={`${inputBaseClass} pl-3 pr-7`}
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">%</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="auto-title-fees" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("titleFees")}
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                          {currencySymbol.trim()}
                        </span>
                        <input
                          id="auto-title-fees"
                          type="number"
                          min={0}
                          step={50}
                          value={titleFeesStr}
                          onChange={(e) => setTitleFeesStr(e.target.value)}
                          className={`${inputBaseClass} pl-7 pr-3`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="auto-trade-value" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("tradeInValue")}
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                          {currencySymbol.trim()}
                        </span>
                        <input
                          id="auto-trade-value"
                          type="number"
                          min={0}
                          step={500}
                          value={tradeInValueStr}
                          onChange={(e) => setTradeInValueStr(e.target.value)}
                          className={`${inputBaseClass} pl-7 pr-3`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="auto-trade-owed" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("tradeInOwed")}
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                          {currencySymbol.trim()}
                        </span>
                        <input
                          id="auto-trade-owed"
                          type="number"
                          min={0}
                          step={500}
                          value={tradeInOwedStr}
                          onChange={(e) => setTradeInOwedStr(e.target.value)}
                          className={`${inputBaseClass} pl-7 pr-3`}
                        />
                      </div>
                    </div>
                  </div>

                  {tradeInOwed > tradeInValue && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        {t("negativeEquityBadge")}: +{fmtMoney(tradeInOwed - tradeInValue, 0)}
                      </span>
                    </div>
                  )}

                  <div className="space-y-2 pt-1">
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tradeInReducesTax}
                        onChange={(e) => setTradeInReducesTax(e.target.checked)}
                        className="rounded border-slate-300 text-[#518231] focus:ring-[#518231]"
                      />
                      <span>{t("tradeInReducesTax")}</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeTaxesFeesInLoan}
                        onChange={(e) => setIncludeTaxesFeesInLoan(e.target.checked)}
                        className="rounded border-slate-300 text-[#518231] focus:ring-[#518231]"
                      />
                      <span>{t("rollTaxesFees")}</span>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Extra Payment & 20/4/10 Income Check (Mode 1 only) */}
            {mode === "loan" && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowExtraSection((v) => !v)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />
                    {t("extraPayoffHeading")}
                  </span>
                  {showExtraSection ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showExtraSection && (
                  <div className="px-4 pb-4 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200/70 dark:border-slate-800">
                    <div className="space-y-1">
                      <label htmlFor="auto-extra-pmt" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("extraMonthly")}
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                          {currencySymbol.trim()}
                        </span>
                        <input
                          id="auto-extra-pmt"
                          type="number"
                          min={0}
                          step={25}
                          value={extraMonthlyStr}
                          onChange={(e) => setExtraMonthlyStr(e.target.value)}
                          className={`${inputBaseClass} pl-7 pr-3`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="auto-gross-income" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("grossIncome")}
                      </label>
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                          {currencySymbol.trim()}
                        </span>
                        <input
                          id="auto-gross-income"
                          type="number"
                          min={0}
                          step={250}
                          placeholder="6500"
                          value={grossIncomeStr}
                          onChange={(e) => setGrossIncomeStr(e.target.value)}
                          className={`${inputBaseClass} pl-7 pr-3`}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Live Results Dashboard (7 cols on lg) */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {mode === "loan" && (
              <div className="bg-slate-50 dark:bg-slate-950/70 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 flex-1 flex flex-col gap-5">
                {!loanResult.valid ? (
                  <div className="flex-1 flex items-center justify-center text-center text-slate-500 dark:text-slate-400 text-sm font-medium min-h-[260px] px-4">
                    {t("invalidPrompt")}
                  </div>
                ) : (
                  <>
                    {/* Hero Payment + Monthly/Biweekly Toggle */}
                    <div className="text-center pb-5 border-b border-slate-200 dark:border-slate-800">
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

                      <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">
                        {paymentFreq === "monthly" ? t("monthlyPayment") : t("biweeklyPayment")}
                      </div>
                      <div className="text-4xl sm:text-5xl font-extrabold text-[#518231] dark:text-[#7ac14d] tracking-tight">
                        {fmtMoney(
                          paymentFreq === "monthly" ? loanResult.monthlyPayment : loanResult.biweeklyPayment
                        )}
                        <span className="text-base sm:text-lg font-semibold text-slate-500 dark:text-slate-400 ml-1">
                          {paymentFreq === "monthly" ? t("perMonth") : t("everyTwoWeeks")}
                        </span>
                      </div>

                      {paymentFreq === "biweekly" && loanResult.biweeklyInterestSaved > 1 && (
                        <p className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                          <Sparkles className="w-3.5 h-3.5" />
                          {t("biweeklySavingsNote", {
                            interest: fmtMoney(loanResult.biweeklyInterestSaved, 0),
                            months: loanResult.biweeklyMonthsSaved,
                          })}
                        </p>
                      )}

                      {loanResult.interestSavedWithExtra > 1 && (
                        <p className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                          <TrendingDown className="w-3.5 h-3.5" />
                          {t("extraSavingsNote", {
                            interest: fmtMoney(loanResult.interestSavedWithExtra, 0),
                            months: loanResult.monthsSaved,
                          })}
                        </p>
                      )}
                    </div>

                    {/* 6-Card Financial Summary Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {t("principalFinanced")}
                        </div>
                        <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                          {fmtMoney(loanResult.loanPrincipal, 0)}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {t("totalInterest")}
                        </div>
                        <div className="text-base sm:text-lg font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
                          {fmtMoney(loanResult.interestWithExtra, 0)}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {t("salesTaxFees")}
                        </div>
                        <div className="text-base sm:text-lg font-extrabold text-blue-600 dark:text-blue-400 mt-0.5">
                          {fmtMoney(loanResult.salesTaxAmount + loanResult.titleAndFees, 0)}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {t("upfrontCashDue")}
                        </div>
                        <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                          {fmtMoney(loanResult.upfrontCashDue, 0)}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {t("totalCost")}
                        </div>
                        <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                          {fmtMoney(loanResult.totalCostWithExtra, 0)}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {t("payoffDate")}
                        </div>
                        <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                          {loanResult.payoffDateLabel}
                        </div>
                      </div>
                    </div>

                    {/* 20/4/10 Health Rule & Underwater Risk Strip */}
                    <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#518231]" />
                          {t("healthHeading")}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            loanResult.health.underwaterRisk === "low"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : loanResult.health.underwaterRisk === "moderate"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                              : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                          }`}
                        >
                          {t("ltvLabel")}: {loanResult.health.ltvPct.toFixed(0)}% ·{" "}
                          {loanResult.health.underwaterRisk === "low"
                            ? t("riskLow")
                            : loanResult.health.underwaterRisk === "moderate"
                            ? t("riskModerate")
                            : t("riskHigh")}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs font-semibold">
                        <span
                          className={`px-2.5 py-1 rounded-lg ${
                            loanResult.health.meets20Down
                              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                              : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {loanResult.health.meets20Down ? "✓" : "!"} {t("rule20Down")} (
                          {loanResult.health.downAndTradePct.toFixed(0)}%)
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-lg ${
                            loanResult.health.meets48Term
                              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                              : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {loanResult.health.meets48Term ? "✓" : "!"} {t("rule48Term")} ({loanTermMonths}{" "}
                          {t("monthsSuffix")})
                        </span>
                        {loanResult.health.incomePaymentPct !== null && (
                          <span
                            className={`px-2.5 py-1 rounded-lg ${
                              loanResult.health.meets10Income
                                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                                : "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300"
                            }`}
                          >
                            {loanResult.health.meets10Income ? "✓" : "!"} {t("rule10Income")} (
                            {loanResult.health.incomePaymentPct.toFixed(1)}%)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dual Interactive Chart Panel */}
                    <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-bold">
                          <button
                            type="button"
                            onClick={() => setChartTab("breakdown")}
                            className={`px-3 py-1 rounded-md transition-colors ${
                              chartTab === "breakdown"
                                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                                : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {t("chartBreakdown")}
                          </button>
                          <button
                            type="button"
                            onClick={() => setChartTab("balance")}
                            className={`px-3 py-1 rounded-md transition-colors ${
                              chartTab === "balance"
                                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                                : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {t("chartBalance")}
                          </button>
                        </div>

                        <div className="hidden sm:flex items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          {chartTab === "breakdown" ? (
                            donutData.map((d) => (
                              <span key={d.name} className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                                {d.name}
                              </span>
                            ))
                          ) : (
                            <>
                              <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#518231]" />
                                {t("legendBalance")}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                                {t("legendCumInterest")}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="w-full h-[210px]">
                        <ResponsiveContainer width="100%" height="100%">
                          {chartTab === "breakdown" ? (
                            <PieChart>
                              <Pie
                                data={donutData}
                                cx="50%"
                                cy="50%"
                                innerRadius={56}
                                outerRadius={86}
                                paddingAngle={4}
                                dataKey="value"
                                stroke="none"
                              >
                                {donutData.map((entry, idx) => (
                                  <Cell key={`slice-${idx}`} fill={entry.color} />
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
                          ) : (
                            <AreaChart data={balanceAreaData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} />
                              <YAxis
                                tick={{ fontSize: 11, fill: "#64748b" }}
                                tickFormatter={(v) => `${currencySymbol.trim()}${Math.round(v / 1000)}k`}
                                width={48}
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
                                dataKey="cumInterest"
                                name={t("legendCumInterest")}
                                stroke="#f59e0b"
                                fill="#f59e0b"
                                fillOpacity={0.18}
                                strokeWidth={2}
                              />
                            </AreaChart>
                          )}
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* MODE 2 RESULTS: Reverse Affordability */}
            {mode === "affordability" && (
              <div className="bg-slate-50 dark:bg-slate-950/70 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 flex-1 flex flex-col justify-between gap-6">
                <div className="text-center pb-5 border-b border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">
                    {t("affordMaxPrice")}
                  </div>
                  <div className="text-4xl sm:text-5xl font-extrabold text-[#518231] dark:text-[#7ac14d]">
                    {fmtMoney(affordResult.maxVehiclePrice, 0)}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t("affordMaxLoan")}</div>
                    <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                      {fmtMoney(affordResult.maxLoanAmount, 0)}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t("affordEstTax")}</div>
                    <div className="text-xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
                      {fmtMoney(affordResult.estimatedSalesTax, 0)}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t("affordOtd")}</div>
                    <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                      {fmtMoney(affordResult.outTheDoorTotal, 0)}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t("totalInterest")}</div>
                    <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-1">
                      {fmtMoney(affordResult.totalInterest, 0)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setVehiclePriceStr(String(Math.round(affordResult.maxVehiclePrice)));
                    setMode("loan");
                  }}
                  className="w-full py-3.5 px-5 rounded-xl bg-[#518231] hover:bg-[#436a28] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-[#518231]/25 transition-colors"
                >
                  <span>{t("affordLoadBtn")}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* MODE 3 RESULTS: Cash Rebate vs Low/0% APR Duel */}
            {mode === "rebate" && (
              <div className="bg-slate-50 dark:bg-slate-950/70 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 flex-1 flex flex-col gap-5">
                {/* Winner Banner */}
                <div
                  className={`p-4 rounded-2xl border text-center ${
                    rebateResult.winner === "rebate"
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                      : rebateResult.winner === "promo"
                      ? "bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800 text-blue-800 dark:text-blue-200"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                  }`}
                >
                  <div className="text-lg sm:text-xl font-extrabold">
                    {rebateResult.winner === "rebate"
                      ? t("winnerRebate", { savings: fmtMoney(rebateResult.netSavings, 0) })
                      : rebateResult.winner === "promo"
                      ? t("winnerPromo", { savings: fmtMoney(rebateResult.netSavings, 0) })
                      : t("winnerTie")}
                  </div>
                  <p className="text-xs font-medium mt-1 opacity-90">
                    {t("breakEvenNote", { apr: rebateResult.breakEvenStandardApr.toFixed(2) })}
                  </p>
                </div>

                {/* Side-by-Side Offer Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 space-y-3 ${
                      rebateResult.winner === "rebate"
                        ? "border-emerald-500 shadow-lg shadow-emerald-500/10"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {t("rebateOptionTitle")}
                    </div>
                    <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                      {fmtMoney(rebateResult.rebateOption.monthlyPayment)}
                      <span className="text-xs font-semibold text-slate-500 ml-1">{t("perMonth")}</span>
                    </div>
                    <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">{t("principalFinanced")}</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {fmtMoney(rebateResult.rebateOption.loanPrincipal, 0)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">{t("totalInterest")}</span>
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {fmtMoney(rebateResult.rebateOption.totalInterest, 0)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1.5 border-t border-slate-100 dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{t("totalCost")}</span>
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {fmtMoney(rebateResult.rebateOption.totalCost, 0)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 space-y-3 ${
                      rebateResult.winner === "promo"
                        ? "border-blue-500 shadow-lg shadow-blue-500/10"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {t("promoOptionTitle")} ({promoApr}%)
                    </div>
                    <div className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">
                      {fmtMoney(rebateResult.promoOption.monthlyPayment)}
                      <span className="text-xs font-semibold text-slate-500 ml-1">{t("perMonth")}</span>
                    </div>
                    <div className="space-y-1.5 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">{t("principalFinanced")}</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {fmtMoney(rebateResult.promoOption.loanPrincipal, 0)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">{t("totalInterest")}</span>
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {fmtMoney(rebateResult.promoOption.totalInterest, 0)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1.5 border-t border-slate-100 dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{t("totalCost")}</span>
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {fmtMoney(rebateResult.promoOption.totalCost, 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                  {t("monthlyDiffNote", { diff: fmtMoney(Math.abs(rebateResult.monthlyDifference), 2) })}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Side-by-Side 36–84 Month Term Comparison Table (Mode 1) */}
      {mode === "loan" && loanResult.valid && loanResult.termComparison.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t("termCompareTitle")}</h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {t("termCompareSubtitle")}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                  <th className="py-2.5 pr-3 font-bold">{t("colTerm")}</th>
                  <th className="py-2.5 px-3 font-bold">{t("colMonthly")}</th>
                  <th className="py-2.5 px-3 font-bold">{t("colTotalInterest")}</th>
                  <th className="py-2.5 px-3 font-bold">{t("colExtraInterest")}</th>
                  <th className="py-2.5 px-3 font-bold">{t("colTotalCost")}</th>
                  <th className="py-2.5 pl-3 font-bold text-right">{t("colAction")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {loanResult.termComparison.map((row) => (
                  <tr
                    key={row.termMonths}
                    className={
                      row.isCurrent
                        ? "bg-[#518231]/10 dark:bg-[#518231]/20 font-semibold"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }
                  >
                    <td className="py-3 pr-3 text-slate-900 dark:text-white font-bold whitespace-nowrap">
                      {row.termMonths} {t("monthsSuffix")}
                      {row.isCurrent && (
                        <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] bg-[#518231] text-white">
                          {t("currentBadge")}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-900 dark:text-white font-bold whitespace-nowrap">
                      {fmtMoney(row.monthlyPayment)}
                    </td>
                    <td className="py-3 px-3 text-amber-700 dark:text-amber-400 font-semibold whitespace-nowrap">
                      {fmtMoney(row.totalInterest, 0)}
                    </td>
                    <td className="py-3 px-3 text-rose-600 dark:text-rose-400 whitespace-nowrap">
                      {row.deltaInterestVsShortest > 0 ? `+${fmtMoney(row.deltaInterestVsShortest, 0)}` : "—"}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {fmtMoney(row.totalCost, 0)}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      {!row.isCurrent && (
                        <button
                          type="button"
                          onClick={() => setLoanTermStr(String(row.termMonths))}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold border border-[#518231]/40 text-[#518231] dark:text-[#7ac14d] hover:bg-[#518231] hover:text-white transition-colors"
                        >
                          {t("applyTerm")}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Interactive Amortization Schedule (Yearly & Monthly + CSV Download) */}
      {mode === "loan" && loanResult.valid && loanResult.monthlySchedule.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t("scheduleTitle")}</h3>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setScheduleTab("yearly")}
                  className={`px-3 py-1 rounded-lg transition-colors ${
                    scheduleTab === "yearly"
                      ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {t("scheduleYearly")}
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleTab("monthly")}
                  className={`px-3 py-1 rounded-lg transition-colors ${
                    scheduleTab === "monthly"
                      ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {t("scheduleMonthly")}
                </button>
              </div>

              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#518231]/10 text-[#518231] dark:text-[#7ac14d] border border-[#518231]/30 hover:bg-[#518231] hover:text-white transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                {t("downloadCsv")}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {scheduleTab === "yearly" ? (
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                    <th className="py-2.5 pr-3 font-bold">{t("colYear")}</th>
                    <th className="py-2.5 px-3 font-bold">{t("colPayment")}</th>
                    <th className="py-2.5 px-3 font-bold">{t("colPrincipal")}</th>
                    <th className="py-2.5 px-3 font-bold">{t("colInterest")}</th>
                    <th className="py-2.5 pl-3 font-bold text-right">{t("colBalance")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {loanResult.yearlySchedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-3 font-bold text-slate-900 dark:text-white">
                        {t("yearLabel")} {row.year}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{fmtMoney(row.payment)}</td>
                      <td className="py-2.5 px-3 text-emerald-700 dark:text-emerald-400 font-semibold">
                        {fmtMoney(row.principal + row.extraPayment)}
                      </td>
                      <td className="py-2.5 px-3 text-amber-700 dark:text-amber-400">{fmtMoney(row.interest)}</td>
                      <td className="py-2.5 pl-3 text-right font-bold text-slate-900 dark:text-white">
                        {fmtMoney(row.endingBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <>
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                      <th className="py-2.5 pr-2 font-bold">#</th>
                      <th className="py-2.5 px-2 font-bold">{t("colDate")}</th>
                      <th className="py-2.5 px-2 font-bold">{t("colPayment")}</th>
                      <th className="py-2.5 px-2 font-bold">{t("colPrincipal")}</th>
                      <th className="py-2.5 px-2 font-bold">{t("colInterest")}</th>
                      <th className="py-2.5 pl-2 font-bold text-right">{t("colBalance")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {displayedMonths.map((row) => (
                      <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2 pr-2 font-bold text-slate-500 dark:text-slate-400">{row.month}</td>
                        <td className="py-2 px-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">{row.dateLabel}</td>
                        <td className="py-2 px-2 text-slate-800 dark:text-slate-200">{fmtMoney(row.payment)}</td>
                        <td className="py-2 px-2 text-emerald-700 dark:text-emerald-400 font-semibold">
                          {fmtMoney(row.principal + row.extraPayment)}
                        </td>
                        <td className="py-2 px-2 text-amber-700 dark:text-amber-400">{fmtMoney(row.interest)}</td>
                        <td className="py-2 pl-2 text-right font-bold text-slate-900 dark:text-white">
                          {fmtMoney(row.endingBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {loanResult.monthlySchedule.length > 12 && (
                  <div className="mt-4 text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllMonths((v) => !v)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                    >
                      {showAllMonths
                        ? t("collapseSchedule")
                        : t("showFullSchedule", { count: loanResult.monthlySchedule.length })}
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
