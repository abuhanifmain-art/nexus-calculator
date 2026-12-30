"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  buildMortgageAmortizationCsv,
  calculateMortgageAmortization,
  MortgageAmortizationInput,
  MortgageCalcMode,
  MortgageCompoundingStandard,
} from "@/lib/utils/mortgageAmortizationEngine";
import {
  Calendar,
  Download,
  FastForward,
  Landmark,
  Percent,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

interface MortgageAmortizationCalculatorViewProps {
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

function getInitialMortgageConfig(locale?: string): {
  currency: string;
  input: MortgageAmortizationInput;
} {
  if (locale === "de") {
    return {
      currency: "€",
      input: {
        loanAmount: 350000,
        homeValue: 437500,
        annualRatePct: 3.6,
        calcMode: "tilgung",
        termYears: 30,
        initialTilgungPct: 2.0,
        compoundingStandard: "monthly",
        extraMonthly: 0,
        extraAnnual: 0,
        oneTimeLumpSum: 0,
        oneTimeLumpMonth: 60,
        biweeklyMode: false,
        annualPropertyTax: 0,
        annualHomeInsurance: 0,
        monthlyHoa: 0,
        monthlyPmi: 0,
        checkpointYears: 10,
        refiShockRatePct: 5.5,
        startYear: 2027,
        startMonth: 1,
      },
    };
  }
  if (locale === "fr") {
    return {
      currency: "€",
      input: {
        loanAmount: 250000,
        homeValue: 312500,
        annualRatePct: 4.2,
        calcMode: "fixed_term",
        termYears: 25,
        initialTilgungPct: 2.0,
        compoundingStandard: "monthly",
        extraMonthly: 0,
        extraAnnual: 0,
        oneTimeLumpSum: 0,
        oneTimeLumpMonth: 60,
        biweeklyMode: false,
        annualPropertyTax: 0,
        annualHomeInsurance: 0,
        monthlyHoa: 0,
        monthlyPmi: 0,
        checkpointYears: 7,
        refiShockRatePct: 5.5,
        startYear: 2027,
        startMonth: 1,
      },
    };
  }
  if (locale === "es") {
    return {
      currency: "€",
      input: {
        loanAmount: 250000,
        homeValue: 312500,
        annualRatePct: 4.5,
        calcMode: "fixed_term",
        termYears: 30,
        initialTilgungPct: 2.0,
        compoundingStandard: "monthly",
        extraMonthly: 0,
        extraAnnual: 0,
        oneTimeLumpSum: 0,
        oneTimeLumpMonth: 60,
        biweeklyMode: false,
        annualPropertyTax: 0,
        annualHomeInsurance: 0,
        monthlyHoa: 0,
        monthlyPmi: 0,
        checkpointYears: 15,
        refiShockRatePct: 6.0,
        startYear: 2027,
        startMonth: 1,
      },
    };
  }
  return {
    currency: "$",
    input: {
      loanAmount: 400000,
      homeValue: 500000,
      annualRatePct: 7.0,
      calcMode: "fixed_term",
      termYears: 30,
      initialTilgungPct: 2.0,
      compoundingStandard: "monthly",
      extraMonthly: 0,
      extraAnnual: 0,
      oneTimeLumpSum: 0,
      oneTimeLumpMonth: 24,
      biweeklyMode: false,
      annualPropertyTax: 0,
      annualHomeInsurance: 0,
      monthlyHoa: 0,
      monthlyPmi: 0,
      checkpointYears: 10,
      refiShockRatePct: 8.5,
      startYear: 2027,
      startMonth: 1,
    },
  };
}

export function MortgageAmortizationCalculatorView({
  calcDef,
  locale,
}: MortgageAmortizationCalculatorViewProps) {
  const t = useTranslations("MortgageAmortizationCalculator");
  const initialConfig = useMemo(() => getInitialMortgageConfig(locale), [locale]);

  const [currency, setCurrency] = useState<string>(initialConfig.currency);
  const [input, setInput] = useState<MortgageAmortizationInput>(initialConfig.input);
  const [activeTab, setActiveTab] = useState<"overview" | "compare" | "schedule">("overview");
  const [scheduleMode, setScheduleMode] = useState<"yearly" | "monthly">("yearly");
  const [showEscrow, setShowEscrow] = useState<boolean>(false);

  // Preserve URL query parameter hydration on mount
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search) {
      const p = new URLSearchParams(window.location.search);
      const qAmt = Number(p.get("loanAmount"));
      const qRate = Number(p.get("interestRate"));
      const qTerm = Number(p.get("loanTerm"));
      if (qAmt > 0 || qRate >= 0 || qTerm > 0) {
        setInput((prev) => ({
          ...prev,
          ...(qAmt > 0 ? { loanAmount: qAmt, homeValue: Math.round(qAmt * 1.25) } : {}),
          ...(p.get("interestRate") !== null && Number.isFinite(qRate) ? { annualRatePct: Math.max(0, qRate) } : {}),
          ...(qTerm > 0 ? { termYears: Math.round(qTerm), calcMode: "fixed_term" } : {}),
        }));
      }
    }
  }, []);

  const result = useMemo(() => calculateMortgageAmortization(input), [input]);

  const numberLocale =
    locale === "de" ? "de-DE" : locale === "fr" ? "fr-FR" : locale === "es" ? "es-ES" : "en-US";

  const fmtMoney = (val: number, decimals = 0) => {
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

  const updateField = <K extends keyof MortgageAmortizationInput>(
    key: K,
    value: MortgageAmortizationInput[K],
  ) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (key: "en" | "de" | "fr" | "es") => {
    const cfg = getInitialMortgageConfig(key);
    setCurrency(cfg.currency);
    setInput(cfg.input);
  };

  const handleReset = () => {
    setCurrency(initialConfig.currency);
    setInput(initialConfig.input);
  };

  const handleDownloadCsv = () => {
    const csv = buildMortgageAmortizationCsv(result, scheduleMode);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mortgage-amortization-${scheduleMode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure inline SVG multi-series chart (Balance, Baseline Balance, Cumul Principal, Cumul Interest)
  const chartPoints = useMemo(() => {
    return [
      {
        label: "0",
        balance: input.loanAmount,
        baselineBalance: input.loanAmount,
        cumPrincipal: 0,
        cumInterest: 0,
      },
      ...result.yearlySchedule.map((row) => ({
        label: `${row.year}`,
        balance: row.endingBalance,
        baselineBalance: row.baselineBalance,
        cumPrincipal: row.cumulativePrincipal,
        cumInterest: row.cumulativeInterest,
      })),
    ];
  }, [input.loanAmount, result.yearlySchedule]);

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
        Math.max(p.balance, p.baselineBalance, p.cumPrincipal, p.cumInterest),
      ),
    );
    const yScale = (v: number) => padT + plotH - (v / maxVal) * plotH;
    const xScale = (idx: number) =>
      chartPoints.length <= 1 ? padL : padL + (idx / (chartPoints.length - 1)) * plotW;

    const buildLine = (key: "balance" | "baselineBalance" | "cumPrincipal" | "cumInterest") =>
      chartPoints
        .map((p, i) => `${i === 0 ? "M" : "L"}${xScale(i).toFixed(1)},${yScale(p[key]).toFixed(1)}`)
        .join(" ");

    const balArea = `${buildLine("balance")} L${xScale(chartPoints.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;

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
      balArea,
      balLine: buildLine("balance"),
      baseLine: buildLine("baselineBalance"),
      prinLine: buildLine("cumPrincipal"),
      intLine: buildLine("cumInterest"),
      yTicks,
      xTicks,
    };
  }, [chartPoints]);

  const formatCompactTick = (val: number) => {
    if (val >= 1_000_000) return `${currency}${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${currency}${Math.round(val / 1_000)}k`;
    return `${currency}${Math.round(val)}`;
  };

  const month1TotalPI = Math.max(1e-9, result.month1Interest + result.month1Principal);
  const month1IntPct = (result.month1Interest / month1TotalPI) * 100;
  const month1PrinPct = (result.month1Principal / month1TotalPI) * 100;
  const headingTitle = calcDef?.title || t("defaultTitle");

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-indigo-50/90 via-white to-blue-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm shrink-0">
              <Landmark className="w-5 h-5" />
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
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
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

        {/* 1-Click Regional Presets */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            {t("presetsLabel")}:
          </span>
          {(
            [
              { id: "en", label: t("presetUs30") },
              { id: "de", label: t("presetDeTilgung") },
              { id: "fr", label: t("presetFr25") },
              { id: "es", label: t("presetEs30") },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-400 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sidebar-Safe Responsive Grid (Strictly xl:grid-cols-12) */}
      <div className="p-4 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN: INPUTS (xl:col-span-5) */}
        <div className="xl:col-span-5 min-w-0 space-y-4">
          {/* Card 1: Core Mortgage Terms */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Percent className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                {t("sectionLoanTerms")}
              </h3>
              {/* Fixed-Term vs. German Tilgungssatz Mode */}
              <div className="inline-flex rounded-lg bg-slate-200/80 dark:bg-slate-900 p-0.5 text-[11px] font-semibold">
                {(["fixed_term", "tilgung"] as MortgageCalcMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateField("calcMode", mode)}
                    className={`px-2 py-0.5 rounded-md transition-colors ${
                      input.calcMode === mode
                        ? "bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {mode === "fixed_term" ? t("modeFixedTerm") : t("modeTilgung")}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("loanAmountLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={input.loanAmount}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      setInput((prev) => ({
                        ...prev,
                        loanAmount: val,
                        homeValue: Math.max(val, prev.homeValue),
                      }));
                    }}
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("interestRateLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={30}
                    step={0.05}
                    value={input.annualRatePct}
                    onChange={(e) =>
                      updateField("annualRatePct", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-3 pr-7 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    %
                  </span>
                </div>
              </div>
            </div>

            {input.calcMode === "fixed_term" ? (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t("loanTermLabel")}
                  </label>
                  <div className="flex gap-1">
                    {[15, 20, 25, 30].map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => updateField("termYears", yr)}
                        className={`px-2 py-0.5 text-[11px] font-bold rounded-md transition-colors ${
                          input.termYears === yr
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600"
                        }`}
                      >
                        {yr}y
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="number"
                  min={1}
                  max={50}
                  step={1}
                  value={input.termYears}
                  onChange={(e) =>
                    updateField("termYears", Math.max(1, Math.round(Number(e.target.value) || 1)))
                  }
                  className="w-full px-3 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("initialTilgungLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0.5}
                    max={15}
                    step={0.25}
                    value={input.initialTilgungPct}
                    onChange={(e) =>
                      updateField("initialTilgungPct", Math.max(0.5, Number(e.target.value) || 0.5))
                    }
                    className="w-full pl-3 pr-7 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    %
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("compoundingStandardLabel")}
                </label>
                <select
                  value={input.compoundingStandard}
                  onChange={(e) =>
                    updateField("compoundingStandard", e.target.value as MortgageCompoundingStandard)
                  }
                  className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                >
                  <option value="monthly">{t("compMonthlyUsEu")}</option>
                  <option value="canadian_semiannual">{t("compCanadianSemi")}</option>
                </select>
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("homeValueLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={input.homeValue}
                    onChange={(e) =>
                      updateField("homeValue", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Extra Principal Acceleration */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <FastForward className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                {t("sectionExtraPayments")}
              </h3>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={input.biweeklyMode}
                  onChange={(e) => updateField("biweeklyMode", e.target.checked)}
                  className="w-3.5 h-3.5 accent-emerald-600 rounded"
                />
                {t("biweeklyToggle")}
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("extraMonthlyLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={input.extraMonthly}
                    onChange={(e) =>
                      updateField("extraMonthly", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("extraAnnualLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={input.extraAnnual}
                    onChange={(e) =>
                      updateField("extraAnnual", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("lumpSumLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={input.oneTimeLumpSum}
                    onChange={(e) =>
                      updateField("oneTimeLumpSum", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("lumpMonthLabel")}
                </label>
                <input
                  type="number"
                  min={1}
                  max={600}
                  step={1}
                  value={input.oneTimeLumpMonth}
                  onChange={(e) =>
                    updateField("oneTimeLumpMonth", Math.max(1, Math.round(Number(e.target.value) || 1)))
                  }
                  className="w-full px-3 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Optional PITI Escrow & PMI Collapsible */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <button
              type="button"
              onClick={() => setShowEscrow((s) => !s)}
              className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              <span>{t("sectionPitiOptional")}</span>
              <span className="text-indigo-600 dark:text-indigo-400">
                {showEscrow ? t("hideBtn") : t("showBtn")}
              </span>
            </button>

            {showEscrow && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="min-w-0">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t("propTaxAnnualLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={200}
                    value={input.annualPropertyTax}
                    onChange={(e) =>
                      updateField("annualPropertyTax", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t("insuranceAnnualLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={input.annualHomeInsurance}
                    onChange={(e) =>
                      updateField("annualHomeInsurance", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t("hoaMonthlyLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={25}
                    value={input.monthlyHoa}
                    onChange={(e) =>
                      updateField("monthlyHoa", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t("pmiMonthlyLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={25}
                    value={input.monthlyPmi}
                    onChange={(e) =>
                      updateField("monthlyPmi", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: RESULTS, SVG CHART & TABS (xl:col-span-7) */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* 4-Card KPI Summary Grid (strictly grid-cols-2 for sidebar safety) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 text-white shadow-md">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-100">
                {t("kpiMonthlyPI")}
              </div>
              <div className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight break-words">
                {fmtMoney(result.baseMonthlyPI, 2)}
              </div>
              <div className="mt-1.5 text-[11px] text-indigo-100">
                {result.month1TotalPiti > result.baseMonthlyPI + 0.01
                  ? t("kpiPitiSub", { piti: fmtMoney(result.month1TotalPiti, 2) })
                  : t("kpiMonth1SplitSub", {
                      intAmt: fmtMoney(result.month1Interest, 0),
                      prinAmt: fmtMoney(result.month1Principal, 0),
                    })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t("kpiTotalInterest")}
              </div>
              <div className="mt-1 text-2xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-400 break-words">
                {fmtMoney(result.acceleratedTotalInterest, 0)}
              </div>
              <div className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                {t("kpiTotalPaidSub", { total: fmtMoney(result.acceleratedTotalPaidPI, 0) })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                {result.hasAcceleration ? t("kpiInterestSaved") : t("kpiPayoffTimeline")}
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold text-emerald-900 dark:text-emerald-200 break-words">
                {result.hasAcceleration
                  ? fmtMoney(result.interestSaved, 0)
                  : t("yearsMonthsShort", {
                      yrs: Math.floor(result.acceleratedPayoffMonths / 12),
                      mos: result.acceleratedPayoffMonths % 12,
                    })}
              </div>
              <div className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-300/90">
                {result.hasAcceleration
                  ? t("kpiTimeSavedSub", {
                      yrs: result.yearsSaved,
                      mos: result.remMonthsSaved,
                      date: result.acceleratedPayoffLabel,
                    })
                  : t("kpiTippingSub", {
                      mo: result.acceleratedTippingPointMonth,
                      date: result.acceleratedPayoffLabel,
                    })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                {t("kpiCheckpointBal", { yr: result.checkpointYears })}
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white break-words">
                {fmtMoney(result.checkpointBalance, 0)}
              </div>
              <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                {t("kpiCheckpointIntSub", { intPaid: fmtMoney(result.checkpointInterestPaid, 0) })}
              </div>
            </div>
          </div>

          {/* Month-1 Interest vs. Principal Split Bar */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {t("month1SplitTitle")}
              </span>
              <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                <span>
                  <strong className="text-rose-600 dark:text-rose-400">
                    {month1IntPct.toFixed(1)}%
                  </strong>{" "}
                  {t("labelInterest")} ({fmtMoney(result.month1Interest, 2)})
                </span>
                <span>
                  <strong className="text-emerald-600 dark:text-emerald-400">
                    {month1PrinPct.toFixed(1)}%
                  </strong>{" "}
                  {t("labelPrincipal")} ({fmtMoney(result.month1Principal, 2)})
                </span>
              </div>
            </div>
            <svg
              viewBox="0 0 100 7"
              preserveAspectRatio="none"
              className="w-full h-3 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700"
              role="img"
              aria-label={t("month1SplitTitle")}
            >
              {month1IntPct > 0 && (
                <rect
                  x={0}
                  y={0}
                  width={month1IntPct}
                  height={7}
                  className="fill-rose-500 dark:fill-rose-400"
                />
              )}
              {month1PrinPct > 0 && (
                <rect
                  x={month1IntPct}
                  y={0}
                  width={month1PrinPct}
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
                { id: "compare", label: t("tabTermCompare") },
                { id: "schedule", label: t("tabSchedule") },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: INLINE SVG CHART & ZINSBINDUNG / MILESTONES */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    {t("chartTitle")}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" />
                      {t("legendBalance")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                      {t("legendPrincipal")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
                      {t("legendInterest")}
                    </span>
                    {result.hasAcceleration && (
                      <span className="inline-flex items-center gap-1">
                        <span className="w-3 h-0.5 bg-slate-400 inline-block" />
                        {t("legendBaseline")}
                      </span>
                    )}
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
                      <linearGradient id="mortBalGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="currentColor" className="text-indigo-500 dark:text-indigo-400" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="currentColor" className="text-indigo-500 dark:text-indigo-400" stopOpacity="0.02" />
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

                    <path d={svgChart.balArea} fill="url(#mortBalGrad)" />
                    {result.hasAcceleration && (
                      <path
                        d={svgChart.baseLine}
                        fill="none"
                        stroke="currentColor"
                        className="text-slate-400 dark:text-slate-500"
                        strokeWidth="1.8"
                        strokeDasharray="5 4"
                      />
                    )}
                    <path
                      d={svgChart.balLine}
                      fill="none"
                      stroke="currentColor"
                      className="text-indigo-500 dark:text-indigo-400"
                      strokeWidth="2.4"
                    />
                    <path
                      d={svgChart.prinLine}
                      fill="none"
                      stroke="currentColor"
                      className="text-emerald-500 dark:text-emerald-400"
                      strokeWidth="2"
                    />
                    <path
                      d={svgChart.intLine}
                      fill="none"
                      stroke="currentColor"
                      className="text-rose-500 dark:text-rose-400"
                      strokeWidth="2"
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

              {/* Checkpoint / Zinsbindung Stress Test & Milestones */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-500" />
                    {t("checkpointTitle")}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                        {t("checkpointYrLabel")}
                      </label>
                      <select
                        value={input.checkpointYears}
                        onChange={(e) => updateField("checkpointYears", Number(e.target.value))}
                        className="w-full px-2 py-1 text-xs font-semibold rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                      >
                        {[5, 7, 10, 15, 20].map((y) => (
                          <option key={y} value={y}>
                            {t("yearOption", { yr: y })}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                        {t("shockRateLabel")}
                      </label>
                      <input
                        type="number"
                        step={0.25}
                        min={0}
                        max={25}
                        value={input.refiShockRatePct}
                        onChange={(e) =>
                          updateField("refiShockRatePct", Math.max(0, Number(e.target.value) || 0))
                        }
                        className="w-full px-2 py-1 text-xs font-semibold rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowShockPI")}</span>
                    <span className="font-bold text-amber-700 dark:text-amber-300">
                      {fmtMoney(result.checkpointShockMonthlyPI, 2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowShockInterest")}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {fmtMoney(result.checkpointShockMonthlyInterest, 2)}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                  <div className="font-bold text-slate-900 dark:text-white mb-1">
                    {t("milestonesTitle")}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowTippingPoint")}</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {t("monthNumber", { mo: result.acceleratedTippingPointMonth })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowStartingLtv")}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {result.startingLtvPct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowPayoffDate")}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {result.acceleratedPayoffLabel}
                    </span>
                  </div>
                  {result.pmiDropOffMonth !== null && (
                    <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1">
                      <span className="text-slate-500 dark:text-slate-400">{t("rowPmiDrop")}</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {t("monthNumber", { mo: result.pmiDropOffMonth })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 15 / 20 / 25 / 30-YEAR COMPARISON MATRIX */}
          {activeTab === "compare" && (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-600 dark:text-slate-400">{t("termMatrixIntro")}</p>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-xs text-right">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    <tr>
                      <th className="px-3 py-2.5 text-left font-bold">{t("colTerm")}</th>
                      <th className="px-2.5 py-2.5 font-bold">{t("colMonthlyPI")}</th>
                      <th className="px-2.5 py-2.5 font-bold">{t("colTipping")}</th>
                      <th className="px-2.5 py-2.5 font-bold">{t("colTotalInt")}</th>
                      <th className="px-2.5 py-2.5 font-bold">{t("colTotalPaid")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                    {result.termComparison.map((row) => {
                      const active =
                        input.calcMode === "fixed_term" && row.termYears === input.termYears;
                      return (
                        <tr
                          key={row.termYears}
                          onClick={() =>
                            setInput((prev) => ({
                              ...prev,
                              calcMode: "fixed_term",
                              termYears: row.termYears,
                            }))
                          }
                          className={`cursor-pointer transition-colors ${
                            active
                              ? "bg-indigo-50 dark:bg-indigo-950/40 font-bold"
                              : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                          }`}
                        >
                          <td className="px-3 py-2 text-left text-slate-900 dark:text-white">
                            {t("yearOption", { yr: row.termYears })}
                          </td>
                          <td className="px-2.5 py-2 text-indigo-700 dark:text-indigo-400 font-semibold">
                            {fmtMoney(row.monthlyPI, 2)}
                          </td>
                          <td className="px-2.5 py-2 text-slate-600 dark:text-slate-400">
                            {t("monthNumber", { mo: row.tippingPointMonth })}
                          </td>
                          <td className="px-2.5 py-2 text-rose-600 dark:text-rose-400">
                            {fmtMoney(row.totalInterest, 0)}
                          </td>
                          <td className="px-2.5 py-2 text-slate-900 dark:text-white">
                            {fmtMoney(row.totalPaid, 0)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: YEARLY / MONTHLY SCHEDULE + CSV EXPORT */}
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t("downloadCsv")}
                </button>
              </div>

              <div className="overflow-x-auto max-h-[380px] rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-xs text-right">
                  <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 z-10">
                    <tr>
                      <th className="px-2.5 py-2 text-left font-bold">
                        {scheduleMode === "yearly" ? t("colYear") : t("colMonth")}
                      </th>
                      <th className="px-2.5 py-2 font-bold">{t("colPrincipal")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colInterest")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colCumInterest")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colBalance")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                    {scheduleMode === "yearly"
                      ? result.yearlySchedule.map((row) => (
                          <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="px-2.5 py-2 text-left font-semibold">
                              {row.year} ({row.calendarYear})
                            </td>
                            <td className="px-2.5 py-2 text-emerald-700 dark:text-emerald-400 font-medium">
                              {fmtMoney(row.annualPrincipal, 0)}
                            </td>
                            <td className="px-2.5 py-2 text-rose-600 dark:text-rose-400">
                              {fmtMoney(row.annualInterest, 0)}
                            </td>
                            <td className="px-2.5 py-2 text-slate-500 dark:text-slate-400">
                              {fmtMoney(row.cumulativeInterest, 0)}
                            </td>
                            <td className="px-2.5 py-2 font-bold">
                              {fmtMoney(row.endingBalance, 0)}
                            </td>
                          </tr>
                        ))
                      : result.monthlySchedule.map((row) => (
                          <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="px-2.5 py-2 text-left font-semibold">
                              {row.month} ({row.calendarYear}-{String(row.calendarMonth).padStart(2, "0")})
                            </td>
                            <td className="px-2.5 py-2 text-emerald-700 dark:text-emerald-400 font-medium">
                              {fmtMoney(row.totalPrincipal, 2)}
                            </td>
                            <td className="px-2.5 py-2 text-rose-600 dark:text-rose-400">
                              {fmtMoney(row.interest, 2)}
                            </td>
                            <td className="px-2.5 py-2 text-slate-500 dark:text-slate-400">
                              {fmtMoney(row.cumulativeInterest, 0)}
                            </td>
                            <td className="px-2.5 py-2 font-bold">
                              {fmtMoney(row.endingBalance, 2)}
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
