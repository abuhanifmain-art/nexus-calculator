"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  buildHysaCsv,
  calculateHysa,
  CompoundingFrequency,
  ContributionFrequency,
  ContributionTiming,
  DepositInsuranceRegime,
  HysaInput,
  RateInputMode,
  TAX_PRESETS,
  TaxPresetId,
  TaxTiming,
} from "@/lib/utils/hysaEngine";
import {
  AlertTriangle,
  ArrowUpRight,
  Download,
  Landmark,
  Percent,
  PiggyBank,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

interface HysaCalculatorViewProps {
  calcDef?: CalculatorDef;
  locale?: string;
}

interface CurrencyOption {
  code: string;
  symbol: string;
  label: string;
}

const CURRENCIES: CurrencyOption[] = [
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "CAD", symbol: "C$", label: "CAD (C$)" },
  { code: "CHF", symbol: "CHF ", label: "CHF" },
];

function getInitialLocaleConfig(locale?: string): {
  currency: string;
  input: HysaInput;
} {
  if (locale === "de") {
    return {
      currency: "€",
      input: {
        initialDeposit: 15000,
        contributionAmount: 400,
        contributionFrequency: "monthly",
        contributionTiming: "end",
        rateInputMode: "apr",
        ratePct: 3.4,
        compoundingFrequency: 12,
        horizonMonths: 36,
        traditionalBankApyPct: 0.1,
        inflationRatePct: 2.2,
        taxPreset: "de_single",
        federalTaxRatePct: 26.375,
        stateTaxRatePct: 0,
        annualTaxAllowance: 1000,
        taxTiming: "monthly",
        enablePromo: false,
        promoRatePct: 3.8,
        promoMonths: 4,
        enableBalanceCap: false,
        balanceCapAmount: 50000,
        excessRatePct: 1.1,
        monthlyExpenses: 2500,
        insuranceRegime: "eu_single",
      },
    };
  }
  if (locale === "fr") {
    return {
      currency: "€",
      input: {
        initialDeposit: 25000,
        contributionAmount: 300,
        contributionFrequency: "monthly",
        contributionTiming: "end",
        rateInputMode: "apr",
        ratePct: 3.6,
        compoundingFrequency: 12,
        horizonMonths: 24,
        traditionalBankApyPct: 0.5,
        inflationRatePct: 2.0,
        taxPreset: "fr_pfu",
        federalTaxRatePct: 30,
        stateTaxRatePct: 0,
        annualTaxAllowance: 0,
        taxTiming: "monthly",
        enablePromo: false,
        promoRatePct: 5.0,
        promoMonths: 3,
        enableBalanceCap: false,
        balanceCapAmount: 22950,
        excessRatePct: 1.5,
        monthlyExpenses: 2500,
        insuranceRegime: "eu_single",
      },
    };
  }
  if (locale === "es") {
    return {
      currency: "€",
      input: {
        initialDeposit: 15000,
        contributionAmount: 250,
        contributionFrequency: "monthly",
        contributionTiming: "end",
        rateInputMode: "apr",
        ratePct: 3.6,
        compoundingFrequency: 12,
        horizonMonths: 36,
        traditionalBankApyPct: 0.15,
        inflationRatePct: 2.4,
        taxPreset: "es_irpf",
        federalTaxRatePct: 19,
        stateTaxRatePct: 0,
        annualTaxAllowance: 0,
        taxTiming: "monthly",
        enablePromo: false,
        promoRatePct: 5.0,
        promoMonths: 3,
        enableBalanceCap: false,
        balanceCapAmount: 10000,
        excessRatePct: 0,
        monthlyExpenses: 2200,
        insuranceRegime: "eu_single",
      },
    };
  }
  return {
    currency: "$",
    input: {
      initialDeposit: 15000,
      contributionAmount: 300,
      contributionFrequency: "monthly",
      contributionTiming: "end",
      rateInputMode: "apy",
      ratePct: 4.5,
      compoundingFrequency: 365,
      horizonMonths: 60,
      traditionalBankApyPct: 0.39,
      inflationRatePct: 2.5,
      taxPreset: "us_taxable",
      federalTaxRatePct: 24,
      stateTaxRatePct: 5,
      annualTaxAllowance: 0,
      taxTiming: "annual",
      enablePromo: false,
      promoRatePct: 5.0,
      promoMonths: 3,
      enableBalanceCap: false,
      balanceCapAmount: 10000,
      excessRatePct: 0.5,
      monthlyExpenses: 4000,
      insuranceRegime: "fdic_single",
    },
  };
}

