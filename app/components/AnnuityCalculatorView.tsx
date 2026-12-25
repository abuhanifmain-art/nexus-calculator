"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  calculateAnnuityAccumulation,
  calculateImmediatePayout,
  calculateDeferredAnnuity,
  buildAnnuityCsv,
  ANNUITY_PRESETS,
  ANNUITY_CURRENCY_META,
  AnnuityCurrency,
  AnnuityFrequency,
  AnnuityTiming,
  AnnuityTab,
  AnnuityPreset,
} from "@/lib/utils/annuityEngine";

const INTL_LOCALES: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
};

interface Props {
  calcDef?: CalculatorDef;
}

export const AnnuityCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations("AnnuityCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";

  const defaultPreset = useMemo<AnnuityPreset>(() => {
    if (locale === "es") return ANNUITY_PRESETS[1];
    if (locale === "fr") return ANNUITY_PRESETS[2];
    if (locale === "de") return ANNUITY_PRESETS[3];
    return ANNUITY_PRESETS[0];
  }, [locale]);

  const [activeTab, setActiveTab] = useState<AnnuityTab>(defaultPreset.tab);
  const [currency, setCurrency] = useState<AnnuityCurrency>(defaultPreset.currency);
  const [copiedLink, setCopiedLink] = useState(false);

  // Mode 1 & Mode 3 Accumulation inputs
  const [startingPrincipal, setStartingPrincipal] = useState<number>(defaultPreset.startingPrincipal);
  const [periodicContribution, setPeriodicContribution] = useState<number>(defaultPreset.periodicContribution);
  const [annualRatePct, setAnnualRatePct] = useState<number>(defaultPreset.annualRatePct);
  const [annualFeePct, setAnnualFeePct] = useState<number>(defaultPreset.annualFeePct);
  const [years, setYears] = useState<number>(defaultPreset.years);
  const [frequency, setFrequency] = useState<AnnuityFrequency>(defaultPreset.frequency);
  const [timing, setTiming] = useState<AnnuityTiming>(defaultPreset.timing);
  const [annualContributionGrowthPct, setAnnualContributionGrowthPct] = useState<number>(0);
  const [inflationRatePct, setInflationRatePct] = useState<number>(defaultPreset.inflationRatePct);

  // Mode 2 & Mode 3 Payout inputs
  const [lumpSum, setLumpSum] = useState<number>(defaultPreset.lumpSum);
  const [targetPeriodicPayment, setTargetPeriodicPayment] = useState<number>(defaultPreset.targetPeriodicPayment);
  const [payoutYears, setPayoutYears] = useState<number>(defaultPreset.payoutYears);
  const [payoutRatePct, setPayoutRatePct] = useState<number>(defaultPreset.payoutRatePct);
  const [payoutColaPct, setPayoutColaPct] = useState<number>(0);
  const [marginalTaxRatePct, setMarginalTaxRatePct] = useState<number>(defaultPreset.marginalTaxRatePct);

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

    const cur = params.get("cur")?.toUpperCase() as AnnuityCurrency | undefined;
    if (cur && cur in ANNUITY_CURRENCY_META) setCurrency(cur);
    const tab = params.get("tab") as AnnuityTab | null;
    if (tab === "accumulate" || tab === "payout" || tab === "deferred") setActiveTab(tab);

    const p0 = num("p0");
    if (p0 !== null && p0 >= 0) setStartingPrincipal(p0);
    const pmt = num("pmt");
    if (pmt !== null && pmt >= 0) setPeriodicContribution(pmt);
    const r = num("r");
    if (r !== null && r >= -10 && r <= 25) setAnnualRatePct(r);
    const fee = num("fee");
    if (fee !== null && fee >= 0 && fee <= 8) setAnnualFeePct(fee);
    const yrs = num("yrs");
    if (yrs !== null && yrs >= 1 && yrs <= 50) setYears(Math.round(yrs));
    const freq = num("freq");
    if (freq === 12 || freq === 4 || freq === 2 || freq === 1) setFrequency(freq);
    const tim = params.get("tim");
    if (tim === "ordinary" || tim === "due") setTiming(tim);
    const ls = num("ls");
    if (ls !== null && ls >= 0) setLumpSum(ls);
    const pyrs = num("pyrs");
    if (pyrs !== null && pyrs >= 1 && pyrs <= 50) setPayoutYears(Math.round(pyrs));
  }, []);

  const accumResult = useMemo(
    () =>
      calculateAnnuityAccumulation({
        startingPrincipal,
        periodicContribution,
        annualRatePct,
        annualFeePct,
        years,
        frequency,
        timing,
        annualContributionGrowthPct,
        inflationRatePct,
      }),
    [
      startingPrincipal,
      periodicContribution,
      annualRatePct,
      annualFeePct,
      years,
      frequency,
      timing,
      annualContributionGrowthPct,
      inflationRatePct,
    ]
  );

  const payoutResult = useMemo(
    () =>
      calculateImmediatePayout({
        lumpSum,
        targetPeriodicPayment,
        annualRatePct: payoutRatePct,
        annualFeePct,
        payoutYears,
        frequency,
        timing,
        annualColaPct: payoutColaPct,
        marginalTaxRatePct,
      }),
    [
      lumpSum,
      targetPeriodicPayment,
      payoutRatePct,
      annualFeePct,
      payoutYears,
      frequency,
      timing,
      payoutColaPct,
      marginalTaxRatePct,
    ]
  );

  const deferredResult = useMemo(
    () =>
      calculateDeferredAnnuity({
        accum: {
          startingPrincipal,
          periodicContribution,
          annualRatePct,
          annualFeePct,
          years,
          frequency,
          timing,
          annualContributionGrowthPct,
          inflationRatePct,
        },
        payoutYears,
        payoutAnnualRatePct: payoutRatePct,
        payoutAnnualFeePct: annualFeePct,
        payoutColaPct,
        marginalTaxRatePct,
      }),
    [
      startingPrincipal,
      periodicContribution,
      annualRatePct,
      annualFeePct,
      years,
      frequency,
      timing,
      annualContributionGrowthPct,
      inflationRatePct,
      payoutYears,
      payoutRatePct,
      payoutColaPct,
      marginalTaxRatePct,
    ]
  );

  const sym = ANNUITY_CURRENCY_META[currency].symbol;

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

  const freqSuffix =
    frequency === 12
      ? t("freqMoShort")
      : frequency === 4
      ? t("freqQtrShort")
      : frequency === 2
      ? t("freqSemiShort")
      : t("freqYrShort");

  const applyPreset = (p: AnnuityPreset) => {
    setActiveTab(p.tab);
    setCurrency(p.currency);
    setStartingPrincipal(p.startingPrincipal);
    setPeriodicContribution(p.periodicContribution);
    setAnnualRatePct(p.annualRatePct);
    setAnnualFeePct(p.annualFeePct);
    setYears(p.years);
    setFrequency(p.frequency);
    setTiming(p.timing);
    setAnnualContributionGrowthPct(0);
    setInflationRatePct(p.inflationRatePct);
    setLumpSum(p.lumpSum);
    setTargetPeriodicPayment(p.targetPeriodicPayment);
    setPayoutYears(p.payoutYears);
    setPayoutRatePct(p.payoutRatePct);
    setPayoutColaPct(0);
    setMarginalTaxRatePct(p.marginalTaxRatePct);
  };

  const handleReset = () => {
    applyPreset(defaultPreset);
  };

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("cur", currency);
    params.set("tab", activeTab);
    params.set("p0", String(startingPrincipal));
    params.set("pmt", String(periodicContribution));
    params.set("r", String(annualRatePct));
    if (annualFeePct > 0) params.set("fee", String(annualFeePct));
    params.set("yrs", String(years));
    params.set("freq", String(frequency));
    params.set("tim", timing);
    params.set("ls", String(lumpSum));
    params.set("pyrs", String(payoutYears));
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleExportCsv = () => {
    const csv = buildAnnuityCsv(accumResult, {
      year: t("colYear"),
      principal: t("colPrincipal"),
      netBalance: t("colNetBal"),
      grossNoFee: t("colNoFeeBal"),
      feeDrag: t("colFeeDrag"),
      realBalance: t("colRealBal"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `annuity-${years}yr-schedule.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure SVG 1: Accumulation Growth & Fee-Drag Curve
  const curveSvg = useMemo(() => {
    const w = 620;
    const h = 235;
    const padL = 66;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const rows = accumResult.yearlySchedule;
    const n = Math.max(1, rows.length - 1);
    const maxY = Math.max(
      1,
      ...rows.map((r) => Math.max(r.grossNoFeeBalance, r.netBalance, r.cumulativePrincipal))
    );
    const xFor = (yr: number) => padL + (yr / n) * plotW;
    const yFor = (val: number) => padT + (1 - Math.max(0, val) / maxY) * plotH;

    const ptsGross = rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.grossNoFeeBalance).toFixed(1)}`).join(" ");
    const ptsNet = rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.netBalance).toFixed(1)}`).join(" ");
    const ptsPrin = rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.cumulativePrincipal).toFixed(1)}`).join(" ");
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

    return { w, h, padL, padR, ptsGross, ptsNet, ptsPrin, areaNet, yTicks, xTicks };
  }, [accumResult.yearlySchedule, sym]);

  // Pure SVG 2: Ending Composition Donut
  const donut = useMemo(() => {
    const raw =
      activeTab === "payout"
        ? [
            { key: "prin", label: t("sliceReturnOfPrin"), value: lumpSum, color: "#475569" },
            { key: "int", label: t("sliceInterestEarned"), value: Math.max(0, payoutResult.totalInterestInPayouts), color: "#059669" },
          ].filter((s) => s.value > 0.5)
        : [
            { key: "prin", label: t("slicePrincipal"), value: accumResult.totalPrincipalContributed, color: "#475569" },
            { key: "int", label: t("sliceInterestEarned"), value: Math.max(0, accumResult.totalInterestEarned), color: "#059669" },
            { key: "fee", label: t("sliceFeeDrag"), value: accumResult.totalFeeDrag, color: "#e11d48" },
          ].filter((s) => s.value > 0.5);

    const total = raw.reduce((acc, s) => acc + s.value, 0) || 1;
    const radius = 52;
    const circ = 2 * Math.PI * radius;
    let offset = 0;
    return {
      radius,
      circ,
      hasData: total > 1,
      items: raw.map((s) => {
        const frac = s.value / total;
        const dash = frac * circ;
        const out = { ...s, pct: frac * 100, dash, offset };
        offset += dash;
        return out;
      }),
    };
  }, [activeTab, lumpSum, payoutResult, accumResult, t]);

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {t("badge")}
            </span>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1" role="group" aria-label={t("currencyLabel")}>
              {(Object.keys(ANNUITY_CURRENCY_META) as AnnuityCurrency[]).map((code) => (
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
          {ANNUITY_PRESETS.map((p) => {
            const key =
              p.id === "usDeferred"
                ? "presetUsDeferred"
                : p.id === "esImmediate250k"
                ? "presetEsImmediate"
                : p.id === "frTarget1500"
                ? "presetFrTarget"
                : "presetDeAnspar";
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
              { id: "accumulate", label: t("tabAccumulate") },
              { id: "payout", label: t("tabPayout") },
              { id: "deferred", label: t("tabDeferred") },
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
        {/* Left Inputs */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
          {/* Shared Frequency & Ordinary/Due Timing */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("sectionTiming")}</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("frequencyLabel")}</label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(Number(e.target.value) as AnnuityFrequency)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-white"
                >
                  <option value={12}>{t("freqMonthly")}</option>
                  <option value={4}>{t("freqQuarterly")}</option>
                  <option value={2}>{t("freqSemiAnnual")}</option>
                  <option value={1}>{t("freqAnnual")}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("timingLabel")}</label>
                <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setTiming("ordinary")}
                    className={`py-1.5 text-xs font-semibold rounded-lg ${
                      timing === "ordinary" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    {t("timingOrdinary")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTiming("due")}
                    className={`py-1.5 text-xs font-semibold rounded-lg ${
                      timing === "due" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    {t("timingDue")}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Accumulation Inputs (Modes 1 & 3) */}
          {activeTab !== "payout" && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700">{t("sectionAccum")}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("startingPrincipalLabel")}</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={startingPrincipal}
                      onChange={(e) => setStartingPrincipal(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t("periodicContribLabel")}</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={periodicContribution}
                      onChange={(e) => setPeriodicContribution(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("annualRateLabel")}</label>
                  <input
                    type="number"
                    min={-10}
                    max={25}
                    step={0.25}
                    value={annualRatePct}
                    onChange={(e) => setAnnualRatePct(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("accumYearsLabel")}</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    step={1}
                    value={years}
                    onChange={(e) => setYears(Math.min(50, Math.max(1, Math.round(Number(e.target.value) || 1))))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("annualFeeLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    step={0.1}
                    value={annualFeePct}
                    onChange={(e) => setAnnualFeePct(Math.min(8, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("inflationLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    step={0.25}
                    value={inflationRatePct}
                    onChange={(e) => setInflationRatePct(Math.min(15, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("contribGrowthLabel")}</label>
                <input
                  type="number"
                  min={0}
                  max={15}
                  step={0.5}
                  value={annualContributionGrowthPct}
                  onChange={(e) => setAnnualContributionGrowthPct(Math.min(15, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
            </div>
          )}

          {/* Payout Inputs (Modes 2 & 3) */}
          {activeTab !== "accumulate" && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">{t("sectionPayout")}</h3>
              {activeTab === "payout" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t("lumpSumLabel")}</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                      <input
                        type="number"
                        min={0}
                        step={10000}
                        value={lumpSum}
                        onChange={(e) => setLumpSum(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t("targetPmtLabel")}</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={targetPeriodicPayment}
                        onChange={(e) => setTargetPeriodicPayment(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-blue-200 text-sm font-semibold text-slate-900"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("payoutRateLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step={0.2}
                    value={payoutRatePct}
                    onChange={(e) => setPayoutRatePct(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("payoutYearsLabel")}</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    step={1}
                    value={payoutYears}
                    onChange={(e) => setPayoutYears(Math.min(50, Math.max(1, Math.round(Number(e.target.value) || 1))))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("colaLabel")}</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    step={0.5}
                    value={payoutColaPct}
                    onChange={(e) => setPayoutColaPct(Math.min(10, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("taxRateLabel")}</label>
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
          )}
        </div>

        {/* Right Results Column */}
        <div className="lg:col-span-7 space-y-5">
          {activeTab === "accumulate" && (
            <>
              <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-md">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
                      {t("heroFvLabel")} ({accumResult.years} {t("freqYrShort")})
                    </p>
                    <p className="text-3xl sm:text-4xl font-extrabold mt-1">{fmtMoney(accumResult.futureValue, 2)}</p>
                    <p className="text-xs text-emerald-100 mt-1">
                      {t("pvStreamNote")}: <strong>{fmtMoney(accumResult.presentValueOfPayments, 2)}</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-emerald-100">{t("dueBonusLabel")}</p>
                    <p className="text-xl font-bold text-amber-200">+{fmtMoney(accumResult.ordinaryVsDueDelta, 2)}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiPrincipal")}</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{fmtMoney(accumResult.totalPrincipalContributed)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiInterest")}</p>
                  <p className="text-lg font-bold text-emerald-700 mt-0.5">{fmtMoney(accumResult.totalInterestEarned)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiRealFv")}</p>
                  <p className="text-lg font-bold text-blue-700 mt-0.5">{fmtMoney(accumResult.realFutureValue)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiFeeDrag")}</p>
                  <p className="text-lg font-bold text-rose-600 mt-0.5">-{fmtMoney(accumResult.totalFeeDrag)}</p>
                </div>
              </div>

              {/* Pure SVG 1: Growth & Fee-Drag Curve */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-800">{t("chartCurveTitle")}</h3>
                  <div className="flex flex-wrap gap-3 text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-rose-600">
                      <span className="w-3 h-1 rounded bg-rose-400 inline-block" />
                      {t("colNoFeeBal")}
                    </span>
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <span className="w-3 h-1 rounded bg-emerald-600 inline-block" />
                      {t("colNetBal")}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <span className="w-3 h-1 rounded bg-slate-400 inline-block" />
                      {t("colPrincipal")}
                    </span>
                  </div>
                </div>
                <svg viewBox={`0 0 ${curveSvg.w} ${curveSvg.h}`} className="w-full h-auto" role="img" aria-label={t("chartCurveTitle")}>
                  {curveSvg.yTicks.map((tk, i) => (
                    <g key={i}>
                      <line x1={curveSvg.padL} y1={tk.y} x2={curveSvg.w - curveSvg.padR} y2={tk.y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x={curveSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 text-[10px]">
                        {tk.label}
                      </text>
                    </g>
                  ))}
                  <polygon points={curveSvg.areaNet} fill="#10b981" fillOpacity="0.14" />
                  <polyline fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="5 4" points={curveSvg.ptsGross} />
                  <polyline fill="none" stroke="#059669" strokeWidth="3" points={curveSvg.ptsNet} />
                  <polyline fill="none" stroke="#64748b" strokeWidth="2" points={curveSvg.ptsPrin} />
                  {curveSvg.xTicks.map((tk) => (
                    <text key={tk.yr} x={tk.x} y={curveSvg.h - 6} textAnchor="middle" className="fill-slate-500 text-[10px]">
                      {tk.yr}
                    </text>
                  ))}
                </svg>
              </div>
            </>
          )}

          {activeTab === "payout" && (
            <>
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-2xl p-5 shadow-md">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-blue-100 font-semibold">
                      {t("heroPayoutLabel")} ({payoutYears} {t("freqYrShort")})
                    </p>
                    <p className="text-3xl sm:text-4xl font-extrabold mt-1">
                      {fmtMoney(payoutResult.year1PeriodicPayment, 2)}{" "}
                      <span className="text-base font-normal text-blue-100">/ {freqSuffix}</span>
                    </p>
                    <p className="text-xs text-blue-100 mt-1">
                      {t("afterTaxPmtNote")}: <strong>{fmtMoney(payoutResult.afterTaxYear1Payment, 2)}/{freqSuffix}</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-blue-100">{t("exclusionRatioLabel")}</p>
                    <p className="text-2xl font-bold">{fmtPct(payoutResult.exclusionRatioPct, 1)}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiTotalPayouts")}</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{fmtMoney(payoutResult.totalGrossPayouts)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiPayoutInterest")}</p>
                  <p className="text-lg font-bold text-emerald-700 mt-0.5">{fmtMoney(payoutResult.totalInterestInPayouts)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiPayoutRate")}</p>
                  <p className="text-lg font-bold text-blue-700 mt-0.5">{fmtPct(payoutResult.payoutRatePctOfPrincipal, 2)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiReqLumpSum")}</p>
                  <p className="text-lg font-bold text-indigo-700 mt-0.5">{fmtMoney(payoutResult.requiredLumpSumForTarget)}</p>
                </div>
              </div>
            </>
          )}

          {activeTab === "deferred" && (
            <>
              <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-md">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
                      {t("heroDeferredIncome")} ({years}y → {payoutYears}y)
                    </p>
                    <p className="text-3xl sm:text-4xl font-extrabold mt-1">
                      {fmtMoney(deferredResult.payout.year1PeriodicPayment, 2)}{" "}
                      <span className="text-base font-normal text-emerald-100">/ {freqSuffix}</span>
                    </p>
                    <p className="text-xs text-emerald-100 mt-1">
                      {t("accumCorpusNote")}: <strong>{fmtMoney(deferredResult.accumulation.futureValue)}</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-emerald-100">{t("yieldOnCostLabel")}</p>
                    <p className="text-2xl font-bold text-amber-200">
                      {fmtPct(deferredResult.effectiveIncomeYieldOnCostPct, 1)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiOrigContrib")}</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{fmtMoney(deferredResult.totalOriginalContributions)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiLifetimePayouts")}</p>
                  <p className="text-lg font-bold text-emerald-700 mt-0.5">{fmtMoney(deferredResult.payout.totalGrossPayouts)}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("kpiLifetimeInterest")}</p>
                  <p className="text-lg font-bold text-blue-700 mt-0.5">{fmtMoney(deferredResult.totalLifetimeInterest)}</p>
                </div>
              </div>
            </>
          )}

          {/* Pure SVG 2: Composition Donut (all 3 tabs) */}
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
                    {activeTab === "payout"
                      ? fmtPct(payoutResult.exclusionRatioPct, 0)
                      : fmtPct(accumResult.netAnnualRatePct, 1)}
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

          {/* Yearly Accumulation Table + CSV */}
          {activeTab !== "payout" && (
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
              <div className="overflow-x-auto max-h-[320px] overflow-y-auto border border-slate-200 rounded-xl">
                <table className="w-full text-xs sm:text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] sticky top-0 border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2 font-semibold">{t("colYear")}</th>
                      <th className="px-3 py-2 font-semibold">{t("colPrincipal")}</th>
                      <th className="px-3 py-2 font-semibold">{t("colNetBal")}</th>
                      <th className="px-3 py-2 font-semibold">{t("colNoFeeBal")}</th>
                      <th className="px-3 py-2 font-semibold">{t("colFeeDrag")}</th>
                      <th className="px-3 py-2 font-semibold">{t("colRealBal")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {accumResult.yearlySchedule
                      .filter((r) => r.year > 0)
                      .map((r) => (
                        <tr key={r.year} className="hover:bg-slate-50">
                          <td className="px-3 py-2 font-semibold text-slate-800">{r.year}</td>
                          <td className="px-3 py-2">{fmtMoney(r.cumulativePrincipal)}</td>
                          <td className="px-3 py-2 font-bold text-emerald-700">{fmtMoney(r.netBalance)}</td>
                          <td className="px-3 py-2 text-slate-600">{fmtMoney(r.grossNoFeeBalance)}</td>
                          <td className="px-3 py-2 text-rose-600">-{fmtMoney(r.feeDragCumulative)}</td>
                          <td className="px-3 py-2 text-blue-700">{fmtMoney(r.realBalance)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
