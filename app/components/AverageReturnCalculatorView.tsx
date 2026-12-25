"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  TrendingUp,
  Plus,
  Trash2,
  Share2,
  Check,
  RotateCcw,
  Download,
  BarChart3,
  Calculator,
  Wallet,
  AlertTriangle,
  Sparkles,
  LineChart,
} from "lucide-react";
import type { CalculatorDef } from "@/lib/types";
import {
  AVERAGE_RETURN_PRESETS,
  CURRENCIES,
  calculatePeriodicReturns,
  calculateStartEndReturn,
  calculateCashFlowReturn,
  generatePeriodicCsv,
  getDefaultCurrencyForLocale,
  type AverageReturnMode,
  type PeriodFrequency,
  type CashFlowFrequency,
  type CurrencyCode,
  type AverageReturnPreset,
} from "@/lib/utils/averageReturnEngine";

interface AverageReturnCalculatorViewProps {
  calcDef?: CalculatorDef;
}

const MAX_PERIODS = 30;

function toNum(v: string, fallback = 0): number {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

export function AverageReturnCalculatorView({ calcDef: _calcDef }: AverageReturnCalculatorViewProps) {
  const t = useTranslations("AverageReturnCalculator");
  const locale = useLocale();

  const [mode, setMode] = useState<AverageReturnMode>("periodic");
  const [currency, setCurrency] = useState<CurrencyCode>(() => getDefaultCurrencyForLocale(locale));
  const [copied, setCopied] = useState(false);

  // Mode 1: Periodic Returns & Volatility Drag
  const [initialCapital, setInitialCapital] = useState("10000");
  const [frequency, setFrequency] = useState<PeriodFrequency>("annual");
  const [returnsList, setReturnsList] = useState<string[]>(["28.7", "-18.1", "26.3", "25.0", "14.2"]);
  const [pasteText, setPasteText] = useState("");
  const [inflationPct, setInflationPct] = useState("2.5");
  const [annualFeePct, setAnnualFeePct] = useState("0.03");
  const [taxRatePct, setTaxRatePct] = useState("15");

  // Mode 2: Start & End Value (CAGR)
  const [startValue, setStartValue] = useState("10000");
  const [endValue, setEndValue] = useState("22500");
  const [seYears, setSeYears] = useState("7");
  const [seMonths, setSeMonths] = useState("0");

  // Mode 3: Cash-Flow / DCA IRR
  const [cfInitial, setCfInitial] = useState("10000");
  const [cfContribution, setCfContribution] = useState("500");
  const [cfFreq, setCfFreq] = useState<CashFlowFrequency>("monthly");
  const [cfYears, setCfYears] = useState("10");
  const [cfEnding, setCfEnding] = useState("115000");

  // Hydrate URL query parameters once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const m = params.get("m");
    if (m === "periodic" || m === "startEnd" || m === "cashFlow") setMode(m);
    const cur = params.get("cur") as CurrencyCode | null;
    if (cur && cur in CURRENCIES) setCurrency(cur);
    const cap = params.get("cap");
    if (cap !== null) setInitialCapital(cap);
    const f = params.get("f");
    if (f === "annual" || f === "quarterly" || f === "monthly") setFrequency(f);
    const r = params.get("r");
    if (r) {
      const parsed = r
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s !== "" && !Number.isNaN(Number(s)))
        .slice(0, MAX_PERIODS);
      if (parsed.length > 0) setReturnsList(parsed);
    }
    const inf = params.get("inf");
    if (inf !== null) setInflationPct(inf);
    const fee = params.get("fee");
    if (fee !== null) setAnnualFeePct(fee);
    const tax = params.get("tax");
    if (tax !== null) setTaxRatePct(tax);
    const iv = params.get("iv");
    if (iv !== null) setStartValue(iv);
    const fv = params.get("fv");
    if (fv !== null) setEndValue(fv);
    const y = params.get("y");
    if (y !== null) setSeYears(y);
    const mo = params.get("mo");
    if (mo !== null) setSeMonths(mo);
    const cfi = params.get("cfi");
    if (cfi !== null) setCfInitial(cfi);
    const cfc = params.get("cfc");
    if (cfc !== null) setCfContribution(cfc);
    const cff = params.get("cff");
    if (cff === "monthly" || cff === "annual") setCfFreq(cff);
    const cfy = params.get("cfy");
    if (cfy !== null) setCfYears(cfy);
    const cfe = params.get("cfe");
    if (cfe !== null) setCfEnding(cfe);
  }, []);

  const fmtCurrency = useCallback(
    (val: number, decimals = 0) => {
      if (!Number.isFinite(val)) return "—";
      try {
        return new Intl.NumberFormat(locale, {
          style: "currency",
          currency,
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(val);
      } catch {
        return `${CURRENCIES[currency].symbol}${val.toFixed(decimals)}`;
      }
    },
    [locale, currency]
  );

  const fmtPct = useCallback(
    (val: number, showSign = false) => {
      if (!Number.isFinite(val)) return "∞";
      const sign = showSign && val > 0 ? "+" : "";
      try {
        const formatted = new Intl.NumberFormat(locale, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(val);
        return `${sign}${formatted}%`;
      } catch {
        return `${sign}${val.toFixed(2)}%`;
      }
    },
    [locale]
  );

  const fmtNum = useCallback(
    (val: number, decimals = 2) => {
      if (!Number.isFinite(val)) return "—";
      try {
        return new Intl.NumberFormat(locale, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(val);
      } catch {
        return val.toFixed(decimals);
      }
    },
    [locale]
  );

  // Calculations
  const periodicResult = useMemo(() => {
    const periods = returnsList
      .map((raw, idx) => {
        const num = parseFloat(raw.replace(",", "."));
        return Number.isFinite(num)
          ? { id: `p-${idx}`, label: `${t("periodPrefix")} ${idx + 1}`, returnPct: num }
          : null;
      })
      .filter((x): x is { id: string; label: string; returnPct: number } => x !== null);

    return calculatePeriodicReturns({
      initialCapital: toNum(initialCapital, 10000),
      periods,
      frequency,
      inflationPct: toNum(inflationPct, 0),
      annualFeePct: toNum(annualFeePct, 0),
      taxRatePct: toNum(taxRatePct, 0),
    });
  }, [returnsList, initialCapital, frequency, inflationPct, annualFeePct, taxRatePct, t]);

  const startEndResult = useMemo(() => {
    return calculateStartEndReturn({
      initialValue: toNum(startValue, 0),
      finalValue: toNum(endValue, 0),
      years: toNum(seYears, 0),
      extraMonths: toNum(seMonths, 0),
      inflationPct: toNum(inflationPct, 0),
      annualFeePct: toNum(annualFeePct, 0),
    });
  }, [startValue, endValue, seYears, seMonths, inflationPct, annualFeePct]);

  const cashFlowResult = useMemo(() => {
    return calculateCashFlowReturn({
      initialValue: toNum(cfInitial, 0),
      periodicContribution: toNum(cfContribution, 0),
      frequency: cfFreq,
      years: toNum(cfYears, 1),
      endingValue: toNum(cfEnding, 0),
      inflationPct: toNum(inflationPct, 0),
    });
  }, [cfInitial, cfContribution, cfFreq, cfYears, cfEnding, inflationPct]);

  const applyPreset = (preset: AverageReturnPreset) => {
    setMode("periodic");
    setInitialCapital(String(preset.initialCapital));
    setFrequency(preset.frequency);
    setReturnsList(preset.returns.map((r) => String(r)));
    setInflationPct(String(preset.inflationPct));
    setAnnualFeePct(String(preset.annualFeePct));
    setTaxRatePct(String(preset.taxRatePct));
  };

  const handleApplyPaste = () => {
    const tokens = pasteText
      .split(/[\s,;\n]+/)
      .map((s) => s.replace("%", "").trim())
      .filter((s) => s !== "" && Number.isFinite(parseFloat(s.replace(",", "."))))
      .slice(0, MAX_PERIODS);
    if (tokens.length > 0) {
      setReturnsList(tokens);
      setPasteText("");
    }
  };

  const handleReset = () => {
    applyPreset(AVERAGE_RETURN_PRESETS[0]);
    setStartValue("10000");
    setEndValue("22500");
    setSeYears("7");
    setSeMonths("0");
    setCfInitial("10000");
    setCfContribution("500");
    setCfFreq("monthly");
    setCfYears("10");
    setCfEnding("115000");
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("m", mode);
    params.set("cur", currency);
    params.set("inf", inflationPct);
    params.set("fee", annualFeePct);
    if (mode === "periodic") {
      params.set("cap", initialCapital);
      params.set("f", frequency);
      params.set("tax", taxRatePct);
      params.set("r", returnsList.join(","));
    } else if (mode === "startEnd") {
      params.set("iv", startValue);
      params.set("fv", endValue);
      params.set("y", seYears);
      params.set("mo", seMonths);
    } else {
      params.set("cfi", cfInitial);
      params.set("cfc", cfContribution);
      params.set("cff", cfFreq);
      params.set("cfy", cfYears);
      params.set("cfe", cfEnding);
    }
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.history.replaceState(null, "", url);
    }
  };

  const handleExportCsv = () => {
    if (!periodicResult.valid) return;
    const headers = [
      t("colPeriod"),
      t("colReturn"),
      t("colStartBal"),
      t("colEndBal"),
      t("colGain"),
      t("colCumReturn"),
      t("colArithBal"),
      t("colNetBal"),
      t("colRealBal"),
      t("colDrawdown"),
    ];
    const csv = generatePeriodicCsv(periodicResult, headers);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "average-return-schedule.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const presetLabels: Record<AverageReturnPreset["id"], string> = {
    sp500_cycle: t("presetSp500"),
    volatility_trap: t("presetVolatilityTrap"),
    crash_recovery: t("presetCrashRecovery"),
    balanced_60_40: t("presetBalanced"),
  };

  // Pure SVG Chart 1: Equity Growth Comparison Curve (works across all 3 modes)
  const renderGrowthSvg = () => {
    const W = 680;
    const H = 250;
    const padL = 68;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    type SeriesPoint = { label: string; primary: number; secondary: number; tertiary: number };
    let points: SeriesPoint[] = [];
    let primaryLabel = t("growthLegendActual");
    let secondaryLabel = t("growthLegendArithmetic");
    let tertiaryLabel = t("growthLegendReal");

    if (mode === "periodic" && periodicResult.valid) {
      points = [
        {
          label: "0",
          primary: periodicResult.initialCapital,
          secondary: periodicResult.initialCapital,
          tertiary: periodicResult.initialCapital,
        },
        ...periodicResult.schedule.map((row) => ({
          label: `${row.periodIndex}`,
          primary: row.endBalance,
          secondary: row.arithmeticBalance,
          tertiary: row.realBalance,
        })),
      ];
    } else if (mode === "startEnd" && startEndResult.valid) {
      secondaryLabel = t("growthLegendLinear");
      points = startEndResult.curve.map((pt) => ({
        label: `${pt.year}`,
        primary: pt.nominalBalance,
        secondary: pt.simpleLinearBalance,
        tertiary: pt.realBalance,
      }));
    } else if (mode === "cashFlow" && cashFlowResult.valid) {
      secondaryLabel = t("growthLegendContributed");
      points = cashFlowResult.curve.map((pt) => ({
        label: `${pt.year}`,
        primary: pt.balance,
        secondary: pt.contributed,
        tertiary: pt.realBalance,
      }));
    }

    if (points.length < 2) return null;

    const allVals = points.flatMap((p) => [p.primary, p.secondary, p.tertiary]).filter(Number.isFinite);
    const rawMin = Math.min(0, ...allVals);
    const rawMax = Math.max(1, ...allVals);
    const yRange = rawMax - rawMin || 1;
    const yMax = rawMax + yRange * 0.08;
    const yMin = rawMin;

    const xAt = (idx: number) => padL + (idx / (points.length - 1)) * plotW;
    const yAt = (v: number) => padT + (1 - (v - yMin) / (yMax - yMin)) * plotH;

    const makePath = (getter: (p: SeriesPoint) => number) =>
      points.map((p, idx) => `${idx === 0 ? "M" : "L"}${xAt(idx).toFixed(1)},${yAt(getter(p)).toFixed(1)}`).join(" ");

    const primaryPath = makePath((p) => p.primary);
    const secondaryPath = makePath((p) => p.secondary);
    const tertiaryPath = makePath((p) => p.tertiary);
    const areaPath = `${primaryPath} L${xAt(points.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

    const gridSteps = 4;
    const yTicks = Array.from({ length: gridSteps + 1 }, (_, i) => yMin + ((yMax - yMin) * i) / gridSteps);

    const xLabelStep = Math.max(1, Math.ceil((points.length - 1) / 8));

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <LineChart className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t("growthChartTitle")}
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-emerald-500 inline-block" />
              {primaryLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-amber-500 inline-block" />
              {secondaryLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-sky-500 inline-block" />
              {tertiaryLabel}
            </span>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={t("growthChartTitle")}>
          <defs>
            <linearGradient id="avgRetGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.01" />
            </linearGradient>
          </defs>
          {yTicks.map((val, idx) => {
            const y = yAt(val);
            return (
              <g key={idx}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
                <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                  {val >= 1000000
                    ? `${(val / 1000000).toFixed(1)}M`
                    : val >= 1000
                      ? `${(val / 1000).toFixed(1)}k`
                      : val.toFixed(0)}
                </text>
              </g>
            );
          })}
          <path d={areaPath} fill="url(#avgRetGrad)" />
          <path d={secondaryPath} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 4" />
          <path d={tertiaryPath} fill="none" stroke="#0ea5e9" strokeWidth="2" />
          <path d={primaryPath} fill="none" stroke="#10b981" strokeWidth="2.5" />
          {points.map((p, idx) => {
            const showDot = points.length <= 16 || idx === 0 || idx === points.length - 1;
            const showX = idx === 0 || idx === points.length - 1 || idx % xLabelStep === 0;
            return (
              <g key={idx}>
                {showDot && (
                  <circle cx={xAt(idx)} cy={yAt(p.primary)} r="3.2" fill="#10b981" stroke="#ffffff" strokeWidth="1.2" />
                )}
                {showX && (
                  <text x={xAt(idx)} y={H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                    {p.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  // Pure SVG Chart 2: Period-by-Period Return Bar Chart with Geometric Mean Reference Line
  const renderReturnBarsSvg = () => {
    if (mode !== "periodic" || !periodicResult.valid || periodicResult.schedule.length === 0) return null;
    const W = 680;
    const H = 220;
    const padL = 52;
    const padR = 16;
    const padT = 22;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const vals = periodicResult.schedule.map((r) => r.returnPct);
    const geo = periodicResult.geometricMeanPerPeriodPct;
    const maxVal = Math.max(10, ...vals, geo);
    const minVal = Math.min(-10, ...vals, geo, 0);
    const span = maxVal - minVal || 1;
    const yAt = (v: number) => padT + (1 - (v - minVal) / span) * plotH;
    const zeroY = yAt(0);
    const geoY = yAt(geo);

    const n = vals.length;
    const slotW = plotW / n;
    const barW = Math.min(44, Math.max(8, slotW * 0.62));

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            {t("barChartTitle")}
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
              {t("barLegendPositive")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
              {t("barLegendNegative")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-blue-600 inline-block" />
              {t("barLegendGeoMean")} ({fmtPct(geo, true)})
            </span>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={t("barChartTitle")}>
          {[minVal, 0, maxVal].map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padL}
                y1={yAt(tick)}
                x2={W - padR}
                y2={yAt(tick)}
                stroke="currentColor"
                className={tick === 0 ? "text-slate-400 dark:text-slate-600" : "text-slate-200 dark:text-slate-800"}
                strokeWidth={tick === 0 ? "1.3" : "1"}
              />
              <text x={padL - 8} y={yAt(tick) + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                {tick.toFixed(0)}%
              </text>
            </g>
          ))}
          {periodicResult.schedule.map((row, idx) => {
            const x = padL + idx * slotW + (slotW - barW) / 2;
            const yTop = row.returnPct >= 0 ? yAt(row.returnPct) : zeroY;
            const barH = Math.max(2, Math.abs(yAt(row.returnPct) - zeroY));
            const positive = row.returnPct >= 0;
            return (
              <g key={row.periodIndex}>
                <rect
                  x={x}
                  y={yTop}
                  width={barW}
                  height={barH}
                  rx="3"
                  fill={positive ? "#10b981" : "#f43f5e"}
                  fillOpacity="0.88"
                />
                {n <= 12 && (
                  <text
                    x={x + barW / 2}
                    y={positive ? yTop - 4 : yTop + barH + 11}
                    textAnchor="middle"
                    className={`text-[9.5px] font-semibold ${positive ? "fill-emerald-700 dark:fill-emerald-400" : "fill-rose-700 dark:fill-rose-400"}`}
                  >
                    {row.returnPct > 0 ? `+${row.returnPct.toFixed(1)}%` : `${row.returnPct.toFixed(1)}%`}
                  </text>
                )}
                <text x={x + barW / 2} y={H - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                  P{row.periodIndex}
                </text>
              </g>
            );
          })}
          <line
            x1={padL}
            y1={geoY}
            x2={W - padR}
            y2={geoY}
            stroke="#2563eb"
            strokeWidth="1.8"
            strokeDasharray="6 4"
          />
        </svg>
      </div>
    );
  };

  const currencySymbol = CURRENCIES[currency].symbol;

  return (
    <div className="space-y-6">
      {/* Top Bar: Mode Switcher + Currency + Share/Reset */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode("periodic")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "periodic"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modePeriodic")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("startEnd")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "startEnd"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Calculator className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeStartEnd")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("cashFlow")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "cashFlow"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Wallet className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeCashFlow")}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-medium text-slate-500 dark:text-slate-400 sr-only" htmlFor="avg-ret-currency">
            {t("currencyLabel")}
          </label>
          <select
            id="avg-ret-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
              <option key={code} value={code}>
                {code} ({CURRENCIES[code].symbol.trim()})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleShare}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? t("copiedButton") : t("shareButton")}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t("resetButton")}
          </button>
        </div>
      </div>

      {/* Presets Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          {t("presetsLabel")}:
        </span>
        {AVERAGE_RETURN_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/40 dark:hover:text-blue-300 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            {presetLabels[preset.id]}
          </button>
        ))}
      </div>

      {/* Main Grid: Inputs Left | Results & Visuals Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            {mode === "periodic" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("initialCapitalLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={initialCapital}
                        onChange={(e) => setInitialCapital(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("frequencyLabel")}
                    </label>
                    <select
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value as PeriodFrequency)}
                      className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="annual">{t("freqAnnual")}</option>
                      <option value="quarterly">{t("freqQuarterly")}</option>
                      <option value="monthly">{t("freqMonthly")}</option>
                    </select>
                  </div>
                </div>

                {/* Periodic Returns List */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {t("returnsListTitle")} ({returnsList.length}/{MAX_PERIODS})
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setReturnsList(["0", "0"])}
                        className="text-xs font-semibold text-slate-500 hover:text-rose-600"
                      >
                        {t("clearPeriodsButton")}
                      </button>
                      <button
                        type="button"
                        disabled={returnsList.length >= MAX_PERIODS}
                        onClick={() => setReturnsList((prev) => [...prev, "8.0"])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-semibold hover:bg-blue-100 disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {t("addPeriodButton")}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {returnsList.map((val, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="w-20 text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                          {t("periodPrefix")} {idx + 1}
                        </span>
                        <div className="relative flex-1">
                          <input
                            type="number"
                            step="0.1"
                            min="-100"
                            max="10000"
                            value={val}
                            onChange={(e) => {
                              const next = [...returnsList];
                              next[idx] = e.target.value;
                              setReturnsList(next);
                            }}
                            className="w-full px-3 py-1.5 pr-8 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                            %
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={returnsList.length <= 1}
                          onClick={() => setReturnsList((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 disabled:opacity-30"
                          aria-label={`${t("periodPrefix")} ${idx + 1}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Quick Paste Sequence */}
                  <div className="pt-2">
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      {t("quickPasteLabel")}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={pasteText}
                        onChange={(e) => setPasteText(e.target.value)}
                        placeholder={t("quickPastePlaceholder")}
                        className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPaste}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:opacity-90"
                      >
                        {t("applyPasteButton")}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {mode === "startEnd" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t("startValueLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={startValue}
                      onChange={(e) => setStartValue(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t("endValueLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={endValue}
                      onChange={(e) => setEndValue(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("yearsLabel")}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      value={seYears}
                      onChange={(e) => setSeYears(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("monthsLabel")}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="11"
                      step="1"
                      value={seMonths}
                      onChange={(e) => setSeMonths(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {mode === "cashFlow" && (
              <div className="space-y-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                  {t("cfHint")}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("cfInitialLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={cfInitial}
                        onChange={(e) => setCfInitial(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("cfContributionLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                        {currencySymbol}
                      </span>
                      <input
                        type="number"
                        step="50"
                        value={cfContribution}
                        onChange={(e) => setCfContribution(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("cfFreqLabel")}
                    </label>
                    <select
                      value={cfFreq}
                      onChange={(e) => setCfFreq(e.target.value as CashFlowFrequency)}
                      className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="monthly">{t("freqMonthly")}</option>
                      <option value="annual">{t("freqAnnual")}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("cfYearsLabel")}
                    </label>
                    <input
                      type="number"
                      min="0.5"
                      max="60"
                      step="0.5"
                      value={cfYears}
                      onChange={(e) => setCfYears(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t("cfEndingLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="500"
                      value={cfEnding}
                      onChange={(e) => setCfEnding(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Shared Real / Net Return Erosion Controls */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t("erosionSectionTitle")}
              </div>
              <div className={`grid gap-3 ${mode === "periodic" ? "grid-cols-3" : mode === "startEnd" ? "grid-cols-2" : "grid-cols-1"}`}>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t("inflationLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="-10"
                      max="50"
                      value={inflationPct}
                      onChange={(e) => setInflationPct(e.target.value)}
                      className="w-full px-2.5 py-1.5 pr-6 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                  </div>
                </div>
                {mode !== "cashFlow" && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t("annualFeeLabel")}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.05"
                        min="0"
                        max="15"
                        value={annualFeePct}
                        onChange={(e) => setAnnualFeePct(e.target.value)}
                        className="w-full px-2.5 py-1.5 pr-6 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                    </div>
                  </div>
                )}
                {mode === "periodic" && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t("taxRateLabel")}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="60"
                        value={taxRatePct}
                        onChange={(e) => setTaxRatePct(e.target.value)}
                        className="w-full px-2.5 py-1.5 pr-6 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                    </div>
                  </div>
                )}
              </div>
              {mode === "periodic" && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t("taxNote")}</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: KPI Results + Volatility Callout + Charts */}
        <div className="lg:col-span-7 space-y-5">
          {/* MODE 1 RESULTS */}
          {mode === "periodic" && (
            <>
              {!periodicResult.valid ? (
                <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-sm">
                  {t("noValidDataWarning")}
                </div>
              ) : (
                <>
                  {periodicResult.isWipeout && (
                    <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      {t("wipeoutWarning")}
                    </div>
                  )}

                  {/* Top 4 Hero KPIs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4" />
                        {t("kpiGeometricCagr")}
                      </div>
                      <div
                        className={`text-3xl font-extrabold mt-1 ${
                          periodicResult.annualizedGeometricPct >= 0
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {fmtPct(periodicResult.annualizedGeometricPct, true)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiGeometricSub")} ({fmtPct(periodicResult.geometricMeanPerPeriodPct, true)})
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        {t("kpiArithmeticMean")}
                      </div>
                      <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                        {fmtPct(periodicResult.annualizedArithmeticPct, true)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiArithmeticSub")} ({fmtPct(periodicResult.arithmeticMeanPerPeriodPct, true)})
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                        {t("kpiVolatilityDrag")}
                      </div>
                      <div className="text-2xl font-extrabold text-amber-700 dark:text-amber-300 mt-1">
                        {fmtPct(periodicResult.annualizedVolatilityDragPct)}
                      </div>
                      <div className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-1">
                        {t("kpiVolatilityDragSub")} ({t("varianceDrainNote")}: {fmtPct(periodicResult.annualizedVarianceDrainApproxPct)})
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                        {t("kpiEndingWealth")}
                      </div>
                      <div className="text-2xl font-extrabold text-blue-900 dark:text-blue-200 mt-1">
                        {fmtCurrency(periodicResult.endingBalance, 2)}
                      </div>
                      <div className="text-xs text-blue-700/80 dark:text-blue-300/80 mt-1">
                        {t("kpiEndingWealthSub")}: {fmtCurrency(periodicResult.totalDollarGain, 2)} ({fmtPct(periodicResult.cumulativeReturnPct, true)})
                      </div>
                    </div>
                  </div>

                  {/* Arithmetic Illusion Warning Banner */}
                  <div className="p-4 rounded-2xl bg-slate-900 text-white dark:bg-slate-800/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                        {t("illusionBannerTitle")}
                      </div>
                      <div className="text-xs text-slate-300 mt-1">
                        {t("illusionActual")}: <strong className="text-emerald-400">{fmtCurrency(periodicResult.endingBalance, 2)}</strong> vs.{" "}
                        {t("illusionArithmetic")}: <strong className="text-amber-300">{fmtCurrency(periodicResult.arithmeticIllusionBalance, 2)}</strong>
                      </div>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <div className="text-[11px] text-slate-400">{t("illusionGapLabel")}</div>
                      <div className="text-lg font-extrabold text-amber-400">
                        {fmtCurrency(periodicResult.illusionWealthGap, 2)}
                      </div>
                    </div>
                  </div>

                  {/* Secondary Risk & Net-of-Erosion Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiCumulativeReturn")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtPct(periodicResult.cumulativeReturnPct, true)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiRealCagr")}</div>
                      <div className="text-base font-bold text-sky-600 dark:text-sky-400 mt-0.5">
                        {fmtPct(periodicResult.realCagrPct, true)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiNetOfFeeCagr")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtPct(periodicResult.netOfFeeCagrPct, true)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiAfterTaxCagr")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtPct(periodicResult.afterTaxCagrPct, true)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiStdDev")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtPct(periodicResult.annualizedVolPct)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiMaxDrawdown")}</div>
                      <div className="text-base font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                        -{fmtPct(periodicResult.maxDrawdownPct)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiRecoveryNeeded")}</div>
                      <div className="text-base font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                        +{fmtPct(periodicResult.recoveryGainNeededPct)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiReturnToRisk")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtNum(periodicResult.returnToRiskRatio, 2)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">{t("kpiBestWorst")}</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        <span className="text-emerald-600 dark:text-emerald-400">{fmtPct(periodicResult.bestPeriodPct, true)}</span> /{" "}
                        <span className="text-rose-600 dark:text-rose-400">{fmtPct(periodicResult.worstPeriodPct, true)}</span>
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">{t("kpiWinLoss")}</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {periodicResult.positivePeriods} / {periodicResult.negativePeriods}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* MODE 2 RESULTS */}
          {mode === "startEnd" && (
            <>
              {!startEndResult.valid ? (
                <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-sm">
                  {t("noValidDataWarning")}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        {t("kpiGeometricCagr")}
                      </div>
                      <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
                        {fmtPct(startEndResult.cagrPct, true)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiRealCagr")}: {fmtPct(startEndResult.realCagrPct, true)}
                      </div>
                    </div>
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        {t("kpiCumulativeReturn")}
                      </div>
                      <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                        {fmtPct(startEndResult.totalReturnPct, true)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiTotalGain")}: {fmtCurrency(startEndResult.totalGain, 2)}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiSimpleAnnualized")}</div>
                      <div className="text-base font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                        {fmtPct(startEndResult.simpleAnnualizedPct, true)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiWealthMultiple")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtNum(startEndResult.wealthMultiple, 2)}×
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiDoublingTime")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {startEndResult.exactDoublingYears ? `${fmtNum(startEndResult.exactDoublingYears, 2)} yr` : "—"}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiRuleOf72")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {startEndResult.ruleOf72Years ? `${fmtNum(startEndResult.ruleOf72Years, 2)} yr` : "—"}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiRealFinalValue")}</div>
                      <div className="text-base font-bold text-sky-600 dark:text-sky-400 mt-0.5">
                        {fmtCurrency(startEndResult.realFinalValue, 2)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiFeeDragTotal")}</div>
                      <div className="text-base font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                        {fmtCurrency(startEndResult.feeDragAmount, 2)}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* MODE 3 RESULTS */}
          {mode === "cashFlow" && (
            <>
              {!cashFlowResult.valid ? (
                <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-sm">
                  {t("noValidDataWarning")}
                </div>
              ) : (
                <>
                  {!cashFlowResult.converged && (
                    <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs">
                      {t("irrNoConvergenceWarning")}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        {t("kpiEffectiveIrr")}
                      </div>
                      <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
                        {fmtPct(cashFlowResult.effectiveAnnualIrrPct, true)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiEffectiveIrrSub")}
                      </div>
                    </div>
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        {t("kpiRealIrr")}
                      </div>
                      <div className="text-3xl font-extrabold text-sky-600 dark:text-sky-400 mt-1">
                        {fmtPct(cashFlowResult.realIrrPct, true)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiNominalIrr")}: {fmtPct(cashFlowResult.nominalAnnualRatePct, true)}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiTotalContributed")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtCurrency(cashFlowResult.totalContributed, 2)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiTotalGain")}</div>
                      <div
                        className={`text-base font-bold mt-0.5 ${
                          cashFlowResult.totalGain >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {fmtCurrency(cashFlowResult.totalGain, 2)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiSimpleRoi")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtPct(cashFlowResult.simpleRoiPct, true)}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* SVG Charts */}
          {renderGrowthSvg()}
          {renderReturnBarsSvg()}
        </div>
      </div>

      {/* Period-by-Period Compounding & Drawdown Schedule Table + CSV Export */}
      {mode === "periodic" && periodicResult.valid && periodicResult.schedule.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t("scheduleTitle")}</h3>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800"
            >
              <Download className="w-3.5 h-3.5" />
              {t("exportCsvButton")}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 font-semibold">
                <tr>
                  <th className="px-4 py-3">{t("colPeriod")}</th>
                  <th className="px-4 py-3 text-right">{t("colReturn")}</th>
                  <th className="px-4 py-3 text-right">{t("colStartBal")}</th>
                  <th className="px-4 py-3 text-right">{t("colEndBal")}</th>
                  <th className="px-4 py-3 text-right">{t("colGain")}</th>
                  <th className="px-4 py-3 text-right">{t("colCumReturn")}</th>
                  <th className="px-4 py-3 text-right">{t("colArithBal")}</th>
                  <th className="px-4 py-3 text-right">{t("colNetBal")}</th>
                  <th className="px-4 py-3 text-right">{t("colRealBal")}</th>
                  <th className="px-4 py-3 text-right">{t("colDrawdown")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {periodicResult.schedule.map((row) => (
                  <tr key={row.periodIndex} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">{row.label}</td>
                    <td
                      className={`px-4 py-2.5 text-right font-bold ${
                        row.returnPct >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {fmtPct(row.returnPct, true)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">
                      {fmtCurrency(row.startBalance, 2)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-slate-900 dark:text-white">
                      {fmtCurrency(row.endBalance, 2)}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right ${
                        row.periodGain >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {fmtCurrency(row.periodGain, 2)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">
                      {fmtPct(row.cumulativeReturnPct, true)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-amber-600 dark:text-amber-400">
                      {fmtCurrency(row.arithmeticBalance, 2)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">
                      {fmtCurrency(row.netOfFeeBalance, 2)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-sky-600 dark:text-sky-400">
                      {fmtCurrency(row.realBalance, 2)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-rose-600 dark:text-rose-400">
                      {row.drawdownPct > 0 ? `-${fmtPct(row.drawdownPct)}` : "0.00%"}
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
