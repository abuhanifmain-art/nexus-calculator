"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  CURRENCIES,
  CurrencyCode,
  DOWN_PAYMENT_PRESETS,
  DownPaymentMode,
  HOMEBUYING_2026_LIMITS,
  calculateDownPaymentAnalysis,
  generateDownPaymentCsv,
  simulateDownPaymentSavings,
  solveBuyingPowerAndTargetPayment,
} from "@/lib/utils/downPaymentEngine";

interface Props {
  calcDef: CalculatorDef;
}

function defaultPresetForLocale(locale: string): number {
  if (locale === "de") return 1;
  if (locale === "es") return 2;
  if (locale === "fr") return 3;
  return 0;
}

export const DownPaymentCalculatorView: React.FC<Props> = () => {
  const t = useTranslations("DownPaymentCalculator");
  const locale = useLocale();

  const init = DOWN_PAYMENT_PRESETS[defaultPresetForLocale(locale)] ?? DOWN_PAYMENT_PRESETS[0];

  const [mode, setMode] = useState<DownPaymentMode>("cash");
  const [currency, setCurrency] = useState<CurrencyCode>(init.currency);

  // Mode 1 inputs
  const [purchasePrice, setPurchasePrice] = useState<number>(init.input.purchasePrice);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(init.input.downPaymentPct);
  const [closingCostsPct, setClosingCostsPct] = useState<number>(init.input.closingCostsPct);
  const [interestRatePct, setInterestRatePct] = useState<number>(init.input.interestRatePct);
  const [loanTermYears, setLoanTermYears] = useState<number>(init.input.loanTermYears);
  const [includePmi, setIncludePmi] = useState<boolean>(init.input.includePmi);
  const [pmiAnnualRatePct, setPmiAnnualRatePct] = useState<number>(init.input.pmiAnnualRatePct);
  const [isFhaLoan, setIsFhaLoan] = useState<boolean>(init.input.isFhaLoan);

  // Mode 2 Reverse solver inputs
  const [availableCash, setAvailableCash] = useState<number>(init.availableCash);
  const [desiredMonthlyPI, setDesiredMonthlyPI] = useState<number>(init.desiredMonthlyPI);

  // Mode 3 Savings timeline inputs
  const [currentSavings, setCurrentSavings] = useState<number>(init.currentSavings);
  const [monthlyDeposit, setMonthlyDeposit] = useState<number>(init.monthlyDeposit);
  const [savingsApyPct, setSavingsApyPct] = useState<number>(init.savingsApyPct);

  const [copied, setCopied] = useState<boolean>(false);

  // Hydrate URL query params once
  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search);
    const qm = q.get("mode");
    if (qm === "cash" || qm === "reverse" || qm === "savings") setMode(qm);
    const qc = q.get("cur");
    if (qc && qc in CURRENCIES) setCurrency(qc as CurrencyCode);
    const num = (k: string, fn: (v: number) => void) => {
      const v = q.get(k);
      if (v !== null && v !== "" && Number.isFinite(Number(v))) fn(Number(v));
    };
    num("price", setPurchasePrice);
    num("dp", setDownPaymentPct);
    num("cc", setClosingCostsPct);
    num("r", setInterestRatePct);
    num("yrs", setLoanTermYears);
    num("pmi", setPmiAnnualRatePct);
    num("cash", setAvailableCash);
    num("save", setMonthlyDeposit);
    if (q.get("incPmi") === "1") setIncludePmi(true);
    if (q.get("incPmi") === "0") setIncludePmi(false);
    if (q.get("fha") === "1") setIsFhaLoan(true);
    if (q.get("fha") === "0") setIsFhaLoan(false);
  }, []);

  const fmt = (val: number, decimals = 0) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0);

  const fmtCompact = (val: number) => {
    const sym = CURRENCIES[currency].symbol;
    if (val >= 1_000_000) return `${sym}${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${sym}${Math.round(val / 1_000)}k`;
    return `${sym}${Math.round(val)}`;
  };

  const applyPreset = (id: string) => {
    const p = DOWN_PAYMENT_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setCurrency(p.currency);
    setPurchasePrice(p.input.purchasePrice);
    setDownPaymentPct(p.input.downPaymentPct);
    setClosingCostsPct(p.input.closingCostsPct);
    setInterestRatePct(p.input.interestRatePct);
    setLoanTermYears(p.input.loanTermYears);
    setIncludePmi(p.input.includePmi);
    setPmiAnnualRatePct(p.input.pmiAnnualRatePct);
    setIsFhaLoan(p.input.isFhaLoan);
    setAvailableCash(p.availableCash);
    setDesiredMonthlyPI(p.desiredMonthlyPI);
    setCurrentSavings(p.currentSavings);
    setMonthlyDeposit(p.monthlyDeposit);
    setSavingsApyPct(p.savingsApyPct);
  };

  const analysis = useMemo(
    () =>
      calculateDownPaymentAnalysis({
        purchasePrice,
        downPaymentPct,
        closingCostsPct,
        interestRatePct,
        loanTermYears,
        includePmi,
        pmiAnnualRatePct,
        isFhaLoan,
      }),
    [
      purchasePrice,
      downPaymentPct,
      closingCostsPct,
      interestRatePct,
      loanTermYears,
      includePmi,
      pmiAnnualRatePct,
      isFhaLoan,
    ]
  );

  const reverse = useMemo(
    () =>
      solveBuyingPowerAndTargetPayment({
        availableCash,
        targetDownPct: downPaymentPct,
        closingCostsPct,
        interestRatePct,
        loanTermYears,
        includePmi,
        pmiAnnualRatePct,
        purchasePriceForTargetPmt: purchasePrice,
        desiredMonthlyPI,
      }),
    [
      availableCash,
      downPaymentPct,
      closingCostsPct,
      interestRatePct,
      loanTermYears,
      includePmi,
      pmiAnnualRatePct,
      purchasePrice,
      desiredMonthlyPI,
    ]
  );

  const savings = useMemo(
    () =>
      simulateDownPaymentSavings({
        targetCashToClose: analysis.cashToClose,
        currentSavings,
        monthlyDeposit,
        savingsApyPct,
      }),
    [analysis.cashToClose, currentSavings, monthlyDeposit, savingsApyPct]
  );

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    url.searchParams.set("cur", currency);
    url.searchParams.set("price", String(purchasePrice));
    url.searchParams.set("dp", String(downPaymentPct));
    url.searchParams.set("cc", String(closingCostsPct));
    url.searchParams.set("r", String(interestRatePct));
    url.searchParams.set("yrs", String(loanTermYears));
    url.searchParams.set("incPmi", includePmi ? "1" : "0");
    url.searchParams.set("pmi", String(pmiAnnualRatePct));
    url.searchParams.set("fha", isFhaLoan ? "1" : "0");
    navigator.clipboard?.writeText(url.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCsv = () => {
    const csv = generateDownPaymentCsv(analysis, {
      tier: t("csvTier"),
      downPayment: t("csvDownPayment"),
      closingCosts: t("csvClosingCosts"),
      cashToClose: t("csvCashToClose"),
      loanAmount: t("csvLoanAmount"),
      monthlyPI: t("csvMonthlyPI"),
      monthlyPmi: t("csvMonthlyPmi"),
      totalMonthly: t("csvTotalMonthly"),
      totalPmi: t("csvTotalPmi"),
      totalInterest: t("csvTotalInterest"),
      lifetimeCost: t("csvLifetimeCost"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `down-payment-tiers-2026-${currency.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const presetLabels: Record<string, string> = {
    us_home_2026: t("presetUsHome"),
    de_haus_2026: t("presetDeHaus"),
    es_vivienda_2026: t("presetEsHome"),
    fr_immo_2026: t("presetFrImmo"),
    auto_2026: t("presetAuto"),
  };

  // Pure SVG Donut breakdown for Mode 1 (Down Payment vs Closing Costs vs Loan)
  const totalOutlayBase = Math.max(1, analysis.purchasePrice + analysis.closingCostsAmount);
  const fracDown = analysis.downPaymentAmount / totalOutlayBase;
  const fracClose = analysis.closingCostsAmount / totalOutlayBase;
  const fracLoan = Math.max(0, 1 - fracDown - fracClose);
  const donutR = 54;
  const donutC = 2 * Math.PI * donutR;

  // Pure SVG Savings Curve geometry for Mode 3
  const svgW = 540;
  const svgH = 200;
  const padL = 52;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxSav = Math.max(1, analysis.cashToClose, savings.endingBalance);
  const maxMo = Math.max(1, savings.monthsToGoal);
  const sx = (m: number) => padL + (m / maxMo) * plotW;
  const sy = (v: number) => padT + plotH - (Math.min(maxSav, Math.max(0, v)) / maxSav) * plotH;
  const savLine = savings.series
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${sx(pt.month).toFixed(1)},${sy(pt.balance).toFixed(1)}`)
    .join(" ");

  return (
    <div className="flex flex-col gap-6">
      {/* Mode Switcher, Currency & Presets */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 gap-1">
            {(["cash", "reverse", "savings"] as DownPaymentMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors ${
                  mode === m
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-700 hover:bg-white/80"
                }`}
              >
                {m === "cash" ? t("modeCash") : m === "reverse" ? t("modeReverse") : t("modeSavings")}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={t("currencyLabel")}
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white text-slate-700"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                <option key={c} value={c}>
                  {c} ({CURRENCIES[c].symbol})
                </option>
              ))}
            </select>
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
          {DOWN_PAYMENT_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-2.5 py-1 text-xs font-medium rounded-full border border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100 transition-colors"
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

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-700">{t("purchasePriceLabel")}</span>
            <input
              type="number"
              min={1000}
              step={5000}
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(Number(e.target.value))}
              className="px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("downPaymentPctLabel")}</span>
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={downPaymentPct}
                onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("closingCostsPctLabel")}</span>
              <input
                type="number"
                min={0}
                max={25}
                step={0.5}
                value={closingCostsPct}
                onChange={(e) => setClosingCostsPct(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
          </div>

          {/* Quick Down Payment % Chips */}
          <div className="flex flex-wrap gap-1.5">
            {[3, 3.5, 5, 10, 15, 20].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setDownPaymentPct(pct)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md border ${
                  Math.abs(downPaymentPct - pct) < 0.01
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("interestRateLabel")}</span>
              <input
                type="number"
                min={0}
                max={20}
                step={0.1}
                value={interestRatePct}
                onChange={(e) => setInterestRatePct(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-700">{t("loanTermLabel")}</span>
              <input
                type="number"
                min={1}
                max={40}
                step={1}
                value={loanTermYears}
                onChange={(e) => setLoanTermYears(Number(e.target.value))}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
            </label>
          </div>

          {/* PMI / FHA Options */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2.5">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={includePmi}
                onChange={(e) => setIncludePmi(e.target.checked)}
                className="rounded text-emerald-600"
              />
              <span>{t("includePmiLabel")}</span>
            </label>
            {includePmi && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-slate-600">{t("pmiRateLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    max={3}
                    step={0.05}
                    value={pmiAnnualRatePct}
                    onChange={(e) => setPmiAnnualRatePct(Number(e.target.value))}
                    className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer self-end pb-1.5">
                  <input
                    type="checkbox"
                    checked={isFhaLoan}
                    onChange={(e) => setIsFhaLoan(e.target.checked)}
                    className="rounded text-emerald-600"
                  />
                  <span>{t("fhaToggleLabel")}</span>
                </label>
              </div>
            )}
          </div>

          {/* Mode-Specific Controls */}
          {mode === "reverse" && (
            <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-3.5 space-y-3">
              <h4 className="text-xs font-bold text-indigo-900 uppercase">{t("reverseInputsHeading")}</h4>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-indigo-900">{t("availableCashLabel")}</span>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={availableCash}
                  onChange={(e) => setAvailableCash(Number(e.target.value))}
                  className="px-3 py-2 text-sm border border-indigo-200 rounded-lg bg-white"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-indigo-900">{t("desiredPaymentLabel")}</span>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={desiredMonthlyPI}
                  onChange={(e) => setDesiredMonthlyPI(Number(e.target.value))}
                  className="px-3 py-2 text-sm border border-indigo-200 rounded-lg bg-white"
                />
              </label>
            </div>
          )}

          {mode === "savings" && (
            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-3">
              <h4 className="text-xs font-bold text-amber-900 uppercase">{t("savingsInputsHeading")}</h4>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("currentSavingsLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={currentSavings}
                    onChange={(e) => setCurrentSavings(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("monthlyDepositLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={monthlyDeposit}
                    onChange={(e) => setMonthlyDeposit(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-amber-900">{t("savingsApyLabel")}</span>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    step={0.25}
                    value={savingsApyPct}
                    onChange={(e) => setSavingsApyPct(Number(e.target.value))}
                    className="px-2 py-1.5 text-xs border border-amber-200 rounded-lg bg-white"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Right Outputs */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {mode === "cash" && (
            <>
              {/* Hero Cash-to-Close + Monthly Summary */}
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      {t("cashToCloseHeading")}
                    </div>
                    <div className="text-3xl sm:text-4xl font-extrabold text-emerald-950 mt-1">
                      {fmt(analysis.cashToClose)}
                    </div>
                    <div className="text-xs text-emerald-800 mt-1">
                      {t("downPaymentShort")}: {fmt(analysis.downPaymentAmount)} + {t("closingCostsShort")}:{" "}
                      {fmt(analysis.closingCostsAmount)}
                    </div>
                  </div>
                  <div className="bg-white/90 rounded-xl border border-emerald-200 p-3.5 space-y-1">
                    <div className="text-xs font-semibold text-slate-600">{t("initialMonthlyHeading")}</div>
                    <div className="text-2xl font-extrabold text-slate-900">
                      {fmt(analysis.initialMonthlyTotal)}
                      <span className="text-xs font-normal text-slate-500"> / {t("perMonthShort")}</span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      {t("piLabel")}: {fmt(analysis.monthlyPI)}
                      {analysis.monthlyPmiOrMip > 0
                        ? ` · ${t("pmiLabel")}: ${fmt(analysis.monthlyPmiOrMip)}`
                        : ` · ${t("noPmiBadge")}`}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-emerald-200/70 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <div className="text-emerald-700">{t("loanAmountLabel")}</div>
                    <div className="font-bold text-slate-900">{fmt(analysis.totalFinancedLoan)}</div>
                  </div>
                  <div>
                    <div className="text-emerald-700">{t("ltvLabel")}</div>
                    <div className="font-bold text-slate-900">{analysis.ltvPct.toFixed(1)}%</div>
                  </div>
                  <div>
                    <div className="text-emerald-700">{t("pmiDropLabel")}</div>
                    <div className="font-bold text-indigo-800">
                      {analysis.monthlyPmiOrMip <= 0
                        ? t("noneLabel")
                        : analysis.pmiIsLifeOfLoan
                        ? t("lifeOfLoanLabel")
                        : `${t("monthShort")} ${analysis.pmiDropOffMonth}`}
                    </div>
                  </div>
                  <div>
                    <div className="text-emerald-700">{t("totalInterestLabel")}</div>
                    <div className="font-bold text-rose-700">{fmt(analysis.totalLoanInterest)}</div>
                  </div>
                </div>
              </div>

              {/* Pure Inline SVG Donut + 2026 FHFA/FHA Status */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="flex items-center justify-center">
                  <svg viewBox="0 0 150 150" className="w-36 h-36" role="img" aria-label={t("breakdownHeading")}>
                    <circle cx="75" cy="75" r={donutR} fill="none" stroke="#e2e8f0" strokeWidth="18" />
                    <circle
                      cx="75"
                      cy="75"
                      r={donutR}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="18"
                      strokeDasharray={`${fracLoan * donutC} ${donutC}`}
                      transform="rotate(-90 75 75)"
                    />
                    <circle
                      cx="75"
                      cy="75"
                      r={donutR}
                      fill="none"
                      stroke="#059669"
                      strokeWidth="18"
                      strokeDasharray={`${fracDown * donutC} ${donutC}`}
                      strokeDashoffset={-fracLoan * donutC}
                      transform="rotate(-90 75 75)"
                    />
                    <circle
                      cx="75"
                      cy="75"
                      r={donutR}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="18"
                      strokeDasharray={`${fracClose * donutC} ${donutC}`}
                      strokeDashoffset={-(fracLoan + fracDown) * donutC}
                      transform="rotate(-90 75 75)"
                    />
                    <text x="75" y="72" textAnchor="middle" fontSize="11" fill="#64748b">
                      {t("ltvLabel")}
                    </text>
                    <text x="75" y="88" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
                      {analysis.ltvPct.toFixed(0)}%
                    </text>
                  </svg>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="font-bold text-slate-800 uppercase">{t("breakdownHeading")}</div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" />
                      {t("downPaymentShort")}
                    </span>
                    <span className="font-bold text-slate-900">{fmt(analysis.downPaymentAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" />
                      {t("closingCostsShort")}
                    </span>
                    <span className="font-bold text-slate-900">{fmt(analysis.closingCostsAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
                      {t("loanAmountLabel")}
                    </span>
                    <span className="font-bold text-slate-900">{fmt(analysis.baseLoanAmount)}</span>
                  </div>
                  {analysis.totalPmiPaid > 0 && (
                    <div className="flex justify-between border-t border-slate-100 pt-1.5 text-rose-700">
                      <span>{t("totalPmiLabel")}</span>
                      <span className="font-bold">{fmt(analysis.totalPmiPaid)}</span>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {mode === "reverse" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-3">{t("buyingPowerHeading")}</h4>
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs font-semibold text-indigo-700">{t("maxPurchasePriceLabel")}</div>
                    <div className="text-3xl font-extrabold text-indigo-950">
                      {fmt(reverse.maxPurchasePrice)}
                    </div>
                    <div className="text-xs text-indigo-700 mt-1">
                      {t("downPaymentShort")}: {fmt(reverse.allocatedDownPayment)} · {t("closingCostsShort")}:{" "}
                      {fmt(reverse.allocatedClosingCosts)}
                    </div>
                  </div>
                  <div className="space-y-1 text-xs self-center">
                    <div className="flex justify-between">
                      <span className="text-indigo-700">{t("loanAmountLabel")}</span>
                      <span className="font-bold text-indigo-950">{fmt(reverse.resultingLoanAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-indigo-700">{t("initialMonthlyHeading")}</span>
                      <span className="font-bold text-indigo-950">{fmt(reverse.resultingMonthlyTotal)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-sm font-bold text-slate-800 mb-3">{t("targetPaymentHeading")}</h4>
                {reverse.zeroDownAlreadyBelowTarget ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 font-medium">
                    {t("zeroDownSufficientNote")}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                      <div className="text-slate-500">{t("requiredDownLabel")}</div>
                      <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                        {fmt(reverse.requiredDownPayment)} ({reverse.requiredDownPct.toFixed(1)}%)
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                      <div className="text-slate-500">{t("cashToCloseHeading")}</div>
                      <div className="text-lg font-extrabold text-emerald-800 mt-0.5">
                        {fmt(reverse.requiredCashToClose)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                      <div className="text-slate-500">{t("maxLoanLabel")}</div>
                      <div className="text-lg font-extrabold text-indigo-800 mt-0.5">
                        {fmt(reverse.maxLoanForTargetPI)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {mode === "savings" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-800">{t("savingsGoalHeading")}</h4>
                <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                  {t("targetGoalBadge")}: {fmt(analysis.cashToClose)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                  <div className="text-emerald-700">{t("timeToGoalLabel")}</div>
                  <div className="text-lg font-extrabold text-emerald-950">
                    {savings.alreadyFunded
                      ? t("readyNowLabel")
                      : savings.unreachable
                      ? "> 30 " + t("yearsShort")
                      : `${savings.monthsToGoal} ${t("monthsShort")}`}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-slate-500">{t("shortfallLabel")}</div>
                  <div className="text-lg font-bold text-slate-900">{fmt(savings.shortfall)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-slate-500">{t("depositsAddedLabel")}</div>
                  <div className="text-lg font-bold text-blue-800">{fmt(savings.totalPrincipalAdded)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-slate-500">{t("hysaInterestLabel")}</div>
                  <div className="text-lg font-bold text-emerald-700">{fmt(savings.totalInterestEarned)}</div>
                </div>
              </div>

              {/* Pure Inline SVG Savings Trajectory */}
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label={t("savingsGoalHeading")}>
                {[0, 0.5, 1].map((f) => {
                  const y = padT + plotH * (1 - f);
                  return (
                    <g key={f}>
                      <line x1={padL} y1={y} x2={svgW - padR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="10" fill="#64748b">
                        {fmtCompact(maxSav * f)}
                      </text>
                    </g>
                  );
                })}
                <line
                  x1={padL}
                  y1={sy(analysis.cashToClose)}
                  x2={svgW - padR}
                  y2={sy(analysis.cashToClose)}
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                {savings.series.length > 1 && (
                  <path d={savLine} fill="none" stroke="#059669" strokeWidth="2.5" />
                )}
                <text x={padL} y={svgH - 6} fontSize="10" fill="#64748b">
                  0 {t("monthsShort")}
                </text>
                <text x={svgW - padR} y={svgH - 6} textAnchor="end" fontSize="10" fill="#64748b">
                  {savings.monthsToGoal} {t("monthsShort")}
                </text>
              </svg>
            </div>
          )}

          {/* 2026 FHFA & FHA Statutory Reference Strip */}
          <div className="rounded-2xl bg-slate-900 text-slate-100 p-4 text-xs grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <div className="text-slate-400">{t("stripFhfaBase")}</div>
              <div className="font-bold text-emerald-400 text-sm">
                ${HOMEBUYING_2026_LIMITS.fhfaConforming1Unit.toLocaleString("en-US")}
              </div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripFhaFloor")}</div>
              <div className="font-bold text-white text-sm">
                ${HOMEBUYING_2026_LIMITS.fhaFloor1Unit.toLocaleString("en-US")}
              </div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripHighCost")}</div>
              <div className="font-bold text-sky-300 text-sm">
                ${HOMEBUYING_2026_LIMITS.fhfaHighCostCeiling1Unit.toLocaleString("en-US")}
              </div>
            </div>
            <div>
              <div className="text-slate-400">{t("stripPmiRule")}</div>
              <div className="font-bold text-amber-300 text-sm">20% / 78% LTV</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Tier Comparison Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800">{t("tiersHeading")}</h4>
          <span className="text-xs text-slate-500">{fmt(analysis.purchasePrice)}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">{t("csvTier")}</th>
                <th className="px-4 py-2.5">{t("csvCashToClose")}</th>
                <th className="px-4 py-2.5">{t("csvLoanAmount")}</th>
                <th className="px-4 py-2.5">{t("csvTotalMonthly")}</th>
                <th className="px-4 py-2.5">{t("csvTotalPmi")}</th>
                <th className="px-4 py-2.5">{t("csvTotalInterest")}</th>
                <th className="px-4 py-2.5">{t("csvLifetimeCost")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {analysis.tiers.map((tier) => (
                <tr key={tier.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-2.5 font-bold text-slate-800">
                    {tier.downPct}% {tier.isFha ? "(FHA)" : ""}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-emerald-800">{fmt(tier.cashToClose)}</td>
                  <td className="px-4 py-2.5 text-slate-700">{fmt(tier.loanAmount)}</td>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">
                    {fmt(tier.initialMonthlyTotal)}
                  </td>
                  <td className="px-4 py-2.5 text-rose-700">
                    {tier.totalPmiPaid > 0 ? fmt(tier.totalPmiPaid) : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-slate-700">{fmt(tier.totalInterest)}</td>
                  <td className="px-4 py-2.5 font-bold text-slate-900">
                    {fmt(tier.totalLifetimeOutflow)}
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
