"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  simulateFundGrowth,
  compareActiveVsIndex,
  solveMutualFundGoal,
  buildMutualFundCsv,
  MUTUAL_FUND_PRESETS,
  CURRENCY_META,
  MutualFundCurrency,
  MutualFundTab,
  LoadConvention,
  MutualFundInputs,
  MutualFundPreset,
} from "@/lib/utils/mutualFundEngine";

const INTL_LOCALES: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
};

interface Props {
  calcDef?: CalculatorDef;
}

export const MutualFundCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations("MutualFundCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";

  const defaultPreset = useMemo<MutualFundPreset>(() => {
    if (locale === "es") return MUTUAL_FUND_PRESETS[1];
    if (locale === "fr") return MUTUAL_FUND_PRESETS[2];
    if (locale === "de") return MUTUAL_FUND_PRESETS[3];
    return MUTUAL_FUND_PRESETS[0];
  }, [locale]);

  const [currency, setCurrency] = useState<MutualFundCurrency>(defaultPreset.currency);
  const [activeTab, setActiveTab] = useState<MutualFundTab>("growth");
  const [copiedLink, setCopiedLink] = useState(false);

  // Core Mode 1 inputs
  const [initialInvestment, setInitialInvestment] = useState<number>(defaultPreset.initialInvestment);
  const [monthlySip, setMonthlySip] = useState<number>(defaultPreset.monthlySip);
  const [annualStepUpPct, setAnnualStepUpPct] = useState<number>(0);
  const [years, setYears] = useState<number>(defaultPreset.years);
  const [grossAnnualReturnPct, setGrossAnnualReturnPct] = useState<number>(defaultPreset.grossAnnualReturnPct);
  const [expenseRatioPct, setExpenseRatioPct] = useState<number>(defaultPreset.expenseRatioPct);
  const [frontEndLoadPct, setFrontEndLoadPct] = useState<number>(defaultPreset.frontEndLoadPct);
  const [loadConvention, setLoadConvention] = useState<LoadConvention>(defaultPreset.loadConvention);
  const [inflationRatePct, setInflationRatePct] = useState<number>(2.5);
  const [capitalGainsTaxPct, setCapitalGainsTaxPct] = useState<number>(defaultPreset.capitalGainsTaxPct);
  const [applyGermanTeilfreistellung, setApplyGermanTeilfreistellung] = useState<boolean>(
    defaultPreset.applyGermanTeilfreistellung
  );

  // Mode 2: Active vs. Index ETF Comparator
  const [fundBTerPct, setFundBTerPct] = useState<number>(defaultPreset.compareActiveTerPct);
  const [fundBLoadPct, setFundBLoadPct] = useState<number>(defaultPreset.compareActiveLoadPct);

  // Mode 3: Reverse Goal Solver
  const [targetCorpus, setTargetCorpus] = useState<number>(500000);

  // Hydrate URL query parameters on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const num = (k: string): number | null => {
      const v = params.get(k);
      if (v === null || v === "") return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };

    const cur = params.get("cur")?.toUpperCase() as MutualFundCurrency | undefined;
    if (cur && cur in CURRENCY_META) setCurrency(cur);
    const tab = params.get("tab") as MutualFundTab | null;
    if (tab === "growth" || tab === "compare" || tab === "goal") setActiveTab(tab);

    const init = num("init");
    if (init !== null && init >= 0) setInitialInvestment(init);
    const sip = num("sip");
    if (sip !== null && sip >= 0) setMonthlySip(sip);
    const step = num("step");
    if (step !== null && step >= 0 && step <= 30) setAnnualStepUpPct(step);
    const yrs = num("years");
    if (yrs !== null && yrs >= 1 && yrs <= 50) setYears(yrs);
    const ret = num("ret");
    if (ret !== null && ret >= -15 && ret <= 35) setGrossAnnualReturnPct(ret);
    const ter = num("ter");
    if (ter !== null && ter >= 0 && ter <= 10) setExpenseRatioPct(ter);
    const load = num("load");
    if (load !== null && load >= 0 && load <= 15) setFrontEndLoadPct(load);
    const goal = num("goal");
    if (goal !== null && goal > 0) setTargetCorpus(goal);
  }, []);

  const baseInputs: MutualFundInputs = useMemo(
    () => ({
      initialInvestment,
      monthlySip,
      annualStepUpPct,
      years,
      grossAnnualReturnPct,
      expenseRatioPct,
      frontEndLoadPct,
      loadConvention,
      inflationRatePct,
      capitalGainsTaxPct,
      applyGermanTeilfreistellung,
    }),
    [
      initialInvestment,
      monthlySip,
      annualStepUpPct,
      years,
      grossAnnualReturnPct,
      expenseRatioPct,
      frontEndLoadPct,
      loadConvention,
      inflationRatePct,
      capitalGainsTaxPct,
      applyGermanTeilfreistellung,
    ]
  );

  const growthResult = useMemo(() => simulateFundGrowth(baseInputs), [baseInputs]);

  const compareResult = useMemo(
    () =>
      compareActiveVsIndex({
        base: baseInputs,
        fundAExpenseRatioPct: expenseRatioPct,
        fundAFrontEndLoadPct: frontEndLoadPct,
        fundBExpenseRatioPct: fundBTerPct,
        fundBFrontEndLoadPct: fundBLoadPct,
      }),
    [baseInputs, expenseRatioPct, frontEndLoadPct, fundBTerPct, fundBLoadPct]
  );

  const goalResult = useMemo(
    () =>
      solveMutualFundGoal({
        targetCorpus,
        years,
        initialInvestment,
        grossAnnualReturnPct,
        expenseRatioPct,
        frontEndLoadPct,
        loadConvention,
        inflationRatePct,
      }),
    [
      targetCorpus,
      years,
      initialInvestment,
      grossAnnualReturnPct,
      expenseRatioPct,
      frontEndLoadPct,
      loadConvention,
      inflationRatePct,
    ]
  );

  const sym = CURRENCY_META[currency].symbol;

  const fmtMoney = (val: number, decimals = 0) =>
    new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0);

  const fmtPct = (val: number, decimals = 2) =>
    `${new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0)}%`;

  const applyPreset = (p: MutualFundPreset) => {
    setCurrency(p.currency);
    setLoadConvention(p.loadConvention);
    setInitialInvestment(p.initialInvestment);
    setMonthlySip(p.monthlySip);
    setAnnualStepUpPct(0);
    setYears(p.years);
    setGrossAnnualReturnPct(p.grossAnnualReturnPct);
    setExpenseRatioPct(p.expenseRatioPct);
    setFrontEndLoadPct(p.frontEndLoadPct);
    setFundBTerPct(p.compareActiveTerPct);
    setFundBLoadPct(p.compareActiveLoadPct);
    setCapitalGainsTaxPct(p.capitalGainsTaxPct);
    setApplyGermanTeilfreistellung(p.applyGermanTeilfreistellung);
  };

  const handleReset = () => {
    applyPreset(defaultPreset);
    setInflationRatePct(2.5);
    setTargetCorpus(500000);
    setActiveTab("growth");
  };

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("cur", currency);
    params.set("tab", activeTab);
    params.set("init", String(initialInvestment));
    params.set("sip", String(monthlySip));
    if (annualStepUpPct > 0) params.set("step", String(annualStepUpPct));
    params.set("years", String(years));
    params.set("ret", String(grossAnnualReturnPct));
    params.set("ter", String(expenseRatioPct));
    if (frontEndLoadPct > 0) params.set("load", String(frontEndLoadPct));
    if (activeTab === "goal") params.set("goal", String(targetCorpus));

    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleExportCsv = () => {
    const csv = buildMutualFundCsv(growthResult, {
      year: t("colYear"),
      invested: t("colInvested"),
      netValue: t("colNetValue"),
      grossNoFee: t("colNoFeeValue"),
      feeDrag: t("colFeeDrag"),
      realValue: t("colRealValue"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mutual-fund-${years}yr-projection.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure SVG Growth & Fee-Drag Curve (Zero Chart.js / Zero Recharts)
  const curveSvg = useMemo(() => {
    const w = 620;
    const h = 240;
    const padL = 64;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const rows =
      activeTab === "compare" ? compareResult.fundA.yearlySchedule : growthResult.yearlySchedule;
    const rowsB = activeTab === "compare" ? compareResult.fundB.yearlySchedule : [];
    const n = Math.max(1, rows.length - 1);

    const maxY = Math.max(
      1,
      ...rows.map((r) => Math.max(r.grossNoFeeValue, r.netValue, r.totalInvested))
    );
    const xFor = (yr: number) => padL + (yr / n) * plotW;
    const yFor = (val: number) => padT + (1 - Math.max(0, val) / maxY) * plotH;

    const ptsGross = rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.grossNoFeeValue).toFixed(1)}`).join(" ");
    const ptsNet = rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.netValue).toFixed(1)}`).join(" ");
    const ptsInv = rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.totalInvested).toFixed(1)}`).join(" ");
    const ptsB = rowsB.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.netValue).toFixed(1)}`).join(" ");

    const areaNet = `${xFor(0).toFixed(1)},${yFor(0).toFixed(1)} ${ptsNet} ${xFor(n).toFixed(1)},${yFor(0).toFixed(1)}`;
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const v = maxY * f;
      const lbl = v >= 1_000_000 ? `${sym}${(v / 1_000_000).toFixed(1)}M` : `${sym}${Math.round(v / 1000)}k`;
      return { y: yFor(v), label: lbl };
    });
    const step = n <= 10 ? 1 : n <= 25 ? 5 : 10;
    const xTicks: { x: number; yr: number }[] = [];
    for (let yr = 0; yr <= n; yr += step) xTicks.push({ x: xFor(yr), yr });
    if (xTicks[xTicks.length - 1]?.yr !== n) xTicks.push({ x: xFor(n), yr: n });

    return { w, h, padL, padR, ptsGross, ptsNet, ptsInv, ptsB, areaNet, yTicks, xTicks };
  }, [activeTab, growthResult, compareResult, sym]);

  // Pure SVG Ending Composition Donut
  const donut = useMemo(() => {
    const raw = [
      { key: "inv", label: t("sliceInvested"), value: growthResult.totalGrossContributed, color: "#64748b" },
      { key: "gain", label: t("sliceNetGain"), value: Math.max(0, growthResult.totalNetGain), color: "#10b981" },
      { key: "fees", label: t("sliceFeeDrag"), value: growthResult.totalFeeDrag, color: "#ef4444" },
    ].filter((s) => s.value > 0.5);

    const total = raw.reduce((acc, s) => acc + s.value, 0) || 1;
    const radius = 54;
    const circ = 2 * Math.PI * radius;
    let offset = 0;
    return {
      radius,
      circ,
      items: raw.map((s) => {
        const frac = s.value / total;
        const dash = frac * circ;
        const out = { ...s, pct: frac * 100, dash, offset };
        offset += dash;
        return out;
      }),
    };
  }, [growthResult, t]);

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Badge, Currency, Presets, Share/Reset & 3 Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {t("badge")}
            </span>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1" role="group" aria-label={t("currencyLabel")}>
              {(Object.keys(CURRENCY_META) as MutualFundCurrency[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    currency === code ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors"
            >
              {copiedLink ? t("copied") : t("copyLink")}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors"
            >
              {t("reset")}
            </button>
          </div>
        </div>

        {/* Regional Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 mr-1">
            {t("presetsLabel")}:
          </span>
          {MUTUAL_FUND_PRESETS.map((p) => {
            const labelKey =
              p.id === "usIndex"
                ? "presetUsIndex"
                : p.id === "esFondo"
                ? "presetEsFondo"
                : p.id === "frOpcvm"
                ? "presetFrOpcvm"
                : "presetDeSparplan";
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className="px-2.5 py-1 text-xs font-medium rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
              >
                {t(labelKey)}
              </button>
            );
          })}
        </div>

        {/* 3-Mode Tab Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              { id: "growth", label: t("tabGrowth") },
              { id: "compare", label: t("tabCompare") },
              { id: "goal", label: t("tabGoal") },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                activeTab === tab.id
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
          {activeTab === "goal" && (
            <div className="pb-4 border-b border-slate-200">
              <label className="block text-sm font-bold text-emerald-800 mb-1.5">{t("targetCorpusLabel")}</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-semibold">
                  {sym}
                </span>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={targetCorpus}
                  onChange={(e) => setTargetCorpus(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border-2 border-emerald-400 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          )}

          {/* Core Contributions */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("sectionContributions")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("initialInvestment")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={initialInvestment}
                    onChange={(e) => setInitialInvestment(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>

              {activeTab !== "goal" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("monthlySip")}</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={monthlySip}
                      onChange={(e) => setMonthlySip(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("yearsLabel")}</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  step={1}
                  value={years}
                  onChange={(e) => setYears(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("grossReturnLabel")}</label>
                <input
                  type="number"
                  min={-15}
                  max={35}
                  step={0.25}
                  value={grossAnnualReturnPct}
                  onChange={(e) => setGrossAnnualReturnPct(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
            </div>

            {activeTab !== "goal" && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("stepUpSipLabel")}</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  step={1}
                  value={annualStepUpPct}
                  onChange={(e) => setAnnualStepUpPct(Math.min(30, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
            )}
          </div>

          {/* Fund Fees (TER & Front-End Load / Agio) */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {activeTab === "compare" ? t("sectionFundAFees") : t("sectionFees")}
              </h3>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setLoadConvention("deducted")}
                  className={`px-2 py-0.5 rounded-md font-semibold ${
                    loadConvention === "deducted" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                  }`}
                >
                  {t("loadDeducted")}
                </button>
                <button
                  type="button"
                  onClick={() => setLoadConvention("agio")}
                  className={`px-2 py-0.5 rounded-md font-semibold ${
                    loadConvention === "agio" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                  }`}
                >
                  {t("loadAgio")}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("expenseRatioLabel")}</label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={0.05}
                  value={expenseRatioPct}
                  onChange={(e) => setExpenseRatioPct(Math.min(10, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("frontEndLoadLabel")}</label>
                <input
                  type="number"
                  min={0}
                  max={15}
                  step={0.25}
                  value={frontEndLoadPct}
                  onChange={(e) => setFrontEndLoadPct(Math.min(15, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
            </div>

            {activeTab === "compare" && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700">{t("sectionFundBFees")}</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t("fundBTerLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      step={0.05}
                      value={fundBTerPct}
                      onChange={(e) => setFundBTerPct(Math.min(10, Math.max(0, Number(e.target.value) || 0)))}
                      className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm font-semibold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t("fundBLoadLabel")}</label>
                    <input
                      type="number"
                      min={0}
                      max={15}
                      step={0.25}
                      value={fundBLoadPct}
                      onChange={(e) => setFundBLoadPct(Math.min(15, Math.max(0, Number(e.target.value) || 0)))}
                      className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm font-semibold text-slate-900"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Inflation & Exit Capital Gains Tax */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("sectionTaxInflation")}</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("inflationLabel")}</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  step={0.25}
                  value={inflationRatePct}
                  onChange={(e) => setInflationRatePct(Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
              {activeTab !== "goal" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("capGainsTaxLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={0.5}
                    value={capitalGainsTaxPct}
                    onChange={(e) => setCapitalGainsTaxPct(Math.min(60, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              )}
            </div>

            {activeTab !== "goal" && (
              <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl bg-slate-50 border border-slate-200">
                <input
                  type="checkbox"
                  checked={applyGermanTeilfreistellung}
                  onChange={(e) => setApplyGermanTeilfreistellung(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs">
                  <strong className="block text-slate-800">{t("teilfreistellungToggle")}</strong>
                  <span className="text-slate-500">{t("teilfreistellungHint")}</span>
                </span>
              </label>
            )}
          </div>
        </div>

        {/* Right Column: Live Results */}
        <div className="lg:col-span-7 space-y-5">
          {activeTab === "growth" && (
            <>
              {/* Hero Wealth Card */}
              <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-md">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
                      {t("netEndingValueLabel")} ({growthResult.years} {t("yearsShort")})
                    </p>
                    <p className="text-3xl sm:text-4xl font-extrabold mt-1">
                      {fmtMoney(growthResult.netEndingValue)}
                    </p>
                    <p className="text-xs text-emerald-100 mt-1">
                      {t("netAnnualReturnNote")}: {fmtPct(growthResult.netAnnualReturnPct)} | {growthResult.wealthMultiple.toFixed(2)}x
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-emerald-100">{t("totalFeeDragLabel")}</p>
                    <p className="text-xl font-bold text-amber-200">-{fmtMoney(growthResult.totalFeeDrag)}</p>
                    <p className="text-[11px] text-emerald-100">
                      ({fmtPct(growthResult.feeDragPctOfGross, 1)} {t("ofNoFeeWealth")})
                    </p>
                  </div>
                </div>
              </div>

              {/* 4 KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("totalInvestedLabel")}</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{fmtMoney(growthResult.totalGrossContributed)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("netGainsLabel")}</p>
                  <p className="text-lg font-bold text-emerald-700 mt-0.5">{fmtMoney(growthResult.totalNetGain)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("realValueLabel")}</p>
                  <p className="text-lg font-bold text-blue-700 mt-0.5">{fmtMoney(growthResult.realEndingValue)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("afterTaxValueLabel")}</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{fmtMoney(growthResult.afterTaxEndingValue)}</p>
                </div>
              </div>

              {/* Pure SVG Growth Curve */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-800">{t("growthChartTitle")}</h3>
                  <div className="flex flex-wrap gap-3 text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-rose-600">
                      <span className="w-3 h-1 rounded bg-rose-400 inline-block" />
                      {t("legendNoFee")}
                    </span>
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <span className="w-3 h-1 rounded bg-emerald-600 inline-block" />
                      {t("legendNet")}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <span className="w-3 h-1 rounded bg-slate-400 inline-block" />
                      {t("legendInvested")}
                    </span>
                  </div>
                </div>

                <svg viewBox={`0 0 ${curveSvg.w} ${curveSvg.h}`} className="w-full h-auto" role="img" aria-label={t("growthChartTitle")}>
                  {curveSvg.yTicks.map((tk, idx) => (
                    <g key={idx}>
                      <line x1={curveSvg.padL} y1={tk.y} x2={curveSvg.w - curveSvg.padR} y2={tk.y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x={curveSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 text-[10px]">
                        {tk.label}
                      </text>
                    </g>
                  ))}
                  {curveSvg.xTicks.map((tk) => (
                    <text key={tk.yr} x={tk.x} y={curveSvg.h - 6} textAnchor="middle" className="fill-slate-500 text-[10px]">
                      {tk.yr}
                    </text>
                  ))}
                  <polygon points={curveSvg.areaNet} fill="#10b981" fillOpacity="0.14" />
                  <polyline fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="5 4" points={curveSvg.ptsGross} />
                  <polyline fill="none" stroke="#059669" strokeWidth="3" points={curveSvg.ptsNet} />
                  <polyline fill="none" stroke="#64748b" strokeWidth="2" points={curveSvg.ptsInv} />
                </svg>
              </div>

              {/* Pure SVG Donut Breakdown */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-4">{t("donutTitle")}</h3>
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <svg viewBox="0 0 150 150" className="w-36 h-36 shrink-0" role="img" aria-label={t("donutTitle")}>
                    <circle cx="75" cy="75" r={donut.radius} fill="none" stroke="#f1f5f9" strokeWidth="22" />
                    {donut.items.map((s) => (
                      <circle
                        key={s.key}
                        cx="75"
                        cy="75"
                        r={donut.radius}
                        fill="none"
                        stroke={s.color}
                        strokeWidth="22"
                        strokeDasharray={`${s.dash} ${donut.circ}`}
                        strokeDashoffset={-s.offset}
                        transform="rotate(-90 75 75)"
                      />
                    ))}
                    <text x="75" y="79" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold">
                      {growthResult.wealthMultiple.toFixed(2)}x
                    </text>
                  </svg>
                  <div className="flex-1 w-full space-y-2">
                    {donut.items.map((s) => (
                      <div key={s.key} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-slate-700">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                          <span>{s.label}</span>
                        </span>
                        <span className="font-semibold text-slate-900">
                          {fmtMoney(s.value)} <span className="text-xs font-normal text-slate-500">({fmtPct(s.pct, 1)})</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Yearly Schedule + CSV */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">{t("scheduleTitle")}</h3>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    {t("exportCsv")}
                  </button>
                </div>
                <div className="overflow-x-auto max-h-[340px] overflow-y-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] sticky top-0 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 font-semibold">{t("colYear")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colInvested")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colNetValue")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colNoFeeValue")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colFeeDrag")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colRealValue")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {growthResult.yearlySchedule
                        .filter((r) => r.year > 0)
                        .map((r) => (
                          <tr key={r.year} className="hover:bg-slate-50">
                            <td className="px-3 py-2 font-semibold text-slate-800">{r.year}</td>
                            <td className="px-3 py-2">{fmtMoney(r.totalInvested)}</td>
                            <td className="px-3 py-2 font-semibold text-emerald-700">{fmtMoney(r.netValue)}</td>
                            <td className="px-3 py-2 text-slate-600">{fmtMoney(r.grossNoFeeValue)}</td>
                            <td className="px-3 py-2 text-rose-600">-{fmtMoney(r.feeDragCumulative)}</td>
                            <td className="px-3 py-2 text-blue-700">{fmtMoney(r.realValue)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "compare" && (
            <>
              {/* Active vs Index Headline Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-rose-600 to-red-700 text-white rounded-2xl p-4 shadow-md">
                  <p className="text-xs uppercase tracking-wider text-rose-100 font-semibold">
                    {t("wealthLostHeadline")}
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold mt-1">
                    {fmtMoney(compareResult.wealthLostToFees)}
                  </p>
                  <p className="text-xs text-rose-100 mt-1">
                    {fmtPct(compareResult.wealthLostPct, 1)} {t("lessEndingWealth")}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("alphaNeededHeadline")}</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
                    +{fmtPct(compareResult.extraAlphaNeededPct, 2)} / {t("yrShort")}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{t("alphaNeededHint")}</p>
                </div>
              </div>

              {/* Pure SVG Fund A vs Fund B Curve */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-800">{t("compareChartTitle")}</h3>
                  <div className="flex flex-wrap gap-3 text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <span className="w-3 h-1 rounded bg-emerald-600 inline-block" />
                      {t("fundALabel")} ({fmtPct(expenseRatioPct)})
                    </span>
                    <span className="flex items-center gap-1.5 text-rose-600">
                      <span className="w-3 h-1 rounded bg-rose-500 inline-block" />
                      {t("fundBLabel")} ({fmtPct(fundBTerPct)})
                    </span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${curveSvg.w} ${curveSvg.h}`} className="w-full h-auto" role="img" aria-label={t("compareChartTitle")}>
                  {curveSvg.yTicks.map((tk, idx) => (
                    <g key={idx}>
                      <line x1={curveSvg.padL} y1={tk.y} x2={curveSvg.w - curveSvg.padR} y2={tk.y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x={curveSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 text-[10px]">
                        {tk.label}
                      </text>
                    </g>
                  ))}
                  {curveSvg.xTicks.map((tk) => (
                    <text key={tk.yr} x={tk.x} y={curveSvg.h - 6} textAnchor="middle" className="fill-slate-500 text-[10px]">
                      {tk.yr}
                    </text>
                  ))}
                  <polygon points={curveSvg.areaNet} fill="#10b981" fillOpacity="0.12" />
                  <polyline fill="none" stroke="#059669" strokeWidth="3" points={curveSvg.ptsNet} />
                  <polyline fill="none" stroke="#ef4444" strokeWidth="2.5" strokeDasharray="5 4" points={curveSvg.ptsB} />
                  <polyline fill="none" stroke="#94a3b8" strokeWidth="1.5" points={curveSvg.ptsInv} />
                </svg>
              </div>

              {/* Comparison Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-xs border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{t("colMetric")}</th>
                        <th className="px-4 py-3 font-semibold text-emerald-700">{t("fundALabel")}</th>
                        <th className="px-4 py-3 font-semibold text-rose-700">{t("fundBLabel")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowTerLoad")}</td>
                        <td className="px-4 py-2.5 font-semibold text-emerald-700">
                          {fmtPct(expenseRatioPct)} / {fmtPct(frontEndLoadPct)}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-rose-700">
                          {fmtPct(fundBTerPct)} / {fmtPct(fundBLoadPct)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowNetReturn")}</td>
                        <td className="px-4 py-2.5">{fmtPct(compareResult.fundA.netAnnualReturnPct)}</td>
                        <td className="px-4 py-2.5">{fmtPct(compareResult.fundB.netAnnualReturnPct)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowDirectLoads")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.fundA.totalDirectLoadsPaid)}</td>
                        <td className="px-4 py-2.5 text-rose-700">{fmtMoney(compareResult.fundB.totalDirectLoadsPaid)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowTotalFeeDrag")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.fundA.totalFeeDrag)}</td>
                        <td className="px-4 py-2.5 font-semibold text-rose-700">{fmtMoney(compareResult.fundB.totalFeeDrag)}</td>
                      </tr>
                      <tr className="bg-emerald-50/50">
                        <td className="px-4 py-2.5 font-bold text-slate-900">{t("rowEndingValue")}</td>
                        <td className="px-4 py-2.5 font-extrabold text-emerald-700">{fmtMoney(compareResult.fundA.netEndingValue)}</td>
                        <td className="px-4 py-2.5 font-bold text-slate-800">{fmtMoney(compareResult.fundB.netEndingValue)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowAfterTax")}</td>
                        <td className="px-4 py-2.5 font-semibold text-emerald-700">{fmtMoney(compareResult.fundA.afterTaxEndingValue)}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.fundB.afterTaxEndingValue)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "goal" && (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-md">
                <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
                  {t("reqMonthlySipLabel")}
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold mt-1">
                  {fmtMoney(goalResult.requiredMonthlySipNominal, 2)}{" "}
                  <span className="text-base font-normal text-emerald-100">/ {t("moShort")}</span>
                </p>
                <p className="text-xs text-emerald-100 mt-1">
                  {t("reqSipRealHint")}: <strong>{fmtMoney(goalResult.requiredMonthlySipRealGoal, 2)}/{t("moShort")}</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("inflAdjGoalLabel")}</p>
                  <p className="text-2xl font-bold text-blue-700 mt-1">{fmtMoney(goalResult.inflationAdjustedTarget)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("reqLumpSumLabel")}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{fmtMoney(goalResult.requiredLumpSumToday)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("initFvLabel")}</p>
                  <p className="text-xl font-bold text-emerald-700 mt-1">{fmtMoney(goalResult.initialFutureValue)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("goalFeeDragLabel")}</p>
                  <p className="text-xl font-bold text-rose-600 mt-1">-{fmtMoney(goalResult.projectedFeeDragNominal)}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
