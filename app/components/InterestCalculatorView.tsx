"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  buildInterestCsv,
  calculateInterest,
  DayCountBasis,
  DepositTiming,
  InterestCompoundingMode,
  InterestInput,
  InterestTimeUnit,
} from "@/lib/utils/interestEngine";
import {
  ArrowUpRight,
  Calculator,
  Clock,
  Download,
  Layers,
  Percent,
  RotateCcw,
  TrendingUp,
} from "lucide-react";

interface InterestCalculatorViewProps {
  calcDef?: CalculatorDef;
  locale?: string;
}

const CURRENCIES = [
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "CAD", symbol: "C$", label: "CAD (C$)" },
  { code: "CHF", symbol: "CHF ", label: "CHF" },
];

function getInitialInterestConfig(locale?: string): {
  currency: string;
  input: InterestInput;
} {
  if (locale === "de") {
    return {
      currency: "€",
      input: {
        principal: 20000,
        annualContribution: 0,
        monthlyContribution: 250,
        depositTiming: "end",
        annualRatePct: 4.5,
        timeValue: 15,
        timeUnit: "years",
        dayCountBasis: "30_360",
        compoundingMode: "monthly",
        taxRatePct: 0,
        inflationRatePct: 2.2,
      },
    };
  }
  if (locale === "fr") {
    return {
      currency: "€",
      input: {
        principal: 20000,
        annualContribution: 0,
        monthlyContribution: 0,
        depositTiming: "end",
        annualRatePct: 4.5,
        timeValue: 8,
        timeUnit: "years",
        dayCountBasis: "act365",
        compoundingMode: "monthly",
        taxRatePct: 0,
        inflationRatePct: 2.0,
      },
    };
  }
  if (locale === "es") {
    return {
      currency: "€",
      input: {
        principal: 15000,
        annualContribution: 0,
        monthlyContribution: 0,
        depositTiming: "end",
        annualRatePct: 6,
        timeValue: 8,
        timeUnit: "years",
        dayCountBasis: "act365",
        compoundingMode: "monthly",
        taxRatePct: 0,
        inflationRatePct: 2.5,
      },
    };
  }
  return {
    currency: "$",
    input: {
      principal: 10000,
      annualContribution: 0,
      monthlyContribution: 100,
      depositTiming: "end",
      annualRatePct: 5,
      timeValue: 10,
      timeUnit: "years",
      dayCountBasis: "act365",
      compoundingMode: "monthly",
      taxRatePct: 0,
      inflationRatePct: 2.5,
    },
  };
}

