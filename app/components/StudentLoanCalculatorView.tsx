"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  GraduationCap,
  Layers,
  RefreshCw,
  Share2,
  Check,
  RotateCcw,
  Download,
  Sparkles,
  LineChart,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";
import type { CalculatorDef } from "@/lib/types";
import {
  CURRENCIES,
  FEDERAL_2026_RATES,
  STUDENT_PRESETS,
  DEFAULT_PORTFOLIO,
  calculateStudentLoan,
  simulateMultiLoanPayoff,
  analyzeRefiAndAffordability,
  generateStudentLoanCsv,
  type StudentMode,
  type CurrencyCode,
  type DefermentType,
  type PortfolioLoanItem,
  type StudentPreset,
} from "@/lib/utils/studentLoanEngine";

interface StudentLoanCalculatorViewProps {
  calcDef?: CalculatorDef;
}

function toNum(v: string, fallback = 0): number {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

export function StudentLoanCalculatorView({ calcDef: _calcDef }: StudentLoanCalculatorViewProps) {
  const t = useTranslations("StudentLoanCalculator");
  const locale = useLocale();

  const initialPreset = useMemo<StudentPreset>(() => {
    const l = locale.toLowerCase();
    if (l.startsWith("es")) return STUDENT_PRESETS[1];
    if (l.startsWith("fr")) return STUDENT_PRESETS[2];
    if (l.startsWith("de")) return STUDENT_PRESETS[3];
    return STUDENT_PRESETS[0];
  }, [locale]);

  const [mode, setMode] = useState<StudentMode>("payoff");
  const [currency, setCurrency] = useState<CurrencyCode>(initialPreset.currency);
  const [copied, setCopied] = useState(false);

  // Mode 1 inputs
  const [principal, setPrincipal] = useState(String(initialPreset.loan.principal));
  const [annualRatePct, setAnnualRatePct] = useState(String(initialPreset.loan.annualRatePct));
  const [repaymentYears, setRepaymentYears] = useState(String(initialPreset.loan.repaymentYears));
  const [originationFeePct, setOriginationFeePct] = useState(
    String(initialPreset.loan.originationFeePct)
  );
  const [defermentMonths, setDefermentMonths] = useState(
    String(initialPreset.loan.defermentMonths)
  );
  const [defermentType, setDefermentType] = useState<DefermentType>(
    initialPreset.loan.defermentType
  );
  const [extraMonthlyPayment, setExtraMonthlyPayment] = useState(
    String(initialPreset.loan.extraMonthlyPayment)
  );
  const [annualLumpSum, setAnnualLumpSum] = useState(String(initialPreset.loan.annualLumpSum));

  // Mode 2 Multi-Loan Portfolio
  const [portfolio, setPortfolio] = useState<PortfolioLoanItem[]>(DEFAULT_PORTFOLIO);
  const [portfolioExtra, setPortfolioExtra] = useState("150");

  // Mode 3 Refinance & Affordability
  const [refiRatePct, setRefiRatePct] = useState(String(initialPreset.refiRatePct));
  const [refiTermYears, setRefiTermYears] = useState(String(initialPreset.refiTermYears));
  const [expectedSalary, setExpectedSalary] = useState(String(initialPreset.expectedSalary));
  const [familySize, setFamilySize] = useState("1");

  // URL hydration once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    const m = p.get("m");
    if (m === "payoff" || m === "multi" || m === "refi") setMode(m);
    const cur = p.get("cur") as CurrencyCode | null;
    if (cur && cur in CURRENCIES) setCurrency(cur);
    if (p.get("bal") !== null) setPrincipal(p.get("bal")!);
    if (p.get("r") !== null) setAnnualRatePct(p.get("r")!);
    if (p.get("yr") !== null) setRepaymentYears(p.get("yr")!);
    if (p.get("def") !== null) setDefermentMonths(p.get("def")!);
    const dt = p.get("dt");
    if (dt === "subsidized" || dt === "interestOnly" || dt === "capitalized") setDefermentType(dt);
    if (p.get("ex") !== null) setExtraMonthlyPayment(p.get("ex")!);
    if (p.get("st") !== null) setAnnualLumpSum(p.get("st")!);
    if (p.get("rr") !== null) setRefiRatePct(p.get("rr")!);
    if (p.get("sal") !== null) setExpectedSalary(p.get("sal")!);
  }, []);

  const fmtCurrency = useCallback(
    (val: number, decimals = 0) => {
      const cfg = CURRENCIES[currency];
      try {
        return new Intl.NumberFormat(locale, {
          style: "currency",
          currency: cfg.code,
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(val);
      } catch {
        return `${cfg.symbol}${val.toFixed(decimals)}`;
      }
    },
    [currency, locale]
  );

  const fmtPct = useCallback(
    (val: number, decimals = 2) => {
      try {
        return `${new Intl.NumberFormat(locale, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(val)}%`;
      } catch {
        return `${val.toFixed(decimals)}%`;
      }
    },
    [locale]
  );

  const applyPreset = useCallback((preset: StudentPreset) => {
    setCurrency(preset.currency);
    setPrincipal(String(preset.loan.principal));
    setAnnualRatePct(String(preset.loan.annualRatePct));
    setRepaymentYears(String(preset.loan.repaymentYears));
    setOriginationFeePct(String(preset.loan.originationFeePct));
    setDefermentMonths(String(preset.loan.defermentMonths));
    setDefermentType(preset.loan.defermentType);
    setExtraMonthlyPayment(String(preset.loan.extraMonthlyPayment));
    setAnnualLumpSum(String(preset.loan.annualLumpSum));
    setRefiRatePct(String(preset.refiRatePct));
    setRefiTermYears(String(preset.refiTermYears));
    setExpectedSalary(String(preset.expectedSalary));
  }, []);

  const handleReset = useCallback(() => {
    applyPreset(initialPreset);
    setPortfolio(DEFAULT_PORTFOLIO);
    setPortfolioExtra("150");
    setFamilySize("1");
  }, [applyPreset, initialPreset]);

  const updatePortfolioLoan = useCallback(
    (idx: number, field: "balance" | "ratePct" | "minPayment", value: string) => {
      setPortfolio((prev) =>
        prev.map((item, i) => (i === idx ? { ...item, [field]: Math.max(0, toNum(value, 0)) } : item))
      );
    },
    []
  );

  const loanInput = useMemo(
    () => ({
      principal: Math.max(100, toNum(principal, 35000)),
      annualRatePct: Math.max(0, Math.min(25, toNum(annualRatePct, 6.52))),
      repaymentYears: Math.max(1, Math.min(30, toNum(repaymentYears, 10))),
      originationFeePct: Math.max(0, Math.min(10, toNum(originationFeePct, 0))),
      defermentMonths: Math.max(0, Math.min(72, toNum(defermentMonths, 0))),
      defermentType,
      extraMonthlyPayment: Math.max(0, toNum(extraMonthlyPayment, 0)),
      annualLumpSum: Math.max(0, toNum(annualLumpSum, 0)),
    }),
    [
      principal,
      annualRatePct,
      repaymentYears,
      originationFeePct,
      defermentMonths,
      defermentType,
      extraMonthlyPayment,
      annualLumpSum,
    ]
  );

  const loanResult = useMemo(() => calculateStudentLoan(loanInput), [loanInput]);

  const multiResult = useMemo(
    () => simulateMultiLoanPayoff(portfolio, Math.max(0, toNum(portfolioExtra, 150))),
    [portfolio, portfolioExtra]
  );

  const refiResult = useMemo(
    () =>
      analyzeRefiAndAffordability({
        balance: loanResult.balanceAtRepaymentStart,
        currentRatePct: loanInput.annualRatePct,
        currentRemainingYears: loanInput.repaymentYears,
        refiRatePct: Math.max(0, Math.min(25, toNum(refiRatePct, 5.25))),
        refiTermYears: Math.max(1, Math.min(30, toNum(refiTermYears, 10))),
        expectedGrossAnnualSalary: Math.max(1000, toNum(expectedSalary, 65000)),
        familySize: Math.max(1, Math.min(8, toNum(familySize, 1))),
      }),
    [loanResult.balanceAtRepaymentStart, loanInput.annualRatePct, loanInput.repaymentYears, refiRatePct, refiTermYears, expectedSalary, familySize]
  );

  const handleShare = useCallback(async () => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams();
    p.set("m", mode);
    p.set("cur", currency);
    p.set("bal", principal);
    p.set("r", annualRatePct);
    p.set("yr", repaymentYears);
    if (toNum(defermentMonths, 0) > 0) {
      p.set("def", defermentMonths);
      p.set("dt", defermentType);
    }
    if (toNum(extraMonthlyPayment, 0) > 0) p.set("ex", extraMonthlyPayment);
    if (toNum(annualLumpSum, 0) > 0) p.set("st", annualLumpSum);
    if (mode === "refi") {
      p.set("rr", refiRatePct);
      p.set("sal", expectedSalary);
    }
    const url = `${window.location.origin}${window.location.pathname}?${p.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.history.replaceState(null, "", `?${p.toString()}`);
    }
  }, [
    mode,
    currency,
    principal,
    annualRatePct,
    repaymentYears,
    defermentMonths,
    defermentType,
    extraMonthlyPayment,
    annualLumpSum,
    refiRatePct,
    expectedSalary,
  ]);

  const handleExportCsv = useCallback(() => {
    const csv = generateStudentLoanCsv(loanResult, {
      year: t("csvYear"),
      baselineBalance: t("csvBaseBal"),
      acceleratedBalance: t("csvAccBal"),
      baselineCumInterest: t("csvBaseInt"),
      acceleratedCumInterest: t("csvAccInt"),
    });
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `student-loan-payoff-${currency.toLowerCase()}-2026.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [loanResult, currency, t]);

  // SVG Chart 1: Remaining Balance Curve (Standard vs Accelerated)
  const chart1 = useMemo(() => {
    const pts = loanResult.yearlySeries;
    const W = 680;
    const H = 240;
    const padL = 72;
    const padR = 24;
    const padT = 20;
    const padB = 34;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const maxYr = Math.max(1, pts[pts.length - 1]?.year ?? 10);
    const maxBal = Math.max(1000, loanResult.balanceAtRepaymentStart);

    const xOf = (yr: number) => padL + (yr / maxYr) * innerW;
    const yOf = (val: number) => padT + ((maxBal - val) / maxBal) * innerH;

    const basePath = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${xOf(p.year).toFixed(1)},${yOf(p.baselineBalance).toFixed(1)}`)
      .join(" ");
    const accPath = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${xOf(p.year).toFixed(1)},${yOf(p.acceleratedBalance).toFixed(1)}`)
      .join(" ");

    const yTicks = [0, maxBal * 0.5, maxBal];
    const xTicks: number[] = [];
    const step = maxYr <= 6 ? 1 : maxYr <= 15 ? 2 : 5;
    for (let y = 0; y <= maxYr; y += step) xTicks.push(y);
    if (xTicks[xTicks.length - 1] !== Math.round(maxYr)) xTicks.push(Math.round(maxYr));

    return { W, H, padL, padR, padT, padB, basePath, accPath, yTicks, xTicks, xOf, yOf };
  }, [loanResult]);

  // SVG Chart 2: Total Paid Cost Breakdown (Standard vs Accelerated)
  const chart2 = useMemo(() => {
    const maxTot = Math.max(1, loanResult.standardTotalPaid, loanResult.acceleratedTotalPaid);
    return {
      maxTot,
      baseRows: [
        {
          label: t("standardPlanLabel"),
          principal: loanResult.principal,
          deferInt: loanResult.defermentInterestPaid + loanResult.capitalizedInterest,
          repayInt: loanResult.standardRepaymentInterest,
          total: loanResult.standardTotalPaid,
          y: 14,
        },
        {
          label: t("acceleratedPlanLabel"),
          principal: loanResult.principal,
          deferInt: loanResult.defermentInterestPaid + loanResult.capitalizedInterest,
          repayInt: loanResult.acceleratedRepaymentInterest,
          total: loanResult.acceleratedTotalPaid,
          y: 68,
        },
      ],
    };
  }, [loanResult, t]);

  const sym = CURRENCIES[currency].symbol;

  return (
    <div className="w-full space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
            {(
              [
                { id: "payoff" as const, label: t("modePayoff"), Icon: GraduationCap },
                { id: "multi" as const, label: t("modeMulti"), Icon: Layers },
                { id: "refi" as const, label: t("modeRefi"), Icon: RefreshCw },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700/70 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="student-currency">
              {t("currencyLabel")}
            </label>
            <select
              id="student-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copied ? t("copied") : t("shareLink")}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t("exportCsv")}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label={t("reset")}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("reset")}</span>
            </button>
          </div>
        </div>

        {/* Regional Presets */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            {t("presetsLabel")}:
          </span>
          {(
            [
              { preset: STUDENT_PRESETS[0], label: t("presetUs") },
              { preset: STUDENT_PRESETS[1], label: t("presetEs") },
              { preset: STUDENT_PRESETS[2], label: t("presetFr") },
              { preset: STUDENT_PRESETS[3], label: t("presetDe") },
            ] as const
          ).map(({ preset, label }) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="rounded-full border border-indigo-200/80 bg-indigo-50/70 px-3 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="space-y-4 lg:col-span-5">
          {mode !== "multi" ? (
            <>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <h2 className="mb-3.5 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                  {t("loanDetailsTitle")}
                </h2>

                {/* 2026-2027 Federal Quick Rate Pills */}
                <div className="mb-3.5 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAnnualRatePct(String(FEDERAL_2026_RATES.undergradDirect.ratePct));
                      setOriginationFeePct(String(FEDERAL_2026_RATES.undergradDirect.originationFeePct));
                    }}
                    className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {t("fedUndergradPill")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAnnualRatePct(String(FEDERAL_2026_RATES.gradUnsubsidized.ratePct));
                      setOriginationFeePct(String(FEDERAL_2026_RATES.gradUnsubsidized.originationFeePct));
                    }}
                    className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {t("fedGradPill")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAnnualRatePct(String(FEDERAL_2026_RATES.directPlus.ratePct));
                      setOriginationFeePct(String(FEDERAL_2026_RATES.directPlus.originationFeePct));
                    }}
                    className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {t("fedPlusPill")}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("loanAmount")} ({sym})
                    </label>
                    <input
                      type="number"
                      min={100}
                      step={500}
                      value={principal}
                      onChange={(e) => setPrincipal(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("interestRate")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={25}
                      step={0.05}
                      value={annualRatePct}
                      onChange={(e) => setAnnualRatePct(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("repaymentTermLabel")} ({t("yearsUnit")})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={repaymentYears}
                      onChange={(e) => setRepaymentYears(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("originationFeeLabel")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      step={0.05}
                      value={originationFeePct}
                      onChange={(e) => setOriginationFeePct(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {mode === "payoff" && (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                  <h2 className="mb-3.5 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                    {t("defermentAndExtraTitle")}
                  </h2>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("defermentMonthsLabel")} ({t("monthsUnit")})
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={72}
                        value={defermentMonths}
                        onChange={(e) => setDefermentMonths(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("defermentTypeLabel")}
                      </label>
                      <select
                        value={defermentType}
                        onChange={(e) => setDefermentType(e.target.value as DefermentType)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      >
                        <option value="subsidized">{t("defSubsidized")}</option>
                        <option value="interestOnly">{t("defInterestOnly")}</option>
                        <option value="capitalized">{t("defCapitalized")}</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("extraMonthlyLabel")} ({sym})
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={25}
                        value={extraMonthlyPayment}
                        onChange={(e) => setExtraMonthlyPayment(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("annualLumpLabel")} ({sym})
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={annualLumpSum}
                        onChange={(e) => setAnnualLumpSum(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {mode === "refi" && (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                  <h2 className="mb-3.5 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                    {t("refiAndSalaryTitle")}
                  </h2>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("refiRateLabel")} (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        step={0.05}
                        value={refiRatePct}
                        onChange={(e) => setRefiRatePct(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("refiTermLabel")} ({t("yearsUnit")})
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={25}
                        value={refiTermYears}
                        onChange={(e) => setRefiTermYears(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("expectedSalaryLabel")} ({sym})
                      </label>
                      <input
                        type="number"
                        min={5000}
                        step={1000}
                        value={expectedSalary}
                        onChange={(e) => setExpectedSalary(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("familySizeLabel")}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={familySize}
                        onChange={(e) => setFamilySize(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
              <h2 className="mb-3.5 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                {t("multiPortfolioTitle")}
              </h2>
              <div className="space-y-3">
                {portfolio.map((loan, idx) => (
                  <div
                    key={loan.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <p className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                      {t("loanSlotPrefix")} #{idx + 1} ({loan.label})
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="mb-0.5 block text-[10px] font-semibold text-slate-500">
                          {t("colBalance")}
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={500}
                          value={loan.balance}
                          onChange={(e) => updatePortfolioLoan(idx, "balance", e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-0.5 block text-[10px] font-semibold text-slate-500">
                          APR (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={25}
                          step={0.1}
                          value={loan.ratePct}
                          onChange={(e) => updatePortfolioLoan(idx, "ratePct", e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-0.5 block text-[10px] font-semibold text-slate-500">
                          {t("colMinPay")}
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={10}
                          value={loan.minPayment}
                          onChange={(e) => updatePortfolioLoan(idx, "minPayment", e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("extraPortfolioBudgetLabel")} ({sym})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={25}
                    value={portfolioExtra}
                    onChange={(e) => setPortfolioExtra(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-5 lg:col-span-7">
          {mode === "payoff" && (
            <>
              {loanResult.capitalizationPenaltyCost > 25 && (
                <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-4 dark:border-amber-800/60 dark:bg-amber-950/30">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div className="text-xs sm:text-sm">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {t("capAlertTitle")}: +{fmtCurrency(loanResult.capitalizedInterest, 2)}
                    </p>
                    <p className="mt-0.5 text-slate-700 dark:text-slate-300">
                      {t("capAlertBody")} (+{fmtCurrency(loanResult.capitalizationPenaltyCost, 2)})
                    </p>
                  </div>
                </div>
              )}

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-3.5 dark:border-indigo-800/60 dark:bg-indigo-950/30">
                  <p className="text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                    {t("monthlyPayment")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                    {fmtCurrency(loanResult.standardMonthlyPayment, 2)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {t("startBalLabel")}: {fmtCurrency(loanResult.balanceAtRepaymentStart)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t("totalInterest")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-rose-600 dark:text-rose-400 sm:text-xl">
                    {fmtCurrency(loanResult.acceleratedTotalInterest)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {t("standardShortLabel")}: {fmtCurrency(loanResult.standardTotalInterest)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t("interestSavedLabel")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-emerald-700 dark:text-emerald-400 sm:text-xl">
                    {fmtCurrency(loanResult.interestSaved)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {loanResult.monthsSaved} {t("monthsSavedLabel")}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t("totalPayments")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                    {fmtCurrency(loanResult.acceleratedTotalPaid)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {loanResult.acceleratedMonths} {t("monthsUnit")}
                  </p>
                </div>
              </div>

              {/* SVG Chart 1: Standard vs Accelerated Balance Trajectory */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                      <LineChart className="h-4 w-4 text-indigo-500" />
                      {t("chart1Title")}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t("chart1Subtitle")}</p>
                  </div>
                  <div className="flex gap-3 text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                      {t("standardPlanLabel")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      {t("acceleratedPlanLabel")}
                    </span>
                  </div>
                </div>
                <div className="w-full overflow-x-auto">
                  <svg viewBox={`0 0 ${chart1.W} ${chart1.H}`} className="h-auto w-full min-w-[440px]" role="img" aria-label={t("chart1Title")}>
                    {chart1.yTicks.map((val, idx) => (
                      <g key={idx}>
                        <line
                          x1={chart1.padL}
                          x2={chart1.W - chart1.padR}
                          y1={chart1.yOf(val)}
                          y2={chart1.yOf(val)}
                          stroke="currentColor"
                          className="text-slate-200 dark:text-slate-800"
                          strokeDasharray="3 3"
                        />
                        <text x={chart1.padL - 8} y={chart1.yOf(val) + 4} textAnchor="end" className="fill-slate-500 text-[10px] dark:fill-slate-400">
                          {fmtCurrency(val)}
                        </text>
                      </g>
                    ))}
                    <path d={chart1.basePath} fill="none" stroke="#94a3b8" strokeWidth={2.2} strokeDasharray="6 3" />
                    <path d={chart1.accPath} fill="none" stroke="#10b981" strokeWidth={2.8} />
                    {chart1.xTicks.map((yr, idx) => (
                      <text key={idx} x={chart1.xOf(yr)} y={chart1.H - 12} textAnchor="middle" className="fill-slate-500 text-[10px] dark:fill-slate-400">
                        {t("yearAxisPrefix")}{yr}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              {/* SVG Chart 2: Lifetime Cost Breakdown */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    <BarChart3 className="h-4 w-4 text-indigo-500" />
                    {t("chart2Title")}
                  </h3>
                  <div className="flex flex-wrap gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />{t("principal")}</span>
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />{t("defermentIntLabel")}</span>
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />{t("repaymentIntLabel")}</span>
                  </div>
                </div>
                <svg viewBox="0 0 640 120" className="h-auto w-full" role="img" aria-label={t("chart2Title")}>
                  {chart2.baseRows.map((row) => {
                    const barX = 128;
                    const maxW = 400;
                    const pW = (row.principal / chart2.maxTot) * maxW;
                    const dW = (row.deferInt / chart2.maxTot) * maxW;
                    const rW = (row.repayInt / chart2.maxTot) * maxW;
                    return (
                      <g key={row.label}>
                        <text x={barX - 10} y={row.y + 20} textAnchor="end" className="fill-slate-700 text-xs font-semibold dark:fill-slate-200">
                          {row.label}
                        </text>
                        <rect x={barX} y={row.y + 4} width={Math.max(2, pW)} height={24} rx={4} fill="#6366f1" />
                        {dW > 0 && <rect x={barX + pW} y={row.y + 4} width={Math.max(2, dW)} height={24} fill="#f59e0b" />}
                        <rect x={barX + pW + dW} y={row.y + 4} width={Math.max(1, rW)} height={24} rx={3} fill="#f43f5e" />
                        <text x={barX + pW + dW + rW + 8} y={row.y + 20} className="fill-slate-900 text-xs font-bold dark:fill-slate-100">
                          {fmtCurrency(row.total)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </>
          )}

          {mode === "multi" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">{t("totalDebtLabel")}</p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                    {fmtCurrency(multiResult.totalPrincipal)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {t("weightedAprLabel")}: {fmtPct(multiResult.weightedAvgAprPct)}
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30">
                  <p className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                    {t("avalancheSavingsLabel")}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                    {fmtCurrency(multiResult.avalanche.interestSavedVsMin)}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {multiResult.avalanche.monthsSavedVsMin} {t("monthsSavedLabel")}
                  </p>
                </div>
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 dark:border-indigo-800/60 dark:bg-indigo-950/30">
                  <p className="text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                    {t("avalancheVsSnowballLabel")}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                    +{fmtCurrency(multiResult.avalancheAdvantageOverSnowball)}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">{t("strategyTableTitle")}</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">{t("colStrategy")}</th>
                        <th className="py-2 pr-3 font-semibold">{t("colPayoffTime")}</th>
                        <th className="py-2 pr-3 font-semibold">{t("totalInterest")}</th>
                        <th className="py-2 font-semibold">{t("interestSavedLabel")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {[
                        { label: t("stratMinimums"), r: multiResult.minimums },
                        { label: t("stratAvalanche"), r: multiResult.avalanche },
                        { label: t("stratSnowball"), r: multiResult.snowball },
                      ].map((row) => (
                        <tr key={row.label} className="text-slate-700 dark:text-slate-200">
                          <td className="py-2.5 pr-3 font-bold">{row.label}</td>
                          <td className="py-2.5 pr-3">{row.r.months} {t("monthsUnit")}</td>
                          <td className="py-2.5 pr-3">{fmtCurrency(row.r.totalInterest)}</td>
                          <td className="py-2.5 font-bold text-emerald-700 dark:text-emerald-400">
                            {fmtCurrency(row.r.interestSavedVsMin)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {mode === "refi" && (
            <div className="space-y-4">
              <div
                className={`flex items-start gap-3 rounded-2xl border p-4 ${
                  refiResult.burdenLevel === "comfortable"
                    ? "border-emerald-200 bg-emerald-50/90 dark:border-emerald-800/60 dark:bg-emerald-950/30"
                    : refiResult.burdenLevel === "moderate"
                    ? "border-amber-200 bg-amber-50/90 dark:border-amber-800/60 dark:bg-amber-950/30"
                    : "border-rose-200 bg-rose-50/90 dark:border-rose-800/60 dark:bg-rose-950/30"
                }`}
              >
                {refiResult.burdenLevel === "comfortable" ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <div className="text-xs sm:text-sm">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {t("salaryBurdenTitle")}: {fmtPct(refiResult.paymentToGrossIncomePct, 1)}
                  </p>
                  <p className="mt-0.5 text-slate-700 dark:text-slate-300">
                    {refiResult.burdenLevel === "comfortable"
                      ? t("burdenComfortable")
                      : refiResult.burdenLevel === "moderate"
                      ? t("burdenModerate")
                      : t("burdenHigh")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800/60 dark:bg-indigo-950/30">
                  <p className="text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                    {t("refiNewPaymentLabel")}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                    {fmtCurrency(refiResult.refiMonthlyPayment, 2)}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    vs {fmtCurrency(refiResult.currentMonthlyPayment, 2)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">
                    {t("refiInterestSavedLabel")}
                  </p>
                  <p
                    className={`mt-1 text-xl font-extrabold ${
                      refiResult.lifetimeInterestSaved >= 0
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {fmtCurrency(refiResult.lifetimeInterestSaved)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">
                    {t("idrEstimateLabel")}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                    {fmtCurrency(refiResult.estimatedIdrMonthlyPayment, 2)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">{t("idrSubLabel")}</p>
                </div>
              </div>

              <p className="rounded-xl border border-slate-200/70 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                {t("refiFederalWarning")}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
