"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  calculateNetWorthSnapshot,
  evaluateNetWorthBenchmark,
  projectNetWorthTrajectory,
  buildNetWorthCsv,
  NET_WORTH_PRESETS,
  NET_WORTH_CURRENCY_META,
  NetWorthCurrency,
  NetWorthRegion,
  NetWorthTab,
  NetWorthInputs,
  NetWorthPreset,
} from "@/lib/utils/netWorthEngine";

const INTL_LOCALES: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
};

interface Props {
  calcDef?: CalculatorDef;
}

export const NetWorthCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations("NetWorthCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";

  const defaultPreset = useMemo<NetWorthPreset>(() => {
    if (locale === "es") return NET_WORTH_PRESETS[1];
    if (locale === "fr") return NET_WORTH_PRESETS[2];
    if (locale === "de") return NET_WORTH_PRESETS[3];
    return NET_WORTH_PRESETS[0];
  }, [locale]);

  const [activeTab, setActiveTab] = useState<NetWorthTab>("balanceSheet");
  const [copiedLink, setCopiedLink] = useState(false);

  const [currency, setCurrency] = useState<NetWorthCurrency>(defaultPreset.inputs.currency);
  const [benchmarkRegion, setBenchmarkRegion] = useState<NetWorthRegion>(defaultPreset.inputs.benchmarkRegion);
  const [age, setAge] = useState<number>(defaultPreset.inputs.age);

  // 6 Asset Buckets
  const [cashSavings, setCashSavings] = useState<number>(defaultPreset.inputs.cashSavings);
  const [taxableInvestments, setTaxableInvestments] = useState<number>(defaultPreset.inputs.taxableInvestments);
  const [preTaxRetirement, setPreTaxRetirement] = useState<number>(defaultPreset.inputs.preTaxRetirement);
  const [taxFreeRetirement, setTaxFreeRetirement] = useState<number>(defaultPreset.inputs.taxFreeRetirement);
  const [realEstateValue, setRealEstateValue] = useState<number>(defaultPreset.inputs.realEstateValue);
  const [vehiclesOther, setVehiclesOther] = useState<number>(defaultPreset.inputs.vehiclesOther);

  // 4 Liability Buckets
  const [mortgageBalance, setMortgageBalance] = useState<number>(defaultPreset.inputs.mortgageBalance);
  const [studentLoans, setStudentLoans] = useState<number>(defaultPreset.inputs.studentLoans);
  const [autoPersonalLoans, setAutoPersonalLoans] = useState<number>(defaultPreset.inputs.autoPersonalLoans);
  const [creditCardDebt, setCreditCardDebt] = useState<number>(defaultPreset.inputs.creditCardDebt);

  // Haircut & Runway
  const [deferredTaxRatePct, setDeferredTaxRatePct] = useState<number>(defaultPreset.inputs.deferredTaxRatePct);
  const [applyHomeSellingCost, setApplyHomeSellingCost] = useState<boolean>(defaultPreset.inputs.applyHomeSellingCost);
  const [monthlyEssentialExpenses, setMonthlyEssentialExpenses] = useState<number>(
    defaultPreset.inputs.monthlyEssentialExpenses
  );

  // Mode 3 Projection
  const [monthlySavingsContribution, setMonthlySavingsContribution] = useState<number>(
    defaultPreset.inputs.monthlySavingsContribution
  );
  const [annualInvestmentReturnPct, setAnnualInvestmentReturnPct] = useState<number>(
    defaultPreset.inputs.annualInvestmentReturnPct
  );
  const [annualHomeAppreciationPct, setAnnualHomeAppreciationPct] = useState<number>(
    defaultPreset.inputs.annualHomeAppreciationPct
  );
  const [monthlyDebtPaydown, setMonthlyDebtPaydown] = useState<number>(defaultPreset.inputs.monthlyDebtPaydown);
  const [projectionYears, setProjectionYears] = useState<number>(defaultPreset.inputs.projectionYears);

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

    const cur = params.get("cur")?.toUpperCase() as NetWorthCurrency | undefined;
    if (cur && cur in NET_WORTH_CURRENCY_META) setCurrency(cur);
    const tab = params.get("tab") as NetWorthTab | null;
    if (tab === "balanceSheet" || tab === "benchmark" || tab === "projection") setActiveTab(tab);

    const a = num("age");
    if (a !== null && a >= 18 && a <= 90) setAge(Math.round(a));
    const c = num("cash");
    if (c !== null && c >= 0) setCashSavings(c);
    const inv = num("inv");
    if (inv !== null && inv >= 0) setTaxableInvestments(inv);
    const pt = num("pretax");
    if (pt !== null && pt >= 0) setPreTaxRetirement(pt);
    const tf = num("roth");
    if (tf !== null && tf >= 0) setTaxFreeRetirement(tf);
    const re = num("re");
    if (re !== null && re >= 0) setRealEstateValue(re);
    const veh = num("veh");
    if (veh !== null && veh >= 0) setVehiclesOther(veh);
    const mtg = num("mtg");
    if (mtg !== null && mtg >= 0) setMortgageBalance(mtg);
    const stu = num("stu");
    if (stu !== null && stu >= 0) setStudentLoans(stu);
    const auto = num("auto");
    if (auto !== null && auto >= 0) setAutoPersonalLoans(auto);
    const cc = num("cc");
    if (cc !== null && cc >= 0) setCreditCardDebt(cc);
  }, []);

  const inputs: NetWorthInputs = useMemo(
    () => ({
      currency,
      benchmarkRegion,
      age,
      cashSavings,
      taxableInvestments,
      preTaxRetirement,
      taxFreeRetirement,
      realEstateValue,
      vehiclesOther,
      mortgageBalance,
      studentLoans,
      autoPersonalLoans,
      creditCardDebt,
      deferredTaxRatePct,
      applyHomeSellingCost,
      monthlyEssentialExpenses,
      monthlySavingsContribution,
      annualInvestmentReturnPct,
      annualHomeAppreciationPct,
      monthlyDebtPaydown,
      projectionYears,
    }),
    [
      currency,
      benchmarkRegion,
      age,
      cashSavings,
      taxableInvestments,
      preTaxRetirement,
      taxFreeRetirement,
      realEstateValue,
      vehiclesOther,
      mortgageBalance,
      studentLoans,
      autoPersonalLoans,
      creditCardDebt,
      deferredTaxRatePct,
      applyHomeSellingCost,
      monthlyEssentialExpenses,
      monthlySavingsContribution,
      annualInvestmentReturnPct,
      annualHomeAppreciationPct,
      monthlyDebtPaydown,
      projectionYears,
    ]
  );

  const snapshot = useMemo(() => calculateNetWorthSnapshot(inputs), [inputs]);
  const benchmark = useMemo(() => evaluateNetWorthBenchmark(inputs), [inputs]);
  const projection = useMemo(() => projectNetWorthTrajectory(inputs), [inputs]);

  const sym = NET_WORTH_CURRENCY_META[currency].symbol;

  const fmtMoney = (val: number, decimals = 0) =>
    new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0);

  const fmtPct = (val: number, decimals = 1) =>
    `${new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0)}%`;

  const applyPreset = (p: NetWorthPreset) => {
    const x = p.inputs;
    setCurrency(x.currency);
    setBenchmarkRegion(x.benchmarkRegion);
    setAge(x.age);
    setCashSavings(x.cashSavings);
    setTaxableInvestments(x.taxableInvestments);
    setPreTaxRetirement(x.preTaxRetirement);
    setTaxFreeRetirement(x.taxFreeRetirement);
    setRealEstateValue(x.realEstateValue);
    setVehiclesOther(x.vehiclesOther);
    setMortgageBalance(x.mortgageBalance);
    setStudentLoans(x.studentLoans);
    setAutoPersonalLoans(x.autoPersonalLoans);
    setCreditCardDebt(x.creditCardDebt);
    setDeferredTaxRatePct(x.deferredTaxRatePct);
    setApplyHomeSellingCost(x.applyHomeSellingCost);
    setMonthlyEssentialExpenses(x.monthlyEssentialExpenses);
    setMonthlySavingsContribution(x.monthlySavingsContribution);
    setAnnualInvestmentReturnPct(x.annualInvestmentReturnPct);
    setAnnualHomeAppreciationPct(x.annualHomeAppreciationPct);
    setMonthlyDebtPaydown(x.monthlyDebtPaydown);
    setProjectionYears(x.projectionYears);
  };

  const handleReset = () => {
    applyPreset(defaultPreset);
    setActiveTab("balanceSheet");
  };

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("cur", currency);
    params.set("tab", activeTab);
    params.set("age", String(age));
    params.set("cash", String(cashSavings));
    params.set("inv", String(taxableInvestments));
    params.set("pretax", String(preTaxRetirement));
    if (taxFreeRetirement > 0) params.set("roth", String(taxFreeRetirement));
    params.set("re", String(realEstateValue));
    if (vehiclesOther > 0) params.set("veh", String(vehiclesOther));
    params.set("mtg", String(mortgageBalance));
    if (studentLoans > 0) params.set("stu", String(studentLoans));
    if (autoPersonalLoans > 0) params.set("auto", String(autoPersonalLoans));
    if (creditCardDebt > 0) params.set("cc", String(creditCardDebt));
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleExportCsv = () => {
    const csv = buildNetWorthCsv(projection, {
      year: t("colYear"),
      age: t("colAge"),
      totalAssets: t("colAssets"),
      totalLiabilities: t("colLiabilities"),
      netWorth: t("colNetWorth"),
      investableAssets: t("colInvestable"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `net-worth-${projectionYears}yr-plan.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure SVG 1: Asset Allocation Donut
  const donut = useMemo(() => {
    const raw = [
      { key: "cash", label: t("sliceCash"), value: cashSavings, color: "#0ea5e9" },
      { key: "inv", label: t("sliceTaxable"), value: taxableInvestments, color: "#10b981" },
      { key: "ret", label: t("sliceRetirement"), value: preTaxRetirement + taxFreeRetirement, color: "#6366f1" },
      { key: "re", label: t("sliceRealEstate"), value: realEstateValue, color: "#f59e0b" },
      { key: "veh", label: t("sliceVehicles"), value: vehiclesOther, color: "#64748b" },
    ].filter((s) => s.value > 0.5);

    const total = raw.reduce((acc, s) => acc + s.value, 0) || 1;
    const radius = 54;
    const circ = 2 * Math.PI * radius;
    let offset = 0;
    return {
      radius,
      circ,
      hasData: snapshot.totalAssets > 0.5,
      items: raw.map((s) => {
        const frac = s.value / total;
        const dash = frac * circ;
        const out = { ...s, pct: frac * 100, dash, offset };
        offset += dash;
        return out;
      }),
    };
  }, [cashSavings, taxableInvestments, preTaxRetirement, taxFreeRetirement, realEstateValue, vehiclesOther, snapshot.totalAssets, t]);

  // Pure SVG 2: Multi-Year Net Worth & Debt Payoff Curve
  const curveSvg = useMemo(() => {
    const w = 620;
    const h = 240;
    const padL = 68;
    const padR = 18;
    const padT = 16;
    const padB = 28;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const rows = projection.schedule;
    const n = Math.max(1, rows.length - 1);
    const minY = Math.min(0, ...rows.map((r) => r.netWorth));
    const maxY = Math.max(1000, ...rows.map((r) => Math.max(r.totalAssets, r.netWorth, r.totalLiabilities)));
    const span = Math.max(1, maxY - minY);

    const xFor = (yr: number) => padL + (yr / n) * plotW;
    const yFor = (val: number) => padT + ((maxY - val) / span) * plotH;

    const ptsAssets = rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.totalAssets).toFixed(1)}`).join(" ");
    const ptsNw = rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.netWorth).toFixed(1)}`).join(" ");
    const ptsDebt = rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.totalLiabilities).toFixed(1)}`).join(" ");
    const zeroY = yFor(0);
    const areaNw = `${xFor(0).toFixed(1)},${zeroY.toFixed(1)} ${ptsNw} ${xFor(n).toFixed(1)},${zeroY.toFixed(1)}`;

    const yTicks = [0, 0.33, 0.66, 1].map((f) => {
      const v = minY + span * f;
      const absV = Math.abs(v);
      const sign = v < -1 ? "-" : "";
      const lbl = absV >= 1_000_000 ? `${sign}${sym}${(absV / 1_000_000).toFixed(1)}M` : `${sign}${sym}${Math.round(absV / 1000)}k`;
      return { y: yFor(v), label: lbl };
    });

    const step = n <= 10 ? 2 : 5;
    const xTicks: { x: number; yr: number; age: number }[] = [];
    for (let yr = 0; yr <= n; yr += step) xTicks.push({ x: xFor(yr), yr, age: rows[yr].age });
    if (xTicks[xTicks.length - 1]?.yr !== n) xTicks.push({ x: xFor(n), yr: n, age: rows[n].age });

    return { w, h, padL, padR, ptsAssets, ptsNw, ptsDebt, areaNw, yTicks, xTicks };
  }, [projection.schedule, sym]);

  const cohortLabel = (id: string) => {
    if (id === "under35") return t("cohortUnder35");
    if (id === "age35_44") return "35–44";
    if (id === "age45_54") return "45–54";
    if (id === "age55_64") return "55–64";
    if (id === "age65_74") return "65–74";
    return t("cohort75Plus");
  };

  return (
    <div className="space-y-6">
      {/* Top Control Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {t("badge")}
            </span>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1" role="group" aria-label={t("currencyLabel")}>
              {(Object.keys(NET_WORTH_CURRENCY_META) as NetWorthCurrency[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`px-2 py-1 rounded-md text-xs font-semibold transition-colors ${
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
          {NET_WORTH_PRESETS.map((p) => {
            const key =
              p.id === "usHousehold38"
                ? "presetUs38"
                : p.id === "esHogar38"
                ? "presetEs38"
                : p.id === "frFoyer38"
                ? "presetFr38"
                : "presetDe38";
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className="px-2.5 py-1 text-xs font-medium rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
              >
                {t(key)}
              </button>
            );
          })}
        </div>

        {/* 3-Mode Tab Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              { id: "balanceSheet", label: t("tabBalanceSheet") },
              { id: "benchmark", label: t("tabBenchmark") },
              { id: "projection", label: t("tabProjection") },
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
        {/* Left Inputs Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
          {/* Assets */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700">{t("sectionAssets")}</h3>
              <span className="text-xs font-bold text-slate-700">{fmtMoney(snapshot.totalAssets)}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("cashSavingsLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={cashSavings}
                    onChange={(e) => setCashSavings(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("taxableInvLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={2500}
                    value={taxableInvestments}
                    onChange={(e) => setTaxableInvestments(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("preTaxRetLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={preTaxRetirement}
                    onChange={(e) => setPreTaxRetirement(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("taxFreeRetLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={2500}
                    value={taxFreeRetirement}
                    onChange={(e) => setTaxFreeRetirement(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("realEstateLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={realEstateValue}
                    onChange={(e) => setRealEstateValue(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("vehiclesOtherLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={vehiclesOther}
                    onChange={(e) => setVehiclesOther(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Liabilities */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">{t("sectionLiabilities")}</h3>
              <span className="text-xs font-bold text-rose-700">{fmtMoney(snapshot.totalLiabilities)}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("mortgageLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={mortgageBalance}
                    onChange={(e) => setMortgageBalance(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-rose-200 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("studentLoansLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={studentLoans}
                    onChange={(e) => setStudentLoans(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-rose-200 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("autoLoansLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={autoPersonalLoans}
                    onChange={(e) => setAutoPersonalLoans(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-rose-200 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("creditCardLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={creditCardDebt}
                    onChange={(e) => setCreditCardDebt(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-rose-200 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Age, Tax Haircut & Monthly Expenses */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("sectionPlanning")}</h3>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">{t("ageLabel")}</label>
                <input
                  type="number"
                  min={18}
                  max={90}
                  value={age}
                  onChange={(e) => setAge(Math.min(90, Math.max(18, Math.round(Number(e.target.value) || 38))))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">{t("deferredTaxLabel")}</label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  step={1}
                  value={deferredTaxRatePct}
                  onChange={(e) => setDeferredTaxRatePct(Math.min(60, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">{t("monthlyExpLabel")}</label>
                <input
                  type="number"
                  min={0}
                  step={250}
                  value={monthlyEssentialExpenses}
                  onChange={(e) => setMonthlyEssentialExpenses(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <input
                type="checkbox"
                checked={applyHomeSellingCost}
                onChange={(e) => setApplyHomeSellingCost(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span className="text-xs">
                <strong className="block text-slate-800">{t("homeHaircutToggle")}</strong>
                <span className="text-slate-500">{t("homeHaircutHint")}</span>
              </span>
            </label>
          </div>

          {/* Projection Controls when Tab 3 Active */}
          {activeTab === "projection" && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">{t("sectionProjection")}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("monthlySaveLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={monthlySavingsContribution}
                    onChange={(e) => setMonthlySavingsContribution(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("monthlyDebtPayLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={monthlyDebtPaydown}
                    onChange={(e) => setMonthlyDebtPaydown(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("invReturnLabel")}</label>
                  <input
                    type="number"
                    min={-10}
                    max={20}
                    step={0.5}
                    value={annualInvestmentReturnPct}
                    onChange={(e) => setAnnualInvestmentReturnPct(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("horizonYearsLabel")}</label>
                  <input
                    type="number"
                    min={5}
                    max={30}
                    step={1}
                    value={projectionYears}
                    onChange={(e) => setProjectionYears(Math.min(30, Math.max(5, Math.round(Number(e.target.value) || 15))))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Results Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Hero Net Worth Card */}
          <div
            className={`rounded-2xl p-5 shadow-md text-white ${
              snapshot.netWorth >= 0
                ? "bg-gradient-to-br from-emerald-600 to-teal-700"
                : "bg-gradient-to-br from-rose-600 to-red-700"
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-white/85 font-semibold">{t("heroNetWorthLabel")}</p>
                <p className="text-3xl sm:text-4xl font-extrabold mt-1">{fmtMoney(snapshot.netWorth)}</p>
                <p className="text-xs text-white/85 mt-1">
                  {t("afterTaxSpendableNote")}: <strong>{fmtMoney(snapshot.afterTaxSpendableNetWorth)}</strong>
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/80">{t("debtToAssetLabel")}</p>
                <p className="text-2xl font-bold">{fmtPct(snapshot.debtToAssetRatioPct)}</p>
                <p className="text-[11px] text-white/80">
                  {t("equityRatioShort")}: {fmtPct(snapshot.equityRatioPct)}
                </p>
              </div>
            </div>
          </div>

          {activeTab === "balanceSheet" && (
            <>
              {/* 4 KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiLiquidNw")}</p>
                  <p className={`text-lg font-bold mt-0.5 ${snapshot.liquidNetWorth >= 0 ? "text-blue-700" : "text-rose-600"}`}>
                    {fmtMoney(snapshot.liquidNetWorth)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiHomeEquity")}</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{fmtMoney(snapshot.homeEquity)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiCashRunway")}</p>
                  <p className="text-lg font-bold text-emerald-700 mt-0.5">
                    {snapshot.emergencyRunwayMonths.toFixed(1)} {t("monthsShort")}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiSafe4Pct")}</p>
                  <p className="text-lg font-bold text-indigo-700 mt-0.5">
                    {fmtMoney(snapshot.safeWithdrawalAnnual4Pct)}/{t("yrShort")}
                  </p>
                </div>
              </div>

              {/* Pure SVG 1: Asset Allocation Donut */}
              {donut.hasData && (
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
                      <text x="75" y="79" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
                        {fmtPct(snapshot.equityRatioPct, 0)}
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
              )}

              {/* Balance Sheet Summary & FIRE Progress */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">{t("fireSectionTitle")}</h3>
                  <span className="text-xs font-bold text-emerald-700">{fmtPct(snapshot.fireProgressPct, 1)}</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, snapshot.fireProgressPct))}%` }}
                  />
                </div>
                <div className="flex flex-wrap justify-between text-xs text-slate-500">
                  <span>{t("fireTargetLabel")}: {fmtMoney(snapshot.fireTarget25x)}</span>
                  <span>{t("embeddedTaxLabel")}: -{fmtMoney(snapshot.embeddedRetirementTax + snapshot.homeSellingHaircut)}</span>
                </div>
              </div>
            </>
          )}

          {activeTab === "benchmark" && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-800">{t("benchHeadline")}</h3>
                  <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setBenchmarkRegion("US_SCF")}
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        benchmarkRegion === "US_SCF" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                      }`}
                    >
                      {t("regionUsScf")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setBenchmarkRegion("EU_PHF")}
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        benchmarkRegion === "EU_PHF" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                      }`}
                    >
                      {t("regionEuPhf")}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                    <p className="text-[11px] font-semibold text-emerald-800">{t("benchPercentileLabel")}</p>
                    <p className="text-3xl font-extrabold text-emerald-900 mt-0.5">
                      P{benchmark.estimatedPercentile}
                    </p>
                    <p className="text-[11px] text-emerald-700">{t("benchAgeGroup")}: {cohortLabel(benchmark.cohort.id)}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-[11px] font-semibold text-slate-500">{t("benchMedianLabel")}</p>
                    <p className="text-xl font-bold text-slate-900 mt-0.5">{fmtMoney(benchmark.cohort.median)}</p>
                    <p className="text-xs text-slate-600">{benchmark.multipleOfMedian.toFixed(2)}x {t("ofMedianShort")}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-[11px] font-semibold text-slate-500">{t("benchMeanLabel")}</p>
                    <p className="text-xl font-bold text-slate-900 mt-0.5">{fmtMoney(benchmark.cohort.mean)}</p>
                    <p className="text-xs text-slate-600">P90: {fmtMoney(benchmark.cohort.p90)}</p>
                  </div>
                </div>
              </div>

              {/* Cohort Reference Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">{t("colCohort")}</th>
                        <th className="px-4 py-2.5 font-semibold">P25</th>
                        <th className="px-4 py-2.5 font-semibold">{t("colMedian")}</th>
                        <th className="px-4 py-2.5 font-semibold">{t("colMean")}</th>
                        <th className="px-4 py-2.5 font-semibold">P90</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {benchmark.allCohorts.map((c) => (
                        <tr
                          key={c.id}
                          className={c.id === benchmark.cohort.id ? "bg-emerald-50/70 font-semibold" : ""}
                        >
                          <td className="px-4 py-2.5 text-slate-900">{cohortLabel(c.id)}</td>
                          <td className="px-4 py-2.5">{fmtMoney(c.p25)}</td>
                          <td className="px-4 py-2.5 text-emerald-700 font-bold">{fmtMoney(c.median)}</td>
                          <td className="px-4 py-2.5">{fmtMoney(c.mean)}</td>
                          <td className="px-4 py-2.5">{fmtMoney(c.p90)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "projection" && (
            <>
              {/* Projection Milestones */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">
                    {t("projEndNwLabel")} ({projection.years} {t("yrShort")})
                  </p>
                  <p className="text-2xl font-extrabold text-emerald-700 mt-0.5">{fmtMoney(projection.endingNetWorth)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("projDebtFreeLabel")}</p>
                  <p className="text-2xl font-extrabold text-blue-700 mt-0.5">
                    {projection.debtFreeAge !== null ? `${t("ageShort")} ${projection.debtFreeAge}` : "—"}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("projMillionaireLabel")}</p>
                  <p className="text-2xl font-extrabold text-indigo-700 mt-0.5">
                    {projection.millionaireAge !== null ? `${t("ageShort")} ${projection.millionaireAge}` : "—"}
                  </p>
                </div>
              </div>

              {/* Pure SVG 2: Multi-Year Net Worth Growth Curve */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-800">{t("projChartTitle")}</h3>
                  <div className="flex flex-wrap gap-3 text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <span className="w-3 h-1 rounded bg-slate-400 inline-block" />
                      {t("colAssets")}
                    </span>
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <span className="w-3 h-1 rounded bg-emerald-600 inline-block" />
                      {t("colNetWorth")}
                    </span>
                    <span className="flex items-center gap-1.5 text-rose-600">
                      <span className="w-3 h-1 rounded bg-rose-500 inline-block" />
                      {t("colLiabilities")}
                    </span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${curveSvg.w} ${curveSvg.h}`} className="w-full h-auto" role="img" aria-label={t("projChartTitle")}>
                  {curveSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line x1={curveSvg.padL} y1={tk.y} x2={curveSvg.w - curveSvg.padR} y2={tk.y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x={curveSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 text-[10px]">
                        {tk.label}
                      </text>
                    </g>
                  ))}
                  <polygon points={curveSvg.areaNw} fill="#10b981" fillOpacity="0.14" />
                  <polyline fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" points={curveSvg.ptsAssets} />
                  <polyline fill="none" stroke="#059669" strokeWidth="3" points={curveSvg.ptsNw} />
                  <polyline fill="none" stroke="#e11d48" strokeWidth="2" points={curveSvg.ptsDebt} />
                  {curveSvg.xTicks.map((tk) => (
                    <text key={tk.yr} x={tk.x} y={curveSvg.h - 6} textAnchor="middle" className="fill-slate-500 text-[10px]">
                      {tk.age}
                    </text>
                  ))}
                </svg>
              </div>

              {/* Yearly Table + CSV */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">{t("projTableTitle")}</h3>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    {t("exportCsv")}
                  </button>
                </div>
                <div className="overflow-x-auto max-h-[320px] overflow-y-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] sticky top-0 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 font-semibold">{t("colYear")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colAge")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colAssets")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colLiabilities")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colNetWorth")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colInvestable")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {projection.schedule.map((r) => (
                        <tr key={r.year} className="hover:bg-slate-50">
                          <td className="px-3 py-2 font-semibold text-slate-800">{r.year}</td>
                          <td className="px-3 py-2">{r.age}</td>
                          <td className="px-3 py-2">{fmtMoney(r.totalAssets)}</td>
                          <td className="px-3 py-2 text-rose-600">{fmtMoney(r.totalLiabilities)}</td>
                          <td className="px-3 py-2 font-bold text-emerald-700">{fmtMoney(r.netWorth)}</td>
                          <td className="px-3 py-2 text-blue-700">{fmtMoney(r.investableAssets)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
