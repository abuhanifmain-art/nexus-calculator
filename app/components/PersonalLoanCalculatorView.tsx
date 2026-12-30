"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  DEFAULT_PERSONAL_LOAN_INPUT,
  OriginationFeeMode,
  DtiStatus,
  buildPersonalLoanCsv,
  solveCreditTiersAndDti,
  solveDebtConsolidationCheck,
  solvePersonalLoan,
} from "@/lib/utils/personalLoanEngine";

interface Props {
  calcDef?: CalculatorDef;
}

type LoanTab = "loan" | "consolidate" | "tiers";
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

export const PersonalLoanCalculatorView: React.FC<Props> = () => {
  const t = useTranslations("PersonalLoanCalculator");
  const locale = useLocale();

  const [tab, setTab] = useState<LoanTab>("loan");
  const [currency, setCurrency] = useState<CurrencyCode>(() => defaultCurrencyForLocale(locale));

  // Mode 1: Personal Loan & Origination Fee / Prepayment State
  const [loanAmount, setLoanAmount] = useState<number>(DEFAULT_PERSONAL_LOAN_INPUT.loanAmount);
  const [nominalRatePct, setNominalRatePct] = useState<number>(
    DEFAULT_PERSONAL_LOAN_INPUT.nominalRatePct,
  );
  const [termMonths, setTermMonths] = useState<number>(DEFAULT_PERSONAL_LOAN_INPUT.termMonths);
  const [termUnit, setTermUnit] = useState<"months" | "years">("months");
  const [originationFeePct, setOriginationFeePct] = useState<number>(
    DEFAULT_PERSONAL_LOAN_INPUT.originationFeePct,
  );
  const [originationFeeMode, setOriginationFeeMode] = useState<OriginationFeeMode>(
    DEFAULT_PERSONAL_LOAN_INPUT.originationFeeMode,
  );
  const [extraMonthlyPayment, setExtraMonthlyPayment] = useState<number>(
    DEFAULT_PERSONAL_LOAN_INPUT.extraMonthlyPayment,
  );
  const [oneTimePrepayment, setOneTimePrepayment] = useState<number>(
    DEFAULT_PERSONAL_LOAN_INPUT.oneTimePrepayment,
  );
  const [oneTimePrepaymentMonth, setOneTimePrepaymentMonth] = useState<number>(
    DEFAULT_PERSONAL_LOAN_INPUT.oneTimePrepaymentMonth,
  );
  const [scheduleView, setScheduleView] = useState<ScheduleView>("yearly");

  // Mode 2: Credit Card Debt Consolidation State
  const [creditCardAprPct, setCreditCardAprPct] = useState<number>(24.0);

  // Mode 3: DTI Affordability State
  const [monthlyNetIncome, setMonthlyNetIncome] = useState<number>(4500);
  const [existingMonthlyDebt, setExistingMonthlyDebt] = useState<number>(800);

  // URL Query Hydration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qMode = params.get("mode");
    if (qMode === "loan" || qMode === "consolidate" || qMode === "tiers") {
      setTab(qMode);
    }

    const qCur = params.get("currency")?.toUpperCase();
    if (qCur === "USD" || qCur === "EUR" || qCur === "GBP" || qCur === "CAD") {
      setCurrency(qCur);
    }

    const num = (key: string) => {
      const raw = params.get(key);
      if (raw === null || raw.trim() === "") return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null;
    };

    const qAmount = num("amount");
    const qRate = num("rate") ?? num("apr");
    const qTerm = num("term") ?? num("months");
    const qFee = num("fee");
    const qExtra = num("extra");
    const qOneTime = num("prepay");
    const qCardApr = num("cardApr");
    const qIncome = num("income");
    const qDebt = num("debt");
    const qFeeMode = params.get("feeMode");

    if (qAmount !== null && qAmount > 0) setLoanAmount(qAmount);
    if (qRate !== null && qRate >= 0) setNominalRatePct(qRate);
    if (qTerm !== null && qTerm >= 1) {
      setTermMonths(Math.round(qTerm));
      setTermUnit("months");
    }
    if (qFee !== null && qFee >= 0) setOriginationFeePct(qFee);
    if (qFeeMode === "financed_on_top" || qFeeMode === "deducted_from_proceeds") {
      setOriginationFeeMode(qFeeMode);
    }
    if (qExtra !== null && qExtra >= 0) setExtraMonthlyPayment(qExtra);
    if (qOneTime !== null && qOneTime >= 0) setOneTimePrepayment(qOneTime);
    if (qCardApr !== null && qCardApr >= 0) setCreditCardAprPct(qCardApr);
    if (qIncome !== null && qIncome > 0) setMonthlyNetIncome(qIncome);
    if (qDebt !== null && qDebt >= 0) setExistingMonthlyDebt(qDebt);
  }, []);

  const sym = CURRENCY_META[currency].symbol;

  const loanResult = useMemo(
    () =>
      solvePersonalLoan({
        loanAmount,
        nominalRatePct,
        termMonths,
        originationFeePct,
        originationFeeMode,
        extraMonthlyPayment,
        oneTimePrepayment,
        oneTimePrepaymentMonth,
      }),
    [
      loanAmount,
      nominalRatePct,
      termMonths,
      originationFeePct,
      originationFeeMode,
      extraMonthlyPayment,
      oneTimePrepayment,
      oneTimePrepaymentMonth,
    ],
  );

  const consolidationResult = useMemo(
    () =>
      solveDebtConsolidationCheck({
        loan: loanResult,
        creditCardAprPct,
      }),
    [loanResult, creditCardAprPct],
  );

  const tiersDtiResult = useMemo(
    () =>
      solveCreditTiersAndDti({
        loanAmount,
        termMonths,
        scheduledMonthlyPayment: loanResult.scheduledMonthlyPayment,
        monthlyNetIncome,
        existingMonthlyDebt,
      }),
    [
      loanAmount,
      termMonths,
      loanResult.scheduledMonthlyPayment,
      monthlyNetIncome,
      existingMonthlyDebt,
    ],
  );

  const applyPreset = (preset: "us" | "es" | "fr" | "de") => {
    setTermUnit("months");
    setExtraMonthlyPayment(0);
    setOneTimePrepayment(0);
    setOneTimePrepaymentMonth(12);
    setOriginationFeeMode("deducted_from_proceeds");

    if (preset === "us") {
      setCurrency("USD");
      setLoanAmount(10000);
      setNominalRatePct(10.0);
      setTermMonths(60);
      setOriginationFeePct(5.0);
      setCreditCardAprPct(24.0);
    } else if (preset === "es") {
      setCurrency("EUR");
      setLoanAmount(12000);
      setNominalRatePct(8.4);
      setTermMonths(36);
      setOriginationFeePct(1.5);
      setCreditCardAprPct(24.0);
    } else if (preset === "fr") {
      setCurrency("EUR");
      setLoanAmount(18000);
      setNominalRatePct(5.4);
      setTermMonths(48);
      setOriginationFeePct(1.0);
      setCreditCardAprPct(21.0);
    } else {
      setCurrency("EUR");
      setLoanAmount(15000);
      setNominalRatePct(6.49);
      setTermMonths(48);
      setOriginationFeePct(0);
      setCreditCardAprPct(19.9);
    }
  };

  const handleDownloadCsv = () => {
    if (loanResult.status !== "ok") return;
    const csv = buildPersonalLoanCsv(loanResult, scheduleView);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `personal-loan-${scheduleView}-schedule.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const displayTermVal =
    termUnit === "years" ? Number((termMonths / 12).toFixed(2)) : termMonths;

  const handleTermChange = (rawVal: number) => {
    if (!Number.isFinite(rawVal) || rawVal <= 0) {
      setTermMonths(1);
      return;
    }
    const nextMonths = termUnit === "years" ? Math.round(rawVal * 12) : Math.round(rawVal);
    setTermMonths(Math.min(180, Math.max(1, nextMonths)));
  };

  // Inline SVG Donut geometry (Principal + Interest + Origination Fee)
  const donut = useMemo(() => {
    const p = Math.max(0, loanResult.netCashDisbursed);
    const i = Math.max(0, loanResult.acceleratedTotalInterest);
    const f = Math.max(0, loanResult.originationFeeAmount);
    const total = p + i + f;
    if (total <= 0) {
      return { pPct: 100, iPct: 0, fPct: 0, pLen: 314.16, iLen: 0, fLen: 0 };
    }
    const circ = 2 * Math.PI * 50; // r=50 -> 314.159
    const pPct = (p / total) * 100;
    const iPct = (i / total) * 100;
    const fPct = (f / total) * 100;
    return {
      pPct,
      iPct,
      fPct,
      pLen: (p / total) * circ,
      iLen: (i / total) * circ,
      fLen: (f / total) * circ,
    };
  }, [
    loanResult.netCashDisbursed,
    loanResult.acceleratedTotalInterest,
    loanResult.originationFeeAmount,
  ]);

  // Inline SVG Balance & Cumulative Interest Curve geometry
  const curve = useMemo(() => {
    const sched = loanResult.monthlySchedule;
    if (sched.length === 0) return null;

    const maxMonths = Math.max(loanResult.basePayoffMonths, sched.length);
    const maxY = Math.max(
      loanResult.financedPrincipal,
      loanResult.baseTotalInterest,
      1,
    );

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

    // Sample evenly up to 60 points for smooth ultra-fast rendering
    const step = Math.max(1, Math.ceil(sched.length / 60));
    const accPts: string[] = [`${xOf(0).toFixed(1)},${yOf(loanResult.financedPrincipal).toFixed(1)}`];
    const intPts: string[] = [`${xOf(0).toFixed(1)},${yOf(0).toFixed(1)}`];

    for (let idx = 0; idx < sched.length; idx += step) {
      const r = sched[idx];
      accPts.push(`${xOf(r.month).toFixed(1)},${yOf(r.endingBalance).toFixed(1)}`);
      intPts.push(`${xOf(r.month).toFixed(1)},${yOf(r.cumulativeInterest).toFixed(1)}`);
    }
    const last = sched[sched.length - 1];
    accPts.push(`${xOf(last.month).toFixed(1)},${yOf(last.endingBalance).toFixed(1)}`);
    intPts.push(`${xOf(last.month).toFixed(1)},${yOf(last.cumulativeInterest).toFixed(1)}`);

    // Baseline balance line if prepayment active
    const basePts: string[] = [];
    if (loanResult.hasPrepayment) {
      basePts.push(`${xOf(0).toFixed(1)},${yOf(loanResult.financedPrincipal).toFixed(1)}`);
      const bStep = Math.max(1, Math.ceil(maxMonths / 40));
      const rM = loanResult.nominalRatePct / 100 / 12;
      let bBal = loanResult.financedPrincipal;
      for (let m = 1; m <= maxMonths; m++) {
        const bInt = bBal * rM;
        const bPrin = m === maxMonths ? bBal : Math.min(bBal, loanResult.scheduledMonthlyPayment - bInt);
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
      padT,
      padB,
      accPolyline: accPts.join(" "),
      intPolyline: intPts.join(" "),
      basePolyline: basePts.join(" "),
      yTicks,
      xTicks,
    };
  }, [loanResult]);

  const dtiBadge = (status: DtiStatus) => {
    if (status === "healthy") {
      return {
        cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
        label: t("dtiHealthy"),
      };
    }
    if (status === "caution") {
      return {
        cls: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
        label: t("dtiCaution"),
      };
    }
    return {
      cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
      label: t("dtiStrained"),
    };
  };

  const tierName = (id: "excellent" | "good" | "fair" | "subprime" | "high_risk") => {
    switch (id) {
      case "excellent":
        return t("tierExcellent");
      case "good":
        return t("tierGood");
      case "fair":
        return t("tierFair");
      case "subprime":
        return t("tierSubprime");
      default:
        return t("tierHighRisk");
    }
  };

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
                      ? "bg-emerald-600 text-white shadow-sm"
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
                className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* 3-Mode Navigation Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            {(
              [
                { id: "loan", label: t("tabLoan") },
                { id: "consolidate", label: t("tabConsolidate") },
                { id: "tiers", label: t("tabTiers") },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-4 py-2.5 text-sm font-semibold rounded-xl border text-center transition-all ${
                  tab === item.id
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* ===================== MODE 1: PERSONAL LOAN & TRUE APR / TAEG ===================== */}
        {tab === "loan" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* LEFT INPUT COLUMN */}
            <div className="xl:col-span-5 min-w-0 space-y-5">
              {/* Loan Details Card */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  {t("sectionLoanDetails")}
                </h3>

                {/* Loan Amount */}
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
                      max={500000}
                      step={500}
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[5000, 10000, 15000, 25000, 40000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setLoanAmount(amt)}
                        className={`px-2 py-0.5 text-xs rounded-md border transition-colors ${
                          loanAmount === amt
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                        }`}
                      >
                        {formatCompactMoney(amt, sym)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Nominal Interest Rate */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("nominalRate")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={0.05}
                      value={nominalRatePct}
                      onChange={(e) => setNominalRatePct(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-3 pe-8 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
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
                      max={termUnit === "years" ? 15 : 180}
                      step={termUnit === "years" ? 0.5 : 1}
                      value={displayTermVal}
                      onChange={(e) => handleTermChange(Number(e.target.value))}
                      className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                    <select
                      value={termUnit}
                      onChange={(e) => setTermUnit(e.target.value as "months" | "years")}
                      className="w-28 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="months">{t("months")}</option>
                      <option value="years">{t("years")}</option>
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[24, 36, 48, 60, 72, 84].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setTermUnit("months");
                          setTermMonths(m);
                        }}
                        className={`px-2 py-0.5 text-xs rounded-md border transition-colors ${
                          termMonths === m
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                        }`}
                      >
                        {m} {t("monthsShort")}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Origination Fee & True APR/TAEG Section */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  {t("sectionFees")}
                </h3>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("originationFee")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={15}
                      step={0.25}
                      value={originationFeePct}
                      onChange={(e) => setOriginationFeePct(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-3 pe-8 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                    <span className="absolute end-3 top-2.5 text-slate-500 dark:text-slate-400 font-semibold text-sm">
                      %
                    </span>
                  </div>
                </div>

                {originationFeePct > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                      {t("feeModeLabel")}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setOriginationFeeMode("deducted_from_proceeds")}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                          originationFeeMode === "deducted_from_proceeds"
                            ? "bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {t("feeDeducted")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOriginationFeeMode("financed_on_top")}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                          originationFeeMode === "financed_on_top"
                            ? "bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {t("feeFinanced")}
                      </button>
                    </div>

                    {originationFeeMode === "deducted_from_proceeds" && (
                      <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 p-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
                        <span>
                          {t("grossUpHint")}:{" "}
                          <strong>{formatMoney(loanResult.grossUpAmountNeeded, sym)}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setLoanAmount(Math.ceil(loanResult.grossUpAmountNeeded))
                          }
                          className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold shrink-0 transition-colors"
                        >
                          {t("grossUpBtn")}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Early Payoff / Sondertilgung Section */}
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
                      className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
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
                    <span className="absolute start-3 top-2.5 text-slate-500 dark:text-slate-400 font-semibold text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={25}
                      value={extraMonthlyPayment}
                      onChange={(e) => setExtraMonthlyPayment(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                      {t("oneTimePrepayment")}
                    </label>
                    <div className="relative">
                      <span className="absolute start-2.5 top-2 text-slate-500 dark:text-slate-400 font-semibold text-xs">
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

            {/* RIGHT RESULTS COLUMN */}
            <div className="xl:col-span-7 min-w-0 space-y-5">
              {loanResult.status !== "ok" ? (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-6 text-center text-sm text-amber-800 dark:text-amber-200">
                  {t("invalidInputMsg")}
                </div>
              ) : (
                <>
                  {/* Hero KPI Banner */}
                  <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/80 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 dark:from-emerald-950/50 dark:via-slate-900 dark:to-teal-950/40 p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                          {t("monthlyPayment")}
                        </span>
                        <div className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                          {formatMoney(loanResult.scheduledMonthlyPayment, sym)}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          {t("scheduledPaymentNote")} ({loanResult.acceleratedPayoffMonths}{" "}
                          {t("monthsUnit")})
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <div className="rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 px-3 py-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 block">
                            {t("trueTilaApr")}
                          </span>
                          <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
                            {loanResult.trueTilaNominalAprPct.toFixed(2)}%
                          </span>
                        </div>
                        <div className="rounded-xl bg-white/90 dark:bg-slate-900/90 border border-emerald-200 dark:border-emerald-800 px-3 py-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 block">
                            {t("effectiveTaeg")}
                          </span>
                          <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                            {loanResult.effectiveTaegPct.toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </div>
                    {loanResult.originationFeePct > 0 && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 pt-2.5 border-t border-emerald-200/60 dark:border-emerald-800/50">
                        {t("nominalVsEffective")}: {loanResult.nominalRatePct.toFixed(2)}% →{" "}
                        <strong>{loanResult.trueTilaNominalAprPct.toFixed(2)}%</strong> (APR) /{" "}
                        <strong>{loanResult.effectiveTaegPct.toFixed(2)}%</strong> (TAEG)
                      </p>
                    )}
                  </div>

                  {/* 2x2 KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("netCashDisbursed")}
                      </span>
                      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {formatMoney(loanResult.netCashDisbursed, sym)}
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                        {t("originationFeeAmt")}:{" "}
                        <strong className="text-slate-700 dark:text-slate-300">
                          {formatMoney(loanResult.originationFeeAmount, sym)}
                        </strong>
                      </span>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("totalInterest")}
                      </span>
                      <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                        {formatMoney(loanResult.acceleratedTotalInterest, sym)}
                      </div>
                      {loanResult.hasPrepayment && loanResult.interestSaved > 0.01 ? (
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {t("interestSavedBadge")}: {formatMoney(loanResult.interestSaved, sym)}
                          </span>
                          {loanResult.monthsSaved > 0 && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                              -{loanResult.monthsSaved} {t("monthsSavedBadge")}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                          {loanResult.loanAmount > 0
                            ? `${((loanResult.acceleratedTotalInterest / loanResult.loanAmount) * 100).toFixed(1)}%`
                            : "0%"}{" "}
                          {t("principalLabel")}
                        </span>
                      )}
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("totalFinanceCost")}
                      </span>
                      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {formatMoney(loanResult.totalFinanceCost, sym)}
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                        {t("totalRepayment")}:{" "}
                        <strong className="text-slate-700 dark:text-slate-300">
                          {formatMoney(loanResult.totalRepayment, sym)}
                        </strong>
                      </span>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("month1Split")}
                      </span>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1.5 flex items-center justify-between">
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {t("principalLabel")}: {formatMoney(loanResult.month1Principal, sym)}
                        </span>
                        <span className="text-amber-600 dark:text-amber-400">
                          {t("interestLabel")}: {formatMoney(loanResult.month1Interest, sym)}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 block">
                        {t("euPrepayCapNote")}: {formatMoney(loanResult.euPrepaymentCap1Pct, sym)}
                      </span>
                    </div>
                  </div>

                  {/* Inline SVG Donut + Amortization Curve */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Donut Cost Split */}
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
                        {/* Principal slice */}
                        <circle
                          cx="70"
                          cy="70"
                          r="50"
                          fill="none"
                          stroke="currentColor"
                          className="text-emerald-500 dark:text-emerald-400"
                          strokeWidth="18"
                          strokeDasharray={`${donut.pLen.toFixed(2)} 314.16`}
                          strokeDashoffset="0"
                          transform="rotate(-90 70 70)"
                        />
                        {/* Interest slice */}
                        <circle
                          cx="70"
                          cy="70"
                          r="50"
                          fill="none"
                          stroke="currentColor"
                          className="text-amber-500 dark:text-amber-400"
                          strokeWidth="18"
                          strokeDasharray={`${donut.iLen.toFixed(2)} 314.16`}
                          strokeDashoffset={(-donut.pLen).toFixed(2)}
                          transform="rotate(-90 70 70)"
                        />
                        {/* Origination Fee slice */}
                        {donut.fLen > 0.1 && (
                          <circle
                            cx="70"
                            cy="70"
                            r="50"
                            fill="none"
                            stroke="currentColor"
                            className="text-indigo-500 dark:text-indigo-400"
                            strokeWidth="18"
                            strokeDasharray={`${donut.fLen.toFixed(2)} 314.16`}
                            strokeDashoffset={(-(donut.pLen + donut.iLen)).toFixed(2)}
                            transform="rotate(-90 70 70)"
                          />
                        )}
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
                          {t("principal")}
                        </text>
                      </svg>
                      <div className="w-full space-y-1.5 text-xs mt-2">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                            {t("principal")}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {donut.pPct.toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                            {t("totalInterest")}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {donut.iPct.toFixed(1)}%
                          </span>
                        </div>
                        {loanResult.originationFeeAmount > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
                              {t("feeLabel")}
                            </span>
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {donut.fPct.toFixed(1)}%
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Balance vs Cumulative Interest Curve */}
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
                          {loanResult.hasPrepayment && curve.basePolyline && (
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
                            className="text-emerald-500 dark:text-emerald-400"
                            strokeWidth="2.5"
                            points={curve.accPolyline}
                          />
                          <polyline
                            fill="none"
                            stroke="currentColor"
                            className="text-amber-500 dark:text-amber-400"
                            strokeWidth="2.5"
                            points={curve.intPolyline}
                          />
                        </svg>
                        <div className="flex flex-wrap gap-3 text-xs mt-2">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-3 h-0.5 bg-emerald-500 inline-block" />
                            {t("curveAccelerated")}
                          </span>
                          {loanResult.hasPrepayment && (
                            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                              <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" />
                              {t("curveBaseline")}
                            </span>
                          )}
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                            <span className="w-3 h-0.5 bg-amber-500 inline-block" />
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
                              {t("colTotalWithFee")}
                            </th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colInterestPct")}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                          {loanResult.termComparison.map((row) => (
                            <tr
                              key={row.termMonths}
                              onClick={() => {
                                setTermUnit("months");
                                setTermMonths(row.termMonths);
                              }}
                              className={`cursor-pointer transition-colors ${
                                row.isCurrent
                                  ? "bg-emerald-50/70 dark:bg-emerald-950/40 font-semibold"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                              }`}
                            >
                              <td className="px-4 py-2.5 text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                {row.termMonths} {t("monthsShort")}
                                {row.isCurrent && (
                                  <span className="ms-2 px-1.5 py-0.5 text-[10px] rounded bg-emerald-600 text-white">
                                    {t("currentTag")}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-2.5 text-right text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                {formatMoney(row.monthlyPayment, sym)}
                              </td>
                              <td className="px-4 py-2.5 text-right text-amber-600 dark:text-amber-400 whitespace-nowrap">
                                {formatMoney(row.totalInterest, sym)}
                              </td>
                              <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                {formatMoney(row.totalCostWithFee, sym)}
                              </td>
                              <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-400 whitespace-nowrap">
                                {row.interestPctOfLoan.toFixed(1)}%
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

        {/* ===================== MODE 2: CREDIT CARD CONSOLIDATION CHECK ===================== */}
        {tab === "consolidate" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 min-w-0 space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {t("consolidateTitle")}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {t("consolidateDesc")}
                  </p>
                </div>

                {/* Synced Loan Amount */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("loanAmount")}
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
                      onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>

                {/* Credit Card APR */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("cardAprLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={0.1}
                      value={creditCardAprPct}
                      onChange={(e) => setCreditCardAprPct(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-3 pe-8 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                    <span className="absolute end-3 top-2.5 text-slate-500 font-semibold text-sm">
                      %
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[19.99, 24.0, 28.99].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setCreditCardAprPct(r)}
                        className={`px-2 py-0.5 text-xs rounded-md border transition-colors ${
                          Math.abs(creditCardAprPct - r) < 0.01
                            ? "bg-rose-600 text-white border-rose-600"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {r}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Loan APR & Term & Fee quick inline controls */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                      {t("nominalRate")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={0.1}
                      value={nominalRatePct}
                      onChange={(e) => setNominalRatePct(Math.max(0, Number(e.target.value)))}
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
                      max={180}
                      value={termMonths}
                      onChange={(e) =>
                        setTermMonths(Math.min(180, Math.max(1, Math.round(Number(e.target.value)))))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                      {t("originationFee")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={15}
                      step={0.25}
                      value={originationFeePct}
                      onChange={(e) => setOriginationFeePct(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t("monthlyBudgetNote")}:{" "}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {formatMoney(consolidationResult.monthlyBudgetUsed, sym)}/mo
                  </strong>
                </p>
              </div>
            </div>

            <div className="xl:col-span-7 min-w-0 space-y-5">
              {consolidationResult.status === "invalid" ? (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-6 text-center text-sm text-amber-800 dark:text-amber-200">
                  {t("invalidInputMsg")}
                </div>
              ) : (
                <>
                  {/* Verdict Banner */}
                  <div
                    className={`rounded-2xl border p-5 sm:p-6 ${
                      consolidationResult.status === "card_never_pays_off" ||
                      consolidationResult.isWorthConsolidating
                        ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40"
                        : "border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40"
                    }`}
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block">
                      {consolidationResult.status === "card_never_pays_off"
                        ? t("verdictNeverPaysOff")
                        : consolidationResult.isWorthConsolidating
                          ? t("verdictWorthIt")
                          : t("verdictNotWorth")}
                    </span>

                    {consolidationResult.status === "ok" && (
                      <div className="mt-1 flex flex-wrap items-baseline gap-3">
                        <span
                          className={`text-4xl font-extrabold tracking-tight ${
                            consolidationResult.netSavingsWithLoan > 0
                              ? "text-emerald-700 dark:text-emerald-300"
                              : "text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {formatMoney(consolidationResult.netSavingsWithLoan, sym)}
                        </span>
                        {consolidationResult.monthsSaved > 0 && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-600 text-white">
                            {consolidationResult.monthsSaved} {t("monthsShort")}{" "}
                            {t("fasterPayoff")}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Side-by-side KPIs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/40 dark:bg-rose-950/20 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400 block">
                        {t("cardInterestLabel")} ({creditCardAprPct.toFixed(1)}%)
                      </span>
                      <div className="text-2xl font-bold text-rose-700 dark:text-rose-300 mt-1">
                        {consolidationResult.status === "card_never_pays_off"
                          ? "∞"
                          : formatMoney(consolidationResult.cardTotalInterest, sym)}
                      </div>
                      <span className="text-xs text-slate-600 dark:text-slate-400 mt-1 block">
                        {t("cardPayoffLabel")}:{" "}
                        <strong>
                          {consolidationResult.status === "card_never_pays_off"
                            ? "∞"
                            : `${consolidationResult.cardPayoffMonths} ${t("monthsUnit")}`}
                        </strong>
                      </span>
                    </div>

                    <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/40 dark:bg-emerald-950/20 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                        {t("loanCostWithFeeLabel")} ({loanResult.trueTilaNominalAprPct.toFixed(2)}%
                        APR)
                      </span>
                      <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                        {formatMoney(consolidationResult.loanTotalCostWithFee, sym)}
                      </div>
                      <span className="text-xs text-slate-600 dark:text-slate-400 mt-1 block">
                        {t("loanTerm")}:{" "}
                        <strong>
                          {consolidationResult.loanPayoffMonths} {t("monthsUnit")}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Inline SVG Horizontal Cost Comparison Bar */}
                  {consolidationResult.status === "ok" && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4 space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        {t("consolidateChartTitle")}
                      </h3>
                      {(() => {
                        const maxBar = Math.max(
                          consolidationResult.cardTotalInterest,
                          consolidationResult.loanTotalCostWithFee,
                          1,
                        );
                        const cardW = (consolidationResult.cardTotalInterest / maxBar) * 100;
                        const loanW = (consolidationResult.loanTotalCostWithFee / maxBar) * 100;
                        return (
                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                  {t("cardTotalIntBar")}
                                </span>
                                <span className="font-bold text-rose-600 dark:text-rose-400">
                                  {formatMoney(consolidationResult.cardTotalInterest, sym)}
                                </span>
                              </div>
                              <div className="h-3.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-rose-500 transition-all"
                                  style={{ width: `${Math.min(100, Math.max(2, cardW))}%` }}
                                />
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                  {t("loanIntAndFeeBar")}
                                </span>
                                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                  {formatMoney(consolidationResult.loanTotalCostWithFee, sym)}
                                </span>
                              </div>
                              <div className="h-3.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-emerald-500 transition-all"
                                  style={{ width: `${Math.min(100, Math.max(2, loanW))}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400">
                          {t("netSavingsLabel")}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {formatMoney(consolidationResult.netSavingsWithLoan, sym)}
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ===================== MODE 3: CREDIT TIERS & DTI AFFORDABILITY ===================== */}
        {tab === "tiers" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 min-w-0 space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  {t("dtiSectionTitle")}
                </h3>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("monthlyNetIncome")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 font-semibold text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={100}
                      step={250}
                      value={monthlyNetIncome}
                      onChange={(e) => setMonthlyNetIncome(Math.max(1, Number(e.target.value)))}
                      className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("existingMonthlyDebt")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 font-semibold text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={existingMonthlyDebt}
                      onChange={(e) => setExistingMonthlyDebt(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-8 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                      {t("loanAmount")}
                    </label>
                    <input
                      type="number"
                      min={100}
                      step={500}
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(Math.max(0, Number(e.target.value)))}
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
                      max={180}
                      value={termMonths}
                      onChange={(e) =>
                        setTermMonths(Math.min(180, Math.max(1, Math.round(Number(e.target.value)))))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="xl:col-span-7 min-w-0 space-y-5">
              {/* DTI Gauge Card */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {t("dtiMeterTitle")}
                  </h3>
                  {(() => {
                    const badge = dtiBadge(tiersDtiResult.dtiStatus);
                    return (
                      <span
                        className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    );
                  })()}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3 border border-slate-200/70 dark:border-slate-800">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">
                      {t("currentDti")}
                    </span>
                    <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      {tiersDtiResult.currentDtiPct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3 border border-slate-200/70 dark:border-slate-800">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">
                      {t("newDti")}
                    </span>
                    <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                      {tiersDtiResult.newDtiPct.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* DTI Visual Bar with 35%/36% ceiling */}
                <div className="space-y-1.5">
                  <div className="relative h-4 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all rounded-full ${
                        tiersDtiResult.dtiStatus === "healthy"
                          ? "bg-emerald-500"
                          : tiersDtiResult.dtiStatus === "caution"
                            ? "bg-amber-500"
                            : "bg-rose-500"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.max(2, (tiersDtiResult.newDtiPct / 50) * 100))}%`,
                      }}
                    />
                    {/* 35% marker (70% along 0-50% bar) */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-700 dark:bg-slate-200"
                      style={{ left: "70%" }}
                      title="35% EU / 36% US Ceiling"
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>0%</span>
                    <span>35–36%</span>
                    <span>50%+</span>
                  </div>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span>{t("dtiRuleNote")}</span>
                  <span>
                    {t("recommendedIncome")}:{" "}
                    <strong className="text-slate-900 dark:text-slate-100">
                      {formatMoney(tiersDtiResult.recommendedMinNetIncome, sym, 0)}/mo
                    </strong>
                  </span>
                </div>
              </div>

              {/* 2026 Credit Tier Rate Matrix */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {t("tierMatrixTitle")}
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {t("tierMatrixHint")}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 uppercase border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="px-3.5 py-2.5 font-semibold">{t("colTier")}</th>
                        <th className="px-3.5 py-2.5 font-semibold">{t("colScore")}</th>
                        <th className="px-3.5 py-2.5 font-semibold text-right">{t("colApr")}</th>
                        <th className="px-3.5 py-2.5 font-semibold text-right">
                          {t("colMonthly")}
                        </th>
                        <th className="px-3.5 py-2.5 font-semibold text-right">
                          {t("colTotalInterest")}
                        </th>
                        <th className="px-3.5 py-2.5 font-semibold text-right">
                          {t("colExtraVsBest")}
                        </th>
                        <th className="px-3.5 py-2.5" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {tiersDtiResult.tiers.map((row) => (
                        <tr
                          key={row.tierId}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                        >
                          <td className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {tierName(row.tierId)}
                          </td>
                          <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {row.scoreBand}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {row.aprPct.toFixed(1)}%
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {formatMoney(row.monthlyPayment, sym)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-amber-600 dark:text-amber-400 whitespace-nowrap">
                            {formatMoney(row.totalInterest, sym)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-rose-600 dark:text-rose-400 whitespace-nowrap">
                            {row.interestDeltaVsExcellent <= 0.01
                              ? "—"
                              : `+${formatMoney(row.interestDeltaVsExcellent, sym)}`}
                          </td>
                          <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setNominalRatePct(row.aprPct);
                                setTab("loan");
                              }}
                              className="px-2 py-1 text-[11px] font-semibold rounded-md border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition-colors"
                            >
                              {t("applyRateBtn")}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===================== AMORTIZATION SCHEDULE CARD ===================== */}
      {loanResult.status === "ok" && loanResult.monthlySchedule.length > 0 && (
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
                      ? "bg-emerald-600 text-white"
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
                      ? "bg-emerald-600 text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {t("viewMonthly")}
                </button>
              </div>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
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
                  {loanResult.yearlySchedule.map((row) => (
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
                      <td className="px-5 py-2.5 text-right text-emerald-700 dark:text-emerald-400">
                        {formatMoney(row.annualPrincipal, sym)}
                      </td>
                      <td className="px-5 py-2.5 text-right text-amber-600 dark:text-amber-400">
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
                    {loanResult.hasPrepayment && (
                      <th className="px-4 py-3 font-semibold text-right">{t("colExtra")}</th>
                    )}
                    <th className="px-4 py-3 font-semibold text-right">{t("colInterest")}</th>
                    <th className="px-4 py-3 font-semibold text-right">{t("colBalance")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {loanResult.monthlySchedule.map((row) => (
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
                      <td className="px-4 py-2.5 text-right text-emerald-700 dark:text-emerald-400">
                        {formatMoney(row.scheduledPrincipal, sym)}
                      </td>
                      {loanResult.hasPrepayment && (
                        <td className="px-4 py-2.5 text-right text-teal-600 dark:text-teal-400">
                          {row.extraPrincipal > 0 ? formatMoney(row.extraPrincipal, sym) : "—"}
                        </td>
                      )}
                      <td className="px-4 py-2.5 text-right text-amber-600 dark:text-amber-400">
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
};
