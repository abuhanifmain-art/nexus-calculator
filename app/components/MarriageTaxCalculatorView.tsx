"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  calculateMarriageTax,
  buildIncomeSplitCurve,
  buildMarriageStrategy,
  buildMarriageTaxCsv,
  MARRIAGE_TAX_PRESETS,
  COUNTRY_CURRENCY,
  MarriageTaxCountry,
  MarriageTaxTab,
  MarriageDeductionMode,
  MarriageTaxInputs,
  MarriageTaxPreset,
} from "@/lib/utils/marriageTaxEngine";

const INTL_LOCALES: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
};

interface Props {
  calcDef?: CalculatorDef;
}

export const MarriageTaxCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations("MarriageTaxCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";

  const defaultPreset = useMemo<MarriageTaxPreset>(() => {
    if (locale === "es") return MARRIAGE_TAX_PRESETS[2]; // esDualIrpf
    if (locale === "fr") return MARRIAGE_TAX_PRESETS[3]; // frAsymmetric
    if (locale === "de") return MARRIAGE_TAX_PRESETS[5]; // deSplitting
    return MARRIAGE_TAX_PRESETS[0]; // usHighDual
  }, [locale]);

  const [country, setCountry] = useState<MarriageTaxCountry>(defaultPreset.country);
  const [activeTab, setActiveTab] = useState<MarriageTaxTab>("compare");
  const [copiedLink, setCopiedLink] = useState(false);

  const [partner1Income, setPartner1Income] = useState<number>(defaultPreset.partner1Income);
  const [partner2Income, setPartner2Income] = useState<number>(defaultPreset.partner2Income);
  const [partner1PreTax, setPartner1PreTax] = useState<number>(defaultPreset.partner1PreTax);
  const [partner2PreTax, setPartner2PreTax] = useState<number>(defaultPreset.partner2PreTax);
  const [dependentChildren, setDependentChildren] = useState<number>(defaultPreset.dependentChildren);
  const [deductionMode, setDeductionMode] = useState<MarriageDeductionMode>(defaultPreset.deductionMode);
  const [partner1ItemizedOther, setPartner1ItemizedOther] = useState<number>(defaultPreset.partner1ItemizedOther);
  const [partner2ItemizedOther, setPartner2ItemizedOther] = useState<number>(defaultPreset.partner2ItemizedOther);
  const [partner1Salt, setPartner1Salt] = useState<number>(defaultPreset.partner1Salt);
  const [partner2Salt, setPartner2Salt] = useState<number>(defaultPreset.partner2Salt);
  const [usSaltCap, setUsSaltCap] = useState<10000 | 40000>(defaultPreset.usSaltCap);
  const [investmentIncomeTotal, setInvestmentIncomeTotal] = useState<number>(defaultPreset.investmentIncomeTotal);
  const [stateLocalRatePct, setStateLocalRatePct] = useState<number>(defaultPreset.stateLocalRatePct);
  const [includeSocialDeductions, setIncludeSocialDeductions] = useState<boolean>(
    defaultPreset.includeSocialDeductions
  );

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

    const c = params.get("c")?.toUpperCase() as MarriageTaxCountry | undefined;
    if (c && c in COUNTRY_CURRENCY) setCountry(c);
    const tab = params.get("tab") as MarriageTaxTab | null;
    if (tab === "compare" || tab === "split" || tab === "optimize") setActiveTab(tab);

    const p1 = num("p1");
    if (p1 !== null && p1 >= 0) setPartner1Income(p1);
    const p2 = num("p2");
    if (p2 !== null && p2 >= 0) setPartner2Income(p2);
    const pre1 = num("pre1");
    if (pre1 !== null && pre1 >= 0) setPartner1PreTax(pre1);
    const pre2 = num("pre2");
    if (pre2 !== null && pre2 >= 0) setPartner2PreTax(pre2);
    const kids = num("kids");
    if (kids !== null && kids >= 0 && kids <= 6) setDependentChildren(Math.round(kids));
    const st = num("st");
    if (st !== null && st >= 0 && st <= 25) setStateLocalRatePct(st);
    const ded = params.get("ded");
    if (ded === "standard" || ded === "itemized") setDeductionMode(ded);
    const cap = num("cap");
    if (cap === 10000 || cap === 40000) setUsSaltCap(cap);
  }, []);

  const inputs: MarriageTaxInputs = useMemo(
    () => ({
      country,
      partner1Income,
      partner2Income,
      partner1PreTax,
      partner2PreTax,
      dependentChildren,
      deductionMode,
      partner1ItemizedOther,
      partner2ItemizedOther,
      partner1Salt,
      partner2Salt,
      usSaltCap,
      investmentIncomeTotal,
      stateLocalRatePct,
      includeSocialDeductions,
    }),
    [
      country,
      partner1Income,
      partner2Income,
      partner1PreTax,
      partner2PreTax,
      dependentChildren,
      deductionMode,
      partner1ItemizedOther,
      partner2ItemizedOther,
      partner1Salt,
      partner2Salt,
      usSaltCap,
      investmentIncomeTotal,
      stateLocalRatePct,
      includeSocialDeductions,
    ]
  );

  const result = useMemo(() => calculateMarriageTax(inputs), [inputs]);
  const splitCurve = useMemo(() => buildIncomeSplitCurve(inputs), [inputs]);
  const strategy = useMemo(() => buildMarriageStrategy(inputs), [inputs]);

  const meta = COUNTRY_CURRENCY[country];

  const fmtMoney = (val: number, decimals = 0) =>
    new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency: meta.currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0);

  const fmtSignedMoney = (val: number) => {
    const abs = fmtMoney(Math.abs(val));
    if (val > 0.5) return `+${abs}`;
    if (val < -0.5) return `-${abs}`;
    return abs;
  };

  const fmtPct = (val: number, decimals = 1) =>
    `${new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0)}%`;

  const applyPreset = (p: MarriageTaxPreset) => {
    setCountry(p.country);
    setPartner1Income(p.partner1Income);
    setPartner2Income(p.partner2Income);
    setPartner1PreTax(p.partner1PreTax);
    setPartner2PreTax(p.partner2PreTax);
    setDependentChildren(p.dependentChildren);
    setDeductionMode(p.deductionMode);
    setPartner1ItemizedOther(p.partner1ItemizedOther);
    setPartner2ItemizedOther(p.partner2ItemizedOther);
    setPartner1Salt(p.partner1Salt);
    setPartner2Salt(p.partner2Salt);
    setUsSaltCap(p.usSaltCap);
    setInvestmentIncomeTotal(p.investmentIncomeTotal);
    setStateLocalRatePct(p.stateLocalRatePct);
    setIncludeSocialDeductions(p.includeSocialDeductions);
  };

  const handleCountrySwitch = (nextCountry: MarriageTaxCountry) => {
    const match =
      MARRIAGE_TAX_PRESETS.find((p) => p.country === nextCountry) || MARRIAGE_TAX_PRESETS[0];
    applyPreset(match);
  };

  const handleReset = () => {
    applyPreset(defaultPreset);
    setActiveTab("compare");
  };

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("c", country);
    params.set("tab", activeTab);
    params.set("p1", String(partner1Income));
    params.set("p2", String(partner2Income));
    if (partner1PreTax > 0) params.set("pre1", String(partner1PreTax));
    if (partner2PreTax > 0) params.set("pre2", String(partner2PreTax));
    if (dependentChildren > 0) params.set("kids", String(dependentChildren));
    if (stateLocalRatePct > 0) params.set("st", String(stateLocalRatePct));
    if (country === "US") {
      params.set("ded", deductionMode);
      params.set("cap", String(usSaltCap));
    }
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleExportCsv = () => {
    const csv = buildMarriageTaxCsv(splitCurve, {
      splitLabel: t("colSplit"),
      partner1Income: t("colP1Inc"),
      partner2Income: t("colP2Inc"),
      singleCombinedTax: t("colSingleTaxTotal"),
      marriedJointTax: t("colJointTaxTotal"),
      difference: t("colNetDiff"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `marriage-tax-${country.toLowerCase()}-2026.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure SVG 1: Side-by-Side Tax Burden Comparison Bars
  const barSvg = useMemo(() => {
    const maxVal = Math.max(
      1,
      result.combinedSingleTax,
      result.marriedJointTax,
      result.marriedSeparateTax
    );
    const rows = [
      { key: "single", label: t("barSingle"), value: result.combinedSingleTax, fillClass: "fill-slate-600 dark:fill-slate-400" },
      {
        key: "joint",
        label: t("barJoint"),
        value: result.marriedJointTax,
        fillClass:
          result.status === "bonus"
            ? "fill-emerald-600 dark:fill-emerald-400"
            : result.status === "penalty"
            ? "fill-rose-600 dark:fill-rose-400"
            : "fill-blue-600 dark:fill-blue-400",
      },
      { key: "separate", label: t("barSeparate"), value: result.marriedSeparateTax, fillClass: "fill-indigo-500 dark:fill-indigo-400" },
    ];
    return { maxVal, rows };
  }, [result, t]);

  // Pure SVG 2: Income Split Sensitivity Curve (100/0 -> 50/50)
  const splitSvg = useMemo(() => {
    const w = 600;
    const h = 230;
    const padL = 68;
    const padR = 20;
    const padT = 22;
    const padB = 30;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxAbs = Math.max(100, ...splitCurve.map((p) => Math.abs(p.difference)));
    const yMin = -maxAbs * 1.15;
    const yMax = maxAbs * 1.15;
    const yFor = (val: number) => padT + ((yMax - val) / (yMax - yMin)) * plotH;
    const xFor = (idx: number) =>
      padL + (splitCurve.length > 1 ? (idx / (splitCurve.length - 1)) * plotW : plotW / 2);

    const zeroY = yFor(0);
    const pts = splitCurve.map((p, i) => ({
      x: xFor(i),
      y: yFor(p.difference),
      label: `${p.partner1SharePct}/${100 - p.partner1SharePct}`,
      diff: p.difference,
    }));
    const polyline = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const yTicks = [yMax, 0, yMin].map((v) => ({
      y: yFor(v),
      label:
        Math.abs(v) < 1
          ? `${meta.symbol}0`
          : `${v > 0 ? "+" : "-"}${meta.symbol}${Math.round(Math.abs(v) / 1000 * 10) / 10}k`,
    }));

    return { w, h, padL, padR, zeroY, pts, polyline, yTicks };
  }, [splitCurve, meta.symbol]);

  const surtaxDriverLabel =
    country === "US"
      ? t("driverSurtaxUs")
      : country === "FR"
      ? t("driverDecoteFr")
      : t("driverSoliDe");

  const stateDriverLabel = country === "DE" ? t("driverChurchDe") : t("driverStateUs");

  return (
    <div className="space-y-6">
      {/* Top Control Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {t("badge")}
            </span>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1" role="group" aria-label={t("countryLabel")}>
              {(
                [
                  { code: "US", label: t("countryUs") },
                  { code: "ES", label: t("countryEs") },
                  { code: "FR", label: t("countryFr") },
                  { code: "DE", label: t("countryDe") },
                ] as const
              ).map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => handleCountrySwitch(c.code)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    country === c.code
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {c.label}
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

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 mr-1">
            {t("presetsLabel")}:
          </span>
          {MARRIAGE_TAX_PRESETS.map((p) => {
            const key =
              p.id === "usHighDual"
                ? "presetUsHighDual"
                : p.id === "usSingleEarner"
                ? "presetUsSingleEarner"
                : p.id === "esDualIrpf"
                ? "presetEsDualIrpf"
                : p.id === "frAsymmetric"
                ? "presetFrAsymmetric"
                : p.id === "frModestDecote"
                ? "presetFrModestDecote"
                : "presetDeSplitting";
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
              { id: "compare", label: t("tabCompare") },
              { id: "split", label: t("tabSplit") },
              { id: "optimize", label: t("tabOptimize") },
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
          {/* Partner Incomes & Pre-Tax */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("sectionIncomes")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("partner1Income")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{meta.symbol}</span>
                  <input
                    type="number"
                    min={0}
                    step={2500}
                    value={partner1Income}
                    onChange={(e) => setPartner1Income(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("partner2Income")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{meta.symbol}</span>
                  <input
                    type="number"
                    min={0}
                    step={2500}
                    value={partner2Income}
                    onChange={(e) => setPartner2Income(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("partner1PreTax")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{meta.symbol}</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={partner1PreTax}
                    onChange={(e) => setPartner1PreTax(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("partner2PreTax")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{meta.symbol}</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={partner2PreTax}
                    onChange={(e) => setPartner2PreTax(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("childrenLabel")}</label>
                <input
                  type="number"
                  min={0}
                  max={6}
                  step={1}
                  value={dependentChildren}
                  onChange={(e) => setDependentChildren(Math.min(6, Math.max(0, Math.round(Number(e.target.value) || 0))))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>

              {(country === "US" || country === "DE") && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {country === "DE" ? t("churchTaxDeLabel") : t("stateRateUsLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step={country === "DE" ? 1 : 0.5}
                    value={stateLocalRatePct}
                    onChange={(e) => setStateLocalRatePct(Math.min(25, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Country-Specific Deductions / Rules */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("sectionDeductions")}</h3>

            {country === "US" ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeductionMode("standard")}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
                      deductionMode === "standard"
                        ? "bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-600 dark:border-emerald-500"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {t("deductionStandard")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeductionMode("itemized")}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
                      deductionMode === "itemized"
                        ? "bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-600 dark:border-emerald-500"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {t("deductionItemized")}
                  </button>
                </div>

                {deductionMode === "itemized" && (
                  <div className="space-y-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">{t("partner1OtherDed")}</label>
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          value={partner1ItemizedOther}
                          onChange={(e) => setPartner1ItemizedOther(Math.max(0, Number(e.target.value) || 0))}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">{t("partner2OtherDed")}</label>
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          value={partner2ItemizedOther}
                          onChange={(e) => setPartner2ItemizedOther(Math.max(0, Number(e.target.value) || 0))}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 bg-white"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">{t("partner1Salt")}</label>
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          value={partner1Salt}
                          onChange={(e) => setPartner1Salt(Math.max(0, Number(e.target.value) || 0))}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">{t("partner2Salt")}</label>
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          value={partner2Salt}
                          onChange={(e) => setPartner2Salt(Math.max(0, Number(e.target.value) || 0))}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 bg-white"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-600">{t("saltCapLabel")}</span>
                      <div className="inline-flex rounded-lg bg-slate-200 p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setUsSaltCap(10000)}
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            usSaltCap === 10000 ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                          }`}
                        >
                          $10k
                        </button>
                        <button
                          type="button"
                          onClick={() => setUsSaltCap(40000)}
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            usSaltCap === 40000 ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                          }`}
                        >
                          $40k
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("investmentIncomeLabel")}</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                    <input
                      type="number"
                      min={0}
                      step={2500}
                      value={investmentIncomeTotal}
                      onChange={(e) => setInvestmentIncomeTotal(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                    />
                  </div>
                </div>
              </>
            ) : (
              <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl bg-slate-50 border border-slate-200">
                <input
                  type="checkbox"
                  checked={includeSocialDeductions}
                  onChange={(e) => setIncludeSocialDeductions(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs">
                  <strong className="block text-slate-800">{t("socialDedToggle")}</strong>
                  <span className="text-slate-500">{t("socialDedHint")}</span>
                </span>
              </label>
            )}
          </div>
        </div>

        {/* Right Results Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Hero Outcome Banner */}
          <div
            className={`rounded-2xl p-5 shadow-md text-white ${
              result.status === "bonus"
                ? "bg-gradient-to-br from-emerald-600 to-teal-700"
                : result.status === "penalty"
                ? "bg-gradient-to-br from-rose-600 to-red-700"
                : "bg-gradient-to-br from-slate-700 to-slate-800"
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-white/85 font-semibold">
                  {result.status === "bonus"
                    ? t("heroBonus")
                    : result.status === "penalty"
                    ? t("heroPenalty")
                    : t("heroNeutral")}
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold mt-1">
                  {fmtMoney(result.absoluteDifference)}{" "}
                  <span className="text-base font-normal text-white/80">/ {t("perYear")}</span>
                </p>
                <p className="text-xs text-white/85 mt-1">
                  {result.status === "bonus"
                    ? t("heroBonusNote")
                    : result.status === "penalty"
                    ? t("heroPenaltyNote")
                    : t("heroNeutralNote")}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/80">{t("perMonth")}</p>
                <p className="text-xl font-bold">{fmtMoney(result.monthlyDifference)}</p>
              </div>
            </div>
          </div>

          {activeTab === "compare" && (
            <>
              {/* 4 KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiCombinedIncome")}</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{fmtMoney(result.combinedGrossIncome)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiSingleTotal")}</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{fmtMoney(result.combinedSingleTax)}</p>
                  <p className="text-[11px] text-slate-500">{fmtPct(result.singleEffectiveRatePct)} {t("effRateShort")}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiJointTotal")}</p>
                  <p className="text-lg font-bold text-emerald-700 mt-0.5">{fmtMoney(result.marriedJointTax)}</p>
                  <p className="text-[11px] text-slate-500">{fmtPct(result.jointEffectiveRatePct)} {t("effRateShort")}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiSeparateTotal")}</p>
                  <p className="text-lg font-bold text-indigo-700 mt-0.5">{fmtMoney(result.marriedSeparateTax)}</p>
                  <p className="text-[11px] text-slate-500">{fmtPct(result.separateEffectiveRatePct)} {t("effRateShort")}</p>
                </div>
              </div>

              {/* Pure SVG 1: Filing Comparison Bar Chart */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-3">{t("barChartTitle")}</h3>
                <svg viewBox="0 0 580 132" className="w-full h-auto" role="img" aria-label={t("barChartTitle")}>
                  {barSvg.rows.map((row, idx) => {
                    const y = 12 + idx * 40;
                    const barW = Math.max(4, (row.value / barSvg.maxVal) * 330);
                    return (
                      <g key={row.key}>
                        <text x="0" y={y + 16} className="fill-slate-700 text-[12px] font-semibold">
                          {row.label}
                        </text>
                        <rect x="145" y={y} width={barW} height="24" rx="6" className={row.fillClass} />
                        <text x={153 + barW} y={y + 16} className="fill-slate-900 text-[12px] font-bold">
                          {fmtMoney(row.value)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Tax Drivers Breakdown */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2.5">
                <h3 className="text-sm font-bold text-slate-800">{t("driversTitle")}</h3>
                <div className="divide-y divide-slate-100 text-sm">
                  <div className="py-2 flex justify-between">
                    <span className="text-slate-600">{t("driverBrackets")}</span>
                    <span className={`font-semibold ${result.drivers.bracketAndDeductionDiff <= 0 ? "text-emerald-700" : "text-rose-600"}`}>
                      {fmtSignedMoney(result.drivers.bracketAndDeductionDiff)}
                    </span>
                  </div>
                  {(country === "US" || country === "FR" || country === "DE") && (
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-600">{surtaxDriverLabel}</span>
                      <span className={`font-semibold ${result.drivers.surtaxOrDecoteDiff <= 0 ? "text-emerald-700" : "text-rose-600"}`}>
                        {fmtSignedMoney(result.drivers.surtaxOrDecoteDiff)}
                      </span>
                    </div>
                  )}
                  {(country === "US" || country === "DE") && (
                    <div className="py-2 flex justify-between">
                      <span className="text-slate-600">{stateDriverLabel}</span>
                      <span className={`font-semibold ${result.drivers.stateOrChurchDiff <= 0 ? "text-emerald-700" : "text-rose-600"}`}>
                        {fmtSignedMoney(result.drivers.stateOrChurchDiff)}
                      </span>
                    </div>
                  )}
                  <div className="py-2.5 flex justify-between font-bold text-slate-900">
                    <span>{t("driverNetImpact")}</span>
                    <span className={result.marriageDifference <= 0 ? "text-emerald-700" : "text-rose-600"}>
                      {fmtSignedMoney(result.marriageDifference)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Partner & Household Breakdown Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-3.5 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-800">{t("partnerSummaryTitle")}</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">{t("colPartner")}</th>
                        <th className="px-4 py-2.5 font-semibold">{t("colTaxable")}</th>
                        <th className="px-4 py-2.5 font-semibold">{t("colSingleTax")}</th>
                        <th className="px-4 py-2.5 font-semibold">{t("colMarginal")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-800">{t("partner1Name")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(result.partner1TaxableIncome)}</td>
                        <td className="px-4 py-2.5 font-semibold">{fmtMoney(result.partner1SingleTax)}</td>
                        <td className="px-4 py-2.5">{fmtPct(result.partner1MarginalRatePct)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-800">{t("partner2Name")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(result.partner2TaxableIncome)}</td>
                        <td className="px-4 py-2.5 font-semibold">{fmtMoney(result.partner2SingleTax)}</td>
                        <td className="px-4 py-2.5">{fmtPct(result.partner2MarginalRatePct)}</td>
                      </tr>
                      <tr className="bg-slate-50/70 font-semibold">
                        <td className="px-4 py-2.5 text-slate-900">{t("jointHouseholdName")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(result.jointTaxableIncome)}</td>
                        <td className="px-4 py-2.5 text-emerald-700">{fmtMoney(result.marriedJointTax)}</td>
                        <td className="px-4 py-2.5">{fmtPct(result.jointMarginalRatePct)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "split" && (
            <>
              {/* Pure SVG 2: Income Split Sensitivity Curve */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">{t("splitChartTitle")}</h3>
                    <p className="text-xs text-slate-500">{t("splitChartSubtitle")}</p>
                  </div>
                  <div className="flex gap-3 text-xs font-medium">
                    <span className="flex items-center gap-1 text-emerald-700">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                      {t("splitLegendBonus")}
                    </span>
                    <span className="flex items-center gap-1 text-rose-600">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" />
                      {t("splitLegendPenalty")}
                    </span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${splitSvg.w} ${splitSvg.h}`} className="w-full h-auto" role="img" aria-label={t("splitChartTitle")}>
                  {splitSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line
                        x1={splitSvg.padL}
                        y1={tk.y}
                        x2={splitSvg.w - splitSvg.padR}
                        y2={tk.y}
                        stroke="currentColor"
                        className={Math.abs(tk.y - splitSvg.zeroY) < 1 ? "text-slate-500 dark:text-slate-400" : "text-slate-200 dark:text-slate-700"}
                        strokeDasharray={Math.abs(tk.y - splitSvg.zeroY) < 1 ? undefined : "3 3"}
                      />
                      <text x={splitSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 text-[10px]">
                        {tk.label}
                      </text>
                    </g>
                  ))}
                  <polyline fill="none" stroke="currentColor" className="text-slate-900 dark:text-slate-100" strokeWidth="2.5" points={splitSvg.polyline} />
                  {splitSvg.pts.map((p) => (
                    <g key={p.label}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="5"
                        className={p.diff <= 0 ? "fill-emerald-600 dark:fill-emerald-400 stroke-white dark:stroke-slate-900" : "fill-rose-600 dark:fill-rose-400 stroke-white dark:stroke-slate-900"}
                        strokeWidth="1.5"
                      />
                      <text x={p.x} y={splitSvg.h - 8} textAnchor="middle" className="fill-slate-600 text-[10px] font-medium">
                        {p.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>

              {/* Split Table + CSV */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">{t("splitTableTitle")}</h3>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    {t("exportCsv")}
                  </button>
                </div>
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 font-semibold">{t("colSplit")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colP1Inc")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colP2Inc")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colSingleTaxTotal")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colJointTaxTotal")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colNetDiff")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {splitCurve.map((row) => (
                        <tr key={row.partner1SharePct} className="hover:bg-slate-50">
                          <td className="px-3 py-2 font-semibold text-slate-800">
                            {row.partner1SharePct}% / {100 - row.partner1SharePct}%
                          </td>
                          <td className="px-3 py-2">{fmtMoney(row.partner1Income)}</td>
                          <td className="px-3 py-2">{fmtMoney(row.partner2Income)}</td>
                          <td className="px-3 py-2">{fmtMoney(row.combinedSingleTax)}</td>
                          <td className="px-3 py-2">{fmtMoney(row.marriedJointTax)}</td>
                          <td className={`px-3 py-2 font-bold ${row.difference <= 0 ? "text-emerald-700" : "text-rose-600"}`}>
                            {fmtSignedMoney(row.difference)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "optimize" && (
            <div className="space-y-4">
              {/* Optimal Filing Recommendation */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("optHeadlineTitle")}</p>
                <p className="text-xl font-extrabold text-emerald-700">
                  {strategy.recommendedFiling === "joint" ? t("optRecommendJoint") : t("optRecommendSeparate")}
                </p>
                <p className="text-sm text-slate-600">
                  {t("optSavingsVsAlt")}: <strong>{fmtMoney(strategy.annualSavingsVsAlternative)} / {t("perYear")}</strong>
                </p>
              </div>

              {/* Pre-Tax Shield & US SALT Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("optPreTaxCardTitle")}</p>
                  <p className="text-2xl font-extrabold text-emerald-700 mt-1">
                    {fmtMoney(strategy.extraPreTax10kSavings)}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {t("optPreTaxCardHint")} ({fmtMoney(strategy.extraPreTaxTestAmount)})
                  </p>
                </div>
                {country === "US" && (
                  <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                    <p className="text-xs font-semibold text-slate-500">{t("optSaltCardTitle")}</p>
                    <p className="text-2xl font-extrabold text-rose-600 mt-1">
                      {fmtMoney(strategy.saltPenaltyAmount)}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{t("optSaltCardHint")}</p>
                  </div>
                )}
              </div>

              {/* Germany Steuerklassen Simulator */}
              {strategy.germanTaxClasses && (
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="px-5 py-3.5 border-b border-slate-100">
                    <h3 className="text-sm font-bold text-slate-800">{t("deTaxClassTitle")}</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs sm:text-sm text-left">
                      <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold">{t("deColClass")}</th>
                          <th className="px-4 py-2.5 font-semibold">{t("deColMonthly")}</th>
                          <th className="px-4 py-2.5 font-semibold">{t("deColAnnual")}</th>
                          <th className="px-4 py-2.5 font-semibold">{t("deColYearEnd")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {strategy.germanTaxClasses.map((opt) => (
                          <tr key={opt.code}>
                            <td className="px-4 py-2.5 font-bold text-slate-900">
                              {opt.code}
                              {opt.factorValue !== undefined && (
                                <span className="block text-[11px] font-normal text-slate-500">
                                  {t("deFactorNote")}: {opt.factorValue.toFixed(3)}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5">{fmtMoney(opt.monthlyWithheld)}</td>
                            <td className="px-4 py-2.5">{fmtMoney(opt.annualWithheld)}</td>
                            <td
                              className={`px-4 py-2.5 font-bold ${
                                opt.yearEndBalance > 5
                                  ? "text-emerald-700"
                                  : opt.yearEndBalance < -5
                                  ? "text-rose-600"
                                  : "text-slate-700"
                              }`}
                            >
                              {opt.yearEndBalance > 5
                                ? `${t("deRefund")} ${fmtMoney(opt.yearEndBalance)}`
                                : opt.yearEndBalance < -5
                                ? `${t("deDue")} ${fmtMoney(Math.abs(opt.yearEndBalance))}`
                                : t("deBalanced")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* France Prélèvement à la Source (PAS) Individualized Split */}
              {strategy.frenchPas && (
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-slate-800">{t("frPasTitle")}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-semibold text-slate-500">{t("frCommonRate")}</p>
                      <p className="text-xl font-bold text-slate-900 mt-0.5">
                        {fmtPct(strategy.frenchPas.householdCommonRatePct, 1)}
                      </p>
                      <p className="text-xs text-slate-500">{fmtMoney(strategy.frenchPas.monthlyHouseholdTax)}/{t("perMonth")}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
                      <p className="text-[11px] font-semibold text-emerald-800">{t("frIndivRateP1")}</p>
                      <p className="text-xl font-bold text-emerald-900 mt-0.5">
                        {fmtPct(strategy.frenchPas.partner1IndividualRatePct, 1)}
                      </p>
                      <p className="text-xs text-emerald-700">{fmtMoney(strategy.frenchPas.partner1MonthlyIndividualTax)}/{t("perMonth")}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200">
                      <p className="text-[11px] font-semibold text-blue-800">{t("frIndivRateP2")}</p>
                      <p className="text-xl font-bold text-blue-900 mt-0.5">
                        {fmtPct(strategy.frenchPas.partner2IndividualRatePct, 1)}
                      </p>
                      <p className="text-xs text-blue-700">{fmtMoney(strategy.frenchPas.partner2MonthlyIndividualTax)}/{t("perMonth")}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">{t("frPasHint")}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
