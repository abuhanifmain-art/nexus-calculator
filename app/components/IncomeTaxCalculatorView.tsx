"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  calculateIncomeTax,
  analyzeRaiseAndShield,
  compareTaxScenarios,
  buildIncomeTaxCsv,
  COUNTRY_TAX_META,
  TaxCountryCode,
  FilingStatus,
  DeductionMode,
  IncomeTaxTab,
  IncomeTaxInputs,
} from "@/lib/utils/incomeTaxEngine";

const INTL_LOCALES: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
};

const US_STATE_PRESETS = [
  { label: "0% TX/FL", rate: 0 },
  { label: "4.95% IL", rate: 4.95 },
  { label: "5.0% Avg", rate: 5.0 },
  { label: "6.85% NY", rate: 6.85 },
  { label: "9.3% CA", rate: 9.3 },
];

const DE_CHURCH_PRESETS = [
  { label: "0%", rate: 0 },
  { label: "8% BY/BW", rate: 8 },
  { label: "9%", rate: 9 },
];

interface Props {
  calcDef?: CalculatorDef;
}

export function IncomeTaxCalculatorView({ calcDef: _calcDef }: Props) {
  const locale = useLocale();
  const t = useTranslations("IncomeTaxCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";

  const defaultCountry: TaxCountryCode =
    locale === "es" ? "ES" : locale === "fr" ? "FR" : locale === "de" ? "DE" : "US";
  const initialMeta = COUNTRY_TAX_META[defaultCountry];

  const [activeTab, setActiveTab] = useState<IncomeTaxTab>("calculator");
  const [copiedLink, setCopiedLink] = useState(false);

  // Core inputs
  const [country, setCountry] = useState<TaxCountryCode>(defaultCountry);
  const [grossIncome, setGrossIncome] = useState<number>(initialMeta.defaultGross);
  const [filingStatus, setFilingStatus] = useState<FilingStatus>("single");
  const [familyParts, setFamilyParts] = useState<number>(1);
  const [deductionMode, setDeductionMode] = useState<DeductionMode>("standard");
  const [customDeduction, setCustomDeduction] = useState<number>(initialMeta.standardDeductionSingle);
  const [preTaxContributions, setPreTaxContributions] = useState<number>(initialMeta.defaultPreTax);
  const [stateLocalRatePct, setStateLocalRatePct] = useState<number>(initialMeta.defaultStateRate);
  const [includeSocialSecurity, setIncludeSocialSecurity] = useState<boolean>(true);

  // Mode 2: Raise / Bonus & Pre-Tax Shield
  const [bonusOrRaiseAmount, setBonusOrRaiseAmount] = useState<number>(10000);
  const [extraPreTaxAmount, setExtraPreTaxAmount] = useState<number>(
    defaultCountry === "ES" ? 1500 : defaultCountry === "US" ? 6000 : 3000
  );

  // Mode 3: Scenario B Comparison
  const [compareCountryB, setCompareCountryB] = useState<TaxCountryCode>(defaultCountry);
  const [compareFilingB, setCompareFilingB] = useState<FilingStatus>(
    defaultCountry === "US" ? "single" : "married"
  );
  const [compareStateRateB, setCompareStateRateB] = useState<number>(
    defaultCountry === "US" ? 0 : initialMeta.defaultStateRate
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

    const c = params.get("country")?.toUpperCase() as TaxCountryCode | undefined;
    if (c && c in COUNTRY_TAX_META) {
      setCountry(c);
      setCompareCountryB(c);
    }
    const tab = params.get("tab") as IncomeTaxTab | null;
    if (tab === "calculator" || tab === "raiseShield" || tab === "compare") setActiveTab(tab);

    const g = num("gross");
    if (g !== null && g >= 0) setGrossIncome(g);

    const fs = params.get("filing") as FilingStatus | null;
    if (fs === "single" || fs === "married" || fs === "hoh") setFilingStatus(fs);

    const pt = num("preTax");
    if (pt !== null && pt >= 0) setPreTaxContributions(pt);

    const st = num("state");
    if (st !== null && st >= 0 && st <= 25) setStateLocalRatePct(st);

    const soc = params.get("social");
    if (soc === "0") setIncludeSocialSecurity(false);

    const parts = num("parts");
    if (parts !== null && parts >= 1 && parts <= 6) setFamilyParts(parts);
  }, []);

  const handleCountryChange = (next: TaxCountryCode) => {
    const m = COUNTRY_TAX_META[next];
    setCountry(next);
    setGrossIncome(m.defaultGross);
    setPreTaxContributions(m.defaultPreTax);
    setStateLocalRatePct(m.defaultStateRate);
    setCustomDeduction(m.standardDeductionSingle);
    setDeductionMode("standard");
    setFilingStatus("single");
    setFamilyParts(1);
    setCompareCountryB(next);
    setCompareFilingB(next === "US" ? "single" : "married");
    setCompareStateRateB(next === "US" ? 0 : m.defaultStateRate);
  };

  const handleReset = () => {
    handleCountryChange(defaultCountry);
    setIncludeSocialSecurity(true);
    setBonusOrRaiseAmount(10000);
    setExtraPreTaxAmount(defaultCountry === "ES" ? 1500 : defaultCountry === "US" ? 6000 : 3000);
    setActiveTab("calculator");
  };

  const baseInputs: IncomeTaxInputs = useMemo(
    () => ({
      country,
      grossIncome,
      filingStatus,
      deductionMode,
      customDeduction,
      preTaxContributions,
      stateLocalRatePct,
      includeSocialSecurity,
      familyParts: country === "FR" ? familyParts : undefined,
    }),
    [
      country,
      grossIncome,
      filingStatus,
      deductionMode,
      customDeduction,
      preTaxContributions,
      stateLocalRatePct,
      includeSocialSecurity,
      familyParts,
    ]
  );

  const result = useMemo(() => calculateIncomeTax(baseInputs), [baseInputs]);

  const raiseShield = useMemo(
    () =>
      analyzeRaiseAndShield({
        base: baseInputs,
        bonusOrRaiseAmount,
        extraPreTaxAmount,
      }),
    [baseInputs, bonusOrRaiseAmount, extraPreTaxAmount]
  );

  const compareResult = useMemo(() => {
    const inputsB: IncomeTaxInputs = {
      ...baseInputs,
      country: compareCountryB,
      filingStatus: compareFilingB,
      stateLocalRatePct: compareStateRateB,
      deductionMode: "standard",
      familyParts: compareCountryB === "FR" ? (compareFilingB === "married" ? 2 : 1) : undefined,
    };
    return compareTaxScenarios(baseInputs, inputsB);
  }, [baseInputs, compareCountryB, compareFilingB, compareStateRateB]);

  const meta = COUNTRY_TAX_META[country];

  const fmtMoney = (val: number, cur = result.currency, decimals = 0) =>
    new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency: cur,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0);

  const fmtPct = (val: number, decimals = 1) =>
    `${new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0)}%`;

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("country", country);
    params.set("tab", activeTab);
    params.set("gross", String(grossIncome));
    params.set("filing", filingStatus);
    if (preTaxContributions > 0) params.set("preTax", String(preTaxContributions));
    if (stateLocalRatePct > 0) params.set("state", String(stateLocalRatePct));
    if (!includeSocialSecurity) params.set("social", "0");
    if (country === "FR") params.set("parts", String(familyParts));

    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleExportCsv = () => {
    const csv = buildIncomeTaxCsv(result, {
      bracket: t("colBracket"),
      rate: t("colRate"),
      taxableAmount: t("colTaxable"),
      taxAmount: t("colTaxPaid"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `income-tax-2026-${country.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure SVG Donut Chart geometry
  const donut = useMemo(() => {
    const raw = [
      { key: "net", label: t("sliceNet"), value: result.netAnnual, color: "#10b981" },
      { key: "national", label: t("sliceNational"), value: result.nationalIncomeTax, color: "#ef4444" },
      { key: "state", label: t("sliceStateChurch"), value: result.stateLocalTax, color: "#f97316" },
      { key: "surtax", label: t("sliceSurtax"), value: result.surtax, color: "#d946ef" },
      { key: "social", label: t("sliceSocial"), value: result.socialSecurityTax, color: "#3b82f6" },
      { key: "preTax", label: t("slicePreTax"), value: result.preTaxContributions, color: "#8b5cf6" },
    ].filter((s) => s.value > 0.5);

    const total = raw.reduce((acc, s) => acc + s.value, 0) || 1;
    const radius = 56;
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
  }, [result, t]);

  // Pure SVG Bracket Waterfall Bar Chart
  const maxBracketTax = useMemo(
    () => Math.max(1, ...result.brackets.map((b) => b.taxInBracket)),
    [result.brackets]
  );

  const stateLabel =
    country === "DE" ? t("churchRateLabel") : country === "US" ? t("stateRateLabel") : t("regionalAdjLabel");

  const countryLabelFor = (c: TaxCountryCode) =>
    c === "US"
      ? t("countryUS")
      : c === "ES"
      ? t("countryES")
      : c === "FR"
      ? t("countryFR")
      : c === "DE"
      ? t("countryDE")
      : t("countryUK");

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Country Switcher, Mode Tabs, Share/Reset */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {t("badge")}
            </span>
            <div className="flex flex-wrap items-center gap-1 bg-slate-100 rounded-lg p-1" role="group" aria-label={t("countryLabel")}>
              {(["US", "ES", "FR", "DE", "UK"] as TaxCountryCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleCountryChange(code)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    country === code ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {countryLabelFor(code)}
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

        {/* 3-Mode Tab Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              { id: "calculator", label: t("tabCalculator") },
              { id: "raiseShield", label: t("tabRaiseShield") },
              { id: "compare", label: t("tabCompare") },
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
          {/* Gross Annual Income */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">{t("grossIncome")}</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-semibold">
                {meta.symbol}
              </span>
              <input
                type="number"
                min={0}
                step={1000}
                value={grossIncome}
                onChange={(e) => setGrossIncome(Math.max(0, Number(e.target.value) || 0))}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Filing Status */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">{t("filingStatus")}</label>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(
                [
                  { id: "single", label: t("statusSingle") },
                  { id: "married", label: t("statusMarried") },
                  { id: "hoh", label: t("statusHoh") },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setFilingStatus(st.id);
                    if (country === "FR") {
                      setFamilyParts(st.id === "married" ? 2 : st.id === "hoh" ? 1.5 : 1);
                    }
                  }}
                  className={`px-2 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    filingStatus === st.id
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* France Quotient Familial Parts */}
          {country === "FR" && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">{t("familyPartsLabel")}</label>
              <div className="flex flex-wrap gap-1.5">
                {[1, 1.5, 2, 2.5, 3, 4].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFamilyParts(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      familyParts === p
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Deduction Mode */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-slate-700">{t("deductionModeLabel")}</label>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setDeductionMode("standard")}
                  className={`px-2.5 py-1 rounded-md font-semibold ${
                    deductionMode === "standard" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                  }`}
                >
                  {t("deductionStandard")}
                </button>
                <button
                  type="button"
                  onClick={() => setDeductionMode("custom")}
                  className={`px-2.5 py-1 rounded-md font-semibold ${
                    deductionMode === "custom" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                  }`}
                >
                  {t("deductionCustom")}
                </button>
              </div>
            </div>

            {deductionMode === "custom" && (
              <div className="relative mt-2">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{meta.symbol}</span>
                <input
                  type="number"
                  min={0}
                  step={500}
                  aria-label={t("customDeductionLabel")}
                  value={customDeduction}
                  onChange={(e) => setCustomDeduction(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            )}
          </div>

          {/* Pre-Tax Contributions */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{t("preTaxLabel")}</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{meta.symbol}</span>
              <input
                type="number"
                min={0}
                step={500}
                value={preTaxContributions}
                onChange={(e) => setPreTaxContributions(Math.max(0, Number(e.target.value) || 0))}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* State / Local / Church Rate */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{stateLabel}</label>
            <div className="relative">
              <input
                type="number"
                min={0}
                max={25}
                step={0.1}
                value={stateLocalRatePct}
                onChange={(e) => setStateLocalRatePct(Math.min(25, Math.max(0, Number(e.target.value) || 0)))}
                className="w-full pl-3.5 pr-8 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
            </div>
            {country === "US" && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {US_STATE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setStateLocalRatePct(p.rate)}
                    className="px-2 py-0.5 text-[11px] font-medium rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-400 hover:text-emerald-700"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
            {country === "DE" && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {DE_CHURCH_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setStateLocalRatePct(p.rate)}
                    className="px-2 py-0.5 text-[11px] font-medium rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-400 hover:text-emerald-700"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Social Security / FICA / NI Toggle */}
          <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-300">
            <input
              type="checkbox"
              checked={includeSocialSecurity}
              onChange={(e) => setIncludeSocialSecurity(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-xs">
              <strong className="block text-slate-800">{t("includeSocialToggle")}</strong>
              <span className="text-slate-500">{t("includeSocialHint")}</span>
            </span>
          </label>

          {/* Extra Inputs for Mode 2 */}
          {activeTab === "raiseShield" && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("raiseAmountLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{meta.symbol}</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={bonusOrRaiseAmount}
                    onChange={(e) => setBonusOrRaiseAmount(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("shieldAmountLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{meta.symbol}</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={extraPreTaxAmount}
                    onChange={(e) => setExtraPreTaxAmount(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Extra Inputs for Mode 3 */}
          {activeTab === "compare" && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">{t("scenarioBTitle")}</h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("compareCountryLabel")}</label>
                <select
                  value={compareCountryB}
                  onChange={(e) => {
                    const nextC = e.target.value as TaxCountryCode;
                    setCompareCountryB(nextC);
                    setCompareStateRateB(COUNTRY_TAX_META[nextC].defaultStateRate);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold bg-white"
                >
                  {(["US", "ES", "FR", "DE", "UK"] as TaxCountryCode[]).map((c) => (
                    <option key={c} value={c}>
                      {countryLabelFor(c)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("compareFilingLabel")}</label>
                <select
                  value={compareFilingB}
                  onChange={(e) => setCompareFilingB(e.target.value as FilingStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold bg-white"
                >
                  <option value="single">{t("statusSingle")}</option>
                  <option value="married">{t("statusMarried")}</option>
                  <option value="hoh">{t("statusHoh")}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("compareStateLabel")}</label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.1}
                  value={compareStateRateB}
                  onChange={(e) => setCompareStateRateB(Math.min(25, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Results */}
        <div className="lg:col-span-7 space-y-5">
          {activeTab === "calculator" && (
            <>
              {/* Hero Take-Home Pay Card */}
              <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-md space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
                      {t("netAnnualLabel")}
                    </p>
                    <p className="text-3xl sm:text-4xl font-extrabold mt-1">{fmtMoney(result.netAnnual)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-emerald-100">{t("totalTaxBurdenLabel")}</p>
                    <p className="text-xl font-bold">
                      {fmtMoney(result.totalTaxAndSocial)} ({fmtPct(result.totalBurdenRatePct, 1)})
                    </p>
                  </div>
                </div>

                {/* Paycheck Cadence Strip */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-emerald-500/40">
                  <div>
                    <p className="text-[11px] text-emerald-100">{t("netMonthlyLabel")}</p>
                    <p className="text-base sm:text-lg font-bold">{fmtMoney(result.netMonthly)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-emerald-100">{t("netBiweeklyLabel")}</p>
                    <p className="text-base sm:text-lg font-bold">{fmtMoney(result.netBiweekly)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-emerald-100">{t("netWeeklyLabel")}</p>
                    <p className="text-base sm:text-lg font-bold">{fmtMoney(result.netWeekly)}</p>
                  </div>
                </div>
              </div>

              {/* Rate & Taxable KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("effectiveRateLabel")}</p>
                  <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                    {fmtPct(result.effectiveIncomeTaxRatePct, 1)}
                  </p>
                  <p className="text-[11px] text-slate-500">{t("incomeTaxOnlyLabel")}: {fmtMoney(result.totalIncomeTaxOnly)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("marginalRateLabel")}</p>
                  <p className="text-xl font-extrabold text-rose-600 mt-0.5">
                    {fmtPct(result.marginalIncomeTaxRatePct, 1)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t("marginalCombinedNote")}: {fmtPct(result.marginalCombinedRatePct, 1)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("taxableIncomeLabel")}</p>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">{fmtMoney(result.taxableIncome)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("appliedDeductionLabel")}</p>
                  <p className="text-xl font-bold text-emerald-700 mt-0.5">{fmtMoney(result.appliedDeduction)}</p>
                </div>
              </div>

              {/* Pure SVG Donut Breakdown */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-4">{t("donutTitle")}</h3>
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <svg viewBox="0 0 150 150" className="w-40 h-40 shrink-0" role="img" aria-label={t("donutTitle")}>
                    <circle cx="75" cy="75" r={donut.radius} fill="none" stroke="#f1f5f9" strokeWidth="22" />
                    {donut.items.map((slice) => (
                      <circle
                        key={slice.key}
                        cx="75"
                        cy="75"
                        r={donut.radius}
                        fill="none"
                        stroke={slice.color}
                        strokeWidth="22"
                        strokeDasharray={`${slice.dash} ${donut.circ}`}
                        strokeDashoffset={-slice.offset}
                        transform="rotate(-90 75 75)"
                      />
                    ))}
                    <text x="75" y="72" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold">
                      {fmtPct(100 - result.totalBurdenRatePct, 1)}
                    </text>
                    <text x="75" y="88" textAnchor="middle" className="fill-slate-500 text-[9px] font-medium">
                      {t("sliceNet")}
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
                          {fmtMoney(s.value)}{" "}
                          <span className="text-xs font-normal text-slate-500">({fmtPct(s.pct, 1)})</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pure SVG Progressive Bracket Waterfall + CSV Table */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-800">{t("waterfallTitle")}</h3>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                  >
                    {t("exportCsv")}
                  </button>
                </div>

                {/* Inline SVG Horizontal Bar Chart */}
                <svg
                  viewBox={`0 0 540 ${Math.max(120, result.brackets.length * 32 + 16)}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t("waterfallTitle")}
                >
                  {result.brackets.map((b, idx) => {
                    const y = 10 + idx * 32;
                    const barW = Math.max(2, (b.taxInBracket / maxBracketTax) * 320);
                    return (
                      <g key={`${b.label}-${idx}`}>
                        <text x="4" y={y + 15} className="fill-slate-700 text-[11px] font-semibold">
                          {b.label}
                        </text>
                        <rect x="64" y={y + 3} width="320" height="18" rx="4" fill="#f1f5f9" />
                        <rect
                          x="64"
                          y={y + 3}
                          width={b.taxInBracket > 0 ? barW : 0}
                          height="18"
                          rx="4"
                          fill={b.taxInBracket > 0 ? "#059669" : "#cbd5e1"}
                        />
                        <text x="394" y={y + 15} className="fill-slate-800 text-[11px] font-semibold">
                          {fmtMoney(b.taxInBracket)}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2.5 font-semibold">{t("colBracket")}</th>
                        <th className="px-3 py-2.5 font-semibold">{t("colRate")}</th>
                        <th className="px-3 py-2.5 font-semibold">{t("colTaxable")}</th>
                        <th className="px-3 py-2.5 font-semibold">{t("colTaxPaid")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.brackets.map((b, idx) => (
                        <tr key={`${b.label}-${idx}`} className={b.taxableInBracket > 0 ? "bg-white" : "bg-slate-50/50 text-slate-400"}>
                          <td className="px-3 py-2 font-medium">
                            {fmtMoney(b.lower)} – {b.upper === null ? "+" : fmtMoney(b.upper)}
                          </td>
                          <td className="px-3 py-2 font-semibold">{b.label}</td>
                          <td className="px-3 py-2">{fmtMoney(b.taxableInBracket)}</td>
                          <td className="px-3 py-2 font-semibold text-emerald-700">{fmtMoney(b.taxInBracket)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "raiseShield" && (
            <>
              {/* Bonus / Raise Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-800">{t("raiseSectionTitle")}</h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                      raiseShield.bracketIncreased
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-emerald-50 text-emerald-800 border-emerald-200"
                    }`}
                  >
                    {raiseShield.bracketIncreased ? t("raiseBracketJumpBadge") : t("raiseSameBracketBadge")}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-emerald-800">{t("raiseNetKeepLabel")}</p>
                    <p className="text-2xl font-extrabold text-emerald-950 mt-1">
                      {fmtMoney(raiseShield.raiseNetKeep)}
                    </p>
                  </div>
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-rose-800">{t("raiseTaxTakenLabel")}</p>
                    <p className="text-2xl font-extrabold text-rose-900 mt-1">
                      {fmtMoney(raiseShield.raiseExtraTax)}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-slate-600">{t("raiseEffRateLabel")}</p>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">
                      {fmtPct(raiseShield.raiseEffectiveTaxPct, 1)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Pre-Tax Shield Optimizer Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800">{t("shieldSectionTitle")}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-emerald-800">{t("shieldTaxSavedLabel")}</p>
                    <p className="text-2xl font-extrabold text-emerald-950 mt-1">
                      {fmtMoney(raiseShield.shieldTaxSaved)}
                    </p>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-blue-800">{t("shieldNetCostLabel")}</p>
                    <p className="text-2xl font-extrabold text-blue-950 mt-1">
                      {fmtMoney(raiseShield.shieldNetPaycheckCost)}
                    </p>
                  </div>
                  <div className="bg-violet-50 border border-violet-200 rounded-xl p-4">
                    <p className="text-xs font-semibold text-violet-800">{t("shieldInstantRoiLabel")}</p>
                    <p className="text-2xl font-extrabold text-violet-950 mt-1">
                      +{fmtPct(raiseShield.shieldInstantReturnPct, 1)}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === "compare" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-3 bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-md">
                  <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
                    {t("compareNetDeltaHeadline")}
                  </p>
                  <p className="text-3xl font-extrabold mt-1">
                    {compareResult.netAnnualDiffBMinusA >= 0 ? "+" : ""}
                    {fmtMoney(compareResult.netAnnualDiffBMinusA, compareResult.scenarioB.currency)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-xs text-slate-500 font-semibold">{t("compareMonthlyDeltaLabel")}</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">
                    {compareResult.netMonthlyDiffBMinusA >= 0 ? "+" : ""}
                    {fmtMoney(compareResult.netMonthlyDiffBMinusA, compareResult.scenarioB.currency)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-xs text-slate-500 font-semibold">{t("compareTaxDiffLabel")}</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">
                    {compareResult.totalTaxDiffBMinusA >= 0 ? "+" : ""}
                    {fmtMoney(compareResult.totalTaxDiffBMinusA, compareResult.scenarioB.currency)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-xs text-slate-500 font-semibold">{t("compareBurdenDiffLabel")}</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">
                    {compareResult.burdenRateDiffBMinusA >= 0 ? "+" : ""}
                    {fmtPct(compareResult.burdenRateDiffBMinusA, 1)}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-xs border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{t("colMetric")}</th>
                        <th className="px-4 py-3 font-semibold text-slate-800">{t("scenarioATitle")}</th>
                        <th className="px-4 py-3 font-semibold text-emerald-700">{t("scenarioBTitle")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowGross")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.scenarioA.grossIncome, compareResult.scenarioA.currency)}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.scenarioB.grossIncome, compareResult.scenarioB.currency)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowTaxable")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.scenarioA.taxableIncome, compareResult.scenarioA.currency)}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.scenarioB.taxableIncome, compareResult.scenarioB.currency)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowNationalTax")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.scenarioA.nationalIncomeTax, compareResult.scenarioA.currency)}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.scenarioB.nationalIncomeTax, compareResult.scenarioB.currency)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowStateTax")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.scenarioA.stateLocalTax, compareResult.scenarioA.currency)}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.scenarioB.stateLocalTax, compareResult.scenarioB.currency)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowSocialTax")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.scenarioA.socialSecurityTax, compareResult.scenarioA.currency)}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.scenarioB.socialSecurityTax, compareResult.scenarioB.currency)}</td>
                      </tr>
                      <tr className="bg-slate-50/70">
                        <td className="px-4 py-2.5 font-semibold text-slate-800">{t("rowTotalTax")}</td>
                        <td className="px-4 py-2.5 font-semibold text-rose-700">
                          {fmtMoney(compareResult.scenarioA.totalTaxAndSocial, compareResult.scenarioA.currency)}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-rose-700">
                          {fmtMoney(compareResult.scenarioB.totalTaxAndSocial, compareResult.scenarioB.currency)}
                        </td>
                      </tr>
                      <tr className="bg-emerald-50/50">
                        <td className="px-4 py-2.5 font-bold text-slate-900">{t("rowNetAnnual")}</td>
                        <td className="px-4 py-2.5 font-bold text-slate-900">
                          {fmtMoney(compareResult.scenarioA.netAnnual, compareResult.scenarioA.currency)}
                        </td>
                        <td className="px-4 py-2.5 font-extrabold text-emerald-700">
                          {fmtMoney(compareResult.scenarioB.netAnnual, compareResult.scenarioB.currency)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowNetMonthly")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(compareResult.scenarioA.netMonthly, compareResult.scenarioA.currency)}</td>
                        <td className="px-4 py-2.5 font-semibold text-emerald-700">
                          {fmtMoney(compareResult.scenarioB.netMonthly, compareResult.scenarioB.currency)}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowEffectiveRate")}</td>
                        <td className="px-4 py-2.5">
                          {fmtPct(compareResult.scenarioA.effectiveIncomeTaxRatePct, 1)} / {fmtPct(compareResult.scenarioA.totalBurdenRatePct, 1)}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-emerald-700">
                          {fmtPct(compareResult.scenarioB.effectiveIncomeTaxRatePct, 1)} / {fmtPct(compareResult.scenarioB.totalBurdenRatePct, 1)}
                        </td>
                      </tr>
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
}
