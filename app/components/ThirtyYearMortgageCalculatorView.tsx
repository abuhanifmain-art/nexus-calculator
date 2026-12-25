"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  Home,
  Scale,
  ShieldAlert,
  Share2,
  Check,
  RotateCcw,
  Download,
  Sparkles,
  LineChart,
  BarChart3,
  Zap,
  CheckCircle2,
} from "lucide-react";
import type { CalculatorDef } from "@/lib/types";
import {
  CURRENCIES,
  THIRTY_YEAR_PRESETS,
  calculateThirtyYearMortgage,
  compareMortgageTermsAndRates,
  analyzeZinsbindungAndPoints,
  generateThirtyYearCsv,
  type ThirtyYearMode,
  type CurrencyCode,
  type ThirtyYearPreset,
} from "@/lib/utils/thirtyYearMortgageEngine";

interface ThirtyYearMortgageCalculatorViewProps {
  calcDef?: CalculatorDef;
}

function toNum(v: string, fallback = 0): number {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

export function ThirtyYearMortgageCalculatorView({ calcDef: _calcDef }: ThirtyYearMortgageCalculatorViewProps) {
  const t = useTranslations("ThirtyYearMortgageCalculator");
  const locale = useLocale();

  const initialPreset = useMemo<ThirtyYearPreset>(() => {
    const l = locale.toLowerCase();
    if (l.startsWith("de")) return THIRTY_YEAR_PRESETS[2]; // dach_baufi
    if (l.startsWith("fr") || l.startsWith("es")) return THIRTY_YEAR_PRESETS[3]; // eu_fixed
    return THIRTY_YEAR_PRESETS[0]; // us_conforming
  }, [locale]);

  const [mode, setMode] = useState<ThirtyYearMode>("payment");
  const [currency, setCurrency] = useState<CurrencyCode>(initialPreset.currency);
  const [copied, setCopied] = useState(false);

  // Core mortgage inputs
  const [homePrice, setHomePrice] = useState(String(initialPreset.homePrice));
  const [downPaymentMode, setDownPaymentMode] = useState<"pct" | "amt">("pct");
  const [downPaymentPct, setDownPaymentPct] = useState(String(initialPreset.downPaymentPct));
  const [downPaymentAmt, setDownPaymentAmt] = useState(
    String(Math.round((initialPreset.homePrice * initialPreset.downPaymentPct) / 100))
  );
  const [interestRatePct, setInterestRatePct] = useState(String(initialPreset.interestRatePct));
  const [annualPropertyTax, setAnnualPropertyTax] = useState(String(initialPreset.annualPropertyTax));
  const [annualInsurance, setAnnualInsurance] = useState(String(initialPreset.annualInsurance));
  const [monthlyHoa, setMonthlyHoa] = useState(String(initialPreset.monthlyHoa));
  const [pmiAnnualRatePct, setPmiAnnualRatePct] = useState(String(initialPreset.pmiAnnualRatePct));
  const [extraMonthlyPrincipal, setExtraMonthlyPrincipal] = useState(String(initialPreset.extraMonthlyPrincipal));
  const [annualSondertilgung, setAnnualSondertilgung] = useState(String(initialPreset.annualSondertilgung));

  // Zinsbindung & Discount Points inputs
  const [fixedYears, setFixedYears] = useState(String(initialPreset.fixedYears));
  const [refiRatePct, setRefiRatePct] = useState(String(initialPreset.refiRatePct));
  const [pointsCount, setPointsCount] = useState("1");
  const [rateReductionPerPointPct, setRateReductionPerPointPct] = useState("0.25");

  // URL hydration once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    const m = p.get("m");
    if (m === "payment" || m === "compare" || m === "zinsbindung") setMode(m);
    const cur = p.get("cur") as CurrencyCode | null;
    if (cur && cur in CURRENCIES) setCurrency(cur);
    if (p.get("hp") !== null) setHomePrice(p.get("hp")!);
    if (p.get("dp") !== null) {
      setDownPaymentMode("pct");
      setDownPaymentPct(p.get("dp")!);
    }
    if (p.get("r") !== null) setInterestRatePct(p.get("r")!);
    if (p.get("tax") !== null) setAnnualPropertyTax(p.get("tax")!);
    if (p.get("ins") !== null) setAnnualInsurance(p.get("ins")!);
    if (p.get("hoa") !== null) setMonthlyHoa(p.get("hoa")!);
    if (p.get("pmi") !== null) setPmiAnnualRatePct(p.get("pmi")!);
    if (p.get("ex") !== null) setExtraMonthlyPrincipal(p.get("ex")!);
    if (p.get("st") !== null) setAnnualSondertilgung(p.get("st")!);
    if (p.get("fy") !== null) setFixedYears(p.get("fy")!);
    if (p.get("rr") !== null) setRefiRatePct(p.get("rr")!);
    if (p.get("pts") !== null) setPointsCount(p.get("pts")!);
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

  const resolvedDownPayment = useMemo(() => {
    const hp = toNum(homePrice, 425000);
    if (downPaymentMode === "pct") {
      return (hp * toNum(downPaymentPct, 20)) / 100;
    }
    return toNum(downPaymentAmt, 85000);
  }, [homePrice, downPaymentMode, downPaymentPct, downPaymentAmt]);

  const result = useMemo(
    () =>
      calculateThirtyYearMortgage({
        homePrice: toNum(homePrice, 425000),
        downPayment: resolvedDownPayment,
        interestRatePct: toNum(interestRatePct, 6.5),
        annualPropertyTax: toNum(annualPropertyTax, 0),
        annualInsurance: toNum(annualInsurance, 0),
        monthlyHoa: toNum(monthlyHoa, 0),
        pmiAnnualRatePct: toNum(pmiAnnualRatePct, 0),
        extraMonthlyPrincipal: toNum(extraMonthlyPrincipal, 0),
        annualSondertilgung: toNum(annualSondertilgung, 0),
      }),
    [
      homePrice,
      resolvedDownPayment,
      interestRatePct,
      annualPropertyTax,
      annualInsurance,
      monthlyHoa,
      pmiAnnualRatePct,
      extraMonthlyPrincipal,
      annualSondertilgung,
    ]
  );

  const compareResult = useMemo(
    () =>
      compareMortgageTermsAndRates(
        result.loanAmount,
        result.interestRatePct,
        result.monthlyTax + result.monthlyInsurance + result.monthlyHoa + result.month1Pmi
      ),
    [result.loanAmount, result.interestRatePct, result.monthlyTax, result.monthlyInsurance, result.monthlyHoa, result.month1Pmi]
  );

  const zinsResult = useMemo(
    () =>
      analyzeZinsbindungAndPoints({
        loanAmount: result.loanAmount,
        baseRatePct: result.interestRatePct,
        fixedYears: toNum(fixedYears, 10),
        refiRatePct: toNum(refiRatePct, 5.5),
        extraMonthlyPrincipal: toNum(extraMonthlyPrincipal, 0),
        annualSondertilgung: toNum(annualSondertilgung, 0),
        pointsCount: toNum(pointsCount, 1),
        rateReductionPerPointPct: toNum(rateReductionPerPointPct, 0.25),
      }),
    [result.loanAmount, result.interestRatePct, fixedYears, refiRatePct, extraMonthlyPrincipal, annualSondertilgung, pointsCount, rateReductionPerPointPct]
  );

  const applyPreset = (p: ThirtyYearPreset) => {
    setCurrency(p.currency);
    setHomePrice(String(p.homePrice));
    setDownPaymentMode("pct");
    setDownPaymentPct(String(p.downPaymentPct));
    setDownPaymentAmt(String(Math.round((p.homePrice * p.downPaymentPct) / 100)));
    setInterestRatePct(String(p.interestRatePct));
    setAnnualPropertyTax(String(p.annualPropertyTax));
    setAnnualInsurance(String(p.annualInsurance));
    setMonthlyHoa(String(p.monthlyHoa));
    setPmiAnnualRatePct(String(p.pmiAnnualRatePct));
    setExtraMonthlyPrincipal(String(p.extraMonthlyPrincipal));
    setAnnualSondertilgung(String(p.annualSondertilgung));
    setFixedYears(String(p.fixedYears));
    setRefiRatePct(String(p.refiRatePct));
  };

  const handleReset = () => applyPreset(initialPreset);

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams();
    p.set("m", mode);
    p.set("cur", currency);
    p.set("hp", homePrice);
    p.set("dp", result.downPaymentPct.toFixed(1));
    p.set("r", interestRatePct);
    p.set("tax", annualPropertyTax);
    p.set("ins", annualInsurance);
    p.set("hoa", monthlyHoa);
    p.set("pmi", pmiAnnualRatePct);
    p.set("ex", extraMonthlyPrincipal);
    p.set("st", annualSondertilgung);
    p.set("fy", fixedYears);
    p.set("rr", refiRatePct);
    p.set("pts", pointsCount);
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
    if (!result.valid) return;
    const csv = generateThirtyYearCsv(result, [
      t("colYear"),
      t("colPrincipalPaid"),
      t("colInterestPaid"),
      t("colCumInterest"),
      t("colBaseBalance"),
      t("colAccelBalance"),
      t("colHomeEquity"),
    ]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "30-year-mortgage-amortization.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const presetLabels: Record<ThirtyYearPreset["id"], string> = {
    us_conforming: t("presetUsConforming"),
    us_low_down: t("presetUsLowDown"),
    dach_baufi: t("presetDachBaufi"),
    eu_fixed: t("presetEuFixed"),
  };

  const currencySymbol = CURRENCIES[currency].symbol;
  const hasExtraPayments = toNum(extraMonthlyPrincipal, 0) > 0 || toNum(annualSondertilgung, 0) > 0;

  // Pure SVG Chart 1: 30-Year Amortization Balance Curve (Baseline vs Accelerated + Zinsbindung Marker)
  const renderBalanceCurveSvg = () => {
    if (!result.valid || result.yearlySchedule.length === 0) return null;
    const W = 680;
    const H = 250;
    const padL = 68;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const pts = [
      { yr: 0, base: result.loanAmount, accel: result.loanAmount, equity: result.downPayment },
      ...result.yearlySchedule.map((row) => ({
        yr: row.year,
        base: row.baseBalance,
        accel: row.accelBalance,
        equity: row.homeEquityBase,
      })),
    ];

    const yMax = Math.max(1, result.homePrice) * 1.05;
    const xAt = (yr: number) => padL + (yr / 30) * plotW;
    const yAt = (v: number) => padT + (1 - Math.max(0, v) / yMax) * plotH;

    const basePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(p.yr).toFixed(1)},${yAt(p.base).toFixed(1)}`).join(" ");
    const accelPath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(p.yr).toFixed(1)},${yAt(p.accel).toFixed(1)}`).join(" ");
    const equityPath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(p.yr).toFixed(1)},${yAt(p.equity).toFixed(1)}`).join(" ");

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => yMax * f);
    const fy = Math.min(25, Math.max(5, Math.round(toNum(fixedYears, 10))));

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <LineChart className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            {t("chartBalanceTitle")}
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-rose-500 inline-block" />
              {t("legendBaseBalance")}
            </span>
            {hasExtraPayments && (
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-blue-600 inline-block" />
                {t("legendAccelBalance")}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-emerald-500 inline-block" />
              {t("legendHomeEquity")}
            </span>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={t("chartBalanceTitle")}>
          {yTicks.map((val, idx) => {
            const y = yAt(val);
            return (
              <g key={idx}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
                <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                  {val >= 1e6 ? `${(val / 1e6).toFixed(1)}M` : `${(val / 1e3).toFixed(0)}k`}
                </text>
              </g>
            );
          })}
          {/* Vertical marker for Zinsbindung fixed-rate lock horizon */}
          <line x1={xAt(fy)} y1={padT} x2={xAt(fy)} y2={padT + plotH} stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="4 4" />
          <text x={xAt(fy) + 4} y={padT + 12} className="fill-amber-600 dark:fill-amber-400 text-[9.5px] font-semibold">
            {t("markerYear")} {fy}
          </text>
          <path d={equityPath} fill="none" stroke="#10b981" strokeWidth="2.2" />
          <path d={basePath} fill="none" stroke="#f43f5e" strokeWidth="2.5" />
          {hasExtraPayments && (
            <path d={accelPath} fill="none" stroke="#2563eb" strokeWidth="2.2" strokeDasharray="6 4" />
          )}
          {[0, 5, 10, 15, 20, 25, 30].map((yr) => (
            <text key={yr} x={xAt(yr)} y={H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
              {yr}
            </text>
          ))}
        </svg>
      </div>
    );
  };

  // Pure SVG Chart 2: Month 1 PITI Stacked Composition Bar
  const renderPitiBarSvg = () => {
    if (!result.valid || result.totalMonthlyPiti <= 0) return null;
    const total = result.totalMonthlyPiti;
    const slices = [
      { key: "int", label: t("legendMonth1Interest"), val: result.month1Interest, color: "#f43f5e" },
      { key: "prin", label: t("legendMonth1Principal"), val: result.month1Principal, color: "#10b981" },
      { key: "tax", label: t("legendPropertyTax"), val: result.monthlyTax, color: "#3b82f6" },
      { key: "ins", label: t("legendInsurance"), val: result.monthlyInsurance, color: "#f59e0b" },
      { key: "pmi", label: t("legendPmi"), val: result.month1Pmi, color: "#8b5cf6" },
      { key: "hoa", label: t("legendHoa"), val: result.monthlyHoa, color: "#64748b" },
    ].filter((s) => s.val > 0.01);

    let offset = 0;

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t("chartPitiTitle")}
          </h3>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            {fmtCurrency(result.totalMonthlyPiti, 2)} / mo
          </span>
        </div>
        <svg viewBox="0 0 600 44" className="w-full h-auto" role="img" aria-label={t("chartPitiTitle")}>
          <rect x="0" y="6" width="600" height="28" rx="8" fill="#e2e8f0" className="dark:fill-slate-800" />
          {slices.map((s) => {
            const w = (s.val / total) * 600;
            const x = offset;
            offset += w;
            return <rect key={s.key} x={x} y="6" width={Math.max(2, w)} height="28" fill={s.color} />;
          })}
        </svg>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2 text-xs">
          {slices.map((s) => (
            <div key={s.key} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: s.color }} />
                <span className="truncate">{s.label}</span>
              </span>
              <strong className="text-slate-900 dark:text-white ml-1 shrink-0">{fmtCurrency(s.val, 0)}</strong>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Mode & Utility Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode("payment")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "payment"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modePayment")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("compare")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "compare"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Scale className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeCompare")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("zinsbindung")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "zinsbindung"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeZinsbindung")}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="m30-currency" className="sr-only">{t("currencyLabel")}</label>
          <select
            id="m30-currency"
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
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? t("copiedButton") : t("shareButton")}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t("resetButton")}
          </button>
        </div>
      </div>

      {/* Regional Presets Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          {t("presetsLabel")}:
        </span>
        {THIRTY_YEAR_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/40 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            {presetLabels[p.id]}
          </button>
        ))}
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t("homePriceLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">{currencySymbol}</span>
                  <input
                    type="number"
                    min="10000"
                    step="5000"
                    value={homePrice}
                    onChange={(e) => setHomePrice(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t("downPaymentLabel")}
                  </label>
                  <div className="flex text-[10px] rounded-md overflow-hidden border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => {
                        setDownPaymentMode("pct");
                        setDownPaymentPct(result.downPaymentPct.toFixed(1));
                      }}
                      className={`px-1.5 py-0.5 font-bold ${downPaymentMode === "pct" ? "bg-blue-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`}
                    >
                      %
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDownPaymentMode("amt");
                        setDownPaymentAmt(String(Math.round(result.downPayment)));
                      }}
                      className={`px-1.5 py-0.5 font-bold ${downPaymentMode === "amt" ? "bg-blue-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`}
                    >
                      {currencySymbol.trim()}
                    </button>
                  </div>
                </div>
                {downPaymentMode === "pct" ? (
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="95"
                      step="1"
                      value={downPaymentPct}
                      onChange={(e) => setDownPaymentPct(e.target.value)}
                      className="w-full px-3 py-2 pr-7 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                  </div>
                ) : (
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">{currencySymbol}</span>
                    <input
                      type="number"
                      min="0"
                      step="1000"
                      value={downPaymentAmt}
                      onChange={(e) => setDownPaymentAmt(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t("interestRateLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="25"
                    step="0.05"
                    value={interestRatePct}
                    onChange={(e) => setInterestRatePct(e.target.value)}
                    className="w-full px-3 py-2 pr-7 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t("pmiRateLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.05"
                    value={pmiAnnualRatePct}
                    onChange={(e) => setPmiAnnualRatePct(e.target.value)}
                    className="w-full px-3 py-2 pr-7 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                </div>
              </div>
            </div>

            {/* Escrow & HOA */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t("escrowSectionTitle")}
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t("propertyTaxLabel")}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={annualPropertyTax}
                    onChange={(e) => setAnnualPropertyTax(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t("insuranceLabel")}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={annualInsurance}
                    onChange={(e) => setAnnualInsurance(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t("hoaLabel")}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="25"
                    value={monthlyHoa}
                    onChange={(e) => setMonthlyHoa(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Prepayment & Sondertilgung Accelerator */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-emerald-500" />
                {t("prepaymentSectionTitle")}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t("extraMonthlyLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{currencySymbol}</span>
                    <input
                      type="number"
                      min="0"
                      step="50"
                      value={extraMonthlyPrincipal}
                      onChange={(e) => setExtraMonthlyPrincipal(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {t("annualSondertilgungLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{currencySymbol}</span>
                    <input
                      type="number"
                      min="0"
                      step="500"
                      value={annualSondertilgung}
                      onChange={(e) => setAnnualSondertilgung(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            {mode === "zinsbindung" && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  {t("zinsInputsTitle")}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t("fixedYearsLabel")}
                    </label>
                    <select
                      value={fixedYears}
                      onChange={(e) => setFixedYears(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="10">10 yr</option>
                      <option value="15">15 yr</option>
                      <option value="20">20 yr</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t("refiRateLabel")}
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      min="0.5"
                      max="20"
                      value={refiRatePct}
                      onChange={(e) => setRefiRatePct(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t("pointsCountLabel")}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="4"
                      value={pointsCount}
                      onChange={(e) => setPointsCount(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t("rateCutPerPointLabel")}
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0.05"
                      max="0.5"
                      value={rateReductionPerPointPct}
                      onChange={(e) => setRateReductionPerPointPct(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Results + Charts Panel */}
        <div className="lg:col-span-7 space-y-5">
          {!result.valid ? (
            <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-sm">
              {t("noValidDataWarning")}
            </div>
          ) : (
            <>
              {/* MODE 1: PAYMENT & PITI */}
              {mode === "payment" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800/60">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                          {t("kpiTotalMonthlyPiti")}
                        </span>
                        {currency === "USD" && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {result.conformingTier === "conforming"
                              ? t("tierConforming")
                              : result.conformingTier === "high_cost"
                                ? t("tierHighCost")
                                : t("tierJumbo")}
                          </span>
                        )}
                      </div>
                      <div className="text-3xl font-extrabold text-blue-800 dark:text-blue-200 mt-1">
                        {fmtCurrency(result.totalMonthlyPiti, 2)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiMonthlyPI")}: <strong>{fmtCurrency(result.monthlyPI, 2)}</strong> · LTV {fmtPct(result.ltvPct)}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                        {t("kpiLifetimeInterest")}
                      </div>
                      <div className="text-3xl font-extrabold text-rose-700 dark:text-rose-300 mt-1">
                        {fmtCurrency(result.baseTotalInterest)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiLoanAmount")}: <strong>{fmtCurrency(result.loanAmount)}</strong> · {t("kpiTotalPaidPI")}: {fmtCurrency(result.baseTotalPaidPI)}
                      </div>
                    </div>
                  </div>

                  {/* Prepayment Savings Banner (or Month 1 Split & Crossover Info) */}
                  {hasExtraPayments ? (
                    <div className="p-4 rounded-2xl bg-emerald-900 text-white border border-emerald-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                            {t("prepayBannerTitle")}
                          </div>
                          <div className="text-xs text-emerald-100 mt-0.5">
                            {t("prepayMonthsShaved")}: <strong>{Math.floor(result.monthsShaved / 12)} yr {result.monthsShaved % 12} mo</strong> ·{" "}
                            {t("kpiYear10Balance")}: <strong>{fmtCurrency(result.year10AccelBalance)}</strong>
                          </div>
                        </div>
                      </div>
                      <div className="sm:text-right shrink-0">
                        <div className="text-[11px] text-emerald-300">{t("prepayInterestSaved")}</div>
                        <div className="text-xl font-extrabold text-emerald-300">
                          {fmtCurrency(result.interestSaved)}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiMonth1Split")}</div>
                      <div className="text-base font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                        {fmtPct(result.month1InterestSharePct)} {t("intShort")}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiInitialTilgung")}</div>
                      <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {fmtPct(result.initialTilgungPct)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiCrossoverMonth")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        #{result.crossoverMonth} ({(result.crossoverMonth / 12).toFixed(1)} yr)
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiYear10Balance")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtCurrency(result.year10BaseBalance)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiPmiDropMonth")}</div>
                      <div className="text-base font-bold text-purple-600 dark:text-purple-400 mt-0.5">
                        {result.pmiAutoDrop78Month ? `#${result.pmiAutoDrop78Month} (${(result.pmiAutoDrop78Month / 12).toFixed(1)} yr)` : t("pmiNone")}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiTotalPmi")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtCurrency(result.totalPmiPaid)}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* MODE 2: 30 vs 20 vs 15 & RATE SENSITIVITY */}
              {mode === "compare" && compareResult.valid && (
                <div className="space-y-4">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 text-sm font-bold text-slate-900 dark:text-white">
                      {t("compareTermsTitle")}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          <tr>
                            <th className="px-4 py-2.5">{t("colTerm")}</th>
                            <th className="px-4 py-2.5 text-right">{t("colRate")}</th>
                            <th className="px-4 py-2.5 text-right">{t("colMonthlyPI")}</th>
                            <th className="px-4 py-2.5 text-right">{t("colYear10Bal")}</th>
                            <th className="px-4 py-2.5 text-right">{t("colTotalInt")}</th>
                            <th className="px-4 py-2.5 text-right">{t("colIntSaved")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {compareResult.terms.map((row) => (
                            <tr key={row.termYears} className={row.termYears === 30 ? "bg-blue-50/40 dark:bg-blue-950/20 font-semibold" : ""}>
                              <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-white">{row.termYears} yr</td>
                              <td className="px-4 py-2.5 text-right">{fmtPct(row.ratePct)}</td>
                              <td className="px-4 py-2.5 text-right font-bold">{fmtCurrency(row.monthlyPI, 2)}</td>
                              <td className="px-4 py-2.5 text-right">{fmtCurrency(row.year10Balance)}</td>
                              <td className="px-4 py-2.5 text-right text-rose-600 dark:text-rose-400">{fmtCurrency(row.totalInterest)}</td>
                              <td className="px-4 py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                                {row.interestSavedVs30 > 0 ? `+${fmtCurrency(row.interestSavedVs30)}` : "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 text-sm font-bold text-slate-900 dark:text-white">
                      {t("rateMatrixTitle")}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          <tr>
                            <th className="px-4 py-2.5">{t("colRate")}</th>
                            <th className="px-4 py-2.5 text-right">{t("colMonthlyPI")}</th>
                            <th className="px-4 py-2.5 text-right">{t("colPiti")}</th>
                            <th className="px-4 py-2.5 text-right">{t("colYear10Bal")}</th>
                            <th className="px-4 py-2.5 text-right">{t("colTotalInt")}</th>
                            <th className="px-4 py-2.5 text-right">{t("colDiffVsBase")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {compareResult.rateMatrix.map((row) => (
                            <tr key={row.deltaPct} className={row.deltaPct === 0 ? "bg-amber-50/50 dark:bg-amber-950/20 font-semibold" : ""}>
                              <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-white">{fmtPct(row.ratePct)}</td>
                              <td className="px-4 py-2.5 text-right">{fmtCurrency(row.monthlyPI, 2)}</td>
                              <td className="px-4 py-2.5 text-right">{fmtCurrency(row.totalMonthlyPiti, 2)}</td>
                              <td className="px-4 py-2.5 text-right">{fmtCurrency(row.year10Balance)}</td>
                              <td className="px-4 py-2.5 text-right">{fmtCurrency(row.totalInterest)}</td>
                              <td className={`px-4 py-2.5 text-right font-bold ${row.interestDiffVsBase <= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                                {row.deltaPct === 0 ? "—" : `${row.interestDiffVsBase > 0 ? "+" : ""}${fmtCurrency(row.interestDiffVsBase)}`}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* MODE 3: ZINSBINDUNG STRESS TEST & DISCOUNT POINTS */}
              {mode === "zinsbindung" && zinsResult.valid && (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                      {t("zinsCardTitle")} ({zinsResult.fixedYears} yr → {zinsResult.remainingYears} yr @ {fmtPct(toNum(refiRatePct, 5.5))})
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">{t("kpiRestschuldBase")}</div>
                        <div className="text-xl font-extrabold text-slate-900 dark:text-white">{fmtCurrency(zinsResult.restschuldBase)}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">{t("kpiNewMonthlyRefi")}</div>
                        <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400">{fmtCurrency(zinsResult.newMonthlyPIBase, 2)}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">{t("kpiMonthlyShock")}</div>
                        <div className={`text-xl font-extrabold ${zinsResult.monthlyShockBase > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                          {zinsResult.monthlyShockBase >= 0 ? "+" : ""}{fmtCurrency(zinsResult.monthlyShockBase, 2)}
                        </div>
                      </div>
                    </div>
                    {hasExtraPayments && (
                      <div className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950/40 p-2.5 rounded-lg">
                        {t("zinsAccelNote")}: <strong>{fmtCurrency(zinsResult.restschuldAccel)}</strong> → {t("kpiNewMonthlyRefi")}: <strong>{fmtCurrency(zinsResult.newMonthlyPIAccel, 2)}</strong>
                      </div>
                    )}
                  </div>

                  <div className="p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-400">
                      {t("pointsCardTitle")} ({pointsCount} pts → {fmtPct(zinsResult.pointsNewRatePct)})
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">{t("kpiPointsCost")}</div>
                        <div className="text-lg font-extrabold text-slate-900 dark:text-white">{fmtCurrency(zinsResult.pointsCost)}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">{t("kpiPointsMonthlySave")}</div>
                        <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">{fmtCurrency(zinsResult.pointsMonthlySavings, 2)}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">{t("kpiPointsBreakEven")}</div>
                        <div className="text-lg font-extrabold text-blue-700 dark:text-blue-300">
                          {zinsResult.pointsBreakEvenMonths ? `${zinsResult.pointsBreakEvenMonths.toFixed(1)} mo` : "—"}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">{t("kpiPointsNet30Yr")}</div>
                        <div className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300">{fmtCurrency(zinsResult.pointsNetLifetimeSavings30Yr)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2 Pure Inline SVGs */}
              {renderBalanceCurveSvg()}
              {renderPitiBarSvg()}
            </>
          )}
        </div>
      </div>

      {/* 30-Year Yearly Amortization Schedule + CSV Export */}
      {result.valid && result.yearlySchedule.length > 0 && (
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
          <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
            <table className="w-full text-xs text-left">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                <tr>
                  <th className="px-4 py-3">{t("colYear")}</th>
                  <th className="px-4 py-3 text-right">{t("colPrincipalPaid")}</th>
                  <th className="px-4 py-3 text-right">{t("colInterestPaid")}</th>
                  <th className="px-4 py-3 text-right">{t("colCumInterest")}</th>
                  <th className="px-4 py-3 text-right">{t("colBaseBalance")}</th>
                  <th className="px-4 py-3 text-right">{t("colAccelBalance")}</th>
                  <th className="px-4 py-3 text-right">{t("colHomeEquity")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {result.yearlySchedule.map((row) => (
                  <tr key={row.year} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">{row.year}</td>
                    <td className="px-4 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-semibold">{fmtCurrency(row.yearPrincipalBase)}</td>
                    <td className="px-4 py-2.5 text-right text-rose-600 dark:text-rose-400">{fmtCurrency(row.yearInterestBase)}</td>
                    <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">{fmtCurrency(row.cumInterestBase)}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-slate-900 dark:text-white">{fmtCurrency(row.baseBalance)}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-blue-600 dark:text-blue-400">{fmtCurrency(row.accelBalance)}</td>
                    <td className="px-4 py-2.5 text-right text-emerald-700 dark:text-emerald-300">{fmtCurrency(row.homeEquityBase)}</td>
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
