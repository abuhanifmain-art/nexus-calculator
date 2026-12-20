"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  AffordabilityVerdict,
  buildRentEscalationCsv,
  calculateRentAffordability,
  IncomeBasis,
  IncomeFrequency,
  RentInput,
  RentTier,
} from "@/lib/utils/rentAffordabilityEngine";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Download,
  Home,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";

interface RentCalculatorViewProps {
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

function getInitialRentConfig(locale?: string): {
  currency: string;
  input: RentInput;
} {
  if (locale === "de") {
    return {
      currency: "€",
      input: {
        incomeAmount: 3100,
        incomeFrequency: "monthly",
        incomeBasis: "net",
        effectiveTaxRatePct: 38,
        monthlyDebts: 0,
        monthlyUtilities: 210,
        targetRent: 720,
        roommates: 1,
        depositMonths: 3,
        movingAndBrokerFees: 800,
        annualRentIncreasePct: 3.0,
        projectionYears: 5,
      },
    };
  }
  if (locale === "fr") {
    return {
      currency: "€",
      input: {
        incomeAmount: 2700,
        incomeFrequency: "monthly",
        incomeBasis: "net",
        effectiveTaxRatePct: 22.86,
        monthlyDebts: 0,
        monthlyUtilities: 150,
        targetRent: 750,
        roommates: 1,
        depositMonths: 1,
        movingAndBrokerFees: 650,
        annualRentIncreasePct: 2.5,
        projectionYears: 5,
      },
    };
  }
  if (locale === "es") {
    return {
      currency: "€",
      input: {
        incomeAmount: 42000,
        incomeFrequency: "yearly",
        incomeBasis: "gross",
        effectiveTaxRatePct: 22,
        monthlyDebts: 0,
        monthlyUtilities: 200,
        targetRent: 850,
        roommates: 1,
        depositMonths: 2,
        movingAndBrokerFees: 600,
        annualRentIncreasePct: 3.0,
        projectionYears: 5,
      },
    };
  }
  return {
    currency: "$",
    input: {
      incomeAmount: 60000,
      incomeFrequency: "yearly",
      incomeBasis: "gross",
      effectiveTaxRatePct: 22,
      monthlyDebts: 300,
      monthlyUtilities: 180,
      targetRent: 1350,
      roommates: 1,
      depositMonths: 1,
      movingAndBrokerFees: 600,
      annualRentIncreasePct: 3.5,
      projectionYears: 5,
    },
  };
}

export function RentCalculatorView({ calcDef, locale }: RentCalculatorViewProps) {
  const t = useTranslations("RentCalculator");
  const initialConfig = useMemo(() => getInitialRentConfig(locale), [locale]);

  const [currency, setCurrency] = useState<string>(initialConfig.currency);
  const [input, setInput] = useState<RentInput>(initialConfig.input);
  const [activeTab, setActiveTab] = useState<"overview" | "listing" | "escalation">("overview");

  const result = useMemo(() => calculateRentAffordability(input), [input]);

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

  const fmtPct = (val: number, decimals = 1) =>
    `${val.toLocaleString(numberLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}%`;

  const updateField = <K extends keyof RentInput>(key: K, value: RentInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (key: "en" | "de" | "fr" | "es") => {
    const cfg = getInitialRentConfig(key);
    setCurrency(cfg.currency);
    setInput(cfg.input);
  };

  const handleReset = () => {
    setCurrency(initialConfig.currency);
    setInput(initialConfig.input);
  };

  const handleDownloadCsv = () => {
    const csv = buildRentEscalationCsv(result);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rent-escalation-${result.projectionYears}yr.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tierLabel = (id: RentTier["id"]): string => {
    switch (id) {
      case "conservative_net":
        return t("tierConservativeNet");
      case "balanced_net":
        return t("tierBalancedNet");
      case "eu_third_net":
        return t("tierEuThirdNet");
      case "us_gross_40x":
        return t("tierUsGross40x");
      case "debt_adjusted":
        return t("tierDebtAdjusted");
    }
  };

  const verdictConfig = (v: AffordabilityVerdict) => {
    switch (v) {
      case "comfortable":
        return {
          label: t("verdictComfortable"),
          classes:
            "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700",
        };
      case "balanced":
        return {
          label: t("verdictBalanced"),
          classes:
            "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-900/40 dark:text-sky-300 dark:border-sky-700",
        };
      case "stretch":
        return {
          label: t("verdictStretch"),
          classes:
            "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700",
        };
      case "burdened":
        return {
          label: t("verdictBurdened"),
          classes:
            "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-700",
        };
    }
  };

  // Pure Inline SVG Donut Chart for True After-Tax Monthly Budget Allocation
  const donutSlices = useMemo(() => {
    const net = Math.max(1, result.monthlyNet);
    const housing = Math.min(net, result.yourAllInHousing);
    const debts = Math.min(Math.max(0, net - housing), input.monthlyDebts);
    const remAfterFixed = Math.max(0, net - housing - debts);
    const otherNeeds = Math.min(remAfterFixed, Math.max(0, result.needs50 - housing - debts));
    const remAfterNeeds = Math.max(0, remAfterFixed - otherNeeds);
    const wants = Math.min(remAfterNeeds, result.wants30);
    const savings = Math.max(0, remAfterNeeds - wants);

    const raw = [
      { id: "housing", value: housing, color: "#0284c7", label: t("sliceHousing") },
      { id: "debts", value: debts, color: "#f43f5e", label: t("sliceDebts") },
      { id: "otherNeeds", value: otherNeeds, color: "#10b981", label: t("sliceOtherNeeds") },
      { id: "wants", value: wants, color: "#f59e0b", label: t("sliceWants") },
      { id: "savings", value: savings, color: "#6366f1", label: t("sliceSavings") },
    ].filter((s) => s.value > 0.01);

    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    return raw.map((s) => {
      const frac = s.value / net;
      const dash = frac * circumference;
      const item = {
        ...s,
        pct: frac * 100,
        dash,
        gap: Math.max(0, circumference - dash),
        offset,
        radius,
        circumference,
      };
      offset += dash;
      return item;
    });
  }, [result, input.monthlyDebts, t]);

  const vStyle = verdictConfig(result.verdict);
  const headingTitle = calcDef?.title || t("defaultTitle");

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-sky-50/90 via-white to-indigo-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/30">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-sky-600 text-white shadow-sm shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">
                {headingTitle}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t("subtitle")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label={t("currencyLabel")}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-sky-500"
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
              { id: "en", label: t("presetUs") },
              { id: "de", label: t("presetDe") },
              { id: "fr", label: t("presetFr") },
              { id: "es", label: t("presetEs") },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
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
          {/* Card 1: Income & Tax Basis */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                {t("sectionIncome")}
              </h3>
              {/* Gross vs Net Toggle */}
              <div className="inline-flex rounded-lg bg-slate-200/80 dark:bg-slate-900 p-0.5 text-[11px] font-semibold">
                {(["gross", "net"] as IncomeBasis[]).map((basis) => (
                  <button
                    key={basis}
                    type="button"
                    onClick={() => updateField("incomeBasis", basis)}
                    className={`px-2 py-0.5 rounded-md transition-colors ${
                      input.incomeBasis === basis
                        ? "bg-white dark:bg-sky-600 text-sky-700 dark:text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {basis === "gross" ? t("basisGross") : t("basisNet")}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("incomeLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={input.incomeAmount}
                    onChange={(e) =>
                      updateField("incomeAmount", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("incomeFreq")}
                </label>
                <select
                  value={input.incomeFrequency}
                  onChange={(e) =>
                    updateField("incomeFrequency", e.target.value as IncomeFrequency)
                  }
                  className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-sky-500"
                >
                  <option value="yearly">{t("yearly")}</option>
                  <option value="monthly">{t("monthly")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("effectiveTaxLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={65}
                    step={1}
                    value={input.effectiveTaxRatePct}
                    onChange={(e) =>
                      updateField("effectiveTaxRatePct", Math.max(0, Number(e.target.value) || 0))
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
                  {t("monthlyDebtsLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={input.monthlyDebts}
                    onChange={(e) =>
                      updateField("monthlyDebts", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Live Gross <-> Net Conversion Pill */}
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 text-xs">
              <span className="text-sky-800 dark:text-sky-300 font-medium">
                {t("monthlyIncomeSummary")}
              </span>
              <span className="font-bold text-sky-900 dark:text-sky-200">
                {fmtMoney(result.monthlyGross)} {t("grossShort")} → {fmtMoney(result.monthlyNet)}{" "}
                {t("netShort")}
              </span>
            </div>
          </div>

          {/* Card 2: Target Apartment, Utilities & Roommates */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              {t("sectionApartment")}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("targetRentLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={input.targetRent}
                    onChange={(e) =>
                      updateField("targetRent", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("utilitiesLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={25}
                    value={input.monthlyUtilities}
                    onChange={(e) =>
                      updateField("monthlyUtilities", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("roommatesLabel")}
                </label>
                <select
                  value={input.roommates}
                  onChange={(e) => updateField("roommates", Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n === 1 ? t("soloRenter") : t("splitWays", { count: n })}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("annualHikeLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={20}
                    step={0.5}
                    value={input.annualRentIncreasePct}
                    onChange={(e) =>
                      updateField("annualRentIncreasePct", Math.max(0, Number(e.target.value) || 0))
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

          {/* Card 3: Move-In Deposit & Fees */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              {t("sectionMoveIn")}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("depositMonthsLabel")}
                </label>
                <input
                  type="number"
                  min={0}
                  max={6}
                  step={0.5}
                  value={input.depositMonths}
                  onChange={(e) =>
                    updateField("depositMonths", Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full px-3 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("movingFeesLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={input.movingAndBrokerFees}
                    onChange={(e) =>
                      updateField("movingAndBrokerFees", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: RESULTS, SVG DONUT & TABS (xl:col-span-7) */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* 4-Card KPI Summary Grid (strictly grid-cols-2 for sidebar safety) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-gradient-to-br from-sky-600 to-blue-700 text-white shadow-md">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-100">
                {t("recommendedRent")}
              </div>
              <div className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight break-words">
                {fmtMoney(result.recommendedAllInNet30)}
                <span className="text-xs font-semibold text-sky-200 ml-1">{t("perMonthShort")}</span>
              </div>
              <div className="mt-1.5 text-[11px] text-sky-100">
                {t("kpiBasePlusUtil", {
                  base: fmtMoney(result.recommendedBaseNet30),
                  util: fmtMoney(result.yourUtilitiesShare),
                })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t("maxRent")}
              </div>
              <div className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white break-words">
                {fmtMoney(result.maxGross40xAllIn)}
                <span className="text-xs font-semibold text-slate-400 ml-1">{t("perMonthShort")}</span>
              </div>
              <div className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                {t("kpiLandlordSub", { euCap: fmtMoney(result.maxEuNetThirdAllIn) })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t("kpiDebtAdjusted")}
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold text-emerald-900 dark:text-emerald-200 break-words">
                {fmtMoney(result.debtAdjustedAllIn)}
                <span className="text-xs font-semibold ml-1">{t("perMonthShort")}</span>
              </div>
              <div className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-300/90">
                {t("kpiDebtAdjustedSub", { base: fmtMoney(result.debtAdjustedBase) })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t("kpiListingCheck")}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${vStyle.classes}`}>
                  {vStyle.label}
                </span>
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white break-words">
                {fmtMoney(result.yourAllInHousing)}
                <span className="text-xs font-semibold text-slate-400 ml-1">{t("perMonthShort")}</span>
              </div>
              <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                {t("kpiListingShareSub", {
                  netPct: fmtPct(result.housingPctOfNet),
                  dtiPct: fmtPct(result.backEndDtiNetPct),
                })}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
            {(
              [
                { id: "overview", label: t("tabOverview") },
                { id: "listing", label: t("tabListing") },
                { id: "escalation", label: t("tabEscalation") },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? "bg-sky-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: TRUE AFTER-TAX 50/30/20 SVG DONUT + 5-TIER BENCHMARK TABLE */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              {/* Interactive After-Tax 50/30/20 Donut Chart */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    {t("budgetBreakdown")}
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("afterTaxBadge", { net: fmtMoney(result.monthlyNet) })}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-5 flex justify-center">
                    <svg
                      viewBox="0 0 160 160"
                      className="w-36 h-36"
                      role="img"
                      aria-label={t("budgetBreakdown")}
                    >
                      <circle
                        cx="80"
                        cy="80"
                        r="58"
                        fill="none"
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeWidth="22"
                      />
                      <g transform="rotate(-90 80 80)">
                        {donutSlices.map((s) => (
                          <circle
                            key={s.id}
                            cx="80"
                            cy="80"
                            r={s.radius}
                            fill="none"
                            stroke={s.color}
                            strokeWidth="22"
                            strokeDasharray={`${s.dash} ${s.gap}`}
                            strokeDashoffset={-s.offset}
                          />
                        ))}
                      </g>
                      <text
                        x="80"
                        y="75"
                        textAnchor="middle"
                        className="fill-slate-900 dark:fill-white text-[13px] font-extrabold"
                      >
                        {fmtMoney(result.monthlyNet)}
                      </text>
                      <text
                        x="80"
                        y="91"
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[9px] font-semibold uppercase"
                      >
                        {t("netMonthlyShort")}
                      </text>
                    </svg>
                  </div>

                  <div className="sm:col-span-7 space-y-2 text-xs">
                    {donutSlices.map((s) => (
                      <div key={s.id} className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: s.color }}
                          />
                          <span className="truncate">{s.label}</span>
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white shrink-0">
                          {fmtMoney(s.value)}{" "}
                          <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                            ({fmtPct(s.pct)})
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Classic 50 / 30 / 20 After-Tax Strip */}
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50">
                    <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                      {t("needs")} (50%)
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {fmtMoney(result.needs50)}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50">
                    <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                      {t("wants")} (30%)
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {fmtMoney(result.wants30)}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/50">
                    <div className="text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                      {t("savings")} (20%)
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {fmtMoney(result.savings20)}
                    </div>
                  </div>
                </div>
              </div>

              {/* 5-Tier Affordability Table (click any row to test that tier's base rent) */}
              <div className="space-y-1.5">
                <p className="text-xs text-slate-600 dark:text-slate-400">{t("tiersHint")}</p>
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                  <table className="w-full text-xs text-right">
                    <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                      <tr>
                        <th className="px-3 py-2 text-left font-bold">{t("colRule")}</th>
                        <th className="px-2.5 py-2 font-bold">{t("colAllIn")}</th>
                        <th className="px-2.5 py-2 font-bold">{t("colBaseRent")}</th>
                        <th className="px-2.5 py-2 font-bold">{t("colPctNet")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                      {result.tiers.map((tier) => (
                        <tr
                          key={tier.id}
                          onClick={() =>
                            updateField(
                              "targetRent",
                              Math.round(tier.baseRentMonthly * input.roommates),
                            )
                          }
                          className="cursor-pointer hover:bg-sky-50/70 dark:hover:bg-sky-950/30 transition-colors"
                        >
                          <td className="px-3 py-2 text-left font-semibold text-slate-900 dark:text-white">
                            {tierLabel(tier.id)}
                          </td>
                          <td className="px-2.5 py-2 font-bold text-sky-700 dark:text-sky-400">
                            {fmtMoney(tier.allInMonthly)}
                          </td>
                          <td className="px-2.5 py-2 text-slate-800 dark:text-slate-200">
                            {fmtMoney(tier.baseRentMonthly)}
                          </td>
                          <td className="px-2.5 py-2 text-slate-600 dark:text-slate-400">
                            {fmtPct(tier.pctOfNet)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LISTING STRESS TEST, LANDLORD APPROVAL & MOVE-IN CASH */}
          {activeTab === "listing" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Landlord Approval Checks */}
                <div className="p-4 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    {t("landlordTestsTitle")}
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-700/60">
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {t("test40xTitle")}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t("testReqIncome", { amt: fmtMoney(result.requiredAnnualGross40x) })}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold shrink-0 ${
                        result.passes40xGross
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                          : "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300"
                      }`}
                    >
                      {result.passes40xGross ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      {result.passes40xGross ? t("badgePass") : t("badgeShort")}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-700/60">
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {t("test3xNetTitle")}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t("testReqNet", { amt: fmtMoney(result.requiredMonthlyNet3x) })}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold shrink-0 ${
                        result.passes3xNet
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                          : "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300"
                      }`}
                    >
                      {result.passes3xNet ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      {result.passes3xNet ? t("badgePass") : t("badgeShort")}
                    </span>
                  </div>

                  <div className="flex justify-between pt-1">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowGuarantor80x")}</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {fmtMoney(result.guarantorAnnualIncome80x)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">{t("rowBackEndDti")}</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {fmtPct(result.backEndDtiGrossPct)} {t("grossShort")} /{" "}
                      {fmtPct(result.backEndDtiNetPct)} {t("netShort")}
                    </span>
                  </div>
                </div>

                {/* Move-In Cash Required */}
                <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 space-y-2 text-xs">
                  <div className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    {t("moveInCashTitle")}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-800/80 dark:text-amber-300/80">
                      {t("moveInFirstMo")}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {fmtMoney(result.moveInFirstMonth)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-800/80 dark:text-amber-300/80">
                      {t("moveInDeposit", { mo: input.depositMonths })}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {fmtMoney(result.moveInSecurityDeposit)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-800/80 dark:text-amber-300/80">
                      {t("moveInFeesRow")}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {fmtMoney(result.moveInFees)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-amber-200 dark:border-amber-800/60 pt-2 text-sm">
                    <span className="font-bold text-amber-900 dark:text-amber-200">
                      {t("moveInTotal")}
                    </span>
                    <span className="font-extrabold text-amber-900 dark:text-amber-100">
                      {fmtMoney(result.totalMoveInCash)}
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80 pt-1">
                    {t("cashLeftNote", {
                      left: fmtMoney(result.monthlyCashLeftAfterHousingAndDebt),
                    })}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MULTI-YEAR RENT ESCALATION & CSV */}
          {activeTab === "escalation" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <TrendingUp className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span>
                    {t("escalationSummary", {
                      yrs: result.projectionYears,
                      total: fmtMoney(result.totalProjectedHousingCost),
                      finalMo: fmtMoney(result.finalYearMonthlyAllIn),
                    })}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-sky-600 hover:bg-sky-700 text-white transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t("downloadCsv")}
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-xs text-right">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    <tr>
                      <th className="px-2.5 py-2 text-left font-bold">{t("colYear")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colBaseRent")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colAllIn")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colAnnualTotal")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colCumulative")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colPctNet")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                    {result.escalationSchedule.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-2.5 py-2 text-left font-semibold">{row.year}</td>
                        <td className="px-2.5 py-2">{fmtMoney(row.monthlyBaseRent)}</td>
                        <td className="px-2.5 py-2 font-bold text-sky-700 dark:text-sky-400">
                          {fmtMoney(row.monthlyAllIn)}
                        </td>
                        <td className="px-2.5 py-2">{fmtMoney(row.annualHousingCost)}</td>
                        <td className="px-2.5 py-2">{fmtMoney(row.cumulativeHousingCost)}</td>
                        <td className="px-2.5 py-2">{fmtPct(row.shareOfCurrentNetPct)}</td>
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
