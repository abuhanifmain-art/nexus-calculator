"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  Percent,
  Scale,
  ArrowLeftRight,
  Share2,
  Check,
  RotateCcw,
  Download,
  Sparkles,
  LineChart,
  BarChart3,
  CheckCircle2,
} from "lucide-react";
import type { CalculatorDef } from "@/lib/types";
import {
  CURRENCIES,
  APR_PRESETS,
  calculateLoanApr,
  compareLoanOffers,
  convertAprApy,
  generateAprCsv,
  type AprMode,
  type CurrencyCode,
  type FeeHandling,
  type TermUnit,
  type CompoundingFreq,
  type AprPreset,
} from "@/lib/utils/aprEngine";

interface APRCalculatorViewProps {
  calcDef?: CalculatorDef;
}

function toNum(v: string, fallback = 0): number {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

export function APRCalculatorView({ calcDef: _calcDef }: APRCalculatorViewProps) {
  const t = useTranslations("APRCalculator");
  const locale = useLocale();

  const initialPreset = useMemo<AprPreset>(() => {
    const l = locale.toLowerCase();
    if (l.startsWith("es")) return APR_PRESETS[1];
    if (l.startsWith("fr")) return APR_PRESETS[2];
    if (l.startsWith("de")) return APR_PRESETS[3];
    return APR_PRESETS[0];
  }, [locale]);

  const isEuLocale = useMemo(() => {
    const l = locale.toLowerCase();
    return l.startsWith("es") || l.startsWith("fr") || l.startsWith("de");
  }, [locale]);

  const [mode, setMode] = useState<AprMode>("loanApr");
  const [currency, setCurrency] = useState<CurrencyCode>(initialPreset.currency);
  const [copied, setCopied] = useState(false);

  // Offer A (Primary Loan)
  const [loanAmount, setLoanAmount] = useState(String(initialPreset.offerA.loanAmount));
  const [statedRatePct, setStatedRatePct] = useState(String(initialPreset.offerA.statedRatePct));
  const [termValue, setTermValue] = useState(String(initialPreset.offerA.termValue));
  const [termUnit, setTermUnit] = useState<TermUnit>(initialPreset.offerA.termUnit);
  const [upfrontFees, setUpfrontFees] = useState(String(initialPreset.offerA.upfrontFees));
  const [discountPointsPct, setDiscountPointsPct] = useState(
    String(initialPreset.offerA.discountPointsPct)
  );
  const [feeHandling, setFeeHandling] = useState<FeeHandling>(initialPreset.offerA.feeHandling);
  const [monthlyFee, setMonthlyFee] = useState(String(initialPreset.offerA.monthlyFee));
  const [holdingHorizonYears, setHoldingHorizonYears] = useState(
    String(initialPreset.offerA.holdingHorizonYears)
  );

  // Offer B (Mode 2 Comparator)
  const [rateB, setRateB] = useState(String(initialPreset.offerB.statedRatePct));
  const [upfrontFeesB, setUpfrontFeesB] = useState(String(initialPreset.offerB.upfrontFees));
  const [pointsB, setPointsB] = useState(String(initialPreset.offerB.discountPointsPct));
  const [monthlyFeeB, setMonthlyFeeB] = useState(String(initialPreset.offerB.monthlyFee));
  const [feeHandlingB, setFeeHandlingB] = useState<FeeHandling>(initialPreset.offerB.feeHandling);

  // Mode 3 APR <-> APY Converter
  const [convDirection, setConvDirection] = useState<"aprToApy" | "apyToApr">("aprToApy");
  const [convRatePct, setConvRatePct] = useState(String(initialPreset.offerA.statedRatePct));
  const [convFreq, setConvFreq] = useState<CompoundingFreq>("monthly");
  const [convBalance, setConvBalance] = useState("10000");

  // URL hydration once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    const m = p.get("m");
    if (m === "loanApr" || m === "compare" || m === "convert") setMode(m);
    const cur = p.get("cur") as CurrencyCode | null;
    if (cur && cur in CURRENCIES) setCurrency(cur);
    if (p.get("amt") !== null) setLoanAmount(p.get("amt")!);
    if (p.get("r") !== null) setStatedRatePct(p.get("r")!);
    if (p.get("t") !== null) setTermValue(p.get("t")!);
    const tu = p.get("tu");
    if (tu === "years" || tu === "months") setTermUnit(tu);
    if (p.get("f") !== null) setUpfrontFees(p.get("f")!);
    if (p.get("pts") !== null) setDiscountPointsPct(p.get("pts")!);
    const fh = p.get("fh");
    if (fh === "upfront" || fh === "rolledIn") setFeeHandling(fh);
    if (p.get("mf") !== null) setMonthlyFee(p.get("mf")!);
    if (p.get("hz") !== null) setHoldingHorizonYears(p.get("hz")!);
    if (p.get("rb") !== null) setRateB(p.get("rb")!);
    if (p.get("fb") !== null) setUpfrontFeesB(p.get("fb")!);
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
    (val: number, decimals = 3) => {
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

  const applyPreset = useCallback((preset: AprPreset) => {
    setCurrency(preset.currency);
    setLoanAmount(String(preset.offerA.loanAmount));
    setStatedRatePct(String(preset.offerA.statedRatePct));
    setTermValue(String(preset.offerA.termValue));
    setTermUnit(preset.offerA.termUnit);
    setUpfrontFees(String(preset.offerA.upfrontFees));
    setDiscountPointsPct(String(preset.offerA.discountPointsPct));
    setFeeHandling(preset.offerA.feeHandling);
    setMonthlyFee(String(preset.offerA.monthlyFee));
    setHoldingHorizonYears(String(preset.offerA.holdingHorizonYears));
    setRateB(String(preset.offerB.statedRatePct));
    setUpfrontFeesB(String(preset.offerB.upfrontFees));
    setPointsB(String(preset.offerB.discountPointsPct));
    setMonthlyFeeB(String(preset.offerB.monthlyFee));
    setFeeHandlingB(preset.offerB.feeHandling);
    setConvRatePct(String(preset.offerA.statedRatePct));
  }, []);

  const handleReset = useCallback(() => {
    applyPreset(initialPreset);
    setConvDirection("aprToApy");
    setConvFreq("monthly");
    setConvBalance("10000");
  }, [applyPreset, initialPreset]);

  const inputA = useMemo(
    () => ({
      loanAmount: Math.max(100, toNum(loanAmount, 100000)),
      statedRatePct: Math.max(0, Math.min(60, toNum(statedRatePct, 5.0))),
      termValue: Math.max(1, toNum(termValue, 10)),
      termUnit,
      upfrontFees: Math.max(0, toNum(upfrontFees, 2500)),
      discountPointsPct: Math.max(0, Math.min(10, toNum(discountPointsPct, 0))),
      feeHandling,
      monthlyFee: Math.max(0, toNum(monthlyFee, 0)),
      holdingHorizonYears: Math.max(1, toNum(holdingHorizonYears, 5)),
    }),
    [
      loanAmount,
      statedRatePct,
      termValue,
      termUnit,
      upfrontFees,
      discountPointsPct,
      feeHandling,
      monthlyFee,
      holdingHorizonYears,
    ]
  );

  const inputB = useMemo(
    () => ({
      ...inputA,
      statedRatePct: Math.max(0, Math.min(60, toNum(rateB, 5.4))),
      upfrontFees: Math.max(0, toNum(upfrontFeesB, 0)),
      discountPointsPct: Math.max(0, Math.min(10, toNum(pointsB, 0))),
      feeHandling: feeHandlingB,
      monthlyFee: Math.max(0, toNum(monthlyFeeB, 0)),
    }),
    [inputA, rateB, upfrontFeesB, pointsB, feeHandlingB, monthlyFeeB]
  );

  const aprResult = useMemo(() => calculateLoanApr(inputA), [inputA]);
  const compareResult = useMemo(() => compareLoanOffers(inputA, inputB), [inputA, inputB]);
  const convResult = useMemo(
    () =>
      convertAprApy(
        convDirection,
        Math.max(0, toNum(convRatePct, 5.0)),
        convFreq,
        Math.max(100, toNum(convBalance, 10000))
      ),
    [convDirection, convRatePct, convFreq, convBalance]
  );

  const handleShare = useCallback(async () => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams();
    p.set("m", mode);
    p.set("cur", currency);
    p.set("amt", loanAmount);
    p.set("r", statedRatePct);
    p.set("t", termValue);
    p.set("tu", termUnit);
    p.set("f", upfrontFees);
    if (toNum(discountPointsPct, 0) > 0) p.set("pts", discountPointsPct);
    p.set("fh", feeHandling);
    if (toNum(monthlyFee, 0) > 0) p.set("mf", monthlyFee);
    p.set("hz", holdingHorizonYears);
    if (mode === "compare") {
      p.set("rb", rateB);
      p.set("fb", upfrontFeesB);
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
    loanAmount,
    statedRatePct,
    termValue,
    termUnit,
    upfrontFees,
    discountPointsPct,
    feeHandling,
    monthlyFee,
    holdingHorizonYears,
    rateB,
    upfrontFeesB,
  ]);

  const handleExportCsv = useCallback(() => {
    const csv = generateAprCsv(aprResult, {
      years: t("csvYears"),
      months: t("csvMonths"),
      usApr: t("csvUsApr"),
      euEffective: t("csvEuEffective"),
      remainingBalance: t("csvRemBal"),
      cumInterest: t("csvCumInt"),
    });
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `apr-effective-rate-${currency.toLowerCase()}-2026.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [aprResult, currency, t]);

  // ─── SVG Chart 1: Borrowing Cost Breakdown Stacked Bar ───
  const costBar = useMemo(() => {
    const net = aprResult.netProceedsReceived;
    const interest = aprResult.totalInterest;
    const fees = aprResult.totalAllInFees;
    const total = Math.max(1, net + interest + fees);
    return {
      netPct: (net / total) * 100,
      intPct: (interest / total) * 100,
      feePct: (fees / total) * 100,
      total,
    };
  }, [aprResult]);

  // ─── SVG Chart 2: Early-Payoff Effective APR / TAE Decay Curve ───
  const decayChart = useMemo(() => {
    const pts = aprResult.horizonCurve;
    const W = 680;
    const H = 240;
    const padL = 62;
    const padR = 24;
    const padT = 22;
    const padB = 34;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const minYr = pts[0]?.years ?? 1;
    const maxYr = Math.max(minYr + 0.5, pts[pts.length - 1]?.years ?? 10);
    const vals = pts.flatMap((p) => [p.usNominalAprPct, p.euEffectiveRatePct, inputA.statedRatePct]);
    const yMin = Math.max(0, Math.min(...vals) * 0.9);
    const yMax = Math.max(yMin + 0.5, Math.max(...vals) * 1.08);

    const xOf = (yr: number) => padL + ((yr - minYr) / (maxYr - minYr)) * innerW;
    const yOf = (val: number) => padT + ((yMax - val) / (yMax - yMin)) * innerH;

    const usPath = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${xOf(p.years).toFixed(1)},${yOf(p.usNominalAprPct).toFixed(1)}`)
      .join(" ");
    const euPath = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${xOf(p.years).toFixed(1)},${yOf(p.euEffectiveRatePct).toFixed(1)}`)
      .join(" ");

    const nominalY = yOf(inputA.statedRatePct);
    const yTicks = [yMin, yMin + (yMax - yMin) * 0.5, yMax];

    return { W, H, padL, padR, padT, padB, pts, usPath, euPath, nominalY, yTicks, xOf, yOf };
  }, [aprResult.horizonCurve, inputA.statedRatePct]);

  const freqLabels: Record<CompoundingFreq, string> = {
    daily: t("freqDaily"),
    monthly: t("freqMonthly"),
    quarterly: t("freqQuarterly"),
    semiannual: t("freqSemiannual"),
    annual: t("freqAnnual"),
    continuous: t("freqContinuous"),
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
            {(
              [
                { id: "loanApr" as const, label: t("modeLoanApr"), Icon: Percent },
                { id: "compare" as const, label: t("modeCompare"), Icon: Scale },
                { id: "convert" as const, label: t("modeConvert"), Icon: ArrowLeftRight },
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
            <label className="sr-only" htmlFor="apr-currency">
              {t("currencyLabel")}
            </label>
            <select
              id="apr-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
              { preset: APR_PRESETS[0], label: t("presetUs") },
              { preset: APR_PRESETS[1], label: t("presetEs") },
              { preset: APR_PRESETS[2], label: t("presetFr") },
              { preset: APR_PRESETS[3], label: t("presetDe") },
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
          {mode !== "convert" ? (
            <>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                  {mode === "compare" ? t("offerATitle") : t("loanInputsTitle")}
                </h2>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("loanAmount")} ({CURRENCIES[currency].symbol})
                    </label>
                    <input
                      type="number"
                      min={100}
                      step={1000}
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("statedRate")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={0.05}
                      value={statedRatePct}
                      onChange={(e) => setStatedRatePct(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("loanTerm")}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={1}
                        max={600}
                        value={termValue}
                        onChange={(e) => setTermValue(e.target.value)}
                        className="w-2/3 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                      <select
                        value={termUnit}
                        onChange={(e) => setTermUnit(e.target.value as TermUnit)}
                        className="w-1/3 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <option value="years">{t("years")}</option>
                        <option value="months">{t("months")}</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("upfrontFeesLabel")} ({CURRENCIES[currency].symbol})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={upfrontFees}
                      onChange={(e) => setUpfrontFees(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("discountPoints")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={8}
                      step={0.25}
                      value={discountPointsPct}
                      onChange={(e) => setDiscountPointsPct(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("monthlyFeeLabel")} ({CURRENCIES[currency].symbol})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={monthlyFee}
                      onChange={(e) => setMonthlyFee(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("holdingHorizon")} ({t("years")})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={holdingHorizonYears}
                      onChange={(e) => setHoldingHorizonYears(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                {/* Fee Handling Toggle */}
                <div className="mt-4 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("feeHandlingLabel")}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "upfront" as const, label: t("handlingUpfront") },
                        { id: "rolledIn" as const, label: t("handlingRolledIn") },
                      ] as const
                    ).map(({ id, label }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setFeeHandling(id)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                          feeHandling === id
                            ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-300"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {mode === "compare" && (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                  <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                    {t("offerBTitle")}
                  </h2>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("statedRate")} (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={60}
                        step={0.05}
                        value={rateB}
                        onChange={(e) => setRateB(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("upfrontFeesLabel")} ({CURRENCIES[currency].symbol})
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={upfrontFeesB}
                        onChange={(e) => setUpfrontFeesB(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("discountPoints")} (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={8}
                        step={0.25}
                        value={pointsB}
                        onChange={(e) => setPointsB(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("monthlyFeeLabel")} ({CURRENCIES[currency].symbol})
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={5}
                        value={monthlyFeeB}
                        onChange={(e) => setMonthlyFeeB(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                {t("convertInputsTitle")}
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "aprToApy" as const, label: t("dirAprToApy") },
                      { id: "apyToApr" as const, label: t("dirApyToApr") },
                    ] as const
                  ).map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setConvDirection(id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        convDirection === id
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-300"
                          : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {convDirection === "aprToApy" ? t("nominalAprInput") : t("effectiveApyInput")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.05}
                    value={convRatePct}
                    onChange={(e) => setConvRatePct(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("compoundingFreqLabel")}
                  </label>
                  <select
                    value={convFreq}
                    onChange={(e) => setConvFreq(e.target.value as CompoundingFreq)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {(Object.keys(freqLabels) as CompoundingFreq[]).map((k) => (
                      <option key={k} value={k}>
                        {freqLabels[k]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("referenceBalanceLabel")} ({CURRENCIES[currency].symbol})
                  </label>
                  <input
                    type="number"
                    min={100}
                    step={500}
                    value={convBalance}
                    onChange={(e) => setConvBalance(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-5 lg:col-span-7">
          {mode === "loanApr" && (
            <>
              {/* Dual Regulatory Headline Rates (US Reg Z APR + EU TAE/TAEG/PAngV) */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div
                  className={`rounded-2xl border p-4 ${
                    !isEuLocale
                      ? "border-indigo-300 bg-indigo-50/80 dark:border-indigo-700 dark:bg-indigo-950/40"
                      : "border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/90"
                  }`}
                >
                  <p className="text-[11px] font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                    {t("usAprCardTitle")}
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
                    {fmtPct(aprResult.usNominalAprPct, 3)}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    +{aprResult.aprSpreadBps} bps {t("aboveNominalLabel")} ({fmtPct(inputA.statedRatePct, 2)})
                  </p>
                </div>

                <div
                  className={`rounded-2xl border p-4 ${
                    isEuLocale
                      ? "border-emerald-300 bg-emerald-50/80 dark:border-emerald-700 dark:bg-emerald-950/40"
                      : "border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/90"
                  }`}
                >
                  <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                    {t("euEffectiveCardTitle")}
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
                    {fmtPct(aprResult.euEffectiveRatePct, 3)}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    +{aprResult.euSpreadBps} bps {t("aboveNominalLabel")} ({t("compoundedBadge")})
                  </p>
                </div>
              </div>

              {/* 4 Secondary KPIs */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t("monthlyPayment")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {fmtCurrency(aprResult.totalMonthlyOutflow, 2)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t("netReceived")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                    {fmtCurrency(aprResult.netProceedsReceived)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t("totalCost")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-rose-600 dark:text-rose-400">
                    {fmtCurrency(aprResult.totalCostOfCredit)}
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-3.5 dark:border-amber-800/60 dark:bg-amber-950/30">
                  <p className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">
                    {t("horizonRateLabel")} ({holdingHorizonYears} {t("yearsShort")})
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {fmtPct(isEuLocale ? aprResult.horizonEuRatePct : aprResult.horizonUsAprPct, 2)}
                  </p>
                </div>
              </div>

              {/* SVG Chart 1: Borrowing Cost Stacked Bar */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                      <BarChart3 className="h-4 w-4 text-indigo-500" />
                      {t("chart1Title")}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t("chart1Subtitle")}</p>
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                      {t("principal")} ({fmtCurrency(aprResult.netProceedsReceived)})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                      {t("totalInterest")} ({fmtCurrency(aprResult.totalInterest)})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
                      {t("allFeesLabel")} ({fmtCurrency(aprResult.totalAllInFees)})
                    </span>
                  </div>
                </div>
                <svg viewBox="0 0 640 48" className="h-auto w-full" role="img" aria-label={t("chart1Title")}>
                  <rect x={0} y={8} width={Math.max(2, (costBar.netPct / 100) * 640)} height={32} rx={6} fill="#10b981" />
                  <rect
                    x={(costBar.netPct / 100) * 640}
                    y={8}
                    width={Math.max(0, (costBar.intPct / 100) * 640)}
                    height={32}
                    fill="#f59e0b"
                  />
                  {costBar.feePct > 0 && (
                    <rect
                      x={((costBar.netPct + costBar.intPct) / 100) * 640}
                      y={8}
                      width={Math.max(4, (costBar.feePct / 100) * 640)}
                      height={32}
                      rx={4}
                      fill="#f43f5e"
                    />
                  )}
                </svg>
              </div>

              {/* SVG Chart 2: Early-Payoff Horizon Effective APR / TAE Decay Curve */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                      <LineChart className="h-4 w-4 text-indigo-500" />
                      {t("chart2Title")}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t("chart2Subtitle")}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      {t("legendEuRate")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                      {t("legendUsApr")}
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${decayChart.W} ${decayChart.H}`}
                    className="h-auto w-full min-w-[440px]"
                    role="img"
                    aria-label={t("chart2Title")}
                  >
                    {decayChart.yTicks.map((val, idx) => {
                      const y = decayChart.yOf(val);
                      return (
                        <g key={idx}>
                          <line
                            x1={decayChart.padL}
                            x2={decayChart.W - decayChart.padR}
                            y1={y}
                            y2={y}
                            stroke="currentColor"
                            className="text-slate-200 dark:text-slate-800"
                            strokeDasharray="3 3"
                          />
                          <text
                            x={decayChart.padL - 8}
                            y={y + 4}
                            textAnchor="end"
                            className="fill-slate-500 text-[10px] dark:fill-slate-400"
                          >
                            {fmtPct(val, 2)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Stated nominal baseline */}
                    <line
                      x1={decayChart.padL}
                      x2={decayChart.W - decayChart.padR}
                      y1={decayChart.nominalY}
                      y2={decayChart.nominalY}
                      stroke="#94a3b8"
                      strokeDasharray="4 3"
                    />

                    <path d={decayChart.euPath} fill="none" stroke="#10b981" strokeWidth={2.6} />
                    <path d={decayChart.usPath} fill="none" stroke="#6366f1" strokeWidth={2.2} strokeDasharray="6 3" />

                    {decayChart.pts.map((pt, idx) => (
                      <g key={idx}>
                        <circle cx={decayChart.xOf(pt.years)} cy={decayChart.yOf(pt.euEffectiveRatePct)} r={3.5} fill="#10b981" />
                        <text
                          x={decayChart.xOf(pt.years)}
                          y={decayChart.H - 12}
                          textAnchor="middle"
                          className="fill-slate-500 text-[10px] dark:fill-slate-400"
                        >
                          {pt.years}
                          {t("yearsShort")}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>
            </>
          )}

          {mode === "compare" && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div className="text-xs sm:text-sm">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {compareResult.horizonWinner === "A"
                      ? t("winnerAHorizon")
                      : compareResult.horizonWinner === "B"
                      ? t("winnerBHorizon")
                      : t("winnerTie")}
                  </p>
                  <p className="mt-0.5 text-slate-700 dark:text-slate-300">
                    {t("breakEvenMonthLabel")}:{" "}
                    <strong>
                      {compareResult.breakEvenMonth !== null
                        ? `${compareResult.breakEvenMonth} ${t("months")}`
                        : t("noCrossoverLabel")}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                  {t("compareTableTitle")}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">{t("colMetric")}</th>
                        <th className="py-2 pr-3 font-semibold">{t("offerATitle")}</th>
                        <th className="py-2 font-semibold">{t("offerBTitle")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      <tr className="text-slate-700 dark:text-slate-200">
                        <td className="py-2.5 pr-3 font-semibold">{t("usAprCardTitle")}</td>
                        <td className="py-2.5 pr-3 font-bold text-indigo-700 dark:text-indigo-400">
                          {fmtPct(compareResult.offerA.usNominalAprPct, 3)}
                        </td>
                        <td className="py-2.5 font-bold text-indigo-700 dark:text-indigo-400">
                          {fmtPct(compareResult.offerB.usNominalAprPct, 3)}
                        </td>
                      </tr>
                      <tr className="text-slate-700 dark:text-slate-200">
                        <td className="py-2.5 pr-3 font-semibold">{t("euEffectiveCardTitle")}</td>
                        <td className="py-2.5 pr-3 font-bold text-emerald-700 dark:text-emerald-400">
                          {fmtPct(compareResult.offerA.euEffectiveRatePct, 3)}
                        </td>
                        <td className="py-2.5 font-bold text-emerald-700 dark:text-emerald-400">
                          {fmtPct(compareResult.offerB.euEffectiveRatePct, 3)}
                        </td>
                      </tr>
                      <tr className="text-slate-700 dark:text-slate-200">
                        <td className="py-2.5 pr-3 font-semibold">{t("monthlyPayment")}</td>
                        <td className="py-2.5 pr-3">{fmtCurrency(compareResult.offerA.totalMonthlyOutflow, 2)}</td>
                        <td className="py-2.5">{fmtCurrency(compareResult.offerB.totalMonthlyOutflow, 2)}</td>
                      </tr>
                      <tr className="text-slate-700 dark:text-slate-200">
                        <td className="py-2.5 pr-3 font-semibold">{t("allFeesLabel")}</td>
                        <td className="py-2.5 pr-3">{fmtCurrency(compareResult.offerA.totalAllInFees)}</td>
                        <td className="py-2.5">{fmtCurrency(compareResult.offerB.totalAllInFees)}</td>
                      </tr>
                      <tr className="text-slate-700 dark:text-slate-200">
                        <td className="py-2.5 pr-3 font-semibold">
                          {t("horizonCostLabel")} ({holdingHorizonYears} {t("yearsShort")})
                        </td>
                        <td className="py-2.5 pr-3 font-bold">{fmtCurrency(compareResult.offerA.horizonTotalCost)}</td>
                        <td className="py-2.5 font-bold">{fmtCurrency(compareResult.offerB.horizonTotalCost)}</td>
                      </tr>
                      <tr className="text-slate-700 dark:text-slate-200">
                        <td className="py-2.5 pr-3 font-semibold">{t("totalCost")}</td>
                        <td className="py-2.5 pr-3 font-bold">{fmtCurrency(compareResult.offerA.totalCostOfCredit)}</td>
                        <td className="py-2.5 font-bold">{fmtCurrency(compareResult.offerB.totalCostOfCredit)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {mode === "convert" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-5 dark:border-indigo-800/60 dark:bg-indigo-950/30">
                  <p className="text-xs font-bold uppercase text-indigo-700 dark:text-indigo-300">
                    {convDirection === "aprToApy" ? t("convertedApyLabel") : t("convertedAprLabel")}
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
                    {fmtPct(convResult.convertedRatePct, 3)}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {freqLabels[convFreq]}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("oneYearInterestLabel")}
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
                    {fmtCurrency(convResult.selectedOneYearInterest, 2)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {t("onBalanceLabel")} {fmtCurrency(convResult.referenceBalance)}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                  {t("compoundingTableTitle")}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">{t("compoundingFreqLabel")}</th>
                        <th className="py-2 pr-3 font-semibold">{t("colNominalApr")}</th>
                        <th className="py-2 pr-3 font-semibold">{t("colEffectiveApy")}</th>
                        <th className="py-2 font-semibold">{t("oneYearInterestLabel")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {convResult.rows.map((r) => (
                        <tr
                          key={r.freq}
                          className={`${
                            r.freq === convFreq
                              ? "bg-indigo-50/60 font-bold text-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-200"
                              : "text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          <td className="py-2.5 pr-3">{freqLabels[r.freq]}</td>
                          <td className="py-2.5 pr-3">{fmtPct(r.nominalAprPct, 3)}</td>
                          <td className="py-2.5 pr-3">{fmtPct(r.effectiveApyPct, 3)}</td>
                          <td className="py-2.5">{fmtCurrency(r.oneYearInterest, 2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
