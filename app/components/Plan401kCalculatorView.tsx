"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  CURRENCIES,
  CurrencyCode,
  IRS_2026_401K_LIMITS,
  PLAN401K_PRESETS,
  Plan401kMode,
  analyzeFeeDragAndCatchUp,
  calculate401kProjection,
  compareTraditionalVsRoth401k,
  generate401kCsv,
} from "@/lib/utils/plan401kEngine";

interface Props {
  calcDef: CalculatorDef;
}

function defaultCurrencyForLocale(locale: string): CurrencyCode {
  if (locale === "fr" || locale === "de" || locale === "es") return "EUR";
  return "USD";
}

function defaultPresetIndexForLocale(locale: string): number {
  if (locale === "fr") return 2;
  if (locale === "de") return 3;
  return 0;
}

export const Plan401kCalculatorView: React.FC<Props> = () => {
  const t = useTranslations("Plan401kCalculator");
  const locale = useLocale();

  const initPreset = PLAN401K_PRESETS[defaultPresetIndexForLocale(locale)] ?? PLAN401K_PRESETS[0];

  const [mode, setMode] = useState<Plan401kMode>("growth");
  const [currency, setCurrency] = useState<CurrencyCode>(
    initPreset.currency ?? defaultCurrencyForLocale(locale)
  );
  const [displayReal, setDisplayReal] = useState<boolean>(false);

  // Mode 1 core inputs
  const [currentAge, setCurrentAge] = useState<number>(initPreset.input.currentAge);
  const [retirementAge, setRetirementAge] = useState<number>(initPreset.input.retirementAge);
  const [currentBalance, setCurrentBalance] = useState<number>(initPreset.input.currentBalance);
  const [annualSalary, setAnnualSalary] = useState<number>(initPreset.input.annualSalary);
  const [salaryGrowthPct, setSalaryGrowthPct] = useState<number>(initPreset.input.salaryGrowthPct);
  const [employeeContribPct, setEmployeeContribPct] = useState<number>(
    initPreset.input.employeeContribPct
  );
  const [employerMatchPct, setEmployerMatchPct] = useState<number>(
    initPreset.input.employerMatchPct
  );
  const [employerMatchCapPct, setEmployerMatchCapPct] = useState<number>(
    initPreset.input.employerMatchCapPct
  );
  const [employerProfitSharePct, setEmployerProfitSharePct] = useState<number>(
    initPreset.input.employerProfitSharePct
  );
  const [annualReturnPct, setAnnualReturnPct] = useState<number>(initPreset.input.annualReturnPct);
  const [expenseRatioPct, setExpenseRatioPct] = useState<number>(initPreset.input.expenseRatioPct);
  const [inflationPct, setInflationPct] = useState<number>(initPreset.input.inflationPct);
  const [enforceIrsCaps, setEnforceIrsCaps] = useState<boolean>(initPreset.input.enforceIrsCaps);
  const [indexIrsCapsWithInflation, setIndexIrsCapsWithInflation] = useState<boolean>(
    initPreset.input.indexIrsCapsWithInflation
  );

  // Mode 2 Traditional vs. Roth inputs
  const [currentMarginalTaxPct, setCurrentMarginalTaxPct] = useState<number>(
    initPreset.currentMarginalTaxPct
  );
  const [retirementTaxPct, setRetirementTaxPct] = useState<number>(initPreset.retirementTaxPct);
  const [capitalGainsTaxPct, setCapitalGainsTaxPct] = useState<number>(15);

  // Mode 3 Fee Drag inputs
  const [benchmarkFeePct, setBenchmarkFeePct] = useState<number>(initPreset.benchmarkFeePct);
  const [boostStepPct, setBoostStepPct] = useState<number>(2);

  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Hydrate shareable URL query state once
  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search);
    const qMode = q.get("mode");
    if (qMode === "growth" || qMode === "tax" || qMode === "fees") setMode(qMode);
    const qCur = q.get("cur");
    if (qCur && qCur in CURRENCIES) setCurrency(qCur as CurrencyCode);
    const num = (k: string, fn: (v: number) => void) => {
      const raw = q.get(k);
      if (raw !== null && raw !== "" && Number.isFinite(Number(raw))) fn(Number(raw));
    };
    num("age", setCurrentAge);
    num("ret", setRetirementAge);
    num("bal", setCurrentBalance);
    num("sal", setAnnualSalary);
    num("emp", setEmployeeContribPct);
    num("m", setEmployerMatchPct);
    num("mc", setEmployerMatchCapPct);
    num("r", setAnnualReturnPct);
    num("er", setExpenseRatioPct);
    num("inf", setInflationPct);
    if (q.get("irs") === "0") setEnforceIrsCaps(false);
    if (q.get("irs") === "1") setEnforceIrsCaps(true);
  }, []);

  const fmt = (val: number, decimals = 0) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0);

  const fmtCompact = (val: number) => {
    const sym = CURRENCIES[currency].symbol;
    if (val >= 1_000_000) return `${sym}${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${sym}${Math.round(val / 1_000)}k`;
    return `${sym}${Math.round(val)}`;
  };

  const applyPreset = (id: string) => {
    const p = PLAN401K_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setCurrency(p.currency);
    setCurrentAge(p.input.currentAge);
    setRetirementAge(p.input.retirementAge);
    setCurrentBalance(p.input.currentBalance);
    setAnnualSalary(p.input.annualSalary);
    setSalaryGrowthPct(p.input.salaryGrowthPct);
    setEmployeeContribPct(p.input.employeeContribPct);
    setEmployerMatchPct(p.input.employerMatchPct);
    setEmployerMatchCapPct(p.input.employerMatchCapPct);
    setEmployerProfitSharePct(p.input.employerProfitSharePct);
    setAnnualReturnPct(p.input.annualReturnPct);
    setExpenseRatioPct(p.input.expenseRatioPct);
    setInflationPct(p.input.inflationPct);
    setEnforceIrsCaps(p.input.enforceIrsCaps);
    setIndexIrsCapsWithInflation(p.input.indexIrsCapsWithInflation);
    setCurrentMarginalTaxPct(p.currentMarginalTaxPct);
    setRetirementTaxPct(p.retirementTaxPct);
    setBenchmarkFeePct(p.benchmarkFeePct);
  };

  const engineInput = useMemo(
    () => ({
      currentAge,
      retirementAge,
      currentBalance,
      annualSalary,
      salaryGrowthPct,
      employeeContribPct,
      employerMatchPct,
      employerMatchCapPct,
      employerProfitSharePct,
      annualReturnPct,
      expenseRatioPct,
      inflationPct,
      enforceIrsCaps,
      indexIrsCapsWithInflation,
    }),
    [
      currentAge,
      retirementAge,
      currentBalance,
      annualSalary,
      salaryGrowthPct,
      employeeContribPct,
      employerMatchPct,
      employerMatchCapPct,
      employerProfitSharePct,
      annualReturnPct,
      expenseRatioPct,
      inflationPct,
      enforceIrsCaps,
      indexIrsCapsWithInflation,
    ]
  );

  const projection = useMemo(() => calculate401kProjection(engineInput), [engineInput]);

  const taxComparison = useMemo(
    () =>
      compareTraditionalVsRoth401k({
        annualDeferral: projection.year1EmployeeContribution,
        annualEmployerMatch: projection.year1EmployerContribution,
        years: projection.years,
        netReturnPct: annualReturnPct - expenseRatioPct,
        inflationPct,
        currentMarginalTaxPct,
        retirementTaxPct,
        capitalGainsTaxPct,
      }),
    [
      projection.year1EmployeeContribution,
      projection.year1EmployerContribution,
      projection.years,
      annualReturnPct,
      expenseRatioPct,
      inflationPct,
      currentMarginalTaxPct,
      retirementTaxPct,
      capitalGainsTaxPct,
    ]
  );

  const feeAnalysis = useMemo(
    () => analyzeFeeDragAndCatchUp(engineInput, benchmarkFeePct, boostStepPct),
    [engineInput, benchmarkFeePct, boostStepPct]
  );

  const handleCopyShareUrl = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    url.searchParams.set("cur", currency);
    url.searchParams.set("age", String(currentAge));
    url.searchParams.set("ret", String(retirementAge));
    url.searchParams.set("bal", String(currentBalance));
    url.searchParams.set("sal", String(annualSalary));
    url.searchParams.set("emp", String(employeeContribPct));
    url.searchParams.set("m", String(employerMatchPct));
    url.searchParams.set("mc", String(employerMatchCapPct));
    url.searchParams.set("r", String(annualReturnPct));
    url.searchParams.set("er", String(expenseRatioPct));
    url.searchParams.set("inf", String(inflationPct));
    url.searchParams.set("irs", enforceIrsCaps ? "1" : "0");
    navigator.clipboard?.writeText(url.toString());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = generate401kCsv(projection, {
      age: t("csvAge"),
      salary: t("csvSalary"),
      employee: t("csvEmployee"),
      employer: t("csvEmployer"),
      catchUp: t("csvCatchUp"),
      growth: t("csvGrowth"),
      nominalBalance: t("csvNominal"),
      realBalance: t("csvReal"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `401k-projection-2026-${currency.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure SVG chart geometry (Growth Trajectory)
  const svgW = 580;
  const svgH = 230;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const series = projection.yearlySeries;
  const maxBal = Math.max(
    1,
    ...series.map((p) => (displayReal ? p.realBalance : p.nominalBalance))
  );
  const xFor = (i: number) => padL + (series.length > 1 ? (i / (series.length - 1)) * plotW : 0);
  const yFor = (v: number) => padT + plotH - (Math.max(0, v) / maxBal) * plotH;

  const totalLinePath = series
    .map((p, i) => `${i === 0 ? "M" : "L"}${xFor(i).toFixed(1)},${yFor(displayReal ? p.realBalance : p.nominalBalance).toFixed(1)}`)
    .join(" ");
  const totalAreaPath = `${totalLinePath} L${xFor(series.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L${xFor(0).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  const principalLinePath = series
    .map((p, i) => {
      const principalSum = projection.startingBalance + p.cumEmployee + p.cumEmployer;
      const val = displayReal
        ? principalSum / Math.pow(1 + inflationPct / 100, p.year)
        : principalSum;
      return `${i === 0 ? "M" : "L"}${xFor(i).toFixed(1)},${yFor(val).toFixed(1)}`;
    })
    .join(" ");

  const displayedFinal = displayReal ? projection.finalRealBalance : projection.finalNominalBalance;
  const displayedIncome = displayReal
    ? projection.monthlyIncome4PctReal
    : projection.monthlyIncome4PctNominal;

  const totalMix = Math.max(1, projection.finalNominalBalance);
  const pctStart = (projection.startingBalance / totalMix) * 100;
  const pctEmp = (projection.totalEmployeeContributions / totalMix) * 100;
  const pctMatch = (projection.totalEmployerContributions / totalMix) * 100;
  const pctGrowth = Math.max(0, 100 - pctStart - pctEmp - pctMatch);

  const presetLabels: Record<string, string> = {
    us_2026_standard: t("presetUsStd"),
    us_2026_catchup: t("presetUsCatchup"),
    fr_per_collectif: t("presetFrPer"),
    de_bav_2026: t("presetDeBav"),
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Bar: Modes, Presets, Currency & Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 gap-1">
            {(["growth", "tax", "fees"] as Plan401kMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors ${
                  mode === m
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-700 hover:bg-white/80"
                }`}
              >
                {m === "growth" ? t("modeGrowth") : m === "tax" ? t("modeTax") : t("modeFees")}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={t("currencyLabel")}
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white text-slate-700"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                <option key={c} value={c}>
                  {c} ({CURRENCIES[c].symbol})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              {copiedLink ? t("linkCopied") : t("shareLink")}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800"
            >
              {t("exportCsv")}
            </button>
          </div>
        </div>

        {/* Regional Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500">{t("presetsLabel")}:</span>
          {PLAN401K_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-2.5 py-1 text-xs font-medium rounded-full border border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              {presetLabels[p.id]}
            </button>
          ))}
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs Panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2">
            {t("inputsHeading")}
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("currentAge")}</span>
              <input
                type="number"
                min={18}
                max={80}
                value={currentAge}
                onChange={(e) => setCurrentAge(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("retirementAge")}</span>
              <input
                type="number"
                min={currentAge + 1}
                max={90}
                value={retirementAge}
                onChange={(e) => setRetirementAge(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("currentBalance")}</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={currentBalance}
                onChange={(e) => setCurrentBalance(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("annualSalary")}</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={annualSalary}
                onChange={(e) => setAnnualSalary(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("employeeContribPct")}</span>
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={employeeContribPct}
                onChange={(e) => setEmployeeContribPct(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("employerMatchPct")}</span>
              <input
                type="number"
                min={0}
                max={200}
                step={5}
                value={employerMatchPct}
                onChange={(e) => setEmployerMatchPct(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("matchCapPct")}</span>
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={employerMatchCapPct}
                onChange={(e) => setEmployerMatchCapPct(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("expectedReturnPct")}</span>
              <input
                type="number"
                min={-5}
                max={20}
                step={0.25}
                value={annualReturnPct}
                onChange={(e) => setAnnualReturnPct(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("expenseRatioPct")}</span>
              <input
                type="number"
                min={0}
                max={4}
                step={0.05}
                value={expenseRatioPct}
                onChange={(e) => setExpenseRatioPct(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("salaryGrowthPct")}</span>
              <input
                type="number"
                min={0}
                max={12}
                step={0.5}
                value={salaryGrowthPct}
                onChange={(e) => setSalaryGrowthPct(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("inflationPct")}</span>
              <input
                type="number"
                min={0}
                max={10}
                step={0.25}
                value={inflationPct}
                onChange={(e) => setInflationPct(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("profitSharePct")}</span>
              <input
                type="number"
                min={0}
                max={25}
                step={0.5}
                value={employerProfitSharePct}
                onChange={(e) => setEmployerProfitSharePct(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          {/* IRS 2026 Cap Controls */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={enforceIrsCaps}
                onChange={(e) => setEnforceIrsCaps(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t("enforceIrsCapsLabel")}</span>
            </label>
            {enforceIrsCaps && (
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pl-5">
                <input
                  type="checkbox"
                  checked={indexIrsCapsWithInflation}
                  onChange={(e) => setIndexIrsCapsWithInflation(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span>{t("indexIrsCapsLabel")}</span>
              </label>
            )}
            <p className="text-[11px] text-slate-500 leading-snug">
              {t("irs2026Summary")}
            </p>
          </div>

          {/* Mode-Specific Extra Controls */}
          {mode === "tax" && (
            <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 p-3.5 space-y-3">
              <h4 className="text-xs font-bold text-indigo-900 uppercase">{t("taxAssumptionsHeading")}</h4>
              <div className="grid grid-cols-3 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-indigo-900">{t("currentTaxRate")}</span>
                  <input
                    type="number"
                    min={0}
                    max={55}
                    step={1}
                    value={currentMarginalTaxPct}
                    onChange={(e) => setCurrentMarginalTaxPct(Number(e.target.value))}
                    className="px-2 py-1.5 text-sm border border-indigo-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-indigo-900">{t("retirementTaxRate")}</span>
                  <input
                    type="number"
                    min={0}
                    max={55}
                    step={1}
                    value={retirementTaxPct}
                    onChange={(e) => setRetirementTaxPct(Number(e.target.value))}
                    className="px-2 py-1.5 text-sm border border-indigo-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-indigo-900">{t("capGainsTaxRate")}</span>
                  <input
                    type="number"
                    min={0}
                    max={35}
                    step={1}
                    value={capitalGainsTaxPct}
                    onChange={(e) => setCapitalGainsTaxPct(Number(e.target.value))}
                    className="px-2 py-1.5 text-sm border border-indigo-200 rounded-lg bg-white"
                  />
                </label>
              </div>
            </div>
          )}

          {mode === "fees" && (
            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-3">
              <h4 className="text-xs font-bold text-amber-900 uppercase">{t("feeScenarioHeading")}</h4>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-amber-900">{t("benchmarkFeeLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    max={2}
                    step={0.01}
                    value={benchmarkFeePct}
                    onChange={(e) => setBenchmarkFeePct(Number(e.target.value))}
                    className="px-2.5 py-1.5 text-sm border border-amber-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-amber-900">{t("boostStepLabel")}</span>
                  <input
                    type="number"
                    min={0.5}
                    max={15}
                    step={0.5}
                    value={boostStepPct}
                    onChange={(e) => setBoostStepPct(Number(e.target.value))}
                    className="px-2.5 py-1.5 text-sm border border-amber-200 rounded-lg bg-white"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Right Results Panel */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Dynamic Alerts */}
          {projection.year1LeftOnTableMatch > 1 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-center justify-between gap-3">
              <span className="font-semibold">{t("leftMatchAlertTitle")}</span>
              <span className="font-bold whitespace-nowrap">
                {fmt(projection.year1LeftOnTableMatch)} / {t("perYearShort")}
              </span>
            </div>
          )}
          {projection.mandatoryRothCatchUpApplies && (
            <div className="rounded-xl border border-indigo-300 bg-indigo-50 px-4 py-3 text-xs text-indigo-900">
              <span className="font-bold">{t("mandatoryRothAlertTitle")}: </span>
              {t("mandatoryRothAlertBody")}
            </div>
          )}

          {mode === "growth" && (
            <>
              {/* Hero Card + Nominal/Real Toggle */}
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    {displayReal ? t("projectedRealBalance") : t("projectedNominalBalance")}
                  </span>
                  <div className="inline-flex rounded-lg bg-white/90 border border-emerald-200 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setDisplayReal(false)}
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        !displayReal ? "bg-emerald-600 text-white" : "text-slate-600"
                      }`}
                    >
                      {t("nominalToggle")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDisplayReal(true)}
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        displayReal ? "bg-emerald-600 text-white" : "text-slate-600"
                      }`}
                    >
                      {t("realToggle")}
                    </button>
                  </div>
                </div>

                <div className="text-3xl sm:text-4xl font-extrabold text-emerald-950 tracking-tight">
                  {fmt(displayedFinal)}
                </div>

                <div className="mt-3 pt-3 border-t border-emerald-200/70 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <div className="text-emerald-700">{t("safeMonthly4Pct")}</div>
                    <div className="font-bold text-emerald-950 text-sm">{fmt(displayedIncome)}</div>
                  </div>
                  <div>
                    <div className="text-emerald-700">{t("totalEmployeeLabel")}</div>
                    <div className="font-bold text-slate-800 text-sm">
                      {fmt(projection.totalEmployeeContributions)}
                    </div>
                  </div>
                  <div>
                    <div className="text-emerald-700">{t("totalMatchLabel")}</div>
                    <div className="font-bold text-blue-800 text-sm">
                      {fmt(projection.totalEmployerContributions)}
                    </div>
                  </div>
                  <div>
                    <div className="text-emerald-700">{t("totalGrowthLabel")}</div>
                    <div className="font-bold text-emerald-800 text-sm">
                      {fmt(projection.totalInvestmentGrowth)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Composition Breakdown Bar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{t("compositionHeading")}</span>
                  <span>
                    {t("year1CapLabel")}: {fmt(projection.year1EmployeeContribution)} /{" "}
                    {enforceIrsCaps ? fmt(projection.year1EmployeeCap) : t("uncappedLabel")}
                  </span>
                </div>
                <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-100">
                  <div style={{ width: `${pctStart}%` }} className="bg-slate-400" />
                  <div style={{ width: `${pctEmp}%` }} className="bg-blue-500" />
                  <div style={{ width: `${pctMatch}%` }} className="bg-indigo-500" />
                  <div style={{ width: `${pctGrowth}%` }} className="bg-emerald-500" />
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-slate-400 inline-block" />
                    {t("legendStart")} ({pctStart.toFixed(1)}%)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
                    {t("legendEmployee")} ({pctEmp.toFixed(1)}%)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" />
                    {t("legendEmployer")} ({pctMatch.toFixed(1)}%)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                    {t("legendGrowth")} ({pctGrowth.toFixed(1)}%)
                  </span>
                </div>
              </div>

              {/* Pure Inline SVG Growth Chart */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-slate-700 uppercase">
                    {t("growthChartHeading")}
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    {t("irsCapYearsNote")}: {projection.irsCapHitYears} · {t("superCatchUpYearsNote")}:{" "}
                    {projection.superCatchUpYears}
                  </span>
                </div>
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t("growthChartHeading")}
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const y = padT + plotH * (1 - frac);
                    return (
                      <g key={frac}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={svgW - padR}
                          y2={y}
                          stroke="#e2e8f0"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={padL - 6}
                          y={y + 3}
                          textAnchor="end"
                          fontSize="10"
                          fill="#64748b"
                        >
                          {fmtCompact(maxBal * frac)}
                        </text>
                      </g>
                    );
                  })}
                  <path d={totalAreaPath} fill="rgba(16, 185, 129, 0.14)" />
                  <path d={totalLinePath} fill="none" stroke="#059669" strokeWidth="2.5" />
                  <path
                    d={principalLinePath}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  {[0, Math.floor((series.length - 1) / 2), series.length - 1].map((idx) => (
                    <text
                      key={idx}
                      x={xFor(idx)}
                      y={svgH - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#64748b"
                    >
                      {t("ageShort")} {series[idx]?.age}
                    </text>
                  ))}
                </svg>
                <div className="flex justify-center gap-5 text-[11px] text-slate-600 mt-1">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-emerald-600 inline-block" />
                    {t("svgTotalBalance")}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-blue-500 inline-block" />
                    {t("svgTotalContributions")}
                  </span>
                </div>
              </div>
            </>
          )}

          {mode === "tax" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-800">{t("taxComparisonHeading")}</h4>
                <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-indigo-100 text-indigo-800">
                  {taxComparison.winner === "roth"
                    ? t("winnerRoth")
                    : taxComparison.winner === "traditional"
                    ? t("winnerTraditional")
                    : t("winnerTie")}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-600">{t("tradCardTitle")}</div>
                  <div className="text-2xl font-extrabold text-slate-900">
                    {fmt(taxComparison.traditionalTotalAfterTaxNominal)}
                  </div>
                  <div className="text-xs text-slate-600">
                    {t("sideFundLabel")}: {fmt(taxComparison.taxSavingsSideFundAfterTax)}
                  </div>
                  <div className="text-xs text-slate-600">
                    {t("safeMonthly4Pct")}: {fmt(taxComparison.tradMonthly4PctAfterTax)}
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-emerald-800">{t("rothCardTitle")}</div>
                  <div className="text-2xl font-extrabold text-emerald-950">
                    {fmt(taxComparison.rothTotalAfterTaxNominal)}
                  </div>
                  <div className="text-xs text-emerald-800">
                    {t("rothTaxFreeNote")}: {fmt(taxComparison.rothBalanceNominal)}
                  </div>
                  <div className="text-xs text-emerald-800">
                    {t("safeMonthly4Pct")}: {fmt(taxComparison.rothMonthly4PctAfterTax)}
                  </div>
                </div>
              </div>

              {/* Pure Inline SVG Bar Chart */}
              <svg
                viewBox="0 0 500 130"
                className="w-full h-auto"
                role="img"
                aria-label={t("taxComparisonHeading")}
              >
                {(() => {
                  const maxV = Math.max(
                    1,
                    taxComparison.traditionalTotalAfterTaxNominal,
                    taxComparison.rothTotalAfterTaxNominal
                  );
                  const wTrad = (taxComparison.traditionalTotalAfterTaxNominal / maxV) * 320;
                  const wRoth = (taxComparison.rothTotalAfterTaxNominal / maxV) * 320;
                  return (
                    <>
                      <text x="10" y="34" fontSize="12" fontWeight="600" fill="#334155">
                        {t("tradShort")}
                      </text>
                      <rect x="115" y="18" width={Math.max(4, wTrad)} height="24" rx="5" fill="#4f46e5" />
                      <text x={122 + wTrad} y="34" fontSize="11" fontWeight="700" fill="#312e81">
                        {fmtCompact(taxComparison.traditionalTotalAfterTaxNominal)}
                      </text>

                      <text x="10" y="84" fontSize="12" fontWeight="600" fill="#065f46">
                        {t("rothShort")}
                      </text>
                      <rect x="115" y="68" width={Math.max(4, wRoth)} height="24" rx="5" fill="#059669" />
                      <text x={122 + wRoth} y="84" fontSize="11" fontWeight="700" fill="#064e3b">
                        {fmtCompact(taxComparison.rothTotalAfterTaxNominal)}
                      </text>
                    </>
                  );
                })()}
              </svg>

              <div className="grid grid-cols-2 gap-3 text-xs border-t border-slate-100 pt-3">
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-slate-500">{t("afterTaxAdvantageLabel")}</div>
                  <div className="font-bold text-slate-900 text-sm">
                    {fmt(taxComparison.afterTaxAdvantageNominal)}
                  </div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-slate-500">{t("breakEvenTaxLabel")}</div>
                  <div className="font-bold text-indigo-800 text-sm">
                    {taxComparison.breakEvenRetirementTaxPct.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {mode === "fees" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
              <h4 className="text-sm font-bold text-slate-800">{t("feeDragHeading")}</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-1">
                  <div className="text-xs font-semibold text-rose-800">{t("lifetimeFeeDragLabel")}</div>
                  <div className="text-2xl font-extrabold text-rose-950">
                    -{fmt(feeAnalysis.lifetimeFeeDragNominal)}
                  </div>
                  <div className="text-xs text-rose-700">
                    {t("monthlyLostLabel")}: -{fmt(feeAnalysis.monthlyIncomeLostNominal)} / {t("perMonthShort")}
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-1">
                  <div className="text-xs font-semibold text-emerald-800">
                    {t("boostedImpactLabel")} (+{boostStepPct}%)
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-950">
                    +{fmt(feeAnalysis.boostedGainNominal)}
                  </div>
                  <div className="text-xs text-emerald-800">
                    {t("extraMonthlyLabel")}: +{fmt(feeAnalysis.boostedMonthlyIncomeGain)} / {t("perMonthShort")}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-slate-500">{t("currentPlanBalance")}</div>
                  <div className="font-bold text-slate-900">{fmt(feeAnalysis.currentFinalNominal)}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-slate-500">{t("lowCostBalance")}</div>
                  <div className="font-bold text-emerald-800">{fmt(feeAnalysis.benchmarkFinalNominal)}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-slate-500">{t("feeShareLost")}</div>
                  <div className="font-bold text-rose-700">
                    {feeAnalysis.feeDragPctOfPotential.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2026 IRS Statutory Reference Strip */}
          <div className="rounded-2xl bg-slate-900 text-slate-100 p-4 text-xs grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <div className="text-slate-400">{t("irsStripDeferral")}</div>
              <div className="font-bold text-emerald-400 text-sm">
                ${IRS_2026_401K_LIMITS.electiveDeferral.toLocaleString("en-US")}
              </div>
            </div>
            <div>
              <div className="text-slate-400">{t("irsStripCatchUp50")}</div>
              <div className="font-bold text-white text-sm">
                +${IRS_2026_401K_LIMITS.catchUp50Plus.toLocaleString("en-US")} ($32,500)
              </div>
            </div>
            <div>
              <div className="text-slate-400">{t("irsStripSuper60")}</div>
              <div className="font-bold text-amber-300 text-sm">
                +${IRS_2026_401K_LIMITS.superCatchUp60To63.toLocaleString("en-US")} ($35,750)
              </div>
            </div>
            <div>
              <div className="text-slate-400">{t("irsStrip415c")}</div>
              <div className="font-bold text-sky-300 text-sm">
                ${IRS_2026_401K_LIMITS.section415cCombined.toLocaleString("en-US")}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Yearly Milestone Schedule Preview */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800">{t("scheduleHeading")}</h4>
          <span className="text-xs text-slate-500">
            {projection.years} {t("yearsShort")}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">{t("csvAge")}</th>
                <th className="px-4 py-2.5">{t("csvSalary")}</th>
                <th className="px-4 py-2.5">{t("csvEmployee")}</th>
                <th className="px-4 py-2.5">{t("csvEmployer")}</th>
                <th className="px-4 py-2.5">{t("csvCatchUp")}</th>
                <th className="px-4 py-2.5">{t("csvNominal")}</th>
                <th className="px-4 py-2.5">{t("csvReal")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {series
                .filter(
                  (pt, idx) =>
                    idx === 1 ||
                    idx === series.length - 1 ||
                    pt.age === 50 ||
                    pt.age === 60 ||
                    pt.age === 63 ||
                    pt.year % 5 === 0
                )
                .filter((pt) => pt.year > 0)
                .map((pt) => (
                  <tr key={pt.year} className="hover:bg-slate-50/80">
                    <td className="px-4 py-2 font-semibold text-slate-800">
                      {pt.age}
                      {pt.irsCapHit ? " *" : ""}
                    </td>
                    <td className="px-4 py-2 text-slate-600">{fmt(pt.salary)}</td>
                    <td className="px-4 py-2 text-blue-700 font-medium">
                      {fmt(pt.employeeContribution)}
                    </td>
                    <td className="px-4 py-2 text-indigo-700 font-medium">
                      {fmt(pt.employerContribution)}
                    </td>
                    <td className="px-4 py-2 text-amber-700">
                      {pt.catchUpApplied > 0 ? fmt(pt.catchUpApplied) : "—"}
                    </td>
                    <td className="px-4 py-2 font-bold text-emerald-800">
                      {fmt(pt.nominalBalance)}
                    </td>
                    <td className="px-4 py-2 text-slate-700">{fmt(pt.realBalance)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
