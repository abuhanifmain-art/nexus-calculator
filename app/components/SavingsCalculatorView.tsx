"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  CompoundFrequency,
  ContributionFrequency,
  ContributionTiming,
  GoalPlannerMode,
  OneTimeDeposit,
  SavingsInputs,
  buildSavingsCsv,
  calculateRateBenchmarks,
  calculateSavingsGoal,
  calculateSavingsProjection,
  compareSavingsScenarios,
} from "@/lib/utils/savingsEngine";

interface SavingsCalculatorViewProps {
  calcDef?: CalculatorDef;
  locale?: string;
}

type SavingsTab = "growth" | "goal" | "compare";
type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD" | "CHF";

const CURRENCY_META: Record<CurrencyCode, { symbol: string; suffix?: boolean }> = {
  USD: { symbol: "$" },
  EUR: { symbol: "€" },
  GBP: { symbol: "£" },
  CAD: { symbol: "C$" },
  CHF: { symbol: "CHF " },
};

function defaultInitialPresetForLocale(locale: string) {
  if (locale === "es") {
    return {
      currency: "EUR" as CurrencyCode,
      initialDeposit: 10000,
      contributionAmount: 300,
      annualInterestRatePct: 4.8,
      years: 15,
      inflationRatePct: 2.5,
      taxRatePct: 0,
      annualTaxFreeAllowance: 0,
    };
  }
  if (locale === "fr") {
    return {
      currency: "EUR" as CurrencyCode,
      initialDeposit: 5000,
      contributionAmount: 250,
      annualInterestRatePct: 4.8,
      years: 15,
      inflationRatePct: 2.2,
      taxRatePct: 0,
      annualTaxFreeAllowance: 0,
    };
  }
  if (locale === "de") {
    return {
      currency: "EUR" as CurrencyCode,
      initialDeposit: 5000,
      contributionAmount: 250,
      annualInterestRatePct: 4.8,
      years: 15,
      inflationRatePct: 2.0,
      taxRatePct: 0,
      annualTaxFreeAllowance: 1000,
    };
  }
  return {
    currency: "USD" as CurrencyCode,
    initialDeposit: 5000,
    contributionAmount: 200,
    annualInterestRatePct: 6.0,
    years: 10,
    inflationRatePct: 2.5,
    taxRatePct: 0,
    annualTaxFreeAllowance: 0,
  };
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
  const abs = Math.abs(val);
  const sign = val < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(1)}k`;
  return `${sign}${symbol}${Math.round(abs)}`;
}

export function SavingsCalculatorView(_props: SavingsCalculatorViewProps) {
  const t = useTranslations("SavingsCalculator");
  const locale = useLocale();
  const initialDefaults = useMemo(() => defaultInitialPresetForLocale(locale), [locale]);

  const [tab, setTab] = useState<SavingsTab>("growth");
  const [currency, setCurrency] = useState<CurrencyCode>(initialDefaults.currency);

  // Core Mode 1 inputs
  const [initialDeposit, setInitialDeposit] = useState<number>(initialDefaults.initialDeposit);
  const [contributionAmount, setContributionAmount] = useState<number>(
    initialDefaults.contributionAmount
  );
  const [contributionFrequency, setContributionFrequency] =
    useState<ContributionFrequency>("monthly");
  const [contributionTiming, setContributionTiming] = useState<ContributionTiming>("end");
  const [annualInterestRatePct, setAnnualInterestRatePct] = useState<number>(
    initialDefaults.annualInterestRatePct
  );
  const [compoundFrequency, setCompoundFrequency] = useState<CompoundFrequency>(12);
  const [years, setYears] = useState<number>(initialDefaults.years);
  const [inflationRatePct, setInflationRatePct] = useState<number>(
    initialDefaults.inflationRatePct
  );

  // Advanced options (Tax, Allowance, Escalation, Variable Rate, One-Time Deposits)
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [taxRatePct, setTaxRatePct] = useState<number>(initialDefaults.taxRatePct);
  const [annualTaxFreeAllowance, setAnnualTaxFreeAllowance] = useState<number>(
    initialDefaults.annualTaxFreeAllowance
  );
  const [annualContributionIncreasePct, setAnnualContributionIncreasePct] = useState<number>(0);
  const [variableRateEnabled, setVariableRateEnabled] = useState<boolean>(false);
  const [variableRateAfterYears, setVariableRateAfterYears] = useState<number>(5);
  const [variableRatePct, setVariableRatePct] = useState<number>(7.0);
  const [oneTimeDeposits, setOneTimeDeposits] = useState<OneTimeDeposit[]>([]);
  const [draftExtraYear, setDraftExtraYear] = useState<number>(3);
  const [draftExtraAmount, setDraftExtraAmount] = useState<number>(2000);

  // Schedule expansion & UI status
  const [showAllSchedule, setShowAllSchedule] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Mode 2 Goal Planner inputs
  const [goalMode, setGoalMode] = useState<GoalPlannerMode>("requiredContribution");
  const [targetGoalAmount, setTargetGoalAmount] = useState<number>(100000);
  const [goalTimeframeYears, setGoalTimeframeYears] = useState<number>(15);
  const [goalRecurringInput, setGoalRecurringInput] = useState<number>(350);

  // Mode 3 Scenario B inputs (Scenario A mirrors Mode 1)
  const [compBInitial, setCompBInitial] = useState<number>(initialDefaults.initialDeposit);
  const [compBContrib, setCompBContrib] = useState<number>(
    initialDefaults.contributionAmount + 100
  );
  const [compBRate, setCompBRate] = useState<number>(
    Number((initialDefaults.annualInterestRatePct + 1.5).toFixed(2))
  );
  const [compBYears, setCompBYears] = useState<number>(initialDefaults.years);

  // URL Query Hydration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qTab = params.get("mode");
    if (qTab === "growth" || qTab === "goal" || qTab === "compare") setTab(qTab);
    const qCur = params.get("currency")?.toUpperCase();
    if (qCur === "USD" || qCur === "EUR" || qCur === "GBP" || qCur === "CAD" || qCur === "CHF") {
      setCurrency(qCur);
    }
    const num = (key: string) => {
      const raw = params.get(key);
      if (raw === null || raw.trim() === "") return null;
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : null;
    };
    const qInit = num("initial");
    if (qInit !== null && qInit >= 0) setInitialDeposit(qInit);
    const qContrib = num("contrib");
    if (qContrib !== null && qContrib >= 0) setContributionAmount(qContrib);
    const qRate = num("rate");
    if (qRate !== null && qRate >= 0 && qRate <= 100) setAnnualInterestRatePct(qRate);
    const qYears = num("years");
    if (qYears !== null && qYears >= 1 && qYears <= 80) setYears(Math.round(qYears));
    const qInfl = num("inflation");
    if (qInfl !== null && qInfl >= 0 && qInfl <= 30) setInflationRatePct(qInfl);
    const qTax = num("tax");
    if (qTax !== null && qTax >= 0 && qTax <= 60) {
      setTaxRatePct(qTax);
      if (qTax > 0) setShowAdvanced(true);
    }
    const qAllow = num("allowance");
    if (qAllow !== null && qAllow >= 0) {
      setAnnualTaxFreeAllowance(qAllow);
      if (qAllow > 0) setShowAdvanced(true);
    }
    const qTarget = num("target");
    if (qTarget !== null && qTarget >= 0) setTargetGoalAmount(qTarget);
    const qFreq = params.get("freq");
    if (
      qFreq === "weekly" ||
      qFreq === "biweekly" ||
      qFreq === "semi-monthly" ||
      qFreq === "monthly" ||
      qFreq === "quarterly" ||
      qFreq === "annually"
    ) {
      setContributionFrequency(qFreq);
    }
    const qTiming = params.get("timing");
    if (qTiming === "end" || qTiming === "beginning") setContributionTiming(qTiming);
    const qComp = num("comp");
    if (qComp === 1 || qComp === 4 || qComp === 12 || qComp === 365) {
      setCompoundFrequency(qComp);
    }
  }, []);

  const symbol = CURRENCY_META[currency].symbol;

  const mainInputs: SavingsInputs = useMemo(
    () => ({
      initialDeposit,
      contributionAmount,
      contributionFrequency,
      contributionTiming,
      annualInterestRatePct,
      compoundFrequency,
      years,
      inflationRatePct,
      taxRatePct,
      annualTaxFreeAllowance,
      annualContributionIncreasePct,
      variableRateEnabled,
      variableRateAfterYears,
      variableRatePct,
      oneTimeDeposits,
    }),
    [
      initialDeposit,
      contributionAmount,
      contributionFrequency,
      contributionTiming,
      annualInterestRatePct,
      compoundFrequency,
      years,
      inflationRatePct,
      taxRatePct,
      annualTaxFreeAllowance,
      annualContributionIncreasePct,
      variableRateEnabled,
      variableRateAfterYears,
      variableRatePct,
      oneTimeDeposits,
    ]
  );

  const projection = useMemo(() => calculateSavingsProjection(mainInputs), [mainInputs]);

  const benchmarks = useMemo(
    () => calculateRateBenchmarks(mainInputs, [2.5, 4.0, 7.0, 10.0]),
    [mainInputs]
  );

  const goalResult = useMemo(
    () =>
      calculateSavingsGoal({
        goalMode,
        targetGoalAmount,
        initialDeposit,
        goalTimeframeYears,
        recurringContribution: goalRecurringInput,
        contributionFrequency,
        contributionTiming,
        annualInterestRatePct,
        compoundFrequency,
        inflationRatePct,
      }),
    [
      goalMode,
      targetGoalAmount,
      initialDeposit,
      goalTimeframeYears,
      goalRecurringInput,
      contributionFrequency,
      contributionTiming,
      annualInterestRatePct,
      compoundFrequency,
      inflationRatePct,
    ]
  );

  const scenarioBInputs: SavingsInputs = useMemo(
    () => ({
      ...mainInputs,
      initialDeposit: compBInitial,
      contributionAmount: compBContrib,
      annualInterestRatePct: compBRate,
      years: compBYears,
      variableRateEnabled: false,
      oneTimeDeposits: [],
    }),
    [mainInputs, compBInitial, compBContrib, compBRate, compBYears]
  );

  const comparison = useMemo(
    () => compareSavingsScenarios(mainInputs, scenarioBInputs),
    [mainInputs, scenarioBInputs]
  );

  const applyPreset = (region: "us" | "es" | "fr" | "de") => {
    setVariableRateEnabled(false);
    setAnnualContributionIncreasePct(0);
    setOneTimeDeposits([]);
    setContributionFrequency("monthly");
    setContributionTiming("end");
    setCompoundFrequency(12);
    if (region === "us") {
      setCurrency("USD");
      setInitialDeposit(5000);
      setContributionAmount(200);
      setAnnualInterestRatePct(6.0);
      setYears(10);
      setInflationRatePct(2.5);
      setTaxRatePct(0);
      setAnnualTaxFreeAllowance(0);
    } else if (region === "es") {
      setCurrency("EUR");
      setInitialDeposit(10000);
      setContributionAmount(300);
      setAnnualInterestRatePct(4.8);
      setYears(15);
      setInflationRatePct(2.5);
      setTaxRatePct(19);
      setAnnualTaxFreeAllowance(0);
      setShowAdvanced(true);
    } else if (region === "fr") {
      setCurrency("EUR");
      setInitialDeposit(5000);
      setContributionAmount(250);
      setAnnualInterestRatePct(4.8);
      setYears(15);
      setInflationRatePct(2.2);
      setTaxRatePct(0);
      setAnnualTaxFreeAllowance(0);
    } else {
      setCurrency("EUR");
      setInitialDeposit(5000);
      setContributionAmount(250);
      setAnnualInterestRatePct(4.8);
      setYears(15);
      setInflationRatePct(2.0);
      setTaxRatePct(26.375);
      setAnnualTaxFreeAllowance(1000);
      setShowAdvanced(true);
    }
  };

  const handleAddExtraDeposit = () => {
    const safeYr = Math.max(1, Math.min(years, Math.round(draftExtraYear)));
    const safeAmt = Math.max(0, draftExtraAmount);
    if (safeAmt <= 0) return;
    setOneTimeDeposits((prev) =>
      [...prev, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, year: safeYr, amount: safeAmt }].sort(
        (a, b) => a.year - b.year
      )
    );
  };

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", tab);
    url.searchParams.set("currency", currency);
    url.searchParams.set("initial", String(initialDeposit));
    url.searchParams.set("contrib", String(contributionAmount));
    url.searchParams.set("freq", contributionFrequency);
    url.searchParams.set("timing", contributionTiming);
    url.searchParams.set("rate", String(annualInterestRatePct));
    url.searchParams.set("comp", String(compoundFrequency));
    url.searchParams.set("years", String(years));
    url.searchParams.set("inflation", String(inflationRatePct));
    if (taxRatePct > 0) url.searchParams.set("tax", String(taxRatePct));
    else url.searchParams.delete("tax");
    if (annualTaxFreeAllowance > 0)
      url.searchParams.set("allowance", String(annualTaxFreeAllowance));
    else url.searchParams.delete("allowance");
    if (tab === "goal") url.searchParams.set("target", String(targetGoalAmount));
    else url.searchParams.delete("target");

    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleExportCsv = () => {
    const csv = buildSavingsCsv(projection, {
      year: t("colYear"),
      beginningBalance: t("colBeginning"),
      contributions: t("colDeposits"),
      oneTimeDeposits: t("colOneTime"),
      grossInterest: t("colGrossInterest"),
      taxPaid: t("colTax"),
      netInterest: t("colNetInterest"),
      endingBalance: t("colEnding"),
      realBalance: t("colRealEnding"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "savings-growth-schedule.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  };

  const handleReset = () => {
    const def = defaultInitialPresetForLocale(locale);
    setCurrency(def.currency);
    setInitialDeposit(def.initialDeposit);
    setContributionAmount(def.contributionAmount);
    setContributionFrequency("monthly");
    setContributionTiming("end");
    setAnnualInterestRatePct(def.annualInterestRatePct);
    setCompoundFrequency(12);
    setYears(def.years);
    setInflationRatePct(def.inflationRatePct);
    setTaxRatePct(def.taxRatePct);
    setAnnualTaxFreeAllowance(def.annualTaxFreeAllowance);
    setAnnualContributionIncreasePct(0);
    setVariableRateEnabled(false);
    setOneTimeDeposits([]);
  };

  // --- SVG Growth Curve Geometry ---
  const growthChartSvg = useMemo(() => {
    const rows = projection.yearlySchedule;
    const W = 560;
    const H = 220;
    const padL = 58;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxY = Math.max(
      1,
      ...rows.map((r) => Math.max(r.endingBalance, r.realEndingBalance, r.cumulativeContributions + r.cumulativeExtraDeposits))
    );
    const maxYear = Math.max(1, rows[rows.length - 1]?.year ?? 1);

    const xFor = (yr: number) => padL + (yr / maxYear) * plotW;
    const yFor = (val: number) => padT + plotH - (val / maxY) * plotH;

    const nominalPts = rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.endingBalance).toFixed(1)}`).join(" ");
    const realPts = rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.realEndingBalance).toFixed(1)}`).join(" ");
    const contribPts = rows
      .map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.cumulativeContributions + r.cumulativeExtraDeposits).toFixed(1)}`)
      .join(" ");

    const nominalArea = `${padL},${padT + plotH} ${nominalPts} ${xFor(maxYear).toFixed(1)},${padT + plotH}`;
    const contribArea = `${padL},${padT + plotH} ${contribPts} ${xFor(maxYear).toFixed(1)},${padT + plotH}`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: padT + plotH - f * plotH,
      label: formatCompactMoney(maxY * f, symbol),
    }));

    const xTickStep = maxYear <= 10 ? 2 : maxYear <= 25 ? 5 : 10;
    const xTicks: number[] = [];
    for (let yr = 0; yr <= maxYear; yr += xTickStep) xTicks.push(yr);
    if (xTicks[xTicks.length - 1] !== maxYear) xTicks.push(maxYear);

    return { W, H, padL, padR, padT, padB, plotW, plotH, nominalPts, realPts, contribPts, nominalArea, contribArea, yTicks, xTicks, xFor };
  }, [projection.yearlySchedule, symbol]);

  // --- SVG Donut Breakdown Geometry ---
  const donutSegments = useMemo(() => {
    const total = Math.max(
      0.01,
      projection.totalInitialDeposit +
        projection.totalRecurringContributions +
        projection.totalOneTimeDeposits +
        Math.max(0, projection.totalNetInterest)
    );
    const items = [
      { key: "initial", value: projection.totalInitialDeposit, color: "#2563eb" },
      { key: "recurring", value: projection.totalRecurringContributions, color: "#0ea5e9" },
      { key: "onetime", value: projection.totalOneTimeDeposits, color: "#8b5cf6" },
      { key: "interest", value: Math.max(0, projection.totalNetInterest), color: "#10b981" },
    ];
    const r = 46;
    const C = 2 * Math.PI * r;
    let offset = 0;
    return items.map((item) => {
      const frac = item.value / total;
      const len = frac * C;
      const seg = { ...item, pct: frac * 100, dashArray: `${len.toFixed(2)} ${(C - len).toFixed(2)}`, dashOffset: (-offset).toFixed(2) };
      offset += len;
      return seg;
    });
  }, [projection]);

  // --- SVG Comparison Curve Geometry ---
  const compareChartSvg = useMemo(() => {
    const pts = comparison.timeline;
    const W = 560;
    const H = 220;
    const padL = 58;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxY = Math.max(
      1,
      ...pts.map((p) => Math.max(p.balanceA ?? 0, p.balanceB ?? 0))
    );
    const maxYear = Math.max(1, pts[pts.length - 1]?.year ?? 1);
    const xFor = (yr: number) => padL + (yr / maxYear) * plotW;
    const yFor = (val: number) => padT + plotH - (val / maxY) * plotH;

    const lineA = pts
      .filter((p) => p.balanceA !== null)
      .map((p) => `${xFor(p.year).toFixed(1)},${yFor(p.balanceA as number).toFixed(1)}`)
      .join(" ");
    const lineB = pts
      .filter((p) => p.balanceB !== null)
      .map((p) => `${xFor(p.year).toFixed(1)},${yFor(p.balanceB as number).toFixed(1)}`)
      .join(" ");
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: padT + plotH - f * plotH,
      label: formatCompactMoney(maxY * f, symbol),
    }));
    const xTickStep = maxYear <= 10 ? 2 : maxYear <= 25 ? 5 : 10;
    const xTicks: number[] = [];
    for (let yr = 0; yr <= maxYear; yr += xTickStep) xTicks.push(yr);
    if (xTicks[xTicks.length - 1] !== maxYear) xTicks.push(maxYear);

    return { W, H, padL, padR, padT, padB, plotW, plotH, lineA, lineB, yTicks, xTicks, xFor };
  }, [comparison.timeline, symbol]);

  const scheduleRows = projection.yearlySchedule.filter((r) => r.year > 0);
  const visibleScheduleRows = showAllSchedule ? scheduleRows : scheduleRows.slice(0, 12);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6" aria-label={t("title")}>
      {/* Top Toolbar: Mode Tabs + Currency + Regional Presets */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-4">
        <p className="text-xs text-slate-500 dark:text-slate-400">{t("subtitle")}</p>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* 3 Mode Tabs */}
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
            {(
              [
                { id: "growth", label: t("modeGrowth") },
                { id: "goal", label: t("modeGoal") },
                { id: "compare", label: t("modeCompare") },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors ${
                  tab === item.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Currency & Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="savings-currency-select">
              {t("currencyLabel")}
            </label>
            <select
              id="savings-currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="CAD">CAD (C$)</option>
              <option value="CHF">CHF</option>
            </select>

            <button
              type="button"
              onClick={handleCopyLink}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
            >
              {copiedLink ? t("linkCopied") : t("copyShareLink")}
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
            >
              {t("exportCsv")}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {t("resetDefaults")}
            </button>
          </div>
        </div>

        {/* Regional Presets Row */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t("presetsLabel")}:
          </span>
          {(
            [
              { id: "us", label: t("presetUS") },
              { id: "es", label: t("presetES") },
              { id: "fr", label: t("presetFR") },
              { id: "de", label: t("presetDE") },
            ] as const
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 12-Column Responsive Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Inputs */}
        <div className="xl:col-span-5 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
          {tab === "growth" && (
            <>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t("inputsHeading")}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("initialDepositLabel")} ({symbol.trim()})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={initialDeposit}
                    onChange={(e) => setInitialDeposit(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("contributionAmountLabel")} ({symbol.trim()})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={25}
                    value={contributionAmount}
                    onChange={(e) =>
                      setContributionAmount(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("contributionFrequencyLabel")}
                  </label>
                  <select
                    value={contributionFrequency}
                    onChange={(e) =>
                      setContributionFrequency(e.target.value as ContributionFrequency)
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-medium text-slate-900 dark:text-white"
                  >
                    <option value="weekly">{t("freqWeekly")}</option>
                    <option value="biweekly">{t("freqBiweekly")}</option>
                    <option value="semi-monthly">{t("freqSemiMonthly")}</option>
                    <option value="monthly">{t("freqMonthly")}</option>
                    <option value="quarterly">{t("freqQuarterly")}</option>
                    <option value="annually">{t("freqAnnually")}</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("timingLabel")}
                  </label>
                  <select
                    value={contributionTiming}
                    onChange={(e) => setContributionTiming(e.target.value as ContributionTiming)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-medium text-slate-900 dark:text-white"
                  >
                    <option value="end">{t("timingEnd")}</option>
                    <option value="beginning">{t("timingBeginning")}</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("annualRateLabel")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.1}
                    value={annualInterestRatePct}
                    onChange={(e) =>
                      setAnnualInterestRatePct(
                        Math.max(0, Math.min(100, Number(e.target.value) || 0))
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("compoundFrequencyLabel")}
                  </label>
                  <select
                    value={compoundFrequency}
                    onChange={(e) =>
                      setCompoundFrequency(Number(e.target.value) as CompoundFrequency)
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-medium text-slate-900 dark:text-white"
                  >
                    <option value={365}>{t("compDaily")}</option>
                    <option value={12}>{t("compMonthly")}</option>
                    <option value={4}>{t("compQuarterly")}</option>
                    <option value={1}>{t("compAnnually")}</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("yearsLabel")} ({years} {t("yearsUnit")})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={80}
                    step={1}
                    value={years}
                    onChange={(e) =>
                      setYears(Math.max(1, Math.min(80, Math.round(Number(e.target.value) || 1))))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                  <input
                    type="range"
                    min={1}
                    max={50}
                    value={Math.min(50, years)}
                    onChange={(e) => setYears(Number(e.target.value))}
                    aria-label={t("yearsLabel")}
                    className="w-full mt-2 accent-blue-600"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("inflationRateLabel")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    step={0.1}
                    value={inflationRatePct}
                    onChange={(e) =>
                      setInflationRatePct(Math.max(0, Math.min(30, Number(e.target.value) || 0)))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Advanced Options Accordion (Tax, Allowance, Escalation, Variable Rate, One-Time) */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400"
                >
                  <span>{showAdvanced ? t("advancedToggleHide") : t("advancedToggleShow")}</span>
                  <span>{showAdvanced ? "−" : "+"}</span>
                </button>

                {showAdvanced && (
                  <div className="space-y-4 pt-1">
                    {/* Tax & Tax-Free Allowance */}
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-3 border border-slate-200/70 dark:border-slate-700/70">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {t("taxSectionTitle")}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="min-w-0">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                            {t("taxRateLabel")} (%)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={60}
                            step={0.125}
                            value={taxRatePct}
                            onChange={(e) =>
                              setTaxRatePct(Math.max(0, Math.min(60, Number(e.target.value) || 0)))
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="min-w-0">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                            {t("taxFreeAllowanceLabel")} ({symbol.trim()})
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={100}
                            value={annualTaxFreeAllowance}
                            onChange={(e) =>
                              setAnnualTaxFreeAllowance(Math.max(0, Number(e.target.value) || 0))
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        {t("taxHint")}
                      </p>
                    </div>

                    {/* Annual Contribution Escalation */}
                    <div className="min-w-0">
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {t("escalationLabel")} (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={25}
                        step={0.5}
                        value={annualContributionIncreasePct}
                        onChange={(e) =>
                          setAnnualContributionIncreasePct(
                            Math.max(0, Math.min(25, Number(e.target.value) || 0))
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                      />
                    </div>

                    {/* Variable Rate Step */}
                    <div className="space-y-2">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={variableRateEnabled}
                          onChange={(e) => setVariableRateEnabled(e.target.checked)}
                          className="rounded accent-blue-600"
                        />
                        <span>{t("variableRateToggle")}</span>
                      </label>
                      {variableRateEnabled && (
                        <div className="grid grid-cols-2 gap-3">
                          <div className="min-w-0">
                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              {t("variableRateAfterLabel")}
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={years}
                              value={variableRateAfterYears}
                              onChange={(e) =>
                                setVariableRateAfterYears(
                                  Math.max(1, Math.min(years, Number(e.target.value) || 1))
                                )
                              }
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                            />
                          </div>
                          <div className="min-w-0">
                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                              {t("variableRatePctLabel")} (%)
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step={0.1}
                              value={variableRatePct}
                              onChange={(e) =>
                                setVariableRatePct(
                                  Math.max(0, Math.min(100, Number(e.target.value) || 0))
                                )
                              }
                              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* One-Time Lump-Sum Deposits */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {t("oneTimeTitle")}
                      </div>
                      <div className="grid grid-cols-12 gap-2 items-end">
                        <div className="col-span-4 min-w-0">
                          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                            {t("oneTimeYearLabel")}
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={years}
                            value={draftExtraYear}
                            onChange={(e) => setDraftExtraYear(Number(e.target.value) || 1)}
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="col-span-5 min-w-0">
                          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                            {t("oneTimeAmountLabel")} ({symbol.trim()})
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={500}
                            value={draftExtraAmount}
                            onChange={(e) => setDraftExtraAmount(Number(e.target.value) || 0)}
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="col-span-3">
                          <button
                            type="button"
                            onClick={handleAddExtraDeposit}
                            className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 transition-colors"
                          >
                            {t("oneTimeAddBtn")}
                          </button>
                        </div>
                      </div>
                      {oneTimeDeposits.length === 0 ? (
                        <p className="text-[11px] text-slate-400 dark:text-slate-500">
                          {t("oneTimeEmpty")}
                        </p>
                      ) : (
                        <ul className="space-y-1.5">
                          {oneTimeDeposits.map((dep) => (
                            <li
                              key={dep.id}
                              className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs"
                            >
                              <span className="font-semibold text-slate-700 dark:text-slate-200">
                                {t("yearShort")} {dep.year}: {formatMoney(dep.amount, symbol)}
                              </span>
                              <button
                                type="button"
                                aria-label={t("oneTimeRemoveAria")}
                                onClick={() =>
                                  setOneTimeDeposits((prev) => prev.filter((x) => x.id !== dep.id))
                                }
                                className="text-rose-600 dark:text-rose-400 font-bold hover:underline"
                              >
                                ×
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "goal" && (
            <>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t("goalHeading")}
              </h2>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGoalMode("requiredContribution")}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-colors ${
                    goalMode === "requiredContribution"
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {t("goalModeRequired")}
                </button>
                <button
                  type="button"
                  onClick={() => setGoalMode("timeToGoal")}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-colors ${
                    goalMode === "timeToGoal"
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {t("goalModeTime")}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("targetGoalLabel")} ({symbol.trim()})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={targetGoalAmount}
                    onChange={(e) => setTargetGoalAmount(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("initialDepositLabel")} ({symbol.trim()})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={initialDeposit}
                    onChange={(e) => setInitialDeposit(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                {goalMode === "requiredContribution" ? (
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("goalTimeframeLabel")} ({t("yearsUnit")})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={80}
                      value={goalTimeframeYears}
                      onChange={(e) =>
                        setGoalTimeframeYears(
                          Math.max(1, Math.min(80, Math.round(Number(e.target.value) || 1)))
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                ) : (
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("goalRecurringInputLabel")} ({symbol.trim()})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={goalRecurringInput}
                      onChange={(e) =>
                        setGoalRecurringInput(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                )}

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("annualRateLabel")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.1}
                    value={annualInterestRatePct}
                    onChange={(e) =>
                      setAnnualInterestRatePct(
                        Math.max(0, Math.min(100, Number(e.target.value) || 0))
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("contributionFrequencyLabel")}
                  </label>
                  <select
                    value={contributionFrequency}
                    onChange={(e) =>
                      setContributionFrequency(e.target.value as ContributionFrequency)
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-medium text-slate-900 dark:text-white"
                  >
                    <option value="weekly">{t("freqWeekly")}</option>
                    <option value="biweekly">{t("freqBiweekly")}</option>
                    <option value="semi-monthly">{t("freqSemiMonthly")}</option>
                    <option value="monthly">{t("freqMonthly")}</option>
                    <option value="quarterly">{t("freqQuarterly")}</option>
                    <option value="annually">{t("freqAnnually")}</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("timingLabel")}
                  </label>
                  <select
                    value={contributionTiming}
                    onChange={(e) => setContributionTiming(e.target.value as ContributionTiming)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-medium text-slate-900 dark:text-white"
                  >
                    <option value="end">{t("timingEnd")}</option>
                    <option value="beginning">{t("timingBeginning")}</option>
                  </select>
                </div>
              </div>

              {/* Goal Templates */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t("goalPresetsLabel")}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTargetGoalAmount(15000);
                      setGoalTimeframeYears(3);
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
                  >
                    {t("goalPresetEmergency")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTargetGoalAmount(6000);
                      setGoalTimeframeYears(2);
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
                  >
                    {t("goalPresetVacation")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTargetGoalAmount(60000);
                      setGoalTimeframeYears(5);
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
                  >
                    {t("goalPresetHouse")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTargetGoalAmount(500000);
                      setGoalTimeframeYears(25);
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
                  >
                    {t("goalPresetRetirement")}
                  </button>
                </div>
              </div>
            </>
          )}

          {tab === "compare" && (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {t("compareHeading")}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setCompBInitial(initialDeposit);
                    setCompBContrib(contributionAmount);
                    setCompBRate(annualInterestRatePct);
                    setCompBYears(years);
                  }}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {t("compareApplyFromMain")}
                </button>
              </div>

              {/* Scenario A summary */}
              <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-3.5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  {t("scenarioALabel")}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("initialDepositLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={initialDeposit}
                      onChange={(e) => setInitialDeposit(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("contributionAmountLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={contributionAmount}
                      onChange={(e) =>
                        setContributionAmount(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("annualRateLabel")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={annualInterestRatePct}
                      onChange={(e) =>
                        setAnnualInterestRatePct(
                          Math.max(0, Math.min(100, Number(e.target.value) || 0))
                        )
                      }
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("yearsLabel")}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={80}
                      value={years}
                      onChange={(e) =>
                        setYears(Math.max(1, Math.min(80, Math.round(Number(e.target.value) || 1))))
                      }
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Scenario B inputs */}
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  {t("scenarioBLabel")}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("initialDepositLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={compBInitial}
                      onChange={(e) => setCompBInitial(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("contributionAmountLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={compBContrib}
                      onChange={(e) => setCompBContrib(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("annualRateLabel")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={compBRate}
                      onChange={(e) =>
                        setCompBRate(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                      }
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("yearsLabel")}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={80}
                      value={compBYears}
                      onChange={(e) =>
                        setCompBYears(
                          Math.max(1, Math.min(80, Math.round(Number(e.target.value) || 1)))
                        )
                      }
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN: Live Results & Visualizations */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {tab === "growth" && (
            <>
              {/* 2x2 Hero KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/30 dark:to-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    {t("kpiFinalBalance")}
                  </div>
                  <div className="mt-1 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white break-words">
                    {formatMoney(projection.finalBalance, symbol)}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                    {t("kpiEarBadge", { ear: projection.effectiveAnnualRatePct.toFixed(2) })}
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/20 dark:to-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    {t("kpiRealBalance")}
                  </div>
                  <div className="mt-1 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white break-words">
                    {formatMoney(projection.finalRealBalance, symbol)}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                    {t("kpiPurchasingPowerNote", {
                      loss: formatMoney(projection.purchasingPowerLoss, symbol, 0),
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t("kpiTotalContributions")}
                  </div>
                  <div className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white break-words">
                    {formatMoney(projection.totalPrincipalContributed, symbol)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {t("kpiPrincipalBreakdown", {
                      initial: formatMoney(projection.totalInitialDeposit, symbol, 0),
                      recurring: formatMoney(
                        projection.totalRecurringContributions + projection.totalOneTimeDeposits,
                        symbol,
                        0
                      ),
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {t("kpiNetInterest")}
                  </div>
                  <div className="mt-1 text-xl sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 break-words">
                    {formatMoney(projection.totalNetInterest, symbol)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-2">
                    <span>
                      {t("kpiInterestShare", { pct: projection.interestSharePct.toFixed(1) })}
                    </span>
                    {projection.totalTaxPaid > 0 && (
                      <span className="text-rose-600 dark:text-rose-400 font-semibold">
                        · {t("kpiTaxPaidNote", { tax: formatMoney(projection.totalTaxPaid, symbol) })}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Inline SVG Growth Curve (Zero Recharts) */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t("chartGrowthTitle")}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                      {t("legendNominal")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      {t("legendReal")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                      {t("legendContributed")}
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${growthChartSvg.W} ${growthChartSvg.H}`}
                    className="w-full h-auto min-w-[320px]"
                    role="img"
                    aria-label={t("chartGrowthTitle")}
                  >
                    <defs>
                      <linearGradient id="savNomGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
                      </linearGradient>
                      <linearGradient id="savConGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.04" />
                      </linearGradient>
                    </defs>

                    {growthChartSvg.yTicks.map((tick, idx) => (
                      <g key={idx}>
                        <line
                          x1={growthChartSvg.padL}
                          y1={tick.y}
                          x2={growthChartSvg.W - growthChartSvg.padR}
                          y2={tick.y}
                          stroke="currentColor"
                          className="text-slate-200 dark:text-slate-800"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={growthChartSvg.padL - 8}
                          y={tick.y + 3}
                          textAnchor="end"
                          className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                        >
                          {tick.label}
                        </text>
                      </g>
                    ))}

                    <polygon points={growthChartSvg.nominalArea} fill="url(#savNomGrad)" />
                    <polygon points={growthChartSvg.contribArea} fill="url(#savConGrad)" />
                    <polyline
                      fill="none"
                      stroke="#64748b"
                      strokeWidth="2"
                      points={growthChartSvg.contribPts}
                    />
                    <polyline
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2.2"
                      strokeDasharray="5 3"
                      points={growthChartSvg.realPts}
                    />
                    <polyline
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2.6"
                      points={growthChartSvg.nominalPts}
                    />

                    {growthChartSvg.xTicks.map((yr) => (
                      <text
                        key={yr}
                        x={growthChartSvg.xFor(yr)}
                        y={growthChartSvg.H - 8}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {t("axisYear", { year: yr })}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              {/* Composition Donut + Rate Sensitivity Benchmarks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Donut Breakdown */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm flex flex-col justify-between gap-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t("donutTitle")}
                  </h3>
                  <div className="flex items-center gap-4">
                    <svg viewBox="0 0 120 120" className="w-28 h-28 shrink-0" role="img" aria-label={t("donutTitle")}>
                      <g transform="rotate(-90 60 60)">
                        {donutSegments.map((seg) => (
                          <circle
                            key={seg.key}
                            cx="60"
                            cy="60"
                            r="46"
                            fill="transparent"
                            stroke={seg.color}
                            strokeWidth="16"
                            strokeDasharray={seg.dashArray}
                            strokeDashoffset={seg.dashOffset}
                          />
                        ))}
                      </g>
                      <text
                        x="60"
                        y="57"
                        textAnchor="middle"
                        className="fill-slate-900 dark:fill-white text-[13px] font-extrabold"
                      >
                        {projection.interestSharePct.toFixed(0)}%
                      </text>
                      <text
                        x="60"
                        y="70"
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[8px] font-semibold"
                      >
                        {t("sliceInterest")}
                      </text>
                    </svg>
                    <ul className="space-y-1.5 text-xs min-w-0 flex-1">
                      <li className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                          <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 shrink-0" />
                          {t("sliceInitial")}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {formatMoney(projection.totalInitialDeposit, symbol, 0)}
                        </span>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                          <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 shrink-0" />
                          {t("sliceRecurring")}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {formatMoney(projection.totalRecurringContributions, symbol, 0)}
                        </span>
                      </li>
                      {projection.totalOneTimeDeposits > 0 && (
                        <li className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                            <span className="w-2.5 h-2.5 rounded-sm bg-violet-500 shrink-0" />
                            {t("sliceOneTime")}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {formatMoney(projection.totalOneTimeDeposits, symbol, 0)}
                          </span>
                        </li>
                      )}
                      <li className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 shrink-0" />
                          {t("sliceInterest")}
                        </span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          {formatMoney(projection.totalNetInterest, symbol, 0)}
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Benchmark Rate Sensitivity */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2.5">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t("benchmarksTitle")}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t("benchmarksSubtitle")}
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-1.5 text-left font-semibold">{t("colRate")}</th>
                          <th className="py-1.5 text-right font-semibold">{t("colNominal")}</th>
                          <th className="py-1.5 text-right font-semibold">{t("colReal")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {benchmarks.map((row) => (
                          <tr key={row.ratePct}>
                            <td className="py-1.5 font-bold text-slate-800 dark:text-slate-200">
                              {row.ratePct.toFixed(1)}%
                            </td>
                            <td className="py-1.5 text-right font-semibold text-blue-700 dark:text-blue-400">
                              {formatMoney(row.finalBalance, symbol, 0)}
                            </td>
                            <td className="py-1.5 text-right text-slate-600 dark:text-slate-300">
                              {formatMoney(row.realBalance, symbol, 0)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === "goal" && (
            <div className="space-y-4">
              {/* Progress Bar Card */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                  <span>{t("goalProgressTitle")}</span>
                  <span className="text-blue-600 dark:text-blue-400">
                    {t("goalFundedPct", { pct: goalResult.progressPercent.toFixed(1) })}
                  </span>
                </div>
                <div className="w-full h-3.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, goalResult.progressPercent))}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <span>{formatMoney(goalResult.initialDeposit, symbol)}</span>
                  <span className="text-blue-700 dark:text-blue-400">
                    {formatMoney(goalResult.targetGoalAmount, symbol)}
                  </span>
                </div>
              </div>

              {/* Goal Hero Result */}
              <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/30 dark:to-slate-900 p-6 text-center space-y-2 shadow-sm">
                {goalResult.alreadyFunded ? (
                  <div className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                    {t("goalAlreadyFunded")}
                  </div>
                ) : goalResult.isImpossible ? (
                  <div className="text-lg font-extrabold text-rose-600 dark:text-rose-400">
                    {t("goalImpossible")}
                  </div>
                ) : goalMode === "requiredContribution" ? (
                  <>
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                      {t("goalRequiredHero")}
                    </div>
                    <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                      {formatMoney(goalResult.requiredContribution, symbol)}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {t("goalRequiredSub", {
                        years: goalTimeframeYears,
                        rate: annualInterestRatePct.toFixed(2),
                      })}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                      {t("goalTimeHero")}
                    </div>
                    <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                      {t("goalTimeFormat", {
                        years: goalResult.yearsWhole,
                        months: goalResult.monthsRemainder,
                      })}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {t("goalTimeSub", {
                        target: formatMoney(goalResult.targetGoalAmount, symbol),
                      })}
                    </p>
                  </>
                )}
              </div>

              {/* 3 Supporting Goal KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("goalTotalContribLabel")}
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {formatMoney(goalResult.projectedTotalContributions, symbol)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                    {t("goalInterestEarnedLabel")}
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                    {formatMoney(goalResult.projectedInterest, symbol)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <div className="text-[11px] font-bold uppercase text-amber-700 dark:text-amber-400">
                    {t("goalRealTargetLabel")}
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-amber-700 dark:text-amber-400">
                    {formatMoney(goalResult.realTargetPurchasingPower, symbol)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "compare" && (
            <div className="space-y-4">
              {/* Winner Banner + Scenario A vs B Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-4">
                  <div className="text-xs font-bold uppercase text-blue-700 dark:text-blue-400">
                    {t("scenarioALabel")}
                  </div>
                  <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
                    {formatMoney(comparison.resultA.finalBalance, symbol)}
                  </div>
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {t("kpiRealBalance")}: {formatMoney(comparison.resultA.finalRealBalance, symbol)}
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4">
                  <div className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">
                    {t("scenarioBLabel")}
                  </div>
                  <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
                    {formatMoney(comparison.resultB.finalBalance, symbol)}
                  </div>
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {t("kpiRealBalance")}: {formatMoney(comparison.resultB.finalRealBalance, symbol)}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {comparison.winner === "B"
                    ? t("compareWinnerB")
                    : comparison.winner === "A"
                    ? t("compareWinnerA")
                    : t("compareTie")}
                </div>
                <div className="text-sm font-black text-emerald-700 dark:text-emerald-400">
                  {t("compareAdvantageLabel")}:{" "}
                  {formatMoney(Math.abs(comparison.nominalDifferenceBMinusA), symbol)}
                </div>
              </div>

              {/* Comparison Metrics Table */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("compareNominalDiff")}
                  </div>
                  <div className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                    {formatMoney(comparison.nominalDifferenceBMinusA, symbol, 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("compareRealDiff")}
                  </div>
                  <div className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                    {formatMoney(comparison.realDifferenceBMinusA, symbol, 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("compareInterestDiff")}
                  </div>
                  <div className="mt-1 text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                    {formatMoney(comparison.interestDifferenceBMinusA, symbol, 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("compareContribDiff")}
                  </div>
                  <div className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                    {formatMoney(comparison.contributionDifferenceBMinusA, symbol, 0)}
                  </div>
                </div>
              </div>

              {/* Inline SVG Dual Comparison Chart */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t("compareChartTitle")}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                      {t("scenarioALabel")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      {t("scenarioBLabel")}
                    </span>
                  </div>
                </div>
                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${compareChartSvg.W} ${compareChartSvg.H}`}
                    className="w-full h-auto min-w-[320px]"
                    role="img"
                    aria-label={t("compareChartTitle")}
                  >
                    {compareChartSvg.yTicks.map((tick, idx) => (
                      <g key={idx}>
                        <line
                          x1={compareChartSvg.padL}
                          y1={tick.y}
                          x2={compareChartSvg.W - compareChartSvg.padR}
                          y2={tick.y}
                          stroke="currentColor"
                          className="text-slate-200 dark:text-slate-800"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={compareChartSvg.padL - 8}
                          y={tick.y + 3}
                          textAnchor="end"
                          className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                        >
                          {tick.label}
                        </text>
                      </g>
                    ))}
                    <polyline
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2.6"
                      points={compareChartSvg.lineA}
                    />
                    <polyline
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.6"
                      points={compareChartSvg.lineB}
                    />
                    {compareChartSvg.xTicks.map((yr) => (
                      <text
                        key={yr}
                        x={compareChartSvg.xFor(yr)}
                        y={compareChartSvg.H - 8}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {t("axisYear", { year: yr })}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Yearly Growth Schedule Table (Mode 1) */}
      {tab === "growth" && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {t("scheduleTitle")}
            </h3>
            {scheduleRows.length > 12 && (
              <button
                type="button"
                onClick={() => setShowAllSchedule((v) => !v)}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                {showAllSchedule ? t("showLessYears") : t("showAllYears", { count: scheduleRows.length })}
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold">{t("colYear")}</th>
                  <th className="py-2 px-3 text-right font-semibold">{t("colBeginning")}</th>
                  <th className="py-2 px-3 text-right font-semibold">{t("colDeposits")}</th>
                  <th className="py-2 px-3 text-right font-semibold">{t("colNetInterest")}</th>
                  {projection.totalTaxPaid > 0 && (
                    <th className="py-2 px-3 text-right font-semibold">{t("colTax")}</th>
                  )}
                  <th className="py-2 px-3 text-right font-semibold">{t("colEnding")}</th>
                  <th className="py-2 pl-3 text-right font-semibold">{t("colRealEnding")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visibleScheduleRows.map((row) => (
                  <tr
                    key={row.year}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2 pr-3 font-bold text-slate-800 dark:text-slate-200">
                      {row.year}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-600 dark:text-slate-300">
                      {formatMoney(row.beginningBalance, symbol)}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-700 dark:text-slate-200">
                      {formatMoney(row.contributionsThisYear + row.extraDepositsThisYear, symbol)}
                    </td>
                    <td className="py-2 px-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                      {formatMoney(row.netInterestThisYear, symbol)}
                    </td>
                    {projection.totalTaxPaid > 0 && (
                      <td className="py-2 px-3 text-right text-rose-600 dark:text-rose-400">
                        {formatMoney(row.taxPaidThisYear, symbol)}
                      </td>
                    )}
                    <td className="py-2 px-3 text-right font-bold text-slate-900 dark:text-white">
                      {formatMoney(row.endingBalance, symbol)}
                    </td>
                    <td className="py-2 pl-3 text-right text-amber-700 dark:text-amber-400 font-medium">
                      {formatMoney(row.realEndingBalance, symbol)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
