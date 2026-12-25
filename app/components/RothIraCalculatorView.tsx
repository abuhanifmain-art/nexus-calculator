"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  TrendingUp,
  Scale,
  ShieldCheck,
  Share2,
  Check,
  RotateCcw,
  Download,
  Sparkles,
  LineChart,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";
import type { CalculatorDef } from "@/lib/types";
import {
  CURRENCIES,
  IRS_2026,
  ROTH_PRESETS,
  calculateRothGrowth,
  compareRetirementAccounts,
  calculate2026MagiEligibility,
  generateRothIraCsv,
  type RothMode,
  type CurrencyCode,
  type FilingStatus,
  type RothPreset,
} from "@/lib/utils/rothIraEngine";

interface RothIraCalculatorViewProps {
  calcDef?: CalculatorDef;
}

function toNum(v: string, fallback = 0): number {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

export function RothIraCalculatorView({ calcDef: _calcDef }: RothIraCalculatorViewProps) {
  const t = useTranslations("RothIraCalculator");
  const locale = useLocale();

  const initialPreset = useMemo<RothPreset>(() => {
    const l = locale.toLowerCase();
    if (l.startsWith("de")) return ROTH_PRESETS[2];
    if (l.startsWith("fr") || l.startsWith("es")) return ROTH_PRESETS[3];
    return ROTH_PRESETS[0];
  }, [locale]);

  const [mode, setMode] = useState<RothMode>("growth");
  const [currency, setCurrency] = useState<CurrencyCode>(initialPreset.currency);
  const [showRealDollars, setShowRealDollars] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);
  const [showAllYears, setShowAllYears] = useState(false);

  // Mode 1 & shared inputs
  const [currentAge, setCurrentAge] = useState(String(initialPreset.currentAge));
  const [retirementAge, setRetirementAge] = useState(String(initialPreset.retirementAge));
  const [currentBalance, setCurrentBalance] = useState(String(initialPreset.currentBalance));
  const [annualContribution, setAnnualContribution] = useState(
    String(initialPreset.annualContribution)
  );
  const [autoCatchUp50, setAutoCatchUp50] = useState<boolean>(initialPreset.autoCatchUp50);
  const [expectedReturnPct, setExpectedReturnPct] = useState(
    String(initialPreset.expectedReturnPct)
  );
  const [inflationRatePct, setInflationRatePct] = useState(String(initialPreset.inflationRatePct));
  const [taxableCapGainsTaxPct, setTaxableCapGainsTaxPct] = useState(
    String(initialPreset.taxableCapGainsTaxPct)
  );
  const [annualTaxDragPct, setAnnualTaxDragPct] = useState(String(initialPreset.annualTaxDragPct));

  // Mode 2 Tax-Bracket inputs
  const [currentTaxRatePct, setCurrentTaxRatePct] = useState(
    String(initialPreset.currentTaxRatePct)
  );
  const [retirementTaxRatePct, setRetirementTaxRatePct] = useState(
    String(initialPreset.retirementTaxRatePct)
  );

  // Mode 3 2026 MAGI & Backdoor inputs
  const [filingStatus, setFilingStatus] = useState<FilingStatus>(initialPreset.filingStatus);
  const [magi, setMagi] = useState(String(initialPreset.magi));
  const [existingPreTaxIra, setExistingPreTaxIra] = useState(
    String(initialPreset.existingPreTaxIra)
  );

  // URL hydration once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    const m = p.get("m");
    if (m === "growth" || m === "compare" || m === "eligibility") setMode(m);
    const cur = p.get("cur") as CurrencyCode | null;
    if (cur && cur in CURRENCIES) setCurrency(cur);
    if (p.get("age") !== null) setCurrentAge(p.get("age")!);
    if (p.get("ret") !== null) setRetirementAge(p.get("ret")!);
    if (p.get("bal") !== null) setCurrentBalance(p.get("bal")!);
    if (p.get("con") !== null) setAnnualContribution(p.get("con")!);
    if (p.get("cu") === "0") setAutoCatchUp50(false);
    if (p.get("r") !== null) setExpectedReturnPct(p.get("r")!);
    if (p.get("inf") !== null) setInflationRatePct(p.get("inf")!);
    if (p.get("ct") !== null) setCurrentTaxRatePct(p.get("ct")!);
    if (p.get("rt") !== null) setRetirementTaxRatePct(p.get("rt")!);
    if (p.get("cg") !== null) setTaxableCapGainsTaxPct(p.get("cg")!);
    const fs = p.get("fs") as FilingStatus | null;
    if (fs === "single" || fs === "mfj" || fs === "mfs") setFilingStatus(fs);
    if (p.get("magi") !== null) setMagi(p.get("magi")!);
    if (p.get("pre") !== null) setExistingPreTaxIra(p.get("pre")!);
    if (p.get("real") === "1") setShowRealDollars(true);
  }, []);

  const fmtCurrency = useCallback(
    (val: number, decimals = 0) => {
      const cfg = CURRENCIES[currency];
      try {
        return new Intl.NumberFormat(locale, {
          style: "currency",
          currency: cfg.code,
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(val);
      } catch {
        return `${cfg.symbol}${val.toFixed(decimals)}`;
      }
    },
    [currency, locale]
  );

  const fmtSignedCurrency = useCallback(
    (val: number, decimals = 0) => {
      const sign = val > 0 ? "+" : "";
      return `${sign}${fmtCurrency(val, decimals)}`;
    },
    [fmtCurrency]
  );

  const fmtUsd = useCallback(
    (val: number) => {
      try {
        return new Intl.NumberFormat(locale, {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: 0,
        }).format(val);
      } catch {
        return `$${val.toFixed(0)}`;
      }
    },
    [locale]
  );

  const fmtPct = useCallback(
    (val: number, decimals = 1) => {
      try {
        return `${new Intl.NumberFormat(locale, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(val)}%`;
      } catch {
        return `${val.toFixed(decimals)}%`;
      }
    },
    [locale]
  );

  const applyPreset = useCallback((preset: RothPreset) => {
    setCurrency(preset.currency);
    setCurrentAge(String(preset.currentAge));
    setRetirementAge(String(preset.retirementAge));
    setCurrentBalance(String(preset.currentBalance));
    setAnnualContribution(String(preset.annualContribution));
    setAutoCatchUp50(preset.autoCatchUp50);
    setExpectedReturnPct(String(preset.expectedReturnPct));
    setInflationRatePct(String(preset.inflationRatePct));
    setCurrentTaxRatePct(String(preset.currentTaxRatePct));
    setRetirementTaxRatePct(String(preset.retirementTaxRatePct));
    setTaxableCapGainsTaxPct(String(preset.taxableCapGainsTaxPct));
    setAnnualTaxDragPct(String(preset.annualTaxDragPct));
    setFilingStatus(preset.filingStatus);
    setMagi(String(preset.magi));
    setExistingPreTaxIra(String(preset.existingPreTaxIra));
  }, []);

  const handleReset = useCallback(() => {
    applyPreset(initialPreset);
    setShowRealDollars(false);
    setShowAllYears(false);
  }, [applyPreset, initialPreset]);

  const growthInput = useMemo(
    () => ({
      currentAge: Math.max(18, Math.min(85, toNum(currentAge, 30))),
      retirementAge: Math.max(19, Math.min(95, toNum(retirementAge, 65))),
      currentBalance: Math.max(0, toNum(currentBalance, 10000)),
      annualContribution: Math.max(0, toNum(annualContribution, IRS_2026.baseLimit)),
      autoCatchUp50,
      expectedReturnPct: Math.max(0, Math.min(25, toNum(expectedReturnPct, 8.0))),
      inflationRatePct: Math.max(0, Math.min(12, toNum(inflationRatePct, 2.5))),
      taxableCapGainsTaxPct: Math.max(0, Math.min(55, toNum(taxableCapGainsTaxPct, 15.0))),
      annualTaxDragPct: Math.max(0, Math.min(5, toNum(annualTaxDragPct, 0.4))),
    }),
    [
      currentAge,
      retirementAge,
      currentBalance,
      annualContribution,
      autoCatchUp50,
      expectedReturnPct,
      inflationRatePct,
      taxableCapGainsTaxPct,
      annualTaxDragPct,
    ]
  );

  const growthResult = useMemo(() => calculateRothGrowth(growthInput), [growthInput]);

  const compareResult = useMemo(
    () =>
      compareRetirementAccounts({
        ...growthInput,
        currentTaxRatePct: Math.max(0, Math.min(60, toNum(currentTaxRatePct, 22))),
        retirementTaxRatePct: Math.max(0, Math.min(60, toNum(retirementTaxRatePct, 24))),
      }),
    [growthInput, currentTaxRatePct, retirementTaxRatePct]
  );

  const magiResult = useMemo(
    () =>
      calculate2026MagiEligibility({
        filingStatus,
        age: growthInput.currentAge,
        magi: Math.max(0, toNum(magi, 125000)),
        existingPreTaxIra: Math.max(0, toNum(existingPreTaxIra, 0)),
        currentTaxRatePct: Math.max(0, Math.min(60, toNum(currentTaxRatePct, 22))),
      }),
    [filingStatus, growthInput.currentAge, magi, existingPreTaxIra, currentTaxRatePct]
  );

  const handleShare = useCallback(async () => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams();
    p.set("m", mode);
    p.set("cur", currency);
    p.set("age", currentAge);
    p.set("ret", retirementAge);
    p.set("bal", currentBalance);
    p.set("con", annualContribution);
    if (!autoCatchUp50) p.set("cu", "0");
    p.set("r", expectedReturnPct);
    p.set("inf", inflationRatePct);
    p.set("ct", currentTaxRatePct);
    p.set("rt", retirementTaxRatePct);
    p.set("cg", taxableCapGainsTaxPct);
    if (showRealDollars) p.set("real", "1");
    if (mode === "eligibility") {
      p.set("fs", filingStatus);
      p.set("magi", magi);
      if (toNum(existingPreTaxIra, 0) > 0) p.set("pre", existingPreTaxIra);
    }
    const url = `${window.location.origin}${window.location.pathname}?${p.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.history.replaceState(null, "", `?${p.toString()}`);
    }
  }, [
    mode,
    currency,
    currentAge,
    retirementAge,
    currentBalance,
    annualContribution,
    autoCatchUp50,
    expectedReturnPct,
    inflationRatePct,
    currentTaxRatePct,
    retirementTaxRatePct,
    taxableCapGainsTaxPct,
    showRealDollars,
    filingStatus,
    magi,
    existingPreTaxIra,
  ]);

  const handleExportCsv = useCallback(() => {
    const csv = generateRothIraCsv(growthResult, {
      year: t("csvYear"),
      age: t("csvAge"),
      annualContribution: t("csvAnnualContrib"),
      cumulativeContributions: t("csvCumContrib"),
      rothNominal: t("csvRothNominal"),
      rothReal: t("csvRothReal"),
      taxFreeEarnings: t("csvEarnings"),
      taxableAfterTax: t("csvTaxableNet"),
      taxSaved: t("csvTaxSaved"),
    });
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `roth-ira-projection-${currency.toLowerCase()}-2026.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [growthResult, currency, t]);

  const activeEndBalance = showRealDollars
    ? growthResult.endBalanceReal
    : growthResult.endBalanceNominal;
  const activeTaxSaved = showRealDollars
    ? growthResult.taxSavedVsBrokerageReal
    : growthResult.taxSavedVsBrokerageNominal;
  const activeMonthlyIncome = showRealDollars
    ? growthResult.safeMonthlyIncomeReal
    : growthResult.safeMonthlyIncomeNominal;
  const activeAnnualIncome = showRealDollars
    ? growthResult.safeAnnualIncomeReal
    : growthResult.safeAnnualIncomeNominal;

  // ─── SVG Chart 1: Roth IRA vs Taxable After-Tax & Contributions Trajectory ───
  const chart1 = useMemo(() => {
    const pts = growthResult.yearlySeries;
    const W = 680;
    const H = 265;
    const padL = 78;
    const padR = 24;
    const padT = 22;
    const padB = 36;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const minAge = pts[0]?.age ?? 30;
    const maxAge = Math.max(minAge + 1, pts[pts.length - 1]?.age ?? 65);
    const maxVal = Math.max(
      1000,
      ...pts.map((p) => (showRealDollars ? p.rothReal : p.rothNominal))
    );

    const xOf = (age: number) => padL + ((age - minAge) / (maxAge - minAge)) * innerW;
    const yOf = (val: number) => padT + ((maxVal - val) / maxVal) * innerH;

    const rothLine = pts
      .map(
        (p, i) =>
          `${i === 0 ? "M" : "L"}${xOf(p.age).toFixed(1)},${yOf(
            showRealDollars ? p.rothReal : p.rothNominal
          ).toFixed(1)}`
      )
      .join(" ");

    const rothArea = `${rothLine} L${xOf(maxAge).toFixed(1)},${(H - padB).toFixed(1)} L${padL.toFixed(
      1
    )},${(H - padB).toFixed(1)} Z`;

    const taxableLine = pts
      .map(
        (p, i) =>
          `${i === 0 ? "M" : "L"}${xOf(p.age).toFixed(1)},${yOf(
            showRealDollars ? p.taxableAfterTaxReal : p.taxableAfterTaxNominal
          ).toFixed(1)}`
      )
      .join(" ");

    const contribLine = pts
      .map(
        (p, i) =>
          `${i === 0 ? "M" : "L"}${xOf(p.age).toFixed(1)},${yOf(p.cumulativeContributions).toFixed(1)}`
      )
      .join(" ");

    const catchUpX =
      minAge < IRS_2026.catchUpAge && maxAge >= IRS_2026.catchUpAge && autoCatchUp50
        ? xOf(IRS_2026.catchUpAge)
        : null;

    const yTicks = [0, maxVal * 0.33, maxVal * 0.66, maxVal];
    const xTicks: number[] = [];
    const span = maxAge - minAge;
    const step = span <= 12 ? 2 : span <= 25 ? 5 : 7;
    for (let a = minAge; a <= maxAge; a += step) xTicks.push(a);
    if (xTicks[xTicks.length - 1] !== maxAge) xTicks.push(maxAge);

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      rothLine,
      rothArea,
      taxableLine,
      contribLine,
      catchUpX,
      yTicks,
      xTicks,
      xOf,
      yOf,
    };
  }, [growthResult.yearlySeries, showRealDollars, autoCatchUp50]);

  // ─── SVG Chart 2: 3-Account After-Tax Bar Comparison ───
  const chart2 = useMemo(() => {
    const rothVal = showRealDollars ? compareResult.rothNetReal : compareResult.rothNetNominal;
    const tradComb = showRealDollars
      ? compareResult.traditionalCombinedNetReal
      : compareResult.traditionalCombinedNetNominal;
    const tradOnly = showRealDollars
      ? compareResult.traditionalIraOnlyNetReal
      : compareResult.traditionalIraOnlyNetNominal;
    const taxableVal = showRealDollars
      ? compareResult.taxableNetReal
      : compareResult.taxableNetNominal;
    const maxVal = Math.max(1, rothVal, tradComb, taxableVal);
    return { rothVal, tradComb, tradOnly, taxableVal, maxVal };
  }, [compareResult, showRealDollars]);

  const visibleRows = useMemo(() => {
    if (showAllYears || growthResult.yearlySeries.length <= 9) return growthResult.yearlySeries;
    const pts = growthResult.yearlySeries;
    const picks = [pts[0]];
    const step = Math.max(1, Math.floor((pts.length - 1) / 6));
    for (let i = step; i < pts.length - 1; i += step) {
      picks.push(pts[i]);
    }
    picks.push(pts[pts.length - 1]);
    return picks;
  }, [growthResult.yearlySeries, showAllYears]);

  const statutoryCapForAge =
    growthInput.currentAge >= IRS_2026.catchUpAge ? IRS_2026.catchUpLimit : IRS_2026.baseLimit;
  const exceedsUsLimit = currency === "USD" && growthInput.annualContribution > statutoryCapForAge;

  return (
    <div className="w-full space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* 3 Mode Tabs */}
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
            {(
              [
                { id: "growth" as const, label: t("modeGrowth"), Icon: TrendingUp },
                { id: "compare" as const, label: t("modeCompare"), Icon: Scale },
                { id: "eligibility" as const, label: t("modeEligibility"), Icon: ShieldCheck },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700/70 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="roth-currency">
              {t("currencyLabel")}
            </label>
            <select
              id="roth-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol.trim()})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowRealDollars((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                showRealDollars
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {showRealDollars ? t("realValuesOn") : t("nominalValuesOn")}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copied ? t("copied") : t("shareLink")}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t("exportCsv")}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label={t("reset")}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("reset")}</span>
            </button>
          </div>
        </div>

        {/* Regional Presets + 2026 IRS Notice Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              {t("presetsLabel")}:
            </span>
            {(
              [
                { preset: ROTH_PRESETS[0], label: t("presetUs30") },
                { preset: ROTH_PRESETS[1], label: t("presetUs50") },
                { preset: ROTH_PRESETS[2], label: t("presetDeEtf") },
                { preset: ROTH_PRESETS[3], label: t("presetFrEs") },
              ] as const
            ).map(({ preset, label }) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="rounded-full border border-indigo-200/80 bg-indigo-50/70 px-3 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
              >
                {label}
              </button>
            ))}
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            {t("irs2026Badge")}
          </span>
        </div>
      </div>

      {/* Main Responsive Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Inputs */}
        <div className="space-y-4 lg:col-span-5">
          {/* Card 1: Core Roth IRA Inputs */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              {t("coreInputsTitle")}
            </h2>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("currentAge")}
                </label>
                <input
                  type="number"
                  min={18}
                  max={85}
                  value={currentAge}
                  onChange={(e) => setCurrentAge(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("retirementAge")}
                </label>
                <input
                  type="number"
                  min={19}
                  max={95}
                  value={retirementAge}
                  onChange={(e) => setRetirementAge(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("currentBalance")} ({CURRENCIES[currency].symbol.trim()})
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={currentBalance}
                  onChange={(e) => setCurrentBalance(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("annualContribution")} ({CURRENCIES[currency].symbol.trim()})
                </label>
                <input
                  type="number"
                  min={0}
                  step={250}
                  value={annualContribution}
                  onChange={(e) => setAnnualContribution(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("expectedReturn")} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  step={0.25}
                  value={expectedReturnPct}
                  onChange={(e) => setExpectedReturnPct(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("inflationRate")} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={0.1}
                  value={inflationRatePct}
                  onChange={(e) => setInflationRatePct(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            {/* Auto Age-50 Catch-Up Toggle */}
            <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={autoCatchUp50}
                onChange={(e) => setAutoCatchUp50(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>{t("autoCatchUpToggle")}</span>
            </label>

            {exceedsUsLimit && (
              <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs font-medium text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
                {t("limitWarning")} ({fmtUsd(statutoryCapForAge)})
              </p>
            )}
          </div>

          {/* Card 2: Tax Rates & Brokerage Drag */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              {t("taxInputsTitle")}
            </h2>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("currentTaxRate")} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={55}
                  step={1}
                  value={currentTaxRatePct}
                  onChange={(e) => setCurrentTaxRatePct(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("retirementTaxRate")} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={55}
                  step={1}
                  value={retirementTaxRatePct}
                  onChange={(e) => setRetirementTaxRatePct(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("capGainsTaxRate")} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={45}
                  step={0.5}
                  value={taxableCapGainsTaxPct}
                  onChange={(e) => setTaxableCapGainsTaxPct(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("annualTaxDrag")} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={3}
                  step={0.05}
                  value={annualTaxDragPct}
                  onChange={(e) => setAnnualTaxDragPct(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Mode 3 Eligibility & Backdoor Controls */}
          {mode === "eligibility" && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                {t("magiInputsTitle")}
              </h2>
              <div className="space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t("filingStatusLabel")}
                  </label>
                  <select
                    value={filingStatus}
                    onChange={(e) => setFilingStatus(e.target.value as FilingStatus)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="single">{t("statusSingle")}</option>
                    <option value="mfj">{t("statusMfj")}</option>
                    <option value="mfs">{t("statusMfs")}</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("magiLabel")} (USD)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={2500}
                      value={magi}
                      onChange={(e) => setMagi(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t("existingPreTaxIraLabel")} (USD)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={existingPreTaxIra}
                      onChange={(e) => setExistingPreTaxIra(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Live Results & SVG Visuals */}
        <div className="space-y-5 lg:col-span-7">
          {mode === "growth" && (
            <>
              {/* Qualified Rule Status Strip */}
              <div
                className={`flex items-start gap-3 rounded-2xl border p-4 ${
                  growthResult.qualifiedAgeMet && growthResult.fiveYearRuleMet
                    ? "border-emerald-200 bg-emerald-50/90 dark:border-emerald-800/60 dark:bg-emerald-950/30"
                    : "border-amber-200 bg-amber-50/90 dark:border-amber-800/60 dark:bg-amber-950/30"
                }`}
              >
                {growthResult.qualifiedAgeMet && growthResult.fiveYearRuleMet ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <div className="text-xs sm:text-sm">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {growthResult.qualifiedAgeMet && growthResult.fiveYearRuleMet
                      ? t("qualifiedOkTitle")
                      : t("qualifiedWarnTitle")}
                  </p>
                  <p className="mt-0.5 text-slate-700 dark:text-slate-300">
                    {growthResult.qualifiedAgeMet && growthResult.fiveYearRuleMet
                      ? t("qualifiedOkBody")
                      : t("qualifiedWarnBody")}
                  </p>
                </div>
              </div>

              {/* 4 Primary KPI Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-3.5 dark:border-indigo-800/60 dark:bg-indigo-950/30">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                    {t("kpiEndBalance")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                    {fmtCurrency(activeEndBalance)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {t("ageLabel")} {growthResult.retirementAge} ({growthResult.yearsToGrow}{" "}
                    {t("yearsUnit")})
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {t("kpiTaxFreeEarnings")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-emerald-700 dark:text-emerald-400 sm:text-xl">
                    {fmtCurrency(
                      showRealDollars
                        ? growthResult.totalEarningsReal
                        : growthResult.totalEarningsNominal
                    )}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {fmtPct(growthResult.earningsSharePct)} {t("ofTotalLabel")}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {t("kpiTaxSaved")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-indigo-700 dark:text-indigo-400 sm:text-xl">
                    {fmtCurrency(activeTaxSaved)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {t("vsBrokerageLabel")}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {t("kpiSafeIncome")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                    {fmtCurrency(activeMonthlyIncome)}/{t("monthShort")}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {fmtCurrency(activeAnnualIncome)}/{t("yearShort")} (4%)
                  </p>
                </div>
              </div>

              {/* Contributions & Catch-Up Summary Strip */}
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("totalContributionsLabel")}
                  </p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {fmtCurrency(growthResult.totalContributions)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("catchUpExtraLabel")}
                  </p>
                  <p className="text-base font-bold text-indigo-700 dark:text-indigo-400">
                    +{fmtCurrency(growthResult.extraCatchUpContributed)} ({growthResult.catchUpYearsCount}{" "}
                    {t("yearsUnit")})
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {t("taxableNetLabel")}
                  </p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    {fmtCurrency(
                      showRealDollars
                        ? growthResult.taxableAfterTaxReal
                        : growthResult.taxableAfterTaxNominal
                    )}
                  </p>
                </div>
              </div>

              {/* SVG Chart 1: Tax-Free Growth vs Taxable Brokerage Curve */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                      <LineChart className="h-4 w-4 text-indigo-500" />
                      {t("chart1Title")}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t("chart1Subtitle")}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      {t("legendRoth")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      {t("legendTaxable")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400">
                      <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                      {t("legendContrib")}
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chart1.W} ${chart1.H}`}
                    className="h-auto w-full min-w-[460px]"
                    role="img"
                    aria-label={t("chart1Title")}
                  >
                    <defs>
                      <linearGradient id="rothAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {chart1.yTicks.map((val, idx) => {
                      const y = chart1.yOf(val);
                      return (
                        <g key={idx}>
                          <line
                            x1={chart1.padL}
                            x2={chart1.W - chart1.padR}
                            y1={y}
                            y2={y}
                            stroke="currentColor"
                            className="text-slate-200 dark:text-slate-800"
                            strokeDasharray="3 3"
                          />
                          <text
                            x={chart1.padL - 8}
                            y={y + 4}
                            textAnchor="end"
                            className="fill-slate-500 text-[10px] dark:fill-slate-400"
                          >
                            {fmtCurrency(val)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Age-50 Catch-Up Vertical Marker */}
                    {chart1.catchUpX !== null && (
                      <g>
                        <line
                          x1={chart1.catchUpX}
                          x2={chart1.catchUpX}
                          y1={chart1.padT}
                          y2={chart1.H - chart1.padB}
                          stroke="#6366f1"
                          strokeWidth={1.3}
                          strokeDasharray="4 3"
                        />
                        <text
                          x={chart1.catchUpX + 4}
                          y={chart1.padT + 10}
                          className="fill-indigo-600 text-[10px] font-semibold dark:fill-indigo-400"
                        >
                          {t("age50Marker")}
                        </text>
                      </g>
                    )}

                    <path d={chart1.rothArea} fill="url(#rothAreaGrad)" />
                    <path d={chart1.contribLine} fill="none" stroke="#6366f1" strokeWidth={2} strokeDasharray="5 3" />
                    <path d={chart1.taxableLine} fill="none" stroke="#f59e0b" strokeWidth={2.2} />
                    <path d={chart1.rothLine} fill="none" stroke="#10b981" strokeWidth={2.8} />

                    {chart1.xTicks.map((age, idx) => (
                      <text
                        key={idx}
                        x={chart1.xOf(age)}
                        y={chart1.H - 12}
                        textAnchor="middle"
                        className="fill-slate-500 text-[10px] dark:fill-slate-400"
                      >
                        {t("ageLabel")} {age}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              {/* Year-by-Year Table */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t("scheduleTitle")}
                  </h3>
                  {growthResult.yearlySeries.length > 9 && (
                    <button
                      type="button"
                      onClick={() => setShowAllYears((v) => !v)}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {showAllYears ? t("showSummarySchedule") : t("showFullSchedule")}
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">{t("csvAge")}</th>
                        <th className="py-2 pr-3 font-semibold">{t("csvAnnualContrib")}</th>
                        <th className="py-2 pr-3 font-semibold">{t("csvCumContrib")}</th>
                        <th className="py-2 pr-3 font-semibold">{t("legendRoth")}</th>
                        <th className="py-2 font-semibold">{t("csvTaxSaved")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {visibleRows.map((row) => (
                        <tr key={row.yearIndex} className="text-slate-700 dark:text-slate-200">
                          <td className="py-2 pr-3 font-semibold">{row.age}</td>
                          <td className="py-2 pr-3">{fmtCurrency(row.annualContribution)}</td>
                          <td className="py-2 pr-3">{fmtCurrency(row.cumulativeContributions)}</td>
                          <td className="py-2 pr-3 font-bold text-emerald-700 dark:text-emerald-400">
                            {fmtCurrency(showRealDollars ? row.rothReal : row.rothNominal)}
                          </td>
                          <td className="py-2 font-semibold text-indigo-700 dark:text-indigo-400">
                            +{fmtCurrency(
                              showRealDollars
                                ? row.rothReal - row.taxableAfterTaxReal
                                : row.taxSavedNominal
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {mode === "compare" && (
            <div className="space-y-5">
              {/* Winner Verdict Banner */}
              <div className="flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 dark:border-indigo-800/60 dark:bg-indigo-950/30">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {compareResult.winner === "roth"
                      ? t("winnerRothTitle")
                      : compareResult.winner === "traditional"
                      ? t("winnerTradTitle")
                      : t("winnerTieTitle")}
                  </p>
                  <p className="text-slate-700 dark:text-slate-300">
                    {t("breakEvenTaxLabel")}:{" "}
                    <strong>{fmtPct(compareResult.breakEvenRetirementTaxRatePct)}</strong> —{" "}
                    {t("breakEvenTaxExplainer")}
                  </p>
                </div>
              </div>

              {/* SVG Chart 2: 3-Account After-Tax Bar Comparison */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <h3 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  <BarChart3 className="h-4 w-4 text-indigo-500" />
                  {t("chart2Title")}
                </h3>
                <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">{t("chart2Subtitle")}</p>

                <svg viewBox="0 0 640 190" className="h-auto w-full" role="img" aria-label={t("chart2Title")}>
                  {[
                    { label: t("barRothLabel"), val: chart2.rothVal, color: "#10b981", y: 12 },
                    { label: t("barTradCombinedLabel"), val: chart2.tradComb, color: "#6366f1", y: 58 },
                    { label: t("barTradOnlyLabel"), val: chart2.tradOnly, color: "#8b5cf6", y: 104 },
                    { label: t("barTaxableLabel"), val: chart2.taxableVal, color: "#f59e0b", y: 150 },
                  ].map((row) => {
                    const barX = 178;
                    const barMaxW = 345;
                    const w = Math.max(4, (row.val / chart2.maxVal) * barMaxW);
                    return (
                      <g key={row.label}>
                        <text
                          x={barX - 10}
                          y={row.y + 18}
                          textAnchor="end"
                          className="fill-slate-700 text-[11px] font-semibold dark:fill-slate-200"
                        >
                          {row.label}
                        </text>
                        <rect x={barX} y={row.y + 2} width={w} height={24} rx={5} fill={row.color} />
                        <text
                          x={barX + w + 8}
                          y={row.y + 18}
                          className="fill-slate-900 text-xs font-bold dark:fill-slate-100"
                        >
                          {fmtCurrency(row.val)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* 3 Summary Metrics */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t("rothVsTradCombinedLabel")}
                  </p>
                  <p
                    className={`mt-1 text-lg font-extrabold ${
                      compareResult.rothAdvantageVsTradCombinedNominal >= 0
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-indigo-700 dark:text-indigo-400"
                    }`}
                  >
                    {fmtSignedCurrency(compareResult.rothAdvantageVsTradCombinedNominal)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t("sideFundValueLabel")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                    {fmtCurrency(compareResult.sideFundNetNominal)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {t("rothVsTaxableLabel")}
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                    {fmtSignedCurrency(compareResult.rothAdvantageVsTaxableNominal)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {mode === "eligibility" && (
            <div className="space-y-4">
              {/* Eligibility Status Card */}
              <div
                className={`rounded-2xl border p-5 ${
                  magiResult.status === "full"
                    ? "border-emerald-200 bg-emerald-50/90 dark:border-emerald-800/60 dark:bg-emerald-950/30"
                    : magiResult.status === "partial"
                    ? "border-amber-200 bg-amber-50/90 dark:border-amber-800/60 dark:bg-amber-950/30"
                    : "border-rose-200 bg-rose-50/90 dark:border-rose-800/60 dark:bg-rose-950/30"
                }`}
              >
                <p className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  {t("allowed2026DirectLabel")}
                </p>
                <p className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
                  {fmtUsd(magiResult.allowedDirectContribution)}{" "}
                  <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                    / {fmtUsd(magiResult.maxStatutoryLimit)}
                  </span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {magiResult.status === "full"
                    ? t("magiStatusFull")
                    : magiResult.status === "partial"
                    ? t("magiStatusPartial")
                    : t("magiStatusIneligible")}
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t("phaseOutRangeLabel")}: {fmtUsd(magiResult.phaseOutStart)} –{" "}
                  {fmtUsd(magiResult.phaseOutEnd)}
                </p>
              </div>

              {/* Backdoor Roth & Pro-Rata Breakdown */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
                <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                  {t("backdoorTitle")}
                </h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t("backdoorGapLabel")}
                    </p>
                    <p className="mt-1 text-base font-bold text-indigo-700 dark:text-indigo-400">
                      {fmtUsd(magiResult.backdoorContributionAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t("proRataTaxFreeLabel")}
                    </p>
                    <p className="mt-1 text-base font-bold text-emerald-700 dark:text-emerald-400">
                      {fmtPct(magiResult.proRataTaxFreePct)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t("proRataEstTaxLabel")}
                    </p>
                    <p
                      className={`mt-1 text-base font-bold ${
                        magiResult.proRataClean
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {fmtUsd(magiResult.proRataEstimatedTax)}
                    </p>
                  </div>
                </div>
                <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                  {magiResult.proRataClean ? t("proRataCleanNote") : t("proRataWarnNote")}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
