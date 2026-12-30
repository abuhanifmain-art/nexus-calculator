"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "../../lib/types";
import {
  calculateForwardInflation,
  calculateHistoricalCpi,
  analyzeRealReturnAndSalary,
  buildInflationCsv,
  CPI_SERIES,
  InflationDirection,
  CpiRegionCode,
} from "../../lib/utils/inflationEngine";

type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD" | "CHF";
type ActiveTab = "forward" | "cpi" | "fisher";

const CURRENCY_META: Record<CurrencyCode, { symbol: string }> = {
  USD: { symbol: "$" },
  EUR: { symbol: "€" },
  GBP: { symbol: "£" },
  CAD: { symbol: "CA$" },
  CHF: { symbol: "CHF" },
};

const INTL_LOCALES: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
};

interface Props {
  calcDef?: CalculatorDef;
}

export const InflationCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations("InflationCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";
  const isEuroDefault = locale !== "en";

  const [currency, setCurrency] = useState<CurrencyCode>(isEuroDefault ? "EUR" : "USD");
  const [activeTab, setActiveTab] = useState<ActiveTab>("forward");
  const [copiedLink, setCopiedLink] = useState(false);

  // Mode 1: Forward & Backward Compound Inflation
  const [startingAmount, setStartingAmount] = useState<number>(isEuroDefault ? 25000 : 30000);
  const [annualInflationPct, setAnnualInflationPct] = useState<number>(
    locale === "de" ? 2.5 : locale === "fr" ? 2.8 : locale === "es" ? 3.5 : 4.0
  );
  const [years, setYears] = useState<number>(locale === "es" ? 20 : 15);
  const [direction, setDirection] = useState<InflationDirection>("forward");

  // Mode 2: Multi-Region Historical CPI
  const [cpiRegion, setCpiRegion] = useState<CpiRegionCode>(isEuroDefault ? "EUR_HICP" : "US_CPI");
  const [cpiAmount, setCpiAmount] = useState<number>(isEuroDefault ? 10000 : 1000);
  const [cpiStartYear, setCpiStartYear] = useState<number>(isEuroDefault ? 2000 : 1990);
  const [cpiEndYear, setCpiEndYear] = useState<number>(2026);

  // Mode 3: Fisher After-Tax Real Yield & Salary Raise Checker
  const [fisherAmount, setFisherAmount] = useState<number>(isEuroDefault ? 25000 : 50000);
  const [nominalReturnPct, setNominalReturnPct] = useState<number>(
    locale === "de" ? 3.5 : locale === "fr" ? 4.0 : locale === "es" ? 6.5 : 5.0
  );
  const [fisherInflationPct, setFisherInflationPct] = useState<number>(
    locale === "de" ? 2.5 : locale === "fr" ? 2.8 : locale === "es" ? 3.5 : 3.0
  );
  const [taxRatePct, setTaxRatePct] = useState<number>(
    locale === "de" ? 26.375 : locale === "fr" ? 30 : locale === "es" ? 19 : 22
  );
  const [fisherYears, setFisherYears] = useState<number>(15);

  // Hydrate URL query params on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const num = (k: string): number | null => {
      const v = params.get(k);
      if (v === null || v === "") return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    const cur = params.get("cur")?.toUpperCase() as CurrencyCode | undefined;
    if (cur && cur in CURRENCY_META) setCurrency(cur);
    const tab = params.get("tab") as ActiveTab | null;
    if (tab === "forward" || tab === "cpi" || tab === "fisher") setActiveTab(tab);
    const amt = num("amount");
    if (amt !== null && amt >= 0) setStartingAmount(amt);
    const rate = num("rate");
    if (rate !== null) setAnnualInflationPct(rate);
    const yrs = num("years");
    if (yrs !== null && yrs >= 1 && yrs <= 60) setYears(yrs);
    const dir = params.get("dir");
    if (dir === "forward" || dir === "backward") setDirection(dir);
    const reg = params.get("region") as CpiRegionCode | null;
    if (reg && reg in CPI_SERIES) setCpiRegion(reg);
    const fromYr = num("from");
    if (fromYr !== null) setCpiStartYear(fromYr);
    const toYr = num("to");
    if (toYr !== null) setCpiEndYear(toYr);
  }, []);

  const fmtMoney = (val: number, decimals = 2, curOverride?: CurrencyCode) => {
    const activeCur = curOverride || currency;
    try {
      return new Intl.NumberFormat(intlLocale, {
        style: "currency",
        currency: activeCur,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0);
    } catch {
      return `${CURRENCY_META[activeCur].symbol}${(Number.isFinite(val) ? val : 0).toFixed(decimals)}`;
    }
  };
  const fmtPct = (val: number, digits = 2) => `${(Number.isFinite(val) ? val : 0).toFixed(digits)}%`;
  const cSym = CURRENCY_META[currency].symbol;

  const forwardResult = useMemo(
    () =>
      calculateForwardInflation({
        startingAmount,
        annualInflationPct,
        years,
        direction,
      }),
    [startingAmount, annualInflationPct, years, direction]
  );

  const cpiCfg = CPI_SERIES[cpiRegion];
  const cpiResult = useMemo(
    () =>
      calculateHistoricalCpi({
        region: cpiRegion,
        amount: cpiAmount,
        startYear: cpiStartYear,
        endYear: cpiEndYear,
      }),
    [cpiRegion, cpiAmount, cpiStartYear, cpiEndYear]
  );

  const fisherResult = useMemo(
    () =>
      analyzeRealReturnAndSalary({
        amount: fisherAmount,
        nominalReturnPct,
        inflationPct: fisherInflationPct,
        taxRatePct,
        years: fisherYears,
      }),
    [fisherAmount, nominalReturnPct, fisherInflationPct, taxRatePct, fisherYears]
  );

  const handleRegionChange = (region: CpiRegionCode) => {
    setCpiRegion(region);
    const nextCfg = CPI_SERIES[region];
    if (cpiStartYear < nextCfg.minYear) setCpiStartYear(nextCfg.minYear);
    if (cpiEndYear > nextCfg.maxYear) setCpiEndYear(nextCfg.maxYear);
  };

  const applyPreset = (preset: "us" | "es" | "fr" | "de") => {
    if (preset === "us") {
      setCurrency("USD");
      setStartingAmount(30000);
      setAnnualInflationPct(4.0);
      setYears(15);
      setDirection("forward");
      setCpiRegion("US_CPI");
      setCpiAmount(1000);
      setCpiStartYear(1990);
      setCpiEndYear(2026);
      setFisherAmount(50000);
      setNominalReturnPct(5.0);
      setFisherInflationPct(3.0);
      setTaxRatePct(22);
      setFisherYears(10);
    } else if (preset === "es") {
      setCurrency("EUR");
      setStartingAmount(25000);
      setAnnualInflationPct(3.5);
      setYears(20);
      setDirection("forward");
      setCpiRegion("EUR_HICP");
      setCpiAmount(10000);
      setCpiStartYear(2000);
      setCpiEndYear(2026);
      setFisherAmount(25000);
      setNominalReturnPct(6.5);
      setFisherInflationPct(3.5);
      setTaxRatePct(19);
      setFisherYears(20);
    } else if (preset === "fr") {
      setCurrency("EUR");
      setStartingAmount(50000);
      setAnnualInflationPct(2.8);
      setYears(15);
      setDirection("forward");
      setCpiRegion("EUR_HICP");
      setCpiAmount(10000);
      setCpiStartYear(2000);
      setCpiEndYear(2026);
      setFisherAmount(50000);
      setNominalReturnPct(4.0);
      setFisherInflationPct(2.8);
      setTaxRatePct(30);
      setFisherYears(15);
    } else {
      setCurrency("EUR");
      setStartingAmount(25000);
      setAnnualInflationPct(2.5);
      setYears(15);
      setDirection("forward");
      setCpiRegion("EUR_HICP");
      setCpiAmount(10000);
      setCpiStartYear(2000);
      setCpiEndYear(2026);
      setFisherAmount(25000);
      setNominalReturnPct(3.5);
      setFisherInflationPct(2.5);
      setTaxRatePct(26.375);
      setFisherYears(15);
    }
  };

  const handleCopyShareLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams({
      cur: currency,
      tab: activeTab,
      amount: String(startingAmount),
      rate: String(annualInflationPct),
      years: String(years),
      dir: direction,
      region: cpiRegion,
      from: String(cpiStartYear),
      to: String(cpiEndYear),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = buildInflationCsv(forwardResult.yearlySchedule, {
      year: t("yearCol"),
      futureCost: t("futureCostTitle"),
      purchasingPower: t("purchasingPowerTitle"),
      cumulativeInflation: t("cumulativeInflationTitle"),
      powerLoss: t("powerLossCol"),
    });
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `inflation-projection-${currency.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Inline SVG Divergence Chart (Future Cost vs. Purchasing Power)
  const svgW = 480;
  const svgH = 190;
  const padL = 14;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const sched = forwardResult.yearlySchedule;
  const maxFwdY = Math.max(
    1,
    ...sched.map((r) => Math.max(r.futureCost, r.purchasingPower))
  );

  const costPath = useMemo(() => {
    const denom = Math.max(1, sched.length - 1);
    return sched
      .map((r, i) => {
        const x = padL + (i / denom) * plotW;
        const y = padT + plotH * (1 - r.futureCost / maxFwdY);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [sched, maxFwdY, plotW, plotH]);

  const powerPath = useMemo(() => {
    const denom = Math.max(1, sched.length - 1);
    return sched
      .map((r, i) => {
        const x = padL + (i / denom) * plotW;
        const y = padT + plotH * (1 - r.purchasingPower / maxFwdY);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [sched, maxFwdY, plotW, plotH]);

  // Inline SVG Historical CPI Curve
  const cpiSeries = cpiResult.series;
  const maxCpiY = Math.max(1, ...cpiSeries.map((p) => p.equivalentValue));
  const minCpiY = Math.min(maxCpiY, ...cpiSeries.map((p) => p.equivalentValue)) * 0.92;
  const cpiRangeY = Math.max(1, maxCpiY - minCpiY);
  const cpiPath = useMemo(() => {
    const denom = Math.max(1, cpiSeries.length - 1);
    return cpiSeries
      .map((pt, i) => {
        const x = padL + (i / denom) * plotW;
        const y = padT + plotH * (1 - (pt.equivalentValue - minCpiY) / cpiRangeY);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [cpiSeries, minCpiY, cpiRangeY, plotW, plotH]);

  const yearChoices = useMemo(() => {
    const arr: number[] = [];
    for (let y = cpiCfg.minYear; y <= cpiCfg.maxYear; y++) arr.push(y);
    return arr;
  }, [cpiCfg.minYear, cpiCfg.maxYear]);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Studio Header */}
        <div className="bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 px-5 sm:px-6 py-5 text-white">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{t("title")}</h2>
              <p className="text-sm text-slate-300 mt-1">{t("desc")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-800/90 p-1 border border-slate-700">
                {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                      currency === code ? "bg-orange-500 text-white shadow-sm" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100"
              >
                {copiedLink ? t("copied") : t("shareLink")}
              </button>
            </div>
          </div>

          {/* 4 Regional Quick-Start Presets */}
          <div className="mt-4 pt-3 border-t border-slate-700/70 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider mr-1">
              {t("presetsLabel")}:
            </span>
            <button
              type="button"
              onClick={() => applyPreset("us")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-orange-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetUs")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("es")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-orange-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetEs")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("fr")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-orange-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetFr")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("de")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-orange-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetDe")}
            </button>
          </div>
        </div>

        {/* 3-Mode Tab Navigation */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 pt-3 flex gap-2 overflow-x-auto">
          {(
            [
              ["forward", t("tabForward")],
              ["cpi", t("tabCpi")],
              ["fisher", t("tabFisher")],
            ] as Array<[ActiveTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 whitespace-nowrap transition-colors ${
                activeTab === id
                  ? "border-orange-600 text-orange-700 bg-white"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ================= MODE 1: FORWARD & BACKWARD COMPOUND INFLATION ================= */}
        {activeTab === "forward" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 space-y-4">
              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setDirection("forward")}
                  className={`py-2 text-xs font-bold rounded-md transition-colors ${
                    direction === "forward" ? "bg-white text-orange-700 shadow-sm" : "text-slate-600"
                  }`}
                >
                  {t("dirForward")}
                </button>
                <button
                  type="button"
                  onClick={() => setDirection("backward")}
                  className={`py-2 text-xs font-bold rounded-md transition-colors ${
                    direction === "backward" ? "bg-white text-orange-700 shadow-sm" : "text-slate-600"
                  }`}
                >
                  {t("dirBackward")}
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t("startingAmount")}
                </label>
                <div className="relative">
                  <span className="absolute start-3 top-2.5 text-slate-500 text-sm">{cSym}</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={startingAmount}
                    onChange={(e) => setStartingAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("inflationRate")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={-10}
                      max={50}
                      step={0.1}
                      value={annualInflationPct}
                      onChange={(e) => setAnnualInflationPct(Number(e.target.value))}
                      className="w-full ps-3 pe-8 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                    />
                    <span className="absolute end-3 top-2.5 text-slate-500 text-sm">%</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("years")}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={years}
                    onChange={(e) => setYears(Math.max(1, Math.min(60, Number(e.target.value))))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
              </div>

              {/* Quick Rate Chips */}
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2">
                  {t("rateBenchmarksTitle")}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[2.0, 2.5, 3.0, 4.0, 5.0, 8.0].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setAnnualInflationPct(rate)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md border ${
                        Math.abs(annualInflationPct - rate) < 0.05
                          ? "bg-orange-600 text-white border-orange-600"
                          : "bg-white text-slate-700 border-slate-300 hover:bg-orange-50"
                      }`}
                    >
                      {rate.toFixed(1)}%
                    </button>
                  ))}
                </div>
              </div>

              {forwardResult.exactDoublingYears !== null && (
                <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 text-xs text-amber-950">
                  <span className="font-bold block">{t("halvingTitle")}</span>
                  <span className="mt-0.5 block">
                    {t("halvingExact")}: <strong>{forwardResult.exactDoublingYears.toFixed(1)} {t("yearsUnit")}</strong>
                    {" · "}
                    {t("rule72Label")}: <strong>{forwardResult.ruleOf72Years?.toFixed(1)} {t("yearsUnit")}</strong>
                  </span>
                </div>
              )}
            </div>

            <div className="xl:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-rose-50/80 border border-rose-200 rounded-xl p-4">
                  <span className="text-xs font-bold uppercase text-rose-800">{t("futureCostTitle")}</span>
                  <div className="text-2xl font-extrabold text-rose-950 mt-1">
                    {fmtMoney(forwardResult.futureCost)}
                  </div>
                  <span className="text-[11px] text-rose-800 mt-1 block">
                    +{fmtPct(forwardResult.cumulativeInflationPct, 2)}
                  </span>
                </div>

                <div className="bg-orange-50/80 border border-orange-200 rounded-xl p-4">
                  <span className="text-xs font-bold uppercase text-orange-800">{t("purchasingPowerTitle")}</span>
                  <div className="text-2xl font-extrabold text-orange-950 mt-1">
                    {fmtMoney(forwardResult.purchasingPower)}
                  </div>
                  <span className="text-[11px] text-orange-800 mt-1 block">
                    -{fmtMoney(Math.max(0, forwardResult.purchasingPowerLossAmount), 0)} ({fmtPct(forwardResult.purchasingPowerLossPct, 1)})
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <span className="text-xs font-bold uppercase text-slate-600">{t("cumulativeInflationTitle")}</span>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">
                    {fmtPct(forwardResult.cumulativeInflationPct, 2)}
                  </div>
                  <span className="text-[11px] text-slate-600 mt-1 block">
                    {years} {t("yearsUnit")} @ {fmtPct(annualInflationPct, 2)}
                  </span>
                </div>
              </div>

              {/* Inline SVG Divergence Chart */}
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    {t("divergenceChartTitle")}
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] font-semibold">
                    <span className="flex items-center gap-1 text-rose-700">
                      <span className="w-2.5 h-0.5 bg-rose-600 inline-block" />
                      {t("futureCostTitle")}
                    </span>
                    <span className="flex items-center gap-1 text-orange-700">
                      <span className="w-2.5 h-0.5 bg-orange-500 inline-block" />
                      {t("purchasingPowerTitle")}
                    </span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-48" role="img" aria-label={t("divergenceChartTitle")}>
                  {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                    <line
                      key={f}
                      x1={padL}
                      x2={svgW - padR}
                      y1={padT + plotH * f}
                      y2={padT + plotH * f}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-700"
                      strokeDasharray="3 3"
                    />
                  ))}
                  <path d={costPath} fill="none" stroke="currentColor" className="text-rose-600 dark:text-rose-400" strokeWidth="2.5" strokeLinecap="round" />
                  <path d={powerPath} fill="none" stroke="currentColor" className="text-orange-500 dark:text-orange-400" strokeWidth="2.5" strokeLinecap="round" />
                  <text x={padL} y={svgH - 6} className="fill-slate-400 text-[10px]">
                    {t("yearCol")} 0
                  </text>
                  <text x={svgW - padR} y={svgH - 6} textAnchor="end" className="fill-slate-400 text-[10px]">
                    {t("yearCol")} {years}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODE 2: MULTI-REGION HISTORICAL CPI ================= */}
        {activeTab === "cpi" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t("cpiRegionLabel")}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ["US_CPI", t("regionUs")],
                      ["EUR_HICP", t("regionEur")],
                      ["UK_CPI", t("regionUk")],
                      ["CHF_LIK", t("regionChf")],
                    ] as Array<[CpiRegionCode, string]>
                  ).map(([code, lbl]) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleRegionChange(code)}
                      className={`py-2 px-3 text-xs font-bold rounded-lg border text-left transition-colors ${
                        cpiRegion === code
                          ? "bg-orange-600 text-white border-orange-600"
                          : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t("startingAmount")}
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={cpiAmount}
                  onChange={(e) => setCpiAmount(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("fromYearLabel")}</label>
                  <select
                    value={cpiStartYear}
                    onChange={(e) => setCpiStartYear(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                  >
                    {yearChoices.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("toYearLabel")}</label>
                  <select
                    value={cpiEndYear}
                    onChange={(e) => setCpiEndYear(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-semibold"
                  >
                    {yearChoices.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-slate-500">{t("cpiFootnote")}</p>
            </div>

            <div className="xl:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-orange-50/80 border border-orange-200 rounded-xl p-4">
                  <span className="text-xs font-bold uppercase text-orange-800">{t("cpiAdjustedLabel")}</span>
                  <div className="text-2xl font-extrabold text-orange-950 mt-1">
                    {fmtMoney(cpiResult.adjustedValue, 2, cpiCfg.currency)}
                  </div>
                  <span className="text-[11px] text-orange-800 mt-1 block">
                    {cpiResult.startYear} → {cpiResult.endYear}
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <span className="text-xs font-bold uppercase text-slate-600">{t("cumulativeInflationTitle")}</span>
                  <div className="text-2xl font-extrabold text-rose-700 mt-1">
                    {cpiResult.cumulativeInflationPct >= 0 ? "+" : ""}
                    {fmtPct(cpiResult.cumulativeInflationPct, 2)}
                  </div>
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    CPI: {cpiResult.startCpi.toFixed(1)} → {cpiResult.endCpi.toFixed(1)}
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <span className="text-xs font-bold uppercase text-slate-600">{t("cagrAvgLabel")}</span>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">
                    {fmtPct(cpiResult.averageAnnualCagrPct, 2)}
                  </div>
                  <span className="text-[11px] text-slate-500 mt-1 block">{t("perYearUnit")}</span>
                </div>
              </div>

              {/* Inline SVG Historical CPI Curve */}
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  {t("cpiChartTitle")} ({cpiResult.startYear}–{cpiResult.endYear})
                </h3>
                <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-44" role="img" aria-label={t("cpiChartTitle")}>
                  {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                    <line
                      key={f}
                      x1={padL}
                      x2={svgW - padR}
                      y1={padT + plotH * f}
                      y2={padT + plotH * f}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-700"
                      strokeDasharray="3 3"
                    />
                  ))}
                  <path d={cpiPath} fill="none" stroke="currentColor" className="text-orange-600 dark:text-orange-400" strokeWidth="2.5" strokeLinecap="round" />
                  <text x={padL} y={svgH - 6} className="fill-slate-400 text-[10px]">
                    {Math.min(cpiResult.startYear, cpiResult.endYear)}
                  </text>
                  <text x={svgW - padR} y={svgH - 6} textAnchor="end" className="fill-slate-400 text-[10px]">
                    {Math.max(cpiResult.startYear, cpiResult.endYear)}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODE 3: FISHER AFTER-TAX REAL YIELD & RAISE CHECK ================= */}
        {activeTab === "fisher" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("fisherAmountLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={fisherAmount}
                    onChange={(e) => setFisherAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("years")}</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={fisherYears}
                    onChange={(e) => setFisherYears(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("nominalYieldLabel")}</label>
                  <input
                    type="number"
                    step={0.1}
                    value={nominalReturnPct}
                    onChange={(e) => setNominalReturnPct(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("inflationRate")}</label>
                  <input
                    type="number"
                    step={0.1}
                    value={fisherInflationPct}
                    onChange={(e) => setFisherInflationPct(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("taxRateLabel")}</label>
                <input
                  type="number"
                  min={0}
                  max={70}
                  step={0.5}
                  value={taxRatePct}
                  onChange={(e) => setTaxRatePct(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                />
              </div>
            </div>

            <div className="xl:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className={`rounded-xl p-5 border ${
                    fisherResult.beatsInflationAfterTax
                      ? "bg-emerald-50 border-emerald-200"
                      : "bg-rose-50 border-rose-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-slate-700">{t("afterTaxRealLabel")}</span>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                        fisherResult.beatsInflationAfterTax ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
                      }`}
                    >
                      {fisherResult.beatsInflationAfterTax ? t("beatsBadge") : t("losesBadge")}
                    </span>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-950 mt-2">
                    {fisherResult.afterTaxFisherRealPct >= 0 ? "+" : ""}
                    {fmtPct(fisherResult.afterTaxFisherRealPct, 2)}
                  </div>
                  <div className="text-xs text-slate-600 mt-1.5">
                    {t("preTaxRealLabel")}: <strong>{fmtPct(fisherResult.preTaxFisherRealPct, 2)}</strong>
                    {" · "}
                    {t("afterTaxNomLabel")}: <strong>{fmtPct(fisherResult.afterTaxNominalPct, 2)}</strong>
                  </div>
                </div>

                <div className="rounded-xl p-5 border border-slate-200 bg-white">
                  <span className="text-xs font-bold uppercase text-slate-500">{t("breakEvenYieldLabel")}</span>
                  <div className="text-3xl font-extrabold text-orange-700 mt-2">
                    {fmtPct(fisherResult.breakEvenPreTaxPct, 2)}
                  </div>
                  <div className="text-xs text-slate-600 mt-1.5">{t("breakEvenHint")}</div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="bg-slate-50 rounded-lg p-3">
                  <span className="text-xs text-slate-500 block">{t("afterTaxNomEndLabel")}</span>
                  <span className="font-bold text-slate-900">{fmtMoney(fisherResult.afterTaxNominalEndingValue, 0)}</span>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <span className="text-xs text-slate-500 block">{t("afterTaxRealEndLabel")}</span>
                  <span className="font-bold text-slate-900">{fmtMoney(fisherResult.afterTaxRealEndingValue, 0)}</span>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <span className="text-xs text-slate-500 block">{t("realGainLossLabel")}</span>
                  <span
                    className={`font-bold ${
                      fisherResult.realGainOrLossAmount >= 0 ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {fisherResult.realGainOrLossAmount >= 0 ? "+" : ""}
                    {fmtMoney(fisherResult.realGainOrLossAmount, 0)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Yearly Inflation Projection Schedule & CSV Export */}
      {activeTab === "forward" && sched.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900">{t("scheduleTitle")}</h3>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-orange-600 hover:bg-orange-700 dark:bg-orange-500 dark:hover:bg-orange-600 text-white transition-colors"
            >
              {t("downloadCsv")}
            </button>
          </div>
          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="px-5 py-3 font-semibold">{t("yearCol")}</th>
                  <th className="px-5 py-3 font-semibold text-right">{t("futureCostTitle")}</th>
                  <th className="px-5 py-3 font-semibold text-right">{t("purchasingPowerTitle")}</th>
                  <th className="px-5 py-3 font-semibold text-right">{t("cumulativeInflationTitle")}</th>
                  <th className="px-5 py-3 font-semibold text-right">{t("powerLossCol")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sched.map((row) => (
                  <tr key={row.year} className="hover:bg-slate-50/70">
                    <td className="px-5 py-2.5 font-semibold text-slate-900">{row.year}</td>
                    <td className="px-5 py-2.5 text-right font-medium text-rose-700">{fmtMoney(row.futureCost)}</td>
                    <td className="px-5 py-2.5 text-right font-medium text-orange-700">{fmtMoney(row.purchasingPower)}</td>
                    <td className="px-5 py-2.5 text-right text-slate-700">{fmtPct(row.cumulativeInflationPct, 2)}</td>
                    <td className="px-5 py-2.5 text-right text-slate-600">{fmtPct(row.purchasingPowerLossPct, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
