"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  calculateRmdProjection,
  analyzeAprilDelayTrap,
  analyzeRothAndSpouseOptimizer,
  buildRmdCsv,
  RMD_PRESETS,
  RMD_CURRENCY_META,
  IRS_2026_QCD_LIMIT,
  RmdRegime,
  RmdCurrency,
  RmdTab,
  RmdInputs,
  RmdPreset,
} from "@/lib/utils/rmdEngine";

const INTL_LOCALES: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
};

interface Props {
  calcDef?: CalculatorDef;
}

export const RMDCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations("RMDCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";

  const defaultPreset = useMemo<RmdPreset>(() => {
    if (locale === "fr") return RMD_PRESETS[2]; // caRrif73
    if (locale === "de") return RMD_PRESETS[3]; // dachExpat401k
    return RMD_PRESETS[0]; // usAge73
  }, [locale]);

  const [regime, setRegime] = useState<RmdRegime>(defaultPreset.regime);
  const [currency, setCurrency] = useState<RmdCurrency>(defaultPreset.currency);
  const [activeTab, setActiveTab] = useState<RmdTab>("schedule");
  const [copiedLink, setCopiedLink] = useState(false);

  // Core inputs
  const [calcYear, setCalcYear] = useState<number>(2026);
  const [birthYear, setBirthYear] = useState<number>(defaultPreset.birthYear);
  const [priorDec31Balance, setPriorDec31Balance] = useState<number>(defaultPreset.priorDec31Balance);
  const [expectedAnnualReturnPct, setExpectedAnnualReturnPct] = useState<number>(defaultPreset.expectedAnnualReturnPct);
  const [marginalTaxRatePct, setMarginalTaxRatePct] = useState<number>(defaultPreset.marginalTaxRatePct);
  const [spouseSoleBeneficiary, setSpouseSoleBeneficiary] = useState<boolean>(defaultPreset.spouseSoleBeneficiary);
  const [spouseBirthYear, setSpouseBirthYear] = useState<number>(defaultPreset.spouseBirthYear);
  const [qcdAmount, setQcdAmount] = useState<number>(defaultPreset.qcdAmount);
  const [stillWorking401kExempt, setStillWorking401kExempt] = useState<boolean>(false);

  // Mode 2: April-1 Delay Trap bracket bump
  const [delayBracketBumpPct, setDelayBracketBumpPct] = useState<number>(6);

  // Mode 3: Roth Conversion Optimizer inputs
  const [annualRothConversion, setAnnualRothConversion] = useState<number>(40000);
  const [conversionYears, setConversionYears] = useState<number>(5);
  const [conversionTaxRatePct, setConversionTaxRatePct] = useState<number>(18);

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

    const reg = params.get("reg") as RmdRegime | null;
    if (reg === "US_IRS" || reg === "CA_RRIF") setRegime(reg);
    const cur = params.get("cur")?.toUpperCase() as RmdCurrency | undefined;
    if (cur && cur in RMD_CURRENCY_META) setCurrency(cur);
    const tab = params.get("tab") as RmdTab | null;
    if (tab === "schedule" || tab === "delayTrap" || tab === "optimizer") setActiveTab(tab);

    const by = num("by");
    if (by !== null && by >= 1915 && by <= 1985) setBirthYear(Math.round(by));
    const bal = num("bal");
    if (bal !== null && bal >= 0) setPriorDec31Balance(bal);
    const ret = num("ret");
    if (ret !== null && ret >= -10 && ret <= 20) setExpectedAnnualReturnPct(ret);
    const tax = num("tax");
    if (tax !== null && tax >= 0 && tax <= 60) setMarginalTaxRatePct(tax);
    const sby = num("sby");
    if (sby !== null && sby >= 1915 && sby <= 2005) {
      setSpouseSoleBeneficiary(true);
      setSpouseBirthYear(Math.round(sby));
    }
    const qcd = num("qcd");
    if (qcd !== null && qcd >= 0) setQcdAmount(Math.min(IRS_2026_QCD_LIMIT, qcd));
  }, []);

  const inputs: RmdInputs = useMemo(
    () => ({
      regime,
      currency,
      calcYear,
      birthYear,
      priorDec31Balance,
      expectedAnnualReturnPct,
      marginalTaxRatePct,
      spouseSoleBeneficiary,
      spouseBirthYear,
      qcdAmount,
      stillWorking401kExempt,
    }),
    [
      regime,
      currency,
      calcYear,
      birthYear,
      priorDec31Balance,
      expectedAnnualReturnPct,
      marginalTaxRatePct,
      spouseSoleBeneficiary,
      spouseBirthYear,
      qcdAmount,
      stillWorking401kExempt,
    ]
  );

  const result = useMemo(() => calculateRmdProjection(inputs), [inputs]);
  const delayResult = useMemo(
    () => analyzeAprilDelayTrap(inputs, delayBracketBumpPct),
    [inputs, delayBracketBumpPct]
  );
  const rothResult = useMemo(
    () =>
      analyzeRothAndSpouseOptimizer({
        base: inputs,
        annualRothConversion,
        conversionYears,
        conversionTaxRatePct,
      }),
    [inputs, annualRothConversion, conversionYears, conversionTaxRatePct]
  );

  const sym = RMD_CURRENCY_META[currency].symbol;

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

  const applyPreset = (p: RmdPreset) => {
    setRegime(p.regime);
    setCurrency(p.currency);
    setCalcYear(2026);
    setBirthYear(p.birthYear);
    setPriorDec31Balance(p.priorDec31Balance);
    setExpectedAnnualReturnPct(p.expectedAnnualReturnPct);
    setMarginalTaxRatePct(p.marginalTaxRatePct);
    setSpouseSoleBeneficiary(p.spouseSoleBeneficiary);
    setSpouseBirthYear(p.spouseBirthYear);
    setQcdAmount(p.qcdAmount);
    setStillWorking401kExempt(false);
  };

  const handleReset = () => {
    applyPreset(defaultPreset);
    setDelayBracketBumpPct(6);
    setAnnualRothConversion(40000);
    setConversionYears(5);
    setConversionTaxRatePct(18);
    setActiveTab("schedule");
  };

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("reg", regime);
    params.set("cur", currency);
    params.set("tab", activeTab);
    params.set("by", String(birthYear));
    params.set("bal", String(priorDec31Balance));
    params.set("ret", String(expectedAnnualReturnPct));
    params.set("tax", String(marginalTaxRatePct));
    if (spouseSoleBeneficiary) params.set("sby", String(spouseBirthYear));
    if (qcdAmount > 0) params.set("qcd", String(qcdAmount));
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleExportCsv = () => {
    const csv = buildRmdCsv(result, {
      year: t("colYear"),
      age: t("colAge"),
      factor: t("colFactor"),
      startBalance: t("colStartBal"),
      rmdAmount: t("colRmd"),
      estimatedTax: t("colEstTax"),
      endingBalance: t("colEndBal"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rmd-schedule-${calcYear}-age-${result.ownerAge}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure SVG 1: Multi-Year Balance Curve + Annual RMD Bars (Zero Chart.js / Recharts)
  const curveSvg = useMemo(() => {
    const w = 620;
    const h = 240;
    const padL = 66;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const rows = result.schedule.slice(0, 28);
    const n = Math.max(1, rows.length - 1);
    const maxY = Math.max(
      1,
      ...rows.map((r) => Math.max(r.startingBalance, r.endingBalance, r.rmdAmount))
    );
    const xFor = (idx: number) => padL + (idx / n) * plotW;
    const yFor = (val: number) => padT + (1 - Math.max(0, val) / maxY) * plotH;

    const ptsBal = rows.map((r, i) => `${xFor(i).toFixed(1)},${yFor(r.endingBalance).toFixed(1)}`).join(" ");
    const areaBal = `${xFor(0).toFixed(1)},${yFor(0).toFixed(1)} ${ptsBal} ${xFor(n).toFixed(1)},${yFor(0).toFixed(1)}`;
    const barW = Math.max(4, Math.min(14, plotW / Math.max(1, rows.length) - 3));
    const bars = rows.map((r, i) => {
      const top = yFor(r.rmdAmount);
      return {
        age: r.ownerAge,
        x: xFor(i) - barW / 2,
        y: top,
        h: Math.max(0, yFor(0) - top),
      };
    });

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const v = maxY * f;
      const lbl = v >= 1_000_000 ? `${sym}${(v / 1_000_000).toFixed(1)}M` : `${sym}${Math.round(v / 1000)}k`;
      return { y: yFor(v), label: lbl };
    });

    const xTicks: { x: number; age: number }[] = [];
    const step = rows.length <= 12 ? 2 : 5;
    rows.forEach((r, i) => {
      if (i === 0 || i === rows.length - 1 || r.ownerAge % step === 0) {
        xTicks.push({ x: xFor(i), age: r.ownerAge });
      }
    });

    return { w, h, padL, padR, ptsBal, areaBal, bars, barW, yTicks, xTicks };
  }, [result.schedule, sym]);

  // Pure SVG 2: Current-Year RMD Tax / QCD / Net Cash Donut
  const donut = useMemo(() => {
    const raw = [
      { key: "net", label: t("sliceAfterTax"), value: result.currentAfterTaxCash, color: "#059669" },
      { key: "tax", label: t("sliceTax"), value: result.currentEstimatedTax, color: "#e11d48" },
      { key: "qcd", label: t("sliceQcd"), value: result.currentQcdApplied, color: "#2563eb" },
    ].filter((s) => s.value > 0.5);

    const total = raw.reduce((acc, s) => acc + s.value, 0) || 1;
    const radius = 52;
    const circ = 2 * Math.PI * radius;
    let offset = 0;
    return {
      radius,
      circ,
      hasData: result.currentYearRmd > 0.5,
      items: raw.map((s) => {
        const frac = s.value / total;
        const dash = frac * circ;
        const out = { ...s, pct: frac * 100, dash, offset };
        offset += dash;
        return out;
      }),
    };
  }, [result, t]);

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {t("badge")}
            </span>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1" role="group" aria-label={t("regimeLabel")}>
              <button
                type="button"
                onClick={() => {
                  setRegime("US_IRS");
                  if (currency === "CAD") setCurrency("USD");
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  regime === "US_IRS" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t("regimeUsIrs")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRegime("CA_RRIF");
                  setCurrency("CAD");
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  regime === "CA_RRIF" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t("regimeCaRrif")}
              </button>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1" role="group" aria-label={t("currencyLabel")}>
              {(Object.keys(RMD_CURRENCY_META) as RmdCurrency[]).map((code) => (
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

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 mr-1">
            {t("presetsLabel")}:
          </span>
          {RMD_PRESETS.map((p) => {
            const key =
              p.id === "usAge73"
                ? "presetUsAge73"
                : p.id === "usSpouseTableII"
                ? "presetUsSpouseTableII"
                : p.id === "caRrif73"
                ? "presetCaRrif73"
                : "presetDachExpat401k";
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
              { id: "schedule", label: t("tabSchedule") },
              { id: "delayTrap", label: t("tabDelayTrap") },
              { id: "optimizer", label: t("tabOptimizer") },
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
          {/* Core Account & Age */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("sectionAccount")}</h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{t("priorBalanceLabel")}</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={priorDec31Balance}
                  onChange={(e) => setPriorDec31Balance(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("birthYearLabel")}</label>
                <input
                  type="number"
                  min={1915}
                  max={1985}
                  step={1}
                  value={birthYear}
                  onChange={(e) => setBirthYear(Math.min(1985, Math.max(1915, Math.round(Number(e.target.value) || 1953))))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  {t("ageInYearNote")}: <strong>{result.ownerAge}</strong> ({t("startAgeShort")} {result.rmdStartAge})
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("calcYearLabel")}</label>
                <input
                  type="number"
                  min={2024}
                  max={2045}
                  step={1}
                  value={calcYear}
                  onChange={(e) => setCalcYear(Math.min(2045, Math.max(2024, Math.round(Number(e.target.value) || 2026))))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("returnRateLabel")}</label>
                <input
                  type="number"
                  min={-10}
                  max={20}
                  step={0.5}
                  value={expectedAnnualReturnPct}
                  onChange={(e) => setExpectedAnnualReturnPct(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("marginalTaxLabel")}</label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  step={1}
                  value={marginalTaxRatePct}
                  onChange={(e) => setMarginalTaxRatePct(Math.min(60, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* IRS Table II Spouse Exception & QCD / Still-Working */}
          {regime === "US_IRS" && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("sectionIrsRules")}</h3>

              <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl bg-slate-50 border border-slate-200">
                <input
                  type="checkbox"
                  checked={spouseSoleBeneficiary}
                  onChange={(e) => setSpouseSoleBeneficiary(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs">
                  <strong className="block text-slate-800">{t("spouseBeneficiaryToggle")}</strong>
                  <span className="text-slate-500">{t("spouseBeneficiaryHint")}</span>
                </span>
              </label>

              {spouseSoleBeneficiary && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("spouseBirthYearLabel")}</label>
                  <input
                    type="number"
                    min={1915}
                    max={2005}
                    step={1}
                    value={spouseBirthYear}
                    onChange={(e) => setSpouseBirthYear(Math.min(2005, Math.max(1915, Math.round(Number(e.target.value) || 1966))))}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-sm font-semibold text-slate-900"
                  />
                  <p className="text-[11px] text-emerald-700 mt-1">
                    {t("spouseAgeGapNote")}: {result.spouseAge} ({result.ageGap > 10 ? t("tableIIActiveBadge") : t("tableIIIActiveBadge")})
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("qcdAmountLabel")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    max={IRS_2026_QCD_LIMIT}
                    step={1000}
                    value={qcdAmount}
                    onChange={(e) => setQcdAmount(Math.min(IRS_2026_QCD_LIMIT, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <input
                  type="checkbox"
                  checked={stillWorking401kExempt}
                  onChange={(e) => setStillWorking401kExempt(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs">
                  <strong className="block text-slate-800">{t("stillWorkingToggle")}</strong>
                  <span className="text-slate-500">{t("stillWorkingHint")}</span>
                </span>
              </label>
            </div>
          )}

          {/* Mode-Specific Controls */}
          {activeTab === "delayTrap" && (
            <div className="pt-4 border-t border-slate-200 space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-rose-700">
                {t("delayBumpLabel")}
              </label>
              <input
                type="number"
                min={0}
                max={20}
                step={1}
                value={delayBracketBumpPct}
                onChange={(e) => setDelayBracketBumpPct(Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
                className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm font-semibold text-slate-900"
              />
            </div>
          )}

          {activeTab === "optimizer" && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700">{t("sectionRothOpt")}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("rothAnnualConvLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={annualRothConversion}
                    onChange={(e) => setAnnualRothConversion(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("rothYearsLabel")}</label>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    step={1}
                    value={conversionYears}
                    onChange={(e) => setConversionYears(Math.min(15, Math.max(1, Math.round(Number(e.target.value) || 1))))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("rothConvRateLabel")}</label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  step={1}
                  value={conversionTaxRatePct}
                  onChange={(e) => setConversionTaxRatePct(Math.min(60, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Results Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Hero RMD Card */}
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-md">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
                  {result.isRmdDueThisYear
                    ? `${t("heroRmdLabel")} (${calcYear})`
                    : `${t("heroNoRmdDueLabel")} (${t("firstDuePrefix")} ${result.firstDueYear})`}
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold mt-1">
                  {fmtMoney(result.currentYearRmd, 2)}
                </p>
                <p className="text-xs text-emerald-100 mt-1">
                  {result.isRmdDueThisYear
                    ? `${result.activeTableLabel} | ${t("factorShort")}: ${result.currentFactor?.toFixed(1)} (${fmtPct(result.currentWithdrawalRatePct)})`
                    : `${t("projectedFirstRmdNote")} (${result.firstDueAge}): ${fmtMoney(result.firstDueProjectedRmd, 2)}`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-emerald-100">{t("afterTaxCashLabel")}</p>
                <p className="text-xl font-bold">{fmtMoney(result.currentAfterTaxCash)}</p>
                {result.currentQcdTaxSaved > 0 && (
                  <p className="text-[11px] text-amber-200">
                    {t("qcdTaxSavedNote")}: {fmtMoney(result.currentQcdTaxSaved)}
                  </p>
                )}
              </div>
            </div>
          </div>

          {activeTab === "schedule" && (
            <>
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiEstTax")}</p>
                  <p className="text-lg font-bold text-rose-600 mt-0.5">{fmtMoney(result.currentEstimatedTax)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiEndBalYr1")}</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{fmtMoney(result.endingBalanceYear1)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiPenaltyRisk")}</p>
                  <p className="text-lg font-bold text-amber-600 mt-0.5">{fmtMoney(result.penalty25Pct)}</p>
                  <p className="text-[10px] text-slate-500">10%: {fmtMoney(result.penalty10Pct)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiCumRmd95")}</p>
                  <p className="text-lg font-bold text-emerald-700 mt-0.5">{fmtMoney(result.cumulativeRmdsToAge95)}</p>
                </div>
              </div>

              {/* Pure SVG 1: Multi-Year Balance + RMD Bars */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-800">{t("chartCurveTitle")}</h3>
                  <div className="flex gap-3 text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <span className="w-3 h-1 rounded bg-emerald-600 inline-block" />
                      {t("legendBalance")}
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-600">
                      <span className="w-3 h-2.5 rounded-sm bg-amber-500 inline-block" />
                      {t("legendAnnualRmd")}
                    </span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${curveSvg.w} ${curveSvg.h}`} className="w-full h-auto" role="img" aria-label={t("chartCurveTitle")}>
                  {curveSvg.yTicks.map((tk, idx) => (
                    <g key={idx}>
                      <line x1={curveSvg.padL} y1={tk.y} x2={curveSvg.w - curveSvg.padR} y2={tk.y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x={curveSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 text-[10px]">
                        {tk.label}
                      </text>
                    </g>
                  ))}
                  <polygon points={curveSvg.areaBal} fill="#10b981" fillOpacity="0.14" />
                  {curveSvg.bars.map((b) => (
                    <rect key={b.age} x={b.x} y={b.y} width={curveSvg.barW} height={b.h} rx="2" fill="#f59e0b" fillOpacity="0.85" />
                  ))}
                  <polyline fill="none" stroke="#059669" strokeWidth="2.8" points={curveSvg.ptsBal} />
                  {curveSvg.xTicks.map((tk) => (
                    <text key={tk.age} x={tk.x} y={curveSvg.h - 6} textAnchor="middle" className="fill-slate-500 text-[10px]">
                      {tk.age}
                    </text>
                  ))}
                </svg>
              </div>

              {/* Pure SVG 2: Current-Year RMD Breakdown Donut */}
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
                        {fmtPct(result.currentWithdrawalRatePct, 1)}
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

              {/* Lifetime RMD Schedule Table + CSV */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">{t("scheduleTableTitle")}</h3>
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
                        <th className="px-3 py-2 font-semibold">{t("colAge")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colFactor")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colStartBal")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colRmd")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colEstTax")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colEndBal")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.schedule.map((r) => (
                        <tr key={r.year} className="hover:bg-slate-50">
                          <td className="px-3 py-2 font-semibold text-slate-800">{r.year}</td>
                          <td className="px-3 py-2">{r.ownerAge}</td>
                          <td className="px-3 py-2">{r.factor !== null ? r.factor.toFixed(1) : "—"}</td>
                          <td className="px-3 py-2">{fmtMoney(r.startingBalance)}</td>
                          <td className="px-3 py-2 font-semibold text-emerald-700">{fmtMoney(r.rmdAmount)}</td>
                          <td className="px-3 py-2 text-rose-600">{fmtMoney(r.estimatedTax)}</td>
                          <td className="px-3 py-2">{fmtMoney(r.endingBalance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "delayTrap" && (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-rose-600 to-red-700 text-white rounded-2xl p-5 shadow-md">
                <p className="text-xs uppercase tracking-wider text-rose-100 font-semibold">
                  {t("delayTrapHeadline")} ({delayResult.secondRmdYear})
                </p>
                <p className="text-3xl font-extrabold mt-1">+{fmtMoney(delayResult.extraTaxFromDelay)}</p>
                <p className="text-xs text-rose-100 mt-1">
                  {t("delayCombinedNote")}: <strong>{fmtMoney(delayResult.combinedDoubleYearRmd)}</strong> ({fmtPct(delayResult.effectiveSpikeRatePct, 1)})
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">
                    {t("delayNormalTaxLabel")} ({delayResult.firstRmdYear}–{delayResult.secondRmdYear})
                  </p>
                  <p className="text-2xl font-bold text-emerald-700 mt-1">{fmtMoney(delayResult.normalTwoYearTax)}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {delayResult.firstRmdYear}: {fmtMoney(delayResult.firstRmdAmount)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">
                    {t("delaySpikedTaxLabel")} ({delayResult.secondRmdYear})
                  </p>
                  <p className="text-2xl font-bold text-rose-600 mt-1">{fmtMoney(delayResult.delayedTwoYearTax)}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {delayResult.secondRmdYear}: {fmtMoney(delayResult.secondRmdAmount)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "optimizer" && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500">{t("optRmdReducedLabel")}</p>
                  <p className="text-2xl font-extrabold text-emerald-700 mt-1">-{fmtMoney(rothResult.rmdReductionTotal)}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {t("optConvertedTotal")}: {fmtMoney(rothResult.totalConverted)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">{t("optNetAdvantageLabel")}</p>
                  <p
                    className={`text-2xl font-extrabold mt-1 ${
                      rothResult.netLifetimeTaxAdvantage >= 0 ? "text-emerald-700" : "text-rose-600"
                    }`}
                  >
                    {fmtMoney(rothResult.netLifetimeTaxAdvantage)}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {t("optUpfrontTax")}: {fmtMoney(rothResult.upfrontConversionTax)}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("optTableIITitle")}</p>
                  <p className="text-sm text-slate-600 mt-1">{t("optTableIIHint")}</p>
                </div>
                <p className="text-2xl font-extrabold text-blue-700">
                  -{fmtMoney(rothResult.tableIIFirstYearSavings)} / {t("yrShort")}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