export function InterestCalculatorView({ calcDef, locale }: InterestCalculatorViewProps) {
  const t = useTranslations("InterestCalculator");
  const initialConfig = useMemo(() => getInitialInterestConfig(locale), [locale]);

  const [currency, setCurrency] = useState<string>(initialConfig.currency);
  const [input, setInput] = useState<InterestInput>(initialConfig.input);
  const [activeTab, setActiveTab] = useState<"overview" | "matrix" | "schedule">("overview");
  const [scheduleMode, setScheduleMode] = useState<"yearly" | "monthly">("yearly");

  const result = useMemo(() => calculateInterest(input), [input]);

  const numberLocale =
    locale === "de" ? "de-DE" : locale === "fr" ? "fr-FR" : locale === "es" ? "es-ES" : "en-US";

  const fmtMoney = (val: number, decimals = 2) => {
    const sign = val < 0 ? "-" : "";
    const abs = Math.abs(val);
    const formatted = abs.toLocaleString(numberLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    if (currency === "€" && (locale === "de" || locale === "fr" || locale === "es")) {
      return `${sign}${formatted} €`;
    }
    return `${sign}${currency}${formatted}`;
  };

  const fmtPct = (val: number, decimals = 2) =>
    `${val.toLocaleString(numberLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}%`;

  const updateField = <K extends keyof InterestInput>(key: K, value: InterestInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (key: "en" | "de" | "fr" | "es") => {
    const cfg = getInitialInterestConfig(key);
    setCurrency(cfg.currency);
    setInput(cfg.input);
  };

  const handleReset = () => {
    setCurrency(initialConfig.currency);
    setInput(initialConfig.input);
  };

  const handleDownloadCsv = () => {
    const csv = buildInterestCsv(result, scheduleMode);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `interest-schedule-${scheduleMode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const modeLabel = (mode: InterestCompoundingMode): string => {
    switch (mode) {
      case "simple":
        return t("simpleInterest");
      case "annually":
        return t("annually");
      case "semiAnnually":
        return t("semiAnnually");
      case "quarterly":
        return t("quarterly");
      case "monthly":
        return t("monthly");
      case "daily":
        return t("daily");
      case "continuously":
        return t("continuously");
    }
  };

  // Pure inline SVG multi-series chart
  const chartPoints = useMemo(() => {
    return [
      {
        label: "0",
        deposits: input.principal,
        netBalance: input.principal,
        simpleBalance: input.principal,
        realBalance: input.principal,
      },
      ...result.yearlySchedule.map((row) => ({
        label: `${row.year}`,
        deposits: row.cumulativeDeposits,
        netBalance: row.afterTaxEndingBalance,
        simpleBalance: row.simpleEndingBalance,
        realBalance: row.realAfterTaxBalance,
      })),
    ];
  }, [input.principal, result.yearlySchedule]);

  const svgChart = useMemo(() => {
    const width = 560;
    const height = 215;
    const padL = 56;
    const padR = 14;
    const padT = 16;
    const padB = 28;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const maxVal = Math.max(
      1,
      ...chartPoints.map((p) =>
        Math.max(p.netBalance, p.deposits, p.simpleBalance, p.realBalance),
      ),
    );
    const yScale = (v: number) => padT + plotH - (v / maxVal) * plotH;
    const xScale = (idx: number) =>
      chartPoints.length <= 1 ? padL : padL + (idx / (chartPoints.length - 1)) * plotW;

    const buildLine = (key: "deposits" | "netBalance" | "simpleBalance" | "realBalance") =>
      chartPoints
        .map((p, i) => `${i === 0 ? "M" : "L"}${xScale(i).toFixed(1)},${yScale(p[key]).toFixed(1)}`)
        .join(" ");

    const netArea = `${buildLine("netBalance")} L${xScale(chartPoints.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;
    const depArea = `${buildLine("deposits")} L${xScale(chartPoints.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
      val: maxVal * frac,
      y: yScale(maxVal * frac),
    }));

    const xTickStep = Math.max(1, Math.ceil((chartPoints.length - 1) / 6));
    const xTicks = chartPoints
      .map((p, i) => ({ label: p.label, x: xScale(i), i }))
      .filter((item, idx) => idx === 0 || idx === chartPoints.length - 1 || item.i % xTickStep === 0);

    return {
      width,
      height,
      padL,
      netArea,
      depArea,
      netLine: buildLine("netBalance"),
      depLine: buildLine("deposits"),
      simpleLine: buildLine("simpleBalance"),
      realLine: buildLine("realBalance"),
      yTicks,
      xTicks,
    };
  }, [chartPoints]);

  const formatCompactTick = (val: number) => {
    if (val >= 1_000_000) return `${currency}${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${currency}${Math.round(val / 1_000)}k`;
    return `${currency}${Math.round(val)}`;
  };

  const headingTitle = calcDef?.title || t("defaultTitle");

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-50/80 via-white to-indigo-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/30">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-blue-600 text-white shadow-sm shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">
                {headingTitle}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t("headerSubtitle")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label={t("currencyLabel")}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.symbol}>
                  {c.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t("resetButton")}
            </button>
          </div>
        </div>

        {/* 1-Click Scenario Presets */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            {t("presetsLabel")}:
          </span>
          {(
            [
              { id: "en", label: t("presetEnDefault") },
              { id: "de", label: t("presetDeSparplan") },
              { id: "fr", label: t("presetFrCapital") },
              { id: "es", label: t("presetEsInversion") },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sidebar-Safe Grid (Strictly xl:grid-cols-12) */}
      <div className="p-4 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN: INPUTS (xl:col-span-5) */}
        <div className="xl:col-span-5 min-w-0 space-y-4">
          {/* Card 1: Principal, Rate & Term */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              {t("sectionCore")}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("principalAmount")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={input.principal}
                    onChange={(e) => updateField("principal", Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("interestRate")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.1}
                    value={input.annualRatePct}
                    onChange={(e) =>
                      updateField("annualRatePct", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-3 pr-7 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    %
                  </span>
                </div>
              </div>
            </div>

            {/* Time Period & Unit (Years / Months / Days) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t("timePeriod")}
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={input.timeValue}
                  onChange={(e) =>
                    updateField("timeValue", Math.max(0.01, Number(e.target.value) || 1))
                  }
                  className="w-full px-3 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={input.timeUnit}
                  onChange={(e) => updateField("timeUnit", e.target.value as InterestTimeUnit)}
                  className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="years">{t("years")}</option>
                  <option value="months">{t("months")}</option>
                  <option value="days">{t("days")}</option>
                </select>
              </div>
            </div>

            {input.timeUnit === "days" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("dayCountLabel")}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "act365", label: t("dayCountAct365") },
                      { id: "30_360", label: t("dayCount30360") },
                    ] as Array<{ id: DayCountBasis; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField("dayCountBasis", opt.id)}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                        input.dayCountBasis === opt.id
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Compounding Frequency (All 7 Regimes) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t("compoundFrequency")}
              </label>
              <select
                value={input.compoundingMode}
                onChange={(e) =>
                  updateField("compoundingMode", e.target.value as InterestCompoundingMode)
                }
                className="w-full px-3 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-500"
              >
                <option value="annually">{t("annually")}</option>
                <option value="semiAnnually">{t("semiAnnually")}</option>
                <option value="quarterly">{t("quarterly")}</option>
                <option value="monthly">{t("monthly")}</option>
                <option value="daily">{t("daily")}</option>
                <option value="continuously">{t("continuously")}</option>
                <option value="simple">{t("simpleInterest")}</option>
              </select>
            </div>
          </div>

          {/* Card 2: Recurring Contributions */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {t("sectionContributions")}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("monthlyContribution")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={input.monthlyContribution}
                    onChange={(e) =>
                      updateField("monthlyContribution", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("annualContribution")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={250}
                    value={input.annualContribution}
                    onChange={(e) =>
                      updateField("annualContribution", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t("depositTimingLabel")}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "end", label: t("timingEnd") },
                    { id: "beginning", label: t("timingBeginning") },
                  ] as Array<{ id: DepositTiming; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateField("depositTiming", opt.id)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      input.depositTiming === opt.id
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: Tax & Inflation */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
              {t("sectionTaxInflation")}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("taxRateLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={0.5}
                    value={input.taxRatePct}
                    onChange={(e) =>
                      updateField("taxRatePct", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-3 pr-7 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    %
                  </span>
                </div>
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("inflationRateLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step={0.1}
                    value={input.inflationRatePct}
                    onChange={(e) =>
                      updateField("inflationRatePct", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-3 pr-7 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    %
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE RESULTS, SVG CHART & TABS (xl:col-span-7) */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* 4-Card KPI Summary Grid (strictly grid-cols-2 for sidebar safety) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-100">
                {t("totalBalance")}
              </div>
              <div className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight break-words">
                {fmtMoney(result.afterTaxEndingBalance, 2)}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-blue-100">
                <span>
                  {t("kpiPreTaxSub")}: <strong>{fmtMoney(result.grossEndingBalance, 0)}</strong>
                </span>
                <span>
                  {t("kpiRealSub")}: <strong>{fmtMoney(result.realAfterTaxEndingBalance, 0)}</strong>
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t("totalInterest")}
              </div>
              <div className="mt-1 text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 break-words">
                +{fmtMoney(result.totalNetInterest, 2)}
              </div>
              <div className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                {t("kpiInterestSub", {
                  gross: fmtMoney(result.totalGrossInterest, 0),
                  multiple: result.totalGrowthMultiple.toFixed(2),
                })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                {t("kpiCompoundBonus")}
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold text-emerald-900 dark:text-emerald-200 break-words">
                +{fmtMoney(Math.max(0, result.compoundBonusNet), 2)}
              </div>
              <div className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-300/90">
                {t("kpiVsSimpleSub", {
                  simpleBal: fmtMoney(result.simpleGrossEndingBalance, 0),
                })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
                {t("kpiEarLabel")}
              </div>
              <div className="mt-1 flex items-baseline gap-2 flex-wrap">
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                  {fmtPct(result.effectiveAnnualRatePct, 3)}
                </span>
                <span
                  className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                    result.realAfterTaxRatePct >= 0
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                      : "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300"
                  }`}
                >
                  {result.realAfterTaxRatePct >= 0 ? "+" : ""}
                  {fmtPct(result.realAfterTaxRatePct, 2)} {t("realTag")}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                {result.exactDoublingYears !== null
                  ? t("kpiDoublingSub", { yrs: result.exactDoublingYears.toFixed(1) })
                  : t("kpiNoDoubling")}
              </div>
            </div>
          </div>

          {/* Composition Split Bar */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {t("compositionTitle")}
              </span>
              <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                <span>
                  <strong className="text-blue-600 dark:text-blue-400">
                    {result.principalShareOfBalancePct.toFixed(1)}%
                  </strong>{" "}
                  {t("compPrincipal")}
                </span>
                {result.totalRecurringDeposits > 0 && (
                  <span>
                    <strong className="text-indigo-600 dark:text-indigo-400">
                      {result.contributionsShareOfBalancePct.toFixed(1)}%
                    </strong>{" "}
                    {t("compDeposits")}
                  </span>
                )}
                <span>
                  <strong className="text-emerald-600 dark:text-emerald-400">
                    {result.interestShareOfBalancePct.toFixed(1)}%
                  </strong>{" "}
                  {t("compInterest")}
                </span>
              </div>
            </div>
            <svg
              viewBox="0 0 100 7"
              preserveAspectRatio="none"
              className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"
              role="img"
              aria-label={t("compInterest")}
            >
              {result.principalShareOfBalancePct > 0 && (
                <rect
                  x={0}
                  y={0}
                  width={result.principalShareOfBalancePct}
                  height={7}
                  className="fill-blue-600 dark:fill-blue-400"
                />
              )}
              {result.contributionsShareOfBalancePct > 0 && (
                <rect
                  x={result.principalShareOfBalancePct}
                  y={0}
                  width={result.contributionsShareOfBalancePct}
                  height={7}
                  className="fill-indigo-500 dark:fill-indigo-400"
                />
              )}
              {result.interestShareOfBalancePct > 0 && (
                <rect
                  x={result.principalShareOfBalancePct + result.contributionsShareOfBalancePct}
                  y={0}
                  width={result.interestShareOfBalancePct}
                  height={7}
                  className="fill-emerald-500 dark:fill-emerald-400"
                />
              )}
            </svg>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
            {(
              [
                { id: "overview", label: t("tabOverview") },
                { id: "matrix", label: t("tabMatrix") },
                { id: "schedule", label: t("tabSchedule") },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: SVG CHART & BREAKDOWN */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    {t("chartTitle")}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
                      {t("legendDeposits")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                      {t("legendSelectedBalance")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-amber-500 inline-block" />
                      {t("legendSimple")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-violet-500 inline-block" />
                      {t("legendReal")}
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-hidden">
                  <svg
                    viewBox={`0 0 ${svgChart.width} ${svgChart.height}`}
                    className="w-full h-auto"
                    role="img"
                    aria-label={t("chartTitle")}
                  >
                    <defs>
                      <linearGradient id="intNetGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="currentColor" className="text-emerald-500 dark:text-emerald-400" stopOpacity="0.36" />
                        <stop offset="100%" stopColor="currentColor" className="text-emerald-500 dark:text-emerald-400" stopOpacity="0.06" />
                      </linearGradient>
                      <linearGradient id="intDepGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="currentColor" className="text-blue-500 dark:text-blue-400" stopOpacity="0.30" />
                        <stop offset="100%" stopColor="currentColor" className="text-blue-500 dark:text-blue-400" stopOpacity="0.08" />
                      </linearGradient>
                    </defs>

                    {svgChart.yTicks.map((tick, idx) => (
                      <g key={idx}>
                        <line
                          x1={svgChart.padL}
                          y1={tick.y}
                          x2={svgChart.width - 14}
                          y2={tick.y}
                          stroke="currentColor"
                          className="text-slate-200 dark:text-slate-700"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                        <text
                          x={svgChart.padL - 6}
                          y={tick.y + 3.5}
                          textAnchor="end"
                          className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                        >
                          {formatCompactTick(tick.val)}
                        </text>
                      </g>
                    ))}

                    <path d={svgChart.netArea} fill="url(#intNetGrad)" />
                    <path d={svgChart.depArea} fill="url(#intDepGrad)" />
                    <path
                      d={svgChart.netLine}
                      fill="none"
                      stroke="currentColor"
                      className="text-emerald-500 dark:text-emerald-400"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d={svgChart.depLine}
                      fill="none"
                      stroke="currentColor"
                      className="text-blue-500 dark:text-blue-400"
                      strokeWidth="2"
                    />
                    <path
                      d={svgChart.simpleLine}
                      fill="none"
                      stroke="currentColor"
                      className="text-amber-500 dark:text-amber-400"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />
                    <path
                      d={svgChart.realLine}
                      fill="none"
                      stroke="currentColor"
                      className="text-violet-500 dark:text-violet-400"
                      strokeWidth="1.8"
                      strokeDasharray="3 3"
                    />

                    {svgChart.xTicks.map((tick, idx) => (
                      <text
                        key={idx}
                        x={tick.x}
                        y={svgChart.height - 8}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {t("chartYrTick", { yr: tick.label })}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                  <div className="font-bold text-slate-800 dark:text-slate-100 mb-1">
                    {t("breakdownCashTitle")}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{t("totalPrincipal")}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {fmtMoney(result.principal, 2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowRecurringTotal")}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {fmtMoney(result.totalRecurringDeposits, 2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowTaxesPaid")}</span>
                    <span className="font-semibold text-rose-600 dark:text-rose-400">
                      -{fmtMoney(result.totalTaxPaid, 2)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1.5">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowRealGain")}</span>
                    <span
                      className={`font-bold ${
                        result.realPurchasingPowerGain >= 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {result.realPurchasingPowerGain >= 0 ? "+" : ""}
                      {fmtMoney(result.realPurchasingPowerGain, 2)}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                  <div className="font-bold text-slate-800 dark:text-slate-100 mb-1">
                    {t("breakdownRatesTitle")}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowAfterTaxEar")}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {fmtPct(result.afterTaxEarPct, 3)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowExactDoubling")}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {result.exactDoublingYears !== null
                        ? t("yearsValue", { yrs: result.exactDoublingYears.toFixed(2) })
                        : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowRule72")}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {result.ruleOf72Years !== null
                        ? t("yearsValue", { yrs: result.ruleOf72Years.toFixed(2) })
                        : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1.5">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowRule693")}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {result.ruleOf693Years !== null
                        ? t("yearsValue", { yrs: result.ruleOf693Years.toFixed(2) })
                        : "—"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LIVE 7-MODE COMPARISON MATRIX */}
          {activeTab === "matrix" && (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-600 dark:text-slate-400">{t("matrixIntro")}</p>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-xs text-right">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    <tr>
                      <th className="px-3 py-2.5 text-left font-bold">{t("colMode")}</th>
                      <th className="px-2.5 py-2.5 font-bold">{t("colEar")}</th>
                      <th className="px-2.5 py-2.5 font-bold">{t("colNetInterest")}</th>
                      <th className="px-2.5 py-2.5 font-bold">{t("colEndBalance")}</th>
                      <th className="px-2.5 py-2.5 font-bold">{t("colExtraSimple")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                    {result.modeComparison.map((row) => {
                      const active = row.mode === input.compoundingMode;
                      return (
                        <tr
                          key={row.mode}
                          onClick={() => updateField("compoundingMode", row.mode)}
                          className={`cursor-pointer transition-colors ${
                            active
                              ? "bg-blue-50 dark:bg-blue-950/40 font-bold"
                              : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                          }`}
                        >
                          <td className="px-3 py-2 text-left text-slate-900 dark:text-white">
                            {modeLabel(row.mode)}
                          </td>
                          <td className="px-2.5 py-2 text-slate-700 dark:text-slate-300">
                            {fmtPct(row.earPct, 3)}
                          </td>
                          <td className="px-2.5 py-2 text-emerald-700 dark:text-emerald-400">
                            +{fmtMoney(row.afterTaxInterest, 2)}
                          </td>
                          <td className="px-2.5 py-2 text-slate-900 dark:text-white">
                            {fmtMoney(row.afterTaxEndingBalance, 2)}
                          </td>
                          <td className="px-2.5 py-2 text-blue-600 dark:text-blue-400">
                            {row.extraVsSimpleNet > 0.005 ? "+" : ""}
                            {fmtMoney(row.extraVsSimpleNet, 2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: YEARLY / MONTHLY SCHEDULE + CSV */}
          {activeTab === "schedule" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-semibold">
                  {(["yearly", "monthly"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setScheduleMode(m)}
                      className={`px-3 py-1 rounded-md transition-colors ${
                        scheduleMode === m
                          ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {m === "yearly" ? t("schedYearly") : t("schedMonthly")}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t("downloadCsv")}
                </button>
              </div>

              <div className="overflow-x-auto max-h-[360px] rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-xs text-right">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 z-10">
                    <tr>
                      <th className="px-2.5 py-2 text-left font-bold">
                        {scheduleMode === "yearly" ? t("colYear") : t("colPeriod")}
                      </th>
                      <th className="px-2.5 py-2 font-bold">{t("colDeposits")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colGrossInt")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colTax")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colEndBalance")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colRealBalance")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                    {scheduleMode === "yearly"
                      ? result.yearlySchedule.map((row) => (
                          <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="px-2.5 py-2 text-left font-semibold">{row.year}</td>
                            <td className="px-2.5 py-2">{fmtMoney(row.annualDeposits, 0)}</td>
                            <td className="px-2.5 py-2 text-emerald-700 dark:text-emerald-400">
                              +{fmtMoney(row.annualGrossInterest, 2)}
                            </td>
                            <td className="px-2.5 py-2 text-rose-600 dark:text-rose-400">
                              -{fmtMoney(row.annualTaxPaid, 2)}
                            </td>
                            <td className="px-2.5 py-2 font-bold">
                              {fmtMoney(row.afterTaxEndingBalance, 2)}
                            </td>
                            <td className="px-2.5 py-2 text-slate-500 dark:text-slate-400">
                              {fmtMoney(row.realAfterTaxBalance, 2)}
                            </td>
                          </tr>
                        ))
                      : result.monthlySchedule.map((row) => (
                          <tr key={row.periodIndex} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="px-2.5 py-2 text-left font-semibold">{row.periodIndex}</td>
                            <td className="px-2.5 py-2">{fmtMoney(row.deposit, 0)}</td>
                            <td className="px-2.5 py-2 text-emerald-700 dark:text-emerald-400">
                              +{fmtMoney(row.grossInterest, 2)}
                            </td>
                            <td className="px-2.5 py-2 text-rose-600 dark:text-rose-400">
                              -{fmtMoney(row.taxPaid, 2)}
                            </td>
                            <td className="px-2.5 py-2 font-bold">
                              {fmtMoney(row.afterTaxEndingBalance, 2)}
                            </td>
                            <td className="px-2.5 py-2 text-slate-500 dark:text-slate-400">
                              {fmtMoney(row.realAfterTaxBalance, 2)}
                            </td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
