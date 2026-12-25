"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  ESTATE_2026_CONSTANTS,
  ESTATE_PRESETS,
  EstateMode,
  EuCountryCode,
  HeirRelationship,
  UsStateTaxCode,
  calculateEuropeanInheritanceTax,
  calculateUsEstateTax,
  generateEstateCsv,
  simulateLifetimeGiftingShield,
} from "@/lib/utils/estateTaxEngine";

interface Props {
  calcDef?: CalculatorDef;
}

function defaultPresetIndexForLocale(locale: string): number {
  if (locale === "es") return 1;
  if (locale === "fr") return 2;
  if (locale === "de") return 3;
  return 0;
}

export const EstateTaxCalculatorView: React.FC<Props> = () => {
  const t = useTranslations("EstateTaxCalculator");
  const locale = useLocale();

  const init = ESTATE_PRESETS[defaultPresetIndexForLocale(locale)] ?? ESTATE_PRESETS[0];

  const [mode, setMode] = useState<EstateMode>(init.defaultMode);

  // Mode 1: US Federal & State Estate Tax
  const [realEstateValue, setRealEstateValue] = useState<number>(init.us.realEstateValue);
  const [investmentsValue, setInvestmentsValue] = useState<number>(init.us.investmentsValue);
  const [cashAndRetirementValue, setCashAndRetirementValue] = useState<number>(
    init.us.cashAndRetirementValue
  );
  const [businessAndOtherValue, setBusinessAndOtherValue] = useState<number>(
    init.us.businessAndOtherValue
  );
  const [debtsAndMortgages, setDebtsAndMortgages] = useState<number>(init.us.debtsAndMortgages);
  const [funeralAndProbateCosts, setFuneralAndProbateCosts] = useState<number>(
    init.us.funeralAndProbateCosts
  );
  const [charitableBequests, setCharitableBequests] = useState<number>(init.us.charitableBequests);
  const [priorTaxableGifts, setPriorTaxableGifts] = useState<number>(init.us.priorTaxableGifts);
  const [maritalStatus, setMaritalStatus] = useState<"single" | "married">(init.us.maritalStatus);
  const [stateCode, setStateCode] = useState<UsStateTaxCode>(init.us.stateCode);

  // Mode 2: Multi-Country EU Inheritance Tax (DE / FR / ES)
  const [euCountry, setEuCountry] = useState<EuCountryCode>(init.eu.country);
  const [euGrossShare, setEuGrossShare] = useState<number>(init.eu.grossInheritedShare);
  const [euDebts, setEuDebts] = useState<number>(init.eu.deductibleDebtsAndCosts);
  const [euRelation, setEuRelation] = useState<HeirRelationship>(init.eu.relationship);
  const [spainBonificacionPct, setSpainBonificacionPct] = useState<number>(
    init.eu.spainRegionalBonificacionPct
  );

  // Mode 3: Annual Gifting Shield
  const [giftingRecipients, setGiftingRecipients] = useState<number>(init.giftingRecipients);
  const [giftingYears, setGiftingYears] = useState<number>(init.giftingYears);

  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search);
    const qm = q.get("mode");
    if (qm === "us" || qm === "eu" || qm === "gifting") setMode(qm);
    const qc = q.get("eu");
    if (qc === "DE" || qc === "FR" || qc === "ES") setEuCountry(qc);
    const num = (k: string, fn: (v: number) => void) => {
      const v = q.get(k);
      if (v !== null && v !== "" && Number.isFinite(Number(v))) fn(Number(v));
    };
    num("re", setRealEstateValue);
    num("inv", setInvestmentsValue);
    num("cash", setCashAndRetirementValue);
    num("biz", setBusinessAndOtherValue);
    num("debts", setDebtsAndMortgages);
    num("char", setCharitableBequests);
    num("share", setEuGrossShare);
    num("bon", setSpainBonificacionPct);
    if (q.get("ms") === "single" || q.get("ms") === "married") {
      setMaritalStatus(q.get("ms") as "single" | "married");
    }
  }, []);

  const fmtUsd = (val: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(Number.isFinite(val) ? val : 0);

  const fmtEur = (val: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(Number.isFinite(val) ? val : 0);

  const applyPreset = (id: string) => {
    const p = ESTATE_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setMode(p.defaultMode);
    setRealEstateValue(p.us.realEstateValue);
    setInvestmentsValue(p.us.investmentsValue);
    setCashAndRetirementValue(p.us.cashAndRetirementValue);
    setBusinessAndOtherValue(p.us.businessAndOtherValue);
    setDebtsAndMortgages(p.us.debtsAndMortgages);
    setFuneralAndProbateCosts(p.us.funeralAndProbateCosts);
    setCharitableBequests(p.us.charitableBequests);
    setPriorTaxableGifts(p.us.priorTaxableGifts);
    setMaritalStatus(p.us.maritalStatus);
    setStateCode(p.us.stateCode);
    setEuCountry(p.eu.country);
    setEuGrossShare(p.eu.grossInheritedShare);
    setEuDebts(p.eu.deductibleDebtsAndCosts);
    setEuRelation(p.eu.relationship);
    setSpainBonificacionPct(p.eu.spainRegionalBonificacionPct);
    setGiftingRecipients(p.giftingRecipients);
    setGiftingYears(p.giftingYears);
  };

  const usResult = useMemo(
    () =>
      calculateUsEstateTax({
        realEstateValue,
        investmentsValue,
        cashAndRetirementValue,
        businessAndOtherValue,
        debtsAndMortgages,
        funeralAndProbateCosts,
        charitableBequests,
        priorTaxableGifts,
        maritalStatus,
        stateCode,
      }),
    [
      realEstateValue,
      investmentsValue,
      cashAndRetirementValue,
      businessAndOtherValue,
      debtsAndMortgages,
      funeralAndProbateCosts,
      charitableBequests,
      priorTaxableGifts,
      maritalStatus,
      stateCode,
    ]
  );

  const euResult = useMemo(
    () =>
      calculateEuropeanInheritanceTax({
        country: euCountry,
        grossInheritedShare: euGrossShare,
        deductibleDebtsAndCosts: euDebts,
        relationship: euRelation,
        spainRegionalBonificacionPct: spainBonificacionPct,
      }),
    [euCountry, euGrossShare, euDebts, euRelation, spainBonificacionPct]
  );

  const annualGiftPerRecipient =
    maritalStatus === "married"
      ? ESTATE_2026_CONSTANTS.usAnnualGiftExclusionMarried
      : ESTATE_2026_CONSTANTS.usAnnualGiftExclusionSingle;

  const giftingResult = useMemo(
    () =>
      simulateLifetimeGiftingShield({
        currentTaxableEstate: usResult.netTaxableEstate,
        effectiveExemption: usResult.remainingFederalExemption,
        marginalEstateTaxPct: ESTATE_2026_CONSTANTS.usFederalTopRatePct,
        numberOfRecipients: giftingRecipients,
        yearsOfGifting: giftingYears,
        annualGiftPerRecipient,
      }),
    [
      usResult.netTaxableEstate,
      usResult.remainingFederalExemption,
      giftingRecipients,
      giftingYears,
      annualGiftPerRecipient,
    ]
  );

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    url.searchParams.set("ms", maritalStatus);
    url.searchParams.set("re", String(realEstateValue));
    url.searchParams.set("inv", String(investmentsValue));
    url.searchParams.set("eu", euCountry);
    url.searchParams.set("share", String(euGrossShare));
    navigator.clipboard?.writeText(url.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = generateEstateCsv(usResult, {
      lineItem: t("csvItem"),
      amount: t("csvAmount"),
      grossEstate: t("grossEstateLabel"),
      debtsAndExpenses: t("debtsExpensesShort"),
      charitableBequests: t("charityLabel"),
      netTaxableEstate: t("taxableEstateLabel"),
      federalExemption: t("fedExemptionShort"),
      federalTax: t("fedTaxShort"),
      stateTax: t("stateTaxShort"),
      totalTax: t("totalTaxShort"),
      netToHeirs: t("netToHeirsLabel"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "estate-tax-2026-summary.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure SVG Exact 100% Partition Donut (ZERO double-counting!)
  const gBase = Math.max(1, usResult.grossEstate);
  const fHeirs = usResult.netToHeirs / gBase;
  const fTax = usResult.totalEstateTax / gBase;
  const fDebt = usResult.debtsAndExpenses / gBase;
  const fChar = usResult.charitableBequests / gBase;
  const donutR = 54;
  const donutC = 2 * Math.PI * donutR;

  const presetLabels: Record<string, string> = {
    us_2026_18m: t("presetUs18m"),
    es_isd_500k: t("presetEs500k"),
    fr_succ_450k: t("presetFr450k"),
    de_erbst_900k: t("presetDe900k"),
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Mode Switcher & Presets */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 gap-1">
            {(["us", "eu", "gifting"] as EstateMode[]).map((m) => (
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
                {m === "us" ? t("modeUs") : m === "eu" ? t("modeEu") : t("modeGifting")}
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
          {ESTATE_PRESETS.map((p) => (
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
          {mode !== "eu" ? (
            <>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2">
                {t("usInputsHeading")}
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("realEstateLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={realEstateValue}
                    onChange={(e) => setRealEstateValue(Number(e.target.value))}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("investmentsLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={investmentsValue}
                    onChange={(e) => setInvestmentsValue(Number(e.target.value))}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("cashRetireLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={25000}
                    value={cashAndRetirementValue}
                    onChange={(e) => setCashAndRetirementValue(Number(e.target.value))}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("businessOtherLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={businessAndOtherValue}
                    onChange={(e) => setBusinessAndOtherValue(Number(e.target.value))}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("debtsLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={debtsAndMortgages}
                    onChange={(e) => setDebtsAndMortgages(Number(e.target.value))}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("funeralProbateLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={funeralAndProbateCosts}
                    onChange={(e) => setFuneralAndProbateCosts(Number(e.target.value))}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("charityLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={25000}
                    value={charitableBequests}
                    onChange={(e) => setCharitableBequests(Number(e.target.value))}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("priorGiftsLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={priorTaxableGifts}
                    onChange={(e) => setPriorTaxableGifts(Number(e.target.value))}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("maritalStatusLabel")}</span>
                  <select
                    value={maritalStatus}
                    onChange={(e) => setMaritalStatus(e.target.value as "single" | "married")}
                    className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="single">{t("singlePortability")}</option>
                    <option value="married">{t("marriedPortability")}</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("stateTaxLabel")}</span>
                  <select
                    value={stateCode}
                    onChange={(e) => setStateCode(e.target.value as UsStateTaxCode)}
                    className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="none">{t("stateNone")}</option>
                    <option value="OR">Oregon ($1M)</option>
                    <option value="MA">Massachusetts ($2M)</option>
                    <option value="WA">Washington ($3M)</option>
                    <option value="IL">Illinois ($4M)</option>
                    <option value="NY">New York ($7.16M Cliff)</option>
                  </select>
                </label>
              </div>

              {mode === "gifting" && (
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-2.5">
                  <h4 className="text-xs font-bold text-emerald-900 uppercase">{t("giftingInputsHeading")}</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-emerald-900">{t("recipientsLabel")}</span>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={giftingRecipients}
                        onChange={(e) => setGiftingRecipients(Number(e.target.value))}
                        className="px-2.5 py-1.5 text-sm border border-emerald-200 rounded-lg bg-white"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-emerald-900">{t("giftingYearsLabel")}</span>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={giftingYears}
                        onChange={(e) => setGiftingYears(Number(e.target.value))}
                        className="px-2.5 py-1.5 text-sm border border-emerald-200 rounded-lg bg-white"
                      />
                    </label>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2">
                {t("euInputsHeading")}
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {(["ES", "FR", "DE"] as EuCountryCode[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setEuCountry(c)}
                    className={`py-2 text-xs font-bold rounded-lg border ${
                      euCountry === c
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {c === "ES" ? "Spain (ISD)" : c === "FR" ? "France (CGI)" : "Germany (ErbStG)"}
                  </button>
                ))}
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-700">{t("euGrossShareLabel")}</span>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={euGrossShare}
                  onChange={(e) => setEuGrossShare(Number(e.target.value))}
                  className="px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("euDebtsLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={2500}
                    value={euDebts}
                    onChange={(e) => setEuDebts(Number(e.target.value))}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-slate-700">{t("relationshipLabel")}</span>
                  <select
                    value={euRelation}
                    onChange={(e) => setEuRelation(e.target.value as HeirRelationship)}
                    className="px-2.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="spouse">{t("relSpouse")}</option>
                    <option value="child">{t("relChild")}</option>
                    <option value="grandchild">{t("relGrandchild")}</option>
                    <option value="sibling">{t("relSibling")}</option>
                    <option value="unrelated">{t("relUnrelated")}</option>
                  </select>
                </label>
              </div>

              {euCountry === "ES" && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-amber-900">
                      {t("spainBonificacionLabel")} ({spainBonificacionPct}%)
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={99}
                      step={1}
                      value={spainBonificacionPct}
                      onChange={(e) => setSpainBonificacionPct(Number(e.target.value))}
                      className="w-full accent-amber-600"
                    />
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSpainBonificacionPct(0)}
                      className="px-2.5 py-1 text-[11px] font-semibold rounded bg-white border border-amber-300 text-amber-900"
                    >
                      0% ({t("spainStateBase")})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpainBonificacionPct(99)}
                      className="px-2.5 py-1 text-[11px] font-semibold rounded bg-amber-600 text-white"
                    >
                      99% (Madrid / Andalucía)
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Outputs */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {mode === "us" && (
            <>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-800">
                      {t("totalTaxShort")} (2026)
                    </div>
                    <div className="text-3xl sm:text-4xl font-extrabold text-blue-950 mt-1">
                      {fmtUsd(usResult.totalEstateTax)}
                    </div>
                    <div className="text-xs text-blue-800 mt-1">
                      {t("effectiveRateLabel")}: <strong>{usResult.effectiveTaxRatePct.toFixed(2)}%</strong> ·{" "}
                      {t("fedExemptionShort")}: <strong>{fmtUsd(usResult.remainingFederalExemption)}</strong>
                    </div>
                  </div>
                  <div className="bg-white/90 rounded-xl border border-blue-200 p-3.5 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600">{t("grossEstateLabel")}</span>
                      <span className="font-bold text-slate-900">{fmtUsd(usResult.grossEstate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">{t("fedTaxShort")} (40%)</span>
                      <span className="font-bold text-rose-700">{fmtUsd(usResult.federalEstateTax)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">{t("stateTaxShort")}</span>
                      <span className="font-bold text-amber-700">{fmtUsd(usResult.stateEstateTax)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-100 pt-1">
                      <span className="text-emerald-700 font-semibold">{t("netToHeirsLabel")}</span>
                      <span className="font-extrabold text-emerald-800">{fmtUsd(usResult.netToHeirs)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pure Inline SVG Exact 100% Partition Donut */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="flex justify-center">
                  <svg viewBox="0 0 150 150" className="w-36 h-36" role="img" aria-label={t("allocationHeading")}>
                    <circle cx="75" cy="75" r={donutR} fill="none" stroke="#e2e8f0" strokeWidth="18" />
                    <circle
                      cx="75"
                      cy="75"
                      r={donutR}
                      fill="none"
                      stroke="#059669"
                      strokeWidth="18"
                      strokeDasharray={`${fHeirs * donutC} ${donutC}`}
                      transform="rotate(-90 75 75)"
                    />
                    <circle
                      cx="75"
                      cy="75"
                      r={donutR}
                      fill="none"
                      stroke="#e11d48"
                      strokeWidth="18"
                      strokeDasharray={`${fTax * donutC} ${donutC}`}
                      strokeDashoffset={-fHeirs * donutC}
                      transform="rotate(-90 75 75)"
                    />
                    <circle
                      cx="75"
                      cy="75"
                      r={donutR}
                      fill="none"
                      stroke="#64748b"
                      strokeWidth="18"
                      strokeDasharray={`${fDebt * donutC} ${donutC}`}
                      strokeDashoffset={-(fHeirs + fTax) * donutC}
                      transform="rotate(-90 75 75)"
                    />
                    <circle
                      cx="75"
                      cy="75"
                      r={donutR}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="18"
                      strokeDasharray={`${fChar * donutC} ${donutC}`}
                      strokeDashoffset={-(fHeirs + fTax + fDebt) * donutC}
                      transform="rotate(-90 75 75)"
                    />
                    <text x="75" y="72" textAnchor="middle" fontSize="10" fill="#64748b">
                      {t("heirsShareShort")}
                    </text>
                    <text x="75" y="88" textAnchor="middle" fontSize="14" fontWeight="700" fill="#065f46">
                      {(fHeirs * 100).toFixed(1)}%
                    </text>
                  </svg>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="font-bold text-slate-800 uppercase">{t("allocationHeading")}</div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" />
                      {t("netToHeirsLabel")}
                    </span>
                    <span className="font-bold">{fmtUsd(usResult.netToHeirs)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-rose-600 inline-block" />
                      {t("totalTaxShort")}
                    </span>
                    <span className="font-bold text-rose-700">{fmtUsd(usResult.totalEstateTax)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-slate-500 inline-block" />
                      {t("debtsExpensesShort")}
                    </span>
                    <span className="font-bold">{fmtUsd(usResult.debtsAndExpenses)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
                      {t("charityLabel")}
                    </span>
                    <span className="font-bold">{fmtUsd(usResult.charitableBequests)}</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {mode === "eu" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-800">{t("euResultsHeading")}</h4>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-900">
                  {euResult.taxClassCode}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-1">
                  <div className="text-xs font-semibold text-rose-800">{t("euFinalTaxLabel")}</div>
                  <div className="text-3xl font-extrabold text-rose-950">
                    {fmtEur(euResult.finalInheritanceTax)}
                  </div>
                  <div className="text-xs text-rose-800">
                    {t("effectiveRateLabel")}: {euResult.effectiveRatePct.toFixed(2)}% ·{" "}
                    {t("marginalRateLabel")}: {euResult.marginalRatePct.toFixed(1)}%
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-1">
                  <div className="text-xs font-semibold text-emerald-800">{t("netToHeirsLabel")}</div>
                  <div className="text-3xl font-extrabold text-emerald-950">
                    {fmtEur(euResult.netReceivedByHeir)}
                  </div>
                  <div className="text-xs text-emerald-800">
                    {t("statutoryAllowanceLabel")}: {fmtEur(euResult.statutoryExemption)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-slate-500">{t("euNetShareLabel")}</div>
                  <div className="font-bold text-slate-900">{fmtEur(euResult.netInheritedShare)}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-slate-500">{t("taxableBaseLabel")}</div>
                  <div className="font-bold text-slate-900">{fmtEur(euResult.taxableBase)}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-slate-500">{t("regionalReliefLabel")}</div>
                  <div className="font-bold text-emerald-700">{fmtEur(euResult.regionalReliefAmount)}</div>
                </div>
              </div>
            </div>
          )}

          {mode === "gifting" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <h4 className="text-sm font-bold text-slate-800">{t("giftingResultsHeading")}</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-1">
                  <div className="text-xs font-semibold text-emerald-800">{t("taxSavedLabel")}</div>
                  <div className="text-3xl font-extrabold text-emerald-950">
                    {fmtUsd(giftingResult.estateTaxSaved)}
                  </div>
                  <div className="text-xs text-emerald-800">
                    {t("annualTransferLabel")}: {fmtUsd(giftingResult.annualTaxFreeTransfer)}/yr
                  </div>
                </div>
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-1">
                  <div className="text-xs font-semibold text-blue-800">{t("totalGiftedLabel")}</div>
                  <div className="text-3xl font-extrabold text-blue-950">
                    {fmtUsd(giftingResult.totalGiftedTaxFree)}
                  </div>
                  <div className="text-xs text-blue-800">
                    {t("newEstTaxLabel")}: {fmtUsd(giftingResult.newEstimatedTax)}
                  </div>
                </div>
              </div>

              {/* Pure Inline SVG Before vs After Tax Bar Chart */}
              <svg viewBox="0 0 500 110" className="w-full h-auto" role="img" aria-label={t("giftingResultsHeading")}>
                {(() => {
                  const mx = Math.max(1, giftingResult.baselineTax);
                  const wBefore = (giftingResult.baselineTax / mx) * 310;
                  const wAfter = (giftingResult.newEstimatedTax / mx) * 310;
                  return (
                    <>
                      <text x="8" y="32" fontSize="11" fontWeight="600" fill="#334155">
                        {t("beforeGiftingShort")}
                      </text>
                      <rect x="118" y="16" width={Math.max(4, wBefore)} height="22" rx="5" fill="#e11d48" />
                      <text x={124 + wBefore} y="31" fontSize="11" fontWeight="700" fill="#9f1239">
                        {fmtUsd(giftingResult.baselineTax)}
                      </text>

                      <text x="8" y="76" fontSize="11" fontWeight="600" fill="#065f46">
                        {t("afterGiftingShort")}
                      </text>
                      <rect x="118" y="60" width={Math.max(4, wAfter)} height="22" rx="5" fill="#059669" />
                      <text x={124 + wAfter} y="75" fontSize="11" fontWeight="700" fill="#065f46">
                        {fmtUsd(giftingResult.newEstimatedTax)}
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
          )}

          {/* 2026 Multi-Country Statutory Strip */}
          <div className="rounded-2xl bg-slate-900 text-slate-100 p-4 text-xs grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <div className="text-slate-400">{t("stripUs2026")}</div>
              <div className="font-bold text-emerald-400 text-sm">$15M / $30M</div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripGift2026")}</div>
              <div className="font-bold text-white text-sm">$19k / $38k</div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripDeChild")}</div>
              <div className="font-bold text-sky-300 text-sm">400.000 € / 10y</div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripFrChild")}</div>
              <div className="font-bold text-amber-300 text-sm">100 000 € / 15y</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
