"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  DEFAULT_CONVERTER_INPUT,
  DEFAULT_INVESTMENT_RATE_INPUT,
  DEFAULT_LOAN_RATE_INPUT,
  InterestRateCompounding,
  LoanCompoundingStandard,
  buildInvestmentRateCsv,
  buildLoanRateCsv,
  solveInvestmentRequiredRate,
  solveLoanInterestRate,
  solveRateConversionAndFeeApr,
} from "@/lib/utils/interestRateEngine";

interface InterestRateCalculatorViewProps {
  calcDef: CalculatorDef;
}

type SolverMode = "loan" | "investment" | "converter";
type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD";

const CURRENCY_META: Record<CurrencyCode, { symbol: string; label: string }> = {
  USD: { symbol: "$", label: "USD ($)" },
  EUR: { symbol: "€", label: "EUR (€)" },
  GBP: { symbol: "£", label: "GBP (£)" },
  CAD: { symbol: "C$", label: "CAD (C$)" },
};

function defaultCurrencyForLocale(locale: string): CurrencyCode {
  if (locale === "es" || locale === "fr" || locale === "de") return "EUR";
  return "USD";
}

function formatMoney(val: number, symbol: string, decimals = 0): string {
  if (!Number.isFinite(val)) return `${symbol}0`;
  const abs = Math.abs(val);
  const formatted = abs.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return val < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

function formatPct(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return "∞";
  return `${val.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

function formatCompactMoney(val: number, symbol: string): string {
  if (!Number.isFinite(val)) return `${symbol}0`;
  if (Math.abs(val) >= 1_000_000) return `${symbol}${(val / 1_000_000).toFixed(1)}M`;
  if (Math.abs(val) >= 1_000) return `${symbol}${Math.round(val / 1_000)}k`;
  return `${symbol}${Math.round(val)}`;
}

export function InterestRateCalculatorView({ calcDef }: InterestRateCalculatorViewProps) {
  const t = useTranslations("InterestRateCalculator");
  const locale = useLocale();

  const [mode, setMode] = useState<SolverMode>("loan");
  const [currency, setCurrency] = useState<CurrencyCode>(() => defaultCurrencyForLocale(locale));

  // Mode 1: Loan APR Reverse-Solver state
  const [loanAmount, setLoanAmount] = useState<number>(DEFAULT_LOAN_RATE_INPUT.loanAmount);
  const [monthlyPayment, setMonthlyPayment] = useState<number>(DEFAULT_LOAN_RATE_INPUT.monthlyPayment);
  const [termYears, setTermYears] = useState<number>(6);
  const [termExtraMonths, setTermExtraMonths] = useState<number>(0);
  const [upfrontFees, setUpfrontFees] = useState<number>(DEFAULT_LOAN_RATE_INPUT.upfrontFees);
  const [loanStandard, setLoanStandard] = useState<LoanCompoundingStandard>(
    DEFAULT_LOAN_RATE_INPUT.compoundingStandard,
  );
  const [showLoanTable, setShowLoanTable] = useState<boolean>(false);

  // Mode 2: Investment / Savings Required Rate state
  const [startingPrincipal, setStartingPrincipal] = useState<number>(
    DEFAULT_INVESTMENT_RATE_INPUT.startingPrincipal,
  );
  const [targetValue, setTargetValue] = useState<number>(DEFAULT_INVESTMENT_RATE_INPUT.targetValue);
  const [invYears, setInvYears] = useState<number>(DEFAULT_INVESTMENT_RATE_INPUT.years);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(
    DEFAULT_INVESTMENT_RATE_INPUT.monthlyContribution,
  );
  const [invCompounding, setInvCompounding] = useState<InterestRateCompounding>(
    DEFAULT_INVESTMENT_RATE_INPUT.compounding,
  );
  const [inflationRatePct, setInflationRatePct] = useState<number>(
    DEFAULT_INVESTMENT_RATE_INPUT.inflationRatePct,
  );
  const [taxRatePct, setTaxRatePct] = useState<number>(DEFAULT_INVESTMENT_RATE_INPUT.taxRatePct);
  const [showInvTable, setShowInvTable] = useState<boolean>(false);

  // Mode 3: APR <-> APY & Short-Term Flat-Fee Exposer state
  const [convDirection, setConvDirection] = useState<
    "nominal_to_effective" | "effective_to_nominal"
  >(DEFAULT_CONVERTER_INPUT.direction);
  const [convRatePct, setConvRatePct] = useState<number>(DEFAULT_CONVERTER_INPUT.inputRatePct);
  const [convCompounding, setConvCompounding] = useState<InterestRateCompounding>(
    DEFAULT_CONVERTER_INPUT.compounding,
  );
  const [feePrincipal, setFeePrincipal] = useState<number>(DEFAULT_CONVERTER_INPUT.feePrincipal);
  const [flatFee, setFlatFee] = useState<number>(DEFAULT_CONVERTER_INPUT.flatFee);
  const [termDays, setTermDays] = useState<number>(DEFAULT_CONVERTER_INPUT.termDays);

  // URL query parameter hydration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qMode = params.get("mode");
    if (qMode === "loan" || qMode === "investment" || qMode === "converter") {
      setMode(qMode);
    }
    const num = (key: string) => {
      const raw = params.get(key);
      if (raw === null || raw.trim() === "") return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null;
    };
    const qLoan = num("loanAmount");
    const qPmt = num("monthlyPayment");
    const qTermM = num("termMonths");
    const qFees = num("upfrontFees");
    if (qLoan !== null) setLoanAmount(qLoan);
    if (qPmt !== null) setMonthlyPayment(qPmt);
    if (qTermM !== null && qTermM > 0) {
      setTermYears(Math.floor(qTermM / 12));
      setTermExtraMonths(Math.round(qTermM % 12));
    }
    if (qFees !== null) setUpfrontFees(qFees);

    const qPrin = num("principal");
    const qTarget = num("targetValue");
    const qYears = num("years");
    const qContrib = num("monthlyContribution");
    if (qPrin !== null) {
      setStartingPrincipal(qPrin);
      if (!qMode && qTarget !== null) setMode("investment");
    }
    if (qTarget !== null) setTargetValue(qTarget);
    if (qYears !== null) setInvYears(qYears);
    if (qContrib !== null) setMonthlyContribution(qContrib);
  }, []);

  const sym = CURRENCY_META[currency].symbol;
  const totalLoanMonths = Math.max(0, Math.round(termYears * 12 + termExtraMonths));

  const loanResult = useMemo(
    () =>
      solveLoanInterestRate({
        loanAmount,
        monthlyPayment,
        termMonths: totalLoanMonths,
        upfrontFees,
        compoundingStandard: loanStandard,
      }),
    [loanAmount, monthlyPayment, totalLoanMonths, upfrontFees, loanStandard],
  );

  const invResult = useMemo(
    () =>
      solveInvestmentRequiredRate({
        startingPrincipal,
        targetValue,
        years: invYears,
        monthlyContribution,
        compounding: invCompounding,
        inflationRatePct,
        taxRatePct,
      }),
    [
      startingPrincipal,
      targetValue,
      invYears,
      monthlyContribution,
      invCompounding,
      inflationRatePct,
      taxRatePct,
    ],
  );

  const convResult = useMemo(
    () =>
      solveRateConversionAndFeeApr({
        direction: convDirection,
        inputRatePct: convRatePct,
        compounding: convCompounding,
        feePrincipal,
        flatFee,
        termDays,
      }),
    [convDirection, convRatePct, convCompounding, feePrincipal, flatFee, termDays],
  );

  const compoundingLabel = (c: InterestRateCompounding): string => {
    switch (c) {
      case "annually":
        return t("compAnnually");
      case "semiAnnually":
        return t("compSemiAnnually");
      case "quarterly":
        return t("compQuarterly");
      case "monthly":
        return t("compMonthly");
      case "daily":
        return t("compDaily");
      case "continuously":
        return t("compContinuously");
    }
  };

  const applyPreset = (preset: "auto" | "mortgage" | "savings" | "fee") => {
    if (preset === "auto") {
      setMode("loan");
      setLoanAmount(25000);
      setMonthlyPayment(450);
      setTermYears(6);
      setTermExtraMonths(0);
      setUpfrontFees(0);
      setLoanStandard("monthly");
    } else if (preset === "mortgage") {
      setMode("loan");
      setLoanAmount(300000);
      setMonthlyPayment(1799);
      setTermYears(30);
      setTermExtraMonths(0);
      setUpfrontFees(3500);
      setLoanStandard("monthly");
    } else if (preset === "savings") {
      setMode("investment");
      setStartingPrincipal(10000);
      setTargetValue(100000);
      setInvYears(15);
      setMonthlyContribution(250);
      setInvCompounding("monthly");
      setInflationRatePct(2.5);
      setTaxRatePct(locale === "de" ? 26.375 : locale === "fr" ? 30 : locale === "es" ? 19 : 0);
    } else {
      setMode("converter");
      setConvDirection("nominal_to_effective");
      setConvRatePct(20);
      setConvCompounding("daily");
      setFeePrincipal(500);
      setFlatFee(75);
      setTermDays(14);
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

  const riskBadgeStyle = () => {
    switch (invResult.riskTier) {
      case "cash_treasury":
        return {
          cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
          label: t("riskTierCash"),
        };
      case "balanced_bonds":
        return {
          cls: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
          label: t("riskTierBalanced"),
        };
      case "global_equity":
        return {
          cls: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800",
          label: t("riskTierEquity"),
        };
      default:
        return {
          cls: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
          label: t("riskTierSpeculative"),
        };
    }
  };

  // Inline SVG chart geometry for Mode 1 (Loan Balance vs Cumulative Interest)
  const loanSvgGeometry = useMemo(() => {
    const rows = loanResult.yearlySchedule;
    if (loanResult.status !== "ok" || rows.length === 0) return null;
    const W = 600;
    const H = 220;
    const padL = 56;
    const padR = 16;
    const padT = 16;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const points = [
      { year: 0, balance: loanResult.loanAmount, cumInt: 0 },
      ...rows.map((r) => ({
        year: r.year,
        balance: r.endingBalance,
        cumInt: r.cumulativeInterest,
      })),
    ];
    const maxY = Math.max(
      1,
      ...points.map((p) => Math.max(p.balance, p.cumInt)),
    );
    const maxX = Math.max(1, points[points.length - 1].year);

    const xPos = (yr: number) => padL + (yr / maxX) * plotW;
    const yPos = (v: number) => padT + plotH - (v / maxY) * plotH;

    const balLine = points
      .map((p, idx) => `${idx === 0 ? "M" : "L"}${xPos(p.year).toFixed(1)},${yPos(p.balance).toFixed(1)}`)
      .join(" ");
    const intLine = points
      .map((p, idx) => `${idx === 0 ? "M" : "L"}${xPos(p.year).toFixed(1)},${yPos(p.cumInt).toFixed(1)}`)
      .join(" ");
    const intArea = `${intLine} L${xPos(maxX).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      val: maxY * f,
      y: yPos(maxY * f),
    }));
    const xTickStep = Math.max(1, Math.ceil(maxX / 6));
    const xTicks: number[] = [];
    for (let yr = 0; yr <= maxX; yr += xTickStep) xTicks.push(yr);
    if (xTicks[xTicks.length - 1] !== maxX) xTicks.push(maxX);

    return { W, H, padL, padT, plotH, balLine, intLine, intArea, yTicks, xTicks, xPos };
  }, [loanResult]);

  // Inline SVG chart geometry for Mode 2 (Contributed vs Total Balance)
  const invSvgGeometry = useMemo(() => {
    const rows = invResult.yearlySchedule;
    if (invResult.status !== "ok" || rows.length < 2) return null;
    const W = 600;
    const H = 220;
    const padL = 56;
    const padR = 16;
    const padT = 16;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxY = Math.max(1, ...rows.map((r) => r.balance));
    const maxX = Math.max(0.1, rows[rows.length - 1].year);

    const xPos = (yr: number) => padL + (yr / maxX) * plotW;
    const yPos = (v: number) => padT + plotH - (v / maxY) * plotH;

    const balLine = rows
      .map((r, idx) => `${idx === 0 ? "M" : "L"}${xPos(r.year).toFixed(1)},${yPos(r.balance).toFixed(1)}`)
      .join(" ");
    const contribLine = rows
      .map((r, idx) => `${idx === 0 ? "M" : "L"}${xPos(r.year).toFixed(1)},${yPos(r.totalContributed).toFixed(1)}`)
      .join(" ");
    const balArea = `${balLine} L${xPos(maxX).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;
    const contribArea = `${contribLine} L${xPos(maxX).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      val: maxY * f,
      y: yPos(maxY * f),
    }));
    const xTickStep = Math.max(1, Math.ceil(maxX / 6));
    const xTicks: number[] = [];
    for (let yr = 0; yr <= Math.floor(maxX); yr += xTickStep) xTicks.push(yr);
    if (xTicks[xTicks.length - 1] !== Math.round(maxX)) xTicks.push(Math.round(maxX));

    return { W, H, padL, padT, plotH, balLine, contribLine, balArea, contribArea, yTicks, xTicks, xPos };
  }, [invResult]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/60 dark:shadow-slate-950/50 border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header & Currency Switcher */}
      <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {calcDef.title}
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
                    ? "bg-indigo-600 text-white shadow-sm"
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
              { id: "loan", label: t("tabLoan") },
              { id: "investment", label: t("tabInvestment") },
              { id: "converter", label: t("tabConverter") },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border text-center ${
                mode === tab.id
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Quick Scenario Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("presetsLabel")}:
          </span>
          <button
            type="button"
            onClick={() => applyPreset("auto")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors"
          >
            {t("presetAuto")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset("mortgage")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors"
          >
            {t("presetMortgage")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset("savings")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors"
          >
            {t("presetSavings")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset("fee")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors"
          >
            {t("presetFee")}
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN: INPUTS */}
        <div className="xl:col-span-5 min-w-0 space-y-5">
          {mode === "loan" && (
            <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {t("loanInputsTitle")}
              </h3>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("loanAmount")}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={loanAmount === 0 ? "" : loanAmount}
                    onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("monthlyPayment")}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={10}
                    value={monthlyPayment === 0 ? "" : monthlyPayment}
                    onChange={(e) => setMonthlyPayment(Math.max(0, Number(e.target.value)))}
                    className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("termYearsLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={termYears}
                    onChange={(e) => setTermYears(Math.max(0, Math.min(50, Number(e.target.value))))}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("termMonthsLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={599}
                    value={termExtraMonths}
                    onChange={(e) =>
                      setTermExtraMonths(Math.max(0, Math.min(599, Number(e.target.value))))
                    }
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("upfrontFees")}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={upfrontFees === 0 ? "" : upfrontFees}
                    placeholder="0"
                    onChange={(e) => setUpfrontFees(Math.max(0, Number(e.target.value)))}
                    className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t("upfrontFeesHint")}</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("loanStandardLabel")}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setLoanStandard("monthly")}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      loanStandard === "monthly"
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {t("standardMonthly")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoanStandard("canadian_semiannual")}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      loanStandard === "canadian_semiannual"
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {t("standardCanadian")}
                  </button>
                </div>
              </div>
            </div>
          )}

          {mode === "investment" && (
            <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {t("investmentInputsTitle")}
              </h3>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("principal")}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={startingPrincipal === 0 ? "" : startingPrincipal}
                    onChange={(e) => setStartingPrincipal(Math.max(0, Number(e.target.value)))}
                    className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("targetValue")}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={targetValue === 0 ? "" : targetValue}
                    onChange={(e) => setTargetValue(Math.max(0, Number(e.target.value)))}
                    className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("years")}
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={100}
                    step={0.5}
                    value={invYears === 0 ? "" : invYears}
                    onChange={(e) => setInvYears(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("monthlyContribution")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={monthlyContribution === 0 ? "" : monthlyContribution}
                      placeholder="0"
                      onChange={(e) => setMonthlyContribution(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("compoundingLabel")}
                </label>
                <select
                  value={invCompounding}
                  onChange={(e) => setInvCompounding(e.target.value as InterestRateCompounding)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="annually">{t("compAnnually")}</option>
                  <option value="semiAnnually">{t("compSemiAnnually")}</option>
                  <option value="quarterly">{t("compQuarterly")}</option>
                  <option value="monthly">{t("compMonthly")}</option>
                  <option value="daily">{t("compDaily")}</option>
                  <option value="continuously">{t("compContinuously")}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("inflationLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={30}
                      step={0.1}
                      value={inflationRatePct}
                      onChange={(e) => setInflationRatePct(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-3.5 pr-8 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">
                      %
                    </span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("taxRateLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={0.5}
                      value={taxRatePct}
                      onChange={(e) => setTaxRatePct(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-3.5 pr-8 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">
                      %
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {mode === "converter" && (
            <div className="space-y-5">
              {/* Part A: Nominal APR <-> Effective APY */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {t("converterSectionTitle")}
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConvDirection("nominal_to_effective")}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      convDirection === "nominal_to_effective"
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {t("dirNomToEff")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConvDirection("effective_to_nominal")}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      convDirection === "effective_to_nominal"
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {t("dirEffToNom")}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {t("inputRateLabel")}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={500}
                        step={0.1}
                        value={convRatePct}
                        onChange={(e) => setConvRatePct(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-3.5 pr-8 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                        %
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {t("compoundingLabel")}
                    </label>
                    <select
                      value={convCompounding}
                      onChange={(e) =>
                        setConvCompounding(e.target.value as InterestRateCompounding)
                      }
                      className="w-full px-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="annually">{t("compAnnually")}</option>
                      <option value="semiAnnually">{t("compSemiAnnually")}</option>
                      <option value="quarterly">{t("compQuarterly")}</option>
                      <option value="monthly">{t("compMonthly")}</option>
                      <option value="daily">{t("compDaily")}</option>
                      <option value="continuously">{t("compContinuously")}</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Part B: Short-Term Flat-Fee APR Exposer */}
              <div className="bg-rose-50/60 dark:bg-rose-950/25 p-5 rounded-2xl border border-rose-200/80 dark:border-rose-900/60 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                  {t("feeExposerTitle")}
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t("feePrincipalLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">
                        {sym}
                      </span>
                      <input
                        type="number"
                        min={1}
                        step={50}
                        value={feePrincipal}
                        onChange={(e) => setFeePrincipal(Math.max(1, Number(e.target.value)))}
                        className="w-full pl-8 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-rose-500 outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t("flatFeeLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">
                        {sym}
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={5}
                        value={flatFee}
                        onChange={(e) => setFlatFee(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-8 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-rose-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("termDaysLabel")}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={3650}
                    value={termDays}
                    onChange={(e) => setTermDays(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-rose-500 outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: RESULTS & VISUALIZATION */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* MODE 1 RESULTS */}
          {mode === "loan" && (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 space-y-5">
              {loanResult.status === "payment_too_low" ? (
                <div className="p-6 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 space-y-2">
                  <div className="font-bold text-base">{t("loanPaymentTooLowTitle")}</div>
                  <p className="text-sm">
                    {t("loanPaymentTooLowDesc", {
                      minPayment: formatMoney(loanResult.minZeroRatePayment, sym, 2),
                    })}
                  </p>
                </div>
              ) : loanResult.status !== "ok" ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400 font-medium">
                  {t("emptyPrompt")}
                </div>
              ) : (
                <>
                  {/* KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {t("solvedNominalApr")}
                      </div>
                      <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatPct(loanResult.nominalAnnualRatePct, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("monthlyRateSub", { rate: formatPct(loanResult.monthlyRatePct, 3) })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        {upfrontFees > 0 ? t("trueFeeAprLabel") : t("effectiveAnnualRate")}
                      </div>
                      <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatPct(
                          upfrontFees > 0
                            ? loanResult.trueAprNominalPct
                            : loanResult.effectiveAnnualRatePct,
                          2,
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {upfrontFees > 0
                          ? t("effectiveAprSub", {
                              ear: formatPct(loanResult.trueAprEffectivePct, 2),
                            })
                          : t("compoundedEarSub")}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                        {t("totalLoanInterest")}
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatMoney(loanResult.totalInterest, sym, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("interestPctOfPrincipal", {
                          pct: formatPct(loanResult.interestToPrincipalPct, 1),
                        })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        {t("totalRepayment")}
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatMoney(loanResult.totalPayments + loanResult.upfrontFees, sym, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("month1Split", {
                          interest: formatMoney(loanResult.month1Interest, sym, 2),
                          principal: formatMoney(loanResult.month1Principal, sym, 2),
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Inline SVG Loan Amortization Chart */}
                  {loanSvgGeometry && (
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                          {t("loanChartTitle")}
                        </h4>
                        <div className="flex items-center gap-4 text-xs font-medium">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
                            {t("legendBalance")}
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                            {t("legendCumInterest")}
                          </span>
                        </div>
                      </div>
                      <svg
                        viewBox={`0 0 ${loanSvgGeometry.W} ${loanSvgGeometry.H}`}
                        className="w-full h-auto overflow-visible"
                        role="img"
                        aria-label={t("loanChartTitle")}
                      >
                        {loanSvgGeometry.yTicks.map((tick, idx) => (
                          <g key={idx}>
                            <line
                              x1={loanSvgGeometry.padL}
                              x2={loanSvgGeometry.W - 16}
                              y1={tick.y}
                              y2={tick.y}
                              stroke="currentColor"
                              className="text-slate-200 dark:text-slate-700"
                              strokeDasharray="3 3"
                            />
                            <text
                              x={loanSvgGeometry.padL - 8}
                              y={tick.y + 4}
                              textAnchor="end"
                              className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                            >
                              {formatCompactMoney(tick.val, sym)}
                            </text>
                          </g>
                        ))}
                        {loanSvgGeometry.xTicks.map((yr) => (
                          <text
                            key={yr}
                            x={loanSvgGeometry.xPos(yr)}
                            y={loanSvgGeometry.H - 8}
                            textAnchor="middle"
                            className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                          >
                            {t("chartYearShort", { yr })}
                          </text>
                        ))}
                        <path
                          d={loanSvgGeometry.intArea}
                          fill="#f43f5e"
                          fillOpacity={0.14}
                        />
                        <path
                          d={loanSvgGeometry.intLine}
                          fill="none"
                          stroke="#f43f5e"
                          strokeWidth={2.5}
                        />
                        <path
                          d={loanSvgGeometry.balLine}
                          fill="none"
                          stroke="#4f46e5"
                          strokeWidth={2.5}
                        />
                      </svg>
                    </div>
                  )}

                  {/* Dealer / Term-Trap Comparison Table */}
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {t("termTrapTitle")}
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          downloadCsv(buildLoanRateCsv(loanResult), "interest-rate-loan-schedule.csv")
                        }
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 transition-colors"
                      >
                        {t("downloadCsv")}
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs sm:text-sm text-left">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                            <th className="py-2 pr-3 font-semibold">{t("colTerm")}</th>
                            <th className="py-2 px-2 font-semibold text-right">{t("colMonthlyPmt")}</th>
                            <th className="py-2 px-2 font-semibold text-right">{t("colTotalInt")}</th>
                            <th className="py-2 pl-2 font-semibold text-right">{t("colIntDelta")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {loanResult.termComparison.map((row) => (
                            <tr
                              key={row.termMonths}
                              className={
                                row.isCurrentTerm
                                  ? "bg-indigo-50/70 dark:bg-indigo-950/40 font-semibold"
                                  : ""
                              }
                            >
                              <td className="py-2 pr-3 text-slate-800 dark:text-slate-200">
                                {row.termMonths} {t("monthsShort")} ({row.termYears} {t("yearsShort")})
                              </td>
                              <td className="py-2 px-2 text-right tabular-nums text-slate-800 dark:text-slate-200">
                                {formatMoney(row.monthlyPayment, sym, 2)}
                              </td>
                              <td className="py-2 px-2 text-right tabular-nums text-slate-800 dark:text-slate-200">
                                {formatMoney(row.totalInterest, sym, 0)}
                              </td>
                              <td
                                className={`py-2 pl-2 text-right tabular-nums font-semibold ${
                                  row.interestDeltaVsCurrent < -1
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : row.interestDeltaVsCurrent > 1
                                      ? "text-rose-600 dark:text-rose-400"
                                      : "text-slate-500 dark:text-slate-400"
                                }`}
                              >
                                {row.isCurrentTerm
                                  ? t("currentBadge")
                                  : `${row.interestDeltaVsCurrent > 0 ? "+" : ""}${formatMoney(
                                      row.interestDeltaVsCurrent,
                                      sym,
                                      0,
                                    )}`}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Toggle Yearly Amortization Schedule */}
                    <button
                      type="button"
                      onClick={() => setShowLoanTable((v) => !v)}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {showLoanTable ? t("hideSchedule") : t("showSchedule")}
                    </button>

                    {showLoanTable && (
                      <div className="overflow-x-auto max-h-64 border-t border-slate-100 dark:border-slate-800 pt-2">
                        <table className="w-full text-xs text-left">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                              <th className="py-1.5 pr-2">{t("colYear")}</th>
                              <th className="py-1.5 px-2 text-right">{t("colPrincipal")}</th>
                              <th className="py-1.5 px-2 text-right">{t("colInterest")}</th>
                              <th className="py-1.5 pl-2 text-right">{t("colEndBalance")}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {loanResult.yearlySchedule.map((row) => (
                              <tr key={row.year}>
                                <td className="py-1.5 pr-2 font-medium text-slate-700 dark:text-slate-300">
                                  {row.year}
                                </td>
                                <td className="py-1.5 px-2 text-right tabular-nums text-slate-700 dark:text-slate-300">
                                  {formatMoney(row.annualPrincipal, sym, 0)}
                                </td>
                                <td className="py-1.5 px-2 text-right tabular-nums text-rose-600 dark:text-rose-400">
                                  {formatMoney(row.annualInterest, sym, 0)}
                                </td>
                                <td className="py-1.5 pl-2 text-right tabular-nums font-semibold text-slate-900 dark:text-white">
                                  {formatMoney(row.endingBalance, sym, 0)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* MODE 2 RESULTS */}
          {mode === "investment" && (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 space-y-5">
              {invResult.status === "target_below_contributions" ? (
                <div className="p-6 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 space-y-2">
                  <div className="font-bold text-base">{t("errorMessage")}</div>
                  <p className="text-sm">
                    {t("targetBelowContribDesc", {
                      contributed: formatMoney(invResult.totalContributed, sym, 0),
                    })}
                  </p>
                </div>
              ) : invResult.status !== "ok" ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400 font-medium">
                  {t("emptyPrompt")}
                </div>
              ) : (
                <>
                  {/* Risk Tier Pill */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      {t("resultsTitle")}
                    </h3>
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full border ${riskBadgeStyle().cls}`}
                    >
                      {riskBadgeStyle().label}
                    </span>
                  </div>

                  {/* Primary KPIs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {t("requiredRate")}
                      </div>
                      <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatPct(invResult.requiredEffectiveAnnualRatePct, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("nominalEquivSub", {
                          rate: formatPct(invResult.requiredNominalRatePct, 2),
                          comp: compoundingLabel(invCompounding),
                        })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        {t("totalInterest")}
                      </div>
                      <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatMoney(invResult.totalInterestNeeded, sym, 0)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("contributedSub", {
                          amount: formatMoney(invResult.totalContributed, sym, 0),
                          multiple: invResult.growthMultiple.toFixed(2),
                        })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        {t("fisherNominalLabel")}
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatPct(invResult.fisherNominalRatePct, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("preTaxGrossSub", {
                          gross: formatPct(invResult.preTaxGrossRatePct, 2),
                        })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                        {t("simpleVsCompoundLabel")}
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatPct(invResult.simpleRateEquivalentPct, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {invResult.ruleOf72Years !== null
                          ? t("ruleOf72Sub", {
                              yrs: invResult.ruleOf72Years.toFixed(1),
                              gap: invResult.compoundAdvantagePctPts.toFixed(2),
                            })
                          : t("zeroRateSub")}
                      </div>
                    </div>
                  </div>

                  {/* Inline SVG Investment Trajectory Chart */}
                  {invSvgGeometry && (
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                          {t("invChartTitle")}
                        </h4>
                        <div className="flex items-center gap-4 text-xs font-medium">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
                            {t("legendContributed")}
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                            {t("legendProjected")}
                          </span>
                        </div>
                      </div>
                      <svg
                        viewBox={`0 0 ${invSvgGeometry.W} ${invSvgGeometry.H}`}
                        className="w-full h-auto overflow-visible"
                        role="img"
                        aria-label={t("invChartTitle")}
                      >
                        {invSvgGeometry.yTicks.map((tick, idx) => (
                          <g key={idx}>
                            <line
                              x1={invSvgGeometry.padL}
                              x2={invSvgGeometry.W - 16}
                              y1={tick.y}
                              y2={tick.y}
                              stroke="currentColor"
                              className="text-slate-200 dark:text-slate-700"
                              strokeDasharray="3 3"
                            />
                            <text
                              x={invSvgGeometry.padL - 8}
                              y={tick.y + 4}
                              textAnchor="end"
                              className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                            >
                              {formatCompactMoney(tick.val, sym)}
                            </text>
                          </g>
                        ))}
                        {invSvgGeometry.xTicks.map((yr) => (
                          <text
                            key={yr}
                            x={invSvgGeometry.xPos(yr)}
                            y={invSvgGeometry.H - 8}
                            textAnchor="middle"
                            className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                          >
                            {t("chartYearShort", { yr })}
                          </text>
                        ))}
                        <path
                          d={invSvgGeometry.balArea}
                          fill="#10b981"
                          fillOpacity={0.18}
                        />
                        <path
                          d={invSvgGeometry.contribArea}
                          fill="#4f46e5"
                          fillOpacity={0.16}
                        />
                        <path
                          d={invSvgGeometry.balLine}
                          fill="none"
                          stroke="#10b981"
                          strokeWidth={2.5}
                        />
                        <path
                          d={invSvgGeometry.contribLine}
                          fill="none"
                          stroke="#4f46e5"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                        />
                      </svg>
                    </div>
                  )}

                  {/* Compounding Equivalence & CSV */}
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {t("compoundingMatrixTitle")}
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          downloadCsv(
                            buildInvestmentRateCsv(invResult),
                            "interest-rate-growth-plan.csv",
                          )
                        }
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
                      >
                        {t("downloadCsv")}
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs sm:text-sm text-left">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                            <th className="py-1.5 pr-2 font-semibold">{t("colFrequency")}</th>
                            <th className="py-1.5 px-2 font-semibold text-right">{t("colNominalApr")}</th>
                            <th className="py-1.5 pl-2 font-semibold text-right">{t("colEffectiveApy")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {invResult.compoundingMatrix.map((row) => (
                            <tr
                              key={row.compounding}
                              className={
                                row.compounding === invCompounding
                                  ? "bg-emerald-50/70 dark:bg-emerald-950/35 font-semibold"
                                  : ""
                              }
                            >
                              <td className="py-1.5 pr-2 text-slate-800 dark:text-slate-200">
                                {compoundingLabel(row.compounding)}
                              </td>
                              <td className="py-1.5 px-2 text-right tabular-nums text-slate-800 dark:text-slate-200">
                                {formatPct(row.nominalRatePct, 3)}
                              </td>
                              <td className="py-1.5 pl-2 text-right tabular-nums text-emerald-700 dark:text-emerald-400">
                                {formatPct(row.effectiveRatePct, 3)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowInvTable((v) => !v)}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {showInvTable ? t("hideSchedule") : t("showSchedule")}
                    </button>

                    {showInvTable && (
                      <div className="overflow-x-auto max-h-64 border-t border-slate-100 dark:border-slate-800 pt-2">
                        <table className="w-full text-xs text-left">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                              <th className="py-1.5 pr-2">{t("colYear")}</th>
                              <th className="py-1.5 px-2 text-right">{t("legendContributed")}</th>
                              <th className="py-1.5 px-2 text-right">{t("colInterest")}</th>
                              <th className="py-1.5 pl-2 text-right">{t("colEndBalance")}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {invResult.yearlySchedule.map((row) => (
                              <tr key={row.year}>
                                <td className="py-1.5 pr-2 font-medium text-slate-700 dark:text-slate-300">
                                  {row.year}
                                </td>
                                <td className="py-1.5 px-2 text-right tabular-nums text-slate-700 dark:text-slate-300">
                                  {formatMoney(row.totalContributed, sym, 0)}
                                </td>
                                <td className="py-1.5 px-2 text-right tabular-nums text-emerald-600 dark:text-emerald-400">
                                  {formatMoney(row.interestEarned, sym, 0)}
                                </td>
                                <td className="py-1.5 pl-2 text-right tabular-nums font-semibold text-slate-900 dark:text-white">
                                  {formatMoney(row.balance, sym, 0)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* MODE 3 RESULTS */}
          {mode === "converter" && (
            <div className="space-y-5">
              {/* APR <-> APY Summary & 6-Frequency Matrix */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/70 shadow-sm min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {t("colNominalApr")}
                    </div>
                    <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {formatPct(convResult.nominalRatePct, 3)}
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/70 shadow-sm min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {t("colEffectiveApy")}
                    </div>
                    <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {formatPct(convResult.effectiveRatePct, 3)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {t("spreadBpsSub", { bps: convResult.compoundingSpreadBps })}
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                        <th className="py-1.5 pr-2 font-semibold">{t("colFrequency")}</th>
                        <th className="py-1.5 px-2 font-semibold text-right">{t("colNominalApr")}</th>
                        <th className="py-1.5 px-2 font-semibold text-right">{t("colEffectiveApy")}</th>
                        <th className="py-1.5 pl-2 font-semibold text-right">{t("colSpread")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {convResult.matrix.map((row) => (
                        <tr
                          key={row.compounding}
                          className={
                            row.compounding === convCompounding
                              ? "bg-indigo-50/70 dark:bg-indigo-950/40 font-semibold"
                              : ""
                          }
                        >
                          <td className="py-1.5 pr-2 text-slate-800 dark:text-slate-200">
                            {compoundingLabel(row.compounding)}
                          </td>
                          <td className="py-1.5 px-2 text-right tabular-nums text-slate-800 dark:text-slate-200">
                            {formatPct(row.nominalRatePct, 3)}
                          </td>
                          <td className="py-1.5 px-2 text-right tabular-nums text-emerald-700 dark:text-emerald-400">
                            {formatPct(row.effectiveRatePct, 3)}
                          </td>
                          <td className="py-1.5 pl-2 text-right tabular-nums text-slate-600 dark:text-slate-300">
                            +{row.spreadBps} bps
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Short-Term / Payday Flat-Fee APR Exposer Output */}
              <div className="bg-rose-50/70 dark:bg-rose-950/30 rounded-2xl p-5 border border-rose-200 dark:border-rose-900/70 space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                  {t("feeResultTitle")}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-rose-200 dark:border-rose-800/70 min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      {t("tilaNominalApr")}
                    </div>
                    <div className="text-3xl font-extrabold text-rose-700 dark:text-rose-400 mt-1 tabular-nums">
                      {formatPct(convResult.tilaNominalAprPct, 2)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {t("periodicFeeSub", {
                        pct: formatPct(convResult.periodicFeePct, 2),
                        periods: convResult.periodsPerYear.toFixed(2),
                      })}
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-rose-200 dark:border-rose-800/70 min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {t("compoundedFeeEar")}
                    </div>
                    <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                      {formatPct(convResult.effectiveAnnualEarPct, 2)}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {t("annualizedCostSub", {
                        cost: formatMoney(convResult.annualizedFeeCost, sym, 2),
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
