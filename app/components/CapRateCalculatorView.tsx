"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  OpexInputMode,
  analyzeLeverageAndDscr,
  buildCapRateCsv,
  calculateCapRateAnalysis,
  solveReverseValuation,
} from "@/lib/utils/capRateEngine";

interface CapRateCalculatorViewProps {
  calcDef?: CalculatorDef;
}

type CapRateTab = "caprate" | "valuation" | "leverage";
type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD" | "CHF";

const CURRENCY_META: Record<CurrencyCode, { symbol: string }> = {
  USD: { symbol: "$" },
  EUR: { symbol: "€" },
  GBP: { symbol: "£" },
  CAD: { symbol: "C$" },
  CHF: { symbol: "CHF " },
};

function defaultPresetForLocale(locale: string) {
  if (locale === "es") {
    return {
      currency: "EUR" as CurrencyCode,
      purchasePrice: 320000,
      closingCostsPct: 0,
      monthlyGrossRent: 1950,
      monthlyOtherIncome: 0,
      vacancyRatePct: 5,
      opexMode: "itemized" as OpexInputMode,
      simpleAnnualOpex: 3830,
      propertyTaxes: 680,
      insurance: 420,
      managementPctOfEgi: 0,
      maintenanceRepairs: 1650,
      utilitiesHoa: 1080,
      capexReserves: 0,
      downPaymentPct: 30,
      mortgageAprPct: 3.2,
      loanTermYears: 25,
      targetCapRatePct: 5.75,
    };
  }
  if (locale === "fr") {
    return {
      currency: "EUR" as CurrencyCode,
      purchasePrice: 420000,
      closingCostsPct: 0,
      monthlyGrossRent: 3000,
      monthlyOtherIncome: 0,
      vacancyRatePct: 5,
      opexMode: "itemized" as OpexInputMode,
      simpleAnnualOpex: 7920,
      propertyTaxes: 2850,
      insurance: 750,
      managementPctOfEgi: 7,
      maintenanceRepairs: 1926,
      utilitiesHoa: 0,
      capexReserves: 0,
      downPaymentPct: 20,
      mortgageAprPct: 3.4,
      loanTermYears: 20,
      targetCapRatePct: 6.25,
    };
  }
  if (locale === "de") {
    return {
      currency: "EUR" as CurrencyCode,
      purchasePrice: 1200000,
      closingCostsPct: 10,
      monthlyGrossRent: 6500,
      monthlyOtherIncome: 0,
      vacancyRatePct: 3,
      opexMode: "itemized" as OpexInputMode,
      simpleAnnualOpex: 12060,
      propertyTaxes: 0,
      insurance: 1260,
      managementPctOfEgi: 0,
      maintenanceRepairs: 7200,
      utilitiesHoa: 3600,
      capexReserves: 0,
      downPaymentPct: 20,
      mortgageAprPct: 3.8,
      loanTermYears: 30,
      targetCapRatePct: 5.3,
    };
  }
  return {
    currency: "USD" as CurrencyCode,
    purchasePrice: 2400000,
    closingCostsPct: 3,
    monthlyGrossRent: 21000,
    monthlyOtherIncome: 550,
    vacancyRatePct: 5,
    opexMode: "itemized" as OpexInputMode,
    simpleAnnualOpex: 92400,
    propertyTaxes: 31200,
    insurance: 14400,
    managementPctOfEgi: 6,
    maintenanceRepairs: 18000,
    utilitiesHoa: 14040,
    capexReserves: 0,
    downPaymentPct: 30,
    mortgageAprPct: 6.5,
    loanTermYears: 30,
    targetCapRatePct: 6.25,
  };
}

