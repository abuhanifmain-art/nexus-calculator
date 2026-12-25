"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  RefreshCw,
  Scale,
  Wallet,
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
  Calculator,
} from "lucide-react";
import type { CalculatorDef } from "@/lib/types";
import {
  CURRENCIES,
  REFI_PRESETS,
  calculateRateTermRefinance,
  compareRefinanceStructures,
  calculateCashOutRefinance,
  estimateRegionalClosingCosts,
  generateMortgageRefinanceCsv,
  type RefiMode,
  type CurrencyCode,
  type ClosingCostHandling,
  type RegionFeeRule,
  type RefiPreset,
} from "@/lib/utils/mortgageRefinanceEngine";

interface MortgageRefinanceCalculatorViewProps {
  calcDef?: CalculatorDef;
}

function toNum(v: string, fallback = 0): number {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

export function MortgageRefinanceCalculatorView({
  calcDef: _calcDef,
}: MortgageRefinanceCalculatorViewProps) {
  const t = useTranslations("MortgageRefinanceCalculator");
  const locale = useLocale();

  const initialPreset = useMemo<RefiPreset>(() => {
    const l = locale.toLowerCase();
    if (l.startsWith("es")) return REFI_PRESETS[1];
    if (l.startsWith("fr")) return REFI_PRESETS[2];
    if (l.startsWith("de")) return REFI_PRESETS[3];
    return REFI_PRESETS[0];
  }, [locale]);

  const [mode, setMode] = useState<RefiMode>("rateTerm");
  const [currency, setCurrency] = useState<CurrencyCode>(initialPreset.currency);
  const [regionRule, setRegionRule] = useState<RegionFeeRule>(initialPreset.regionRule);
  const [copied, setCopied] = useState(false);
  const [showAllYears, setShowAllYears] = useState(false);

  // Core Rate-and-Term inputs
  const [currentBalance, setCurrentBalance] = useState(String(initialPreset.currentBalance));
  const [oldRatePct, setOldRatePct] = useState(String(initialPreset.oldRatePct));
  const [remainingYears, setRemainingYears] = useState(String(initialPreset.remainingYears));
  const [remainingExtraMonths, setRemainingExtraMonths] = useState(
    String(initialPreset.remainingExtraMonths)
  );
  const [currentMonthlyPmi, setCurrentMonthlyPmi] = useState(
    String(initialPreset.currentMonthlyPmi)
  );
  const [dropPmiOnRefi, setDropPmiOnRefi] = useState<boolean>(initialPreset.dropPmiOnRefi);

  const [newRatePct, setNewRatePct] = useState(String(initialPreset.newRatePct));
  const [newTermYears, setNewTermYears] = useState(String(initialPreset.newTermYears));
  const [closingCosts, setClosingCosts] = useState(String(initialPreset.closingCosts));
  const [discountPointsPct, setDiscountPointsPct] = useState(
    String(initialPreset.discountPointsPct)
  );
  const [closingCostHandling, setClosingCostHandling] = useState<ClosingCostHandling>(
    initialPreset.closingCostHandling
  );
  const [holdingHorizonYears, setHoldingHorizonYears] = useState(
    String(initialPreset.holdingHorizonYears)
  );

  // Mode 2 comparator tweaks
  const [noCostRateBumpPct, setNoCostRateBumpPct] = useState("0.375");
  const [accel15RateDiscountPct, setAccel15RateDiscountPct] = useState("0.50");

  // Mode 3 cash-out & debt consolidation inputs
  const [homeValue, setHomeValue] = useState(String(initialPreset.homeValue));
  const [cashOutAmount, setCashOutAmount] = useState(String(initialPreset.cashOutAmount));
  const [consolidatingDebt, setConsolidatingDebt] = useState<boolean>(true);
  const [debtBalance, setDebtBalance] = useState(String(initialPreset.debtBalance));
  const [debtAprPct, setDebtAprPct] = useState(String(initialPreset.debtAprPct));
  const [debtMonthlyPayment, setDebtMonthlyPayment] = useState(
    String(initialPreset.debtMonthlyPayment)
  );

  // URL hydration once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    const m = p.get("m");
    if (m === "rateTerm" || m === "compare" || m === "cashOut") setMode(m);
    const cur = p.get("cur") as CurrencyCode | null;
    if (cur && cur in CURRENCIES) setCurrency(cur);
    if (p.get("bal") !== null) setCurrentBalance(p.get("bal")!);
    if (p.get("or") !== null) setOldRatePct(p.get("or")!);
    if (p.get("ry") !== null) setRemainingYears(p.get("ry")!);
    if (p.get("rm") !== null) setRemainingExtraMonths(p.get("rm")!);
    if (p.get("pmi") !== null) setCurrentMonthlyPmi(p.get("pmi")!);
    if (p.get("nr") !== null) setNewRatePct(p.get("nr")!);
    if (p.get("ny") !== null) setNewTermYears(p.get("ny")!);
    if (p.get("cc") !== null) setClosingCosts(p.get("cc")!);
    if (p.get("pts") !== null) setDiscountPointsPct(p.get("pts")!);
    const hdl = p.get("hdl");
    if (hdl === "upfront" || hdl === "rolledIn") setClosingCostHandling(hdl);
    if (p.get("hz") !== null) setHoldingHorizonYears(p.get("hz")!);
    if (p.get("hv") !== null) setHomeValue(p.get("hv")!);
    if (p.get("co") !== null) setCashOutAmount(p.get("co")!);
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

  const fmtSignedCurrency = useCallback(
    (val: number, decimals = 0) => {
      const sign = val > 0 ? "+" : "";
      return `${sign}${fmtCurrency(val, decimals)}`;
    },
    [fmtCurrency]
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

  const applyPreset = useCallback((preset: RefiPreset) => {
    setCurrency(preset.currency);
    setRegionRule(preset.regionRule);
    setCurrentBalance(String(preset.currentBalance));
    setHomeValue(String(preset.homeValue));
    setOldRatePct(String(preset.oldRatePct));
    setRemainingYears(String(preset.remainingYears));
    setRemainingExtraMonths(String(preset.remainingExtraMonths));
    setCurrentMonthlyPmi(String(preset.currentMonthlyPmi));
    setDropPmiOnRefi(preset.dropPmiOnRefi);
    setNewRatePct(String(preset.newRatePct));
    setNewTermYears(String(preset.newTermYears));
    setClosingCosts(String(preset.closingCosts));
    setDiscountPointsPct(String(preset.discountPointsPct));
    setClosingCostHandling(preset.closingCostHandling);
    setHoldingHorizonYears(String(preset.holdingHorizonYears));
    setCashOutAmount(String(preset.cashOutAmount));
    setDebtBalance(String(preset.debtBalance));
    setDebtAprPct(String(preset.debtAprPct));
    setDebtMonthlyPayment(String(preset.debtMonthlyPayment));
  }, []);

  const handleReset = useCallback(() => {
    applyPreset(initialPreset);
    setNoCostRateBumpPct("0.375");
    setAccel15RateDiscountPct("0.50");
    setConsolidatingDebt(true);
    setShowAllYears(false);
  }, [applyPreset, initialPreset]);

  const handleEstimateRegionalFees = useCallback(() => {
    const est = estimateRegionalClosingCosts(
      toNum(currentBalance, 300000),
      toNum(oldRatePct, 6),
      regionRule
    );
    setClosingCosts(String(est.estimatedTotal));
  }, [currentBalance, oldRatePct, regionRule]);

  const rateTermInput = useMemo(
    () => ({
      currentBalance: Math.max(1000, toNum(currentBalance, 350000)),
      oldRatePct: Math.max(0, toNum(oldRatePct, 7.0)),
      remainingYears: Math.max(1, toNum(remainingYears, 25)),
      remainingExtraMonths: Math.max(0, Math.min(11, toNum(remainingExtraMonths, 0))),
      currentMonthlyPmi: Math.max(0, toNum(currentMonthlyPmi, 0)),
      dropPmiOnRefi,
      newRatePct: Math.max(0, toNum(newRatePct, 5.75)),
      newTermYears: Math.max(1, toNum(newTermYears, 25)),
      closingCosts: Math.max(0, toNum(closingCosts, 7500)),
      discountPointsPct: Math.max(0, toNum(discountPointsPct, 0)),
      closingCostHandling,
      holdingHorizonYears: Math.max(1, toNum(holdingHorizonYears, 7)),
    }),
    [
      currentBalance,
      oldRatePct,
      remainingYears,
      remainingExtraMonths,
      currentMonthlyPmi,
      dropPmiOnRefi,
      newRatePct,
      newTermYears,
      closingCosts,
      discountPointsPct,
      closingCostHandling,
      holdingHorizonYears,
    ]
  );

  const refiResult = useMemo(
    () => calculateRateTermRefinance(rateTermInput),
    [rateTermInput]
  );

  const compareResult = useMemo(
    () =>
      compareRefinanceStructures(
        rateTermInput,
        Math.max(0, toNum(noCostRateBumpPct, 0.375)),
        Math.max(0, toNum(accel15RateDiscountPct, 0.5))
      ),
    [rateTermInput, noCostRateBumpPct, accel15RateDiscountPct]
  );

  const cashOutResult = useMemo(
    () =>
      calculateCashOutRefinance({
        currentBalance: rateTermInput.currentBalance,
        homeValue: Math.max(rateTermInput.currentBalance, toNum(homeValue, 480000)),
        oldRatePct: rateTermInput.oldRatePct,
        remainingYears: rateTermInput.remainingYears,
        newRatePct: rateTermInput.newRatePct,
        newTermYears: rateTermInput.newTermYears,
        cashOutAmount: Math.max(0, toNum(cashOutAmount, 35000)),
        closingCosts: rateTermInput.closingCosts,
        closingCostHandling,
        consolidatingDebt,
        debtBalance: Math.max(0, toNum(debtBalance, 35000)),
        debtAprPct: Math.max(0, toNum(debtAprPct, 21.99)),
        debtMonthlyPayment: Math.max(0, toNum(debtMonthlyPayment, 950)),
      }),
    [
      rateTermInput,
      homeValue,
      cashOutAmount,
      closingCostHandling,
      consolidatingDebt,
      debtBalance,
      debtAprPct,
      debtMonthlyPayment,
    ]
  );

  const regionalEstimatePreview = useMemo(
    () =>
      estimateRegionalClosingCosts(
        rateTermInput.currentBalance,
        rateTermInput.oldRatePct,
        regionRule
      ),
    [rateTermInput.currentBalance, rateTermInput.oldRatePct, regionRule]
  );

  const handleShare = useCallback(async () => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams();
    p.set("m", mode);
    p.set("cur", currency);
    p.set("bal", currentBalance);
    p.set("or", oldRatePct);
    p.set("ry", remainingYears);
    if (toNum(remainingExtraMonths, 0) > 0) p.set("rm", remainingExtraMonths);
    if (toNum(currentMonthlyPmi, 0) > 0) p.set("pmi", currentMonthlyPmi);
    p.set("nr", newRatePct);
    p.set("ny", newTermYears);
    p.set("cc", closingCosts);
    if (toNum(discountPointsPct, 0) > 0) p.set("pts", discountPointsPct);
    p.set("hdl", closingCostHandling);
    p.set("hz", holdingHorizonYears);
    if (mode === "cashOut") {
      p.set("hv", homeValue);
      p.set("co", cashOutAmount);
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
    currentBalance,
    oldRatePct,
    remainingYears,
    remainingExtraMonths,
    currentMonthlyPmi,
    newRatePct,
    newTermYears,
    closingCosts,
    discountPointsPct,
    closingCostHandling,
    holdingHorizonYears,
    homeValue,
    cashOutAmount,
  ]);

  const handleExportCsv = useCallback(() => {
    const csv = generateMortgageRefinanceCsv(refiResult, {
      year: t("csvYear"),
      month: t("csvMonth"),
      oldBalance: t("csvOldBalance"),
      newBalance: t("csvNewBalance"),
      oldCumOutlay: t("csvOldCumOutlay"),
      newCumOutlay: t("csvNewCumOutlay"),
      cumCashFlowSavings: t("csvCumCashFlow"),
      equityAdvantage: t("csvEquityAdv"),
      cumNetWorthSavings: t("csvCumNetWorth"),
    });
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mortgage-refinance-${currency.toLowerCase()}-2026.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [refiResult, currency, t]);

  const formatBreakEven = useCallback(
    (months: number | null) => {
      if (months === null) return t("neverLabel");
      if (months <= 1 && refiResult.totalClosingFees === 0) return t("immediateLabel");
      const yrs = Math.floor(months / 12);
      const rem = months % 12;
      if (yrs === 0) return `${months} ${t("monthsUnit")}`;
      if (rem === 0) return `${months} ${t("monthsUnit")} (${yrs} ${t("yearsUnit")})`;
      return `${months} ${t("monthsUnit")} (${yrs}${t("yearsUnit").charAt(0)} ${rem}m)`;
    },
    [refiResult.totalClosingFees, t]
  );

  // ─── SVG Chart 1 Geometry: Cumulative Net-Worth vs Cash-Flow Break-Even Curve ───
  const chart1Data = useMemo(() => {
    const pts = refiResult.yearlySeries;
    const W = 680;
    const H = 260;
    const padL = 74;
    const padR = 24;
    const padT = 22;
    const padB = 36;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const maxYear = Math.max(1, pts[pts.length - 1]?.year ?? 1);
    const allVals = pts.flatMap((p) => [p.cumNetWorthSavings, p.cumCashFlowSavings, 0]);
    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);
    const span = Math.max(1000, rawMax - rawMin);
    const yMin = rawMin - span * 0.08;
    const yMax = rawMax + span * 0.08;

    const xOf = (yr: number) => padL + (yr / maxYear) * innerW;
    const yOf = (v: number) => padT + ((yMax - v) / (yMax - yMin)) * innerH;

    const netWorthPath = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${xOf(p.year).toFixed(1)},${yOf(p.cumNetWorthSavings).toFixed(1)}`)
      .join(" ");
    const cashFlowPath = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${xOf(p.year).toFixed(1)},${yOf(p.cumCashFlowSavings).toFixed(1)}`)
      .join(" ");

    const zeroY = yOf(0);
    const horizonX = xOf(Math.min(maxYear, refiResult.horizonMonths / 12));
    const nwBeX =
      refiResult.netWorthBreakEvenMonth !== null
        ? xOf(Math.min(maxYear, refiResult.netWorthBreakEvenMonth / 12))
        : null;

    const yTicks = [yMin, yMin + (yMax - yMin) * 0.33, yMin + (yMax - yMin) * 0.66, yMax];
    const xTicks: number[] = [];
    const step = maxYear <= 10 ? 2 : maxYear <= 20 ? 4 : 5;
    for (let y = 0; y <= maxYear; y += step) xTicks.push(y);
    if (xTicks[xTicks.length - 1] !== Math.round(maxYear)) xTicks.push(Math.round(maxYear));

    return { W, H, padL, padR, padT, padB, netWorthPath, cashFlowPath, zeroY, horizonX, nwBeX, yTicks, xTicks, xOf, yOf };
  }, [refiResult]);

  // ─── SVG Chart 2 Geometry: Old vs New Total Lifetime Outlay Breakdown ───
  const chart2Data = useMemo(() => {
    const oldPmiTotal = Math.max(0, refiResult.oldTotalRemainingCost - refiResult.currentBalance - refiResult.oldRemainingInterest);
    const newPmiTotal = Math.max(
      0,
      refiResult.newTotalLifetimeCost - refiResult.currentBalance - refiResult.newTotalInterest - refiResult.totalClosingFees
    );
    const oldTotal = refiResult.oldTotalRemainingCost;
    const newTotal = refiResult.newTotalLifetimeCost;
    const maxTotal = Math.max(1, oldTotal, newTotal);
    return { oldPmiTotal, newPmiTotal, oldTotal, newTotal, maxTotal };
  }, [refiResult]);

  const verdictStyle = useMemo(() => {
    switch (refiResult.verdict) {
      case "strong":
        return {
          wrap: "border-emerald-200 bg-emerald-50/90 dark:border-emerald-800/60 dark:bg-emerald-950/30",
          iconColor: "text-emerald-600 dark:text-emerald-400",
          title: t("verdictStrongTitle"),
          body: t("verdictStrongBody"),
          Icon: CheckCircle2,
        };
      case "trap":
        return {
          wrap: "border-rose-200 bg-rose-50/90 dark:border-rose-800/60 dark:bg-rose-950/30",
          iconColor: "text-rose-600 dark:text-rose-400",
          title: t("verdictTrapTitle"),
          body: t("verdictTrapBody"),
          Icon: AlertTriangle,
        };
      case "caution":
        return {
          wrap: "border-amber-200 bg-amber-50/90 dark:border-amber-800/60 dark:bg-amber-950/30",
          iconColor: "text-amber-600 dark:text-amber-400",
          title: t("verdictCautionTitle"),
          body: t("verdictCautionBody"),
          Icon: Info,
        };
      default:
        return {
          wrap: "border-rose-200 bg-rose-50/90 dark:border-rose-800/60 dark:bg-rose-950/30",
          iconColor: "text-rose-600 dark:text-rose-400",
          title: t("verdictUnfavorableTitle"),
          body: t("verdictUnfavorableBody"),
          Icon: AlertTriangle,
        };
    }
  }, [refiResult.verdict, t]);

  const visibleRows = useMemo(() => {
    if (showAllYears || refiResult.yearlySeries.length <= 8) return refiResult.yearlySeries;
    return [
      ...refiResult.yearlySeries.slice(0, 6),
      refiResult.yearlySeries[refiResult.yearlySeries.length - 1],
    ];
  }, [refiResult.yearlySeries, showAllYears]);

  const scenarioLabels: Record<string, string> = {
    matched: t("scenarioMatched"),
    reset30: t("scenarioReset30"),
    accel15: t("scenarioAccel15"),
    noCost: t("scenarioNoCost"),
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Toolbar: Mode Tabs + Currency + Actions */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* 3 Modes */}
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
            {(
              [
                { id: "rateTerm" as const, label: t("modeRateTerm"), Icon: RefreshCw },
                { id: "compare" as const, label: t("modeCompare"), Icon: Scale },
                { id: "cashOut" as const, label: t("modeCashOut"), Icon: Wallet },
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

          {/* Right Controls: Currency + Share + CSV + Reset */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="refi-currency">
              {t("currencyLabel")}
            </label>
            <select
              id="refi-currency"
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

        {/* Regional Presets Row */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            {t("presetsLabel")}:
          </span>
          {(
            [
              { preset: REFI_PRESETS[0], label: t("presetUs") },
              { preset: REFI_PRESETS[1], label: t("presetEs") },
              { preset: REFI_PRESETS[2], label: t("presetFr") },
              { preset: REFI_PRESETS[3], label: t("presetDe") },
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

      {/* Main Responsive Grid: Left Inputs / Right Live Dashboard */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Inputs */}
        <div className="space-y-4 lg:col-span-5">
          {/* Card A: Current Mortgage */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              {t("currentLoanTitle")}
            </h2>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("currentBalance")} ({CURRENCIES[currency].symbol})
                </label>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  value={currentBalance}
                  onChange={(e) => setCurrentBalance(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("oldRate")} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.05}
                  value={oldRatePct}
                  onChange={(e) => setOldRatePct(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("remainingYears")}
                </label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  step={1}
                  value={remainingYears}
                  onChange={(e) => setRemainingYears(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("remainingExtraMonths")}
                </label>
                <input
                  type="number"
                  min={0}
                  max={11}
                  step={1}
                  value={remainingExtraMonths}
                  onChange={(e) => setRemainingExtraMonths(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("currentMonthlyPmi")} ({CURRENCIES[currency].symbol})
                </label>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={currentMonthlyPmi}
                  onChange={(e) => setCurrentMonthlyPmi(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={dropPmiOnRefi}
                    onChange={(e) => setDropPmiOnRefi(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>{t("dropPmiToggle")}</span>
                </label>
              </div>
            </div>
          </div>

          {/* Card B: New Refinance Offer & Closing Costs */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              {t("newOfferTitle")}
            </h2>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("newRate")} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.05}
                  value={newRatePct}
                  onChange={(e) => setNewRatePct(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("newTermYears")}
                </label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  step={1}
                  value={newTermYears}
                  onChange={(e) => setNewTermYears(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("closingCosts")} ({CURRENCIES[currency].symbol})
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={closingCosts}
                  onChange={(e) => setClosingCosts(e.target.value)}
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
                  max={6}
                  step={0.25}
                  value={discountPointsPct}
                  onChange={(e) => setDiscountPointsPct(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            {/* Regional Fee Estimator Bar */}
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-700/70 dark:bg-slate-800/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <select
                  value={regionRule}
                  onChange={(e) => setRegionRule(e.target.value as RegionFeeRule)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <option value="us">{t("regionUs")}</option>
                  <option value="es">{t("regionEs")}</option>
                  <option value="fr">{t("regionFr")}</option>
                  <option value="de">{t("regionDe")}</option>
                </select>
                <button
                  type="button"
                  onClick={handleEstimateRegionalFees}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-indigo-700"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  <span>
                    {t("estimateFeesBtn")} ({fmtCurrency(regionalEstimatePreview.estimatedTotal)})
                  </span>
                </button>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {t("feeEstimateNote")}
              </p>
            </div>

            {/* Closing Cost Handling & Holding Horizon */}
            <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div>
                <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("closingHandlingLabel")}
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
                      onClick={() => setClosingCostHandling(id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        closingCostHandling === id
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-300"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span>{t("holdingHorizon")}</span>
                  <span className="text-indigo-600 dark:text-indigo-400">
                    {holdingHorizonYears} {t("yearsUnit")}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={30}
                  step={1}
                  value={Math.min(30, Math.max(1, toNum(holdingHorizonYears, 7)))}
                  onChange={(e) => setHoldingHorizonYears(e.target.value)}
                  className="h-2 w-full cursor-pointer accent-indigo-600"
                />
              </div>
            </div>
          </div>

          {/* Conditional Mode 2 / Mode 3 Extra Controls */}
          {mode === "compare" && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                {t("compareSettingsTitle")}
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("noCostRateBump")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={2}
                    step={0.125}
                    value={noCostRateBumpPct}
                    onChange={(e) => setNoCostRateBumpPct(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("accel15RateDiscount")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={2}
                    step={0.125}
                    value={accel15RateDiscountPct}
                    onChange={(e) => setAccel15RateDiscountPct(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {mode === "cashOut" && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                {t("cashOutInputsTitle")}
              </h2>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("homeValue")} ({CURRENCIES[currency].symbol})
                  </label>
                  <input
                    type="number"
                    min={10000}
                    step={5000}
                    value={homeValue}
                    onChange={(e) => setHomeValue(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                {!consolidatingDebt && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("cashOutAmount")} ({CURRENCIES[currency].symbol})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={cashOutAmount}
                      onChange={(e) => setCashOutAmount(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                )}
              </div>

              <label className="mt-3.5 flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={consolidatingDebt}
                  onChange={(e) => setConsolidatingDebt(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>{t("consolidateDebtToggle")}</span>
              </label>

              {consolidatingDebt && (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("debtBalance")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={debtBalance}
                      onChange={(e) => setDebtBalance(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("debtApr")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={45}
                      step={0.25}
                      value={debtAprPct}
                      onChange={(e) => setDebtAprPct(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("debtMonthlyPayment")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={25}
                      value={debtMonthlyPayment}
                      onChange={(e) => setDebtMonthlyPayment(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Live Results, Visuals & Tables */}
        <div className="space-y-5 lg:col-span-7">
          {mode === "rateTerm" && (
            <>
              {/* Verdict Banner */}
              <div className={`flex items-start gap-3 rounded-2xl border p-4 ${verdictStyle.wrap}`}>
                <verdictStyle.Icon className={`mt-0.5 h-5 w-5 shrink-0 ${verdictStyle.iconColor}`} />
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="font-bold text-slate-900 dark:text-white">{verdictStyle.title}</p>
                  <p className="leading-relaxed text-slate-700 dark:text-slate-300">{verdictStyle.body}</p>
                  {refiResult.isTermReset && refiResult.termResetExtraInterest > 100 && (
                    <p className="pt-1 font-medium text-rose-700 dark:text-rose-300">
                      {t("termResetAlert")}: +{fmtCurrency(refiResult.termResetExtraInterest)}
                    </p>
                  )}
                  {refiResult.rolledInExtraInterest > 50 && (
                    <p className="font-medium text-amber-800 dark:text-amber-300">
                      {t("rolledInAlert")}: +{fmtCurrency(refiResult.rolledInExtraInterest)}
                    </p>
                  )}
                </div>
              </div>

              {/* 4 Primary KPI Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-3.5 dark:border-indigo-800/60 dark:bg-indigo-950/30">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                    {t("kpiMonthlySavings")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                    {fmtSignedCurrency(refiResult.monthlySavings, 2)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {fmtCurrency(refiResult.newMonthlyTotal, 2)} vs {fmtCurrency(refiResult.oldMonthlyTotal, 2)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {t("kpiCashFlowBreakEven")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                    {formatBreakEven(refiResult.cashFlowBreakEvenMonth)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {t("kpiUpfrontCash")}: {fmtCurrency(refiResult.upfrontCashRequired)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {t("kpiNetWorthBreakEven")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-emerald-700 dark:text-emerald-400 sm:text-xl">
                    {formatBreakEven(refiResult.netWorthBreakEvenMonth)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {t("kpiEffectiveApr")}: {fmtPct(refiResult.effectiveNewAprPct)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {t("kpiLifetimeSavings")}
                  </p>
                  <p
                    className={`mt-1 text-lg font-extrabold sm:text-xl ${
                      refiResult.netLifetimeSavings >= 0
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {fmtSignedCurrency(refiResult.netLifetimeSavings)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {t("kpiHorizonWealth")} ({holdingHorizonYears}{t("yearsUnit").charAt(0)}):{" "}
                    {fmtSignedCurrency(refiResult.horizonNetWorthSavings)}
                  </p>
                </div>
              </div>

              {/* Holding Horizon Breakdown Strip */}
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("cashFlowDiffLabel")} ({holdingHorizonYears} {t("yearsUnit")})
                  </p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {fmtSignedCurrency(refiResult.horizonCashFlowSavings)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("equityDiffLabel")} ({holdingHorizonYears} {t("yearsUnit")})
                  </p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {fmtSignedCurrency(refiResult.horizonEquityAdvantage)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("horizonSummaryLabel")} ({holdingHorizonYears} {t("yearsUnit")})
                  </p>
                  <p
                    className={`text-base font-extrabold ${
                      refiResult.horizonNetWorthSavings >= 0
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {fmtSignedCurrency(refiResult.horizonNetWorthSavings)}
                  </p>
                </div>
              </div>

              {/* SVG Chart 1: Break-Even & Cumulative Net-Worth Trajectory */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                      <LineChart className="h-4 w-4 text-indigo-500" />
                      {t("chart1Title")}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t("chart1Subtitle")}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      {t("legendNetWorth")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                      {t("legendCashFlow")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      {t("legendHorizon")}
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chart1Data.W} ${chart1Data.H}`}
                    className="h-auto w-full min-w-[460px]"
                    role="img"
                    aria-label={t("chart1Title")}
                  >
                    {/* Horizontal grid & Y labels */}
                    {chart1Data.yTicks.map((val, idx) => {
                      const y = chart1Data.yOf(val);
                      return (
                        <g key={idx}>
                          <line
                            x1={chart1Data.padL}
                            x2={chart1Data.W - chart1Data.padR}
                            y1={y}
                            y2={y}
                            stroke="currentColor"
                            className="text-slate-200 dark:text-slate-800"
                            strokeDasharray="3 3"
                          />
                          <text
                            x={chart1Data.padL - 8}
                            y={y + 4}
                            textAnchor="end"
                            className="fill-slate-500 text-[10px] dark:fill-slate-400"
                          >
                            {fmtCurrency(val)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Zero break-even baseline */}
                    <line
                      x1={chart1Data.padL}
                      x2={chart1Data.W - chart1Data.padR}
                      y1={chart1Data.zeroY}
                      y2={chart1Data.zeroY}
                      stroke="#64748b"
                      strokeWidth={1.25}
                    />
                    <text
                      x={chart1Data.W - chart1Data.padR - 4}
                      y={chart1Data.zeroY - 5}
                      textAnchor="end"
                      className="fill-slate-500 text-[10px] font-semibold dark:fill-slate-400"
                    >
                      {t("zeroLineLabel")}
                    </text>

                    {/* Holding Horizon marker */}
                    <line
                      x1={chart1Data.horizonX}
                      x2={chart1Data.horizonX}
                      y1={chart1Data.padT}
                      y2={chart1Data.H - chart1Data.padB}
                      stroke="#f59e0b"
                      strokeWidth={1.5}
                      strokeDasharray="4 3"
                    />

                    {/* Curves */}
                    <path
                      d={chart1Data.cashFlowPath}
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth={2.2}
                      strokeDasharray="6 3"
                    />
                    <path
                      d={chart1Data.netWorthPath}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth={2.8}
                    />

                    {/* Net-Worth Break-Even Dot */}
                    {chart1Data.nwBeX !== null && (
                      <circle
                        cx={chart1Data.nwBeX}
                        cy={chart1Data.zeroY}
                        r={5}
                        fill="#10b981"
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                    )}

                    {/* X Axis ticks */}
                    {chart1Data.xTicks.map((yr, idx) => (
                      <text
                        key={idx}
                        x={chart1Data.xOf(yr)}
                        y={chart1Data.H - 12}
                        textAnchor="middle"
                        className="fill-slate-500 text-[10px] dark:fill-slate-400"
                      >
                        {t("yearAxisPrefix")}
                        {yr}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              {/* SVG Chart 2: Old vs New Total Lifetime Cost Composition */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                      <BarChart3 className="h-4 w-4 text-indigo-500" />
                      {t("chart2Title")}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t("chart2Subtitle")}</p>
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
                      {t("barPrincipal")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
                      {t("barInterest")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                      {t("barFees")}
                    </span>
                    {chart2Data.oldPmiTotal > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2.5 w-2.5 rounded-sm bg-purple-500" />
                        {t("barPmi")}
                      </span>
                    )}
                  </div>
                </div>

                <svg
                  viewBox="0 0 640 132"
                  className="h-auto w-full"
                  role="img"
                  aria-label={t("chart2Title")}
                >
                  {[
                    {
                      label: t("oldLoanLabel"),
                      total: chart2Data.oldTotal,
                      principal: refiResult.currentBalance,
                      interest: refiResult.oldRemainingInterest,
                      fees: 0,
                      pmi: chart2Data.oldPmiTotal,
                      y: 16,
                    },
                    {
                      label: t("newRefiLabel"),
                      total: chart2Data.newTotal,
                      principal: refiResult.currentBalance,
                      interest: refiResult.newTotalInterest,
                      fees: refiResult.totalClosingFees,
                      pmi: chart2Data.newPmiTotal,
                      y: 74,
                    },
                  ].map((row) => {
                    const barX = 128;
                    const barMaxW = 395;
                    const pW = (row.principal / chart2Data.maxTotal) * barMaxW;
                    const iW = (row.interest / chart2Data.maxTotal) * barMaxW;
                    const fW = (row.fees / chart2Data.maxTotal) * barMaxW;
                    const mW = (row.pmi / chart2Data.maxTotal) * barMaxW;
                    return (
                      <g key={row.label}>
                        <text
                          x={barX - 10}
                          y={row.y + 22}
                          textAnchor="end"
                          className="fill-slate-700 text-xs font-semibold dark:fill-slate-200"
                        >
                          {row.label}
                        </text>
                        <rect x={barX} y={row.y + 4} width={Math.max(1, pW)} height={28} rx={4} fill="#6366f1" />
                        <rect x={barX + pW} y={row.y + 4} width={Math.max(0, iW)} height={28} fill="#f43f5e" />
                        {fW > 0 && <rect x={barX + pW + iW} y={row.y + 4} width={Math.max(2, fW)} height={28} fill="#f59e0b" />}
                        {mW > 0 && (
                          <rect
                            x={barX + pW + iW + fW}
                            y={row.y + 4}
                            width={Math.max(2, mW)}
                            height={28}
                            rx={3}
                            fill="#a855f7"
                          />
                        )}
                        <text
                          x={barX + pW + iW + fW + mW + 8}
                          y={row.y + 22}
                          className="fill-slate-800 text-xs font-bold dark:fill-slate-100"
                        >
                          {fmtCurrency(row.total)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Year-by-Year Schedule Table */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t("scheduleTitle")}</h3>
                  {refiResult.yearlySeries.length > 8 && (
                    <button
                      type="button"
                      onClick={() => setShowAllYears((v) => !v)}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {showAllYears ? t("showSummarySchedule") : t("showFullSchedule")}
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">{t("csvYear")}</th>
                        <th className="py-2 pr-3 font-semibold">{t("csvOldBalance")}</th>
                        <th className="py-2 pr-3 font-semibold">{t("csvNewBalance")}</th>
                        <th className="py-2 pr-3 font-semibold">{t("csvCumCashFlow")}</th>
                        <th className="py-2 font-semibold">{t("csvCumNetWorth")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {visibleRows.map((row) => (
                        <tr key={row.month} className="text-slate-700 dark:text-slate-200">
                          <td className="py-2 pr-3 font-semibold">
                            {t("yearAxisPrefix")}
                            {row.year}
                          </td>
                          <td className="py-2 pr-3">{fmtCurrency(row.oldBalance)}</td>
                          <td className="py-2 pr-3">{fmtCurrency(row.newBalance)}</td>
                          <td className="py-2 pr-3">{fmtSignedCurrency(row.cumCashFlowSavings)}</td>
                          <td
                            className={`py-2 font-bold ${
                              row.cumNetWorthSavings >= 0
                                ? "text-emerald-700 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {fmtSignedCurrency(row.cumNetWorthSavings)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {mode === "compare" && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
              <div className="mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {t("compareMatrixTitle")}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t("compareMatrixSubtitle")}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-2.5 pr-3 font-semibold">{t("colScenario")}</th>
                      <th className="py-2.5 pr-3 font-semibold">{t("colRateTerm")}</th>
                      <th className="py-2.5 pr-3 font-semibold">{t("colMonthlyPmt")}</th>
                      <th className="py-2.5 pr-3 font-semibold">{t("colMonthlySave")}</th>
                      <th className="py-2.5 pr-3 font-semibold">{t("colNetWorthBe")}</th>
                      <th className="py-2.5 pr-3 font-semibold">
                        {t("colHorizonGain")} ({holdingHorizonYears}{t("yearsUnit").charAt(0)})
                      </th>
                      <th className="py-2.5 font-semibold">{t("colLifetimeNet")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {compareResult.scenarios.map((s) => (
                      <tr key={s.id} className="text-slate-700 dark:text-slate-200">
                        <td className="py-3 pr-3 font-bold">
                          <div className="flex flex-col gap-1">
                            <span>{scenarioLabels[s.id]}</span>
                            <div className="flex flex-wrap gap-1">
                              {compareResult.bestForHorizonId === s.id && (
                                <span className="inline-block rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                                  {t("bestHorizonBadge")}
                                </span>
                              )}
                              {compareResult.bestForLifetimeId === s.id && (
                                <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                  {t("bestLifetimeBadge")}
                                </span>
                              )}
                              {s.isTermResetTrap && (
                                <span className="inline-block rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                                  {t("trapBadge")}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-3">
                          {fmtPct(s.newRatePct)} / {(s.newMonths / 12).toFixed(0)} {t("yearsUnit")}
                        </td>
                        <td className="py-3 pr-3 font-semibold">{fmtCurrency(s.newMonthlyTotal, 2)}</td>
                        <td
                          className={`py-3 pr-3 font-semibold ${
                            s.monthlySavings >= 0
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-amber-700 dark:text-amber-400"
                          }`}
                        >
                          {fmtSignedCurrency(s.monthlySavings, 2)}
                        </td>
                        <td className="py-3 pr-3">{formatBreakEven(s.netWorthBreakEvenMonth)}</td>
                        <td
                          className={`py-3 pr-3 font-bold ${
                            s.horizonNetWorthSavings >= 0
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {fmtSignedCurrency(s.horizonNetWorthSavings)}
                        </td>
                        <td
                          className={`py-3 font-bold ${
                            s.netLifetimeSavings >= 0
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {fmtSignedCurrency(s.netLifetimeSavings)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {mode === "cashOut" && (
            <div className="space-y-4">
              {cashOutResult.exceeds80Ltv && (
                <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 dark:border-rose-800/60 dark:bg-rose-950/30">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                  <div className="text-xs sm:text-sm">
                    <p className="font-bold text-rose-900 dark:text-rose-200">{t("ltvWarningTitle")}</p>
                    <p className="mt-0.5 text-rose-800 dark:text-rose-300">
                      {t("ltvWarningBody")} ({fmtCurrency(cashOutResult.max80LtvCashOut)})
                    </p>
                  </div>
                </div>
              )}

              {cashOutResult.debtPaymentTooLow && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-300">
                  {t("debtTooLowWarning")}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-4 dark:border-indigo-800/60 dark:bg-indigo-950/30">
                  <p className="text-[11px] font-semibold uppercase text-indigo-700 dark:text-indigo-300">
                    {t("monthlyCashFlowChange")}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                    {fmtSignedCurrency(cashOutResult.monthlyCashFlowSavings, 2)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {fmtCurrency(cashOutResult.newMortgagePI, 2)} vs {fmtCurrency(cashOutResult.combinedOldMonthly, 2)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t("newLtv")}
                  </p>
                  <p
                    className={`mt-1 text-xl font-extrabold ${
                      cashOutResult.exceeds80Ltv
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    {fmtPct(cashOutResult.newLtvPct, 1)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {t("currentLtv")}: {fmtPct(cashOutResult.currentLtvPct, 1)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t("netInterestImpact")}
                  </p>
                  <p
                    className={`mt-1 text-xl font-extrabold ${
                      cashOutResult.netInterestDifference >= 0
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {fmtSignedCurrency(cashOutResult.netInterestDifference)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {t("blendedOldApr")}: {fmtPct(cashOutResult.blendedOldAprPct)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("max80CashOut")}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {fmtCurrency(cashOutResult.max80LtvCashOut)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("remainingEquity")}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {fmtCurrency(cashOutResult.remainingEquity)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("netCashProceeds")}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {fmtCurrency(cashOutResult.netCashProceedsToBorrower)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("debtPayoffHorizon")}
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                    {cashOutResult.debtPayoffMonths !== null
                      ? `${cashOutResult.debtPayoffMonths} ${t("monthsUnit")}`
                      : "—"}
                  </p>
                </div>
              </div>

              <p className="rounded-xl border border-slate-200/70 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                {t("consolidationNote")}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
