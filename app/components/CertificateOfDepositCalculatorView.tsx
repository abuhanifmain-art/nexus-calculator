"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  Landmark,
  Layers,
  AlertTriangle,
  Share2,
  Check,
  RotateCcw,
  Download,
  Sparkles,
  LineChart,
  BarChart3,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import type { CalculatorDef } from "@/lib/types";
import {
  CURRENCIES,
  CD_PRESETS,
  CD_TAX_PRESETS,
  TERM_MONTH_CHIPS,
  calculateCdMaturity,
  calculateCdLadder,
  calculateEarlyWithdrawal,
  generateCdCsv,
  type CdMode,
  type CompoundingMode,
  type CurrencyCode,
  type CdPreset,
} from "@/lib/utils/certificateOfDepositEngine";

interface CertificateOfDepositCalculatorViewProps {
  calcDef?: CalculatorDef;
}

function toNum(v: string, fallback = 0): number {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

export function CertificateOfDepositCalculatorView({ calcDef: _calcDef }: CertificateOfDepositCalculatorViewProps) {
  const t = useTranslations("CertificateOfDepositCalculator");
  const locale = useLocale();

  const initialPreset = useMemo<CdPreset>(() => {
    const l = locale.toLowerCase();
    if (l.startsWith("fr")) return CD_PRESETS[1]; // fr_cat_36m
    if (l.startsWith("de")) return CD_PRESETS[2]; // de_festgeld_3yr
    if (l.startsWith("es")) return CD_PRESETS[3]; // es_plazo_24m
    return CD_PRESETS[0]; // us_cd_3yr
  }, [locale]);

  const [mode, setMode] = useState<CdMode>("maturity");
  const [currency, setCurrency] = useState<CurrencyCode>(initialPreset.currency);
  const [copied, setCopied] = useState(false);

  // Mode 1: Maturity state
  const [deposit, setDeposit] = useState(String(initialPreset.deposit));
  const [termMonths, setTermMonths] = useState(String(initialPreset.termMonths));
  const [nominalRatePct, setNominalRatePct] = useState(String(initialPreset.nominalRatePct));
  const [compounding, setCompounding] = useState<CompoundingMode>(initialPreset.compounding);
  const [taxRatePct, setTaxRatePct] = useState(String(initialPreset.taxRatePct));
  const [annualTaxAllowance, setAnnualTaxAllowance] = useState(String(initialPreset.annualTaxAllowance));
  const [inflationPct, setInflationPct] = useState(String(initialPreset.inflationPct));

  // Mode 2: Ladder state
  const [rungCount, setRungCount] = useState("5");
  const [rungRates, setRungRates] = useState<string[]>(["4.60", "4.45", "4.35", "4.25", "4.20"]);

  // Mode 3: Early withdrawal break-even state
  const [oldRatePct, setOldRatePct] = useState("3.00");
  const [elapsedMonths, setElapsedMonths] = useState("12");
  const [remainingMonths, setRemainingMonths] = useState("24");
  const [penaltyDays, setPenaltyDays] = useState("180");
  const [newRatePct, setNewRatePct] = useState("4.80");

  // Hydrate URL query parameters once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    const m = p.get("m");
    if (m === "maturity" || m === "ladder" || m === "penalty") setMode(m);
    const cur = p.get("cur") as CurrencyCode | null;
    if (cur && cur in CURRENCIES) setCurrency(cur);
    if (p.get("dep") !== null) setDeposit(p.get("dep")!);
    if (p.get("mo") !== null) setTermMonths(p.get("mo")!);
    if (p.get("r") !== null) setNominalRatePct(p.get("r")!);
    const c = p.get("c") as CompoundingMode | null;
    if (c && ["daily", "monthly", "quarterly", "annual", "simple_in_fine"].includes(c)) setCompounding(c);
    if (p.get("tax") !== null) setTaxRatePct(p.get("tax")!);
    if (p.get("alw") !== null) setAnnualTaxAllowance(p.get("alw")!);
    if (p.get("inf") !== null) setInflationPct(p.get("inf")!);
    if (p.get("rc") !== null) setRungCount(p.get("rc")!);
    if (p.get("or") !== null) setOldRatePct(p.get("or")!);
    if (p.get("nr") !== null) setNewRatePct(p.get("nr")!);
    if (p.get("pd") !== null) setPenaltyDays(p.get("pd")!);
    if (p.get("rm") !== null) setRemainingMonths(p.get("rm")!);
  }, []);

  const fmtCurrency = useCallback(
    (val: number, decimals = 2) => {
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

  const maturityResult = useMemo(
    () =>
      calculateCdMaturity({
        deposit: toNum(deposit, 10000),
        termMonths: toNum(termMonths, 36),
        nominalRatePct: toNum(nominalRatePct, 4.8),
        compounding,
        taxRatePct: toNum(taxRatePct, 22),
        annualTaxAllowance: toNum(annualTaxAllowance, 0),
        inflationPct: toNum(inflationPct, 2.5),
        currency,
      }),
    [deposit, termMonths, nominalRatePct, compounding, taxRatePct, annualTaxAllowance, inflationPct, currency]
  );

  const ladderResult = useMemo(
    () =>
      calculateCdLadder({
        totalDeposit: toNum(deposit, 10000),
        rungCount: toNum(rungCount, 5),
        rungRatesPct: rungRates.map((r) => toNum(r, 4.0)),
        compounding,
        taxRatePct: toNum(taxRatePct, 22),
        annualTaxAllowance: toNum(annualTaxAllowance, 0),
      }),
    [deposit, rungCount, rungRates, compounding, taxRatePct, annualTaxAllowance]
  );

  const penaltyResult = useMemo(
    () =>
      calculateEarlyWithdrawal({
        deposit: toNum(deposit, 10000),
        oldRatePct: toNum(oldRatePct, 3.0),
        elapsedMonths: toNum(elapsedMonths, 12),
        remainingMonths: toNum(remainingMonths, 24),
        penaltyDays: toNum(penaltyDays, 180),
        newRatePct: toNum(newRatePct, 4.8),
        compounding,
      }),
    [deposit, oldRatePct, elapsedMonths, remainingMonths, penaltyDays, newRatePct, compounding]
  );

  const applyPreset = (p: CdPreset) => {
    setCurrency(p.currency);
    setDeposit(String(p.deposit));
    setTermMonths(String(p.termMonths));
    setNominalRatePct(String(p.nominalRatePct));
    setCompounding(p.compounding);
    setTaxRatePct(String(p.taxRatePct));
    setAnnualTaxAllowance(String(p.annualTaxAllowance));
    setInflationPct(String(p.inflationPct));
  };

  const handleReset = () => applyPreset(initialPreset);

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams();
    p.set("m", mode);
    p.set("cur", currency);
    p.set("dep", deposit);
    p.set("mo", termMonths);
    p.set("r", nominalRatePct);
    p.set("c", compounding);
    p.set("tax", taxRatePct);
    p.set("alw", annualTaxAllowance);
    p.set("inf", inflationPct);
    if (mode === "ladder") p.set("rc", rungCount);
    if (mode === "penalty") {
      p.set("or", oldRatePct);
      p.set("nr", newRatePct);
      p.set("pd", penaltyDays);
      p.set("rm", remainingMonths);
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
    if (!maturityResult.valid) return;
    const csv = generateCdCsv(maturityResult, [
      t("colStep"),
      t("colMonths"),
      t("colInterestEarned"),
      t("colTaxWithheld"),
      t("colGrossBal"),
      t("colNetBal"),
      t("colRealBal"),
    ]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cd-maturity-schedule.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const presetLabels: Record<CdPreset["id"], string> = {
    us_cd_3yr: t("presetUsCd"),
    fr_cat_36m: t("presetFrCat"),
    de_festgeld_3yr: t("presetDeFestgeld"),
    es_plazo_24m: t("presetEsPlazo"),
  };

  const currencySymbol = CURRENCIES[currency].symbol;

  // Pure SVG Chart 1: Growth Curve (Maturity/Penalty) OR Staggered Ladder Maturity Bars (Ladder)
  const renderPrimarySvg = () => {
    const W = 680;
    const H = 240;
    const padL = 68;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    if (mode === "ladder" && ladderResult.valid && ladderResult.rungs.length > 0) {
      const maxVal = Math.max(1, ...ladderResult.rungs.map((r) => r.grossMaturity)) * 1.08;
      const yAt = (v: number) => padT + (1 - v / maxVal) * plotH;
      const n = ladderResult.rungs.length;
      const slotW = plotW / n;
      const barW = Math.min(64, slotW * 0.56);

      return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              {t("chartLadderTitle")}
            </h3>
            <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
                {t("legendPrincipal")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                {t("legendNetInterest")}
              </span>
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={t("chartLadderTitle")}>
            {[0, 0.5, 1].map((f, idx) => {
              const v = maxVal * f;
              return (
                <g key={idx}>
                  <line x1={padL} y1={yAt(v)} x2={W - padR} y2={yAt(v)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
                  <text x={padL - 8} y={yAt(v) + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                    {v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v.toFixed(0)}
                  </text>
                </g>
              );
            })}
            {ladderResult.rungs.map((r, idx) => {
              const x = padL + idx * slotW + (slotW - barW) / 2;
              const prinY = yAt(r.principal);
              const prinH = padT + plotH - prinY;
              const netY = yAt(r.netMaturity);
              const intH = Math.max(2, prinY - netY);
              return (
                <g key={r.rungIndex}>
                  <rect x={x} y={prinY} width={barW} height={prinH} rx="3" fill="#3b82f6" />
                  <rect x={x} y={netY} width={barW} height={intH} rx="3" fill="#10b981" />
                  <text x={x + barW / 2} y={netY - 5} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-bold">
                    {fmtPct(r.effectiveApyPct)}
                  </text>
                  <text x={x + barW / 2} y={H - 10} textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10px]">
                    {r.termYears} yr
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      );
    }

    if (!maturityResult.valid || maturityResult.schedule.length === 0) return null;

    const pts = [
      { label: "0", gross: maturityResult.deposit, net: maturityResult.deposit, real: maturityResult.deposit },
      ...maturityResult.schedule.map((row) => ({
        label: row.stepLabel,
        gross: row.grossBalance,
        net: row.netBalance,
        real: row.realNetBalance,
      })),
    ];

    const allVals = pts.flatMap((p) => [p.gross, p.net, p.real]);
    const yMin = Math.min(...allVals) * 0.96;
    const yMax = Math.max(...allVals) * 1.02;
    const span = yMax - yMin || 1;
    const xAt = (i: number) => padL + (i / (pts.length - 1)) * plotW;
    const yAt = (v: number) => padT + (1 - (v - yMin) / span) * plotH;

    const makePath = (fn: (p: (typeof pts)[number]) => number) =>
      pts.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(fn(p)).toFixed(1)}`).join(" ");

    const yTicks = [0, 0.5, 1].map((f) => yMin + span * f);

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <LineChart className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t("chartGrowthTitle")}
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-amber-500 inline-block" />
              {t("legendGross")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-emerald-500 inline-block" />
              {t("legendNetAfterTax")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-sky-500 inline-block" />
              {t("legendRealCpi")}
            </span>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={t("chartGrowthTitle")}>
          {yTicks.map((val, idx) => (
            <g key={idx}>
              <line x1={padL} y1={yAt(val)} x2={W - padR} y2={yAt(val)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
              <text x={padL - 8} y={yAt(val) + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val.toFixed(0)}
              </text>
            </g>
          ))}
          <path d={makePath((p) => p.gross)} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 4" />
          <path d={makePath((p) => p.real)} fill="none" stroke="#0ea5e9" strokeWidth="2" />
          <path d={makePath((p) => p.net)} fill="none" stroke="#10b981" strokeWidth="2.5" />
          {pts.map((p, idx) => (
            <g key={idx}>
              <circle cx={xAt(idx)} cy={yAt(p.net)} r="3.2" fill="#10b981" stroke="#ffffff" strokeWidth="1.2" />
              <text x={xAt(idx)} y={H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  // Pure SVG Chart 2: Maturity Payout Composition Stacked Bar
  const renderCompositionSvg = () => {
    if (!maturityResult.valid || maturityResult.grossMaturity <= 0) return null;
    const total = maturityResult.grossMaturity;
    const prinW = (maturityResult.deposit / total) * 600;
    const netIntW = (maturityResult.netInterest / total) * 600;
    const taxW = (maturityResult.taxPaid / total) * 600;

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t("chartPayoutBreakdownTitle")}
          </h3>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            {fmtCurrency(maturityResult.grossMaturity)}
          </span>
        </div>
        <svg viewBox="0 0 600 42" className="w-full h-auto" role="img" aria-label={t("chartPayoutBreakdownTitle")}>
          <rect x="0" y="6" width="600" height="26" rx="8" fill="#e2e8f0" className="dark:fill-slate-800" />
          <rect x="0" y="6" width={prinW} height="26" rx="6" fill="#3b82f6" />
          <rect x={prinW} y="6" width={Math.max(2, netIntW)} height="26" fill="#10b981" />
          {taxW > 0.5 && <rect x={prinW + netIntW} y="6" width={Math.max(2, taxW)} height="26" rx="4" fill="#f43f5e" />}
        </svg>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2 text-xs">
          <div className="flex items-center justify-between p-2 rounded-lg bg-blue-50/70 dark:bg-blue-950/30">
            <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
              {t("legendPrincipal")}
            </span>
            <strong className="text-slate-900 dark:text-white">{fmtCurrency(maturityResult.deposit, 0)}</strong>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30">
            <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
              {t("legendNetInterest")}
            </span>
            <strong className="text-emerald-700 dark:text-emerald-300">+{fmtCurrency(maturityResult.netInterest)}</strong>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-rose-50/70 dark:bg-rose-950/30">
            <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
              {t("legendTaxPaid")}
            </span>
            <strong className="text-rose-700 dark:text-rose-300">-{fmtCurrency(maturityResult.taxPaid)}</strong>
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
            onClick={() => setMode("maturity")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "maturity"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Landmark className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeMaturity")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("ladder")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "ladder"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeLadder")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("penalty")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "penalty"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modePenalty")}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="cd-currency" className="sr-only">{t("currencyLabel")}</label>
          <select
            id="cd-currency"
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
        {CD_PRESETS.map((p) => (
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t("depositLabel")}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">{currencySymbol}</span>
                <input
                  type="number"
                  min="100"
                  step="500"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {mode === "maturity" && (
              <>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t("termMonthsLabel")}
                    </label>
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                      {termMonths} mo ({(toNum(termMonths, 36) / 12).toFixed(1)} yr)
                    </span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={termMonths}
                    onChange={(e) => setTermMonths(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {TERM_MONTH_CHIPS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setTermMonths(String(m))}
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded-md ${
                          Number(termMonths) === m
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50"
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("nominalRateLabel")}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="30"
                        step="0.05"
                        value={nominalRatePct}
                        onChange={(e) => setNominalRatePct(e.target.value)}
                        className="w-full px-3 py-2 pr-7 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("compoundingLabel")}
                    </label>
                    <select
                      value={compounding}
                      onChange={(e) => setCompounding(e.target.value as CompoundingMode)}
                      className="w-full px-2.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="daily">{t("compDaily")}</option>
                      <option value="monthly">{t("compMonthly")}</option>
                      <option value="quarterly">{t("compQuarterly")}</option>
                      <option value="annual">{t("compAnnual")}</option>
                      <option value="simple_in_fine">{t("compSimpleInFine")}</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {mode === "ladder" && (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("rungCountLabel")}
                    </label>
                    <select
                      value={rungCount}
                      onChange={(e) => setRungCount(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="3">3 (1–3 yr)</option>
                      <option value="4">4 (1–4 yr)</option>
                      <option value="5">5 (1–5 yr)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {t("compoundingLabel")}
                    </label>
                    <select
                      value={compounding}
                      onChange={(e) => setCompounding(e.target.value as CompoundingMode)}
                      className="w-full px-2.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="daily">{t("compDaily")}</option>
                      <option value="monthly">{t("compMonthly")}</option>
                      <option value="quarterly">{t("compQuarterly")}</option>
                      <option value="annual">{t("compAnnual")}</option>
                      <option value="simple_in_fine">{t("compSimpleInFine")}</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">{t("rungRatesTitle")}</div>
                  {Array.from({ length: Number(rungCount) }, (_, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        {t("rungLabel")} {idx + 1} ({idx + 1} yr)
                      </span>
                      <div className="relative w-28">
                        <input
                          type="number"
                          step="0.05"
                          min="0"
                          max="25"
                          value={rungRates[idx]}
                          onChange={(e) => {
                            const next = [...rungRates];
                            next[idx] = e.target.value;
                            setRungRates(next);
                          }}
                          className="w-full px-2.5 py-1 pr-6 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {mode === "penalty" && (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t("oldRateLabel")}
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0"
                      max="25"
                      value={oldRatePct}
                      onChange={(e) => setOldRatePct(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t("newRateLabel")}
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0"
                      max="25"
                      value={newRatePct}
                      onChange={(e) => setNewRatePct(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t("elapsedMonthsLabel")}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="120"
                      value={elapsedMonths}
                      onChange={(e) => setElapsedMonths(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t("remainingMonthsLabel")}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={remainingMonths}
                      onChange={(e) => setRemainingMonths(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t("penaltyDaysLabel")}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="730"
                    step="30"
                    value={penaltyDays}
                    onChange={(e) => setPenaltyDays(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}

            {/* Shared Tax, Allowance & Inflation Section */}
            {mode !== "penalty" && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  {t("taxAndInflationTitle")}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t("taxRateLabel")}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="60"
                      value={taxRatePct}
                      onChange={(e) => setTaxRatePct(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t("allowanceLabel")}
                    </label>
                    <input
                      type="number"
                      step="100"
                      min="0"
                      value={annualTaxAllowance}
                      onChange={(e) => setAnnualTaxAllowance(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {t("inflationLabel")}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="-5"
                      max="25"
                      value={inflationPct}
                      onChange={(e) => setInflationPct(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CD_TAX_PRESETS.map((tp) => (
                    <button
                      key={tp.id}
                      type="button"
                      onClick={() => {
                        setTaxRatePct(String(tp.taxPct));
                        setAnnualTaxAllowance(String(tp.allowance));
                      }}
                      className="px-2 py-0.5 text-[10.5px] font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      {tp.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Results + SVGs */}
        <div className="lg:col-span-7 space-y-5">
          {!maturityResult.valid ? (
            <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-sm">
              {t("noValidDataWarning")}
            </div>
          ) : (
            <>
              {/* MODE 1 RESULTS */}
              {mode === "maturity" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-800/60">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                          {t("kpiNetMaturity")}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            maturityResult.withinInsuranceLimit
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300"
                          }`}
                        >
                          {maturityResult.insuranceAgency} {maturityResult.withinInsuranceLimit ? t("insuredOk") : t("insuredWarn")}
                        </span>
                      </div>
                      <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
                        {fmtCurrency(maturityResult.netMaturity)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiNetInterest")}: <strong>+{fmtCurrency(maturityResult.netInterest)}</strong> ({t("kpiNetApy")}: {fmtPct(maturityResult.netApyPct)})
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        {t("kpiGrossMaturity")}
                      </div>
                      <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                        {fmtCurrency(maturityResult.grossMaturity)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiEffectiveApy")}: <strong>{fmtPct(maturityResult.effectiveApyPct)}</strong> · +{fmtCurrency(maturityResult.grossInterest)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiTaxPaid")}</div>
                      <div className="text-base font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                        -{fmtCurrency(maturityResult.taxPaid)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiRealMaturity")}</div>
                      <div className="text-base font-bold text-sky-600 dark:text-sky-400 mt-0.5">
                        {fmtCurrency(maturityResult.realNetMaturity)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiRealNetApy")}</div>
                      <div className={`text-base font-bold mt-0.5 ${maturityResult.realFisherNetApyPct >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                        {fmtPct(maturityResult.realFisherNetApyPct, true)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiMonthlyAvgNet")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {fmtCurrency(maturityResult.monthlyAvgNetInterest)}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* MODE 2 RESULTS: LADDER */}
              {mode === "ladder" && ladderResult.valid && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                      <div className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">{t("kpiBlendedApy")}</div>
                      <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">{fmtPct(ladderResult.blendedApyPct)}</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                      <div className="text-xs font-bold uppercase text-blue-700 dark:text-blue-400">{t("kpiPerRungCapital")}</div>
                      <div className="text-2xl font-extrabold text-blue-800 dark:text-blue-200 mt-1">{fmtCurrency(ladderResult.principalPerRung, 0)}</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-xs font-bold uppercase text-slate-600 dark:text-slate-400">{t("kpiLadderNetInterest")}</div>
                      <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">+{fmtCurrency(ladderResult.totalNetInterest)}</div>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        <tr>
                          <th className="px-4 py-2.5">{t("rungLabel")}</th>
                          <th className="px-4 py-2.5 text-right">{t("colPrincipal")}</th>
                          <th className="px-4 py-2.5 text-right">{t("colApy")}</th>
                          <th className="px-4 py-2.5 text-right">{t("colGrossBal")}</th>
                          <th className="px-4 py-2.5 text-right">{t("colNetBal")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {ladderResult.rungs.map((r) => (
                          <tr key={r.rungIndex}>
                            <td className="px-4 py-2 font-bold">{r.termYears} yr</td>
                            <td className="px-4 py-2 text-right">{fmtCurrency(r.principal, 0)}</td>
                            <td className="px-4 py-2 text-right text-blue-600 dark:text-blue-400 font-semibold">{fmtPct(r.effectiveApyPct)}</td>
                            <td className="px-4 py-2 text-right">{fmtCurrency(r.grossMaturity)}</td>
                            <td className="px-4 py-2 text-right font-bold text-emerald-600 dark:text-emerald-400">{fmtCurrency(r.netMaturity)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* MODE 3 RESULTS: EARLY WITHDRAWAL */}
              {mode === "penalty" && penaltyResult.valid && (
                <>
                  <div
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                      penaltyResult.worthSwitching
                        ? "bg-emerald-900 text-white border-emerald-700"
                        : "bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {penaltyResult.worthSwitching ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                      )}
                      <div className="text-xs font-bold">
                        {penaltyResult.worthSwitching ? t("switchVerdictYes") : t("switchVerdictNo")}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[11px] opacity-80">{t("kpiNetSwitchGain")}</div>
                      <div className="text-lg font-extrabold">
                        {penaltyResult.netSwitchGain >= 0 ? "+" : ""}
                        {fmtCurrency(penaltyResult.netSwitchGain)}
                      </div>
                    </div>
                  </div>

                  {penaltyResult.principalEroded > 0 && (
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
                      {t("principalErosionWarning")}: <strong>{fmtCurrency(penaltyResult.principalEroded)}</strong>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500">{t("kpiPenaltyCost")}</div>
                      <div className="text-base font-bold text-rose-600 dark:text-rose-400">-{fmtCurrency(penaltyResult.penaltyCost)}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500">{t("kpiBreakEvenMonths")}</div>
                      <div className="text-base font-bold text-blue-600 dark:text-blue-400">
                        {penaltyResult.breakEvenMonths !== null ? `${penaltyResult.breakEvenMonths.toFixed(1)} mo` : "—"}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500">{t("kpiPayoutToday")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white">{fmtCurrency(penaltyResult.netPayoutIfBrokenToday)}</div>
                    </div>
                  </div>
                </>
              )}

              {/* 2 Pure Inline SVGs */}
              {renderPrimarySvg()}
              {renderCompositionSvg()}
            </>
          )}
        </div>
      </div>

      {/* Period Schedule Table + CSV Export */}
      {mode === "maturity" && maturityResult.valid && maturityResult.schedule.length > 0 && (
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
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                <tr>
                  <th className="px-4 py-3">{t("colStep")}</th>
                  <th className="px-4 py-3 text-right">{t("colMonths")}</th>
                  <th className="px-4 py-3 text-right">{t("colInterestEarned")}</th>
                  <th className="px-4 py-3 text-right">{t("colTaxWithheld")}</th>
                  <th className="px-4 py-3 text-right">{t("colGrossBal")}</th>
                  <th className="px-4 py-3 text-right">{t("colNetBal")}</th>
                  <th className="px-4 py-3 text-right">{t("colRealBal")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {maturityResult.schedule.map((row) => (
                  <tr key={row.elapsedMonths} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">{row.stepLabel}</td>
                    <td className="px-4 py-2.5 text-right text-slate-600 dark:text-slate-300">{row.elapsedMonths}</td>
                    <td className="px-4 py-2.5 text-right text-emerald-600 dark:text-emerald-400 font-semibold">+{fmtCurrency(row.periodInterest)}</td>
                    <td className="px-4 py-2.5 text-right text-rose-600 dark:text-rose-400">-{fmtCurrency(row.periodTax)}</td>
                    <td className="px-4 py-2.5 text-right text-slate-700 dark:text-slate-300">{fmtCurrency(row.grossBalance)}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-slate-900 dark:text-white">{fmtCurrency(row.netBalance)}</td>
                    <td className="px-4 py-2.5 text-right text-sky-600 dark:text-sky-400">{fmtCurrency(row.realNetBalance)}</td>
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