export function HysaCalculatorView({ calcDef, locale }: HysaCalculatorViewProps) {
  const t = useTranslations("HysaCalculator");
  const initialConfig = useMemo(() => getInitialLocaleConfig(locale), [locale]);

  const [currency, setCurrency] = useState<string>(initialConfig.currency);
  const [input, setInput] = useState<HysaInput>(initialConfig.input);
  const [horizonUnit, setHorizonUnit] = useState<"years" | "months">("years");
  const [activeTab, setActiveTab] = useState<"overview" | "compare" | "schedule">("overview");
  const [scheduleMode, setScheduleMode] = useState<"yearly" | "monthly">("yearly");

  const result = useMemo(() => calculateHysa(input), [input]);

  // Tax-free benchmark (same HYSA rate, 0% tax) for Tab 2 comparison
  const taxFreeBenchmark = useMemo(
    () =>
      calculateHysa({
        ...input,
        taxPreset: "tax_free",
        federalTaxRatePct: 0,
        stateTaxRatePct: 0,
        annualTaxAllowance: 0,
      }),
    [input],
  );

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

  const fmtPct = (val: number, decimals = 2) =>
    `${val.toLocaleString(numberLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}%`;

  const updateField = <K extends keyof HysaInput>(key: K, value: HysaInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const applyTaxPreset = (presetId: TaxPresetId) => {
    if (presetId === "custom") {
      updateField("taxPreset", "custom");
      return;
    }
    const cfg = TAX_PRESETS[presetId];
    setInput((prev) => ({
      ...prev,
      taxPreset: presetId,
      federalTaxRatePct: cfg.federalTaxRatePct,
      stateTaxRatePct: cfg.stateTaxRatePct,
      annualTaxAllowance: cfg.annualTaxAllowance,
      taxTiming: cfg.taxTiming,
    }));
  };

  const applyQuickScenario = (presetKey: "us" | "de" | "fr" | "es") => {
    const cfg = getInitialLocaleConfig(presetKey === "us" ? "en" : presetKey);
    setCurrency(cfg.currency);
    if (presetKey === "fr") {
      setInput({
        ...cfg.input,
        ratePct: 2.0,
        enablePromo: true,
        promoRatePct: 5.0,
        promoMonths: 3,
      });
    } else {
      setInput(cfg.input);
    }
    setHorizonUnit("years");
  };

  const handleReset = () => {
    setCurrency(initialConfig.currency);
    setInput(initialConfig.input);
    setHorizonUnit("years");
  };

  const handleDownloadCsv = () => {
    const csv = buildHysaCsv(result, scheduleMode);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hysa-schedule-${scheduleMode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure inline SVG growth chart points (year 0 .. N)
  const chartPoints = useMemo(() => {
    const pts = [
      {
        label: "0",
        deposits: input.initialDeposit,
        netBalance: input.initialDeposit,
        tradBalance: input.initialDeposit,
        realBalance: input.initialDeposit,
      },
      ...result.yearlySchedule.map((row) => ({
        label: `${row.year}`,
        deposits: row.cumulativeDeposits,
        netBalance: row.afterTaxEndingBalance,
        tradBalance: row.traditionalAfterTaxBalance,
        realBalance: row.realAfterTaxBalance,
      })),
    ];
    return pts;
  }, [input.initialDeposit, result.yearlySchedule]);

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
        Math.max(p.netBalance, p.deposits, p.tradBalance, p.realBalance),
      ),
    );
    const yScale = (v: number) => padT + plotH - (v / maxVal) * plotH;
    const xScale = (idx: number) =>
      chartPoints.length <= 1
        ? padL
        : padL + (idx / (chartPoints.length - 1)) * plotW;

    const buildLine = (key: "deposits" | "netBalance" | "tradBalance" | "realBalance") =>
      chartPoints
        .map((p, i) => `${i === 0 ? "M" : "L"}${xScale(i).toFixed(1)},${yScale(p[key]).toFixed(1)}`)
        .join(" ");

    const netArea =
      `${buildLine("netBalance")} L${xScale(chartPoints.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;
    const depArea =
      `${buildLine("deposits")} L${xScale(chartPoints.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;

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
      padT,
      plotW,
      plotH,
      netArea,
      depArea,
      netLine: buildLine("netBalance"),
      depLine: buildLine("deposits"),
      tradLine: buildLine("tradBalance"),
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

  const horizonDisplayValue =
    horizonUnit === "years"
      ? Number((input.horizonMonths / 12).toFixed(2))
      : input.horizonMonths;

  const handleHorizonChange = (val: number) => {
    if (!Number.isFinite(val) || val <= 0) return;
    const months =
      horizonUnit === "years" ? Math.max(1, Math.round(val * 12)) : Math.max(1, Math.round(val));
    updateField("horizonMonths", Math.min(600, months));
  };

  const headingTitle = calcDef?.title || t("defaultTitle");

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header Bar */}
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-50/80 via-white to-teal-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-sm shrink-0">
              <PiggyBank className="w-5 h-5" />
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
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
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
              { id: "us", label: t("presetUsHysa") },
              { id: "de", label: t("presetDeTagesgeld") },
              { id: "fr", label: t("presetFrLivret") },
              { id: "es", label: t("presetEsRemunerada") },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyQuickScenario(p.id)}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sidebar-Safe Responsive Grid (Strictly xl:grid-cols-12) */}
      <div className="p-4 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN: INPUTS (xl:col-span-5) */}
        <div className="xl:col-span-5 min-w-0 space-y-5">
          {/* Card 1: Deposit & Rate */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                {t("sectionAccount")}
              </h3>
              {/* Rate Input Mode Toggle: APY vs APR */}
              <div className="inline-flex rounded-lg bg-slate-200/80 dark:bg-slate-900 p-0.5 text-[11px] font-semibold">
                {(["apy", "apr"] as RateInputMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateField("rateInputMode", mode)}
                    className={`px-2 py-1 rounded-md transition-colors ${
                      input.rateInputMode === mode
                        ? "bg-white dark:bg-emerald-600 text-emerald-700 dark:text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                    }`}
                  >
                    {mode === "apy" ? t("modeApy") : t("modeApr")}
                  </button>
                ))}
              </div>
            </div>

            {/* Initial Deposit & Recurring Contribution */}
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("initialDeposit")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={input.initialDeposit}
                    onChange={(e) => updateField("initialDeposit", Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("recurringDeposit")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={input.contributionAmount}
                    onChange={(e) =>
                      updateField("contributionAmount", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Contribution Frequency & Timing */}
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("depositFrequency")}
                </label>
                <select
                  value={input.contributionFrequency}
                  onChange={(e) =>
                    updateField("contributionFrequency", e.target.value as ContributionFrequency)
                  }
                  className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="monthly">{t("freqMonthly")}</option>
                  <option value="biweekly">{t("freqBiweekly")}</option>
                  <option value="weekly">{t("freqWeekly")}</option>
                  <option value="quarterly">{t("freqQuarterly")}</option>
                  <option value="annually">{t("freqAnnually")}</option>
                </select>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("depositTiming")}
                </label>
                <select
                  value={input.contributionTiming}
                  onChange={(e) =>
                    updateField("contributionTiming", e.target.value as ContributionTiming)
                  }
                  className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="end">{t("timingEnd")}</option>
                  <option value="beginning">{t("timingBeginning")}</option>
                </select>
              </div>
            </div>

            {/* Interest Rate & Compounding Frequency */}
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {input.rateInputMode === "apy" ? t("apyRateLabel") : t("aprRateLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={50}
                    step={0.05}
                    value={input.ratePct}
                    onChange={(e) => updateField("ratePct", Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-3 pr-7 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                    %
                  </span>
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("compoundingLabel")}
                </label>
                <select
                  value={input.compoundingFrequency}
                  onChange={(e) =>
                    updateField("compoundingFrequency", Number(e.target.value) as CompoundingFrequency)
                  }
                  className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value={365}>{t("compDaily")}</option>
                  <option value={12}>{t("compMonthly")}</option>
                  <option value={4}>{t("compQuarterly")}</option>
                  <option value={2}>{t("compSemiAnnually")}</option>
                  <option value={1}>{t("compAnnually")}</option>
                </select>
              </div>
            </div>

            {/* Live APY <-> APR Equivalence Pill */}
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs">
              <span className="text-emerald-800 dark:text-emerald-300 font-medium">
                {t("rateConversionHint")}
              </span>
              <span className="font-bold text-emerald-900 dark:text-emerald-200">
                {fmtPct(result.nominalAprPct, 3)} APR = {fmtPct(result.effectiveApyPct, 3)} APY
              </span>
            </div>

            {/* Savings Horizon */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("horizonLabel")}
                </label>
                <div className="inline-flex rounded-md bg-slate-200/80 dark:bg-slate-900 p-0.5 text-[11px] font-semibold">
                  {(["years", "months"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setHorizonUnit(u)}
                      className={`px-2 py-0.5 rounded transition-colors ${
                        horizonUnit === u
                          ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {u === "years" ? t("unitYears") : t("unitMonths")}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={horizonUnit === "years" ? 1 : 3}
                  max={horizonUnit === "years" ? 30 : 120}
                  step={1}
                  value={Math.min(
                    horizonUnit === "years" ? 30 : 120,
                    Math.max(horizonUnit === "years" ? 1 : 3, Math.round(horizonDisplayValue)),
                  )}
                  onChange={(e) => handleHorizonChange(Number(e.target.value))}
                  className="flex-1 accent-emerald-600"
                />
                <input
                  type="number"
                  min={1}
                  max={horizonUnit === "years" ? 50 : 600}
                  step={1}
                  value={horizonDisplayValue}
                  onChange={(e) => handleHorizonChange(Number(e.target.value))}
                  className="w-20 px-2.5 py-1.5 text-sm font-semibold text-center rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Taxes, Inflation & Benchmark */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              {t("sectionTaxInflation")}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t("taxPresetLabel")}
              </label>
              <select
                value={input.taxPreset}
                onChange={(e) => applyTaxPreset(e.target.value as TaxPresetId)}
                className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="us_taxable">{t("taxPresetUs")}</option>
                <option value="de_single">{t("taxPresetDeSingle")}</option>
                <option value="de_joint">{t("taxPresetDeJoint")}</option>
                <option value="fr_pfu">{t("taxPresetFrPfu")}</option>
                <option value="es_irpf">{t("taxPresetEsIrpf")}</option>
                <option value="tax_free">{t("taxPresetTaxFree")}</option>
                <option value="custom">{t("taxPresetCustom")}</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("federalTaxLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={0.5}
                    value={input.federalTaxRatePct}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        taxPreset: "custom",
                        federalTaxRatePct: Math.max(0, Number(e.target.value) || 0),
                      }))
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
                  {t("stateTaxLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={20}
                    step={0.5}
                    value={input.stateTaxRatePct}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        taxPreset: "custom",
                        stateTaxRatePct: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-full pl-3 pr-7 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    %
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("annualAllowanceLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={input.annualTaxAllowance}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        taxPreset: "custom",
                        annualTaxAllowance: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("taxTimingLabel")}
                </label>
                <select
                  value={input.taxTiming}
                  onChange={(e) => updateField("taxTiming", e.target.value as TaxTiming)}
                  className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                >
                  <option value="annual">{t("taxTimingAnnual")}</option>
                  <option value="monthly">{t("taxTimingMonthly")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("inflationLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={20}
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

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("traditionalBankLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={15}
                    step={0.05}
                    value={input.traditionalBankApyPct}
                    onChange={(e) =>
                      updateField("traditionalBankApyPct", Math.max(0, Number(e.target.value) || 0))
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

          {/* Card 3: Emergency Fund & Deposit Protection */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              {t("sectionSafety")}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("monthlyExpensesLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={250}
                    value={input.monthlyExpenses}
                    onChange={(e) =>
                      updateField("monthlyExpenses", Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-full pl-8 pr-2.5 py-2 text-sm font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t("insuranceRegimeLabel")}
                </label>
                <select
                  value={input.insuranceRegime}
                  onChange={(e) =>
                    updateField("insuranceRegime", e.target.value as DepositInsuranceRegime)
                  }
                  className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                >
                  <option value="fdic_single">{t("insFdicSingle")}</option>
                  <option value="fdic_joint">{t("insFdicJoint")}</option>
                  <option value="eu_single">{t("insEuSingle")}</option>
                  <option value="eu_joint">{t("insEuJoint")}</option>
                  <option value="uk_single">{t("insUkSingle")}</option>
                  <option value="ch_single">{t("insChSingle")}</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: RESULTS, CHARTS & TABS (xl:col-span-7) */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* 4-Card KPI Summary Grid (strictly grid-cols-2 for sidebar safety) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                {t("kpiAfterTaxBalance")}
              </div>
              <div className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight break-words">
                {fmtMoney(result.afterTaxEndingBalance, 2)}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-emerald-100">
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
                {t("kpiNetInterest")}
              </div>
              <div className="mt-1 text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 break-words">
                +{fmtMoney(result.totalNetInterest, 2)}
              </div>
              <div className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                {t("kpiGrossTaxSub", {
                  gross: fmtMoney(result.totalGrossInterest, 0),
                  tax: fmtMoney(result.totalTaxPaid, 0),
                })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                {t("kpiExtraVsBank")}
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-extrabold text-amber-900 dark:text-amber-200 break-words">
                +{fmtMoney(result.extraNetInterestVsTraditional, 2)}
              </div>
              <div className="mt-1 text-[11px] text-amber-700 dark:text-amber-300/90">
                {t("kpiVsBankSub", {
                  bankRate: fmtPct(input.traditionalBankApyPct, 2),
                  grossExtra: fmtMoney(result.extraGrossInterestVsTraditional, 0),
                })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
                {t("kpiAfterTaxRealApy")}
              </div>
              <div className="mt-1 flex items-baseline gap-2 flex-wrap">
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                  {fmtPct(result.afterTaxApyPct, 2)}
                </span>
                <span
                  className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                    result.realAfterTaxApyPct >= 0
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                      : "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300"
                  }`}
                >
                  {result.realAfterTaxApyPct >= 0 ? "+" : ""}
                  {fmtPct(result.realAfterTaxApyPct, 2)} {t("realTag")}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                {t("kpiDailyMonthlySub", {
                  daily: fmtMoney(result.dailyInterestAtStart, 2),
                  monthly: fmtMoney(result.averageMonthlyNetInterest, 0),
                })}
              </div>
            </div>
          </div>

          {/* Adaptive Inline SVG Deposits vs. Net Interest Composition Bar */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
            {(() => {
              const totalEnd = Math.max(result.afterTaxEndingBalance, 0.01);
              const depPct = Math.max(0, Math.min(100, (result.totalContributions / totalEnd) * 100));
              const netIntPct = Math.max(0, Math.min(100 - depPct, (result.totalNetInterest / totalEnd) * 100));
              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      {t("breakdownCashTitle")}
                    </span>
                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                      <span>
                        <strong className="text-blue-600 dark:text-blue-400">{depPct.toFixed(1)}%</strong>{" "}
                        {t("rowTotalDeposits")}
                      </span>
                      <span>
                        <strong className="text-emerald-600 dark:text-emerald-400">{netIntPct.toFixed(1)}%</strong>{" "}
                        {t("legendNetBalance")}
                      </span>
                    </div>
                  </div>
                  <svg
                    viewBox="0 0 100 7"
                    preserveAspectRatio="none"
                    className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"
                    role="img"
                    aria-label={t("breakdownCashTitle")}
                  >
                    {depPct > 0 && (
                      <rect x={0} y={0} width={depPct} height={7} className="fill-blue-600 dark:fill-blue-400" />
                    )}
                    {netIntPct > 0 && (
                      <rect x={depPct} y={0} width={netIntPct} height={7} className="fill-emerald-500 dark:fill-emerald-400" />
                    )}
                  </svg>
                </>
              );
            })()}
          </div>

          {/* Tabs Navigation */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
            {(
              [
                { id: "overview", label: t("tabOverview") },
                { id: "compare", label: t("tabPromoCompare") },
                { id: "schedule", label: t("tabSchedule") },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: OVERVIEW, INLINE SVG CHART, TAX & SAFETY */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              {/* Native Inline SVG Stacked Trajectory Chart */}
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
                      {t("legendNetBalance")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-amber-500 inline-block" />
                      {t("legendTradBank")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-3 h-0.5 bg-violet-500 inline-block" />
                      {t("legendRealBalance")}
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
                      <linearGradient id="hysaNetGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="currentColor" className="text-emerald-500 dark:text-emerald-400" stopOpacity="0.38" />
                        <stop offset="100%" stopColor="currentColor" className="text-emerald-500 dark:text-emerald-400" stopOpacity="0.06" />
                      </linearGradient>
                      <linearGradient id="hysaDepGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="currentColor" className="text-blue-500 dark:text-blue-400" stopOpacity="0.32" />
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

                    <path d={svgChart.netArea} fill="url(#hysaNetGrad)" />
                    <path d={svgChart.depArea} fill="url(#hysaDepGrad)" />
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
                      d={svgChart.tradLine}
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

              {/* Tax, Treasury Equivalent & Purchasing Power Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {t("breakdownCashTitle")}
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">{t("rowTotalDeposits")}</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {fmtMoney(result.totalContributions, 2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">{t("rowGrossInterest")}</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        +{fmtMoney(result.totalGrossInterest, 2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">
                        {t("rowTotalTaxes", { pct: fmtPct(result.combinedTaxRatePct, 2) })}
                      </span>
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
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {t("breakdownSafetyTitle")}
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {result.treasuryEquivalentYieldPct !== null && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">
                          {t("rowTreasuryEquiv")}
                        </span>
                        <span className="font-bold text-blue-600 dark:text-blue-400 shrink-0">
                          {fmtPct(result.treasuryEquivalentYieldPct, 2)}
                        </span>
                      </div>
                    )}
                    {result.emergencyMonthsStart !== null && result.emergencyMonthsEnd !== null && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">
                          {t("rowEmergencyRunway")}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white shrink-0">
                          {result.emergencyMonthsStart.toFixed(1)} →{" "}
                          {result.emergencyMonthsEnd.toFixed(1)} {t("unitMoShort")}
                        </span>
                      </div>
                    )}
                    {result.monthlyExpenses > 0 && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">
                          {t("rowSixMonthGoal")}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white shrink-0">
                          {result.monthsToSixMonthGoal === 0
                            ? t("goalReachedNow")
                            : result.monthsToSixMonthGoal !== null
                              ? t("goalReachedInMo", { mo: result.monthsToSixMonthGoal })
                              : t("goalBeyondHorizon")}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2 border-t border-slate-200 dark:border-slate-700 pt-1.5">
                      <span className="text-slate-500 dark:text-slate-400">
                        {t("rowInsuranceStatus")}
                      </span>
                      <span
                        className={`font-bold shrink-0 inline-flex items-center gap-1 ${
                          result.isOverInsuredLimit
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {result.isOverInsuredLimit ? (
                          <>
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {t("insuranceOverCap", {
                              excess: fmtMoney(result.uninsuredExcess, 0),
                            })}
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {t("insuranceCovered", { cap: fmtMoney(result.insuranceLimit, 0) })}
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PROMO RATE CLIFF, BALANCE CAP & ACCOUNT COMPARISON */}
          {activeTab === "compare" && (
            <div className="space-y-4">
              {/* Interactive Promo Cliff & Balance Cap Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Teaser / Promo Rate Cliff */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      {t("promoToggleLabel")}
                    </span>
                    <input
                      type="checkbox"
                      checked={input.enablePromo}
                      onChange={(e) => updateField("enablePromo", e.target.checked)}
                      className="w-4 h-4 accent-emerald-600 rounded"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                        {t("promoRateLabel")}
                      </label>
                      <input
                        type="number"
                        step={0.1}
                        min={0}
                        max={50}
                        disabled={!input.enablePromo}
                        value={input.promoRatePct}
                        onChange={(e) =>
                          updateField("promoRatePct", Math.max(0, Number(e.target.value) || 0))
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 disabled:opacity-50 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                        {t("promoMonthsLabel")}
                      </label>
                      <input
                        type="number"
                        step={1}
                        min={1}
                        max={60}
                        disabled={!input.enablePromo}
                        value={input.promoMonths}
                        onChange={(e) =>
                          updateField("promoMonths", Math.max(1, Number(e.target.value) || 1))
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 disabled:opacity-50 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Balance Cap */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                      {t("capToggleLabel")}
                    </span>
                    <input
                      type="checkbox"
                      checked={input.enableBalanceCap}
                      onChange={(e) => updateField("enableBalanceCap", e.target.checked)}
                      className="w-4 h-4 accent-emerald-600 rounded"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                        {t("capAmountLabel")}
                      </label>
                      <input
                        type="number"
                        step={1000}
                        min={0}
                        disabled={!input.enableBalanceCap}
                        value={input.balanceCapAmount}
                        onChange={(e) =>
                          updateField("balanceCapAmount", Math.max(0, Number(e.target.value) || 0))
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 disabled:opacity-50 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                        {t("capExcessRateLabel")}
                      </label>
                      <input
                        type="number"
                        step={0.1}
                        min={0}
                        max={50}
                        disabled={!input.enableBalanceCap}
                        value={input.excessRatePct}
                        onChange={(e) =>
                          updateField("excessRatePct", Math.max(0, Number(e.target.value) || 0))
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 disabled:opacity-50 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {result.hasPromoOrCap && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {t("blendedSummary", {
                      yr1: fmtPct(result.year1BlendedApyPct, 2),
                      full: fmtPct(result.blendedAnnualizedApyPct, 2),
                    })}
                  </span>
                  <strong className={result.promoOrCapNetDelta >= 0 ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}>
                    {result.promoOrCapNetDelta >= 0 ? "+" : ""}
                    {fmtMoney(result.promoOrCapNetDelta, 2)} {t("vsSteadyLabel")}
                  </strong>
                </div>
              )}

              {/* Side-by-Side Comparison Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    <tr>
                      <th className="px-3 py-2.5 font-bold">{t("compColAccount")}</th>
                      <th className="px-3 py-2.5 font-bold text-right">{t("compColApy")}</th>
                      <th className="px-3 py-2.5 font-bold text-right">{t("compColNetInt")}</th>
                      <th className="px-3 py-2.5 font-bold text-right">{t("compColEndBal")}</th>
                      <th className="px-3 py-2.5 font-bold text-right">{t("compColRealBal")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700/80 bg-white dark:bg-slate-900">
                    <tr className="bg-emerald-50/50 dark:bg-emerald-950/20 font-semibold">
                      <td className="px-3 py-2.5 text-emerald-900 dark:text-emerald-300">
                        {t("compRowYourHysa")}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-900 dark:text-white">
                        {fmtPct(
                          result.hasPromoOrCap ? result.blendedAnnualizedApyPct : result.effectiveApyPct,
                          2,
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right text-emerald-700 dark:text-emerald-400">
                        +{fmtMoney(result.totalNetInterest, 2)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-900 dark:text-white">
                        {fmtMoney(result.afterTaxEndingBalance, 2)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-300">
                        {fmtMoney(result.realAfterTaxEndingBalance, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2.5 text-slate-700 dark:text-slate-200">
                        {t("compRowTaxFree")}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-300">
                        {fmtPct(taxFreeBenchmark.effectiveApyPct, 2)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-blue-600 dark:text-blue-400">
                        +{fmtMoney(taxFreeBenchmark.totalNetInterest, 2)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold text-slate-900 dark:text-white">
                        {fmtMoney(taxFreeBenchmark.afterTaxEndingBalance, 2)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-300">
                        {fmtMoney(taxFreeBenchmark.realAfterTaxEndingBalance, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2.5 text-slate-700 dark:text-slate-200">
                        {t("compRowTraditional")}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-500 dark:text-slate-400">
                        {fmtPct(input.traditionalBankApyPct, 2)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-500 dark:text-slate-400">
                        +{fmtMoney(result.traditionalNetInterest, 2)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-300">
                        {fmtMoney(result.traditionalAfterTaxBalance, 2)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-500 dark:text-slate-400">
                        {fmtMoney(
                          result.traditionalAfterTaxBalance /
                            Math.pow(1 + input.inflationRatePct / 100, result.horizonYears),
                          2,
                        )}
                      </td>
                    </tr>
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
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
                        {scheduleMode === "yearly" ? t("colYear") : t("colMonth")}
                      </th>
                      <th className="px-2.5 py-2 font-bold">{t("colDeposits")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colGrossInt")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colTax")}</th>
                      <th className="px-2.5 py-2 font-bold">{t("colNetBalance")}</th>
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
                          <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="px-2.5 py-2 text-left font-semibold">{row.month}</td>
                            <td className="px-2.5 py-2">{fmtMoney(row.deposit, 0)}</td>
                            <td className="px-2.5 py-2 text-emerald-700 dark:text-emerald-400">
                              +{fmtMoney(row.grossInterest, 2)}
                            </td>
                            <td className="px-2.5 py-2 text-rose-600 dark:text-rose-400">
                              -{fmtMoney(row.taxWithheld, 2)}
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
