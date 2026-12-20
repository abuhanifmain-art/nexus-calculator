"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  DEFAULT_CAR_LEASE_INPUT,
  DEFAULT_QUICK_FACTOR_INPUT,
  LeaseDealRating,
  LeaseRateInputMode,
  LeaseResidualMode,
  LeaseTaxMethod,
  buildLeaseVsBuyCsv,
  solveCarLease,
  solveLeaseVsBuy,
  solveQuickFactors,
} from "@/lib/utils/leaseEngine";

interface LeaseCalculatorViewProps {
  calcDef?: CalculatorDef;
}

type LeaseTab = "lease" | "compare" | "factors";
type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD";

const CURRENCY_META: Record<CurrencyCode, { symbol: string }> = {
  USD: { symbol: "$" },
  EUR: { symbol: "€" },
  GBP: { symbol: "£" },
  CAD: { symbol: "C$" },
};

function defaultCurrencyForLocale(locale: string): CurrencyCode {
  if (locale === "es" || locale === "fr" || locale === "de") return "EUR";
  return "USD";
}

function defaultTaxForLocale(locale: string): { rate: number; method: LeaseTaxMethod } {
  if (locale === "de") return { rate: 19, method: "included_in_rate" };
  if (locale === "fr") return { rate: 20, method: "included_in_rate" };
  if (locale === "es") return { rate: 21, method: "included_in_rate" };
  return { rate: 7, method: "monthly_payment" };
}

