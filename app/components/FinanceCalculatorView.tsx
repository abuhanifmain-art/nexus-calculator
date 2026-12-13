"use client";

import React, { useState, useMemo, useCallback } from "react";
import { CalculatorDef } from "@/lib/types";
import { useTranslations } from "next-intl";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Calculator,
  Download,
  Copy,
  Check,
  RotateCcw,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  PieChart as PieChartIcon,
  Table as TableIcon,
  ArrowLeftRight,
  Info,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import {
  solveTvm,
  generateTvmScheduleCsv,
  TVM_PRESETS,
  COMPOUNDING_OPTIONS,
  PAYMENT_FREQ_OPTIONS,
  type TvmSolveTarget,
  type AnnuityTiming,
  type CompoundingCode,
  type PaymentFreqCode,
  type TvmInputs,
  type TvmSolveSuccess,
} from "@/lib/utils/tvmEngine";

interface FinanceCalculatorViewProps {
  calcDef: CalculatorDef;
  locale?: string;
}

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "INR", symbol: "₹" },
  { code: "JPY", symbol: "¥" },
] as const;

const SOLVE_TABS: Array<{ id: TvmSolveTarget; short: string; labelKey: string }> = [
  { id: "FV", short: "FV", labelKey: "tabFV" },
  { id: "PMT", short: "PMT", labelKey: "tabPMT" },
  { id: "IY", short: "I/Y", labelKey: "tabIY" },
  { id: "N", short: "N", labelKey: "tabN" },
  { id: "PV", short: "PV", labelKey: "tabPV" },
];

const PIE_COLORS = ["#0f766e", "#518231", "#4f46e5"];

const FREQ_LABELS: Record<string, Record<string, string>> = {
  en: {
    "12": "Monthly (12/yr)",
    "1": "Annually (1/yr)",
    "2": "Semi-Annually (2/yr)",
    "4": "Quarterly (4/yr)",
    "26": "Bi-Weekly (26/yr)",
    "52": "Weekly (52/yr)",
    "365": "Daily (365/yr)",
    continuous: "Continuous (e^rt)",
  },
  es: {
    "12": "Mensual (12/año)",
    "1": "Anual (1/año)",
    "2": "Semestral (2/año)",
    "4": "Trimestral (4/año)",
    "26": "Quincenal (26/año)",
    "52": "Semanal (52/año)",
    "365": "Diaria (365/año)",
    continuous: "Continua (e^rt)",
  },
  fr: {
    "12": "Mensuelle (12/an)",
    "1": "Annuelle (1/an)",
    "2": "Semestrielle (2/an)",
    "4": "Trimestrielle (4/an)",
    "26": "Bimensuelle (26/an)",
    "52": "Hebdomadaire (52/an)",
    "365": "Quotidienne (365/an)",
    continuous: "Continue (e^rt)",
  },
  de: {
    "12": "Monatlich (12/Jahr)",
    "1": "Jährlich (1/Jahr)",
    "2": "Halbjährlich (2/Jahr)",
    "4": "Vierteljährlich (4/Jahr)",
    "26": "Zweiwöchentlich (26/Jahr)",
    "52": "Wöchentlich (52/Jahr)",
    "365": "Täglich (365/Jahr)",
    continuous: "Stetig (e^rt)",
  },
};

const DEFAULT_INPUTS: TvmInputs = {
  solveFor: "FV",
  n: 240,
  iy: 7.2,
  pv: -25000,
  pmt: -1000,
  fv: 0,
  py: 12,
  cy: 12,
  timing: "END",
  inflationRate: 0,
};

