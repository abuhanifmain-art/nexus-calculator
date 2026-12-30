"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  AnnuityTiming,
  COMPOUNDING_OPTIONS,
  CompoundingCode,
  PAYMENT_FREQ_OPTIONS,
  PaymentFreqCode,
  TVM_PRESETS,
  TvmInputs,
  TvmSolveError,
  TvmSolveSuccess,
  TvmSolveTarget,
  generateTvmScheduleCsv,
  solveTvm,
} from "@/lib/utils/tvmEngine";

interface FinanceCalculatorViewProps {
  calcDef?: CalculatorDef;
  locale?: string;
}

type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD" | "CHF" | "INR";

const CURRENCIES: Array<{ code: CurrencyCode; symbol: string }> = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "CAD", symbol: "C$" },
  { code: "CHF", symbol: "CHF " },
  { code: "INR", symbol: "₹" },
];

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

const PIE_STYLES = [
  { stroke: "text-teal-700 dark:text-teal-400", dot: "bg-teal-700 dark:bg-teal-400" },
  { stroke: "text-emerald-600 dark:text-emerald-400", dot: "bg-emerald-600 dark:bg-emerald-400" },
  { stroke: "text-indigo-600 dark:text-indigo-400", dot: "bg-indigo-600 dark:bg-indigo-400" },
];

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
  return `${sign}${symbol}${abs.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function formatCompactMoney(val: number, symbol: string): string {
  if (!Number.isFinite(val)) return `${symbol}0`;
  const sign = val < 0 ? "-" : "";
  const abs = Math.abs(val);
  if (abs >= 1_000_000_000) return `${sign}${symbol}${(abs / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(0)}k`;
  return `${sign}${symbol}${abs.toFixed(0)}`;
}

export function FinanceCalculatorView(_props: FinanceCalculatorViewProps) {
  const t = useTranslations("FinanceCalculator");
  const locale = useLocale();

  const defaultCurCode: CurrencyCode =
    locale === "de" || locale === "fr" || locale === "es" ? "EUR" : "USD";
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>(defaultCurCode);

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

  const [activePresetId, setActivePresetId] = useState<string | null>("retirement-fv");
  const [visualTab, setVisualTab] = useState<"growth" | "composition">("growth");
  const [scheduleTab, setScheduleTab] = useState<"annual" | "periodic">("annual");
  const [showSchedule, setShowSchedule] = useState<boolean>(true);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // URL Query Hydration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qSolve = params.get("solve")?.toUpperCase();
    if (qSolve === "FV" || qSolve === "PMT" || qSolve === "IY" || qSolve === "N" || qSolve === "PV") {
      setSolveFor(qSolve);
      setActivePresetId(null);
    }
    const qCur = params.get("currency")?.toUpperCase();
    if (
      qCur === "USD" ||
      qCur === "EUR" ||
      qCur === "GBP" ||
      qCur === "CAD" ||
      qCur === "CHF" ||
      qCur === "INR"
    ) {
      setCurrencyCode(qCur);
    }
    const setIfValid = (key: string, setter: (v: string) => void) => {
      const raw = params.get(key);
      if (raw !== null && raw.trim() !== "" && Number.isFinite(Number(raw))) {
        setter(raw.trim());
        setActivePresetId(null);
      }
    };
    setIfValid("n", setNStr);
    setIfValid("iy", setIyStr);
    setIfValid("pv", setPvStr);
    setIfValid("pmt", setPmtStr);
    setIfValid("fv", setFvStr);
    setIfValid("infl", setInflStr);

    const qPy = Number(params.get("py"));
    if (qPy === 1 || qPy === 2 || qPy === 4 || qPy === 12 || qPy === 26 || qPy === 52 || qPy === 365) {
      setPy(qPy);
    }
    const qCyRaw = params.get("cy");
    if (qCyRaw === "continuous") {
      setCy("continuous");
    } else if (qCyRaw) {
      const qCy = Number(qCyRaw);
      if (qCy === 1 || qCy === 2 || qCy === 4 || qCy === 12 || qCy === 26 || qCy === 52 || qCy === 365) {
        setCy(qCy);
      }
    }
    const qTiming = params.get("timing")?.toUpperCase();
    if (qTiming === "END" || qTiming === "BGN") {
      setTiming(qTiming);
    }
  }, []);

  const currency = useMemo(
    () => CURRENCIES.find((c) => c.code === currencyCode)?.symbol ?? "$",
    [currencyCode]
  );

  const result = useMemo(
    () =>
      solveTvm({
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
      }),
    [solveFor, nStr, iyStr, pvStr, pmtStr, fvStr, py, cy, timing, inflStr]
  );

  const freqLabel = (val: CompoundingCode | PaymentFreqCode): string => {
    switch (val) {
      case 1:
        return t("freqAnnually");
      case 2:
        return t("freqSemiAnnually");
      case 4:
        return t("freqQuarterly");
      case 12:
        return t("freqMonthly");
      case 26:
        return t("freqBiWeekly");
      case 52:
        return t("freqWeekly");
      case 365:
        return t("freqDaily");
      case "continuous":
        return t("freqContinuous");
    }
  };

  const presetLabel = (id: string): string => {
    switch (id) {
      case "retirement-fv":
        return t("presetRetirement");
      case "mortgage-pmt":
        return t("presetMortgage");
      case "auto-finance-pmt":
        return t("presetAutoLoan");
      case "required-yield-iy":
        return t("presetYield");
      case "goal-timeline-n":
        return t("presetTimeline");
      case "present-value-pv":
      default:
        return t("presetPresentValue");
    }
  };

  const tabLabel = (id: TvmSolveTarget): string => {
    switch (id) {
      case "FV":
        return t("tabFV");
      case "PMT":
        return t("tabPMT");
      case "IY":
        return t("tabIY");
      case "N":
        return t("tabN");
      case "PV":
        return t("tabPV");
    }
  };

  const localizedError = (err: TvmSolveError): { title: string; hint: string } => {
    switch (err.code) {
      case "SIGN_CONFLICT":
        return { title: t("errSignConflict"), hint: t("errSignConflictHint") };
      case "ZERO_DIVISOR":
        return { title: t("errZeroDivisor"), hint: t("errGenericHint") };
      case "INVALID_INPUT":
        return { title: t("errInvalidInput"), hint: t("errGenericHint") };
      case "CONVERGENCE_FAILED":
      case "NO_REAL_SOLUTION":
      default:
        return { title: t("errNoRealSolution"), hint: t("errSignConflictHint") };
    }
  };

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

  const handleCopyShareLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("solve", solveFor);
    url.searchParams.set("currency", currencyCode);
    url.searchParams.set("n", nStr);
    url.searchParams.set("iy", iyStr);
    url.searchParams.set("pv", pvStr);
    url.searchParams.set("pmt", pmtStr);
    url.searchParams.set("fv", fvStr);
    url.searchParams.set("py", String(py));
    url.searchParams.set("cy", String(cy));
    url.searchParams.set("timing", timing);
    if (parseNum(inflStr) > 0) url.searchParams.set("infl", inflStr);
    else url.searchParams.delete("infl");
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleCopySummary = (res: TvmSolveSuccess) => {
    const solvedFmt =
      res.solveFor === "IY"
        ? `${res.iy.toFixed(4)}%`
        : res.solveFor === "N"
        ? `${res.n.toFixed(2)} ${t("periodsUnit")} (${res.years.toFixed(2)} ${t("yearsUnit")})`
        : formatMoney(res.solvedValue, currency);
    const lines = [
      `${t("title")} — ${t("studioSubtitle")}`,
      `${t("solveFor")}: ${res.solveFor} = ${solvedFmt}`,
      `N: ${res.n.toFixed(2)} (${res.years.toFixed(2)} ${t("yearsUnit")}) | I/Y: ${res.iy.toFixed(4)}% (EAR: ${res.earPercent.toFixed(3)}%)`,
      `PV: ${formatMoney(res.pv, currency)} | PMT: ${formatMoney(res.pmt, currency)} | FV: ${formatMoney(res.fv, currency)}`,
      `P/Y: ${res.py} | C/Y: ${res.cy} | ${t("paymentTiming")}: ${res.timing}`,
      `${t("totalPayments")}: ${formatMoney(res.totalPeriodicPayments, currency)} | ${t("totalInterest")}: ${formatMoney(res.totalInterest, currency)}`,
    ];
    navigator.clipboard?.writeText(lines.join("\n")).catch(() => {});
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2200);
  };

  const handleDownloadCsv = (res: TvmSolveSuccess) => {
    const csv = generateTvmScheduleCsv(res, scheduleTab, currency.trim(), {
      title: `${t("title")} — TVM`,
      solvedVariable: t("solveFor"),
      year: t("colYear"),
      period: t("colPeriod"),
      startBalance: t("colStart"),
      annualPayment: t("colPayment"),
      payment: t("colPayment"),
      annualInterest: t("colInterest"),
      interest: t("colInterest"),
      endBalance: t("colEnd"),
      cumInterest: t("colCumInterest"),
      realEndBalance: t("realPurchasingPower"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tvm-${res.solveFor.toLowerCase()}-${scheduleTab}-schedule.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // --- SVG Growth Curve Geometry ---
  const growthChartSvg = useMemo(() => {
    if (!result.ok) return null;
    const startBal = Math.abs(result.pv);
    const points = [
      { year: 0, balance: startBal, principal: startBal, realBalance: startBal },
      ...result.annualSchedule.map((row) => ({
        year: row.year,
        balance: Math.max(0, row.endingBalance),
        principal: Math.max(0, row.cumulativePrincipalAndPayments),
        realBalance: Math.max(0, row.realEndingBalance),
      })),
    ];

    const W = 560;
    const H = 225;
    const padL = 62;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxYear = Math.max(1, points[points.length - 1]?.year ?? 1);
    const maxY = Math.max(
      1,
      ...points.map((p) => Math.max(p.balance, p.principal, p.realBalance))
    );

    const xFor = (yr: number) => padL + (yr / maxYear) * plotW;
    const yFor = (val: number) => padT + plotH - (val / maxY) * plotH;

    const balPts = points.map((p) => `${xFor(p.year).toFixed(1)},${yFor(p.balance).toFixed(1)}`).join(" ");
    const prinPts = points.map((p) => `${xFor(p.year).toFixed(1)},${yFor(p.principal).toFixed(1)}`).join(" ");
    const realPts = points.map((p) => `${xFor(p.year).toFixed(1)},${yFor(p.realBalance).toFixed(1)}`).join(" ");
    const balArea = `${padL},${padT + plotH} ${balPts} ${xFor(maxYear).toFixed(1)},${padT + plotH}`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: padT + plotH - f * plotH,
      label: formatCompactMoney(maxY * f, currency),
    }));

    const xStep = maxYear <= 10 ? 2 : maxYear <= 25 ? 5 : 10;
    const xTicks: number[] = [];
    for (let yr = 0; yr <= maxYear; yr += xStep) xTicks.push(yr);
    if (xTicks[xTicks.length - 1] !== maxYear) xTicks.push(maxYear);

    return { W, H, padL, padR, balPts, prinPts, realPts, balArea, yTicks, xTicks, xFor };
  }, [result, currency]);

  // --- SVG Composition Donut Geometry ---
  const pieData = useMemo(() => {
    if (!result.ok) return [];
    const raw =
      result.scenarioKind === "loan"
        ? [
            { name: t("startingPrincipal"), value: Math.max(0, result.startingPrincipal) },
            { name: t("totalInterest"), value: Math.max(0, Math.abs(result.totalInterest)) },
          ]
        : [
            { name: t("startingPrincipal"), value: Math.max(0, result.startingPrincipal) },
            { name: t("totalPayments"), value: Math.max(0, result.totalPeriodicPayments) },
            { name: t("totalInterest"), value: Math.max(0, Math.abs(result.totalInterest)) },
          ];
    const items = raw.filter((d) => d.value > 0);
    const total = items.reduce((s, d) => s + d.value, 0) || 1;
    const r = 46;
    const C = 2 * Math.PI * r;
    const lengths = items.map((item) => (item.value / total) * C);
    return items.map((item, idx) => {
      const frac = item.value / total;
      const len = lengths[idx];
      const offset = lengths.slice(0, idx).reduce((acc, v) => acc + v, 0);
      const style = PIE_STYLES[idx % PIE_STYLES.length];
      return {
        ...item,
        strokeClass: style.stroke,
        dotClass: style.dot,
        pct: frac * 100,
        dashArray: `${len.toFixed(2)} ${(C - len).toFixed(2)}`,
        dashOffset: (-offset).toFixed(2),
      };
    });
  }, [result, t]);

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
    <div
      className="w-full max-w-6xl mx-auto bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
      aria-label={t("title")}
    >
      {/* Top Toolbar & 5-Mode TVM Switcher */}
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t("title")}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("studioSubtitle")}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="tvm-currency-select">
              {t("currencyLabel")}
            </label>
            <select
              id="tvm-currency-select"
              value={currencyCode}
              onChange={(e) => setCurrencyCode(e.target.value as CurrencyCode)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol.trim()})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-600 transition-colors"
            >
              {copiedLink ? t("linkCopied") : t("copyShareLink")}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {t("resetDefaults")}
            </button>
          </div>
        </div>

        {/* 5 TVM Target Tabs */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("solveFor")}
          </div>
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2" role="tablist" aria-label={t("solveFor")}>
            {(["FV", "PMT", "IY", "N", "PV"] as TvmSolveTarget[]).map((id) => {
              const active = solveFor === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabSwitch(id)}
                  className={`px-2 sm:px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors border text-center ${
                    active
                      ? "bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-600 dark:border-emerald-500 shadow-sm"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-500/60"
                  }`}
                >
                  <span className="block sm:hidden">{id === "IY" ? "I/Y" : id}</span>
                  <span className="hidden sm:block truncate">{tabLabel(id)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 1-Click Scenario Presets */}
        <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            {t("presetsLabel")}:
          </span>
          {TVM_PRESETS.map((preset) => {
            const isSel = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                  isSel
                    ? "bg-emerald-50 dark:bg-emerald-950/50 text-[#3f6924] dark:text-[#86cf58] border-[#518231]/60"
                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#518231]/50"
                }`}
              >
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                  {preset.badge}
                </span>
                <span>{presetLabel(preset.id)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Inputs */}
        <div className="xl:col-span-5 min-w-0 space-y-4">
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
                type="number"
                step="any"
                min="0.01"
                value={nStr}
                onChange={(e) => {
                  setNStr(e.target.value);
                  setActivePresetId(null);
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
          )}

          {solveFor !== "IY" && (
            <div className="space-y-1.5">
              <label htmlFor="tvm-iy" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t("interestRate")} (%)
              </label>
              <input
                id="tvm-iy"
                type="number"
                step="0.05"
                value={iyStr}
                onChange={(e) => {
                  setIyStr(e.target.value);
                  setActivePresetId(null);
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
          )}

          {solveFor !== "PV" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="tvm-pv" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("presentValue")} ({currency.trim()})
                </label>
                <button
                  type="button"
                  onClick={() => toggleFieldSign(pvStr, setPvStr)}
                  aria-label={t("flipSignAria")}
                  className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  +/−
                </button>
              </div>
              <input
                id="tvm-pv"
                type="number"
                step="any"
                value={pvStr}
                onChange={(e) => {
                  setPvStr(e.target.value);
                  setActivePresetId(null);
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
          )}

          {solveFor !== "PMT" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="tvm-pmt" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("annualPayment")} ({currency.trim()})
                </label>
                <button
                  type="button"
                  onClick={() => toggleFieldSign(pmtStr, setPmtStr)}
                  aria-label={t("flipSignAria")}
                  className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  +/−
                </button>
              </div>
              <input
                id="tvm-pmt"
                type="number"
                step="any"
                value={pmtStr}
                onChange={(e) => {
                  setPmtStr(e.target.value);
                  setActivePresetId(null);
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
          )}

          {solveFor !== "FV" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="tvm-fv" className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("futureValue")} ({currency.trim()})
                </label>
                <button
                  type="button"
                  onClick={() => toggleFieldSign(fvStr, setFvStr)}
                  aria-label={t("flipSignAria")}
                  className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  +/−
                </button>
              </div>
              <input
                id="tvm-fv"
                type="number"
                step="any"
                value={fvStr}
                onChange={(e) => {
                  setFvStr(e.target.value);
                  setActivePresetId(null);
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
          )}

          {/* P/Y & C/Y */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="min-w-0 space-y-1">
              <label htmlFor="tvm-py" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t("paymentFreq")}
              </label>
              <select
                id="tvm-py"
                value={py}
                onChange={(e) => {
                  setPy(Number(e.target.value) as PaymentFreqCode);
                  setActivePresetId(null);
                }}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                {PAYMENT_FREQ_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {freqLabel(opt.value)}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0 space-y-1">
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
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                {COMPOUNDING_OPTIONS.map((opt) => (
                  <option key={String(opt.value)} value={String(opt.value)}>
                    {freqLabel(opt.value)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Timing END vs BGN */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              {t("paymentTiming")}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTiming("END")}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  timing === "END"
                    ? "bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-600 dark:border-emerald-500"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {t("timingEnd")}
              </button>
              <button
                type="button"
                onClick={() => setTiming("BGN")}
                className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  timing === "BGN"
                    ? "bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-600 dark:border-emerald-500"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {t("timingBgn")}
              </button>
            </div>
          </div>

          {/* Optional Inflation */}
          <div className="space-y-1">
            <label htmlFor="tvm-inflation" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t("inflationOptional")} (%)
            </label>
            <input
              id="tvm-inflation"
              type="number"
              step="0.1"
              min="0"
              max="50"
              value={inflStr}
              onChange={(e) => setInflStr(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-200"
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {t("signHint")}
          </div>
        </div>

        {/* RIGHT COLUMN: Live Results & Native SVG Visuals */}
        <div className="xl:col-span-7 min-w-0 bg-slate-50/90 dark:bg-slate-950/60 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-5">
          {!result.ok ? (
            (() => {
              const errCopy = localizedError(result);
              return (
                <div className="flex flex-col items-center justify-center text-center p-6 min-h-[300px] space-y-3">
                  <div className="text-base font-bold text-amber-700 dark:text-amber-400">
                    {errCopy.title}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
                    {errCopy.hint}
                  </p>
                  {result.code === "SIGN_CONFLICT" && (
                    <button
                      type="button"
                      onClick={handleAutoFixSigns}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold transition-colors"
                    >
                      {t("flipSignBtn")}
                    </button>
                  )}
                </div>
              );
            })()
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">
                  {t("resultsTitle")}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopySummary(result)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600"
                  >
                    {copiedSummary ? t("copied") : t("copySummary")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadCsv(result)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white"
                  >
                    {t("exportCsv")}
                  </button>
                </div>
              </div>

              {/* Hero Card */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-emerald-500/40 shadow-xs space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                    {heroLabel}
                  </span>
                  {(solveFor === "FV" || solveFor === "PV" || solveFor === "PMT") &&
                    result.solvedValue !== 0 && (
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
                <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tabular-nums break-words">
                  {solveFor === "IY"
                    ? `${result.iy.toFixed(4)}%`
                    : solveFor === "N"
                    ? `${result.n.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${t("periodsUnit")}`
                    : formatMoney(result.solvedValue, currency, 2)}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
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

              {/* 3 Secondary KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                    {t("startingPrincipal")}
                  </div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {formatMoney(result.startingPrincipal, currency, 2)}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                    {t("totalPayments")}
                  </div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {formatMoney(result.totalPeriodicPayments, currency, 2)}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                    {t("totalInterest")}
                  </div>
                  <div className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {result.totalInterest >= 0
                      ? `+${formatMoney(result.totalInterest, currency, 2)}`
                      : formatMoney(result.totalInterest, currency, 2)}
                  </div>
                </div>
              </div>

              {/* Inline SVG Charts Switcher */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
                    <button
                      type="button"
                      onClick={() => setVisualTab("growth")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        visualTab === "growth"
                          ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {t("chartTabGrowth")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisualTab("composition")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        visualTab === "composition"
                          ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {t("chartTabComposition")}
                    </button>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    r = {(result.periodicRate * 100).toFixed(4)}% · {timing}
                  </span>
                </div>

                {visualTab === "growth" && growthChartSvg ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                        {t("colEnd")}
                      </span>
                      {result.scenarioKind === "accumulation" && (
                        <span className="inline-flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                          {t("totalInvested")}
                        </span>
                      )}
                      {result.inflationRate > 0 && (
                        <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                          {t("realPurchasingPower")}
                        </span>
                      )}
                    </div>
                    <div className="w-full overflow-x-auto">
                      <svg
                        viewBox={`0 0 ${growthChartSvg.W} ${growthChartSvg.H}`}
                        className="w-full h-auto min-w-[320px]"
                        role="img"
                        aria-label={t("chartTabGrowth")}
                      >
                        <defs>
                          <linearGradient id="tvmAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="currentColor" className="text-emerald-600 dark:text-emerald-400" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="currentColor" className="text-emerald-600 dark:text-emerald-400" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        {growthChartSvg.yTicks.map((tick, i) => (
                          <g key={i}>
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
                        <polygon points={growthChartSvg.balArea} fill="url(#tvmAreaGrad)" />
                        {result.scenarioKind === "accumulation" && (
                          <polyline
                            fill="none"
                            stroke="currentColor"
                            className="text-indigo-600 dark:text-indigo-400"
                            strokeWidth="2"
                            points={growthChartSvg.prinPts}
                          />
                        )}
                        {result.inflationRate > 0 && (
                          <polyline
                            fill="none"
                            stroke="currentColor"
                            className="text-amber-600 dark:text-amber-400"
                            strokeWidth="2.2"
                            strokeDasharray="5 3"
                            points={growthChartSvg.realPts}
                          />
                        )}
                        <polyline
                          fill="none"
                          stroke="currentColor"
                          className="text-emerald-600 dark:text-emerald-400"
                          strokeWidth="2.6"
                          points={growthChartSvg.balPts}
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
                ) : (
                  <div className="flex flex-col sm:flex-row items-center gap-5 py-2">
                    <svg
                      viewBox="0 0 120 120"
                      className="w-36 h-36 shrink-0"
                      role="img"
                      aria-label={t("chartTabComposition")}
                    >
                      <g transform="rotate(-90 60 60)">
                        {pieData.map((seg) => (
                          <circle
                            key={seg.name}
                            cx="60"
                            cy="60"
                            r="46"
                            fill="transparent"
                            stroke="currentColor"
                            className={seg.strokeClass}
                            strokeWidth="16"
                            strokeDasharray={seg.dashArray}
                            strokeDashoffset={seg.dashOffset}
                          />
                        ))}
                      </g>
                    </svg>
                    <div className="space-y-2 flex-1 w-full">
                      {pieData.map((seg) => (
                        <div
                          key={seg.name}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 text-xs"
                        >
                          <span className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 truncate">
                            <span
                              className={`w-3 h-3 rounded-full shrink-0 ${seg.dotClass}`}
                            />
                            {seg.name}
                          </span>
                          <span className="font-extrabold text-slate-900 dark:text-white tabular-nums shrink-0">
                            {formatMoney(seg.value, currency, 0)} ({seg.pct.toFixed(1)}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* FULL-WIDTH SCHEDULE TABLE */}
      {result.ok && result.annualSchedule.length > 0 && (
        <div className="border-t border-slate-200 dark:border-slate-800 p-5 sm:p-6 bg-slate-50/40 dark:bg-slate-900/50 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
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

            <button
              type="button"
              onClick={() => setShowSchedule((s) => !s)}
              aria-expanded={showSchedule}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-[#518231] dark:text-[#78ba4b] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              {showSchedule ? t("hideSchedule") : t("showSchedule")}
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
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60"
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
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60"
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
