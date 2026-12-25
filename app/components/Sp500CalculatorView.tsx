"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  TrendingUp,
  History,
  Target,
  Share2,
  Check,
  RotateCcw,
  Download,
  Sparkles,
  LineChart,
  BarChart3,
  ShieldCheck,
} from "lucide-react";
import type { CalculatorDef } from "@/lib/types";
import {
  CURRENCIES,
  SP500_HISTORY,
  SP500_PRESETS,
  ETF_FEE_PRESETS,
  TAX_REGIME_PRESETS,
  simulateForwardSp500,
  backtestHistoricalSp500,
  calculateTargetWealthGoal,
  generateForwardCsv,
  generateHistoricalCsv,
  getDefaultCurrencyForLocale,
  type Sp500Mode,
  type CurrencyCode,
  type Sp500Preset,
} from "@/lib/utils/sp500Engine";

interface Sp500CalculatorViewProps {
  calcDef?: CalculatorDef;
}

function toNum(v: string, fallback = 0): number {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

export function Sp500CalculatorView({ calcDef: _calcDef }: Sp500CalculatorViewProps) {
  const t = useTranslations("Sp500Calculator");
  const locale = useLocale();

  const [mode, setMode] = useState<Sp500Mode>("forward");
  const [currency, setCurrency] = useState<CurrencyCode>(() => getDefaultCurrencyForLocale(locale));
  const [copied, setCopied] = useState(false);

  // Shared core inputs
  const [initialInvestment, setInitialInvestment] = useState("10000");
  const [monthlyContribution, setMonthlyContribution] = useState("500");
  const [years, setYears] = useState("20");
  const [annualReturnPct, setAnnualReturnPct] = useState("10.0");
  const [dividendYieldPct, setDividendYieldPct] = useState("1.3");
  const [inflationPct, setInflationPct] = useState("2.5");
  const [expenseRatioPct, setExpenseRatioPct] = useState("0.03");
  const [taxRatePct, setTaxRatePct] = useState(() => {
    const l = locale.toLowerCase();
    if (l.startsWith("de")) return "18.46";
    if (l.startsWith("fr")) return "17.2";
    if (l.startsWith("es")) return "21";
    return "15";
  });

  // Historical backtest inputs
  const [startYear, setStartYear] = useState("1995");
  const [endYear, setEndYear] = useState("2025");
  const [reinvestDividends, setReinvestDividends] = useState(true);

  // Target wealth goal inputs
  const [targetWealth, setTargetWealth] = useState("1000000");
  const [adjustTargetForInflation, setAdjustTargetForInflation] = useState(true);

  // Hydrate URL query parameters once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    const m = p.get("m");
    if (m === "forward" || m === "historical" || m === "goal") setMode(m);
    const cur = p.get("cur") as CurrencyCode | null;
    if (cur && cur in CURRENCIES) setCurrency(cur);
    if (p.get("init") !== null) setInitialInvestment(p.get("init")!);
    if (p.get("mo") !== null) setMonthlyContribution(p.get("mo")!);
    if (p.get("yr") !== null) setYears(p.get("yr")!);
    if (p.get("ret") !== null) setAnnualReturnPct(p.get("ret")!);
    if (p.get("div") !== null) setDividendYieldPct(p.get("div")!);
    if (p.get("inf") !== null) setInflationPct(p.get("inf")!);
    if (p.get("ter") !== null) setExpenseRatioPct(p.get("ter")!);
    if (p.get("tax") !== null) setTaxRatePct(p.get("tax")!);
    if (p.get("sy") !== null) setStartYear(p.get("sy")!);
    if (p.get("ey") !== null) setEndYear(p.get("ey")!);
    if (p.get("drip") !== null) setReinvestDividends(p.get("drip") !== "0");
    if (p.get("tgt") !== null) setTargetWealth(p.get("tgt")!);
    if (p.get("adj") !== null) setAdjustTargetForInflation(p.get("adj") !== "0");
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
      if (!Number.isFinite(val)) return "—";
      const sign = showSign && val > 0 ? "+" : "";
      try {
        const s = new Intl.NumberFormat(locale, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(val);
        return `${sign}${s}%`;
      } catch {
        return `${sign}${val.toFixed(2)}%`;
      }
    },
    [locale]
  );

  const forwardResult = useMemo(
    () =>
      simulateForwardSp500({
        initialInvestment: toNum(initialInvestment, 10000),
        monthlyContribution: toNum(monthlyContribution, 500),
        years: toNum(years, 20),
        annualReturnPct: toNum(annualReturnPct, 10),
        dividendYieldPct: toNum(dividendYieldPct, 1.3),
        inflationPct: toNum(inflationPct, 2.5),
        expenseRatioPct: toNum(expenseRatioPct, 0.03),
        taxRatePct: toNum(taxRatePct, 15),
      }),
    [initialInvestment, monthlyContribution, years, annualReturnPct, dividendYieldPct, inflationPct, expenseRatioPct, taxRatePct]
  );

  const historicalResult = useMemo(
    () =>
      backtestHistoricalSp500({
        startYear: toNum(startYear, 1995),
        endYear: toNum(endYear, 2025),
        initialInvestment: toNum(initialInvestment, 10000),
        monthlyContribution: toNum(monthlyContribution, 500),
        expenseRatioPct: toNum(expenseRatioPct, 0.03),
        reinvestDividends,
        taxRatePct: toNum(taxRatePct, 15),
      }),
    [startYear, endYear, initialInvestment, monthlyContribution, expenseRatioPct, reinvestDividends, taxRatePct]
  );

  const goalResult = useMemo(
    () =>
      calculateTargetWealthGoal({
        targetWealth: toNum(targetWealth, 1000000),
        initialInvestment: toNum(initialInvestment, 10000),
        years: toNum(years, 20),
        annualReturnPct: toNum(annualReturnPct, 10),
        inflationPct: toNum(inflationPct, 2.5),
        expenseRatioPct: toNum(expenseRatioPct, 0.03),
        adjustTargetForInflation,
      }),
    [targetWealth, initialInvestment, years, annualReturnPct, inflationPct, expenseRatioPct, adjustTargetForInflation]
  );

  const applyPreset = (preset: Sp500Preset) => {
    setMode(preset.mode);
    setInitialInvestment(String(preset.initialInvestment));
    setMonthlyContribution(String(preset.monthlyContribution));
    setYears(String(preset.years));
    setAnnualReturnPct(String(preset.annualReturnPct));
    setDividendYieldPct(String(preset.dividendYieldPct));
    setInflationPct(String(preset.inflationPct));
    setExpenseRatioPct(String(preset.expenseRatioPct));
    setTaxRatePct(String(preset.taxRatePct));
    setStartYear(String(preset.startYear));
    setEndYear(String(preset.endYear));
    setReinvestDividends(true);
  };

  const handleReset = () => {
    applyPreset(SP500_PRESETS[0]);
    setTargetWealth("1000000");
    setAdjustTargetForInflation(true);
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams();
    p.set("m", mode);
    p.set("cur", currency);
    p.set("init", initialInvestment);
    p.set("mo", monthlyContribution);
    p.set("ter", expenseRatioPct);
    p.set("tax", taxRatePct);
    if (mode === "forward") {
      p.set("yr", years);
      p.set("ret", annualReturnPct);
      p.set("div", dividendYieldPct);
      p.set("inf", inflationPct);
    } else if (mode === "historical") {
      p.set("sy", startYear);
      p.set("ey", endYear);
      p.set("drip", reinvestDividends ? "1" : "0");
    } else {
      p.set("yr", years);
      p.set("ret", annualReturnPct);
      p.set("inf", inflationPct);
      p.set("tgt", targetWealth);
      p.set("adj", adjustTargetForInflation ? "1" : "0");
    }
    const url = `${window.location.origin}${window.location.pathname}?${p.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.history.replaceState(null, "", url);
    }
  };

  const handleExportCsv = () => {
    let csv = "";
    let filename = "sp500-projection.csv";
    if (mode === "forward" && forwardResult.valid) {
      csv = generateForwardCsv(forwardResult, [
        t("colYear"),
        t("colContributed"),
        t("colNominalBal"),
        t("colRealBal"),
        t("colPriceOnly"),
        t("colDivWealth"),
        t("colTotalGain"),
      ]);
      filename = "sp500-forward-simulation.csv";
    } else if (mode === "historical" && historicalResult.valid) {
      csv = generateHistoricalCsv(historicalResult, [
        t("colYear"),
        t("colTotalRetPct"),
        t("colPriceRetPct"),
        t("colCpiPct"),
        t("colContributed"),
        t("colDripBal"),
        t("colPriceOnly"),
        t("colRealBal"),
        t("colDrawdown"),
      ]);
      filename = `sp500-backtest-${historicalResult.startYear}-${historicalResult.endYear}.csv`;
    }
    if (!csv) return;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const presetLabels: Record<Sp500Preset["id"], string> = {
    us_voo_20yr: t("presetUsVoo"),
    dach_sparplan: t("presetDachSparplan"),
    dotcom_2000: t("presetDotcom"),
    thirty_yr_1995: t("presetThirtyYr"),
  };

  const currencySymbol = CURRENCIES[currency].symbol;

  // Pure SVG Chart 1: Portfolio Trajectory (Forward Bear/Base/Bull + Real OR Historical DRIP vs Price-Only + Real)
  const renderTrajectorySvg = () => {
    const W = 680;
    const H = 260;
    const padL = 68;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    type Pt = { xLabel: string; main: number; real: number; secondary: number; bandLow?: number; bandHigh?: number };
    let pts: Pt[] = [];
    let mainLegend = t("legendNominalDrip");
    let secLegend = t("legendContributed");
    let realLegend = t("legendRealValue");

    if (mode === "forward" && forwardResult.valid) {
      const init = toNum(initialInvestment, 10000);
      pts = [
        { xLabel: "0", main: init, real: init, secondary: init, bandLow: init, bandHigh: init },
        ...forwardResult.schedule.map((r) => ({
          xLabel: `${r.year}`,
          main: r.nominalBalance,
          real: r.realBalance,
          secondary: r.contributed,
          bandLow: r.bearBalance,
          bandHigh: r.bullBalance,
        })),
      ];
    } else if (mode === "historical" && historicalResult.valid) {
      secLegend = t("legendPriceOnly");
      pts = historicalResult.schedule.map((r) => ({
        xLabel: `${r.year}`,
        main: r.totalReturnBalance,
        real: r.realBalance,
        secondary: r.priceOnlyBalance,
      }));
    } else if (mode === "goal" && goalResult.valid) {
      // Simulate curve for goal path
      const sim = simulateForwardSp500({
        initialInvestment: toNum(initialInvestment, 10000),
        monthlyContribution: goalResult.requiredMonthlyContribution,
        years: goalResult.years,
        annualReturnPct: toNum(annualReturnPct, 10),
        dividendYieldPct: toNum(dividendYieldPct, 1.3),
        inflationPct: toNum(inflationPct, 2.5),
        expenseRatioPct: toNum(expenseRatioPct, 0.03),
        taxRatePct: 0,
      });
      if (sim.valid) {
        const init = toNum(initialInvestment, 10000);
        pts = [
          { xLabel: "0", main: init, real: init, secondary: init },
          ...sim.schedule.map((r) => ({
            xLabel: `${r.year}`,
            main: r.nominalBalance,
            real: r.realBalance,
            secondary: r.contributed,
          })),
        ];
      }
    }

    if (pts.length < 2) return null;

    const allVals = pts
      .flatMap((p) => [p.main, p.real, p.secondary, p.bandHigh ?? p.main])
      .filter(Number.isFinite);
    const yMax = Math.max(1, ...allVals) * 1.06;
    const xAt = (i: number) => padL + (i / (pts.length - 1)) * plotW;
    const yAt = (v: number) => padT + (1 - Math.max(0, v) / yMax) * plotH;

    const makeLine = (fn: (p: Pt) => number) =>
      pts.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(fn(p)).toFixed(1)}`).join(" ");

    const mainPath = makeLine((p) => p.main);
    const realPath = makeLine((p) => p.real);
    const secPath = makeLine((p) => p.secondary);

    let bandPath = "";
    if (mode === "forward" && pts[0].bandHigh !== undefined) {
      const upper = pts.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(p.bandHigh!).toFixed(1)}`).join(" ");
      const lower = [...pts]
        .reverse()
        .map((p, idx) => {
          const origIdx = pts.length - 1 - idx;
          return `L${xAt(origIdx).toFixed(1)},${yAt(p.bandLow!).toFixed(1)}`;
        })
        .join(" ");
      bandPath = `${upper} ${lower} Z`;
    }

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => yMax * f);
    const xStep = Math.max(1, Math.ceil((pts.length - 1) / 8));

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <LineChart className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t("chartTrajectoryTitle")}
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-emerald-500 inline-block" />
              {mainLegend}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-sky-500 inline-block" />
              {realLegend}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-amber-500 inline-block" />
              {secLegend}
            </span>
            {mode === "forward" && (
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-2 rounded-sm bg-emerald-500/20 inline-block" />
                {t("legendSensitivityBand")}
              </span>
            )}
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={t("chartTrajectoryTitle")}>
          {yTicks.map((val, idx) => {
            const y = yAt(val);
            return (
              <g key={idx}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
                <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                  {val >= 1e6 ? `${(val / 1e6).toFixed(1)}M` : val >= 1e3 ? `${(val / 1e3).toFixed(0)}k` : val.toFixed(0)}
                </text>
              </g>
            );
          })}
          {bandPath && <path d={bandPath} fill="#10b981" fillOpacity="0.12" />}
          <path d={secPath} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 4" />
          <path d={realPath} fill="none" stroke="#0ea5e9" strokeWidth="2" />
          <path d={mainPath} fill="none" stroke="#10b981" strokeWidth="2.5" />
          {pts.map((p, idx) => {
            const showX = idx === 0 || idx === pts.length - 1 || idx % xStep === 0;
            return showX ? (
              <text key={idx} x={xAt(idx)} y={H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                {p.xLabel}
              </text>
            ) : null;
          })}
        </svg>
      </div>
    );
  };

  // Pure SVG Chart 2: Wealth Composition (Forward/Goal) OR Annual Historical Return Bars (Historical)
  const renderBreakdownOrBarsSvg = () => {
    const W = 680;
    const H = 210;
    const padL = 52;
    const padR = 16;
    const padT = 22;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    if (mode === "historical" && historicalResult.valid && historicalResult.schedule.length > 0) {
      const vals = historicalResult.schedule.map((r) => (reinvestDividends ? r.annualReturnPct : r.priceReturnPct));
      const maxV = Math.max(15, ...vals);
      const minV = Math.min(-15, ...vals, 0);
      const span = maxV - minV || 1;
      const yAt = (v: number) => padT + (1 - (v - minV) / span) * plotH;
      const zeroY = yAt(0);
      const n = vals.length;
      const slotW = plotW / n;
      const barW = Math.max(3, Math.min(28, slotW * 0.68));
      const xStep = Math.max(1, Math.ceil(n / 10));

      return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              {t("chartHistBarsTitle")} ({historicalResult.startYear}–{historicalResult.endYear})
            </h3>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t("kpiPosNegYears")}: <strong className="text-emerald-600 dark:text-emerald-400">{historicalResult.positiveYears}</strong> /{" "}
              <strong className="text-rose-600 dark:text-rose-400">{historicalResult.negativeYears}</strong>
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={t("chartHistBarsTitle")}>
            {[minV, 0, maxV].map((tick, idx) => (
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
            {historicalResult.schedule.map((row, idx) => {
              const r = reinvestDividends ? row.annualReturnPct : row.priceReturnPct;
              const x = padL + idx * slotW + (slotW - barW) / 2;
              const yTop = r >= 0 ? yAt(r) : zeroY;
              const barH = Math.max(2, Math.abs(yAt(r) - zeroY));
              const showLbl = idx === 0 || idx === n - 1 || idx % xStep === 0;
              return (
                <g key={row.year}>
                  <rect x={x} y={yTop} width={barW} height={barH} rx="2" fill={r >= 0 ? "#10b981" : "#f43f5e"} fillOpacity="0.88" />
                  {showLbl && (
                    <text x={x + barW / 2} y={H - 8} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
                      {row.year}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      );
    }

    if (!forwardResult.valid) return null;
    const total = Math.max(1, forwardResult.nominalEndingBalance);
    const contribW = (forwardResult.totalContributed / total) * 100;
    const divW = (forwardResult.dividendContributionAmount / total) * 100;
    const priceW = Math.max(0, 100 - contribW - divW);

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            {t("chartBreakdownTitle")}
          </h3>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {fmtCurrency(forwardResult.nominalEndingBalance)}
          </span>
        </div>
        <svg viewBox="0 0 600 56" className="w-full h-auto" role="img" aria-label={t("chartBreakdownTitle")}>
          <rect x="0" y="8" width="600" height="28" rx="8" fill="#e2e8f0" className="dark:fill-slate-800" />
          <rect x="0" y="8" width={(contribW / 100) * 600} height="28" rx="6" fill="#f59e0b" />
          <rect x={(contribW / 100) * 600} y="8" width={(priceW / 100) * 600} height="28" fill="#10b981" />
          <rect x={((contribW + priceW) / 100) * 600} y="8" width={(divW / 100) * 600} height="28" rx="4" fill="#3b82f6" />
        </svg>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2 text-xs">
          <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50/70 dark:bg-amber-950/30">
            <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" />
              {t("legendContributed")}
            </span>
            <strong className="text-slate-900 dark:text-white">{fmtPct(contribW)}</strong>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30">
            <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
              {t("legendPriceAppreciation")}
            </span>
            <strong className="text-slate-900 dark:text-white">{fmtPct(priceW)}</strong>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-blue-50/70 dark:bg-blue-950/30">
            <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
              {t("legendReinvestedDividends")}
            </span>
            <strong className="text-slate-900 dark:text-white">{fmtPct(divW)}</strong>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Mode & Utility Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode("forward")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "forward"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeForward")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("historical")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "historical"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <History className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeHistorical")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("goal")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "goal"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Target className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeGoal")}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="sp500-currency" className="sr-only">{t("currencyLabel")}</label>
          <select
            id="sp500-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
              <option key={c} value={c}>{c} ({CURRENCIES[c].symbol.trim()})</option>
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

      {/* Presets Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          {t("presetsLabel")}:
        </span>
        {SP500_PRESETS.map((preset) => (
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

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            {mode === "goal" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t("targetWealthLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min="1000"
                    step="10000"
                    value={targetWealth}
                    onChange={(e) => setTargetWealth(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={adjustTargetForInflation}
                    onChange={(e) => setAdjustTargetForInflation(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  {t("adjustTargetInflationLabel")}
                </label>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t("initialInvestmentLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={initialInvestment}
                    onChange={(e) => setInitialInvestment(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              {mode !== "goal" ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t("monthlyContributionLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="50"
                      value={monthlyContribution}
                      onChange={(e) => setMonthlyContribution(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t("yearsLabel")}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={years}
                    onChange={(e) => setYears(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              )}
            </div>

            {mode === "historical" ? (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("startYearLabel")}
                    </label>
                    <select
                      value={startYear}
                      onChange={(e) => {
                        const sy = Number(e.target.value);
                        setStartYear(e.target.value);
                        if (sy > Number(endYear)) setEndYear(String(sy));
                      }}
                      className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      {SP500_HISTORY.map((r) => (
                        <option key={r.year} value={r.year}>{r.year}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("endYearLabel")}
                    </label>
                    <select
                      value={endYear}
                      onChange={(e) => setEndYear(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      {SP500_HISTORY.filter((r) => r.year >= Number(startYear)).map((r) => (
                        <option key={r.year} value={r.year}>{r.year}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reinvestDividends}
                    onChange={(e) => setReinvestDividends(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600"
                  />
                  {t("reinvestDividendsLabel")}
                </label>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {mode === "forward" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("yearsLabel")}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={years}
                      onChange={(e) => setYears(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t("annualReturnLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="-15"
                      max="35"
                      value={annualReturnPct}
                      onChange={(e) => setAnnualReturnPct(e.target.value)}
                      className="w-full px-3 py-2 pr-7 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                  </div>
                </div>
                {mode === "forward" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("dividendYieldLabel")}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        value={dividendYieldPct}
                        onChange={(e) => setDividendYieldPct(e.target.value)}
                        className="w-full px-3 py-2 pr-7 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t("inflationLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="-5"
                      max="25"
                      value={inflationPct}
                      onChange={(e) => setInflationPct(e.target.value)}
                      className="w-full px-3 py-2 pr-7 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                  </div>
                </div>
              </div>
            )}

            {/* ETF Expense Ratio (TER) & Regional Tax Drag Controls */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                {t("feesAndTaxSectionTitle")}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    {t("expenseRatioLabel")}
                  </label>
                  <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">{expenseRatioPct}%</span>
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="5"
                  value={expenseRatioPct}
                  onChange={(e) => setExpenseRatioPct(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {ETF_FEE_PRESETS.map((etf) => (
                    <button
                      key={etf.id}
                      type="button"
                      onClick={() => setExpenseRatioPct(String(etf.terPct))}
                      className="px-2 py-0.5 text-[10.5px] font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/40"
                    >
                      {etf.label}
                    </button>
                  ))}
                </div>
              </div>

              {mode !== "goal" && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                      {t("taxRateLabel")}
                    </label>
                    <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">{taxRatePct}%</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="60"
                    value={taxRatePct}
                    onChange={(e) => setTaxRatePct(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {TAX_REGIME_PRESETS.map((tax) => (
                      <button
                        key={tax.id}
                        type="button"
                        onClick={() => setTaxRatePct(String(tax.taxPct))}
                        className="px-2 py-0.5 text-[10.5px] font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-900/30"
                      >
                        {tax.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Results + Visuals Panel */}
        <div className="lg:col-span-7 space-y-5">
          {/* MODE 1: FORWARD RESULTS */}
          {mode === "forward" && (
            <>
              {!forwardResult.valid ? (
                <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-sm">
                  {t("noValidDataWarning")}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        {t("kpiNominalEnding")}
                      </div>
                      <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
                        {fmtCurrency(forwardResult.nominalEndingBalance)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiNetCagr")}: {fmtPct(forwardResult.netNominalCagrPct)} · ROI {fmtPct(forwardResult.totalRoiPct, true)}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                        {t("kpiRealPurchasingPower")}
                      </div>
                      <div className="text-3xl font-extrabold text-sky-700 dark:text-sky-300 mt-1">
                        {fmtCurrency(forwardResult.realEndingBalance)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiRealFisherCagr")}: {fmtPct(forwardResult.realFisherCagrPct)}
                      </div>
                    </div>
                  </div>

                  {/* Bear / Base / Bull Sensitivity Banner */}
                  <div className="p-4 rounded-2xl bg-slate-900 text-white dark:bg-slate-800/90 border border-slate-800 grid grid-cols-3 gap-3 text-center">
                    <div>
                      <div className="text-[11px] text-rose-300 font-semibold">{t("bandBearLabel")} (-2%)</div>
                      <div className="text-base sm:text-lg font-extrabold text-rose-400 mt-0.5">
                        {fmtCurrency(forwardResult.bearEndingBalance)}
                      </div>
                    </div>
                    <div className="border-x border-slate-700 px-2">
                      <div className="text-[11px] text-emerald-300 font-semibold">{t("bandBaseLabel")}</div>
                      <div className="text-base sm:text-lg font-extrabold text-emerald-400 mt-0.5">
                        {fmtCurrency(forwardResult.nominalEndingBalance)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-sky-300 font-semibold">{t("bandBullLabel")} (+2%)</div>
                      <div className="text-base sm:text-lg font-extrabold text-sky-400 mt-0.5">
                        {fmtCurrency(forwardResult.bullEndingBalance)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiTotalContributed")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtCurrency(forwardResult.totalContributed)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiDividendBoost")}</div>
                      <div className="text-base font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                        {fmtCurrency(forwardResult.dividendContributionAmount)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiAfterTaxEnding")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtCurrency(forwardResult.afterTaxEndingBalance)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiFeeDrag")}</div>
                      <div className="text-base font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                        -{fmtCurrency(forwardResult.feeDragAmount)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiTaxDrag")}</div>
                      <div className="text-base font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                        -{fmtCurrency(forwardResult.taxDragAmount)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiSafeWithdrawal4Pct")}</div>
                      <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {fmtCurrency(forwardResult.realMonthlyWithdrawal4Pct)} / mo
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* MODE 2: HISTORICAL BACKTEST RESULTS */}
          {mode === "historical" && (
            <>
              {!historicalResult.valid ? (
                <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-sm">
                  {t("noValidDataWarning")}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        {t("kpiHistEndingBalance")} ({historicalResult.startYear}–{historicalResult.endYear})
                      </div>
                      <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
                        {fmtCurrency(historicalResult.endingBalance)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiHistNominalCagr")}: {fmtPct(historicalResult.nominalTwrCagrPct, true)}
                      </div>
                    </div>
                    <div className="p-5 rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                        {t("kpiRealPurchasingPower")}
                      </div>
                      <div className="text-3xl font-extrabold text-sky-700 dark:text-sky-300 mt-1">
                        {fmtCurrency(historicalResult.realEndingBalance)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiHistRealCagr")}: {fmtPct(historicalResult.realTwrCagrPct, true)} ({t("kpiCumCpi")}: +{fmtPct(historicalResult.cumulativeInflationPct)})
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiDividendBoost")}</div>
                      <div className="text-base font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                        +{fmtCurrency(historicalResult.dividendBonusAmount)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiMaxDrawdown")}</div>
                      <div className="text-base font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                        -{fmtPct(historicalResult.maxDrawdownPct)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiAfterTaxEnding")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtCurrency(historicalResult.afterTaxEndingBalance)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiTotalContributed")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtCurrency(historicalResult.totalContributed)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiBestYear")}</div>
                      <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {historicalResult.bestYear.year} ({fmtPct(historicalResult.bestYear.returnPct, true)})
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiWorstYear")}</div>
                      <div className="text-base font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                        {historicalResult.worstYear.year} ({fmtPct(historicalResult.worstYear.returnPct, true)})
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* MODE 3: TARGET GOAL RESULTS */}
          {mode === "goal" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800/60">
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    {t("kpiRequiredMonthly")}
                  </div>
                  <div className="text-3xl font-extrabold text-blue-700 dark:text-blue-300 mt-1">
                    {goalResult.alreadyFunded ? fmtCurrency(0) : fmtCurrency(goalResult.requiredMonthlyContribution, 2)}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {goalResult.alreadyFunded ? t("goalAlreadyFunded") : `${t("kpiNominalTarget")}: ${fmtCurrency(goalResult.nominalTargetRequired)}`}
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {t("kpiSafeWithdrawal4Pct")}
                  </div>
                  <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
                    {fmtCurrency(goalResult.realSafeMonthlyIncome4Pct)} / mo
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {t("kpiRealTarget")}: {fmtCurrency(goalResult.realTargetValue)}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiTotalContributed")}</div>
                  <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {fmtCurrency(goalResult.totalContributionsNeeded)}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiCompoundedGrowth")}</div>
                  <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {fmtCurrency(goalResult.compoundedGrowthEarned)}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiGrowthShare")}</div>
                  <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {fmtPct(goalResult.growthSharePct)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2 Inline SVGs */}
          {renderTrajectorySvg()}
          {renderBreakdownOrBarsSvg()}
        </div>
      </div>

      {/* Year-by-Year Schedule Table + CSV Export */}
      {(mode === "forward" && forwardResult.valid) || (mode === "historical" && historicalResult.valid) ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {mode === "forward" ? t("scheduleForwardTitle") : t("scheduleHistoricalTitle")}
            </h3>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800"
            >
              <Download className="w-3.5 h-3.5" />
              {t("exportCsvButton")}
            </button>
          </div>
          <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
            {mode === "forward" ? (
              <table className="w-full text-xs text-left">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                  <tr>
                    <th className="px-4 py-3">{t("colYear")}</th>
                    <th className="px-4 py-3 text-right">{t("colContributed")}</th>
                    <th className="px-4 py-3 text-right">{t("colNominalBal")}</th>
                    <th className="px-4 py-3 text-right">{t("colRealBal")}</th>
                    <th className="px-4 py-3 text-right">{t("colPriceOnly")}</th>
                    <th className="px-4 py-3 text-right">{t("colDivWealth")}</th>
                    <th className="px-4 py-3 text-right">{t("colTotalGain")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {forwardResult.schedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">{row.year}</td>
                      <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">{fmtCurrency(row.contributed)}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-emerald-700 dark:text-emerald-400">{fmtCurrency(row.nominalBalance)}</td>
                      <td className="px-4 py-2.5 text-right text-sky-600 dark:text-sky-400">{fmtCurrency(row.realBalance)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">{fmtCurrency(row.priceOnlyBalance)}</td>
                      <td className="px-4 py-2.5 text-right text-blue-600 dark:text-blue-400">+{fmtCurrency(row.dividendWealth)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-800 dark:text-slate-200">{fmtCurrency(row.cumulativeGain)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                  <tr>
                    <th className="px-4 py-3">{t("colYear")}</th>
                    <th className="px-4 py-3 text-right">{t("colTotalRetPct")}</th>
                    <th className="px-4 py-3 text-right">{t("colPriceRetPct")}</th>
                    <th className="px-4 py-3 text-right">{t("colCpiPct")}</th>
                    <th className="px-4 py-3 text-right">{t("colContributed")}</th>
                    <th className="px-4 py-3 text-right">{t("colDripBal")}</th>
                    <th className="px-4 py-3 text-right">{t("colPriceOnly")}</th>
                    <th className="px-4 py-3 text-right">{t("colRealBal")}</th>
                    <th className="px-4 py-3 text-right">{t("colDrawdown")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {historicalResult.schedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">{row.year}</td>
                      <td className={`px-4 py-2.5 text-right font-bold ${row.annualReturnPct >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                        {fmtPct(row.annualReturnPct, true)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">{fmtPct(row.priceReturnPct, true)}</td>
                      <td className="px-4 py-2.5 text-right text-amber-600 dark:text-amber-400">{fmtPct(row.cpiPct)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">{fmtCurrency(row.contributed)}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-slate-900 dark:text-white">{fmtCurrency(row.totalReturnBalance)}</td>
                      <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">{fmtCurrency(row.priceOnlyBalance)}</td>
                      <td className="px-4 py-2.5 text-right text-sky-600 dark:text-sky-400">{fmtCurrency(row.realBalance)}</td>
                      <td className="px-4 py-2.5 text-right text-rose-600 dark:text-rose-400">
                        {row.drawdownPct > 0 ? `-${fmtPct(row.drawdownPct)}` : "0.00%"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