function parseNum(raw: string): number {
  const cleaned = raw.replace(/,/g, "").trim();
  if (cleaned === "" || cleaned === "-" || cleaned === "." || cleaned === "-.") return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

function formatMoney(val: number, symbol: string, decimals = 2): string {
  if (!Number.isFinite(val)) return `${symbol}0.00`;
  const sign = val < -1e-9 ? "-" : "";
  const abs = Math.abs(val);
  return `${sign}${symbol}${abs.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function formatCompactAxis(val: number, symbol: string): string {
  const sign = val < 0 ? "-" : "";
  const abs = Math.abs(val);
  if (abs >= 1_000_000_000) return `${sign}${symbol}${(abs / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(0)}k`;
  return `${sign}${symbol}${abs.toFixed(0)}`;
}

export function FinanceCalculatorView({ calcDef, locale = "en" }: FinanceCalculatorViewProps) {
  const t = useTranslations("FinanceCalculator");

  const defaultCurrency = locale === "de" || locale === "fr" || locale === "es" ? "€" : "$";
  const [currency, setCurrency] = useState<string>(defaultCurrency);

  // TVM Mode & Core Parameters (string-buffered for flawless typing of 0, decimals, and negative signs)
  const [solveFor, setSolveFor] = useState<TvmSolveTarget>(DEFAULT_INPUTS.solveFor);
  const [nStr, setNStr] = useState<string>(String(DEFAULT_INPUTS.n));
  const [iyStr, setIyStr] = useState<string>(String(DEFAULT_INPUTS.iy));
  const [pvStr, setPvStr] = useState<string>(String(DEFAULT_INPUTS.pv));
  const [pmtStr, setPmtStr] = useState<string>(String(DEFAULT_INPUTS.pmt));
  const [fvStr, setFvStr] = useState<string>(String(DEFAULT_INPUTS.fv));
  const [py, setPy] = useState<PaymentFreqCode>(DEFAULT_INPUTS.py);
  const [cy, setCy] = useState<CompoundingCode>(DEFAULT_INPUTS.cy);
  const [timing, setTiming] = useState<AnnuityTiming>(DEFAULT_INPUTS.timing);
  const [inflStr, setInflStr] = useState<string>("0");

  // Active UI sub-tabs
  const [activePresetId, setActivePresetId] = useState<string | null>("retirement-fv");
  const [visualTab, setVisualTab] = useState<"growth" | "composition">("growth");
  const [scheduleTab, setScheduleTab] = useState<"annual" | "periodic">("annual");
  const [showSchedule, setShowSchedule] = useState<boolean>(true);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Real-time TVM calculation on every input change
  const result = useMemo(() => {
    return solveTvm({
      solveFor,
      n: parseNum(nStr),
      iy: parseNum(iyStr),
      pv: parseNum(pvStr),
      pmt: parseNum(pmtStr),
      fv: parseNum(fvStr),
      py,
      cy,
      timing,
      inflationRate: Math.max(0, parseNum(inflStr) || 0),
    });
  }, [solveFor, nStr, iyStr, pvStr, pmtStr, fvStr, py, cy, timing, inflStr]);

  // Carry over solved value into inputs cleanly when switching solve tab so the user stays in sync
  const handleTabSwitch = useCallback(
    (nextTarget: TvmSolveTarget) => {
      if (nextTarget === solveFor) return;
      if (result.ok) {
        if (solveFor === "FV") setFvStr(String(Number(result.fv.toFixed(2))));
        if (solveFor === "PV") setPvStr(String(Number(result.pv.toFixed(2))));
        if (solveFor === "PMT") setPmtStr(String(Number(result.pmt.toFixed(2))));
        if (solveFor === "N") setNStr(String(Number(result.n.toFixed(2))));
        if (solveFor === "IY") setIyStr(String(Number(result.iy.toFixed(4))));
      }
      setSolveFor(nextTarget);
      setActivePresetId(null);
    },
    [solveFor, result]
  );

  const applyPreset = useCallback((presetId: string) => {
    const preset = TVM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const inp = preset.inputs;
    setSolveFor(inp.solveFor);
    setNStr(String(inp.n));
    setIyStr(String(inp.iy));
    setPvStr(String(inp.pv));
    setPmtStr(String(inp.pmt));
    setFvStr(String(inp.fv));
    setPy(inp.py);
    setCy(inp.cy);
    setTiming(inp.timing);
    setInflStr(String(inp.inflationRate ?? 0));
    setActivePresetId(preset.id);
  }, []);

  const handleReset = useCallback(() => {
    applyPreset("retirement-fv");
    setInflStr("0");
  }, [applyPreset]);

  const toggleFieldSign = (current: string, setter: (v: string) => void) => {
    const num = parseNum(current);
    if (!Number.isFinite(num) || num === 0) {
      setter(current.startsWith("-") ? current.slice(1) : `-${current}`);
      return;
    }
    setter(String(-num));
    setActivePresetId(null);
  };

  // Smart 1-click sign auto-fixer when a user triggers SIGN_CONFLICT in N or I/Y mode
  const handleAutoFixSigns = useCallback(() => {
    const pvVal = parseNum(pvStr);
    const pmtVal = parseNum(pmtStr);
    const fvVal = parseNum(fvStr);
    if (fvVal > 0 && pvVal >= 0 && pmtVal >= 0) {
      if (pvVal > 0) setPvStr(String(-pvVal));
      if (pmtVal > 0) setPmtStr(String(-pmtVal));
    } else if (pvVal > 0 && fvVal === 0 && pmtVal > 0) {
      setPmtStr(String(-pmtVal));
    } else if (fvVal < 0 && pvVal <= 0 && pmtVal <= 0) {
      setFvStr(String(-fvVal));
    } else if (pvVal !== 0) {
      setPvStr(String(-pvVal));
    }
  }, [pvStr, pmtStr, fvStr]);

  const handleCopySummary = async (res: TvmSolveSuccess) => {
    const lines = [
      `${calcDef.title} — TVM Summary`,
      `Solved ${res.solveFor}: ${
        res.solveFor === "IY"
          ? `${res.iy.toFixed(4)}%`
          : res.solveFor === "N"
          ? `${res.n.toFixed(2)} periods (${res.years.toFixed(2)} yrs)`
          : formatMoney(res.solvedValue, currency)
      }`,
      `N: ${res.n.toFixed(2)} (${res.years.toFixed(2)} yrs) | I/Y: ${res.iy.toFixed(4)}% (EAR: ${res.earPercent.toFixed(4)}%)`,
      `PV: ${formatMoney(res.pv, currency)} | PMT: ${formatMoney(res.pmt, currency)} | FV: ${formatMoney(res.fv, currency)}`,
      `P/Y: ${res.py} | C/Y: ${res.cy} | Timing: ${res.timing}`,
      `Total Periodic Payments: ${formatMoney(res.totalPeriodicPayments, currency)} | Total Interest: ${formatMoney(res.totalInterest, currency)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // ignore clipboard denial
    }
  };

  const handleDownloadCsv = (res: TvmSolveSuccess) => {
    const csv = generateTvmScheduleCsv(res, scheduleTab, currency);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus-tvm-${res.solveFor.toLowerCase()}-${scheduleTab}-schedule.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Chart datasets derived from result
  const areaChartData = useMemo(() => {
    if (!result.ok) return [];
    const startBal = Math.abs(result.pv);
    const points = [
      {
        label: "Yr 0",
        year: 0,
        balance: Number(startBal.toFixed(2)),
        principal: Number(startBal.toFixed(2)),
        realBalance: Number(startBal.toFixed(2)),
      },
      ...result.annualSchedule.map((row) => ({
        label: `Yr ${row.year}`,
        year: row.year,
        balance: Number(Math.max(0, row.endingBalance).toFixed(2)),
        principal: Number(Math.max(0, row.cumulativePrincipalAndPayments).toFixed(2)),
        realBalance: Number(Math.max(0, row.realEndingBalance).toFixed(2)),
      })),
    ];
    return points;
  }, [result]);

  const pieChartData = useMemo(() => {
    if (!result.ok) return [];
    if (result.scenarioKind === "loan") {
      return [
        { name: t("startingPrincipal"), value: Math.max(0, Number(result.startingPrincipal.toFixed(2))) },
        { name: t("totalInterest"), value: Math.max(0, Number(Math.abs(result.totalInterest).toFixed(2))) },
      ].filter((d) => d.value > 0);
    }
    return [
      { name: t("startingPrincipal"), value: Math.max(0, Number(result.startingPrincipal.toFixed(2))) },
      { name: t("totalPayments"), value: Math.max(0, Number(result.totalPeriodicPayments.toFixed(2))) },
      { name: t("totalInterest"), value: Math.max(0, Number(Math.abs(result.totalInterest).toFixed(2))) },
    ].filter((d) => d.value > 0);
  }, [result, t]);

  const totalPie = pieChartData.reduce((acc, item) => acc + item.value, 0);

  const heroLabel =
    solveFor === "FV"
      ? t("futureValue")
      : solveFor === "PV"
      ? t("presentValue")
      : solveFor === "PMT"
      ? t("annualPayment")
      : solveFor === "N"
      ? t("years")
      : t("interestRate");

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Studio Header & 5-Mode TVM Switcher */}
      <div className="p-5 sm:p-6 md:p-7 border-b border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/20">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#518231]/15 text-[#518231] dark:text-[#78ba4b] flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {calcDef.title} — TVM Studio
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                FV · PMT · I/Y · N · PV · END/BGN · P/Y &amp; C/Y
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Currency selector */}
            <div
              className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5"
              role="group"
              aria-label={t("currencyLabel")}
            >
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.symbol)}
                  className={`px-2 py-1 text-xs font-bold rounded-lg transition-colors ${
                    currency === c.symbol
                      ? "bg-[#518231] text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  {c.symbol}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t("resetDefaults")}</span>
            </button>
          </div>
        </div>

        {/* 5 TVM Target Tabs */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("solveFor")}
          </div>
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2" role="tablist" aria-label={t("solveFor")}>
            {SOLVE_TABS.map((tab) => {
              const active = solveFor === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabSwitch(tab.id)}
                  className={`px-2 sm:px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all border text-center ${
                    active
                      ? "bg-[#518231] text-white border-[#518231] shadow-md shadow-[#518231]/20"
                      : "bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#518231]/60 hover:text-[#518231] dark:hover:text-[#78ba4b]"
                  }`}
                >
                  <span className="block sm:hidden">{tab.short}</span>
                  <span className="hidden sm:block truncate">{t(tab.labelKey)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 1-Click Scenario Presets */}
        <div className="mt-4 pt-3.5 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-[#518231] dark:text-[#78ba4b]" />
            {t("presetsLabel")}
          </span>
          {TVM_PRESETS.map((preset) => {
            const isSel = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                title={preset.description}
                onClick={() => applyPreset(preset.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                  isSel
                    ? "bg-emerald-50 dark:bg-emerald-950/50 text-[#3f6924] dark:text-[#86cf58] border-[#518231]/50"
                    : "bg-white dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#518231]/50"
                }`}
              >
                <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                  {preset.badge}
                </span>
                <span>{t(preset.labelKey)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="p-5 sm:p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* LEFT COLUMN: Inputs & Compounding Settings */}
        <div className="lg:col-span-5 space-y-4">
          {/* N — Number of Periods */}
          {solveFor !== "N" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="tvm-n" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("years")}
                </label>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {Number.isFinite(parseNum(nStr)) && py > 0
                    ? `= ${(parseNum(nStr) / py).toFixed(2)} ${t("yearsUnit")}`
                    : ""}
                </span>
              </div>
              <input
                id="tvm-n"
                name="n"
                type="number"
                step="any"
                min="0.01"
                value={nStr}
                onChange={(e) => {
                  setNStr(e.target.value);
                  setActivePresetId(null);
                }}
                className="w-full px-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-[#518231] focus:border-[#518231] transition-all shadow-xs"
              />
            </div>
          )}

          {/* I/Y — Interest Rate (%) */}
          {solveFor !== "IY" && (
            <div className="space-y-1.5">
              <label htmlFor="tvm-iy" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("interestRate")}
              </label>
              <div className="relative">
                <input
                  id="tvm-iy"
                  name="iy"
                  type="number"
                  step="0.05"
                  value={iyStr}
                  onChange={(e) => {
                    setIyStr(e.target.value);
                    setActivePresetId(null);
                  }}
                  className="w-full pl-4 pr-9 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-[#518231] focus:border-[#518231] transition-all shadow-xs"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">%</span>
              </div>
            </div>
          )}

          {/* PV — Present Value */}
          {solveFor !== "PV" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="tvm-pv" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("presentValue")}
                </label>
                <button
                  type="button"
                  onClick={() => toggleFieldSign(pvStr, setPvStr)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  title="Flip cash-flow sign (+ / −)"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>+/−</span>
                </button>
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                  {currency}
                </span>
                <input
                  id="tvm-pv"
                  name="pv"
                  type="number"
                  step="any"
                  value={pvStr}
                  onChange={(e) => {
                    setPvStr(e.target.value);
                    setActivePresetId(null);
                  }}
                  className="w-full pl-8 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-[#518231] focus:border-[#518231] transition-all shadow-xs"
                />
              </div>
            </div>
          )}

          {/* PMT — Periodic Payment */}
          {solveFor !== "PMT" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="tvm-pmt" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("annualPayment")}
                </label>
                <button
                  type="button"
                  onClick={() => toggleFieldSign(pmtStr, setPmtStr)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  title="Flip cash-flow sign (+ / −)"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>+/−</span>
                </button>
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                  {currency}
                </span>
                <input
                  id="tvm-pmt"
                  name="pmt"
                  type="number"
                  step="any"
                  value={pmtStr}
                  onChange={(e) => {
                    setPmtStr(e.target.value);
                    setActivePresetId(null);
                  }}
                  className="w-full pl-8 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-[#518231] focus:border-[#518231] transition-all shadow-xs"
                />
              </div>
            </div>
          )}

          {/* FV — Future Value */}
          {solveFor !== "FV" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="tvm-fv" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("futureValue")}
                </label>
                <button
                  type="button"
                  onClick={() => toggleFieldSign(fvStr, setFvStr)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  title="Flip cash-flow sign (+ / −)"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>+/−</span>
                </button>
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                  {currency}
                </span>
                <input
                  id="tvm-fv"
                  name="fv"
                  type="number"
                  step="any"
                  value={fvStr}
                  onChange={(e) => {
                    setFvStr(e.target.value);
                    setActivePresetId(null);
                  }}
                  className="w-full pl-8 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-semibold focus:ring-2 focus:ring-[#518231] focus:border-[#518231] transition-all shadow-xs"
                />
              </div>
            </div>
          )}

          {/* P/Y & C/Y Selectors */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-1.5">
              <label htmlFor="tvm-py" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t("paymentFreq")}
              </label>
              <select
                id="tvm-py"
                value={py}
                onChange={(e) => {
                  const nextPy = Number(e.target.value) as PaymentFreqCode;
                  setPy(nextPy);
                  setActivePresetId(null);
                }}
                className="w-full px-3 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#518231]"
              >
                {PAYMENT_FREQ_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {(FREQ_LABELS[locale] || FREQ_LABELS.en)[String(opt.value)] || opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tvm-cy" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t("compoundingFreq")}
              </label>
              <select
                id="tvm-cy"
                value={String(cy)}
                onChange={(e) => {
                  const v = e.target.value;
                  setCy(v === "continuous" ? "continuous" : (Number(v) as CompoundingCode));
                  setActivePresetId(null);
                }}
                className="w-full px-3 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#518231]"
              >
                {COMPOUNDING_OPTIONS.map((opt) => (
                  <option key={String(opt.value)} value={String(opt.value)}>
                    {(FREQ_LABELS[locale] || FREQ_LABELS.en)[String(opt.value)] || opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Payment Timing (END vs BGN) */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              {t("paymentTiming")}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTiming("END")}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                  timing === "END"
                    ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100"
                    : "bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {t("timingEnd")}
              </button>
              <button
                type="button"
                onClick={() => setTiming("BGN")}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                  timing === "BGN"
                    ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100"
                    : "bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {t("timingBgn")}
              </button>
            </div>
          </div>

          {/* Optional Inflation Rate */}
          <div className="space-y-1.5">
            <label htmlFor="tvm-inflation" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t("inflationOptional")}
            </label>
            <div className="relative">
              <input
                id="tvm-inflation"
                name="inflation"
                type="number"
                step="0.1"
                min="0"
                max="50"
                value={inflStr}
                onChange={(e) => setInflStr(e.target.value)}
                className="w-full pl-3.5 pr-9 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-[#518231]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">%</span>
            </div>
          </div>

          {/* Cash-flow sign convention helper note */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
            <Info className="w-4 h-4 text-[#518231] dark:text-[#78ba4b] shrink-0 mt-0.5" />
            <span>{t("signHint")}</span>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Results Dashboard & Visual Charts */}
        <div className="lg:col-span-7 bg-slate-50/90 dark:bg-slate-950/60 rounded-2xl p-5 sm:p-6 flex flex-col border border-slate-200/80 dark:border-slate-800">
          {!result.ok ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 min-h-[340px]">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                {result.message}
              </h3>
              {result.hint && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mb-5 leading-relaxed">
                  {result.hint}
                </p>
              )}
              {result.code === "SIGN_CONFLICT" && (
                <button
                  type="button"
                  onClick={handleAutoFixSigns}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#518231] hover:bg-[#426b27] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                  <span>{t("flipSignBtn")}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="w-full space-y-5 flex-1 flex flex-col">
              {/* Top Results Header + Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
                  {t("resultsTitle")}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopySummary(result)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#518231] transition-colors"
                  >
                    {copiedSummary ? <Check className="w-3.5 h-3.5 text-[#518231]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSummary ? t("copied") : t("copySummary")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadCsv(result)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#518231] hover:bg-[#436b27] text-white shadow-xs transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t("exportCsv")}</span>
                  </button>
                </div>
              </div>

              {/* Primary Solved Variable Hero Card */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-[#518231]/30 dark:border-[#518231]/40 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-extrabold text-[#518231] dark:text-[#78ba4b] uppercase tracking-wider">
                    {heroLabel}
                  </span>
                  {(solveFor === "FV" || solveFor === "PV" || solveFor === "PMT") && result.solvedValue !== 0 && (
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        result.solvedValue > 0
                          ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                          : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                      }`}
                    >
                      {result.solvedValue > 0 ? t("inflowBadge") : t("outflowBadge")}
                    </span>
                  )}
                </div>
                <div className="text-3xl sm:text-4xl md:text-[42px] leading-tight font-black text-slate-900 dark:text-white tabular-nums tracking-tight">
                  {solveFor === "IY"
                    ? `${result.iy.toFixed(4)}%`
                    : solveFor === "N"
                    ? `${result.n.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${t("periodsUnit")}`
                    : formatMoney(result.solvedValue, currency, 2)}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <span>
                    {t("horizon")}:{" "}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {result.years.toFixed(2)} {t("yearsUnit")}
                    </strong>{" "}
                    ({result.n.toFixed(2)} {t("periodsUnit")})
                  </span>
                  <span>
                    {t("effectiveAnnualRate")}:{" "}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {result.earPercent.toFixed(3)}%
                    </strong>
                  </span>
                  {result.inflationRate > 0 && (
                    <span className="text-amber-700 dark:text-amber-400">
                      {t("realPurchasingPower")}:{" "}
                      <strong>{formatMoney(result.realEndingBalance, currency, 2)}</strong>
                    </span>
                  )}
                </div>
              </div>

              {/* 3 Secondary KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                    {t("startingPrincipal")}
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {formatMoney(result.startingPrincipal, currency, 2)}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                    {t("totalPayments")}
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {formatMoney(result.totalPeriodicPayments, currency, 2)}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                    {t("totalInterest")}
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {result.totalInterest >= 0
                      ? `+${formatMoney(result.totalInterest, currency, 2)}`
                      : formatMoney(result.totalInterest, currency, 2)}
                  </div>
                </div>
              </div>

              {/* Visual Chart Tabs */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex-1 flex flex-col min-h-[290px]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
                    <button
                      type="button"
                      onClick={() => setVisualTab("growth")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        visualTab === "growth"
                          ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>{t("chartTabGrowth")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisualTab("composition")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        visualTab === "composition"
                          ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <PieChartIcon className="w-3.5 h-3.5" />
                      <span>{t("chartTabComposition")}</span>
                    </button>
                  </div>

                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    r = {(result.periodicRate * 100).toFixed(4)}% / {timing}
                  </span>
                </div>

                {visualTab === "growth" ? (
                  <div className="w-full h-[230px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={areaChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="tvmBalanceGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#518231" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#518231" stopOpacity={0.02} />
                          </linearGradient>
                          <linearGradient id="tvmPrincipalGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.22} />
                        <XAxis
                          dataKey="label"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          minTickGap={22}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          tickFormatter={(v) => formatCompactAxis(Number(v), currency)}
                          width={64}
                        />
                        <Tooltip
                          formatter={(value: unknown, name: unknown) => [
                            formatMoney(Number(value), currency, 2),
                            name === "balance"
                              ? t("colEnd")
                              : name === "realBalance"
                              ? t("realPurchasingPower")
                              : t("totalInvested"),
                          ]}
                          contentStyle={{
                            borderRadius: "12px",
                            border: "1px solid #cbd5e1",
                            backgroundColor: "#ffffff",
                            color: "#0f172a",
                            fontSize: "12px",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="balance"
                          stroke="#518231"
                          strokeWidth={2.5}
                          fill="url(#tvmBalanceGrad)"
                          name="balance"
                        />
                        {result.scenarioKind === "accumulation" && (
                          <Area
                            type="monotone"
                            dataKey="principal"
                            stroke="#4f46e5"
                            strokeWidth={2}
                            fill="url(#tvmPrincipalGrad)"
                            name="principal"
                          />
                        )}
                        {result.inflationRate > 0 && (
                          <Area
                            type="monotone"
                            dataKey="realBalance"
                            stroke="#d97706"
                            strokeWidth={2}
                            strokeDasharray="5 4"
                            fill="none"
                            name="realBalance"
                          />
                        )}
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center flex-1">
                    <div className="w-full h-[210px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={52}
                            outerRadius={82}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {pieChartData.map((_, idx) => (
                              <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value: unknown) => formatMoney(Number(value), currency, 2)} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-2.5">
                      {pieChartData.map((item, idx) => {
                        const pct = totalPie > 0 ? ((item.value / totalPie) * 100).toFixed(1) : "0.0";
                        return (
                          <div
                            key={item.name}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                              />
                              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                                {item.name}
                              </span>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-xs font-extrabold text-slate-900 dark:text-white tabular-nums">
                                {formatMoney(item.value, currency, 0)}
                              </div>
                              <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                {pct}%
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FULL-WIDTH SCHEDULE TABLE SECTION */}
      {result.ok && result.annualSchedule.length > 0 && (
        <div className="border-t border-slate-200 dark:border-slate-800 p-5 sm:p-6 md:p-7 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <TableIcon className="w-4 h-4 text-[#518231] dark:text-[#78ba4b]" />
              <div className="inline-flex rounded-xl bg-slate-200/70 dark:bg-slate-800 p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setScheduleTab("annual");
                    setShowSchedule(true);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    scheduleTab === "annual"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {t("scheduleTabAnnual")} ({result.annualSchedule.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScheduleTab("periodic");
                    setShowSchedule(true);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    scheduleTab === "periodic"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {t("scheduleTabPeriodic")} ({result.periodicSchedule.length}
                  {result.periodicScheduleTruncated ? "+" : ""})
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSchedule((s) => !s)}
              aria-expanded={showSchedule}
              aria-label="Toggle schedule table"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#518231] dark:text-[#78ba4b] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-[#518231] transition-colors"
            >
              {showSchedule ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {showSchedule && (
            <div className="w-full overflow-x-auto max-h-[380px] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
              <table className="w-full text-xs sm:text-sm text-right border-collapse">
                <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3.5 text-left font-bold">
                      {scheduleTab === "annual" ? t("colYear") : t("colPeriod")}
                    </th>
                    <th className="py-2.5 px-3.5 font-bold">{t("colStart")}</th>
                    <th className="py-2.5 px-3.5 font-bold">{t("colPayment")}</th>
                    <th className="py-2.5 px-3.5 font-bold">{t("colInterest")}</th>
                    <th className="py-2.5 px-3.5 font-bold">{t("colEnd")}</th>
                    <th className="py-2.5 px-3.5 font-bold">{t("colCumInterest")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 tabular-nums">
                  {scheduleTab === "annual"
                    ? result.annualSchedule.map((row) => (
                        <tr
                          key={row.year}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60 transition-colors"
                        >
                          <td className="py-2 px-3.5 text-left font-bold text-slate-900 dark:text-white">
                            {row.year}
                          </td>
                          <td className="py-2 px-3.5 text-slate-600 dark:text-slate-300">
                            {formatMoney(row.startingBalance, currency, 2)}
                          </td>
                          <td className="py-2 px-3.5 text-slate-600 dark:text-slate-300">
                            {formatMoney(row.annualPayment, currency, 2)}
                          </td>
                          <td className="py-2 px-3.5 font-semibold text-indigo-600 dark:text-indigo-400">
                            {formatMoney(row.annualInterest, currency, 2)}
                          </td>
                          <td className="py-2 px-3.5 font-bold text-slate-900 dark:text-white">
                            {formatMoney(row.endingBalance, currency, 2)}
                          </td>
                          <td className="py-2 px-3.5 text-slate-500 dark:text-slate-400">
                            {formatMoney(row.cumulativeInterest, currency, 2)}
                          </td>
                        </tr>
                      ))
                    : result.periodicSchedule.map((row) => (
                        <tr
                          key={row.period}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-900/60 transition-colors"
                        >
                          <td className="py-2 px-3.5 text-left font-bold text-slate-900 dark:text-white">
                            #{row.period}
                          </td>
                          <td className="py-2 px-3.5 text-slate-600 dark:text-slate-300">
                            {formatMoney(row.startingBalance, currency, 2)}
                          </td>
                          <td className="py-2 px-3.5 text-slate-600 dark:text-slate-300">
                            {formatMoney(row.payment, currency, 2)}
                          </td>
                          <td className="py-2 px-3.5 font-semibold text-indigo-600 dark:text-indigo-400">
                            {formatMoney(row.interest, currency, 2)}
                          </td>
                          <td className="py-2 px-3.5 font-bold text-slate-900 dark:text-white">
                            {formatMoney(row.endingBalance, currency, 2)}
                          </td>
                          <td className="py-2 px-3.5 text-slate-500 dark:text-slate-400">
                            {formatMoney(row.cumulativeInterest, currency, 2)}
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
