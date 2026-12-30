"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "../../lib/types";
import {
  calculateUsedCarLoan,
  analyzeUsedCarLtvAndEquity,
  compareUsedCarDeals,
  buildUsedCarLoanCsv,
  USED_CAR_CREDIT_TIERS,
  UsedCarFrequency,
} from "../../lib/utils/usedCarLoanEngine";

type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD" | "CHF";
type ActiveTab = "loan" | "ltv" | "compare";
type ScheduleView = "yearly" | "monthly";

const CURRENCY_META: Record<CurrencyCode, { symbol: string }> = {
  USD: { symbol: "$" },
  EUR: { symbol: "€" },
  GBP: { symbol: "£" },
  CAD: { symbol: "CA$" },
  CHF: { symbol: "CHF" },
};

const INTL_LOCALES: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
};

interface Props {
  calcDef?: CalculatorDef;
}

export const UsedCarLoanCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations("UsedCarLoanCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";

  const [currency, setCurrency] = useState<CurrencyCode>(locale === "en" ? "USD" : "EUR");
  const [activeTab, setActiveTab] = useState<ActiveTab>("loan");
  const [scheduleView, setScheduleView] = useState<ScheduleView>("yearly");
  const [copiedLink, setCopiedLink] = useState(false);

  // Mode 1: Used Car Loan, Out-the-Door Tax/Fees, Trade-In Equity & Balloon
  const [vehiclePrice, setVehiclePrice] = useState<number>(18500);
  const [salesTaxPct, setSalesTaxPct] = useState<number>(locale === "en" ? 7 : 0);
  const [tradeInValue, setTradeInValue] = useState<number>(0);
  const [tradeInPayoff, setTradeInPayoff] = useState<number>(0);
  const [applyTradeInTaxCredit, setApplyTradeInTaxCredit] = useState<boolean>(true);
  const [titleDocFees, setTitleDocFees] = useState<number>(locale === "en" ? 450 : 0);
  const [downPayment, setDownPayment] = useState<number>(2500);
  const [aprPct, setAprPct] = useState<number>(7.49);
  const [termMonths, setTermMonths] = useState<number>(48);
  const [balloonAmount, setBalloonAmount] = useState<number>(0);
  const [extraMonthlyPayment, setExtraMonthlyPayment] = useState<number>(0);
  const [paymentFrequency, setPaymentFrequency] = useState<UsedCarFrequency>("monthly");

  // Mode 2: Book-Value LTV, Lender Eligibility, 20/4/10 Rule & Underwater Equity
  const [bookRetailValue, setBookRetailValue] = useState<number>(18000);
  const [vehicleAgeYears, setVehicleAgeYears] = useState<number>(3);
  const [vehicleMileage, setVehicleMileage] = useState<number>(38000);
  const [annualDepreciationPct, setAnnualDepreciationPct] = useState<number>(12);
  const [monthlyGrossIncome, setMonthlyGrossIncome] = useState<number>(5800);
  const [monthlyInsuranceFuel, setMonthlyInsuranceFuel] = useState<number>(190);

  // Mode 3: Deal Comparator (Non-CPO + Credit Union vs. CPO Promo OR Standard vs. Balloon)
  const [dealAPrice, setDealAPrice] = useState<number>(18500);
  const [dealADown, setDealADown] = useState<number>(2500);
  const [dealAFees, setDealAFees] = useState<number>(450);
  const [dealAApr, setDealAApr] = useState<number>(7.49);
  const [dealATerm, setDealATerm] = useState<number>(48);
  const [dealABalloon, setDealABalloon] = useState<number>(0);

  const [dealBPrice, setDealBPrice] = useState<number>(20500);
  const [dealBDown, setDealBDown] = useState<number>(2500);
  const [dealBFees, setDealBFees] = useState<number>(450);
  const [dealBApr, setDealBApr] = useState<number>(4.99);
  const [dealBTerm, setDealBTerm] = useState<number>(48);
  const [dealBBalloon, setDealBBalloon] = useState<number>(0);

  // Hydrate URL query params on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const num = (k: string): number | null => {
      const v = params.get(k);
      if (v === null || v === "") return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    const cur = params.get("cur")?.toUpperCase() as CurrencyCode | undefined;
    if (cur && cur in CURRENCY_META) setCurrency(cur);
    const tab = params.get("tab") as ActiveTab | null;
    if (tab === "loan" || tab === "ltv" || tab === "compare") setActiveTab(tab);
    const price = num("price");
    if (price !== null && price > 0) {
      setVehiclePrice(price);
      setBookRetailValue(Math.round(price * 0.97));
    }
    const down = num("down");
    if (down !== null && down >= 0) setDownPayment(down);
    const apr = num("apr");
    if (apr !== null && apr >= 0) setAprPct(apr);
    const term = num("term");
    if (term !== null && term >= 12 && term <= 84) setTermMonths(term);
    const tax = num("tax");
    if (tax !== null && tax >= 0) setSalesTaxPct(tax);
    const bal = num("balloon");
    if (bal !== null && bal >= 0) setBalloonAmount(bal);
  }, []);

  const fmtMoney = (val: number, decimals = 2) => {
    try {
      return new Intl.NumberFormat(intlLocale, {
        style: "currency",
        currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0);
    } catch {
      return `${CURRENCY_META[currency].symbol}${(Number.isFinite(val) ? val : 0).toFixed(decimals)}`;
    }
  };
  const fmtPct = (val: number, digits = 2) => `${(Number.isFinite(val) ? val : 0).toFixed(digits)}%`;
  const cSym = CURRENCY_META[currency].symbol;

  const loanResult = useMemo(
    () =>
      calculateUsedCarLoan({
        vehiclePrice,
        salesTaxPct,
        tradeInValue,
        tradeInPayoff,
        applyTradeInTaxCredit,
        titleDocFees,
        downPayment,
        aprPct,
        termMonths,
        balloonAmount,
        extraMonthlyPayment,
        paymentFrequency,
      }),
    [
      vehiclePrice,
      salesTaxPct,
      tradeInValue,
      tradeInPayoff,
      applyTradeInTaxCredit,
      titleDocFees,
      downPayment,
      aprPct,
      termMonths,
      balloonAmount,
      extraMonthlyPayment,
      paymentFrequency,
    ]
  );

  const ltvResult = useMemo(
    () =>
      analyzeUsedCarLtvAndEquity({
        vehiclePrice,
        downPayment,
        netTradeInEquity: loanResult.netTradeInEquity,
        financedPrincipal: loanResult.financedPrincipal,
        bookRetailValue,
        vehicleAgeYears,
        vehicleMileage,
        termMonths,
        monthlyPayment: loanResult.monthlyPayment,
        monthlyGrossIncome,
        monthlyInsuranceFuel,
        annualDepreciationPct,
        monthlySchedule: loanResult.monthlySchedule,
      }),
    [
      vehiclePrice,
      downPayment,
      loanResult.netTradeInEquity,
      loanResult.financedPrincipal,
      loanResult.monthlyPayment,
      loanResult.monthlySchedule,
      bookRetailValue,
      vehicleAgeYears,
      vehicleMileage,
      termMonths,
      monthlyGrossIncome,
      monthlyInsuranceFuel,
      annualDepreciationPct,
    ]
  );

  const compareResult = useMemo(
    () =>
      compareUsedCarDeals(
        {
          price: dealAPrice,
          downPayment: dealADown,
          salesTaxPct,
          fees: dealAFees,
          aprPct: dealAApr,
          termMonths: dealATerm,
          balloonAmount: dealABalloon,
        },
        {
          price: dealBPrice,
          downPayment: dealBDown,
          salesTaxPct,
          fees: dealBFees,
          aprPct: dealBApr,
          termMonths: dealBTerm,
          balloonAmount: dealBBalloon,
        }
      ),
    [
      dealAPrice,
      dealADown,
      dealAFees,
      dealAApr,
      dealATerm,
      dealABalloon,
      dealBPrice,
      dealBDown,
      dealBFees,
      dealBApr,
      dealBTerm,
      dealBBalloon,
      salesTaxPct,
    ]
  );

  const applyPreset = (preset: "us" | "es" | "fr" | "de_balloon") => {
    if (preset === "us") {
      setCurrency("USD");
      setVehiclePrice(18500);
      setSalesTaxPct(0);
      setTradeInValue(0);
      setTradeInPayoff(0);
      setTitleDocFees(0);
      setDownPayment(2500);
      setAprPct(7.49);
      setTermMonths(48);
      setBalloonAmount(0);
      setExtraMonthlyPayment(0);
      setBookRetailValue(18000);
      setVehicleAgeYears(3);
      setVehicleMileage(38000);
      setDealAPrice(18500);
      setDealADown(2500);
      setDealAFees(450);
      setDealAApr(7.49);
      setDealATerm(48);
      setDealABalloon(0);
      setDealBPrice(20500);
      setDealBDown(2500);
      setDealBFees(450);
      setDealBApr(4.99);
      setDealBTerm(48);
      setDealBBalloon(0);
    } else if (preset === "es") {
      setCurrency("EUR");
      setVehiclePrice(22000);
      setSalesTaxPct(7);
      setTradeInValue(3000);
      setTradeInPayoff(0);
      setApplyTradeInTaxCredit(true);
      setTitleDocFees(370);
      setDownPayment(2700);
      setAprPct(8.5);
      setTermMonths(48);
      setBalloonAmount(0);
      setExtraMonthlyPayment(0);
      setBookRetailValue(21500);
      setVehicleAgeYears(3);
      setVehicleMileage(48000);
    } else if (preset === "fr") {
      setCurrency("EUR");
      setVehiclePrice(19500);
      setSalesTaxPct(0);
      setTradeInValue(2500);
      setTradeInPayoff(0);
      setTitleDocFees(0);
      setDownPayment(2000);
      setAprPct(6.9);
      setTermMonths(48);
      setBalloonAmount(0);
      setExtraMonthlyPayment(0);
      setBookRetailValue(19000);
      setVehicleAgeYears(3);
      setVehicleMileage(45000);
    } else {
      setCurrency("EUR");
      setVehiclePrice(22000);
      setSalesTaxPct(0);
      setTradeInValue(0);
      setTradeInPayoff(0);
      setTitleDocFees(0);
      setDownPayment(4000);
      setAprPct(6.3);
      setTermMonths(48);
      setBalloonAmount(7000);
      setExtraMonthlyPayment(0);
      setBookRetailValue(21500);
      setVehicleAgeYears(3);
      setVehicleMileage(42000);
      setDealAPrice(22000);
      setDealADown(4000);
      setDealAFees(0);
      setDealAApr(6.3);
      setDealATerm(48);
      setDealABalloon(0);
      setDealBPrice(22000);
      setDealBDown(4000);
      setDealBFees(0);
      setDealBApr(6.3);
      setDealBTerm(48);
      setDealBBalloon(7000);
    }
  };

  const handleCopyShareLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams({
      cur: currency,
      tab: activeTab,
      price: String(vehiclePrice),
      down: String(downPayment),
      apr: String(aprPct),
      term: String(termMonths),
      tax: String(salesTaxPct),
      balloon: String(balloonAmount),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = buildUsedCarLoanCsv(loanResult.monthlySchedule, {
      month: t("monthCol"),
      year: t("yearCol"),
      payment: t("paymentCol"),
      principal: t("principalCol"),
      extraPrincipal: t("extraCol"),
      balloon: t("balloonCol"),
      interest: t("interestCol"),
      cumulativeInterest: t("cumInterestCol"),
      balance: t("balanceCol"),
    });
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `used-car-loan-schedule-${currency.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Inline SVG Donut geometry (Financed Principal vs Interest vs Upfront Tax/Fees)
  const taxAndFees = loanResult.salesTaxAmount + loanResult.titleDocFees;
  const donutTotal = Math.max(1, loanResult.financedPrincipal + loanResult.totalInterest + taxAndFees);
  const rDonut = 44;
  const circ = 2 * Math.PI * rDonut;
  const pLen = (loanResult.financedPrincipal / donutTotal) * circ;
  const iLen = (loanResult.totalInterest / donutTotal) * circ;
  const tLen = (taxAndFees / donutTotal) * circ;

  // Inline SVG Balance vs. Depreciated Book Value Equity Curve
  const curve = ltvResult.equityCurve;
  const maxCurveY = Math.max(
    1,
    ...curve.map((c) => Math.max(c.remainingBalance, c.estimatedCarValue))
  );
  const svgW = 460;
  const svgH = 176;
  const padL = 12;
  const padR = 12;
  const padT = 16;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const balPath = useMemo(() => {
    const denom = Math.max(1, curve.length - 1);
    return curve
      .map((pt, i) => {
        const x = padL + (i / denom) * plotW;
        const y = padT + plotH * (1 - pt.remainingBalance / maxCurveY);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [curve, maxCurveY, plotW, plotH]);

  const valPath = useMemo(() => {
    const denom = Math.max(1, curve.length - 1);
    return curve
      .map((pt, i) => {
        const x = padL + (i / denom) * plotW;
        const y = padT + plotH * (1 - pt.estimatedCarValue / maxCurveY);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [curve, maxCurveY, plotW, plotH]);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Studio Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 px-5 sm:px-6 py-5 text-white">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{t("title")}</h2>
              <p className="text-sm text-slate-300 mt-1">{t("desc")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-800/90 p-1 border border-slate-700">
                {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                      currency === code ? "bg-indigo-500 text-white shadow-sm" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100"
              >
                {copiedLink ? t("copied") : t("shareLink")}
              </button>
            </div>
          </div>

          {/* 4 Regional Quick-Start Presets */}
          <div className="mt-4 pt-3 border-t border-slate-700/70 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider mr-1">
              {t("presetsLabel")}:
            </span>
            <button
              type="button"
              onClick={() => applyPreset("us")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-indigo-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetUs")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("es")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-indigo-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetEs")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("fr")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-indigo-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetFr")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("de_balloon")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-indigo-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetDeBalloon")}
            </button>
          </div>
        </div>

        {/* 3-Mode Tab Navigation */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 pt-3 flex gap-2 overflow-x-auto">
          {(
            [
              ["loan", t("tabLoan")],
              ["ltv", t("tabLtv")],
              ["compare", t("tabCompare")],
            ] as Array<[ActiveTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 whitespace-nowrap transition-colors ${
                activeTab === id
                  ? "border-indigo-600 text-indigo-700 bg-white"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ================= MODE 1: USED CAR PAYMENT & BALLOON ================= */}
        {activeTab === "loan" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("vehiclePriceLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 text-sm">{cSym}</span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={vehiclePrice}
                      onChange={(e) => setVehiclePrice(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("downPaymentLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 text-sm">{cSym}</span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={downPayment}
                      onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("aprLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={50}
                      step={0.1}
                      value={aprPct}
                      onChange={(e) => setAprPct(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-3 pe-8 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                    />
                    <span className="absolute end-3 top-2.5 text-slate-500 text-sm">%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("termLabel")}
                  </label>
                  <div className="flex gap-1">
                    {[36, 48, 60, 72].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setTermMonths(m)}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg border ${
                          termMonths === m
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 2026 Used Car Credit-Tier Quick APR Chips */}
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2">
                  {t("creditTierTitle")}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {USED_CAR_CREDIT_TIERS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setAprPct(tier.usedApr)}
                      className={`px-2 py-1 text-[11px] font-semibold rounded-md border transition-colors ${
                        Math.abs(aprPct - tier.usedApr) < 0.05
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white text-slate-700 border-slate-300 hover:bg-indigo-50"
                      }`}
                    >
                      {tier.score}: {tier.usedApr}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Trade-In, Negative Equity, Sales Tax & Fees */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  {t("otdSectionTitle")}
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("salesTaxLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={35}
                      step={0.25}
                      value={salesTaxPct}
                      onChange={(e) => setSalesTaxPct(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("titleFeesLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={titleDocFees}
                      onChange={(e) => setTitleDocFees(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("tradeInValueLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={tradeInValue}
                      onChange={(e) => setTradeInValue(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("tradeInPayoffLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={tradeInPayoff}
                      onChange={(e) => setTradeInPayoff(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyTradeInTaxCredit}
                    onChange={(e) => setApplyTradeInTaxCredit(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span>{t("tradeInTaxCreditLabel")}</span>
                </label>
              </div>

              {/* Balloon Final Payment (Schlussrate), Extra & Frequency */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  {t("balloonSectionTitle")}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("balloonInputLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={balloonAmount}
                      onChange={(e) => setBalloonAmount(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("extraMonthlyLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={25}
                      value={extraMonthlyPayment}
                      onChange={(e) => setExtraMonthlyPayment(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("frequencyLabel")}
                    </label>
                    <select
                      value={paymentFrequency}
                      onChange={(e) => setPaymentFrequency(e.target.value as UsedCarFrequency)}
                      className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                    >
                      <option value="monthly">{t("freqMonthly")}</option>
                      <option value="biweekly">{t("freqBiweekly")}</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Results & Charts */}
            <div className="xl:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-800">
                    {paymentFrequency === "biweekly" ? t("biweeklyPaymentLabel") : t("monthlyPaymentLabel")}
                  </span>
                  <div className="text-3xl font-extrabold text-indigo-950 mt-1 tracking-tight">
                    {fmtMoney(
                      paymentFrequency === "biweekly"
                        ? loanResult.biweeklyPayment
                        : loanResult.monthlyPayment
                    )}
                  </div>
                  <div className="text-xs text-indigo-800 mt-1.5 flex flex-wrap gap-x-3">
                    <span>
                      {t("effAprLabel")}: <strong>{fmtPct(loanResult.effectiveAnnualRatePct)}</strong>
                    </span>
                    {loanResult.effectiveBalloon > 0 && (
                      <span>
                        {t("balloonBadge")}: <strong>{fmtMoney(loanResult.effectiveBalloon, 0)}</strong>
                      </span>
                    )}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t("financedPrincipalLabel")}
                  </span>
                  <div className="text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
                    {fmtMoney(loanResult.financedPrincipal, 0)}
                  </div>
                  <div className="text-xs text-slate-600 mt-1.5">
                    {t("otdTotalLabel")}: <strong>{fmtMoney(loanResult.outTheDoorPrice, 0)}</strong>
                    {loanResult.negativeEquityRolled > 0 && (
                      <span className="ml-2 text-rose-600 font-semibold">
                        (+{fmtMoney(loanResult.negativeEquityRolled, 0)} {t("negEquityBadge")})
                      </span>
                    )}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t("totalInterestLabel")}
                  </span>
                  <div className="text-2xl font-bold text-rose-700 mt-1">
                    {fmtMoney(loanResult.totalInterest)}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    {loanResult.interestSavedByExtra > 0 ? (
                      <span className="text-emerald-700 font-semibold">
                        {t("extraSavedLabel")}: {fmtMoney(loanResult.interestSavedByExtra)} ({loanResult.monthsSavedByExtra}m)
                      </span>
                    ) : (
                      <span>
                        {t("totalLoanPaidLabel")}: <strong>{fmtMoney(loanResult.totalLoanPayments)}</strong>
                      </span>
                    )}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t("totalCarCostLabel")}
                  </span>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    {fmtMoney(loanResult.totalVehicleCost)}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    {t("taxFeesSummary")}: <strong>{fmtMoney(taxAndFees, 0)}</strong> · {loanResult.actualMonthsPaid}m
                  </div>
                </div>
              </div>

              {/* Inline SVG Charts: Cost Donut + Equity vs Balance Trajectory */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col items-center">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 self-start">
                    {t("costBreakdownTitle")}
                  </h3>
                  <svg viewBox="0 0 120 120" className="w-36 h-36" role="img" aria-label={t("costBreakdownTitle")}>
                    <circle
                      cx="60"
                      cy="60"
                      r={rDonut}
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-700"
                      strokeWidth="14"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r={rDonut}
                      fill="none"
                      stroke="currentColor"
                      className="text-indigo-600 dark:text-indigo-400"
                      strokeWidth="14"
                      strokeDasharray={`${pLen} ${circ - pLen}`}
                      transform="rotate(-90 60 60)"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r={rDonut}
                      fill="none"
                      stroke="currentColor"
                      className="text-rose-600 dark:text-rose-400"
                      strokeWidth="14"
                      strokeDasharray={`${iLen} ${circ - iLen}`}
                      strokeDashoffset={-pLen}
                      transform="rotate(-90 60 60)"
                    />
                    {tLen > 0.5 && (
                      <circle
                        cx="60"
                        cy="60"
                        r={rDonut}
                        fill="none"
                        stroke="currentColor"
                        className="text-amber-500 dark:text-amber-400"
                        strokeWidth="14"
                        strokeDasharray={`${tLen} ${circ - tLen}`}
                        strokeDashoffset={-(pLen + iLen)}
                        transform="rotate(-90 60 60)"
                      />
                    )}
                    <text x="60" y="57" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[11px] font-bold">
                      {fmtPct((loanResult.totalInterest / donutTotal) * 100, 1)}
                    </text>
                    <text x="60" y="70" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">
                      {t("interestCol")}
                    </text>
                  </svg>
                  <div className="w-full mt-2 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block" />
                        {t("principalCol")}
                      </span>
                      <span className="font-semibold">{fmtMoney(loanResult.financedPrincipal, 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" />
                        {t("interestCol")}
                      </span>
                      <span className="font-semibold text-rose-700">{fmtMoney(loanResult.totalInterest, 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                        {t("taxFeesSummary")}
                      </span>
                      <span className="font-semibold text-amber-700">{fmtMoney(taxAndFees, 0)}</span>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      {t("equityChartTitle")}
                    </h3>
                    <div className="flex items-center gap-3 text-[11px] font-medium">
                      <span className="flex items-center gap-1 text-emerald-700">
                        <span className="w-2.5 h-0.5 bg-emerald-600 inline-block" />
                        {t("carValueLegend")}
                      </span>
                      <span className="flex items-center gap-1 text-indigo-700">
                        <span className="w-2.5 h-0.5 bg-indigo-600 inline-block" />
                        {t("balanceCol")}
                      </span>
                    </div>
                  </div>
                  <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-44" role="img" aria-label={t("equityChartTitle")}>
                    {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                      <line
                        key={f}
                        x1={padL}
                        x2={svgW - padR}
                        y1={padT + plotH * f}
                        y2={padT + plotH * f}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="3 3"
                      />
                    ))}
                    <path
                      d={valPath}
                      fill="none"
                      stroke="currentColor"
                      className="text-emerald-600 dark:text-emerald-400"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d={balPath}
                      fill="none"
                      stroke="currentColor"
                      className="text-indigo-600 dark:text-indigo-400"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <text x={padL} y={svgH - 6} className="fill-slate-400 dark:fill-slate-500 text-[10px]">
                      {t("yearCol")} 0
                    </text>
                    <text x={svgW - padR} y={svgH - 6} textAnchor="end" className="fill-slate-400 dark:fill-slate-500 text-[10px]">
                      {t("yearCol")} {Math.max(1, curve.length - 1)}
                    </text>
                  </svg>
                  <div className="flex justify-between text-xs text-slate-600 border-t border-slate-100 pt-2">
                    <span>
                      {t("m24EquityLabel")}:{" "}
                      <strong className={ltvResult.month24Equity >= 0 ? "text-emerald-700" : "text-rose-700"}>
                        {fmtMoney(ltvResult.month24Equity, 0)}
                      </strong>
                    </span>
                    <span>
                      {t("underwaterMosLabel")}: <strong>{ltvResult.underwaterMonthsCount}m</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* 36/48/60/72-Month Term Comparison Matrix */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                  {t("termMatrixTitle")} ({fmtPct(aprPct)})
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2">{t("termLabel")}</th>
                        <th className="px-4 py-2 text-right">{t("monthlyPaymentLabel")}</th>
                        <th className="px-4 py-2 text-right">{t("totalInterestLabel")}</th>
                        <th className="px-4 py-2 text-right">{t("m24BalCol")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {loanResult.termMatrix.map((row) => (
                        <tr
                          key={row.termMonths}
                          className={row.termMonths === termMonths ? "bg-indigo-50/70 font-semibold" : ""}
                        >
                          <td className="px-4 py-2 text-slate-900">{row.termMonths}m</td>
                          <td className="px-4 py-2 text-right text-indigo-900">{fmtMoney(row.monthlyPayment)}</td>
                          <td className="px-4 py-2 text-right text-rose-700">{fmtMoney(row.totalInterest)}</td>
                          <td className="px-4 py-2 text-right text-slate-700">{fmtMoney(row.balanceAtMonth24, 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODE 2: LTV, ELIGIBILITY & 20/4/10 RULE ================= */}
        {activeTab === "ltv" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("bookValueLabel")}</label>
                  <input
                    type="number"
                    min={1}
                    step={500}
                    value={bookRetailValue}
                    onChange={(e) => setBookRetailValue(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("annualDepLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    max={35}
                    step={1}
                    value={annualDepreciationPct}
                    onChange={(e) => setAnnualDepreciationPct(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("carAgeLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    value={vehicleAgeYears}
                    onChange={(e) => setVehicleAgeYears(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("mileageLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={vehicleMileage}
                    onChange={(e) => setVehicleMileage(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("monthlyIncomeLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    step={250}
                    value={monthlyGrossIncome}
                    onChange={(e) => setMonthlyGrossIncome(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("insFuelLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    step={25}
                    value={monthlyInsuranceFuel}
                    onChange={(e) => setMonthlyInsuranceFuel(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
              </div>
            </div>

            <div className="xl:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  className={`rounded-xl p-4 border ${
                    ltvResult.isLtvBankable ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"
                  }`}
                >
                  <span className="text-xs font-bold uppercase text-slate-600">{t("ltvCardLabel")}</span>
                  <div className="text-2xl font-extrabold text-slate-950 mt-1">{fmtPct(ltvResult.ltvPct, 1)}</div>
                  <span className="text-[11px] font-semibold text-slate-700">
                    {ltvResult.isLtvBankable ? t("ltvPassText") : t("ltvWarnText")}
                  </span>
                </div>

                <div
                  className={`rounded-xl p-4 border ${
                    ltvResult.isAgeEligible && ltvResult.isMileageEligible
                      ? "bg-emerald-50 border-emerald-200"
                      : "bg-amber-50 border-amber-200"
                  }`}
                >
                  <span className="text-xs font-bold uppercase text-slate-600">{t("agePayoffLabel")}</span>
                  <div className="text-2xl font-extrabold text-slate-950 mt-1">
                    {ltvResult.ageAtPayoffYears.toFixed(1)} {t("yearsUnit")}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700">
                    {ltvResult.isAgeEligible ? t("agePassText") : t("ageWarnText")}
                  </span>
                </div>

                <div
                  className={`rounded-xl p-4 border ${
                    ltvResult.underwaterMonthsCount === 0
                      ? "bg-emerald-50 border-emerald-200"
                      : "bg-rose-50 border-rose-200"
                  }`}
                >
                  <span className="text-xs font-bold uppercase text-slate-600">{t("underwaterMosLabel")}</span>
                  <div className="text-2xl font-extrabold text-slate-950 mt-1">
                    {ltvResult.underwaterMonthsCount}m
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700">
                    {t("m24EquityLabel")}: {fmtMoney(ltvResult.month24Equity, 0)}
                  </span>
                </div>
              </div>

              {/* 20/4/10 Rule Scorecard */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">{t("rule20410Title")}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex justify-between font-bold">
                      <span>20% {t("downShort")}</span>
                      <span className={ltvResult.rule20Pass ? "text-emerald-700" : "text-rose-700"}>
                        {ltvResult.rule20Pass ? t("passBadge") : t("reviewBadge")}
                      </span>
                    </div>
                    <div className="text-slate-600 mt-1">{fmtPct(ltvResult.downPaymentSharePct, 1)}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex justify-between font-bold">
                      <span>≤ 48m {t("termShort")}</span>
                      <span className={ltvResult.rule4Pass ? "text-emerald-700" : "text-rose-700"}>
                        {ltvResult.rule4Pass ? t("passBadge") : t("reviewBadge")}
                      </span>
                    </div>
                    <div className="text-slate-600 mt-1">{termMonths}m</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex justify-between font-bold">
                      <span>≤ 10% {t("incomeShort")}</span>
                      <span className={ltvResult.rule10Pass ? "text-emerald-700" : "text-rose-700"}>
                        {ltvResult.rule10Pass ? t("passBadge") : t("reviewBadge")}
                      </span>
                    </div>
                    <div className="text-slate-600 mt-1">
                      {fmtPct(ltvResult.incomeSharePct, 1)} ({fmtMoney(ltvResult.totalMonthlyAutoCost, 0)})
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODE 3: CPO vs CREDIT UNION / BALLOON COMPARATOR ================= */}
        {activeTab === "compare" && (
          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">{t("dealATitle")}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("vehiclePriceLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={dealAPrice}
                      onChange={(e) => setDealAPrice(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("downPaymentLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={dealADown}
                      onChange={(e) => setDealADown(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("aprLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      value={dealAApr}
                      onChange={(e) => setDealAApr(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("termLabel")}</label>
                    <input
                      type="number"
                      min={12}
                      max={84}
                      value={dealATerm}
                      onChange={(e) => setDealATerm(Math.max(12, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("titleFeesLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={dealAFees}
                      onChange={(e) => setDealAFees(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("balloonInputLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={dealABalloon}
                      onChange={(e) => setDealABalloon(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-indigo-50/40 border border-indigo-200 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">{t("dealBTitle")}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("vehiclePriceLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={dealBPrice}
                      onChange={(e) => setDealBPrice(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-indigo-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("downPaymentLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={dealBDown}
                      onChange={(e) => setDealBDown(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-indigo-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("aprLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      value={dealBApr}
                      onChange={(e) => setDealBApr(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-indigo-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("termLabel")}</label>
                    <input
                      type="number"
                      min={12}
                      max={84}
                      value={dealBTerm}
                      onChange={(e) => setDealBTerm(Math.max(12, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-indigo-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("titleFeesLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={dealBFees}
                      onChange={(e) => setDealBFees(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-indigo-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("balloonInputLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={dealBBalloon}
                      onChange={(e) => setDealBBalloon(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-indigo-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <span className="text-xs font-bold uppercase text-slate-600">{t("dealATitle")}</span>
                <div className="text-2xl font-extrabold text-slate-950 mt-1">
                  {fmtMoney(compareResult.dealA.monthlyPayment)}<span className="text-xs font-normal">/mo</span>
                </div>
                <div className="text-xs text-slate-600 mt-2 space-y-1">
                  <div>{t("totalInterestLabel")}: <strong>{fmtMoney(compareResult.dealA.totalInterest)}</strong></div>
                  <div>{t("totalCarCostLabel")}: <strong>{fmtMoney(compareResult.dealA.totalOutOfPocket)}</strong></div>
                </div>
              </div>

              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
                <span className="text-xs font-bold uppercase text-indigo-800">{t("dealBTitle")}</span>
                <div className="text-2xl font-extrabold text-indigo-950 mt-1">
                  {fmtMoney(compareResult.dealB.monthlyPayment)}<span className="text-xs font-normal">/mo</span>
                </div>
                <div className="text-xs text-slate-600 mt-2 space-y-1">
                  <div>{t("totalInterestLabel")}: <strong>{fmtMoney(compareResult.dealB.totalInterest)}</strong></div>
                  <div>{t("totalCarCostLabel")}: <strong>{fmtMoney(compareResult.dealB.totalOutOfPocket)}</strong></div>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase text-emerald-800">{t("compareSavingsLabel")}</span>
                  <div className="text-2xl font-extrabold text-emerald-950 mt-1">
                    {fmtMoney(Math.abs(compareResult.totalCostDeltaBMinusA))}
                  </div>
                  <p className="text-xs text-emerald-900 mt-1">
                    {compareResult.winner === "A"
                      ? t("dealAWinsText")
                      : compareResult.winner === "B"
                      ? t("dealBWinsText")
                      : t("dealsTieText")}
                  </p>
                </div>
                <div className="text-xs text-slate-600 border-t border-emerald-200/80 pt-2 mt-2">
                  {t("interestDeltaLabel")}:{" "}
                  <strong>
                    {compareResult.interestDeltaBMinusA >= 0 ? "+" : ""}
                    {fmtMoney(compareResult.interestDeltaBMinusA)}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= AMORTIZATION SCHEDULE & CSV EXPORT ================= */}
      {loanResult.monthlySchedule.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900">{t("scheduleTitle")}</h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-200/80 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setScheduleView("yearly")}
                  className={`px-3 py-1 rounded-md ${
                    scheduleView === "yearly" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                  }`}
                >
                  {t("viewAnnual")}
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleView("monthly")}
                  className={`px-3 py-1 rounded-md ${
                    scheduleView === "monthly" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                  }`}
                >
                  {t("viewMonthly")}
                </button>
              </div>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white"
              >
                {t("downloadCsv")}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
            {scheduleView === "yearly" ? (
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="px-5 py-3 font-semibold">{t("yearCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("paymentCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("principalCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("interestCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("cumInterestCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("balanceCol")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loanResult.yearlySchedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50/70">
                      <td className="px-5 py-2.5 font-semibold text-slate-900">{row.year}</td>
                      <td className="px-5 py-2.5 text-right font-medium text-slate-700">{fmtMoney(row.payment)}</td>
                      <td className="px-5 py-2.5 text-right text-indigo-700 font-medium">{fmtMoney(row.principal)}</td>
                      <td className="px-5 py-2.5 text-right text-rose-600 font-medium">{fmtMoney(row.interest)}</td>
                      <td className="px-5 py-2.5 text-right text-slate-600">{fmtMoney(row.cumulativeInterest)}</td>
                      <td className="px-5 py-2.5 text-right font-semibold text-slate-900">{fmtMoney(row.endingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="px-5 py-3 font-semibold">{t("monthCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("paymentCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("principalCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("balloonCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("interestCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("balanceCol")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loanResult.monthlySchedule.map((row) => (
                    <tr key={row.month} className="hover:bg-slate-50/70">
                      <td className="px-5 py-2.5 font-medium text-slate-900">{row.month}</td>
                      <td className="px-5 py-2.5 text-right font-medium text-slate-700">{fmtMoney(row.payment)}</td>
                      <td className="px-5 py-2.5 text-right text-indigo-700">{fmtMoney(row.principal + row.extraPrincipal)}</td>
                      <td className="px-5 py-2.5 text-right text-amber-700">{fmtMoney(row.balloonPaid)}</td>
                      <td className="px-5 py-2.5 text-right text-rose-600">{fmtMoney(row.interest)}</td>
                      <td className="px-5 py-2.5 text-right font-semibold text-slate-900">{fmtMoney(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
