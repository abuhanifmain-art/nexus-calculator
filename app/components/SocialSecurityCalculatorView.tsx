"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  EarningsTestStage,
  FilingStatus,
  SSA_2026_CONSTANTS,
  SS_PRESETS,
  SocialSecurityMode,
  calculateSocialSecurity,
  evaluateEarningsTestAndTaxes,
  generateSocialSecurityCsv,
} from "@/lib/utils/socialSecurityEngine";

interface Props {
  calcDef: CalculatorDef;
}

export const SocialSecurityCalculatorView: React.FC<Props> = () => {
  const t = useTranslations("SocialSecurityCalculator");
  const locale = useLocale();

  const init = SS_PRESETS[0];

  const [mode, setMode] = useState<SocialSecurityMode>("benefit");
  const [birthYear, setBirthYear] = useState<number>(init.input.birthYear);
  const [avgAnnualEarnings, setAvgAnnualEarnings] = useState<number>(init.input.avgAnnualEarnings);
  const [yearsWorked, setYearsWorked] = useState<number>(init.input.yearsWorked);
  const [claimAge, setClaimAge] = useState<number>(init.input.claimAge);
  const [colaPct, setColaPct] = useState<number>(init.input.colaPct);
  const [applyColaInBreakeven, setApplyColaInBreakeven] = useState<boolean>(
    init.input.applyColaInBreakeven
  );
  const [includeSpousal, setIncludeSpousal] = useState<boolean>(init.input.includeSpousal);
  const [longevityAge, setLongevityAge] = useState<number>(init.input.longevityAge);

  // Mode 3 Earnings Test & Taxation inputs
  const [filingStatus, setFilingStatus] = useState<FilingStatus>(init.filingStatus);
  const [otherTaxableIncome, setOtherTaxableIncome] = useState<number>(init.otherTaxableIncome);
  const [taxExemptInterest, setTaxExemptInterest] = useState<number>(0);
  const [currentWorkWages, setCurrentWorkWages] = useState<number>(init.currentWorkWages);
  const [earningsTestStage, setEarningsTestStage] = useState<EarningsTestStage>(
    init.earningsTestStage
  );
  const [marginalTaxRatePct, setMarginalTaxRatePct] = useState<number>(init.marginalTaxRatePct);

  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search);
    const qm = q.get("mode");
    if (qm === "benefit" || qm === "breakeven" || qm === "tax") setMode(qm);
    const num = (k: string, fn: (v: number) => void) => {
      const v = q.get(k);
      if (v !== null && v !== "" && Number.isFinite(Number(v))) fn(Number(v));
    };
    num("by", setBirthYear);
    num("earn", setAvgAnnualEarnings);
    num("yrs", setYearsWorked);
    num("claim", setClaimAge);
    num("long", setLongevityAge);
    num("other", setOtherTaxableIncome);
    num("wages", setCurrentWorkWages);
    if (q.get("sp") === "1") setIncludeSpousal(true);
    if (q.get("sp") === "0") setIncludeSpousal(false);
    if (q.get("fs") === "single" || q.get("fs") === "married") {
      setFilingStatus(q.get("fs") as FilingStatus);
    }
  }, []);

  const fmt = (val: number, decimals = 0) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0);

  const fmtCompact = (val: number) => {
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(2)}M`;
    if (val >= 1_000) return `$${Math.round(val / 1_000)}k`;
    return `$${Math.round(val)}`;
  };

  const applyPreset = (id: string) => {
    const p = SS_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setBirthYear(p.input.birthYear);
    setAvgAnnualEarnings(p.input.avgAnnualEarnings);
    setYearsWorked(p.input.yearsWorked);
    setClaimAge(p.input.claimAge);
    setColaPct(p.input.colaPct);
    setApplyColaInBreakeven(p.input.applyColaInBreakeven);
    setIncludeSpousal(p.input.includeSpousal);
    setLongevityAge(p.input.longevityAge);
    setOtherTaxableIncome(p.otherTaxableIncome);
    setFilingStatus(p.filingStatus);
    setCurrentWorkWages(p.currentWorkWages);
    setEarningsTestStage(p.earningsTestStage);
    setMarginalTaxRatePct(p.marginalTaxRatePct);
  };

  const ss = useMemo(
    () =>
      calculateSocialSecurity({
        birthYear,
        avgAnnualEarnings,
        yearsWorked,
        claimAge,
        colaPct,
        applyColaInBreakeven,
        includeSpousal,
        longevityAge,
      }),
    [
      birthYear,
      avgAnnualEarnings,
      yearsWorked,
      claimAge,
      colaPct,
      applyColaInBreakeven,
      includeSpousal,
      longevityAge,
    ]
  );

  const taxAndWork = useMemo(
    () =>
      evaluateEarningsTestAndTaxes({
        annualSocialSecurity: ss.selectedAnnualBenefit,
        otherTaxableIncome,
        taxExemptInterest,
        filingStatus,
        currentWorkWages,
        earningsTestStage,
        marginalTaxRatePct,
      }),
    [
      ss.selectedAnnualBenefit,
      otherTaxableIncome,
      taxExemptInterest,
      filingStatus,
      currentWorkWages,
      earningsTestStage,
      marginalTaxRatePct,
    ]
  );

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    url.searchParams.set("by", String(birthYear));
    url.searchParams.set("earn", String(avgAnnualEarnings));
    url.searchParams.set("yrs", String(yearsWorked));
    url.searchParams.set("claim", String(claimAge));
    url.searchParams.set("long", String(longevityAge));
    url.searchParams.set("sp", includeSpousal ? "1" : "0");
    url.searchParams.set("fs", filingStatus);
    navigator.clipboard?.writeText(url.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = generateSocialSecurityCsv(ss, {
      claimAge: t("csvAge"),
      pctOfPia: t("csvPctPia"),
      monthlyBenefit: t("csvMonthly"),
      annualBenefit: t("csvAnnual"),
      lifetimeTotal: t("csvLifetime"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `social-security-2026-by-${birthYear}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const presetLabels: Record<string, string> = {
    us_avg_75k: t("presetAvg75k"),
    us_high_140k: t("presetHigh140k"),
    us_max_184500: t("presetMax184k"),
    early_worker_62: t("presetEarlyWorker"),
  };

  // Pure SVG Break-Even Chart geometry (Ages 62..95)
  const svgW = 560;
  const svgH = 220;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxCum = Math.max(
    1,
    ...ss.cumulativeSeries.map((pt) => Math.max(pt.cum62, pt.cumFra, pt.cum70))
  );
  const bx = (idx: number) =>
    padL + (ss.cumulativeSeries.length > 1 ? (idx / (ss.cumulativeSeries.length - 1)) * plotW : 0);
  const by = (v: number) => padT + plotH - (Math.max(0, v) / maxCum) * plotH;

  const p62 = ss.cumulativeSeries
    .map((pt, i) => `${i === 0 ? "M" : "L"}${bx(i).toFixed(1)},${by(pt.cum62).toFixed(1)}`)
    .join(" ");
  const pFra = ss.cumulativeSeries
    .map((pt, i) => `${i === 0 ? "M" : "L"}${bx(i).toFixed(1)},${by(pt.cumFra).toFixed(1)}`)
    .join(" ");
  const p70 = ss.cumulativeSeries
    .map((pt, i) => `${i === 0 ? "M" : "L"}${bx(i).toFixed(1)},${by(pt.cum70).toFixed(1)}`)
    .join(" ");

  const fraLabel =
    ss.fraExtraMonths > 0 ? `${ss.fraYears}y ${ss.fraExtraMonths}m` : `${ss.fraYears}`;

  return (
    <div className="flex flex-col gap-6">
      {/* Mode Switcher, Presets & Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 gap-1">
            {(["benefit", "breakeven", "tax"] as SocialSecurityMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors ${
                  mode === m
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-700 hover:bg-white/80"
                }`}
              >
                {m === "benefit"
                  ? t("modeBenefit")
                  : m === "breakeven"
                  ? t("modeBreakeven")
                  : t("modeTax")}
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
          {SS_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-2.5 py-1 text-xs font-medium rounded-full border border-indigo-200 bg-indigo-50/70 text-indigo-800 hover:bg-indigo-100 transition-colors"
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
              <span className="text-xs font-medium text-slate-700">{t("birthYearLabel")}</span>
              <input
                type="number"
                min={1940}
                max={2008}
                value={birthYear}
                onChange={(e) => setBirthYear(Number(e.target.value))}
                className="px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("yearsWorkedLabel")}</span>
              <input
                type="number"
                min={10}
                max={35}
                value={yearsWorked}
                onChange={(e) => setYearsWorked(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-700">{t("avgEarningsLabel")}</span>
            <input
              type="number"
              min={0}
              step={2500}
              value={avgAnnualEarnings}
              onChange={(e) => setAvgAnnualEarnings(Number(e.target.value))}
              className="px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("claimAgeLabel")} (62–70)</span>
              <input
                type="number"
                min={62}
                max={70}
                value={claimAge}
                onChange={(e) => setClaimAge(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("longevityAgeLabel")}</span>
              <input
                type="number"
                min={70}
                max={100}
                value={longevityAge}
                onChange={(e) => setLongevityAge(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </label>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSpousal}
                onChange={(e) => setIncludeSpousal(e.target.checked)}
                className="rounded text-indigo-600"
              />
              <span>{t("includeSpousalLabel")}</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={applyColaInBreakeven}
                onChange={(e) => setApplyColaInBreakeven(e.target.checked)}
                className="rounded text-indigo-600"
              />
              <span>
                {t("applyColaLabel")} ({colaPct}%)
              </span>
            </label>
            {applyColaInBreakeven && (
              <label className="flex items-center justify-between gap-2 text-xs text-slate-600 pl-5">
                <span>{t("colaPctLabel")}</span>
                <input
                  type="number"
                  min={0}
                  max={8}
                  step={0.1}
                  value={colaPct}
                  onChange={(e) => setColaPct(Number(e.target.value))}
                  className="w-20 px-2 py-1 text-xs border border-slate-300 rounded-md bg-white"
                />
              </label>
            )}
          </div>

          {mode === "tax" && (
            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-3">
              <h4 className="text-xs font-bold text-amber-900 uppercase">{t("taxInputsHeading")}</h4>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("filingStatusLabel")}</span>
                  <select
                    value={filingStatus}
                    onChange={(e) => setFilingStatus(e.target.value as FilingStatus)}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  >
                    <option value="single">{t("singleLabel")}</option>
                    <option value="married">{t("marriedLabel")}</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("marginalTaxLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    max={45}
                    step={1}
                    value={marginalTaxRatePct}
                    onChange={(e) => setMarginalTaxRatePct(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("otherIncomeLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={2000}
                    value={otherTaxableIncome}
                    onChange={(e) => setOtherTaxableIncome(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("exemptInterestLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={taxExemptInterest}
                    onChange={(e) => setTaxExemptInterest(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-amber-200/70">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("workWagesLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={2000}
                    value={currentWorkWages}
                    onChange={(e) => setCurrentWorkWages(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("earningsStageLabel")}</span>
                  <select
                    value={earningsTestStage}
                    onChange={(e) => setEarningsTestStage(e.target.value as EarningsTestStage)}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  >
                    <option value="under_fra">{t("stageUnderFra")}</option>
                    <option value="year_of_fra">{t("stageYearFra")}</option>
                    <option value="at_or_above_fra">{t("stageAboveFra")}</option>
                  </select>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Right Outputs */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {mode === "benefit" && (
            <>
              <div className="bg-gradient-to-br from-indigo-50 to-slate-50 border border-indigo-200 rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                    {t("selectedBenefitHeading")} ({t("ageShort")} {ss.selectedClaimAge})
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-900">
                    FRA: {fraLabel} · {ss.selectedFactorPct.toFixed(1)}% PIA
                  </span>
                </div>

                <div className="text-3xl sm:text-4xl font-extrabold text-indigo-950 mt-1">
                  {fmt(ss.selectedMonthlyBenefit)}
                  <span className="text-sm font-medium text-indigo-700"> / {t("perMonthShort")}</span>
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  {t("annualBenefitLabel")}: <strong>{fmt(ss.selectedAnnualBenefit)}</strong> ·{" "}
                  AIME: <strong>{fmt(ss.aime)}</strong> · PIA: <strong>{fmt(ss.piaAtFra)}</strong>
                  {includeSpousal && (
                    <>
                      {" "}· {t("householdSpousalLabel")}:{" "}
                      <strong className="text-emerald-800">{fmt(ss.combinedHouseholdMonthly)}/{t("perMonthShort")}</strong>
                    </>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-indigo-200/70 grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl bg-white/90 border border-slate-200 p-3 text-center">
                    <div className="text-slate-500 font-semibold">{t("age62Label")}</div>
                    <div className="text-lg font-extrabold text-slate-900 mt-0.5">{fmt(ss.benefitAt62)}</div>
                    <div className="text-[11px] text-rose-700">-30% (FRA 67)</div>
                  </div>
                  <div className="rounded-xl bg-indigo-600 text-white p-3 text-center">
                    <div className="text-indigo-200 font-semibold">{t("fraCardLabel")} ({fraLabel})</div>
                    <div className="text-lg font-extrabold mt-0.5">{fmt(ss.benefitAtFra)}</div>
                    <div className="text-[11px] text-indigo-200">100% PIA</div>
                  </div>
                  <div className="rounded-xl bg-white/90 border border-emerald-200 p-3 text-center">
                    <div className="text-emerald-700 font-semibold">{t("age70Label")}</div>
                    <div className="text-lg font-extrabold text-emerald-950 mt-0.5">{fmt(ss.benefitAt70)}</div>
                    <div className="text-[11px] text-emerald-700">+24% (FRA 67)</div>
                  </div>
                </div>
              </div>

              {/* Pure Inline SVG Bar Chart (Ages 62–70) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase mb-2">{t("barChartHeading")}</h4>
                <svg viewBox="0 0 540 165" className="w-full h-auto" role="img" aria-label={t("barChartHeading")}>
                  {ss.claimAgeTable.map((row, i) => {
                    const maxB = Math.max(1, ss.benefitAt70);
                    const barH = (row.monthlyBenefit / maxB) * 110;
                    const x = 18 + i * 57;
                    const y = 132 - barH;
                    const isSel = row.age === ss.selectedClaimAge;
                    return (
                      <g key={row.age}>
                        <rect
                          x={x}
                          y={y}
                          width="38"
                          height={Math.max(4, barH)}
                          rx="5"
                          fill={isSel ? "#4f46e5" : row.age === 70 ? "#059669" : "#94a3b8"}
                        />
                        <text x={x + 19} y={y - 5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e293b">
                          {fmt(row.monthlyBenefit)}
                        </text>
                        <text x={x + 19} y="150" textAnchor="middle" fontSize="10" fill="#64748b">
                          {row.age}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </>
          )}

          {mode === "breakeven" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-800">{t("breakevenHeading")}</h4>
                <span className="text-xs font-semibold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-full">
                  {t("throughAgeShort")} {longevityAge}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-slate-500">{t("beFraVs62")}</div>
                  <div className="text-lg font-extrabold text-indigo-800">
                    {ss.breakEvenFraVs62Age ? `${t("ageShort")} ${ss.breakEvenFraVs62Age}` : "—"}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-slate-500">{t("be70Vs62")}</div>
                  <div className="text-lg font-extrabold text-emerald-800">
                    {ss.breakEven70Vs62Age ? `${t("ageShort")} ${ss.breakEven70Vs62Age}` : "—"}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-slate-500">{t("be70VsFra")}</div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {ss.breakEven70VsFraAge ? `${t("ageShort")} ${ss.breakEven70VsFraAge}` : "—"}
                  </div>
                </div>
              </div>

              {/* Pure Inline SVG Break-Even Cumulative Curves */}
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label={t("breakevenHeading")}>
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
                <path d={p62} fill="none" stroke="#f59e0b" strokeWidth="2.2" />
                <path d={pFra} fill="none" stroke="#4f46e5" strokeWidth="2.4" />
                <path d={p70} fill="none" stroke="#059669" strokeWidth="2.6" />
                {[0, 11, 22, 33].map((idx) => (
                  <text key={idx} x={bx(idx)} y={svgH - 6} textAnchor="middle" fontSize="10" fill="#64748b">
                    {t("ageShort")} {ss.cumulativeSeries[idx]?.age}
                  </text>
                ))}
              </svg>

              <div className="flex justify-center gap-5 text-[11px] text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-amber-500 inline-block" />
                  {t("age62Label")} ({fmtCompact(ss.lifetimeAt62)})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-indigo-600 inline-block" />
                  FRA ({fmtCompact(ss.lifetimeAtFra)})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-emerald-600 inline-block" />
                  {t("age70Label")} ({fmtCompact(ss.lifetimeAt70)})
                </span>
              </div>
            </div>
          )}

          {mode === "tax" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <h4 className="text-sm font-bold text-slate-800">{t("taxResultsHeading")}</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-1.5">
                  <div className="font-bold text-indigo-900">{t("irsTaxCardTitle")}</div>
                  <div className="text-2xl font-extrabold text-indigo-950">
                    {taxAndWork.taxablePctOfBenefit.toFixed(1)}% {t("taxableShort")}
                  </div>
                  <div className="text-indigo-800">
                    {t("provisionalIncomeLabel")}: {fmt(taxAndWork.provisionalIncome)}
                  </div>
                  <div className="text-indigo-800">
                    {t("taxableDollarsLabel")}: {fmt(taxAndWork.taxableSocialSecurity)} / {t("perYearShort")}
                  </div>
                  <div className="text-emerald-800 font-bold">
                    {t("netAfterTaxLabel")}: {fmt(taxAndWork.netMonthlyAfterTaxSS)} / {t("perMonthShort")}
                  </div>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-1.5">
                  <div className="font-bold text-amber-900">{t("earningsTestCardTitle")}</div>
                  <div className="text-2xl font-extrabold text-amber-950">
                    {fmt(taxAndWork.earningsTestWithheldAnnual)}
                    <span className="text-xs font-medium text-amber-800"> / {t("perYearShort")}</span>
                  </div>
                  <div className="text-amber-800">
                    {t("earningsLimitLabel")}:{" "}
                    {taxAndWork.earningsTestLimit ? fmt(taxAndWork.earningsTestLimit) : t("noLimitLabel")}
                  </div>
                  <div className="text-amber-800">
                    {t("monthlyWithheldLabel")}: {fmt(taxAndWork.earningsTestWithheldMonthly)} / {t("perMonthShort")}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2026 SSA Statutory Reference Strip */}
          <div className="rounded-2xl bg-slate-900 text-slate-100 p-4 text-xs grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <div className="text-slate-400">{t("stripCola")}</div>
              <div className="font-bold text-emerald-400 text-sm">
                +{SSA_2026_CONSTANTS.colaPct}%
              </div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripWageBase")}</div>
              <div className="font-bold text-white text-sm">
                ${SSA_2026_CONSTANTS.taxableMaxWageBase.toLocaleString("en-US")}
              </div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripMaxFra")}</div>
              <div className="font-bold text-sky-300 text-sm">
                ${SSA_2026_CONSTANTS.maxMonthlyAtFra.toLocaleString("en-US")}/mo
              </div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripMax70")}</div>
              <div className="font-bold text-amber-300 text-sm">
                ${SSA_2026_CONSTANTS.maxMonthlyAt70.toLocaleString("en-US")}/mo
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Claiming Ages 62–70 Comparison Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800">{t("tableHeading")}</h4>
          <span className="text-xs text-slate-500">
            {t("throughAgeShort")} {longevityAge}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">{t("csvAge")}</th>
                <th className="px-4 py-2.5">{t("csvPctPia")}</th>
                <th className="px-4 py-2.5">{t("csvMonthly")}</th>
                <th className="px-4 py-2.5">{t("csvAnnual")}</th>
                <th className="px-4 py-2.5">{t("csvLifetime")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ss.claimAgeTable.map((row) => (
                <tr
                  key={row.age}
                  className={row.age === ss.selectedClaimAge ? "bg-indigo-50/70 font-semibold" : "hover:bg-slate-50"}
                >
                  <td className="px-4 py-2 font-bold text-slate-800">{row.age}</td>
                  <td className="px-4 py-2 text-slate-700">{row.factorPct.toFixed(1)}%</td>
                  <td className="px-4 py-2 font-bold text-indigo-800">{fmt(row.monthlyBenefit)}</td>
                  <td className="px-4 py-2 text-slate-700">{fmt(row.annualBenefit)}</td>
                  <td className="px-4 py-2 font-bold text-emerald-800">{fmt(row.lifetimeToLongevity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
