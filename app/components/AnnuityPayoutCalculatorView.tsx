"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "../../lib/types";
import {
  calculateFixedTermPayout,
  calculateFixedAmountDuration,
  solveRequiredLumpSum,
  buildAnnuityPayoutCsv,
  PayoutFrequency,
  PayoutTiming,
  AnnuityTaxRegime,
} from "../../lib/utils/annuityPayoutEngine";

type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD" | "CHF";
type ActiveTab = "fixedTerm" | "fixedAmount" | "reversePv";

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

export const AnnuityPayoutCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations("AnnuityPayoutCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";

  const [currency, setCurrency] = useState<CurrencyCode>(locale === "en" ? "USD" : "EUR");
  const [activeTab, setActiveTab] = useState<ActiveTab>("fixedTerm");
  const [copiedLink, setCopiedLink] = useState(false);

  // Shared core inputs
  const [principal, setPrincipal] = useState<number>(locale === "en" ? 300000 : 250000);
  const [annualReturnPct, setAnnualReturnPct] = useState<number>(locale === "en" ? 5.0 : 4.5);
  const [payoutYears, setPayoutYears] = useState<number>(20);
  const [frequency, setFrequency] = useState<PayoutFrequency>("monthly");
  const [timing, setTiming] = useState<PayoutTiming>("end");
  const [targetLegacyBalance, setTargetLegacyBalance] = useState<number>(0);
  const [inflationPct, setInflationPct] = useState<number>(2.5);
  const [taxRatePct, setTaxRatePct] = useState<number>(locale === "en" ? 22 : 20);
  const [taxRegime, setTaxRegime] = useState<AnnuityTaxRegime>("non_qualified");

  // Mode 2 input
  const [desiredPeriodicPayout, setDesiredPeriodicPayout] = useState<number>(locale === "en" ? 2200 : 1800);

  // Mode 3 input
  const [desiredIncomeTarget, setDesiredIncomeTarget] = useState<number>(locale === "en" ? 2500 : 2000);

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
    if (tab === "fixedTerm" || tab === "fixedAmount" || tab === "reversePv") setActiveTab(tab);
    const p = num("principal");
    if (p !== null && p > 0) setPrincipal(p);
    const r = num("rate");
    if (r !== null && r >= 0) setAnnualReturnPct(r);
    const y = num("years");
    if (y !== null && y >= 1 && y <= 60) setPayoutYears(y);
    const freq = params.get("freq") as PayoutFrequency | null;
    if (freq === "monthly" || freq === "quarterly" || freq === "semiannually" || freq === "annually") {
      setFrequency(freq);
    }
    const tim = params.get("timing") as PayoutTiming | null;
    if (tim === "end" || tim === "beginning") setTiming(tim);
    const leg = num("legacy");
    if (leg !== null && leg >= 0) setTargetLegacyBalance(leg);
    const inf = num("inf");
    if (inf !== null && inf >= 0) setInflationPct(inf);
    const pmt = num("payout");
    if (pmt !== null && pmt > 0) setDesiredPeriodicPayout(pmt);
  }, []);

  const fmtMoney = (val: number, decimals = 2) => {
    try {
      return new Intl.NumberFormat(intlLocale, {
        style: "currency",
        currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(Number.isFinite(val) ? val : 0);
    } catch {
      return `${CURRENCY_META[currency].symbol}${(Number.isFinite(val) ? val : 0).toFixed(decimals)}`;
    }
  };
  const fmtPct = (val: number, digits = 2) => `${(Number.isFinite(val) ? val : 0).toFixed(digits)}%`;
  const cSym = CURRENCY_META[currency].symbol;

  const fixedTermResult = useMemo(
    () =>
      calculateFixedTermPayout({
        principal,
        annualReturnPct,
        payoutYears,
        frequency,
        timing,
        targetLegacyBalance,
        inflationPct,
        taxRatePct,
        taxRegime,
      }),
    [principal, annualReturnPct, payoutYears, frequency, timing, targetLegacyBalance, inflationPct, taxRatePct, taxRegime]
  );

  const fixedAmountResult = useMemo(
    () =>
      calculateFixedAmountDuration({
        principal,
        annualReturnPct,
        desiredPeriodicPayout,
        frequency,
        timing,
        inflationPct,
        taxRatePct,
        taxRegime,
      }),
    [principal, annualReturnPct, desiredPeriodicPayout, frequency, timing, inflationPct, taxRatePct, taxRegime]
  );

  const reverseResult = useMemo(
    () =>
      solveRequiredLumpSum({
        desiredPeriodicIncome: desiredIncomeTarget,
        annualReturnPct,
        payoutYears,
        frequency,
        timing,
        targetLegacyBalance,
      }),
    [desiredIncomeTarget, annualReturnPct, payoutYears, frequency, timing, targetLegacyBalance]
  );

  const activeSchedule =
    activeTab === "fixedAmount"
      ? fixedAmountResult.yearlySchedule
      : fixedTermResult.yearlySchedule;

  const applyPreset = (preset: "us" | "es" | "fr" | "de") => {
    if (preset === "us") {
      setCurrency("USD");
      setPrincipal(300000);
      setAnnualReturnPct(5.0);
      setPayoutYears(20);
      setFrequency("monthly");
      setTiming("end");
      setTargetLegacyBalance(0);
      setInflationPct(2.5);
      setTaxRatePct(22);
      setTaxRegime("non_qualified");
      setDesiredPeriodicPayout(2200);
      setDesiredIncomeTarget(2500);
    } else if (preset === "es") {
      setCurrency("EUR");
      setPrincipal(250000);
      setAnnualReturnPct(5.4);
      setPayoutYears(20);
      setFrequency("monthly");
      setTiming("end");
      setTargetLegacyBalance(0);
      setInflationPct(2.5);
      setTaxRatePct(19);
      setTaxRegime("non_qualified");
      setDesiredPeriodicPayout(2000);
      setDesiredIncomeTarget(2000);
    } else if (preset === "fr") {
      setCurrency("EUR");
      setPrincipal(250000);
      setAnnualReturnPct(4.5);
      setPayoutYears(20);
      setFrequency("monthly");
      setTiming("end");
      setTargetLegacyBalance(0);
      setInflationPct(2.5);
      setTaxRatePct(15);
      setTaxRegime("non_qualified");
      setDesiredPeriodicPayout(1800);
      setDesiredIncomeTarget(1800);
    } else {
      setCurrency("EUR");
      setPrincipal(250000);
      setAnnualReturnPct(4.5);
      setPayoutYears(20);
      setFrequency("monthly");
      setTiming("end");
      setTargetLegacyBalance(100000);
      setInflationPct(2.0);
      setTaxRatePct(26.375);
      setTaxRegime("non_qualified");
      setDesiredPeriodicPayout(1800);
      setDesiredIncomeTarget(2000);
    }
  };

  const handleCopyShareLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams({
      cur: currency,
      tab: activeTab,
      principal: String(principal),
      rate: String(annualReturnPct),
      years: String(payoutYears),
      freq: frequency,
      timing,
      legacy: String(targetLegacyBalance),
      inf: String(inflationPct),
      payout: String(desiredPeriodicPayout),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = buildAnnuityPayoutCsv(activeSchedule, {
      year: t("yearCol"),
      startingBalance: t("startBalCol"),
      annualWithdrawal: t("grossWithdrawalCol"),
      annualInterest: t("interestCol"),
      annualTax: t("taxCol"),
      netWithdrawal: t("netWithdrawalCol"),
      realWithdrawal: t("realWithdrawalCol"),
      endingBalance: t("endBalCol"),
    });
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `annuity-payout-schedule-${currency.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Inline SVG Donut geometry (Principal vs Interest Earned)
  const activePrincipal = activeTab === "reversePv" ? reverseResult.requiredPrincipal : principal;
  const activeInterest =
    activeTab === "fixedAmount"
      ? fixedAmountResult.totalInterestEarned
      : activeTab === "reversePv"
      ? reverseResult.impliedInterestEarned
      : fixedTermResult.totalInterestEarned;
  const donutTotal = Math.max(1, activePrincipal + activeInterest);
  const rDonut = 44;
  const circ = 2 * Math.PI * rDonut;
  const pLen = (activePrincipal / donutTotal) * circ;
  const iLen = (activeInterest / donutTotal) * circ;

  // Inline SVG Balance Trajectory Chart
  const maxBal = Math.max(
    1,
    principal,
    ...activeSchedule.map((r) => Math.max(r.startingBalance, r.endingBalance))
  );
  const svgW = 460;
  const svgH = 176;
  const padL = 12;
  const padR = 12;
  const padT = 16;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const balPath = useMemo(() => {
    const pts: Array<[number, number]> = [[padL, padT + plotH * (1 - principal / maxBal)]];
    const count = Math.max(1, activeSchedule.length);
    activeSchedule.forEach((row, idx) => {
      const x = padL + ((idx + 1) / count) * plotW;
      const y = padT + plotH * (1 - row.endingBalance / maxBal);
      pts.push([x, y]);
    });
    return pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  }, [activeSchedule, principal, maxBal, plotW, plotH]);

  const balAreaPath = useMemo(() => {
    if (!balPath) return "";
    return `${balPath} L${(svgW - padR).toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;
  }, [balPath, svgW, padR, padT, plotH]);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Studio Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 px-5 sm:px-6 py-5 text-white">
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
                      currency === code ? "bg-blue-500 text-white shadow-sm" : "text-slate-300 hover:text-white"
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
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-blue-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetUs")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("es")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-blue-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetEs")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("fr")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-blue-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetFr")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("de")}
              className="px-2.5 py-1 text-xs font-medium rounded-full bg-slate-800/90 hover:bg-blue-600/80 border border-slate-700 text-slate-200"
            >
              {t("presetDe")}
            </button>
          </div>
        </div>

        {/* 3-Mode Tabs */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 pt-3 flex gap-2 overflow-x-auto">
          {(
            [
              ["fixedTerm", t("tabFixedTerm")],
              ["fixedAmount", t("tabFixedAmount")],
              ["reversePv", t("tabReversePv")],
            ] as Array<[ActiveTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 whitespace-nowrap transition-colors ${
                activeTab === id
                  ? "border-blue-600 text-blue-700 bg-white"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Inputs Panel */}
          <div className="xl:col-span-5 space-y-4">
            {activeTab !== "reversePv" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("startingPrincipal")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 text-sm">{cSym}</span>
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      value={principal}
                      onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("annualReturn")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={40}
                      step={0.1}
                      value={annualReturnPct}
                      onChange={(e) => setAnnualReturnPct(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-3 pe-8 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                    />
                    <span className="absolute end-3 top-2.5 text-slate-500 text-sm">%</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("targetIncomeLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 text-sm">{cSym}</span>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={desiredIncomeTarget}
                      onChange={(e) => setDesiredIncomeTarget(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("annualReturn")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={40}
                      step={0.1}
                      value={annualReturnPct}
                      onChange={(e) => setAnnualReturnPct(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-3 pe-8 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                    />
                    <span className="absolute end-3 top-2.5 text-slate-500 text-sm">%</span>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeTab === "fixedAmount" ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("desiredPayout")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 text-sm">{cSym}</span>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={desiredPeriodicPayout}
                      onChange={(e) => setDesiredPeriodicPayout(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-9 pe-3 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t("payoutTerm")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={payoutYears}
                      onChange={(e) => setPayoutYears(Math.max(1, Number(e.target.value)))}
                      className="w-full ps-3 pe-12 py-2 text-sm border border-slate-300 rounded-lg font-semibold"
                    />
                    <span className="absolute end-3 top-2.5 text-slate-500 text-xs">{t("yearsSuffix")}</span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t("payoutFrequency")}
                </label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as PayoutFrequency)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                >
                  <option value="monthly">{t("monthly")}</option>
                  <option value="quarterly">{t("quarterly")}</option>
                  <option value="semiannually">{t("semiannually")}</option>
                  <option value="annually">{t("annually")}</option>
                </select>
              </div>
            </div>

            {/* Timing & Residual Legacy Section */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  {t("timingLabel")}
                </span>
                <div className="inline-flex rounded-md bg-slate-200/80 p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setTiming("end")}
                    className={`px-2 py-0.5 rounded ${
                      timing === "end" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    {t("timingEnd")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTiming("beginning")}
                    className={`px-2 py-0.5 rounded ${
                      timing === "beginning" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    {t("timingBeginning")}
                  </button>
                </div>
              </div>

              {activeTab !== "fixedAmount" && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    {t("legacyTargetLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-2.5 top-2 text-xs text-slate-500">{cSym}</span>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={targetLegacyBalance}
                      onChange={(e) => setTargetLegacyBalance(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-8 pe-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Inflation & Tax Section (Modes 1 & 2) */}
            {activeTab !== "reversePv" && (
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    {t("inflationTaxTitle")}
                  </span>
                  <div className="inline-flex rounded-md bg-slate-200/80 p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setTaxRegime("non_qualified")}
                      className={`px-2 py-0.5 rounded ${
                        taxRegime === "non_qualified" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                      }`}
                    >
                      {t("taxNonQualified")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTaxRegime("qualified")}
                      className={`px-2 py-0.5 rounded ${
                        taxRegime === "qualified" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                      }`}
                    >
                      {t("taxQualified")}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("inflationLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      step={0.25}
                      value={inflationPct}
                      onChange={(e) => setInflationPct(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {t("taxRateLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      step={1}
                      value={taxRatePct}
                      onChange={(e) => setTaxRatePct(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg bg-white font-medium"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Results & SVG Charts Panel */}
          <div className="xl:col-span-7 space-y-5">
            {activeTab === "fixedTerm" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-800">
                      {t("payoutAmount")}
                    </span>
                    <div className="text-3xl font-extrabold text-blue-950 mt-1">
                      {fmtMoney(fixedTermResult.periodicPayout)}
                    </div>
                    <div className="text-xs text-blue-800 mt-1.5 flex flex-wrap gap-x-3">
                      <span>
                        {t("afterTaxPayoutLabel")}: <strong>{fmtMoney(fixedTermResult.afterTaxPeriodicPayout)}</strong>
                      </span>
                      <span>
                        {t("perpetuityFloorLabel")}: <strong>{fmtMoney(fixedTermResult.perpetuityPeriodicPayout)}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                      {t("totalPayout")}
                    </span>
                    <div className="text-3xl font-extrabold text-emerald-950 mt-1">
                      {fmtMoney(fixedTermResult.totalGrossWithdrawn, 0)}
                    </div>
                    <div className="text-xs text-emerald-800 mt-1.5">
                      {t("totalInterest")}: <strong>{fmtMoney(fixedTermResult.totalInterestEarned, 0)}</strong>
                      {" · "}
                      {t("exclusionRatioLabel")}: <strong>{fmtPct(fixedTermResult.exclusionRatioPct, 1)}</strong>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {t("realFinalPayoutLabel")}
                    </span>
                    <div className="text-2xl font-bold text-slate-900 mt-1">
                      {fmtMoney(fixedTermResult.finalYearRealPeriodicPayout)}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {t("purchasingPowerLabel")}: <strong>{fmtPct(fixedTermResult.purchasingPowerRetainedPct, 1)}</strong>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {t("indexedStartLabel")}
                    </span>
                    <div className="text-2xl font-bold text-slate-900 mt-1">
                      {fmtMoney(fixedTermResult.inflationIndexedStartPayout)}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {t("realReturnLabel")}: <strong>{fmtPct(fixedTermResult.realReturnRatePct, 2)}</strong>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === "fixedAmount" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className={`rounded-xl p-4 border ${
                    fixedAmountResult.isPerpetual
                      ? "bg-emerald-50 border-emerald-200"
                      : "bg-blue-50/80 border-blue-200"
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    {t("estimatedDuration")}
                  </span>
                  <div className="text-3xl font-extrabold text-slate-950 mt-1">
                    {fixedAmountResult.isPerpetual
                      ? t("perpetualBadge")
                      : `${fixedAmountResult.durationYears} ${t("yearsSuffix")} ${fixedAmountResult.durationMonths} ${t("monthsSuffix")}`}
                  </div>
                  <div className="text-xs text-slate-700 mt-1.5">
                    {t("perpetuityFloorLabel")}: <strong>{fmtMoney(fixedAmountResult.perpetuityPeriodicPayout)}</strong>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {fixedAmountResult.isPerpetual ? t("thirtyYrWithdrawnLabel") : t("totalPayout")}
                  </span>
                  <div className="text-3xl font-extrabold text-slate-900 mt-1">
                    {fmtMoney(fixedAmountResult.totalGrossWithdrawn, 0)}
                  </div>
                  <div className="text-xs text-slate-600 mt-1.5">
                    {t("totalInterest")}: <strong>{fmtMoney(fixedAmountResult.totalInterestEarned, 0)}</strong>
                    {" · "}
                    {t("afterTaxPayoutLabel")}: <strong>{fmtMoney(fixedAmountResult.afterTaxPeriodicPayout)}</strong>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "reversePv" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-800">
                      {t("requiredPrincipalLabel")}
                    </span>
                    <div className="text-3xl font-extrabold text-blue-950 mt-1">
                      {fmtMoney(reverseResult.requiredPrincipal, 0)}
                    </div>
                    <div className="text-xs text-blue-800 mt-1.5">
                      {t("totalPayout")}: <strong>{fmtMoney(reverseResult.totalGrossPayouts, 0)}</strong>
                    </div>
                  </div>
                  <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                      {t("perpetualNestEggLabel")}
                    </span>
                    <div className="text-3xl font-extrabold text-emerald-950 mt-1">
                      {fmtMoney(reverseResult.perpetualPrincipal, 0)}
                    </div>
                    <div className="text-xs text-emerald-800 mt-1.5">
                      {t("annualIncomeLabel")}: <strong>{fmtMoney(reverseResult.desiredAnnualIncome, 0)}</strong>
                    </div>
                  </div>
                </div>

                {/* 3%–7% Return Sensitivity Table */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-xs font-bold uppercase text-slate-600">
                    {t("rateSensitivityTitle")}
                  </div>
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2">{t("annualReturn")}</th>
                        <th className="px-4 py-2 text-right">{t("requiredPrincipalLabel")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reverseResult.rateSensitivity.map((row) => (
                        <tr
                          key={row.annualReturnPct}
                          className={Math.abs(row.annualReturnPct - annualReturnPct) < 0.05 ? "bg-blue-50/70 font-semibold" : ""}
                        >
                          <td className="px-4 py-2 text-slate-900">{fmtPct(row.annualReturnPct, 1)}</td>
                          <td className="px-4 py-2 text-right text-blue-900 font-semibold">
                            {fmtMoney(row.requiredPrincipal, 0)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Adaptive Inline SVG Charts */}
            {activeTab !== "reversePv" && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 self-start">
                    {t("summaryTitle")}
                  </h3>
                  <svg viewBox="0 0 120 120" className="w-36 h-36" role="img" aria-label={t("summaryTitle")}>
                    <circle cx="60" cy="60" r={rDonut} fill="none" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="14" />
                    <circle
                      cx="60"
                      cy="60"
                      r={rDonut}
                      fill="none"
                      className="stroke-blue-600 dark:stroke-blue-400"
                      strokeWidth="14"
                      strokeDasharray={`${pLen} ${circ - pLen}`}
                      transform="rotate(-90 60 60)"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r={rDonut}
                      fill="none"
                      className="stroke-emerald-500 dark:stroke-emerald-400"
                      strokeWidth="14"
                      strokeDasharray={`${iLen} ${circ - iLen}`}
                      strokeDashoffset={-pLen}
                      transform="rotate(-90 60 60)"
                    />
                    <text x="60" y="57" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold">
                      {fmtPct((activeInterest / donutTotal) * 100, 1)}
                    </text>
                    <text x="60" y="70" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">
                      {t("interestCol")}
                    </text>
                  </svg>
                  <div className="w-full mt-2 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
                        {t("principalLabel")}
                      </span>
                      <span className="font-semibold">{fmtMoney(activePrincipal, 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                        {t("totalInterest")}
                      </span>
                      <span className="font-semibold text-emerald-700">{fmtMoney(activeInterest, 0)}</span>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      {t("chartTitle")}
                    </h3>
                    <span className="text-[11px] font-medium text-blue-700">{t("remainingBalance")}</span>
                  </div>
                  <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-44" role="img" aria-label={t("chartTitle")}>
                    {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                      <line
                        key={f}
                        x1={padL}
                        x2={svgW - padR}
                        y1={padT + plotH * f}
                        y2={padT + plotH * f}
                        className="stroke-slate-200 dark:stroke-slate-700"
                        strokeDasharray="3 3"
                      />
                    ))}
                    <path d={balAreaPath} className="fill-blue-500/15 dark:fill-blue-400/20" />
                    <path d={balPath} fill="none" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="2.5" strokeLinecap="round" />
                    <text x={padL} y={svgH - 6} className="fill-slate-400 text-[10px]">
                      {t("yearCol")} 0
                    </text>
                    <text x={svgW - padR} y={svgH - 6} textAnchor="end" className="fill-slate-400 text-[10px]">
                      {t("yearCol")} {activeSchedule.length}
                    </text>
                  </svg>
                  <div className="flex justify-between text-xs text-slate-600 border-t border-slate-100 pt-2">
                    <span>
                      {t("startBalCol")}: <strong>{fmtMoney(principal, 0)}</strong>
                    </span>
                    <span>
                      {t("endBalCol")}:{" "}
                      <strong>
                        {fmtMoney(
                          activeSchedule.length > 0
                            ? activeSchedule[activeSchedule.length - 1].endingBalance
                            : 0,
                          0
                        )}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Annual Drawdown Schedule & RFC-4180 CSV Export */}
      {activeSchedule.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900">{t("scheduleTitle")}</h3>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white transition-colors"
            >
              {t("downloadCsv")}
            </button>
          </div>
          <div className="overflow-x-auto max-h-[440px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t("yearCol")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("startBalCol")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("grossWithdrawalCol")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("interestCol")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("netWithdrawalCol")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("realWithdrawalCol")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("endBalCol")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeSchedule.map((row) => (
                  <tr key={row.year} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-semibold text-slate-900">{row.year}</td>
                    <td className="px-4 py-2.5 text-right text-slate-600">{fmtMoney(row.startingBalance, 0)}</td>
                    <td className="px-4 py-2.5 text-right font-medium text-blue-700">{fmtMoney(row.annualWithdrawal, 0)}</td>
                    <td className="px-4 py-2.5 text-right text-emerald-700">{fmtMoney(row.annualInterest, 0)}</td>
                    <td className="px-4 py-2.5 text-right text-slate-800">{fmtMoney(row.netAnnualWithdrawal, 0)}</td>
                    <td className="px-4 py-2.5 text-right text-amber-700">{fmtMoney(row.realAnnualWithdrawal, 0)}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-slate-900">{fmtMoney(row.endingBalance, 0)}</td>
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