function formatMoney(val: number, symbol: string, decimals = 2): string {
  if (!Number.isFinite(val)) return `${symbol}0.00`;
  const abs = Math.abs(val);
  const formatted = abs.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return val < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

function formatCompactMoney(val: number, symbol: string): string {
  if (!Number.isFinite(val)) return `${symbol}0`;
  if (Math.abs(val) >= 1_000) return `${symbol}${(val / 1_000).toFixed(1)}k`;
  return `${symbol}${Math.round(val)}`;
}

export function LeaseCalculatorView({ calcDef }: LeaseCalculatorViewProps) {
  const t = useTranslations("LeaseCalculator");
  const locale = useLocale();
  const localeTax = defaultTaxForLocale(locale);

  const [tab, setTab] = useState<LeaseTab>("lease");
  const [currency, setCurrency] = useState<CurrencyCode>(() => defaultCurrencyForLocale(locale));

  // Mode 1: Car Lease Calculator State
  const [msrp, setMsrp] = useState<number>(DEFAULT_CAR_LEASE_INPUT.msrp);
  const [negotiatedPrice, setNegotiatedPrice] = useState<number>(
    DEFAULT_CAR_LEASE_INPUT.negotiatedPrice,
  );
  const [downPayment, setDownPayment] = useState<number>(DEFAULT_CAR_LEASE_INPUT.downPayment);
  const [tradeInValue, setTradeInValue] = useState<number>(DEFAULT_CAR_LEASE_INPUT.tradeInValue);
  const [acquisitionFee, setAcquisitionFee] = useState<number>(
    DEFAULT_CAR_LEASE_INPUT.acquisitionFee,
  );
  const [rollAcquisitionFee, setRollAcquisitionFee] = useState<boolean>(
    DEFAULT_CAR_LEASE_INPUT.rollAcquisitionFee,
  );
  const [dispositionFee, setDispositionFee] = useState<number>(
    DEFAULT_CAR_LEASE_INPUT.dispositionFee,
  );
  const [termMonths, setTermMonths] = useState<number>(DEFAULT_CAR_LEASE_INPUT.termMonths);
  const [rateInputMode, setRateInputMode] = useState<LeaseRateInputMode>(
    DEFAULT_CAR_LEASE_INPUT.rateInputMode,
  );
  const [aprPct, setAprPct] = useState<number>(DEFAULT_CAR_LEASE_INPUT.aprPct);
  const [moneyFactorInput, setMoneyFactorInput] = useState<number>(
    DEFAULT_CAR_LEASE_INPUT.moneyFactorInput,
  );
  const [residualMode, setResidualMode] = useState<LeaseResidualMode>(
    DEFAULT_CAR_LEASE_INPUT.residualMode,
  );
  const [residualPct, setResidualPct] = useState<number>(DEFAULT_CAR_LEASE_INPUT.residualPct);
  const [residualAmountInput, setResidualAmountInput] = useState<number>(
    DEFAULT_CAR_LEASE_INPUT.residualAmountInput,
  );
  const [taxRatePct, setTaxRatePct] = useState<number>(() => localeTax.rate);
  const [taxMethod, setTaxMethod] = useState<LeaseTaxMethod>(() => localeTax.method);
  const [annualMileageAllowance, setAnnualMileageAllowance] = useState<number>(
    DEFAULT_CAR_LEASE_INPUT.annualMileageAllowance,
  );
  const [expectedAnnualMileage, setExpectedAnnualMileage] = useState<number>(
    DEFAULT_CAR_LEASE_INPUT.expectedAnnualMileage,
  );
  const [excessMileageRate, setExcessMileageRate] = useState<number>(
    DEFAULT_CAR_LEASE_INPUT.excessMileageRate,
  );

  // Mode 2: Lease vs. Buy Loan Parameters
  const [loanAprPct, setLoanAprPct] = useState<number>(6.0);
  const [loanTermMonths, setLoanTermMonths] = useState<number>(60);
  const [loanDownPayment, setLoanDownPayment] = useState<number>(2000);
  const [loanSalesTaxRatePct, setLoanSalesTaxRatePct] = useState<number>(() => localeTax.rate);

  // Mode 3: Money Factor <-> APR & German Leasingfaktor Quick Evaluator
  const [mfDirection, setMfDirection] = useState<"apr_to_mf" | "mf_to_apr">(
    DEFAULT_QUICK_FACTOR_INPUT.mfDirection,
  );
  const [mfInputVal, setMfInputVal] = useState<number>(DEFAULT_QUICK_FACTOR_INPUT.mfInputVal);
  const [lfListPrice, setLfListPrice] = useState<number>(DEFAULT_QUICK_FACTOR_INPUT.lfListPrice);
  const [lfMonthlyRate, setLfMonthlyRate] = useState<number>(
    DEFAULT_QUICK_FACTOR_INPUT.lfMonthlyRate,
  );
  const [lfSonderzahlung, setLfSonderzahlung] = useState<number>(
    DEFAULT_QUICK_FACTOR_INPUT.lfSonderzahlung,
  );
  const [lfUeberfuehrung, setLfUeberfuehrung] = useState<number>(
    DEFAULT_QUICK_FACTOR_INPUT.lfUeberfuehrung,
  );
  const [lfTermMonths, setLfTermMonths] = useState<number>(DEFAULT_QUICK_FACTOR_INPUT.lfTermMonths);

  // URL query hydration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qTab = params.get("mode");
    if (qTab === "lease" || qTab === "compare" || qTab === "factors") setTab(qTab);

    const num = (key: string) => {
      const raw = params.get(key);
      if (raw === null || raw.trim() === "") return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null;
    };
    const qMsrp = num("msrp");
    const qNeg = num("negotiatedPrice") ?? num("price");
    const qDown = num("downPayment");
    const qTerm = num("termMonths");
    const qApr = num("apr");
    const qRes = num("residualPct");
    const qTax = num("taxRate");
    if (qMsrp !== null) setMsrp(qMsrp);
    if (qNeg !== null) setNegotiatedPrice(qNeg);
    if (qDown !== null) {
      setDownPayment(qDown);
      setLoanDownPayment(qDown);
    }
    if (qTerm !== null) setTermMonths(qTerm);
    if (qApr !== null) setAprPct(qApr);
    if (qRes !== null) setResidualPct(qRes);
    if (qTax !== null) {
      setTaxRatePct(qTax);
      setLoanSalesTaxRatePct(qTax);
    }
  }, []);

  const sym = CURRENCY_META[currency].symbol;

  const leaseInput = useMemo(
    () => ({
      msrp,
      negotiatedPrice,
      downPayment,
      tradeInValue,
      acquisitionFee,
      rollAcquisitionFee,
      dispositionFee,
      termMonths,
      rateInputMode,
      aprPct,
      moneyFactorInput,
      residualMode,
      residualPct,
      residualAmountInput,
      taxRatePct,
      taxMethod,
      annualMileageAllowance,
      expectedAnnualMileage,
      excessMileageRate,
    }),
    [
      msrp,
      negotiatedPrice,
      downPayment,
      tradeInValue,
      acquisitionFee,
      rollAcquisitionFee,
      dispositionFee,
      termMonths,
      rateInputMode,
      aprPct,
      moneyFactorInput,
      residualMode,
      residualPct,
      residualAmountInput,
      taxRatePct,
      taxMethod,
      annualMileageAllowance,
      expectedAnnualMileage,
      excessMileageRate,
    ],
  );

  const leaseResult = useMemo(() => solveCarLease(leaseInput), [leaseInput]);

  const compareResult = useMemo(
    () =>
      solveLeaseVsBuy({
        lease: leaseInput,
        loanAprPct,
        loanTermMonths,
        loanDownPayment,
        loanSalesTaxRatePct,
      }),
    [leaseInput, loanAprPct, loanTermMonths, loanDownPayment, loanSalesTaxRatePct],
  );

  const quickResult = useMemo(
    () =>
      solveQuickFactors({
        mfDirection,
        mfInputVal,
        lfListPrice,
        lfMonthlyRate,
        lfSonderzahlung,
        lfUeberfuehrung,
        lfTermMonths,
      }),
    [mfDirection, mfInputVal, lfListPrice, lfMonthlyRate, lfSonderzahlung, lfUeberfuehrung, lfTermMonths],
  );

  const dealBadge = (rating: LeaseDealRating) => {
    switch (rating) {
      case "bargain":
        return {
          cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
          label: t("ratingBargain"),
        };
      case "good":
        return {
          cls: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
          label: t("ratingGood"),
        };
      case "average":
        return {
          cls: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
          label: t("ratingAverage"),
        };
      default:
        return {
          cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
          label: t("ratingExpensive"),
        };
    }
  };

  const applyPreset = (preset: "us_suv" | "de_lf" | "eu_brutto" | "zero_down") => {
    if (preset === "us_suv") {
      setTab("lease");
      setCurrency("USD");
      setMsrp(40000);
      setNegotiatedPrice(38000);
      setDownPayment(2000);
      setTradeInValue(0);
      setAcquisitionFee(0);
      setDispositionFee(0);
      setTermMonths(36);
      setRateInputMode("apr");
      setAprPct(4.8);
      setResidualMode("percent");
      setResidualPct(58);
      setTaxRatePct(7.0);
      setTaxMethod("monthly_payment");
      setLoanDownPayment(2000);
      setLoanSalesTaxRatePct(7.0);
    } else if (preset === "de_lf") {
      setTab("factors");
      setCurrency("EUR");
      setLfListPrice(45000);
      setLfMonthlyRate(349);
      setLfSonderzahlung(2000);
      setLfUeberfuehrung(990);
      setLfTermMonths(36);
    } else if (preset === "eu_brutto") {
      setTab("lease");
      setCurrency("EUR");
      setMsrp(45000);
      setNegotiatedPrice(42000);
      setDownPayment(2000);
      setTradeInValue(0);
      setAcquisitionFee(990);
      setRollAcquisitionFee(false);
      setDispositionFee(0);
      setTermMonths(36);
      setRateInputMode("apr");
      setAprPct(4.2);
      setResidualMode("percent");
      setResidualPct(55);
      setTaxRatePct(locale === "es" ? 21 : locale === "fr" ? 20 : 19);
      setTaxMethod("included_in_rate");
    } else {
      setTab("compare");
      setCurrency("USD");
      setMsrp(40000);
      setNegotiatedPrice(38000);
      setDownPayment(0);
      setTradeInValue(0);
      setAcquisitionFee(695);
      setRollAcquisitionFee(true);
      setDispositionFee(395);
      setTermMonths(36);
      setRateInputMode("apr");
      setAprPct(4.8);
      setResidualMode("percent");
      setResidualPct(58);
      setTaxRatePct(7.0);
      setTaxMethod("monthly_payment");
      setLoanAprPct(6.0);
      setLoanTermMonths(60);
      setLoanDownPayment(2000);
      setLoanSalesTaxRatePct(7.0);
    }
  };

  const downloadCsv = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Inline SVG Donut for Mode 1 (Depreciation / Finance Charge / Tax)
  const donutGeom = useMemo(() => {
    if (leaseResult.status !== "ok" || leaseResult.totalMonthlyPayment <= 0) return null;
    const isIncluded = taxMethod === "included_in_rate";
    const depVal = leaseResult.monthlyDepreciation;
    const finVal = leaseResult.monthlyFinanceCharge;
    const taxVal = isIncluded ? 0 : leaseResult.monthlyTax;
    const total = Math.max(0.01, depVal + finVal + taxVal);

    const R = 48;
    const C = 2 * Math.PI * R;
    const depShare = depVal / total;
    const finShare = finVal / total;
    const taxShare = taxVal / total;

    return {
      R,
      C,
      depLen: depShare * C,
      finLen: finShare * C,
      taxLen: taxShare * C,
      depPct: depShare * 100,
      finPct: finShare * 100,
      taxPct: taxShare * 100,
    };
  }, [leaseResult, taxMethod]);

  // Inline SVG Line Chart for Mode 2 (Lease Cumulative Cost vs. Buy Net Wealth Cost)
  const compareSvg = useMemo(() => {
    const pts = compareResult.monthlyCurve;
    if (compareResult.status !== "ok" || pts.length < 2) return null;
    const W = 580;
    const H = 210;
    const padL = 56;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxX = pts[pts.length - 1].month;
    const maxY = Math.max(
      1,
      ...pts.map((p) => Math.max(p.leaseCumulativeCost, p.buyNetCost)),
    );
    const xPos = (m: number) => padL + (m / maxX) * plotW;
    const yPos = (v: number) => padT + plotH - (Math.max(0, v) / maxY) * plotH;

    const leasePath = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${xPos(p.month).toFixed(1)},${yPos(p.leaseCumulativeCost).toFixed(1)}`)
      .join(" ");
    const buyPath = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${xPos(p.month).toFixed(1)},${yPos(p.buyNetCost).toFixed(1)}`)
      .join(" ");

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      val: maxY * f,
      y: yPos(maxY * f),
    }));
    const xTicks = [1, Math.round(maxX / 3), Math.round((2 * maxX) / 3), maxX];

    return { W, H, padL, leasePath, buyPath, yTicks, xTicks, xPos };
  }, [compareResult]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/60 dark:shadow-slate-950/50 border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header, Currency & Tabs */}
      <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {calcDef?.title || t("defaultTitle")}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t("subtitle")}</p>
          </div>
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0">
            {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  currency === code
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                }`}
              >
                {CURRENCY_META[code].symbol}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Mode Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              { id: "lease", label: t("tabLease") },
              { id: "compare", label: t("tabCompare") },
              { id: "factors", label: t("tabFactors") },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border text-center ${
                tab === item.id
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Regional Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("presetsLabel")}:
          </span>
          <button
            type="button"
            onClick={() => applyPreset("us_suv")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 transition-colors"
          >
            {t("presetUsSuv")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset("de_lf")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 transition-colors"
          >
            {t("presetDeLf")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset("eu_brutto")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 transition-colors"
          >
            {t("presetEuBrutto")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset("zero_down")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 transition-colors"
          >
            {t("presetZeroDown")}
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN: INPUTS */}
        <div className="xl:col-span-5 min-w-0 space-y-5">
          {(tab === "lease" || tab === "compare") && (
            <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {t("vehicleSectionTitle")}
              </h3>

              {/* MSRP vs Negotiated Price (SEPARATE FIELDS!) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("msrpLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={msrp === 0 ? "" : msrp}
                      onChange={(e) => setMsrp(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("negotiatedPriceLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={negotiatedPrice === 0 ? "" : negotiatedPrice}
                      onChange={(e) => setNegotiatedPrice(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("downPaymentLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={250}
                      value={downPayment === 0 ? "" : downPayment}
                      placeholder="0"
                      onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("tradeInLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={250}
                      value={tradeInValue === 0 ? "" : tradeInValue}
                      placeholder="0"
                      onChange={(e) => setTradeInValue(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Term & Rate Input (APR or Money Factor) */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-700/80">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("termMonthsLabel")}
                  </label>
                  <input
                    type="number"
                    min={6}
                    max={84}
                    step={6}
                    value={termMonths}
                    onChange={(e) => setTermMonths(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {rateInputMode === "apr" ? t("aprLabel") : t("mfLabel")}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        if (rateInputMode === "apr") {
                          setMoneyFactorInput(Number((aprPct / 2400).toFixed(5)));
                          setRateInputMode("money_factor");
                        } else {
                          setAprPct(Number((moneyFactorInput * 2400).toFixed(2)));
                          setRateInputMode("apr");
                        }
                      }}
                      className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {rateInputMode === "apr" ? t("switchToMf") : t("switchToApr")}
                    </button>
                  </div>
                  {rateInputMode === "apr" ? (
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={30}
                        step={0.1}
                        value={aprPct}
                        onChange={(e) => setAprPct(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-3 pr-7 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                        %
                      </span>
                    </div>
                  ) : (
                    <input
                      type="number"
                      min={0}
                      max={0.05}
                      step={0.0001}
                      value={moneyFactorInput}
                      onChange={(e) => setMoneyFactorInput(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  )}
                </div>
              </div>

              {/* Residual & Tax */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t("residualLabel")}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        if (residualMode === "percent") {
                          setResidualAmountInput(Math.round(msrp * (residualPct / 100)));
                          setResidualMode("amount");
                        } else {
                          setResidualPct(msrp > 0 ? Number(((residualAmountInput / msrp) * 100).toFixed(1)) : 55);
                          setResidualMode("percent");
                        }
                      }}
                      className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {residualMode === "percent" ? sym : "%"}
                    </button>
                  </div>
                  {residualMode === "percent" ? (
                    <div className="relative">
                      <input
                        type="number"
                        min={10}
                        max={90}
                        step={1}
                        value={residualPct}
                        onChange={(e) => setResidualPct(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-3 pr-7 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                        %
                      </span>
                    </div>
                  ) : (
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                        {sym}
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={residualAmountInput}
                        onChange={(e) => setResidualAmountInput(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("taxRateLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={35}
                      step={0.5}
                      value={taxRatePct}
                      onChange={(e) => setTaxRatePct(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-3 pr-7 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      %
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t("taxMethodLabel")}
                </label>
                <select
                  value={taxMethod}
                  onChange={(e) => setTaxMethod(e.target.value as LeaseTaxMethod)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white"
                >
                  <option value="monthly_payment">{t("taxMethodMonthly")}</option>
                  <option value="included_in_rate">{t("taxMethodIncluded")}</option>
                  <option value="upfront_full_price">{t("taxMethodUpfront")}</option>
                </select>
              </div>

              {/* Fees & Mileage (Mode 1) */}
              {tab === "lease" && (
                <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {t("acqFeeLabel")}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                          {sym}
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={50}
                          value={acquisitionFee === 0 ? "" : acquisitionFee}
                          placeholder="0"
                          onChange={(e) => setAcquisitionFee(Math.max(0, Number(e.target.value)))}
                          className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white text-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {t("dispFeeLabel")}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                          {sym}
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={50}
                          value={dispositionFee === 0 ? "" : dispositionFee}
                          placeholder="0"
                          onChange={(e) => setDispositionFee(Math.max(0, Number(e.target.value)))}
                          className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white text-sm"
                        />
                      </div>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rollAcquisitionFee}
                      onChange={(e) => setRollAcquisitionFee(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    {t("rollAcqFeeLabel")}
                  </label>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        {t("mileageLimitLabel")}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={annualMileageAllowance}
                        onChange={(e) => setAnnualMileageAllowance(Math.max(0, Number(e.target.value)))}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        {t("expectedMileageLabel")}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={expectedAnnualMileage}
                        onChange={(e) => setExpectedAnnualMileage(Math.max(0, Number(e.target.value)))}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        {t("excessRateLabel")}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={0.05}
                        value={excessMileageRate}
                        onChange={(e) => setExcessMileageRate(Math.max(0, Number(e.target.value)))}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Loan Comparison Inputs (Mode 2) */}
              {tab === "compare" && (
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700/80 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {t("loanCompareSectionTitle")}
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {t("loanAprLabel")}
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          max={30}
                          step={0.1}
                          value={loanAprPct}
                          onChange={(e) => setLoanAprPct(Math.max(0, Number(e.target.value)))}
                          className="w-full pl-3 pr-7 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                          %
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {t("loanTermLabel")}
                      </label>
                      <input
                        type="number"
                        min={12}
                        max={84}
                        step={12}
                        value={loanTermMonths}
                        onChange={(e) => setLoanTermMonths(Math.max(12, Number(e.target.value)))}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {t("loanDownLabel")}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                          {sym}
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={500}
                          value={loanDownPayment}
                          onChange={(e) => setLoanDownPayment(Math.max(0, Number(e.target.value)))}
                          className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {t("loanTaxLabel")}
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          max={35}
                          step={0.5}
                          value={loanSalesTaxRatePct}
                          onChange={(e) => setLoanSalesTaxRatePct(Math.max(0, Number(e.target.value)))}
                          className="w-full pl-3 pr-7 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                          %
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODE 3 INPUTS */}
          {tab === "factors" && (
            <div className="space-y-5">
              {/* Part A: Money Factor <-> APR */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {t("mfConverterTitle")}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMfDirection("apr_to_mf");
                      setMfInputVal(4.8);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      mfDirection === "apr_to_mf"
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {t("dirAprToMf")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMfDirection("mf_to_apr");
                      setMfInputVal(0.002);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      mfDirection === "mf_to_apr"
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {t("dirMfToApr")}
                  </button>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {mfDirection === "apr_to_mf" ? t("aprLabel") : t("mfLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={mfDirection === "apr_to_mf" ? 0.1 : 0.0001}
                    value={mfInputVal}
                    onChange={(e) => setMfInputVal(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Part B: German / EU Leasingfaktor Evaluator */}
              <div className="bg-blue-50/50 dark:bg-blue-950/25 p-5 rounded-2xl border border-blue-200/80 dark:border-blue-900/60 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                  {t("lfEvaluatorTitle")}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t("lfListPriceLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                        {sym}
                      </span>
                      <input
                        type="number"
                        min={1}
                        step={1000}
                        value={lfListPrice}
                        onChange={(e) => setLfListPrice(Math.max(1, Number(e.target.value)))}
                        className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t("lfMonthlyRateLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                        {sym}
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={10}
                        value={lfMonthlyRate}
                        onChange={(e) => setLfMonthlyRate(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t("lfDownLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                        {sym}
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={250}
                        value={lfSonderzahlung}
                        onChange={(e) => setLfSonderzahlung(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t("lfTransferFeeLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                        {sym}
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={50}
                        value={lfUeberfuehrung}
                        onChange={(e) => setLfUeberfuehrung(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("termMonthsLabel")}
                  </label>
                  <input
                    type="number"
                    min={6}
                    max={84}
                    step={6}
                    value={lfTermMonths}
                    onChange={(e) => setLfTermMonths(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: RESULTS & VISUALIZATIONS */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* MODE 1 RESULTS */}
          {tab === "lease" && (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 space-y-5">
              {leaseResult.status !== "ok" ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400 font-medium">
                  {t("emptyPrompt")}
                </div>
              ) : (
                <>
                  {/* Deal Quality Strip (Leasingfaktor) */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {t("leaseSummaryHeader")}
                    </span>
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                        dealBadge(leaseResult.dealRating).cls
                      }`}
                    >
                      {t("lfBadgeText", {
                        lf: leaseResult.effectiveLeasingFactor.toFixed(2),
                        rating: dealBadge(leaseResult.dealRating).label,
                      })}
                    </span>
                  </div>

                  {/* Primary KPIs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-blue-200 dark:border-blue-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        {t("kpiMonthlyPayment")}
                      </div>
                      <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatMoney(leaseResult.totalMonthlyPayment, sym, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiEffectiveMoSub", {
                          eff: formatMoney(leaseResult.effectiveMonthlyCost, sym, 2),
                        })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {t("kpiDueAtSigning")}
                      </div>
                      <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatMoney(leaseResult.dueAtSigning, sym, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiTotalLeaseSub", {
                          total: formatMoney(leaseResult.totalLeaseCost, sym, 2),
                        })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        {t("kpiResidualBuyout")}
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatMoney(leaseResult.residualValue, sym, 0)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiBuyoutTotalSub", {
                          pct: leaseResult.residualPctOfMsrp.toFixed(1),
                          total: formatMoney(leaseResult.totalCostIfPurchasedAtEnd, sym, 0),
                        })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        {t("kpiFactors")}
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {leaseResult.moneyFactor.toFixed(5)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiFactorsSub", {
                          apr: leaseResult.equivalentAprPct.toFixed(2),
                          lf: leaseResult.leasingFactor.toFixed(2),
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Excess Mileage Alert (if over limit) */}
                  {leaseResult.excessMileagePenalty > 0 && (
                    <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-amber-800 dark:text-amber-200 font-medium">
                      {t("excessMileageWarn", {
                        units: Math.round(leaseResult.excessMileageUnits).toLocaleString(),
                        penalty: formatMoney(leaseResult.excessMileagePenalty, sym, 0),
                      })}
                    </div>
                  )}

                  {/* Inline SVG Payment Breakdown Donut */}
                  {donutGeom && (
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center gap-5">
                      <svg
                        viewBox="0 0 128 128"
                        className="w-32 h-32 shrink-0"
                        role="img"
                        aria-label={t("donutTitle")}
                      >
                        <circle
                          cx={64}
                          cy={64}
                          r={donutGeom.R}
                          fill="none"
                          stroke="#e2e8f0"
                          strokeWidth={16}
                        />
                        <circle
                          cx={64}
                          cy={64}
                          r={donutGeom.R}
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth={16}
                          strokeDasharray={`${donutGeom.depLen} ${donutGeom.C}`}
                          transform="rotate(-90 64 64)"
                        />
                        <circle
                          cx={64}
                          cy={64}
                          r={donutGeom.R}
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth={16}
                          strokeDasharray={`${donutGeom.finLen} ${donutGeom.C}`}
                          strokeDashoffset={-donutGeom.depLen}
                          transform="rotate(-90 64 64)"
                        />
                        {donutGeom.taxLen > 0.1 && (
                          <circle
                            cx={64}
                            cy={64}
                            r={donutGeom.R}
                            fill="none"
                            stroke="#3b82f6"
                            strokeWidth={16}
                            strokeDasharray={`${donutGeom.taxLen} ${donutGeom.C}`}
                            strokeDashoffset={-(donutGeom.depLen + donutGeom.finLen)}
                            transform="rotate(-90 64 64)"
                          />
                        )}
                        <text
                          x={64}
                          y={62}
                          textAnchor="middle"
                          className="fill-slate-900 dark:fill-white text-[12px] font-bold"
                        >
                          {formatMoney(leaseResult.totalMonthlyPayment, sym, 0)}
                        </text>
                        <text
                          x={64}
                          y={75}
                          textAnchor="middle"
                          className="fill-slate-500 dark:fill-slate-400 text-[9px] font-medium"
                        >
                          {t("perMonthShort")}
                        </text>
                      </svg>
                      <div className="flex-1 min-w-0 space-y-2 w-full text-xs sm:text-sm">
                        <div className="font-bold text-slate-800 dark:text-slate-100">
                          {t("donutTitle")}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                            {t("legendDepreciation")}
                          </span>
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatMoney(leaseResult.monthlyDepreciation, sym, 2)} ({donutGeom.depPct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                            {t("legendFinance")}
                          </span>
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatMoney(leaseResult.monthlyFinanceCharge, sym, 2)} ({donutGeom.finPct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
                            {taxMethod === "included_in_rate" ? t("legendTaxIncluded") : t("legendTax")}
                          </span>
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatMoney(leaseResult.monthlyTax, sym, 2)}
                            {taxMethod !== "included_in_rate" ? ` (${donutGeom.taxPct.toFixed(1)}%)` : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Term Comparison Table */}
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {t("termCompareTitle")}
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs sm:text-sm text-left">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                            <th className="py-1.5 pr-2 font-semibold">{t("colTerm")}</th>
                            <th className="py-1.5 px-2 font-semibold text-right">{t("colResPct")}</th>
                            <th className="py-1.5 px-2 font-semibold text-right">{t("colMonthly")}</th>
                            <th className="py-1.5 px-2 font-semibold text-right">{t("colTotal")}</th>
                            <th className="py-1.5 pl-2 font-semibold text-right">{t("colEffLf")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {leaseResult.termComparison.map((row) => (
                            <tr
                              key={row.termMonths}
                              className={
                                row.isCurrent ? "bg-blue-50/70 dark:bg-blue-950/40 font-semibold" : ""
                              }
                            >
                              <td className="py-1.5 pr-2 text-slate-800 dark:text-slate-200">
                                {row.termMonths} {t("monthsShort")}
                              </td>
                              <td className="py-1.5 px-2 text-right tabular-nums text-slate-600 dark:text-slate-300">
                                {row.assumedResidualPct.toFixed(0)}%
                              </td>
                              <td className="py-1.5 px-2 text-right tabular-nums text-slate-900 dark:text-white">
                                {formatMoney(row.monthlyPayment, sym, 2)}
                              </td>
                              <td className="py-1.5 px-2 text-right tabular-nums text-slate-700 dark:text-slate-300">
                                {formatMoney(row.totalLeaseCost, sym, 0)}
                              </td>
                              <td className="py-1.5 pl-2 text-right tabular-nums text-blue-700 dark:text-blue-400 font-semibold">
                                {row.effectiveLeasingFactor.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* MODE 2 RESULTS: LEASE VS BUY */}
          {tab === "compare" && (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 space-y-5">
              {compareResult.status !== "ok" ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400 font-medium">
                  {t("emptyPrompt")}
                </div>
              ) : (
                <>
                  {/* Winner Verdict Banner */}
                  <div
                    className={`p-4 rounded-xl border text-sm font-semibold ${
                      compareResult.winner === "buy"
                        ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                        : compareResult.winner === "lease"
                          ? "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200"
                          : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {compareResult.winner === "buy"
                      ? t("verdictBuy", {
                          months: compareResult.horizonMonths,
                          savings: formatMoney(compareResult.netWealthAdvantageBuying, sym, 0),
                        })
                      : compareResult.winner === "lease"
                        ? t("verdictLease", {
                            months: compareResult.horizonMonths,
                            savings: formatMoney(Math.abs(compareResult.netWealthAdvantageBuying), sym, 0),
                          })
                        : t("verdictTie", { months: compareResult.horizonMonths })}
                  </div>

                  {/* Side-by-Side KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-blue-200 dark:border-blue-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        {t("compareLeaseCard")}
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatMoney(compareResult.leaseMonthlyPayment, sym, 2)}
                        <span className="text-xs font-medium text-slate-400">/{t("monthsShort")}</span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 space-y-1">
                        <div>
                          {t("netCostLabel")}:{" "}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {formatMoney(compareResult.leaseNetWealthCost, sym, 0)}
                          </strong>
                        </div>
                        <div>{t("leaseEquityNote")}</div>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        {t("compareBuyCard")}
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatMoney(compareResult.buyMonthlyPayment, sym, 2)}
                        <span className="text-xs font-medium text-slate-400">/{t("monthsShort")}</span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 space-y-1">
                        <div>
                          {t("netCostLabel")}:{" "}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {formatMoney(compareResult.buyNetWealthCost, sym, 0)}
                          </strong>
                        </div>
                        <div>
                          {t("buyEquityNote", {
                            equity: formatMoney(compareResult.buyNetEquityAtHorizon, sym, 0),
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Inline SVG Cumulative Net Cost Chart */}
                  {compareSvg && (
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                          {t("compareChartTitle")}
                        </h4>
                        <button
                          type="button"
                          onClick={() =>
                            downloadCsv(buildLeaseVsBuyCsv(compareResult), "lease-vs-buy-comparison.csv")
                          }
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors"
                        >
                          {t("downloadCsv")}
                        </button>
                      </div>
                      <div className="flex items-center gap-4 text-xs font-medium">
                        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
                          {t("legendLeaseCost")}
                        </span>
                        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                          {t("legendBuyNetCost")}
                        </span>
                      </div>
                      <svg
                        viewBox={`0 0 ${compareSvg.W} ${compareSvg.H}`}
                        className="w-full h-auto overflow-visible"
                        role="img"
                        aria-label={t("compareChartTitle")}
                      >
                        {compareSvg.yTicks.map((tk, i) => (
                          <g key={i}>
                            <line
                              x1={compareSvg.padL}
                              x2={compareSvg.W - 16}
                              y1={tk.y}
                              y2={tk.y}
                              stroke="currentColor"
                              className="text-slate-200 dark:text-slate-700"
                              strokeDasharray="3 3"
                            />
                            <text
                              x={compareSvg.padL - 8}
                              y={tk.y + 4}
                              textAnchor="end"
                              className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                            >
                              {formatCompactMoney(tk.val, sym)}
                            </text>
                          </g>
                        ))}
                        {compareSvg.xTicks.map((m) => (
                          <text
                            key={m}
                            x={compareSvg.xPos(m)}
                            y={compareSvg.H - 6}
                            textAnchor="middle"
                            className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                          >
                            {t("chartMonthShort", { m })}
                          </text>
                        ))}
                        <path
                          d={compareSvg.leasePath}
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth={2.5}
                        />
                        <path
                          d={compareSvg.buyPath}
                          fill="none"
                          stroke="#10b981"
                          strokeWidth={2.5}
                        />
                      </svg>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* MODE 3 RESULTS: MONEY FACTOR & GERMAN LEASINGFAKTOR */}
          {tab === "factors" && (
            <div className="space-y-5">
              {/* Money Factor <-> APR Result */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {t("mfResultTitle")}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/70 min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {t("aprLabel")}
                    </div>
                    <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {quickResult.aprPct.toFixed(2)}%
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-blue-200 dark:border-blue-800/70 min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      {t("mfLabel")}
                    </div>
                    <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {quickResult.moneyFactor.toFixed(5)}
                    </div>
                  </div>
                </div>
              </div>

              {/* German / EU Leasingfaktor Result */}
              <div className="bg-blue-50/60 dark:bg-blue-950/30 rounded-2xl p-5 border border-blue-200 dark:border-blue-900/70 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                    {t("lfResultTitle")}
                  </h4>
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                      dealBadge(quickResult.dealRating).cls
                    }`}
                  >
                    {dealBadge(quickResult.dealRating).label}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-blue-200 dark:border-blue-800/70 min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      {t("kpiEffectiveLf")}
                    </div>
                    <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {quickResult.effectiveLeasingFactor.toFixed(2)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {t("lfRawSub", { raw: quickResult.rawLeasingFactor.toFixed(2) })}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {t("kpiEffectiveRate")}
                    </div>
                    <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {formatMoney(quickResult.effectiveMonthlyRate, sym, 2)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {t("lfTotalSub", { total: formatMoney(quickResult.totalOutlay, sym, 0) })}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 bg-white/80 dark:bg-slate-900/70 p-3 rounded-xl border border-slate-200/70 dark:border-slate-700/70">
                  {t("lfBenchmarkScale")}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