function formatMoney(val: number, symbol: string, decimals = 0): string {
  if (!Number.isFinite(val)) return `${symbol}0`;
  const abs = Math.abs(val);
  const formatted = abs.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return val < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export function CapRateCalculatorView(_props: CapRateCalculatorViewProps) {
  const t = useTranslations("CapRateCalculator");
  const locale = useLocale();
  const defaults = useMemo(() => defaultPresetForLocale(locale), [locale]);

  const [tab, setTab] = useState<CapRateTab>("caprate");
  const [currency, setCurrency] = useState<CurrencyCode>(defaults.currency);

  // Mode 1: Acquisition, Income & OpEx
  const [purchasePrice, setPurchasePrice] = useState<number>(defaults.purchasePrice);
  const [closingCostsPct, setClosingCostsPct] = useState<number>(defaults.closingCostsPct);
  const [monthlyGrossRent, setMonthlyGrossRent] = useState<number>(defaults.monthlyGrossRent);
  const [monthlyOtherIncome, setMonthlyOtherIncome] = useState<number>(defaults.monthlyOtherIncome);
  const [vacancyRatePct, setVacancyRatePct] = useState<number>(defaults.vacancyRatePct);
  const [opexMode, setOpexMode] = useState<OpexInputMode>(defaults.opexMode);
  const [simpleAnnualOpex, setSimpleAnnualOpex] = useState<number>(defaults.simpleAnnualOpex);
  const [propertyTaxes, setPropertyTaxes] = useState<number>(defaults.propertyTaxes);
  const [insurance, setInsurance] = useState<number>(defaults.insurance);
  const [managementPctOfEgi, setManagementPctOfEgi] = useState<number>(defaults.managementPctOfEgi);
  const [maintenanceRepairs, setMaintenanceRepairs] = useState<number>(defaults.maintenanceRepairs);
  const [utilitiesHoa, setUtilitiesHoa] = useState<number>(defaults.utilitiesHoa);
  const [capexReserves, setCapexReserves] = useState<number>(defaults.capexReserves);

  // Mode 2: Reverse Valuation
  const [customNoiOverride, setCustomNoiOverride] = useState<number | null>(null);
  const [targetCapRatePct, setTargetCapRatePct] = useState<number>(defaults.targetCapRatePct);
  const [upsideNoiDelta, setUpsideNoiDelta] = useState<number>(10000);

  // Mode 3: Financing & DSCR
  const [downPaymentPct, setDownPaymentPct] = useState<number>(defaults.downPaymentPct);
  const [mortgageAprPct, setMortgageAprPct] = useState<number>(defaults.mortgageAprPct);
  const [loanTermYears, setLoanTermYears] = useState<number>(defaults.loanTermYears);

  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // URL Query Hydration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qMode = params.get("mode");
    if (qMode === "caprate" || qMode === "valuation" || qMode === "leverage") setTab(qMode);
    const qCur = params.get("currency")?.toUpperCase();
    if (qCur === "USD" || qCur === "EUR" || qCur === "GBP" || qCur === "CAD" || qCur === "CHF") {
      setCurrency(qCur);
    }
    const num = (key: string) => {
      const raw = params.get(key);
      if (raw === null || raw.trim() === "") return null;
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : null;
    };
    const qPrice = num("price");
    if (qPrice !== null && qPrice >= 1) setPurchasePrice(qPrice);
    const qClose = num("closing");
    if (qClose !== null && qClose >= 0 && qClose <= 30) setClosingCostsPct(qClose);
    const qRent = num("rent");
    if (qRent !== null && qRent >= 0) setMonthlyGrossRent(qRent);
    const qOther = num("other");
    if (qOther !== null && qOther >= 0) setMonthlyOtherIncome(qOther);
    const qVac = num("vacancy");
    if (qVac !== null && qVac >= 0 && qVac <= 95) setVacancyRatePct(qVac);
    const qOpex = num("opex");
    if (qOpex !== null && qOpex >= 0) {
      setOpexMode("simple");
      setSimpleAnnualOpex(qOpex);
    }
    const qTarget = num("targetCap");
    if (qTarget !== null && qTarget > 0 && qTarget <= 50) setTargetCapRatePct(qTarget);
    const qDown = num("down");
    if (qDown !== null && qDown >= 0 && qDown <= 100) setDownPaymentPct(qDown);
    const qApr = num("apr");
    if (qApr !== null && qApr >= 0 && qApr <= 30) setMortgageAprPct(qApr);
    const qTerm = num("term");
    if (qTerm !== null && qTerm >= 1 && qTerm <= 40) setLoanTermYears(Math.round(qTerm));
  }, []);

  const symbol = CURRENCY_META[currency].symbol;

  const analysis = useMemo(
    () =>
      calculateCapRateAnalysis({
        purchasePrice,
        closingCostsPct,
        monthlyGrossRent,
        monthlyOtherIncome,
        vacancyRatePct,
        opexMode,
        simpleAnnualOpex,
        itemizedOpex: {
          propertyTaxes,
          insurance,
          managementPctOfEgi,
          maintenanceRepairs,
          utilitiesHoa,
          capexReserves,
        },
      }),
    [
      purchasePrice,
      closingCostsPct,
      monthlyGrossRent,
      monthlyOtherIncome,
      vacancyRatePct,
      opexMode,
      simpleAnnualOpex,
      propertyTaxes,
      insurance,
      managementPctOfEgi,
      maintenanceRepairs,
      utilitiesHoa,
      capexReserves,
    ]
  );

  const valuationNoi = customNoiOverride !== null ? customNoiOverride : analysis.annualNoi;
  const reverseVal = useMemo(
    () =>
      solveReverseValuation({
        annualNoi: valuationNoi,
        targetCapRatePct,
        upsideNoiDelta,
      }),
    [valuationNoi, targetCapRatePct, upsideNoiDelta]
  );

  const leverage = useMemo(
    () =>
      analyzeLeverageAndDscr({
        purchasePrice: analysis.purchasePrice,
        closingCostsPct,
        grossPotentialRent: analysis.grossPotentialRent,
        totalAnnualOpex: analysis.totalAnnualOpex,
        annualNoi: analysis.annualNoi,
        downPaymentPct,
        mortgageAprPct,
        loanTermYears,
      }),
    [
      analysis.purchasePrice,
      closingCostsPct,
      analysis.grossPotentialRent,
      analysis.totalAnnualOpex,
      analysis.annualNoi,
      downPaymentPct,
      mortgageAprPct,
      loanTermYears,
    ]
  );

  const applyPreset = (region: "us" | "es" | "fr" | "de") => {
    const p = defaultPresetForLocale(region === "us" ? "en" : region);
    setCurrency(p.currency);
    setPurchasePrice(p.purchasePrice);
    setClosingCostsPct(p.closingCostsPct);
    setMonthlyGrossRent(p.monthlyGrossRent);
    setMonthlyOtherIncome(p.monthlyOtherIncome);
    setVacancyRatePct(p.vacancyRatePct);
    setOpexMode(p.opexMode);
    setSimpleAnnualOpex(p.simpleAnnualOpex);
    setPropertyTaxes(p.propertyTaxes);
    setInsurance(p.insurance);
    setManagementPctOfEgi(p.managementPctOfEgi);
    setMaintenanceRepairs(p.maintenanceRepairs);
    setUtilitiesHoa(p.utilitiesHoa);
    setCapexReserves(p.capexReserves);
    setDownPaymentPct(p.downPaymentPct);
    setMortgageAprPct(p.mortgageAprPct);
    setLoanTermYears(p.loanTermYears);
    setTargetCapRatePct(p.targetCapRatePct);
    setCustomNoiOverride(null);
  };

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", tab);
    url.searchParams.set("currency", currency);
    url.searchParams.set("price", String(purchasePrice));
    url.searchParams.set("closing", String(closingCostsPct));
    url.searchParams.set("rent", String(monthlyGrossRent));
    if (monthlyOtherIncome > 0) url.searchParams.set("other", String(monthlyOtherIncome));
    else url.searchParams.delete("other");
    url.searchParams.set("vacancy", String(vacancyRatePct));
    url.searchParams.set("opex", String(Math.round(analysis.totalAnnualOpex)));
    url.searchParams.set("targetCap", String(targetCapRatePct));
    url.searchParams.set("down", String(downPaymentPct));
    url.searchParams.set("apr", String(mortgageAprPct));
    url.searchParams.set("term", String(loanTermYears));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleExportCsv = () => {
    const csv = buildCapRateCsv(analysis, leverage, {
      metric: t("csvColMetric"),
      value: t("csvColValue"),
      purchasePrice: t("purchasePriceLabel"),
      closingCosts: t("closingCostsLabel"),
      totalAcquisition: t("kpiAllInCost"),
      grossPotentialRent: t("waterfallGrossRent"),
      otherIncome: t("otherIncomeLabel"),
      vacancyLoss: t("waterfallVacancy"),
      effectiveGrossIncome: t("waterfallEgi"),
      totalOpex: t("waterfallOpex"),
      annualNoi: t("kpiAnnualNoi"),
      headlineCapRate: t("kpiHeadlineCapRate"),
      allInCapRate: t("kpiAllInCapRate"),
      grossYield: t("kpiGrossYield"),
      opexRatio: t("kpiOpexRatio"),
      grm: t("kpiGrm"),
      annualDebtService: t("levAnnualDebt"),
      annualCashFlow: t("levAnnualCashFlow"),
      cashOnCash: t("levCashOnCash"),
      dscr: t("levDscr"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "cap-rate-underwriting-summary.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  };

  const handleReset = () => applyPreset(locale === "es" || locale === "fr" || locale === "de" ? locale : "us");

  // --- SVG Waterfall Bars (GPR -> EGI -> NOI) ---
  const waterfallBars = useMemo(() => {
    const maxVal = Math.max(1, analysis.grossPotentialRent + analysis.annualOtherIncome, analysis.effectiveGrossIncome);
    const items = [
      { label: t("waterfallGrossRent"), value: analysis.grossPotentialRent + analysis.annualOtherIncome, color: "#2563eb" },
      { label: t("waterfallEgi"), value: analysis.effectiveGrossIncome, color: "#0ea5e9" },
      { label: t("waterfallOpex"), value: analysis.totalAnnualOpex, color: "#f59e0b" },
      { label: t("kpiAnnualNoi"), value: Math.max(0, analysis.annualNoi), color: "#10b981" },
    ];
    return items.map((it) => ({
      ...it,
      pct: Math.min(100, Math.max(0, (it.value / maxVal) * 100)),
    }));
  }, [analysis, t]);

  // --- SVG OpEx Breakdown Donut ---
  const opexDonut = useMemo(() => {
    const raw = [
      { label: t("opexTaxesLabel"), value: analysis.opexBreakdown.propertyTaxes, color: "#2563eb" },
      { label: t("opexInsuranceLabel"), value: analysis.opexBreakdown.insurance, color: "#0ea5e9" },
      { label: t("opexMgmtLabel"), value: analysis.opexBreakdown.management, color: "#8b5cf6" },
      { label: t("opexMaintLabel"), value: analysis.opexBreakdown.maintenance, color: "#f59e0b" },
      { label: t("opexUtilHoaLabel"), value: analysis.opexBreakdown.utilitiesHoa, color: "#ec4899" },
      { label: t("opexCapexLabel"), value: analysis.opexBreakdown.capexReserves, color: "#14b8a6" },
    ].filter((x) => x.value > 0);
    const total = raw.reduce((s, x) => s + x.value, 0) || 1;
    const r = 44;
    const C = 2 * Math.PI * r;
    let offset = 0;
    return raw.map((item) => {
      const frac = item.value / total;
      const len = frac * C;
      const seg = { ...item, pct: frac * 100, dashArray: `${len.toFixed(2)} ${(C - len).toFixed(2)}`, dashOffset: (-offset).toFixed(2) };
      offset += len;
      return seg;
    });
  }, [analysis.opexBreakdown, t]);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6" aria-label={t("title")}>
      {/* Top Toolbar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-4">
        <p className="text-xs text-slate-500 dark:text-slate-400">{t("subtitle")}</p>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* 3 Mode Tabs */}
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
            {(
              [
                { id: "caprate", label: t("modeCapRate") },
                { id: "valuation", label: t("modeValuation") },
                { id: "leverage", label: t("modeLeverage") },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors ${
                  tab === item.id
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Currency & Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="cap-currency-select">
              {t("currencyLabel")}
            </label>
            <select
              id="cap-currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="CAD">CAD (C$)</option>
              <option value="CHF">CHF</option>
            </select>

            <button
              type="button"
              onClick={handleCopyLink}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors"
            >
              {copiedLink ? t("linkCopied") : t("copyShareLink")}
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
            >
              {t("exportCsv")}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {t("resetDefaults")}
            </button>
          </div>
        </div>

        {/* Regional Underwriting Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t("presetsLabel")}:
          </span>
          {(
            [
              { id: "us", label: t("presetUS") },
              { id: "es", label: t("presetES") },
              { id: "fr", label: t("presetFR") },
              { id: "de", label: t("presetDE") },
            ] as const
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 12-Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN */}
        <div className="xl:col-span-5 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
          {tab === "caprate" && (
            <>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t("inputsHeading")}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("purchasePriceLabel")} ({symbol.trim()})
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={5000}
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("closingCostsLabel")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    step={0.5}
                    value={closingCostsPct}
                    onChange={(e) =>
                      setClosingCostsPct(Math.max(0, Math.min(30, Number(e.target.value) || 0)))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("monthlyRentLabel")} ({symbol.trim()})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={monthlyGrossRent}
                    onChange={(e) => setMonthlyGrossRent(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("otherIncomeLabel")} ({symbol.trim()})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={monthlyOtherIncome}
                    onChange={(e) => setMonthlyOtherIncome(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0 sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("vacancyRateLabel")} ({vacancyRatePct}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    step={0.5}
                    value={Math.min(30, vacancyRatePct)}
                    onChange={(e) => setVacancyRatePct(Number(e.target.value))}
                    aria-label={t("vacancyRateLabel")}
                    className="w-full accent-emerald-600"
                  />
                </div>
              </div>

              {/* OpEx Mode Switcher: Simple vs. Itemized */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t("opexSectionTitle")}
                  </span>
                  <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setOpexMode("itemized")}
                      className={`px-2.5 py-1 rounded-md ${
                        opexMode === "itemized"
                          ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {t("opexModeItemized")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpexMode("simple")}
                      className={`px-2.5 py-1 rounded-md ${
                        opexMode === "simple"
                          ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {t("opexModeSimple")}
                    </button>
                  </div>
                </div>

                {opexMode === "simple" ? (
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("simpleOpexLabel")} ({symbol.trim()})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={250}
                      value={simpleAnnualOpex}
                      onChange={(e) => setSimpleAnnualOpex(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="min-w-0">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {t("opexTaxesLabel")}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={propertyTaxes}
                        onChange={(e) => setPropertyTaxes(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="min-w-0">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {t("opexInsuranceLabel")}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={insurance}
                        onChange={(e) => setInsurance(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="min-w-0">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {t("opexMgmtLabel")} (% EGI)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={50}
                        step={0.5}
                        value={managementPctOfEgi}
                        onChange={(e) =>
                          setManagementPctOfEgi(Math.max(0, Math.min(50, Number(e.target.value) || 0)))
                        }
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="min-w-0">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {t("opexMaintLabel")}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={maintenanceRepairs}
                        onChange={(e) =>
                          setMaintenanceRepairs(Math.max(0, Number(e.target.value) || 0))
                        }
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="min-w-0">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {t("opexUtilHoaLabel")}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={utilitiesHoa}
                        onChange={(e) => setUtilitiesHoa(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="min-w-0">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {t("opexCapexLabel")}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={capexReserves}
                        onChange={(e) => setCapexReserves(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "valuation" && (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {t("valuationHeading")}
                </h2>
                {customNoiOverride !== null && (
                  <button
                    type="button"
                    onClick={() => setCustomNoiOverride(null)}
                    className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    {t("syncNoiFromMain")}
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("kpiAnnualNoi")} ({symbol.trim()})
                  </label>
                  <input
                    type="number"
                    step={500}
                    value={Math.round(valuationNoi)}
                    onChange={(e) => setCustomNoiOverride(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("targetCapRateLabel")} (%)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={30}
                    step={0.25}
                    value={targetCapRatePct}
                    onChange={(e) =>
                      setTargetCapRatePct(Math.max(0, Math.min(30, Number(e.target.value) || 0)))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("upsideNoiLabel")} ({symbol.trim()})
                  </label>
                  <input
                    type="number"
                    step={1000}
                    value={upsideNoiDelta}
                    onChange={(e) => setUpsideNoiDelta(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </>
          )}

          {tab === "leverage" && (
            <>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t("leverageHeading")}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("downPaymentLabel")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    value={downPaymentPct}
                    onChange={(e) =>
                      setDownPaymentPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("mortgageAprLabel")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    step={0.125}
                    value={mortgageAprPct}
                    onChange={(e) =>
                      setMortgageAprPct(Math.max(0, Math.min(30, Number(e.target.value) || 0)))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("loanTermLabel")} ({t("yearsUnit")})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    step={1}
                    value={loanTermYears}
                    onChange={(e) =>
                      setLoanTermYears(
                        Math.max(1, Math.min(40, Math.round(Number(e.target.value) || 1)))
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("closingCostsLabel")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    step={0.5}
                    value={closingCostsPct}
                    onChange={(e) =>
                      setClosingCostsPct(Math.max(0, Math.min(30, Number(e.target.value) || 0)))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-3.5 text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
                <div className="flex justify-between">
                  <span>{t("levLoanAmount")}</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatMoney(leverage.loanAmount, symbol)} ({leverage.ltvPct.toFixed(0)}% LTV)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t("levTotalCashIn")}</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatMoney(leverage.totalCashInvested, symbol)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t("levLoanConstant")}</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {leverage.loanConstantPct.toFixed(2)}%
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {tab === "caprate" && (
            <>
              {/* 2x2 Hero KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/30 dark:to-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    {t("kpiHeadlineCapRate")}
                  </div>
                  <div className="mt-1 text-3xl font-black text-slate-900 dark:text-white">
                    {analysis.headlineCapRatePct.toFixed(2)}%
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                    {t("kpiAllInCapRate")}:{" "}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {analysis.allInCapRatePct.toFixed(2)}%
                    </strong>
                  </div>
                </div>

                <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/20 dark:to-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    {t("kpiAnnualNoi")}
                  </div>
                  <div className="mt-1 text-3xl font-black text-slate-900 dark:text-white break-words">
                    {formatMoney(analysis.annualNoi, symbol)}
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                    {formatMoney(analysis.monthlyNoi, symbol)} / {t("monthShort")} ·{" "}
                    {t("kpiOpexRatio")}: {analysis.opexRatioPct.toFixed(1)}%
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t("kpiGrm")}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                    {analysis.grm.toFixed(2)}×
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {t("kpiGrossYield")}: {analysis.grossRentalYieldPct.toFixed(2)}% ·{" "}
                    {t("kpiOnePctRule")}: {analysis.onePercentRulePct.toFixed(2)}%
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t("kpiAllInCost")}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white break-words">
                    {formatMoney(analysis.totalAcquisitionCost, symbol)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {t("closingCostsLabel")}: {formatMoney(analysis.closingCostsAmount, symbol)}
                  </div>
                </div>
              </div>

              {/* Income-to-NOI Waterfall + OpEx Breakdown Donut */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t("waterfallTitle")}
                  </h3>
                  <div className="space-y-2.5">
                    {waterfallBars.map((bar) => (
                      <div key={bar.label} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-600 dark:text-slate-300">{bar.label}</span>
                          <span className="text-slate-900 dark:text-white">
                            {formatMoney(bar.value, symbol)}
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${bar.pct}%`, backgroundColor: bar.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t("opexDonutTitle")}
                  </h3>
                  {opexMode === "itemized" && opexDonut.length > 0 ? (
                    <div className="flex items-center gap-4">
                      <svg viewBox="0 0 110 110" className="w-24 h-24 shrink-0" role="img" aria-label={t("opexDonutTitle")}>
                        <g transform="rotate(-90 55 55)">
                          {opexDonut.map((seg) => (
                            <circle
                              key={seg.label}
                              cx="55"
                              cy="55"
                              r="44"
                              fill="transparent"
                              stroke={seg.color}
                              strokeWidth="14"
                              strokeDasharray={seg.dashArray}
                              strokeDashoffset={seg.dashOffset}
                            />
                          ))}
                        </g>
                      </svg>
                      <ul className="space-y-1 text-[11px] flex-1 min-w-0">
                        {opexDonut.map((seg) => (
                          <li key={seg.label} className="flex justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: seg.color }}
                              />
                              {seg.label}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white shrink-0">
                              {formatMoney(seg.value, symbol)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t("opexSimpleNote", { total: formatMoney(analysis.totalAnnualOpex, symbol) })}
                    </p>
                  )}
                </div>
              </div>

              {/* ±100 bps Valuation Sensitivity Table */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2.5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t("sensitivityTitle")}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t("sensitivitySubtitle")}
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-1.5 text-left font-semibold">{t("colBpsShift")}</th>
                        <th className="py-1.5 text-right font-semibold">{t("colCapRate")}</th>
                        <th className="py-1.5 text-right font-semibold">{t("colImpliedValue")}</th>
                        <th className="py-1.5 text-right font-semibold">{t("colValueDelta")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {analysis.sensitivityMatrix.map((row) => (
                        <tr
                          key={row.bpsDelta}
                          className={row.bpsDelta === 0 ? "bg-emerald-50/50 dark:bg-emerald-950/20 font-bold" : ""}
                        >
                          <td className="py-1.5 text-slate-800 dark:text-slate-200">
                            {row.bpsDelta === 0
                              ? t("rowCurrent")
                              : `${row.bpsDelta > 0 ? "+" : ""}${row.bpsDelta} bps`}
                          </td>
                          <td className="py-1.5 text-right text-slate-800 dark:text-slate-200">
                            {row.capRatePct.toFixed(2)}%
                          </td>
                          <td className="py-1.5 text-right font-semibold text-slate-900 dark:text-white">
                            {formatMoney(row.impliedValue, symbol)}
                          </td>
                          <td
                            className={`py-1.5 text-right font-semibold ${
                              row.valueDelta >= 0
                                ? "text-emerald-700 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {row.valueDelta >= 0 ? "+" : ""}
                            {formatMoney(row.valueDelta, symbol)} ({row.deltaPct >= 0 ? "+" : ""}
                            {row.deltaPct.toFixed(1)}%)
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === "valuation" && (
            <div className="space-y-4">
              {!reverseVal.isValid ? (
                <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-5 text-sm font-semibold text-amber-800 dark:text-amber-300">
                  {t("valuationInvalid")}
                </div>
              ) : (
                <>
                  <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/30 dark:to-slate-900 p-6 text-center space-y-2 shadow-sm">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      {t("valImpliedHero")}
                    </div>
                    <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                      {formatMoney(reverseVal.impliedValue, symbol)}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {t("valPer1kNote", {
                        per1k: formatMoney(reverseVal.valuePer1kNoi, symbol),
                        cap: reverseVal.targetCapRatePct.toFixed(2),
                      })}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                      <div className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">
                        {t("valUpsideAdded")}
                      </div>
                      <div className="mt-1 text-2xl font-black text-emerald-700 dark:text-emerald-400">
                        {reverseVal.upsideValueAdded >= 0 ? "+" : ""}
                        {formatMoney(reverseVal.upsideValueAdded, symbol)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                      <div className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                        {t("valStabilizedValue")}
                      </div>
                      <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
                        {formatMoney(reverseVal.stabilizedImpliedValue, symbol)}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t("valLadderTitle")}
                    </h3>
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-1.5 text-left font-semibold">{t("colCapRate")}</th>
                          <th className="py-1.5 text-right font-semibold">{t("colImpliedValue")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {reverseVal.ladder.map((row) => (
                          <tr key={row.capRatePct}>
                            <td className="py-1.5 font-bold text-slate-800 dark:text-slate-200">
                              {row.capRatePct.toFixed(2)}%
                            </td>
                            <td className="py-1.5 text-right font-bold text-slate-900 dark:text-white">
                              {formatMoney(row.impliedValue, symbol)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {tab === "leverage" && (
            <div className="space-y-4">
              {/* Leverage Spread Status Banner */}
              <div
                className={`rounded-2xl border p-4 text-xs sm:text-sm font-bold ${
                  leverage.leverageStatus === "positive"
                    ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300"
                    : leverage.leverageStatus === "negative"
                    ? "border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200"
                }`}
              >
                {leverage.leverageStatus === "positive"
                  ? t("levPositiveBanner", { spread: leverage.leverageSpreadPct.toFixed(2) })
                  : leverage.leverageStatus === "negative"
                  ? t("levNegativeBanner", { spread: leverage.leverageSpreadPct.toFixed(2) })
                  : t("levNeutralBanner")}
              </div>

              {/* 2x2 Leverage KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase text-blue-700 dark:text-blue-400">
                    {t("levCashOnCash")}
                  </div>
                  <div className="mt-1 text-3xl font-black text-slate-900 dark:text-white">
                    {leverage.cashOnCashPct.toFixed(2)}%
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {t("kpiHeadlineCapRate")}: {leverage.headlineCapRatePct.toFixed(2)}%
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("levDscr")}
                  </div>
                  <div
                    className={`mt-1 text-3xl font-black ${
                      leverage.isBankableDscr
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {leverage.loanAmount > 0 ? `${leverage.dscr.toFixed(2)}×` : "∞"}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {leverage.isBankableDscr ? t("levDscrPass") : t("levDscrWarn")}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("levAnnualCashFlow")}
                  </div>
                  <div
                    className={`mt-1 text-2xl font-extrabold ${
                      leverage.annualCashFlow >= 0
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {formatMoney(leverage.annualCashFlow, symbol)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {formatMoney(leverage.monthlyCashFlow, symbol)} / {t("monthShort")}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("levAnnualDebt")}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                    {formatMoney(leverage.annualDebtService, symbol)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {t("levBreakEvenOcc")}: {leverage.breakEvenOccupancyPct.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
