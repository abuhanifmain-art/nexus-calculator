"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  CompoundingMode,
  DEFAULT_PAYMENT_INPUT,
  buildPaymentScheduleCsv,
  solveBiweeklyComparison,
  solveFixedPaymentTerm,
  solveFixedTermPayment,
} from "@/lib/utils/paymentEngine";

interface PaymentCalculatorViewProps {
  calcDef?: CalculatorDef;
}

type PaymentTab = "fixed_term" | "fixed_payment" | "biweekly";
type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD";
type ScheduleView = "yearly" | "monthly";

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
  if (Math.abs(val) >= 1_000_000) return `${symbol}${(val / 1_000_000).toFixed(1)}M`;
  if (Math.abs(val) >= 1_000) return `${symbol}${(val / 1_000).toFixed(1)}k`;
  return `${symbol}${Math.round(val)}`;
}

export function PaymentCalculatorView(_props: PaymentCalculatorViewProps) {
  const t = useTranslations("PaymentCalculator");
  const locale = useLocale();

  const [tab, setTab] = useState<PaymentTab>("fixed_term");
  const [currency, setCurrency] = useState<CurrencyCode>(() => defaultCurrencyForLocale(locale));

  // Core shared parameters
  const [loanAmount, setLoanAmount] = useState<number>(DEFAULT_PAYMENT_INPUT.loanAmount);
  const [downPayment, setDownPayment] = useState<number>(DEFAULT_PAYMENT_INPUT.downPayment);
  const [annualRatePct, setAnnualRatePct] = useState<number>(DEFAULT_PAYMENT_INPUT.annualRatePct);
  const [termMonths, setTermMonths] = useState<number>(DEFAULT_PAYMENT_INPUT.termMonths);
  const [termUnit, setTermUnit] = useState<"years" | "months">("years");
  const [compoundingMode, setCompoundingMode] = useState<CompoundingMode>(
    DEFAULT_PAYMENT_INPUT.compoundingMode,
  );

  // Mode 1 Prepayments & Schedule View
  const [extraMonthlyPayment, setExtraMonthlyPayment] = useState<number>(0);
  const [oneTimePrepayment, setOneTimePrepayment] = useState<number>(0);
  const [oneTimePrepaymentMonth, setOneTimePrepaymentMonth] = useState<number>(12);
  const [scheduleView, setScheduleView] = useState<ScheduleView>("yearly");

  // Mode 2 Fixed-Payment Target Budget
  const [targetMonthlyPayment, setTargetMonthlyPayment] = useState<number>(450);

  // URL Query Hydration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qMode = params.get("mode");
    if (qMode === "fixed_term" || qMode === "fixed_payment" || qMode === "biweekly") {
      setTab(qMode);
    }
    const qCur = params.get("currency")?.toUpperCase();
    if (qCur === "USD" || qCur === "EUR" || qCur === "GBP" || qCur === "CAD") {
      setCurrency(qCur);
    }
    const qComp = params.get("compounding");
    if (qComp === "canadian_semiannual" || qComp === "monthly") {
      setCompoundingMode(qComp);
    }
    const num = (key: string) => {
      const raw = params.get(key);
      if (raw === null || raw.trim() === "") return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null;
    };
    const qAmt = num("amount");
    const qDown = num("down");
    const qRate = num("rate");
    const qTerm = num("term") ?? num("months");
    const qExtra = num("extra");
    const qPrepay = num("prepay");
    const qBudget = num("budget");

    if (qAmt !== null && qAmt > 0) setLoanAmount(qAmt);
    if (qDown !== null && qDown >= 0) setDownPayment(qDown);
    if (qRate !== null && qRate >= 0) setAnnualRatePct(qRate);
    if (qTerm !== null && qTerm >= 1) {
      setTermMonths(Math.min(480, Math.round(qTerm)));
      setTermUnit("months");
    }
    if (qExtra !== null && qExtra >= 0) setExtraMonthlyPayment(qExtra);
    if (qPrepay !== null && qPrepay >= 0) setOneTimePrepayment(qPrepay);
    if (qBudget !== null && qBudget > 0) setTargetMonthlyPayment(qBudget);
  }, []);

  const sym = CURRENCY_META[currency].symbol;
  const netPrincipal = Math.max(0, loanAmount - downPayment);

  const termResult = useMemo(
    () =>
      solveFixedTermPayment({
        loanAmount,
        downPayment,
        annualRatePct,
        termMonths,
        compoundingMode,
        extraMonthlyPayment,
        oneTimePrepayment,
        oneTimePrepaymentMonth,
      }),
    [
      loanAmount,
      downPayment,
      annualRatePct,
      termMonths,
      compoundingMode,
      extraMonthlyPayment,
      oneTimePrepayment,
      oneTimePrepaymentMonth,
    ],
  );

  const fixedPayResult = useMemo(
    () =>
      solveFixedPaymentTerm({
        principal: netPrincipal,
        annualRatePct,
        targetMonthlyPayment,
        compoundingMode,
      }),
    [netPrincipal, annualRatePct, targetMonthlyPayment, compoundingMode],
  );

  const biweeklyResult = useMemo(
    () =>
      solveBiweeklyComparison({
        principal: netPrincipal,
        annualRatePct,
        termMonths,
        compoundingMode,
      }),
    [netPrincipal, annualRatePct, termMonths, compoundingMode],
  );

  const applyPreset = (preset: "us" | "es" | "fr" | "de") => {
    setDownPayment(0);
    setExtraMonthlyPayment(0);
    setOneTimePrepayment(0);
    setOneTimePrepaymentMonth(12);
    setCompoundingMode("monthly");
    setTermUnit("months");

    if (preset === "us") {
      setCurrency("USD");
      setLoanAmount(20000);
      setAnnualRatePct(8.0);
      setTermMonths(60);
      setTargetMonthlyPayment(450);
    } else if (preset === "es") {
      setCurrency("EUR");
      setLoanAmount(18000);
      setAnnualRatePct(7.2);
      setTermMonths(48);
      setTargetMonthlyPayment(500);
    } else if (preset === "fr") {
      setCurrency("EUR");
      setLoanAmount(24000);
      setAnnualRatePct(5.4);
      setTermMonths(60);
      setTargetMonthlyPayment(550);
    } else {
      setCurrency("EUR");
      setLoanAmount(20000);
      setAnnualRatePct(6.5);
      setTermMonths(60);
      setTargetMonthlyPayment(450);
    }
  };

  const displayTermVal =
    termUnit === "years" ? Number((termMonths / 12).toFixed(2)) : termMonths;

  const handleTermChange = (rawVal: number) => {
    if (!Number.isFinite(rawVal) || rawVal <= 0) {
      setTermMonths(1);
      return;
    }
    const nextMonths = termUnit === "years" ? Math.round(rawVal * 12) : Math.round(rawVal);
    setTermMonths(Math.min(480, Math.max(1, nextMonths)));
  };

  const handleDownloadCsv = () => {
    if (termResult.status !== "ok") return;
    const csv = buildPaymentScheduleCsv(termResult, scheduleView);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payment-${scheduleView}-schedule.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Inline SVG Donut geometry (Principal vs Interest)
  const donut = useMemo(() => {
    const p = Math.max(0, termResult.principal);
    const i = Math.max(0, termResult.acceleratedTotalInterest);
    const total = p + i;
    if (total <= 0) {
      return { pPct: 100, iPct: 0, pLen: 314.16, iLen: 0 };
    }
    const circ = 2 * Math.PI * 50;
    return {
      pPct: (p / total) * 100,
      iPct: (i / total) * 100,
      pLen: (p / total) * circ,
      iLen: (i / total) * circ,
    };
  }, [termResult.principal, termResult.acceleratedTotalInterest]);

  // Inline SVG Balance & Cumulative Interest curve
  const curve = useMemo(() => {
    const sched = termResult.monthlySchedule;
    if (sched.length === 0) return null;

    const maxMonths = Math.max(termResult.basePayoffMonths, sched.length);
    const maxY = Math.max(termResult.principal, termResult.baseTotalInterest, 1);

    const W = 520;
    const H = 200;
    const padL = 56;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const xOf = (m: number) => padL + (m / Math.max(1, maxMonths)) * plotW;
    const yOf = (val: number) => padT + plotH - (Math.max(0, val) / maxY) * plotH;

    const step = Math.max(1, Math.ceil(sched.length / 60));
    const accPts: string[] = [`${xOf(0).toFixed(1)},${yOf(termResult.principal).toFixed(1)}`];
    const intPts: string[] = [`${xOf(0).toFixed(1)},${yOf(0).toFixed(1)}`];

    for (let idx = 0; idx < sched.length; idx += step) {
      const r = sched[idx];
      accPts.push(`${xOf(r.month).toFixed(1)},${yOf(r.endingBalance).toFixed(1)}`);
      intPts.push(`${xOf(r.month).toFixed(1)},${yOf(r.cumulativeInterest).toFixed(1)}`);
    }
    const last = sched[sched.length - 1];
    accPts.push(`${xOf(last.month).toFixed(1)},${yOf(last.endingBalance).toFixed(1)}`);
    intPts.push(`${xOf(last.month).toFixed(1)},${yOf(last.cumulativeInterest).toFixed(1)}`);

    const basePts: string[] = [];
    if (termResult.hasPrepayment) {
      basePts.push(`${xOf(0).toFixed(1)},${yOf(termResult.principal).toFixed(1)}`);
      const bStep = Math.max(1, Math.ceil(maxMonths / 40));
      const rM = termResult.monthlyRatePct / 100;
      let bBal = termResult.principal;
      for (let m = 1; m <= maxMonths; m++) {
        const bInt = bBal * rM;
        const bPrin =
          m === maxMonths ? bBal : Math.min(bBal, termResult.scheduledMonthlyPayment - bInt);
        bBal = Math.max(0, bBal - bPrin);
        if (m % bStep === 0 || m === maxMonths) {
          basePts.push(`${xOf(m).toFixed(1)},${yOf(bBal).toFixed(1)}`);
        }
      }
    }

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
      val: maxY * frac,
      y: yOf(maxY * frac),
    }));
    const xTicks = [0, Math.round(maxMonths / 2), maxMonths].map((m) => ({
      m,
      x: xOf(m),
    }));

    return {
      W,
      H,
      padL,
      padR,
      accPolyline: accPts.join(" "),
      intPolyline: intPts.join(" "),
      basePolyline: basePts.join(" "),
      yTicks,
      xTicks,
    };
  }, [termResult]);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        {/* Header Bar */}
        <div className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                {t("title")}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{t("desc")}</p>
            </div>

            {/* Currency Switcher */}
            <div
              className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 self-start sm:self-auto shrink-0"
              role="group"
              aria-label="Currency"
            >
              {(["USD", "EUR", "GBP", "CAD"] as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                    currency === code
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                  }`}
                >
                  {CURRENCY_META[code].symbol} {code}
                </button>
              ))}
            </div>
          </div>

          {/* Regional Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 me-1">
              {t("presetsLabel")}:
            </span>
            {(
              [
                { id: "us", label: t("presetUs") },
                { id: "es", label: t("presetEs") },
                { id: "fr", label: t("presetFr") },
                { id: "de", label: t("presetDe") },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* 3-Mode Navigation Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            {(
              [
                { id: "fixed_term", label: t("tabFixedTerm") },
                { id: "fixed_payment", label: t("tabFixedPayment") },
                { id: "biweekly", label: t("tabBiweekly") },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-4 py-2.5 text-sm font-semibold rounded-xl border text-center transition-all ${
                  tab === item.id
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* ===================== MODE 1: FIXED-TERM PAYMENT & AMORTIZATION ===================== */}
        {tab === "fixed_term" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* LEFT INPUTS */}
            <div className="xl:col-span-5 min-w-0 space-y-5">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  {t("sectionLoanParams")}
                </h3>

                {/* Loan / Purchase Amount */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("loanAmount")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 dark:text-slate-400 font-semibold text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={100}
                      step={500}
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[10000, 18000, 20000, 35000, 100000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setLoanAmount(amt)}
                        className={`px-2 py-0.5 text-xs rounded-md border transition-colors ${
                          loanAmount === amt
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-blue-400"
                        }`}
                      >
                        {formatCompactMoney(amt, sym)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Optional Down Payment */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t("downPayment")}
                    </label>
                    {downPayment > 0 && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {t("financedPrincipal")}:{" "}
                        <strong className="text-slate-800 dark:text-slate-200">
                          {formatMoney(netPrincipal, sym, 0)}
                        </strong>
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 dark:text-slate-400 font-semibold text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={loanAmount}
                      step={500}
                      value={downPayment}
                      onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Annual Interest Rate */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t("interestRate")}
                    </label>
                    <button
                      type="button"
                      onClick={() => setAnnualRatePct(0)}
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded border transition-colors ${
                        annualRatePct === 0
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {t("zeroAprPill")}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={0.05}
                      value={annualRatePct}
                      onChange={(e) => setAnnualRatePct(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-3 pe-8 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="absolute end-3 top-2.5 text-slate-500 dark:text-slate-400 font-semibold text-sm">
                      %
                    </span>
                  </div>
                </div>

                {/* Loan Term */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("loanTerm")}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={1}
                      max={termUnit === "years" ? 40 : 480}
                      step={termUnit === "years" ? 0.5 : 1}
                      value={displayTermVal}
                      onChange={(e) => handleTermChange(Number(e.target.value))}
                      className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm focus:ring-2 focus:ring-blue-500"
                    />
                    <select
                      value={termUnit}
                      onChange={(e) => setTermUnit(e.target.value as "years" | "months")}
                      className="w-28 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="years">{t("years")}</option>
                      <option value="months">{t("months")}</option>
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[24, 36, 48, 60, 72, 84, 120].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setTermUnit("months");
                          setTermMonths(m);
                        }}
                        className={`px-2 py-0.5 text-xs rounded-md border transition-colors ${
                          termMonths === m
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-blue-400"
                        }`}
                      >
                        {m} {t("monthsShort")}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Compounding Convention */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                    {t("compoundingLabel")}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCompoundingMode("monthly")}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                        compoundingMode === "monthly"
                          ? "bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:border-blue-500"
                          : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {t("compMonthly")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompoundingMode("canadian_semiannual")}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                        compoundingMode === "canadian_semiannual"
                          ? "bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:border-blue-500"
                          : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {t("compCanadian")}
                    </button>
                  </div>
                </div>
              </div>

              {/* Early Payoff / Extra Payments */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {t("sectionPrepayment")}
                  </h3>
                  {(extraMonthlyPayment > 0 || oneTimePrepayment > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        setExtraMonthlyPayment(0);
                        setOneTimePrepayment(0);
                      }}
                      className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {t("resetPrepayment")}
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("extraMonthly")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 font-semibold text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={25}
                      value={extraMonthlyPayment}
                      onChange={(e) => setExtraMonthlyPayment(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                      {t("oneTimePrepayment")}
                    </label>
                    <div className="relative">
                      <span className="absolute start-2.5 top-2 text-slate-500 font-semibold text-xs">
                        {sym}
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={250}
                        value={oneTimePrepayment}
                        onChange={(e) => setOneTimePrepayment(Math.max(0, Number(e.target.value)))}
                        className="w-full ps-7 pe-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                      {t("prepaymentMonth")}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, termMonths)}
                      value={oneTimePrepaymentMonth}
                      onChange={(e) =>
                        setOneTimePrepaymentMonth(
                          Math.min(termMonths, Math.max(1, Math.round(Number(e.target.value)))),
                        )
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT RESULTS */}
            <div className="xl:col-span-7 min-w-0 space-y-5">
              {termResult.status !== "ok" ? (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-6 text-center text-sm text-amber-800 dark:text-amber-200">
                  {t("invalidInputMsg")}
                </div>
              ) : (
                <>
                  {/* Hero Monthly Payment Banner */}
                  <div className="rounded-2xl border border-blue-200 dark:border-blue-800/80 bg-gradient-to-br from-blue-50 via-white to-indigo-50/70 dark:from-blue-950/50 dark:via-slate-900 dark:to-indigo-950/40 p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 block">
                          {t("monthlyPayment")}
                        </span>
                        <div className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                          {formatMoney(termResult.scheduledMonthlyPayment, sym)}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          {t("payoffDurationLabel")}:{" "}
                          <strong>
                            {termResult.acceleratedPayoffMonths} {t("monthsUnit")}
                          </strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <div className="rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 px-3 py-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 block">
                            {t("periodicMonthlyRate")}
                          </span>
                          <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                            {termResult.monthlyRatePct.toFixed(4)}%
                          </span>
                        </div>
                        <div className="rounded-xl bg-white/90 dark:bg-slate-900/90 border border-blue-200 dark:border-blue-800 px-3 py-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400 block">
                            {t("effectiveAnnualRate")}
                          </span>
                          <span className="text-base font-bold text-blue-700 dark:text-blue-300">
                            {termResult.effectiveAnnualRatePct.toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2x2 KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("financedPrincipal")}
                      </span>
                      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {formatMoney(termResult.principal, sym)}
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                        {t("downPayment")}:{" "}
                        <strong className="text-slate-700 dark:text-slate-300">
                          {formatMoney(termResult.downPayment, sym)}
                        </strong>
                      </span>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("totalInterest")}
                      </span>
                      <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">
                        {formatMoney(termResult.acceleratedTotalInterest, sym)}
                      </div>
                      {termResult.hasPrepayment && termResult.interestSaved > 0.01 ? (
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {t("savedLabel")}: {formatMoney(termResult.interestSaved, sym)}
                          </span>
                          {termResult.monthsSaved > 0 && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                              -{termResult.monthsSaved} {t("monthsShort")}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                          {termResult.principal > 0
                            ? `${((termResult.acceleratedTotalInterest / termResult.principal) * 100).toFixed(1)}%`
                            : "0%"}{" "}
                          {t("ofPrincipalLabel")}
                        </span>
                      )}
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("totalPaid")}
                      </span>
                      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {formatMoney(termResult.acceleratedTotalPaid, sym)}
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                        {t("interestShareLabel")}:{" "}
                        <strong>{termResult.interestShareOfTotalPct.toFixed(1)}%</strong>
                      </span>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("month1Split")}
                      </span>
                      <div className="text-sm font-semibold mt-1.5 flex items-center justify-between gap-2">
                        <span className="text-blue-700 dark:text-blue-400">
                          {t("principalLabel")}: {formatMoney(termResult.month1Principal, sym)}
                        </span>
                        <span className="text-rose-600 dark:text-rose-400">
                          {t("interestLabel")}: {formatMoney(termResult.month1Interest, sym)}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mt-2 flex">
                        <div
                          className="h-full bg-blue-500"
                          style={{
                            width: `${
                              termResult.scheduledMonthlyPayment > 0
                                ? (termResult.month1Principal / termResult.scheduledMonthlyPayment) *
                                  100
                                : 100
                            }%`,
                          }}
                        />
                        <div
                          className="h-full bg-rose-500"
                          style={{
                            width: `${
                              termResult.scheduledMonthlyPayment > 0
                                ? (termResult.month1Interest / termResult.scheduledMonthlyPayment) *
                                  100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Inline SVG Donut + Amortization Curve */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4 flex flex-col items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 self-start mb-2">
                        {t("costBreakdownTitle")}
                      </h3>
                      <svg
                        viewBox="0 0 140 140"
                        className="w-36 h-36"
                        role="img"
                        aria-label={t("costBreakdownTitle")}
                      >
                        <circle
                          cx="70"
                          cy="70"
                          r="50"
                          fill="none"
                          stroke="currentColor"
                          className="text-slate-100 dark:text-slate-800"
                          strokeWidth="18"
                        />
                        <circle
                          cx="70"
                          cy="70"
                          r="50"
                          fill="none"
                          stroke="currentColor"
                          className="text-blue-500 dark:text-blue-400"
                          strokeWidth="18"
                          strokeDasharray={`${donut.pLen.toFixed(2)} 314.16`}
                          strokeDashoffset="0"
                          transform="rotate(-90 70 70)"
                        />
                        <circle
                          cx="70"
                          cy="70"
                          r="50"
                          fill="none"
                          stroke="currentColor"
                          className="text-rose-500 dark:text-rose-400"
                          strokeWidth="18"
                          strokeDasharray={`${donut.iLen.toFixed(2)} 314.16`}
                          strokeDashoffset={(-donut.pLen).toFixed(2)}
                          transform="rotate(-90 70 70)"
                        />
                        <text
                          x="70"
                          y="66"
                          textAnchor="middle"
                          className="fill-slate-900 dark:fill-slate-100 text-[13px] font-bold"
                        >
                          {donut.pPct.toFixed(0)}%
                        </text>
                        <text
                          x="70"
                          y="82"
                          textAnchor="middle"
                          className="fill-slate-500 dark:fill-slate-400 text-[9px] uppercase"
                        >
                          {t("principalLabel")}
                        </text>
                      </svg>
                      <div className="w-full space-y-1.5 text-xs mt-2">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
                            {t("principalLabel")}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {donut.pPct.toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                            {t("totalInterest")}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {donut.iPct.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {curve && (
                      <div className="md:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4 flex flex-col justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                          {t("balanceCurveTitle")}
                        </h3>
                        <svg
                          viewBox={`0 0 ${curve.W} ${curve.H}`}
                          className="w-full h-44 overflow-visible"
                          role="img"
                          aria-label={t("balanceCurveTitle")}
                        >
                          {curve.yTicks.map((tk, i) => (
                            <g key={i}>
                              <line
                                x1={curve.padL}
                                x2={curve.W - curve.padR}
                                y1={tk.y}
                                y2={tk.y}
                                stroke="currentColor"
                                className="text-slate-200 dark:text-slate-800"
                                strokeWidth="1"
                                strokeDasharray={i === 0 ? undefined : "3 3"}
                              />
                              <text
                                x={curve.padL - 6}
                                y={tk.y + 3}
                                textAnchor="end"
                                className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                              >
                                {formatCompactMoney(tk.val, sym)}
                              </text>
                            </g>
                          ))}
                          {curve.xTicks.map((tk, i) => (
                            <text
                              key={i}
                              x={tk.x}
                              y={curve.H - 6}
                              textAnchor="middle"
                              className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                            >
                              {t("monthAxis")} {tk.m}
                            </text>
                          ))}
                          {termResult.hasPrepayment && curve.basePolyline && (
                            <polyline
                              fill="none"
                              stroke="currentColor"
                              className="text-slate-400 dark:text-slate-500"
                              strokeWidth="2"
                              strokeDasharray="5 4"
                              points={curve.basePolyline}
                            />
                          )}
                          <polyline
                            fill="none"
                            stroke="currentColor"
                            className="text-blue-500 dark:text-blue-400"
                            strokeWidth="2.5"
                            points={curve.accPolyline}
                          />
                          <polyline
                            fill="none"
                            stroke="currentColor"
                            className="text-rose-500 dark:text-rose-400"
                            strokeWidth="2.5"
                            points={curve.intPolyline}
                          />
                        </svg>
                        <div className="flex flex-wrap gap-3 text-xs mt-2">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-3 h-0.5 bg-blue-500 inline-block" />
                            {t("curveBalance")}
                          </span>
                          {termResult.hasPrepayment && (
                            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                              <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" />
                              {t("curveBaseline")}
                            </span>
                          )}
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-3 h-0.5 bg-rose-500 inline-block" />
                            {t("curveCumInterest")}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Live Term Comparison Matrix */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        {t("termMatrixTitle")}
                      </h3>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {t("termMatrixHint")}
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 uppercase border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="px-4 py-2.5 font-semibold">{t("colTerm")}</th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colMonthly")}
                            </th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colTotalInterest")}
                            </th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colTotalPaid")}
                            </th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colInterestPct")}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                          {termResult.termComparison.map((row) => (
                            <tr
                              key={row.termMonths}
                              onClick={() => {
                                setTermUnit("months");
                                setTermMonths(row.termMonths);
                              }}
                              className={`cursor-pointer transition-colors ${
                                row.isCurrent
                                  ? "bg-blue-50/70 dark:bg-blue-950/40 font-semibold"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                              }`}
                            >
                              <td className="px-4 py-2.5 text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                {row.termMonths} {t("monthsShort")}
                                {row.isCurrent && (
                                  <span className="ms-2 px-1.5 py-0.5 text-[10px] rounded bg-blue-600 text-white">
                                    {t("currentTag")}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-2.5 text-right text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                {formatMoney(row.monthlyPayment, sym)}
                              </td>
                              <td className="px-4 py-2.5 text-right text-rose-600 dark:text-rose-400 whitespace-nowrap">
                                {formatMoney(row.totalInterest, sym)}
                              </td>
                              <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                {formatMoney(row.totalPaid, sym)}
                              </td>
                              <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400 whitespace-nowrap">
                                {row.interestPctOfPrincipal.toFixed(1)}%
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
          </div>
        )}

        {/* ===================== MODE 2: FIXED-PAYMENT TERM SOLVER (INVERSE n) ===================== */}
        {tab === "fixed_payment" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 min-w-0 space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {t("fixedPayTitle")}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {t("fixedPayDesc")}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("financedPrincipal")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 font-semibold text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={100}
                      step={500}
                      value={loanAmount}
                      onChange={(e) => {
                        setLoanAmount(Math.max(0, Number(e.target.value)));
                        setDownPayment(0);
                      }}
                      className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("interestRate")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={0.1}
                      value={annualRatePct}
                      onChange={(e) => setAnnualRatePct(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-3 pe-8 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                    <span className="absolute end-3 top-2.5 text-slate-500 font-semibold text-sm">
                      %
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("targetBudgetLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 font-semibold text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={10}
                      step={25}
                      value={targetMonthlyPayment}
                      onChange={(e) => setTargetMonthlyPayment(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[300, 450, 600, 800, 1000].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setTargetMonthlyPayment(b)}
                        className={`px-2 py-0.5 text-xs rounded-md border transition-colors ${
                          targetMonthlyPayment === b
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {sym}
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="xl:col-span-7 min-w-0 space-y-5">
              {fixedPayResult.status === "negative_amortization" ? (
                <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-6 space-y-2">
                  <div className="text-sm font-bold text-rose-700 dark:text-rose-300">
                    {t("negAmortTitle")}
                  </div>
                  <p className="text-xs text-rose-700/90 dark:text-rose-200/90">
                    {t("negAmortHint")}:{" "}
                    <strong>
                      {formatMoney(fixedPayResult.minPaymentToCoverInterest + 1, sym)}
                    </strong>
                  </p>
                </div>
              ) : fixedPayResult.status !== "ok" ? (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-6 text-center text-sm text-amber-800 dark:text-amber-200">
                  {t("invalidInputMsg")}
                </div>
              ) : (
                <>
                  <div className="rounded-2xl border border-blue-200 dark:border-blue-800/80 bg-gradient-to-br from-blue-50 via-white to-indigo-50/70 dark:from-blue-950/50 dark:via-slate-900 dark:to-indigo-950/40 p-5 sm:p-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 block">
                      {t("payoffTimeHero")}
                    </span>
                    <div className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                      {fixedPayResult.payoffYears > 0
                        ? `${fixedPayResult.payoffYears} ${t("yearsShort")} ${fixedPayResult.payoffRemMonths} ${t("monthsShort")}`
                        : `${fixedPayResult.payoffMonths} ${t("monthsUnit")}`}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {fixedPayResult.payoffMonths} {t("monthsUnit")} ({t("finalPaymentLabel")}:{" "}
                      <strong>{formatMoney(fixedPayResult.finalPayment, sym)}</strong>)
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("totalInterest")}
                      </span>
                      <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">
                        {formatMoney(fixedPayResult.totalInterest, sym)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("totalPaid")}
                      </span>
                      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {formatMoney(fixedPayResult.totalPaid, sym)}
                      </div>
                    </div>
                  </div>

                  {/* Boost Scenarios Table */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        {t("boostTableTitle")}
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 uppercase border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="px-4 py-2.5 font-semibold">{t("colBoost")}</th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colMonthly")}
                            </th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colPayoffMo")}
                            </th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colMonthsSaved")}
                            </th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colInterestSaved")}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                          {fixedPayResult.scenarios.map((sc) => (
                            <tr
                              key={sc.boostPct}
                              className="hover:bg-slate-50 dark:hover:bg-slate-800/60"
                            >
                              <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                                +{sc.boostPct}%
                              </td>
                              <td className="px-4 py-2.5 text-right text-slate-900 dark:text-slate-100">
                                {formatMoney(sc.monthlyPayment, sym)}
                              </td>
                              <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">
                                {sc.payoffMonths} {t("monthsShort")}
                              </td>
                              <td className="px-4 py-2.5 text-right font-semibold text-blue-600 dark:text-blue-400">
                                -{sc.monthsSaved} {t("monthsShort")}
                              </td>
                              <td className="px-4 py-2.5 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                                {formatMoney(sc.interestSaved, sym)}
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
          </div>
        )}

        {/* ===================== MODE 3: BIWEEKLY ACCELERATOR (26/YR = 13 MO/YR) ===================== */}
        {tab === "biweekly" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 min-w-0 space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {t("biweeklyTitle")}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {t("biweeklyDesc")}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("financedPrincipal")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 font-semibold text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={100}
                      step={500}
                      value={loanAmount}
                      onChange={(e) => {
                        setLoanAmount(Math.max(0, Number(e.target.value)));
                        setDownPayment(0);
                      }}
                      className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                      {t("interestRate")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={0.1}
                      value={annualRatePct}
                      onChange={(e) => setAnnualRatePct(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                      {t("months")}
                    </label>
                    <input
                      type="number"
                      min={6}
                      max={480}
                      value={termMonths}
                      onChange={(e) =>
                        setTermMonths(Math.min(480, Math.max(1, Math.round(Number(e.target.value)))))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>

                <div className="rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 p-3 text-xs text-blue-900 dark:text-blue-200">
                  {t("biweeklyExtraNote")}:{" "}
                  <strong>{formatMoney(biweeklyResult.annualExtraEquivalent, sym)}/yr</strong>
                </div>
              </div>
            </div>

            <div className="xl:col-span-7 min-w-0 space-y-5">
              {biweeklyResult.status !== "ok" ? (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-6 text-center text-sm text-amber-800 dark:text-amber-200">
                  {t("invalidInputMsg")}
                </div>
              ) : (
                <>
                  <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 p-5 sm:p-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                      {t("biweeklySavingsHero")}
                    </span>
                    <div className="mt-1 flex flex-wrap items-baseline gap-3">
                      <span className="text-4xl font-extrabold text-emerald-700 dark:text-emerald-300 tracking-tight">
                        {formatMoney(biweeklyResult.interestSaved, sym)}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-600 text-white">
                        -{biweeklyResult.monthsSaved.toFixed(1)} {t("monthsShort")}{" "}
                        {t("fasterPayoff")}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("standardMonthlyCard")}
                      </span>
                      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {formatMoney(biweeklyResult.monthlyPayment, sym)}
                        <span className="text-xs font-normal text-slate-500"> /mo</span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-2 space-y-0.5">
                        <div>
                          {t("totalInterest")}:{" "}
                          <strong className="text-rose-600 dark:text-rose-400">
                            {formatMoney(biweeklyResult.monthlyTotalInterest, sym)}
                          </strong>
                        </div>
                        <div>
                          {t("payoffDurationLabel")}:{" "}
                          <strong>
                            {biweeklyResult.monthlyPayoffMonths} {t("monthsUnit")}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/30 dark:bg-emerald-950/20 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                        {t("biweeklyPlanCard")}
                      </span>
                      <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                        {formatMoney(biweeklyResult.biweeklyPayment, sym)}
                        <span className="text-xs font-normal text-slate-500"> /2wk</span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-2 space-y-0.5">
                        <div>
                          {t("totalInterest")}:{" "}
                          <strong className="text-emerald-700 dark:text-emerald-300">
                            {formatMoney(biweeklyResult.biweeklyTotalInterest, sym)}
                          </strong>
                        </div>
                        <div>
                          {t("payoffDurationLabel")}:{" "}
                          <strong>
                            {biweeklyResult.biweeklyPayoffMonthsEq.toFixed(1)} {t("monthsUnit")} (
                            {biweeklyResult.biweeklyPayoffPeriods} {t("biweeklyPeriodsUnit")})
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Visual Comparison Bar */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      {t("biweeklyChartTitle")}
                    </h3>
                    {(() => {
                      const maxI = Math.max(
                        biweeklyResult.monthlyTotalInterest,
                        biweeklyResult.biweeklyTotalInterest,
                        1,
                      );
                      const mW = (biweeklyResult.monthlyTotalInterest / maxI) * 100;
                      const bW = (biweeklyResult.biweeklyTotalInterest / maxI) * 100;
                      return (
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="font-medium text-slate-700 dark:text-slate-300">
                                {t("standardMonthlyCard")}
                              </span>
                              <span className="font-bold text-rose-600 dark:text-rose-400">
                                {formatMoney(biweeklyResult.monthlyTotalInterest, sym)}
                              </span>
                            </div>
                            <div className="h-3.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-rose-500"
                                style={{ width: `${Math.min(100, Math.max(2, mW))}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="font-medium text-slate-700 dark:text-slate-300">
                                {t("biweeklyPlanCard")}
                              </span>
                              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                {formatMoney(biweeklyResult.biweeklyTotalInterest, sym)}
                              </span>
                            </div>
                            <div className="h-3.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-emerald-500"
                                style={{ width: `${Math.min(100, Math.max(2, bW))}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ===================== AMORTIZATION SCHEDULE CARD ===================== */}
      {termResult.status === "ok" && termResult.monthlySchedule.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t("amortizationSchedule")}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
                <button
                  type="button"
                  onClick={() => setScheduleView("yearly")}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                    scheduleView === "yearly"
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {t("viewYearly")}
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleView("monthly")}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                    scheduleView === "monthly"
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {t("viewMonthly")}
                </button>
              </div>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
              >
                {t("exportCsv")}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
            {scheduleView === "yearly" ? (
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 sticky top-0">
                  <tr>
                    <th className="px-5 py-3 font-semibold">{t("colYear")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("colPayment")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("colPrincipal")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("colInterest")}</th>
                    <th className="px-5 py-3 font-semibold text-right">{t("colBalance")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {termResult.yearlySchedule.map((row) => (
                    <tr
                      key={row.year}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-5 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                        {row.year}
                      </td>
                      <td className="px-5 py-2.5 text-right text-slate-700 dark:text-slate-300">
                        {formatMoney(row.annualPayment, sym)}
                      </td>
                      <td className="px-5 py-2.5 text-right text-blue-700 dark:text-blue-400">
                        {formatMoney(row.annualPrincipal, sym)}
                      </td>
                      <td className="px-5 py-2.5 text-right text-rose-600 dark:text-rose-400">
                        {formatMoney(row.annualInterest, sym)}
                      </td>
                      <td className="px-5 py-2.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                        {formatMoney(row.endingBalance, sym)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t("colMonth")}</th>
                    <th className="px-4 py-3 font-semibold text-right">{t("colPayment")}</th>
                    <th className="px-4 py-3 font-semibold text-right">{t("colPrincipal")}</th>
                    {termResult.hasPrepayment && (
                      <th className="px-4 py-3 font-semibold text-right">{t("colExtra")}</th>
                    )}
                    <th className="px-4 py-3 font-semibold text-right">{t("colInterest")}</th>
                    <th className="px-4 py-3 font-semibold text-right">{t("colBalance")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {termResult.monthlySchedule.map((row) => (
                    <tr
                      key={row.month}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                        {row.month}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">
                        {formatMoney(row.payment, sym)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-blue-700 dark:text-blue-400">
                        {formatMoney(row.scheduledPrincipal, sym)}
                      </td>
                      {termResult.hasPrepayment && (
                        <td className="px-4 py-2.5 text-right text-emerald-600 dark:text-emerald-400">
                          {row.extraPrincipal > 0 ? formatMoney(row.extraPrincipal, sym) : "—"}
                        </td>
                      )}
                      <td className="px-4 py-2.5 text-right text-rose-600 dark:text-rose-400">
                        {formatMoney(row.interest, sym)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                        {formatMoney(row.endingBalance, sym)}
                      </td>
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
}
