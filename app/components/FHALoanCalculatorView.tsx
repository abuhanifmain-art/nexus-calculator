"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  FHA_2026_LIMITS,
  FHA_PRESETS,
  FhaMode,
  PropertyUnits,
  calculateFhaLoan,
  compareFhaVsConventional,
  evaluateFhaQualification,
  generateFhaCsv,
} from "@/lib/utils/fhaLoanEngine";

interface Props {
  calcDef: CalculatorDef;
}

export const FHALoanCalculatorView: React.FC<Props> = () => {
  const t = useTranslations("FhaLoanCalculator");
  const locale = useLocale();

  const init = FHA_PRESETS[0];

  const [mode, setMode] = useState<FhaMode>("payment");
  const [homePrice, setHomePrice] = useState<number>(init.input.homePrice);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(init.input.downPaymentPct);
  const [interestRatePct, setInterestRatePct] = useState<number>(init.input.interestRatePct);
  const [loanTermYears, setLoanTermYears] = useState<number>(init.input.loanTermYears);
  const [financeUfmip, setFinanceUfmip] = useState<boolean>(init.input.financeUfmip);
  const [autoHudMip, setAutoHudMip] = useState<boolean>(init.input.autoHudMip);
  const [customAnnualMipPct, setCustomAnnualMipPct] = useState<number>(init.input.customAnnualMipPct);
  const [annualPropertyTax, setAnnualPropertyTax] = useState<number>(init.input.annualPropertyTax);
  const [annualHomeInsurance, setAnnualHomeInsurance] = useState<number>(
    init.input.annualHomeInsurance
  );
  const [monthlyHoa, setMonthlyHoa] = useState<number>(init.input.monthlyHoa);
  const [closingCostsPct, setClosingCostsPct] = useState<number>(init.input.closingCostsPct);
  const [propertyUnits, setPropertyUnits] = useState<PropertyUnits>(init.input.propertyUnits);

  // Mode 2 Conventional comparison inputs
  const [convDownPct, setConvDownPct] = useState<number>(init.convDownPct);
  const [convRatePct, setConvRatePct] = useState<number>(init.convRatePct);
  const [convPmiAnnualPct, setConvPmiAnnualPct] = useState<number>(init.convPmiAnnualPct);

  // Mode 3 Qualification inputs
  const [grossAnnualIncome, setGrossAnnualIncome] = useState<number>(init.grossAnnualIncome);
  const [monthlyOtherDebts, setMonthlyOtherDebts] = useState<number>(init.monthlyOtherDebts);
  const [creditScore, setCreditScore] = useState<number>(init.creditScore);

  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search);
    const qm = q.get("mode");
    if (qm === "payment" || qm === "compare" || qm === "qualify") setMode(qm);
    const num = (k: string, fn: (v: number) => void) => {
      const v = q.get(k);
      if (v !== null && v !== "" && Number.isFinite(Number(v))) fn(Number(v));
    };
    num("price", setHomePrice);
    num("dp", setDownPaymentPct);
    num("r", setInterestRatePct);
    num("yrs", setLoanTermYears);
    num("tax", setAnnualPropertyTax);
    num("ins", setAnnualHomeInsurance);
    num("hoa", setMonthlyHoa);
    num("inc", setGrossAnnualIncome);
    num("fico", setCreditScore);
    if (q.get("uf") === "0") setFinanceUfmip(false);
    if (q.get("uf") === "1") setFinanceUfmip(true);
  }, []);

  const fmt = (val: number, decimals = 0) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0);

  const fmtCompact = (val: number) => {
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `$${Math.round(val / 1_000)}k`;
    return `$${Math.round(val)}`;
  };

  const applyPreset = (id: string) => {
    const p = FHA_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setHomePrice(p.input.homePrice);
    setDownPaymentPct(p.input.downPaymentPct);
    setInterestRatePct(p.input.interestRatePct);
    setLoanTermYears(p.input.loanTermYears);
    setFinanceUfmip(p.input.financeUfmip);
    setAutoHudMip(p.input.autoHudMip);
    setCustomAnnualMipPct(p.input.customAnnualMipPct);
    setAnnualPropertyTax(p.input.annualPropertyTax);
    setAnnualHomeInsurance(p.input.annualHomeInsurance);
    setMonthlyHoa(p.input.monthlyHoa);
    setClosingCostsPct(p.input.closingCostsPct);
    setPropertyUnits(p.input.propertyUnits);
    setConvDownPct(p.convDownPct);
    setConvRatePct(p.convRatePct);
    setConvPmiAnnualPct(p.convPmiAnnualPct);
    setGrossAnnualIncome(p.grossAnnualIncome);
    setMonthlyOtherDebts(p.monthlyOtherDebts);
    setCreditScore(p.creditScore);
  };

  const fha = useMemo(
    () =>
      calculateFhaLoan({
        homePrice,
        downPaymentPct,
        interestRatePct,
        loanTermYears,
        financeUfmip,
        autoHudMip,
        customAnnualMipPct,
        annualPropertyTax,
        annualHomeInsurance,
        monthlyHoa,
        closingCostsPct,
        propertyUnits,
      }),
    [
      homePrice,
      downPaymentPct,
      interestRatePct,
      loanTermYears,
      financeUfmip,
      autoHudMip,
      customAnnualMipPct,
      annualPropertyTax,
      annualHomeInsurance,
      monthlyHoa,
      closingCostsPct,
      propertyUnits,
    ]
  );

  const comparison = useMemo(
    () =>
      compareFhaVsConventional({
        homePrice,
        fhaDownPct: downPaymentPct,
        fhaRatePct: interestRatePct,
        convDownPct,
        convRatePct,
        convPmiAnnualPct,
        loanTermYears,
        annualPropertyTax,
        annualHomeInsurance,
        monthlyHoa,
        closingCostsPct,
      }),
    [
      homePrice,
      downPaymentPct,
      interestRatePct,
      convDownPct,
      convRatePct,
      convPmiAnnualPct,
      loanTermYears,
      annualPropertyTax,
      annualHomeInsurance,
      monthlyHoa,
      closingCostsPct,
    ]
  );

  const qualification = useMemo(
    () =>
      evaluateFhaQualification({
        grossAnnualIncome,
        monthlyOtherDebts,
        creditScore,
        fhaMonthlyHousing: fha.initialMonthlyTotal,
        interestRatePct,
        loanTermYears,
        downPaymentPct,
        annualPropertyTax,
        annualHomeInsurance,
        monthlyHoa,
      }),
    [
      grossAnnualIncome,
      monthlyOtherDebts,
      creditScore,
      fha.initialMonthlyTotal,
      interestRatePct,
      loanTermYears,
      downPaymentPct,
      annualPropertyTax,
      annualHomeInsurance,
      monthlyHoa,
    ]
  );

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    url.searchParams.set("price", String(homePrice));
    url.searchParams.set("dp", String(downPaymentPct));
    url.searchParams.set("r", String(interestRatePct));
    url.searchParams.set("yrs", String(loanTermYears));
    url.searchParams.set("uf", financeUfmip ? "1" : "0");
    url.searchParams.set("tax", String(annualPropertyTax));
    url.searchParams.set("ins", String(annualHomeInsurance));
    url.searchParams.set("hoa", String(monthlyHoa));
    navigator.clipboard?.writeText(url.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = generateFhaCsv(fha, {
      year: t("csvYear"),
      endingBalance: t("csvBalance"),
      cumInterest: t("csvInterest"),
      cumMip: t("csvMip"),
      cumTotalPaid: t("csvTotalPaid"),
      mipStatus: t("csvMipStatus"),
      activeLabel: t("mipActiveBadge"),
      droppedLabel: t("mipDroppedBadge"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fha-loan-2026-${loanTermYears}yr.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const presetLabels: Record<string, string> = {
    fha_35_standard: t("presetStandard35"),
    fha_10_drop11: t("presetDrop11"),
    fha_15yr_lowmip: t("preset15YrLowMip"),
    fha_highcost_2026: t("presetHighCost"),
  };

  // Pure SVG Donut geometry (Monthly PITI + MIP)
  const totM = Math.max(1, fha.initialMonthlyTotal);
  const fPI = fha.monthlyPI / totM;
  const fMip = fha.monthlyMip / totM;
  const fTax = fha.monthlyTax / totM;
  const fIns = (fha.monthlyInsurance + fha.monthlyHoa) / totM;
  const donutR = 54;
  const donutC = 2 * Math.PI * donutR;

  // Pure SVG Cumulative Cost Curves (Mode 2)
  const svgW = 540;
  const svgH = 200;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxCum = Math.max(
    1,
    comparison.fhaLifetimeCost,
    comparison.convLifetimeCost
  );
  const pts = Math.max(1, comparison.fhaYearlyCum.length);
  const cx = (i: number) => padL + (pts > 1 ? (i / (pts - 1)) * plotW : 0);
  const cy = (v: number) => padT + plotH - (Math.max(0, v) / maxCum) * plotH;
  const fhaPath = comparison.fhaYearlyCum
    .map((v, i) => `${i === 0 ? "M" : "L"}${cx(i).toFixed(1)},${cy(v).toFixed(1)}`)
    .join(" ");
  const convPath = comparison.convYearlyCum
    .map((v, i) => `${i === 0 ? "M" : "L"}${cx(i).toFixed(1)},${cy(v).toFixed(1)}`)
    .join(" ");

  return (
    <div className="flex flex-col gap-6">
      {/* Mode Switcher, Presets & Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 gap-1">
            {(["payment", "compare", "qualify"] as FhaMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors ${
                  mode === m
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-700 hover:bg-white/80"
                }`}
              >
                {m === "payment"
                  ? t("modePayment")
                  : m === "compare"
                  ? t("modeCompare")
                  : t("modeQualify")}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              {copied ? t("linkCopied") : t("shareLink")}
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

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500">{t("presetsLabel")}:</span>
          {FHA_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-2.5 py-1 text-xs font-medium rounded-full border border-blue-200 bg-blue-50/70 text-blue-800 hover:bg-blue-100 transition-colors"
            >
              {presetLabels[p.id]}
            </button>
          ))}
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2">
            {t("inputsHeading")}
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("homePriceLabel")}</span>
              <input
                type="number"
                min={50000}
                step={5000}
                value={homePrice}
                onChange={(e) => setHomePrice(Number(e.target.value))}
                className="px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("downPaymentPctLabel")}</span>
              <input
                type="number"
                min={3.5}
                max={50}
                step={0.5}
                value={downPaymentPct}
                onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("interestRateLabel")}</span>
              <input
                type="number"
                min={0}
                max={15}
                step={0.125}
                value={interestRatePct}
                onChange={(e) => setInterestRatePct(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("loanTermLabel")}</span>
              <select
                value={loanTermYears}
                onChange={(e) => setLoanTermYears(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value={30}>30 {t("yearsShort")}</option>
                <option value={20}>20 {t("yearsShort")}</option>
                <option value={15}>15 {t("yearsShort")}</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("unitsLabel")}</span>
              <select
                value={propertyUnits}
                onChange={(e) => setPropertyUnits(Number(e.target.value) as PropertyUnits)}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value={1}>1 {t("unitShort")}</option>
                <option value={2}>2 {t("unitsShort")}</option>
                <option value={3}>3 {t("unitsShort")}</option>
                <option value={4}>4 {t("unitsShort")}</option>
              </select>
            </label>
          </div>

          {/* HUD MIP Controls */}
          <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-3 space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-indigo-950 cursor-pointer">
              <input
                type="checkbox"
                checked={financeUfmip}
                onChange={(e) => setFinanceUfmip(e.target.checked)}
                className="rounded text-indigo-600"
              />
              <span>{t("financeUfmipLabel")}</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-indigo-950 cursor-pointer">
              <input
                type="checkbox"
                checked={autoHudMip}
                onChange={(e) => setAutoHudMip(e.target.checked)}
                className="rounded text-indigo-600"
              />
              <span>
                {t("autoHudMipLabel")} ({fha.appliedAnnualMipPct.toFixed(2)}%)
              </span>
            </label>
            {!autoHudMip && (
              <label className="flex flex-col gap-1 pt-1">
                <span className="text-[11px] font-medium text-indigo-800">{t("customMipLabel")}</span>
                <input
                  type="number"
                  min={0}
                  max={2}
                  step={0.05}
                  value={customAnnualMipPct}
                  onChange={(e) => setCustomAnnualMipPct(Number(e.target.value))}
                  className="px-2.5 py-1.5 text-xs border border-indigo-200 rounded-lg bg-white"
                />
              </label>
            )}
          </div>

          {/* Taxes, Insurance, HOA, Closing */}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("propertyTaxLabel")}</span>
              <input
                type="number"
                min={0}
                step={200}
                value={annualPropertyTax}
                onChange={(e) => setAnnualPropertyTax(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("homeInsuranceLabel")}</span>
              <input
                type="number"
                min={0}
                step={100}
                value={annualHomeInsurance}
                onChange={(e) => setAnnualHomeInsurance(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("hoaLabel")}</span>
              <input
                type="number"
                min={0}
                step={25}
                value={monthlyHoa}
                onChange={(e) => setMonthlyHoa(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("closingCostsPctLabel")}</span>
              <input
                type="number"
                min={0}
                max={10}
                step={0.5}
                value={closingCostsPct}
                onChange={(e) => setClosingCostsPct(Number(e.target.value))}
                className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          {mode === "compare" && (
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-2.5">
              <h4 className="text-xs font-bold text-emerald-900 uppercase">{t("convInputsHeading")}</h4>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-emerald-900">{t("convDownLabel")}</span>
                  <input
                    type="number"
                    min={3}
                    max={50}
                    step={0.5}
                    value={convDownPct}
                    onChange={(e) => setConvDownPct(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-emerald-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-emerald-900">{t("convRateLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    step={0.125}
                    value={convRatePct}
                    onChange={(e) => setConvRatePct(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-emerald-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-emerald-900">{t("convPmiLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    max={3}
                    step={0.05}
                    value={convPmiAnnualPct}
                    onChange={(e) => setConvPmiAnnualPct(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-emerald-200 rounded-lg bg-white"
                  />
                </label>
              </div>
            </div>
          )}

          {mode === "qualify" && (
            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-2.5">
              <h4 className="text-xs font-bold text-amber-900 uppercase">{t("qualifyInputsHeading")}</h4>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("grossIncomeLabel")}</span>
                  <input
                    type="number"
                    min={10000}
                    step={2000}
                    value={grossAnnualIncome}
                    onChange={(e) => setGrossAnnualIncome(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("otherDebtsLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={monthlyOtherDebts}
                    onChange={(e) => setMonthlyOtherDebts(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("creditScoreLabel")}</span>
                  <input
                    type="number"
                    min={400}
                    max={850}
                    step={10}
                    value={creditScore}
                    onChange={(e) => setCreditScore(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Right Outputs */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* 2026 FHA Loan Limit Status Banner */}
          <div
            className={`rounded-xl border px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${
              fha.limitStatus === "within_floor"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : fha.limitStatus === "high_cost_only"
                ? "bg-amber-50 border-amber-200 text-amber-900"
                : "bg-rose-50 border-rose-200 text-rose-900"
            }`}
          >
            <span className="font-bold">
              {fha.limitStatus === "within_floor"
                ? t("limitWithinFloor")
                : fha.limitStatus === "high_cost_only"
                ? t("limitHighCostOnly")
                : t("limitExceedsCeiling")}
            </span>
            <span>
              {t("baseLoanShort")}: {fmt(fha.baseLoanAmount)} · {t("limitRangeShort")}:{" "}
              {fmt(fha.floorLimit)}–{fmt(fha.ceilingLimit)}
            </span>
          </div>

          {mode === "payment" && (
            <>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-800">
                      {t("monthlyPaymentHeading")}
                    </div>
                    <div className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-1">
                      {fmt(fha.initialMonthlyTotal)}
                      <span className="text-sm font-medium text-blue-700"> / {t("perMonthShort")}</span>
                    </div>
                    <div className="text-xs text-blue-800 mt-1">
                      {fha.mipIsLifeOfLoan
                        ? t("mipLifeNote")
                        : `${t("mipDropsYear11Note")}: ${fmt(fha.postMipMonthlyTotal)}/${t("perMonthShort")}`}
                    </div>
                  </div>
                  <div className="bg-white/90 rounded-xl border border-blue-200 p-3.5 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600">{t("cashToCloseLabel")}</span>
                      <span className="font-bold text-slate-900">{fmt(fha.cashToClose)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">{t("ufmipLabel")} (1.75%)</span>
                      <span className="font-bold text-indigo-800">{fmt(fha.upfrontMipAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">{t("totalFinancedLabel")}</span>
                      <span className="font-bold text-slate-900">{fmt(fha.totalFinancedLoan)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-blue-200/70 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <div className="text-blue-700">{t("piShort")}</div>
                    <div className="font-bold text-slate-900">{fmt(fha.monthlyPI)}</div>
                  </div>
                  <div>
                    <div className="text-blue-700">
                      {t("annualMipShort")} ({fha.appliedAnnualMipPct.toFixed(2)}%)
                    </div>
                    <div className="font-bold text-indigo-800">{fmt(fha.monthlyMip)}</div>
                  </div>
                  <div>
                    <div className="text-blue-700">{t("totalMipAllLabel")}</div>
                    <div className="font-bold text-rose-700">{fmt(fha.totalAllMipPaid)}</div>
                  </div>
                  <div>
                    <div className="text-blue-700">{t("totalInterestLabel")}</div>
                    <div className="font-bold text-slate-900">{fmt(fha.totalLoanInterest)}</div>
                  </div>
                </div>
              </div>

              {/* Pure Inline SVG PITI + MIP Donut */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="flex justify-center">
                  <svg viewBox="0 0 150 150" className="w-36 h-36" role="img" aria-label={t("breakdownHeading")}>
                    <circle cx="75" cy="75" r={donutR} fill="none" stroke="#e2e8f0" strokeWidth="18" />
                    <circle
                      cx="75"
                      cy="75"
                      r={donutR}
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="18"
                      strokeDasharray={`${fPI * donutC} ${donutC}`}
                      transform="rotate(-90 75 75)"
                    />
                    <circle
                      cx="75"
                      cy="75"
                      r={donutR}
                      fill="none"
                      stroke="#7c3aed"
                      strokeWidth="18"
                      strokeDasharray={`${fMip * donutC} ${donutC}`}
                      strokeDashoffset={-fPI * donutC}
                      transform="rotate(-90 75 75)"
                    />
                    <circle
                      cx="75"
                      cy="75"
                      r={donutR}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="18"
                      strokeDasharray={`${fTax * donutC} ${donutC}`}
                      strokeDashoffset={-(fPI + fMip) * donutC}
                      transform="rotate(-90 75 75)"
                    />
                    <circle
                      cx="75"
                      cy="75"
                      r={donutR}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="18"
                      strokeDasharray={`${fIns * donutC} ${donutC}`}
                      strokeDashoffset={-(fPI + fMip + fTax) * donutC}
                      transform="rotate(-90 75 75)"
                    />
                    <text x="75" y="72" textAnchor="middle" fontSize="10" fill="#64748b">
                      LTV
                    </text>
                    <text x="75" y="88" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
                      {fha.ltvPct.toFixed(1)}%
                    </text>
                  </svg>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="font-bold text-slate-800 uppercase">{t("breakdownHeading")}</div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" />
                      {t("piShort")}
                    </span>
                    <span className="font-bold">{fmt(fha.monthlyPI)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-violet-600 inline-block" />
                      {t("annualMipShort")}
                    </span>
                    <span className="font-bold">{fmt(fha.monthlyMip)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" />
                      {t("taxShort")}
                    </span>
                    <span className="font-bold">{fmt(fha.monthlyTax)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                      {t("insHoaShort")}
                    </span>
                    <span className="font-bold">{fmt(fha.monthlyInsurance + fha.monthlyHoa)}</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {mode === "compare" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-800">{t("compareHeading")}</h4>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800">
                  {comparison.crossoverMonth
                    ? `${t("crossoverLabel")}: ${t("monthShort")} ${comparison.crossoverMonth}`
                    : t("fhaStaysCheaperBadge")}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-1">
                  <div className="font-bold text-blue-900">
                    FHA ({downPaymentPct}% · {interestRatePct}%)
                  </div>
                  <div className="text-2xl font-extrabold text-blue-950">
                    {fmt(comparison.fhaInitialMonthly)}/{t("perMonthShort")}
                  </div>
                  <div className="text-blue-800">
                    {t("cashToCloseLabel")}: {fmt(comparison.fhaCashToClose)}
                  </div>
                  <div className="text-blue-800">
                    {t("tenYrOutflowLabel")}: {fmt(comparison.fha10YrCost)}
                  </div>
                  <div className="text-blue-900 font-semibold">
                    {t("lifetimeOutflowLabel")}: {fmt(comparison.fhaLifetimeCost)}
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-1">
                  <div className="font-bold text-emerald-900">
                    {t("conventionalLabel")} ({convDownPct}% · {convRatePct}%)
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-950">
                    {fmt(comparison.convInitialMonthly)}/{t("perMonthShort")}
                  </div>
                  <div className="text-emerald-800">
                    {t("cashToCloseLabel")}: {fmt(comparison.convCashToClose)}
                  </div>
                  <div className="text-emerald-800">
                    {t("tenYrOutflowLabel")}: {fmt(comparison.conv10YrCost)}
                  </div>
                  <div className="text-emerald-900 font-semibold">
                    {t("lifetimeOutflowLabel")}: {fmt(comparison.convLifetimeCost)}
                  </div>
                </div>
              </div>

              {/* Pure Inline SVG Cumulative Cost Curves */}
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label={t("compareHeading")}>
                {[0, 0.5, 1].map((frac) => {
                  const y = padT + plotH * (1 - frac);
                  return (
                    <g key={frac}>
                      <line x1={padL} y1={y} x2={svgW - padR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="10" fill="#64748b">
                        {fmtCompact(maxCum * frac)}
                      </text>
                    </g>
                  );
                })}
                <path d={fhaPath} fill="none" stroke="#2563eb" strokeWidth="2.5" />
                <path d={convPath} fill="none" stroke="#059669" strokeWidth="2.5" strokeDasharray="6 3" />
                <text x={padL} y={svgH - 6} fontSize="10" fill="#64748b">
                  Yr 1
                </text>
                <text x={svgW - padR} y={svgH - 6} textAnchor="end" fontSize="10" fill="#64748b">
                  Yr {loanTermYears}
                </text>
              </svg>
            </div>
          )}

          {mode === "qualify" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <h4 className="text-sm font-bold text-slate-800">{t("qualifyHeading")}</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <div className="text-slate-500">{t("ficoTierLabel")}</div>
                  <div className="text-base font-extrabold text-slate-900 mt-0.5">
                    {qualification.creditTier === "min_3_5"
                      ? t("ficoPass35")
                      : qualification.creditTier === "min_10"
                      ? t("ficoPass10")
                      : t("ficoIneligible")}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <div className="text-slate-500">{t("frontDtiLabel")} (≤31%)</div>
                  <div className="text-lg font-extrabold text-blue-800 mt-0.5">
                    {qualification.frontEndDtiPct.toFixed(1)}%
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <div className="text-slate-500">{t("backDtiLabel")} (≤43%)</div>
                  <div className="text-lg font-extrabold text-indigo-800 mt-0.5">
                    {qualification.backEndDtiPct.toFixed(1)}%
                  </div>
                </div>
              </div>

              <div
                className={`rounded-xl border p-4 text-xs ${
                  qualification.dtiStatus === "standard_pass"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : qualification.dtiStatus === "aus_compensating"
                    ? "bg-amber-50 border-amber-200 text-amber-900"
                    : "bg-rose-50 border-rose-200 text-rose-900"
                }`}
              >
                <div className="font-bold">
                  {qualification.dtiStatus === "standard_pass"
                    ? t("dtiStandardPass")
                    : qualification.dtiStatus === "aus_compensating"
                    ? t("dtiAusNote")
                    : t("dtiHighRisk")}
                </div>
                <div className="mt-1">
                  {t("maxStandardHomePriceLabel")}:{" "}
                  <strong>{fmt(qualification.estimatedMaxHomePriceStandard)}</strong> (
                  {t("maxHousingShort")}: {fmt(qualification.bindingMaxHousingStandard)}/{t("perMonthShort")})
                </div>
              </div>
            </div>
          )}

          {/* 2026 HUD FHA Reference Strip */}
          <div className="rounded-2xl bg-slate-900 text-slate-100 p-4 text-xs grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <div className="text-slate-400">{t("stripFloor1")}</div>
              <div className="font-bold text-emerald-400 text-sm">
                ${FHA_2026_LIMITS.floorByUnits[1].toLocaleString("en-US")}
              </div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripCeiling1")}</div>
              <div className="font-bold text-sky-300 text-sm">
                ${FHA_2026_LIMITS.ceilingByUnits[1].toLocaleString("en-US")}
              </div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripUfmip")}</div>
              <div className="font-bold text-white text-sm">1.75%</div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripDti")}</div>
              <div className="font-bold text-amber-300 text-sm">31% / 43%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Milestone Amortization & MIP Schedule */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800">{t("scheduleHeading")}</h4>
          <span className="text-xs text-slate-500">
            {loanTermYears} {t("yearsShort")} · {fha.appliedAnnualMipPct.toFixed(2)}% MIP
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">{t("csvYear")}</th>
                <th className="px-4 py-2.5">{t("csvBalance")}</th>
                <th className="px-4 py-2.5">{t("csvInterest")}</th>
                <th className="px-4 py-2.5">{t("csvMip")}</th>
                <th className="px-4 py-2.5">{t("csvMipStatus")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fha.yearlySeries
                .filter(
                  (pt) =>
                    pt.year === 1 ||
                    pt.year === 5 ||
                    pt.year === 10 ||
                    pt.year === 11 ||
                    pt.year === 12 ||
                    pt.year === 15 ||
                    pt.year === 20 ||
                    pt.year === loanTermYears
                )
                .map((pt) => (
                  <tr key={pt.year} className="hover:bg-slate-50/80">
                    <td className="px-4 py-2 font-bold text-slate-800">{pt.year}</td>
                    <td className="px-4 py-2 text-slate-700">{fmt(pt.endingBalance)}</td>
                    <td className="px-4 py-2 text-slate-700">{fmt(pt.cumInterest)}</td>
                    <td className="px-4 py-2 text-indigo-800 font-medium">{fmt(pt.cumMip)}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          pt.mipActive
                            ? "bg-indigo-100 text-indigo-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {pt.mipActive ? t("mipActiveBadge") : t("mipDroppedBadge")}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
