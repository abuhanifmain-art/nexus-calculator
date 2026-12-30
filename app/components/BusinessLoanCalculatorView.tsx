"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "../../lib/types";
import {
  calculateBusinessLoan,
  analyzeBusinessDscr,
  compareOffersAndMca,
  buildBusinessLoanCsv,
  TermUnit,
  AmortizationType,
  FeeHandling,
  OfferBMode,
  McaFrequency,
} from "../../lib/utils/businessLoanEngine";

type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD" | "CHF";
type ActiveTab = "loan" | "dscr" | "compare";
type ScheduleView = "yearly" | "monthly";

const CURRENCY_META: Record<CurrencyCode, { symbol: string; label: string }> = {
  USD: { symbol: "$", label: "USD ($)" },
  EUR: { symbol: "€", label: "EUR (€)" },
  GBP: { symbol: "£", label: "GBP (£)" },
  CAD: { symbol: "CA$", label: "CAD ($)" },
  CHF: { symbol: "CHF", label: "CHF" },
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

export const BusinessLoanCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations("BusinessLoanCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";

  const [currency, setCurrency] = useState<CurrencyCode>(locale === "en" ? "USD" : "EUR");
  const [activeTab, setActiveTab] = useState<ActiveTab>("loan");
  const [scheduleView, setScheduleView] = useState<ScheduleView>("yearly");
  const [copiedLink, setCopiedLink] = useState(false);

  // Mode 1: Commercial & SBA Term Loan state
  const [loanAmount, setLoanAmount] = useState<number>(250000);
  const [nominalAprPct, setNominalAprPct] = useState<number>(8.5);
  const [termValue, setTermValue] = useState<number>(10);
  const [termUnit, setTermUnit] = useState<TermUnit>("years");
  const [amortizationType, setAmortizationType] = useState<AmortizationType>("annuity");
  const [originationFeePct, setOriginationFeePct] = useState<number>(2.5);
  const [flatFeeAmount, setFlatFeeAmount] = useState<number>(0);
  const [feeHandling, setFeeHandling] = useState<FeeHandling>("deducted");
  const [interestOnlyMonths, setInterestOnlyMonths] = useState<number>(0);
  const [extraMonthlyPayment, setExtraMonthlyPayment] = useState<number>(0);
  const [corporateTaxRatePct, setCorporateTaxRatePct] = useState<number>(21);

  // Mode 2: DSCR & Bankability state
  const [annualEbitda, setAnnualEbitda] = useState<number>(115000);
  const [annualTaxCapex, setAnnualTaxCapex] = useState<number>(25000);
  const [existingAnnualDebt, setExistingAnnualDebt] = useState<number>(18000);
  const [targetDscr, setTargetDscr] = useState<number>(1.25);

  // Mode 3: Offer Comparator & MCA Factor-Rate state
  const [offerAAmount, setOfferAAmount] = useState<number>(100000);
  const [offerAApr, setOfferAApr] = useState<number>(9.5);
  const [offerAMonths, setOfferAMonths] = useState<number>(12);
  const [offerAFeePct, setOfferAFeePct] = useState<number>(2.0);
  const [offerBMode, setOfferBMode] = useState<OfferBMode>("factor_rate");
  const [offerBAmount, setOfferBAmount] = useState<number>(100000);
  const [offerBFactorRate, setOfferBFactorRate] = useState<number>(1.28);
  const [offerBApr, setOfferBApr] = useState<number>(24.0);
  const [offerBMonths, setOfferBMonths] = useState<number>(12);
  const [offerBFeePct, setOfferBFeePct] = useState<number>(2.0);
  const [offerBMcaFreq, setOfferBMcaFreq] = useState<McaFrequency>("daily_business");

  // Hydrate URL query params on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const num = (key: string): number | null => {
      const v = params.get(key);
      if (v === null || v === "") return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    const cur = params.get("cur")?.toUpperCase() as CurrencyCode | undefined;
    if (cur && cur in CURRENCY_META) setCurrency(cur);
    const tab = params.get("tab") as ActiveTab | null;
    if (tab === "loan" || tab === "dscr" || tab === "compare") setActiveTab(tab);
    const amt = num("amount");
    if (amt !== null && amt > 0) setLoanAmount(amt);
    const apr = num("apr");
    if (apr !== null && apr >= 0) setNominalAprPct(apr);
    const term = num("term");
    if (term !== null && term > 0) setTermValue(term);
    const unit = params.get("unit");
    if (unit === "years" || unit === "months") setTermUnit(unit);
    const amort = params.get("amort");
    if (amort === "annuity" || amort === "linear") setAmortizationType(amort);
    const fee = num("fee");
    if (fee !== null && fee >= 0) setOriginationFeePct(fee);
    const io = num("io");
    if (io !== null && io >= 0) setInterestOnlyMonths(io);
    const tax = num("tax");
    if (tax !== null && tax >= 0) setCorporateTaxRatePct(tax);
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
      calculateBusinessLoan({
        loanAmount,
        nominalAprPct,
        termValue,
        termUnit,
        amortizationType,
        originationFeePct,
        flatFeeAmount,
        feeHandling,
        interestOnlyMonths,
        extraMonthlyPayment,
        corporateTaxRatePct,
      }),
    [
      loanAmount,
      nominalAprPct,
      termValue,
      termUnit,
      amortizationType,
      originationFeePct,
      flatFeeAmount,
      feeHandling,
      interestOnlyMonths,
      extraMonthlyPayment,
      corporateTaxRatePct,
    ]
  );

  const dscrResult = useMemo(
    () =>
      analyzeBusinessDscr({
        annualEbitdaOrCashFlow: annualEbitda,
        annualTaxAndCapex: annualTaxCapex,
        existingAnnualDebtService: existingAnnualDebt,
        proposedAnnualDebtService: loanResult.stabilizedAnnualDebtService,
        targetDscr,
        loanInterestRatePct: nominalAprPct,
        loanTermMonths: loanResult.totalScheduledMonths,
      }),
    [
      annualEbitda,
      annualTaxCapex,
      existingAnnualDebt,
      loanResult.stabilizedAnnualDebtService,
      loanResult.totalScheduledMonths,
      targetDscr,
      nominalAprPct,
    ]
  );

  const compareResult = useMemo(
    () =>
      compareOffersAndMca({
        offerALoanAmount: offerAAmount,
        offerAAprPct: offerAApr,
        offerATermMonths: offerAMonths,
        offerAFeePct: offerAFeePct,
        offerBMode,
        offerBAmount,
        offerBFactorRate,
        offerBAprPct: offerBApr,
        offerBTermMonths: offerBMonths,
        offerBFeePct,
        offerBMcaFrequency: offerBMcaFreq,
      }),
    [
      offerAAmount,
      offerAApr,
      offerAMonths,
      offerAFeePct,
      offerBMode,
      offerBAmount,
      offerBFactorRate,
      offerBApr,
      offerBMonths,
      offerBFeePct,
      offerBMcaFreq,
    ]
  );

  const applyPreset = (preset: "us_sba" | "es_pyme" | "fr_pro" | "de_kfw") => {
    if (preset === "us_sba") {
      setCurrency("USD");
      setLoanAmount(250000);
      setNominalAprPct(8.5);
      setTermValue(10);
      setTermUnit("years");
      setAmortizationType("annuity");
      setOriginationFeePct(2.5);
      setFlatFeeAmount(0);
      setFeeHandling("deducted");
      setInterestOnlyMonths(0);
      setExtraMonthlyPayment(0);
      setCorporateTaxRatePct(21);
      setAnnualEbitda(115000);
      setAnnualTaxCapex(25000);
      setExistingAnnualDebt(18000);
      setTargetDscr(1.25);
    } else if (preset === "es_pyme") {
      setCurrency("EUR");
      setLoanAmount(120000);
      setNominalAprPct(6.6);
      setTermValue(5);
      setTermUnit("years");
      setAmortizationType("annuity");
      setOriginationFeePct(1.5);
      setFlatFeeAmount(600);
      setFeeHandling("deducted");
      setInterestOnlyMonths(0);
      setExtraMonthlyPayment(0);
      setCorporateTaxRatePct(25);
      setAnnualEbitda(60000);
      setAnnualTaxCapex(12000);
      setExistingAnnualDebt(8000);
      setTargetDscr(1.25);
    } else if (preset === "fr_pro") {
      setCurrency("EUR");
      setLoanAmount(120000);
      setNominalAprPct(4.8);
      setTermValue(5);
      setTermUnit("years");
      setAmortizationType("annuity");
      setOriginationFeePct(1.0);
      setFlatFeeAmount(0);
      setFeeHandling("deducted");
      setInterestOnlyMonths(0);
      setExtraMonthlyPayment(0);
      setCorporateTaxRatePct(25);
      setAnnualEbitda(62000);
      setAnnualTaxCapex(14000);
      setExistingAnnualDebt(6000);
      setTargetDscr(1.25);
    } else {
      setCurrency("EUR");
      setLoanAmount(150000);
      setNominalAprPct(5.4);
      setTermValue(5);
      setTermUnit("years");
      setAmortizationType("linear");
      setOriginationFeePct(1.0);
      setFlatFeeAmount(0);
      setFeeHandling("deducted");
      setInterestOnlyMonths(0);
      setExtraMonthlyPayment(0);
      setCorporateTaxRatePct(30);
      setAnnualEbitda(78000);
      setAnnualTaxCapex(18000);
      setExistingAnnualDebt(10000);
      setTargetDscr(1.25);
    }
  };

  const handleCopyShareLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams({
      cur: currency,
      tab: activeTab,
      amount: String(loanAmount),
      apr: String(nominalAprPct),
      term: String(termValue),
      unit: termUnit,
      amort: amortizationType,
      fee: String(originationFeePct),
      io: String(interestOnlyMonths),
      tax: String(corporateTaxRatePct),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = buildBusinessLoanCsv(loanResult.monthlySchedule, {
      month: t("monthShort"),
      year: t("yearCol"),
      payment: t("payment"),
      principal: t("principalCol"),
      extraPrincipal: t("extraCol"),
      interest: t("interestCol"),
      cumulativeInterest: t("cumInterestCol"),
      balance: t("balanceCol"),
    });
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `business-loan-schedule-${currency.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Inline SVG Donut geometry (Principal vs Interest vs Fees)
  const donutTotal = Math.max(1, loanResult.loanAmount + loanResult.totalInterest + loanResult.totalFees);
  const pShare = loanResult.loanAmount / donutTotal;
  const iShare = loanResult.totalInterest / donutTotal;
  const fShare = loanResult.totalFees / donutTotal;
  const rDonut = 44;
  const circ = 2 * Math.PI * rDonut;
  const pLen = pShare * circ;
  const iLen = iShare * circ;
  const fLen = fShare * circ;

  // Inline SVG Trajectory geometry (Yearly Remaining Balance & Cumulative Interest)
  const trajPoints = loanResult.yearlySchedule;
  const maxY = Math.max(
    1,
    loanResult.financedPrincipal,
    trajPoints.length > 0 ? trajPoints[trajPoints.length - 1].cumulativeInterest : 0
  );
  const svgW = 460;
  const svgH = 176;
  const padL = 12;
  const padR = 12;
  const padT = 16;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const balancePath = useMemo(() => {
    const pts: Array<[number, number]> = [[padL, padT + plotH * (1 - loanResult.financedPrincipal / maxY)]];
    const count = Math.max(1, trajPoints.length);
    trajPoints.forEach((row, idx) => {
      const x = padL + ((idx + 1) / count) * plotW;
      const y = padT + plotH * (1 - row.endingBalance / maxY);
      pts.push([x, y]);
    });
    return pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  }, [trajPoints, loanResult.financedPrincipal, maxY, plotW, plotH]);

  const interestPath = useMemo(() => {
    const pts: Array<[number, number]> = [[padL, padT + plotH]];
    const count = Math.max(1, trajPoints.length);
    trajPoints.forEach((row, idx) => {
      const x = padL + ((idx + 1) / count) * plotW;
      const y = padT + plotH * (1 - row.cumulativeInterest / maxY);
      pts.push([x, y]);
    });
    return pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  }, [trajPoints, maxY, plotW, plotH]);

  const linearDiff = loanResult.totalInterest - loanResult.counterpartAmortInterest;

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Top Studio Header Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 px-5 sm:px-6 py-5 text-white">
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
                      currency === code
                        ? "bg-blue-500 text-white shadow-sm"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 transition-colors"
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
              onClick={() => applyPreset("us_sba")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-blue-600/80 border border-slate-700 text-slate-200 transition-colors"
            >
              {t("presetUsSba")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("es_pyme")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-blue-600/80 border border-slate-700 text-slate-200 transition-colors"
            >
              {t("presetEsPyme")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("fr_pro")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-blue-600/80 border border-slate-700 text-slate-200 transition-colors"
            >
              {t("presetFrPro")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("de_kfw")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-blue-600/80 border border-slate-700 text-slate-200 transition-colors"
            >
              {t("presetDeKfw")}
            </button>
          </div>
        </div>

        {/* 3-Mode Tab Navigation */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 pt-3 flex gap-2 overflow-x-auto">
          {(
            [
              ["loan", t("tabLoan")],
              ["dscr", t("tabDscr")],
              ["compare", t("tabCompare")],
            ] as Array<[ActiveTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 whitespace-nowrap transition-colors ${
                activeTab === id
                  ? "border-blue-600 text-blue-700 bg-white"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ================= MODE 1: TERM LOAN & SBA AMORTIZATION ================= */}
        {activeTab === "loan" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left Inputs Panel */}
            <div className="xl:col-span-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("loanAmount")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 text-sm font-medium">
                      {cSym}
                    </span>
                    <input
                      type="number"
                      min={1}
                      step={1000}
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("interestRate")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={nominalAprPct}
                      onChange={(e) => setNominalAprPct(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-3 pe-8 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold text-slate-900"
                    />
                    <span className="absolute end-3 top-2.5 text-slate-500 text-sm">%</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("loanTerm")}
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={termUnit === "years" ? 30 : 360}
                      value={termValue}
                      onChange={(e) => setTermValue(Math.max(1, Number(e.target.value)))}
                      className="w-1/2 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-semibold text-slate-900"
                    />
                    <select
                      value={termUnit}
                      onChange={(e) => setTermUnit(e.target.value as TermUnit)}
                      className="w-1/2 px-2 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-800 font-medium"
                    >
                      <option value="years">{t("years")}</option>
                      <option value="months">{t("months")}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("amortTypeLabel")}
                  </label>
                  <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setAmortizationType("annuity")}
                      className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors ${
                        amortizationType === "annuity"
                          ? "bg-white text-blue-700 shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {t("amortAnnuity")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAmortizationType("linear")}
                      className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors ${
                        amortizationType === "linear"
                          ? "bg-white text-blue-700 shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {t("amortLinear")}
                    </button>
                  </div>
                </div>
              </div>

              {/* Commercial Fees & True APR Section */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    {t("feesSectionTitle")}
                  </span>
                  <div className="inline-flex rounded-md bg-slate-200/80 p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setFeeHandling("deducted")}
                      className={`px-2 py-0.5 rounded ${
                        feeHandling === "deducted"
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-600"
                      }`}
                    >
                      {t("feeDeducted")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeeHandling("financed")}
                      className={`px-2 py-0.5 rounded ${
                        feeHandling === "financed"
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-600"
                      }`}
                    >
                      {t("feeFinanced")}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("originationFeePct")}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={25}
                        step={0.25}
                        value={originationFeePct}
                        onChange={(e) => setOriginationFeePct(Math.max(0, Number(e.target.value)))}
                        className="w-full ps-3 pe-7 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                      />
                      <span className="absolute end-2.5 top-2 text-xs text-slate-500">%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("flatFeeLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute start-2.5 top-2 text-xs text-slate-500">{cSym}</span>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={flatFeeAmount}
                        onChange={(e) => setFlatFeeAmount(Math.max(0, Number(e.target.value)))}
                        className="w-full ps-8 pe-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Grace Period, Extra Payment & Tax Shield */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  {t("advancedSectionTitle")}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("ioMonthsLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={36}
                      value={interestOnlyMonths}
                      onChange={(e) => setInterestOnlyMonths(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("extraMonthlyLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute start-2 top-2 text-xs text-slate-500">{cSym}</span>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={extraMonthlyPayment}
                        onChange={(e) => setExtraMonthlyPayment(Math.max(0, Number(e.target.value)))}
                        className="w-full ps-7 pe-2 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("corpTaxRateLabel")}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={60}
                        step={1}
                        value={corporateTaxRatePct}
                        onChange={(e) => setCorporateTaxRatePct(Math.max(0, Number(e.target.value)))}
                        className="w-full ps-2.5 pe-6 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                      />
                      <span className="absolute end-2 top-2 text-xs text-slate-500">%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Results & Charts Panel */}
            <div className="xl:col-span-7 space-y-5">
              {/* Top 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-800">
                    {amortizationType === "linear"
                      ? t("peakMonthlyPayment")
                      : t("monthlyPayment")}
                  </span>
                  <div className="text-3xl font-extrabold text-blue-950 mt-1 tracking-tight">
                    {fmtMoney(loanResult.standardMonthlyPayment)}
                  </div>
                  <div className="text-xs text-blue-700 mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    {loanResult.interestOnlyMonths > 0 && (
                      <span>
                        {t("ioPaymentBadge")}: {fmtMoney(loanResult.firstMonthPayment)}
                      </span>
                    )}
                    {amortizationType === "linear" && (
                      <span>
                        {t("finalPaymentBadge")}: {fmtMoney(loanResult.finalMonthPayment)}
                      </span>
                    )}
                    <span>
                      {t("annualDebtLabel")}: {fmtMoney(loanResult.stabilizedAnnualDebtService, 0)}
                    </span>
                  </div>
                </div>

                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                    {t("trueAprLabel")}
                  </span>
                  <div className="text-3xl font-extrabold text-emerald-950 mt-1 tracking-tight">
                    {fmtPct(loanResult.trueAprPct)}
                  </div>
                  <div className="text-xs text-emerald-800 mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>
                      {t("effectiveYieldLabel")}: <strong>{fmtPct(loanResult.effectiveAnnualRatePct)}</strong>
                    </span>
                    <span>
                      {t("afterTaxRateLabel")}: <strong>{fmtPct(loanResult.afterTaxNominalRatePct)}</strong>
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t("totalFinancingCostLabel")}
                  </span>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    {fmtMoney(loanResult.totalFinancingCost)}
                  </div>
                  <div className="text-xs text-slate-600 mt-1 space-y-0.5">
                    <div>
                      {t("totalInterest")}: <span className="font-semibold text-rose-600">{fmtMoney(loanResult.totalInterest)}</span>
                      {" · "}
                      {t("totalFeesLabel")}: <span className="font-semibold text-amber-700">{fmtMoney(loanResult.totalFees)}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t("afterTaxCostLabel")}
                  </span>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    {fmtMoney(loanResult.afterTaxFinancingCost)}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    {t("taxShieldLabel")}:{" "}
                    <span className="font-semibold text-emerald-700">
                      -{fmtMoney(loanResult.taxShieldSavings)}
                    </span>
                    {" · "}
                    {t("netProceedsLabel")}:{" "}
                    <span className="font-semibold text-slate-800">
                      {fmtMoney(loanResult.netDisbursedProceeds, 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Insight Banners: Annuity vs Linear & Extra Prepayment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700">
                  <span className="font-semibold text-slate-900 block mb-0.5">
                    {t("amortCompareTitle")}
                  </span>
                  {amortizationType === "annuity" ? (
                    <span>
                      {t("linearWouldSave")}:{" "}
                      <strong className="text-emerald-700">{fmtMoney(Math.max(0, linearDiff))}</strong>
                    </span>
                  ) : (
                    <span>
                      {t("linearIsSaving")}:{" "}
                      <strong className="text-emerald-700">{fmtMoney(Math.max(0, -linearDiff))}</strong>
                    </span>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700">
                  <span className="font-semibold text-slate-900 block mb-0.5">
                    {t("prepayInsightTitle")}
                  </span>
                  {loanResult.interestSavedByExtra > 0 ? (
                    <span>
                      {t("prepaySaved")}:{" "}
                      <strong className="text-emerald-700">
                        {fmtMoney(loanResult.interestSavedByExtra)}
                      </strong>{" "}
                      ({loanResult.monthsSavedByExtra} {t("months")})
                    </span>
                  ) : (
                    <span>{t("prepayHint")}</span>
                  )}
                </div>
              </div>

              {/* Adaptive Inline SVG Charts Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Cost Breakdown Donut */}
                <div className="md:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 self-start">
                    {t("costBreakdownTitle")}
                  </h3>
                  <svg viewBox="0 0 120 120" className="w-36 h-36" role="img" aria-label={t("costBreakdownTitle")}>
                    <circle cx="60" cy="60" r={rDonut} fill="none" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="14" />
                    <circle
                      cx="60"
                      cy="60"
                      r={rDonut}
                      fill="none"
                      className="stroke-blue-600 dark:stroke-blue-400"
                      strokeWidth="14"
                      strokeDasharray={`${pLen} ${circ - pLen}`}
                      transform="rotate(-90 60 60)"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r={rDonut}
                      fill="none"
                      className="stroke-rose-600 dark:stroke-rose-400"
                      strokeWidth="14"
                      strokeDasharray={`${iLen} ${circ - iLen}`}
                      strokeDashoffset={-pLen}
                      transform="rotate(-90 60 60)"
                    />
                    {fLen > 0.5 && (
                      <circle
                        cx="60"
                        cy="60"
                        r={rDonut}
                        fill="none"
                        className="stroke-amber-500 dark:stroke-amber-400"
                        strokeWidth="14"
                        strokeDasharray={`${fLen} ${circ - fLen}`}
                        strokeDashoffset={-(pLen + iLen)}
                        transform="rotate(-90 60 60)"
                      />
                    )}
                    <text x="60" y="57" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold">
                      {fmtPct((1 - pShare) * 100, 1)}
                    </text>
                    <text x="60" y="70" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px] font-medium">
                      {t("costShareLabel")}
                    </text>
                  </svg>
                  <div className="w-full mt-2 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                        {t("principal")}
                      </span>
                      <span className="font-semibold text-slate-900">{fmtMoney(loanResult.loanAmount, 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" />
                        {t("totalInterest")}
                      </span>
                      <span className="font-semibold text-rose-700">{fmtMoney(loanResult.totalInterest, 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                        {t("totalFeesLabel")}
                      </span>
                      <span className="font-semibold text-amber-700">{fmtMoney(loanResult.totalFees, 0)}</span>
                    </div>
                  </div>
                </div>

                {/* Balance vs Cumulative Interest SVG Trajectory */}
                <div className="md:col-span-7 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      {t("trajectoryChartTitle")}
                    </h3>
                    <div className="flex items-center gap-3 text-[11px] font-medium">
                      <span className="flex items-center gap-1 text-blue-700">
                        <span className="w-2.5 h-0.5 bg-blue-600 inline-block" />
                        {t("balanceCol")}
                      </span>
                      <span className="flex items-center gap-1 text-rose-700">
                        <span className="w-2.5 h-0.5 bg-rose-600 inline-block" />
                        {t("cumInterestCol")}
                      </span>
                    </div>
                  </div>
                  <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-44" role="img" aria-label={t("trajectoryChartTitle")}>
                    {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                      const y = padT + plotH * frac;
                      return (
                        <line
                          key={frac}
                          x1={padL}
                          x2={svgW - padR}
                          y1={y}
                          y2={y}
                          className="stroke-slate-200 dark:stroke-slate-700"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                      );
                    })}
                    <path d={balancePath} fill="none" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="2.5" strokeLinecap="round" />
                    <path d={interestPath} fill="none" className="stroke-rose-600 dark:stroke-rose-400" strokeWidth="2.5" strokeLinecap="round" />
                    <text x={padL} y={svgH - 6} className="fill-slate-400 text-[10px]">
                      {t("yearCol")} 0
                    </text>
                    <text x={svgW - padR} y={svgH - 6} textAnchor="end" className="fill-slate-400 text-[10px]">
                      {t("yearCol")} {trajPoints.length}
                    </text>
                  </svg>
                  <div className="flex justify-between text-xs text-slate-500 border-t border-slate-100 pt-2">
                    <span>
                      {t("totalCost")}: <strong className="text-slate-900">{fmtMoney(loanResult.totalRepaid, 0)}</strong>
                    </span>
                    <span>
                      {t("payoffTermLabel")}: <strong className="text-slate-900">{loanResult.actualMonthsPaid} {t("months")}</strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODE 2: DSCR & BANKABILITY STRESS TEST ================= */}
        {activeTab === "dscr" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t("dscrEbitdaLabel")}
                </label>
                <div className="relative">
                  <span className="absolute start-3 top-2.5 text-slate-500 text-sm">{cSym}</span>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={annualEbitda}
                    onChange={(e) => setAnnualEbitda(Math.max(0, Number(e.target.value)))}
                    className="w-full ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t("dscrTaxCapexLabel")}
                </label>
                <div className="relative">
                  <span className="absolute start-3 top-2.5 text-slate-500 text-sm">{cSym}</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={annualTaxCapex}
                    onChange={(e) => setAnnualTaxCapex(Math.max(0, Number(e.target.value)))}
                    className="w-full ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t("dscrExistingDebtLabel")}
                </label>
                <div className="relative">
                  <span className="absolute start-3 top-2.5 text-slate-500 text-sm">{cSym}</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={existingAnnualDebt}
                    onChange={(e) => setExistingAnnualDebt(Math.max(0, Number(e.target.value)))}
                    className="w-full ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t("dscrTargetLabel")}
                </label>
                <div className="flex gap-2">
                  {[1.2, 1.25, 1.35, 1.5].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTargetDscr(preset)}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-colors ${
                        Math.abs(targetDscr - preset) < 0.01
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {preset.toFixed(2)}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-3.5 text-xs text-blue-900">
                <span className="font-semibold block">{t("dscrProposedNoteTitle")}</span>
                <span className="mt-0.5 block">
                  {t("dscrProposedDebtLine")}: <strong>{fmtMoney(loanResult.stabilizedAnnualDebtService)}</strong> ({fmtMoney(loanAmount, 0)} @ {fmtPct(nominalAprPct)})
                </span>
              </div>
            </div>

            <div className="xl:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className={`rounded-xl p-5 border ${
                    dscrResult.isBankable
                      ? "bg-emerald-50 border-emerald-200"
                      : "bg-rose-50 border-rose-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      {t("dscrScoreLabel")}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                        dscrResult.isBankable
                          ? "bg-emerald-600 text-white"
                          : "bg-rose-600 text-white"
                      }`}
                    >
                      {dscrResult.isBankable ? t("dscrPassBadge") : t("dscrFailBadge")}
                    </span>
                  </div>
                  <div className="text-4xl font-extrabold text-slate-950 mt-2">
                    {dscrResult.dscr.toFixed(2)}x
                  </div>
                  <div className="text-xs text-slate-600 mt-1.5">
                    {t("dscrTargetFloor")}: <strong>{dscrResult.targetDscr.toFixed(2)}x</strong>
                  </div>
                </div>

                <div className="rounded-xl p-5 border border-slate-200 bg-white">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t("dscrMaxLoanLabel")}
                  </span>
                  <div className="text-3xl font-extrabold text-blue-950 mt-2">
                    {fmtMoney(dscrResult.maxBankableLoanAmount, 0)}
                  </div>
                  <div className="text-xs text-slate-600 mt-1.5">
                    {t("dscrMaxAddDebt")}: <strong>{fmtMoney(dscrResult.maxAdditionalAnnualDebtService, 0)}</strong>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div className="bg-slate-50 rounded-lg p-3">
                    <span className="text-xs text-slate-500 block">{t("dscrCfadsLabel")}</span>
                    <span className="font-bold text-slate-900">{fmtMoney(dscrResult.cfads, 0)}</span>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <span className="text-xs text-slate-500 block">{t("dscrTotalDebtLabel")}</span>
                    <span className="font-bold text-slate-900">{fmtMoney(dscrResult.totalAnnualDebtService, 0)}</span>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <span className="text-xs text-slate-500 block">{t("dscrCushionLabel")}</span>
                    <span
                      className={`font-bold ${
                        dscrResult.cashFlowCushionAmount >= 0 ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {fmtMoney(dscrResult.cashFlowCushionAmount, 0)}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                    <span>{t("dscrDebtLoadLabel")}</span>
                    <span>{fmtPct(dscrResult.debtServiceRatioPct, 1)}</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        dscrResult.isBankable ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                      style={{ width: `${Math.min(100, dscrResult.debtServiceRatioPct)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODE 3: OFFER COMPARATOR & MCA FACTOR-RATE APR ================= */}
        {activeTab === "compare" && (
          <div className="p-5 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Offer A: Traditional Bank / SBA */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">{t("offerATitle")}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("loanAmount")}</label>
                    <input
                      type="number"
                      min={1}
                      step={5000}
                      value={offerAAmount}
                      onChange={(e) => setOfferAAmount(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("interestRate")}</label>
                    <input
                      type="number"
                      min={0}
                      step={0.25}
                      value={offerAApr}
                      onChange={(e) => setOfferAApr(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("termMonthsLabel")}</label>
                    <input
                      type="number"
                      min={1}
                      max={360}
                      value={offerAMonths}
                      onChange={(e) => setOfferAMonths(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("originationFeePct")}</label>
                    <input
                      type="number"
                      min={0}
                      max={25}
                      step={0.25}
                      value={offerAFeePct}
                      onChange={(e) => setOfferAFeePct(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Offer B: MCA Factor Rate or Alternative Lender */}
              <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{t("offerBTitle")}</h3>
                  <div className="inline-flex rounded-md bg-amber-100 p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setOfferBMode("factor_rate")}
                      className={`px-2 py-0.5 rounded ${
                        offerBMode === "factor_rate" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                      }`}
                    >
                      {t("mcaFactorMode")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOfferBMode("term_loan")}
                      className={`px-2 py-0.5 rounded ${
                        offerBMode === "term_loan" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                      }`}
                    >
                      {t("altTermMode")}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("loanAmount")}</label>
                    <input
                      type="number"
                      min={1}
                      step={5000}
                      value={offerBAmount}
                      onChange={(e) => setOfferBAmount(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3 py-1.5 text-sm border border-amber-300 rounded-lg bg-white font-semibold"
                    />
                  </div>

                  {offerBMode === "factor_rate" ? (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">{t("factorRateLabel")}</label>
                      <input
                        type="number"
                        min={1.01}
                        max={2.5}
                        step={0.02}
                        value={offerBFactorRate}
                        onChange={(e) => setOfferBFactorRate(Math.max(1, Number(e.target.value)))}
                        className="w-full px-3 py-1.5 text-sm border border-amber-300 rounded-lg bg-white font-semibold"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">{t("interestRate")}</label>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={offerBApr}
                        onChange={(e) => setOfferBApr(Math.max(0, Number(e.target.value)))}
                        className="w-full px-3 py-1.5 text-sm border border-amber-300 rounded-lg bg-white font-semibold"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("termMonthsLabel")}</label>
                    <input
                      type="number"
                      min={1}
                      max={360}
                      value={offerBMonths}
                      onChange={(e) => setOfferBMonths(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3 py-1.5 text-sm border border-amber-300 rounded-lg bg-white font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("originationFeePct")}</label>
                    <input
                      type="number"
                      min={0}
                      max={25}
                      step={0.25}
                      value={offerBFeePct}
                      onChange={(e) => setOfferBFeePct(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-1.5 text-sm border border-amber-300 rounded-lg bg-white font-semibold"
                    />
                  </div>
                </div>

                {offerBMode === "factor_rate" && (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">{t("mcaFreqLabel")}</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          ["daily_business", t("freqDaily")],
                          ["weekly", t("freqWeekly")],
                          ["monthly", t("freqMonthly")],
                        ] as Array<[McaFrequency, string]>
                      ).map(([freq, lbl]) => (
                        <button
                          key={freq}
                          type="button"
                          onClick={() => setOfferBMcaFreq(freq)}
                          className={`py-1.5 text-xs font-semibold rounded-lg border ${
                            offerBMcaFreq === freq
                              ? "bg-amber-600 text-white border-amber-600"
                              : "bg-white text-slate-700 border-amber-200"
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Side-by-Side Comparison Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                <span className="text-xs font-bold uppercase text-blue-800">{t("offerATitle")}</span>
                <div className="text-2xl font-extrabold text-blue-950 mt-1">
                  {fmtPct(compareResult.offerATrueAprPct)} <span className="text-xs font-semibold">{t("aprShort")}</span>
                </div>
                <div className="text-xs text-slate-700 mt-2 space-y-1">
                  <div>{t("monthlyEquivLabel")}: <strong>{fmtMoney(compareResult.offerAMonthlyPayment)}</strong></div>
                  <div>{t("totalFinancingCostLabel")}: <strong>{fmtMoney(compareResult.offerATotalCost)}</strong></div>
                  <div>{t("effectiveYieldLabel")}: <strong>{fmtPct(compareResult.offerAEffectiveAnnualPct)}</strong></div>
                </div>
              </div>

              <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                <span className="text-xs font-bold uppercase text-rose-800">{t("offerBTitle")}</span>
                <div className="text-2xl font-extrabold text-rose-950 mt-1">
                  {fmtPct(compareResult.offerBEquivalentAprPct)} <span className="text-xs font-semibold">{t("aprShort")}</span>
                </div>
                <div className="text-xs text-slate-700 mt-2 space-y-1">
                  <div>
                    {t("periodicPaymentLabel")}: <strong>{fmtMoney(compareResult.offerBPaymentPerPeriod)}</strong> (×{compareResult.offerBPeriodsCount})
                  </div>
                  <div>{t("totalFinancingCostLabel")}: <strong>{fmtMoney(compareResult.offerBTotalCost)}</strong></div>
                  <div>{t("effectiveYieldLabel")}: <strong>{fmtPct(compareResult.offerBEffectiveAnnualPct)}</strong></div>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase text-emerald-800">{t("compareVerdictLabel")}</span>
                  <div className="text-2xl font-extrabold text-emerald-950 mt-1">
                    {fmtMoney(Math.abs(compareResult.totalCostDeltaBMinusA))}
                  </div>
                  <p className="text-xs text-emerald-900 mt-1">
                    {compareResult.cheaperOffer === "A"
                      ? t("offerAWinsText")
                      : compareResult.cheaperOffer === "B"
                      ? t("offerBWinsText")
                      : t("offersTieText")}
                  </p>
                </div>
                <div className="text-xs text-slate-600 border-t border-emerald-200/80 pt-2 mt-2">
                  {t("monthlyDeltaLabel")}:{" "}
                  <strong>
                    {compareResult.monthlyCashFlowDeltaBMinusA >= 0 ? "+" : ""}
                    {fmtMoney(compareResult.monthlyCashFlowDeltaBMinusA)}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= AMORTIZATION SCHEDULE TABLE & CSV EXPORT ================= */}
      {loanResult.monthlySchedule.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900">{t("amortizationSchedule")}</h3>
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
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white transition-colors"
              >
                {t("downloadCsv")}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
            {scheduleView === "yearly" ? (
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="px-5 py-3 font-semibold">{t("yearCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("payment")}</th>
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
                      <td className="px-5 py-2.5 text-right text-blue-700 font-medium">{fmtMoney(row.principal)}</td>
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
                    <th className="px-5 py-3 font-semibold">{t("monthShort")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("payment")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("principalCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("extraCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("interestCol")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("balanceCol")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loanResult.monthlySchedule.map((row) => (
                    <tr
                      key={row.month}
                      className={`hover:bg-slate-50/70 ${row.isInterestOnly ? "bg-amber-50/40" : ""}`}
                    >
                      <td className="px-5 py-2.5 font-medium text-slate-900">
                        {row.month}
                        {row.isInterestOnly && (
                          <span className="ml-1.5 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            IO
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-2.5 text-right font-medium text-slate-700">{fmtMoney(row.payment)}</td>
                      <td className="px-5 py-2.5 text-right text-blue-700">{fmtMoney(row.principal)}</td>
                      <td className="px-5 py-2.5 text-right text-emerald-700">{fmtMoney(row.extraPrincipal)}</td>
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
