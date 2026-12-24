"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "@/lib/types";
import {
  analyzeRentalDeal,
  projectRealEstateHold,
  compareRealEstateStrategies,
  buildRealEstateCsv,
  REAL_ESTATE_PRESETS,
  CURRENCY_META,
  RealEstateCurrency,
  RealEstateTab,
  DownPaymentMode,
  RealEstateInputs,
  RealEstatePreset,
} from "@/lib/utils/realEstateEngine";

const INTL_LOCALES: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
};

interface Props {
  calcDef?: CalculatorDef;
}

export function RealEstateCalculatorView({ calcDef: _calcDef }: Props) {
  const locale = useLocale();
  const t = useTranslations("RealEstateCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";

  const defaultPreset = useMemo<RealEstatePreset>(() => {
    if (locale === "es") return REAL_ESTATE_PRESETS[1];
    if (locale === "fr") return REAL_ESTATE_PRESETS[2];
    if (locale === "de") return REAL_ESTATE_PRESETS[3];
    return REAL_ESTATE_PRESETS[0];
  }, [locale]);

  const [currency, setCurrency] = useState<RealEstateCurrency>(defaultPreset.currency);
  const [activeTab, setActiveTab] = useState<RealEstateTab>("underwriting");
  const [copiedLink, setCopiedLink] = useState(false);

  // Core property & financing inputs
  const [purchasePrice, setPurchasePrice] = useState<number>(defaultPreset.purchasePrice);
  const [downPaymentMode, setDownPaymentMode] = useState<DownPaymentMode>("percent");
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(defaultPreset.downPaymentPercent);
  const [downPaymentAmount, setDownPaymentAmount] = useState<number>(
    Math.round((defaultPreset.purchasePrice * defaultPreset.downPaymentPercent) / 100)
  );
  const [closingCostsPct, setClosingCostsPct] = useState<number>(defaultPreset.closingCostsPct);
  const [initialRehab, setInitialRehab] = useState<number>(defaultPreset.initialRehab);
  const [interestRate, setInterestRate] = useState<number>(defaultPreset.interestRate);
  const [loanTermYears, setLoanTermYears] = useState<number>(defaultPreset.loanTermYears);

  // Income & operating expenses
  const [grossMonthlyRent, setGrossMonthlyRent] = useState<number>(defaultPreset.grossMonthlyRent);
  const [otherMonthlyIncome, setOtherMonthlyIncome] = useState<number>(0);
  const [vacancyRatePct, setVacancyRatePct] = useState<number>(defaultPreset.vacancyRatePct);
  const [annualPropertyTax, setAnnualPropertyTax] = useState<number>(defaultPreset.annualPropertyTax);
  const [annualInsurance, setAnnualInsurance] = useState<number>(defaultPreset.annualInsurance);
  const [monthlyHoa, setMonthlyHoa] = useState<number>(defaultPreset.monthlyHoa);
  const [maintenanceCapExPct, setMaintenanceCapExPct] = useState<number>(defaultPreset.maintenanceCapExPct);
  const [managementFeePct, setManagementFeePct] = useState<number>(defaultPreset.managementFeePct);

  // Projection & strategy comparison inputs
  const [holdYears, setHoldYears] = useState<number>(10);
  const [annualRentGrowthPct, setAnnualRentGrowthPct] = useState<number>(3.0);
  const [annualExpenseGrowthPct, setAnnualExpenseGrowthPct] = useState<number>(2.5);
  const [annualAppreciationPct, setAnnualAppreciationPct] = useState<number>(3.5);
  const [sellingCostsPct, setSellingCostsPct] = useState<number>(defaultPreset.sellingCostsPct);
  const [alternativeStockCagrPct, setAlternativeStockCagrPct] = useState<number>(7.0);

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

    const cur = params.get("cur")?.toUpperCase() as RealEstateCurrency | undefined;
    if (cur && cur in CURRENCY_META) setCurrency(cur);
    const tab = params.get("tab") as RealEstateTab | null;
    if (tab === "underwriting" || tab === "projection" || tab === "compare") setActiveTab(tab);

    const price = num("price");
    if (price !== null && price > 0) setPurchasePrice(price);
    const dpPct = num("downPct");
    if (dpPct !== null && dpPct >= 0 && dpPct <= 100) {
      setDownPaymentMode("percent");
      setDownPaymentPercent(dpPct);
      if (price !== null && price > 0) setDownPaymentAmount(Math.round((price * dpPct) / 100));
    }
    const close = num("close");
    if (close !== null && close >= 0 && close <= 30) setClosingCostsPct(close);
    const rehab = num("rehab");
    if (rehab !== null && rehab >= 0) setInitialRehab(rehab);
    const rate = num("rate");
    if (rate !== null && rate >= 0 && rate <= 25) setInterestRate(rate);
    const term = num("term");
    if (term !== null && term >= 1 && term <= 40) setLoanTermYears(term);
    const rent = num("rent");
    if (rent !== null && rent >= 0) setGrossMonthlyRent(rent);
    const vac = num("vac");
    if (vac !== null && vac >= 0 && vac <= 80) setVacancyRatePct(vac);
    const hold = num("hold");
    if (hold !== null && hold >= 1 && hold <= 30) setHoldYears(hold);
  }, []);

  const inputs: RealEstateInputs = useMemo(
    () => ({
      purchasePrice,
      downPaymentMode,
      downPaymentPercent,
      downPaymentAmount,
      closingCostsPct,
      initialRehab,
      interestRate,
      loanTermYears,
      grossMonthlyRent,
      otherMonthlyIncome,
      vacancyRatePct,
      annualPropertyTax,
      annualInsurance,
      monthlyHoa,
      maintenanceCapExPct,
      managementFeePct,
      holdYears,
      annualRentGrowthPct,
      annualExpenseGrowthPct,
      annualAppreciationPct,
      sellingCostsPct,
      alternativeStockCagrPct,
    }),
    [
      purchasePrice,
      downPaymentMode,
      downPaymentPercent,
      downPaymentAmount,
      closingCostsPct,
      initialRehab,
      interestRate,
      loanTermYears,
      grossMonthlyRent,
      otherMonthlyIncome,
      vacancyRatePct,
      annualPropertyTax,
      annualInsurance,
      monthlyHoa,
      maintenanceCapExPct,
      managementFeePct,
      holdYears,
      annualRentGrowthPct,
      annualExpenseGrowthPct,
      annualAppreciationPct,
      sellingCostsPct,
      alternativeStockCagrPct,
    ]
  );

  const underwriting = useMemo(() => analyzeRentalDeal(inputs), [inputs]);
  const projection = useMemo(() => projectRealEstateHold(inputs), [inputs]);
  const comparison = useMemo(() => compareRealEstateStrategies(inputs), [inputs]);

  const sym = CURRENCY_META[currency].symbol;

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

  const applyPreset = (p: RealEstatePreset) => {
    setCurrency(p.currency);
    setPurchasePrice(p.purchasePrice);
    setDownPaymentMode("percent");
    setDownPaymentPercent(p.downPaymentPercent);
    setDownPaymentAmount(Math.round((p.purchasePrice * p.downPaymentPercent) / 100));
    setClosingCostsPct(p.closingCostsPct);
    setInitialRehab(p.initialRehab);
    setInterestRate(p.interestRate);
    setLoanTermYears(p.loanTermYears);
    setGrossMonthlyRent(p.grossMonthlyRent);
    setOtherMonthlyIncome(0);
    setVacancyRatePct(p.vacancyRatePct);
    setAnnualPropertyTax(p.annualPropertyTax);
    setAnnualInsurance(p.annualInsurance);
    setMonthlyHoa(p.monthlyHoa);
    setMaintenanceCapExPct(p.maintenanceCapExPct);
    setManagementFeePct(p.managementFeePct);
    setSellingCostsPct(p.sellingCostsPct);
  };

  const handleReset = () => {
    applyPreset(defaultPreset);
    setHoldYears(10);
    setAnnualRentGrowthPct(3.0);
    setAnnualExpenseGrowthPct(2.5);
    setAnnualAppreciationPct(3.5);
    setAlternativeStockCagrPct(7.0);
    setActiveTab("underwriting");
  };

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("cur", currency);
    params.set("tab", activeTab);
    params.set("price", String(purchasePrice));
    params.set("downPct", String(downPaymentPercent));
    params.set("close", String(closingCostsPct));
    if (initialRehab > 0) params.set("rehab", String(initialRehab));
    params.set("rate", String(interestRate));
    params.set("term", String(loanTermYears));
    params.set("rent", String(grossMonthlyRent));
    params.set("vac", String(vacancyRatePct));
    params.set("hold", String(holdYears));

    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleExportCsv = () => {
    const csv = buildRealEstateCsv(projection, {
      year: t("colYear"),
      propertyValue: t("colPropertyValue"),
      loanBalance: t("colLoanBalance"),
      equity: t("colEquity"),
      noi: t("colNoi"),
      annualCashFlow: t("colAnnualCf"),
      cumulativeCashFlow: t("colCumCf"),
      totalNetProfit: t("colNetProfit"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `real-estate-projection-${holdYears}yr.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Pure SVG Monthly Rent Allocation Donut
  const donut = useMemo(() => {
    const monthlyVacancy = underwriting.annualVacancyLoss / 12;
    const raw = [
      { key: "mortgage", label: t("sliceMortgage"), value: underwriting.monthlyMortgagePI, color: "#ef4444" },
      { key: "opex", label: t("sliceOpex"), value: underwriting.monthlyOperatingExpenses, color: "#f59e0b" },
      { key: "vacancy", label: t("sliceVacancy"), value: monthlyVacancy, color: "#94a3b8" },
      {
        key: "cashflow",
        label: t("sliceCashFlow"),
        value: Math.max(0, underwriting.monthlyCashFlow),
        color: "#10b981",
      },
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
        const item = { ...s, pct: frac * 100, dash, offset };
        offset += dash;
        return item;
      }),
    };
  }, [underwriting, t]);

  // Pure SVG Multi-Year Wealth & Equity Curve
  const curveSvg = useMemo(() => {
    const w = 620;
    const h = 235;
    const padL = 62;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const rows = projection.yearlyRows;
    const maxY = Math.max(
      1,
      purchasePrice,
      ...rows.map((r) => Math.max(r.propertyValue, r.equity + Math.max(0, r.cumulativeCashFlow)))
    );
    const n = Math.max(1, rows.length);
    const xFor = (yr: number) => padL + (yr / n) * plotW;
    const yFor = (val: number) => padT + (1 - Math.max(0, val) / maxY) * plotH;

    const valPts = [
      `${xFor(0).toFixed(1)},${yFor(purchasePrice).toFixed(1)}`,
      ...rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.propertyValue).toFixed(1)}`),
    ].join(" ");
    const eqPts = [
      `${xFor(0).toFixed(1)},${yFor(underwriting.downPaymentDollars).toFixed(1)}`,
      ...rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.equity).toFixed(1)}`),
    ].join(" ");
    const debtPts = [
      `${xFor(0).toFixed(1)},${yFor(underwriting.loanAmount).toFixed(1)}`,
      ...rows.map((r) => `${xFor(r.year).toFixed(1)},${yFor(r.loanBalance).toFixed(1)}`),
    ].join(" ");

    const eqArea = `${xFor(0).toFixed(1)},${yFor(0).toFixed(1)} ${eqPts} ${xFor(n).toFixed(1)},${yFor(0).toFixed(1)}`;
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: yFor(maxY * f),
      label: `${sym}${Math.round((maxY * f) / 1000)}k`,
    }));
    const step = n <= 10 ? 1 : n <= 20 ? 2 : 5;
    const xTicks: { x: number; yr: number }[] = [];
    for (let yr = 0; yr <= n; yr += step) xTicks.push({ x: xFor(yr), yr });
    if (xTicks[xTicks.length - 1]?.yr !== n) xTicks.push({ x: xFor(n), yr: n });

    return { w, h, padL, padR, valPts, eqPts, debtPts, eqArea, yTicks, xTicks };
  }, [projection, purchasePrice, underwriting.downPaymentDollars, underwriting.loanAmount, sym]);

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Badge, Currency, Regional Presets, Actions & Mode Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {t("badge")}
            </span>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1" role="group" aria-label={t("currencyLabel")}>
              {(Object.keys(CURRENCY_META) as RealEstateCurrency[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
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

        {/* Regional Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 mr-1">
            {t("presetsLabel")}:
          </span>
          {REAL_ESTATE_PRESETS.map((p) => {
            const labelKey =
              p.id === "usDuplex"
                ? "presetUsDuplex"
                : p.id === "esAlquiler"
                ? "presetEsAlquiler"
                : p.id === "frLocatif"
                ? "presetFrLocatif"
                : "presetDeKapitalanlage";
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className="px-2.5 py-1 text-xs font-medium rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
              >
                {t(labelKey)}
              </button>
            );
          })}
        </div>

        {/* 3-Mode Tab Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              { id: "underwriting", label: t("tabUnderwriting") },
              { id: "projection", label: t("tabProjection") },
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
          {/* Acquisition & Financing */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("sectionAcquisition")}</h3>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">{t("purchasePrice")}</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-semibold">
                  {sym}
                </span>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={purchasePrice}
                  onChange={(e) => {
                    const next = Math.max(0, Number(e.target.value) || 0);
                    setPurchasePrice(next);
                    if (downPaymentMode === "percent") {
                      setDownPaymentAmount(Math.round((next * downPaymentPercent) / 100));
                    }
                  }}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Down Payment */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">{t("downPayment")}</label>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setDownPaymentMode("percent")}
                    className={`px-2 py-0.5 rounded-md font-semibold ${
                      downPaymentMode === "percent" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    {t("modePercent")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDownPaymentMode("amount")}
                    className={`px-2 py-0.5 rounded-md font-semibold ${
                      downPaymentMode === "amount" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                    }`}
                  >
                    {t("modeAmount")}
                  </button>
                </div>
              </div>
              {downPaymentMode === "percent" ? (
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    value={downPaymentPercent}
                    onChange={(e) => {
                      const pct = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                      setDownPaymentPercent(pct);
                      setDownPaymentAmount(Math.round((purchasePrice * pct) / 100));
                    }}
                    className="w-full pl-3.5 pr-8 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                </div>
              ) : (
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    max={purchasePrice}
                    step={2500}
                    value={downPaymentAmount}
                    onChange={(e) => {
                      const amt = Math.min(purchasePrice, Math.max(0, Number(e.target.value) || 0));
                      setDownPaymentAmount(amt);
                      setDownPaymentPercent(purchasePrice > 0 ? Number(((amt / purchasePrice) * 100).toFixed(2)) : 0);
                    }}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("closingCostsPct")}</label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.5}
                  value={closingCostsPct}
                  onChange={(e) => setClosingCostsPct(Math.min(25, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("initialRehab")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={initialRehab}
                    onChange={(e) => setInitialRehab(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("interestRate")}</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  step={0.1}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("loanTermYears")}</label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  step={1}
                  value={loanTermYears}
                  onChange={(e) => setLoanTermYears(Math.min(40, Math.max(1, Number(e.target.value) || 1)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Rental Income & Operating Expenses */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("sectionIncomeOpex")}</h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t("grossMonthlyRent")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={grossMonthlyRent}
                    onChange={(e) => setGrossMonthlyRent(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("vacancyRatePct")}</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step={0.5}
                  value={vacancyRatePct}
                  onChange={(e) => setVacancyRatePct(Math.min(50, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("annualPropertyTax")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={annualPropertyTax}
                    onChange={(e) => setAnnualPropertyTax(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">{t("annualInsurance")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={annualInsurance}
                    onChange={(e) => setAnnualInsurance(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">{t("monthlyHoa")}</label>
                <input
                  type="number"
                  min={0}
                  step={25}
                  value={monthlyHoa}
                  onChange={(e) => setMonthlyHoa(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">{t("maintenancePct")}</label>
                <input
                  type="number"
                  min={0}
                  max={40}
                  step={0.5}
                  value={maintenanceCapExPct}
                  onChange={(e) => setMaintenanceCapExPct(Math.min(40, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">{t("managementPct")}</label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  step={0.5}
                  value={managementFeePct}
                  onChange={(e) => setManagementFeePct(Math.min(25, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">{t("otherMonthlyIncome")}</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                <input
                  type="number"
                  min={0}
                  step={25}
                  value={otherMonthlyIncome}
                  onChange={(e) => setOtherMonthlyIncome(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Projection / Compare Growth Controls */}
          {activeTab !== "underwriting" && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("sectionGrowth")}</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("holdYears")}</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    step={1}
                    value={holdYears}
                    onChange={(e) => setHoldYears(Math.min(30, Math.max(1, Number(e.target.value) || 1)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("appreciationPct")}</label>
                  <input
                    type="number"
                    min={-10}
                    max={20}
                    step={0.25}
                    value={annualAppreciationPct}
                    onChange={(e) => setAnnualAppreciationPct(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("rentGrowthPct")}</label>
                  <input
                    type="number"
                    min={-5}
                    max={15}
                    step={0.25}
                    value={annualRentGrowthPct}
                    onChange={(e) => setAnnualRentGrowthPct(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("expenseGrowthPct")}</label>
                  <input
                    type="number"
                    min={-5}
                    max={15}
                    step={0.25}
                    value={annualExpenseGrowthPct}
                    onChange={(e) => setAnnualExpenseGrowthPct(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("sellingCostsPct")}</label>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    step={0.5}
                    value={sellingCostsPct}
                    onChange={(e) => setSellingCostsPct(Math.min(15, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("stockCagrPct")}</label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    step={0.5}
                    value={alternativeStockCagrPct}
                    onChange={(e) => setAlternativeStockCagrPct(Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Outputs */}
        <div className="lg:col-span-7 space-y-5">
          {activeTab === "underwriting" && (
            <>
              {/* Hero Cash Flow + Screening Badges */}
              <div
                className={`rounded-2xl p-5 shadow-md text-white ${
                  underwriting.monthlyCashFlow >= 0
                    ? "bg-gradient-to-br from-emerald-600 to-teal-700"
                    : "bg-gradient-to-br from-rose-600 to-red-700"
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/80 font-semibold">
                      {t("monthlyCashFlowLabel")}
                    </p>
                    <p className="text-3xl sm:text-4xl font-extrabold mt-1">
                      {fmtMoney(underwriting.monthlyCashFlow, 2)}
                    </p>
                    <p className="text-xs text-white/85 mt-1">
                      {t("annualCashFlowLabel")}: {fmtMoney(underwriting.annualCashFlow)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/80">{t("totalCashInvestedLabel")}</p>
                    <p className="text-xl font-bold">{fmtMoney(underwriting.totalCashInvested)}</p>
                    <p className="text-[11px] text-white/80">
                      {t("monthlyMortgageLabel")}: {fmtMoney(underwriting.monthlyMortgagePI, 2)}
                    </p>
                  </div>
                </div>

                {/* Screening Badges */}
                <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-white/20">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/15">
                    {underwriting.passesOnePercentRule ? t("passOnePercent") : t("failOnePercent")} (
                    {fmtPct(underwriting.onePercentRatioPct, 2)})
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/15">
                    {t("dscrLabel")}: {underwriting.dscr !== null ? `${underwriting.dscr.toFixed(2)}x` : "N/A"} —{" "}
                    {underwriting.passesDscr125 ? t("passDscr") : t("failDscr")}
                  </span>
                </div>
              </div>

              {/* Core Ratios Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("capRateLabel")}</p>
                  <p className="text-xl font-extrabold text-blue-700 mt-0.5">{fmtPct(underwriting.capRatePct)}</p>
                  <p className="text-[11px] text-slate-500">
                    {t("allInCapLabel")}: {fmtPct(underwriting.allInCapRatePct)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("cashOnCashLabel")}</p>
                  <p
                    className={`text-xl font-extrabold mt-0.5 ${
                      underwriting.cashOnCashPct >= 0 ? "text-emerald-700" : "text-rose-600"
                    }`}
                  >
                    {fmtPct(underwriting.cashOnCashPct)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t("year1TotalReturnLabel")}: {fmtPct(underwriting.year1TotalReturnPct, 1)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("annualNoiLabel")}</p>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">{fmtMoney(underwriting.annualNOI)}</p>
                  <p className="text-[11px] text-slate-500">
                    {t("expenseRatioLabel")}: {fmtPct(underwriting.expenseRatioPct, 1)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-slate-500">{t("grossYieldLabel")}</p>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">{fmtPct(underwriting.grossYieldPct)}</p>
                  <p className="text-[11px] text-slate-500">
                    {t("grmLabel")}: {underwriting.grm.toFixed(1)}x | {t("breakEvenOccLabel")}:{" "}
                    {fmtPct(underwriting.breakEvenOccupancyPct, 0)}
                  </p>
                </div>
              </div>

              {/* Pure SVG Monthly Income Breakdown Donut */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-4">{t("donutTitle")}</h3>
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <svg viewBox="0 0 150 150" className="w-40 h-40 shrink-0" role="img" aria-label={t("donutTitle")}>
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
                    <text x="75" y="72" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold">
                      {fmtMoney(underwriting.monthlyGrossScheduledIncome)}
                    </text>
                    <text x="75" y="87" textAnchor="middle" className="fill-slate-500 text-[9px] font-medium">
                      {t("perMonthShort")}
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
                          {fmtMoney(s.value, 2)}{" "}
                          <span className="text-xs font-normal text-slate-500">({fmtPct(s.pct, 1)})</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {underwriting.monthlyCashFlow < 0 && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 text-sm font-medium">
                  {t("negativeCashFlowWarning")}
                </div>
              )}
            </>
          )}

          {activeTab === "projection" && (
            <>
              {/* Projection KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-xl p-4 col-span-2 shadow-sm">
                  <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
                    {t("totalNetProfitLabel")} ({projection.holdYears} {t("yearsShort")})
                  </p>
                  <p className="text-3xl font-extrabold mt-1">{fmtMoney(projection.totalNetProfit)}</p>
                  <p className="text-xs text-emerald-100 mt-1">
                    {t("totalRoiLabel")}: {fmtPct(projection.totalRoiPct, 1)} | {t("equityMultipleLabel")}:{" "}
                    {projection.equityMultiple.toFixed(2)}x
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("irrLabel")}</p>
                  <p className="text-2xl font-extrabold text-blue-700 mt-1">
                    {projection.irrPct !== null ? fmtPct(projection.irrPct, 2) : "N/A"}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {t("cumCashFlowLabel")}: {fmtMoney(projection.cumulativeCashFlow)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("endingEquityLabel")}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{fmtMoney(projection.endingEquity)}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {t("principalPaydownLabel")}: {fmtMoney(projection.totalPrincipalPaidDown)}
                  </p>
                </div>
              </div>

              {/* Pure SVG Property Value vs Equity vs Loan Curve */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-800">{t("wealthCurveTitle")}</h3>
                  <div className="flex flex-wrap gap-3 text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-blue-700">
                      <span className="w-3 h-1 rounded bg-blue-600 inline-block" />
                      {t("legendValue")}
                    </span>
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <span className="w-3 h-1 rounded bg-emerald-600 inline-block" />
                      {t("legendEquity")}
                    </span>
                    <span className="flex items-center gap-1.5 text-rose-600">
                      <span className="w-3 h-1 rounded bg-rose-500 inline-block" />
                      {t("legendLoan")}
                    </span>
                  </div>
                </div>

                <svg viewBox={`0 0 ${curveSvg.w} ${curveSvg.h}`} className="w-full h-auto" role="img" aria-label={t("wealthCurveTitle")}>
                  {curveSvg.yTicks.map((tk, idx) => (
                    <g key={idx}>
                      <line x1={curveSvg.padL} y1={tk.y} x2={curveSvg.w - curveSvg.padR} y2={tk.y} stroke="#e2e8f0" strokeDasharray="3 3" />
                      <text x={curveSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 text-[10px]">
                        {tk.label}
                      </text>
                    </g>
                  ))}
                  {curveSvg.xTicks.map((tk) => (
                    <text key={tk.yr} x={tk.x} y={curveSvg.h - 6} textAnchor="middle" className="fill-slate-500 text-[10px]">
                      {tk.yr}
                    </text>
                  ))}
                  <polygon points={curveSvg.eqArea} fill="#10b981" fillOpacity="0.14" />
                  <polyline fill="none" stroke="#2563eb" strokeWidth="2.5" points={curveSvg.valPts} />
                  <polyline fill="none" stroke="#059669" strokeWidth="3" points={curveSvg.eqPts} />
                  <polyline fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="5 4" points={curveSvg.debtPts} />
                </svg>
              </div>

              {/* Multi-Year Schedule + CSV */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">{t("projectionTableTitle")}</h3>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    {t("exportCsv")}
                  </button>
                </div>
                <div className="overflow-x-auto max-h-[360px] overflow-y-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] sticky top-0 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 font-semibold">{t("colYear")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colPropertyValue")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colLoanBalance")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colEquity")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colNoi")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colAnnualCf")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colCumCf")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colNetProfit")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {projection.yearlyRows.map((r) => (
                        <tr key={r.year} className="hover:bg-slate-50">
                          <td className="px-3 py-2 font-semibold text-slate-800">{r.year}</td>
                          <td className="px-3 py-2">{fmtMoney(r.propertyValue)}</td>
                          <td className="px-3 py-2 text-rose-700">{fmtMoney(r.loanBalance)}</td>
                          <td className="px-3 py-2 font-semibold text-emerald-700">{fmtMoney(r.equity)}</td>
                          <td className="px-3 py-2">{fmtMoney(r.noi)}</td>
                          <td className={`px-3 py-2 font-medium ${r.annualCashFlow >= 0 ? "text-emerald-700" : "text-rose-600"}`}>
                            {fmtMoney(r.annualCashFlow)}
                          </td>
                          <td className="px-3 py-2">{fmtMoney(r.cumulativeCashFlow)}</td>
                          <td className="px-3 py-2 font-semibold text-slate-900">{fmtMoney(r.totalNetProfitIfSold)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "compare" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-4 shadow-md">
                  <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
                    {t("leverageVsIndexLabel")} ({comparison.holdYears} {t("yearsShort")})
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold mt-1">
                    {comparison.leverageProfitAdvantageOverIndex >= 0 ? "+" : ""}
                    {fmtMoney(comparison.leverageProfitAdvantageOverIndex)}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("leverageIrrSpreadLabel")}</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-blue-700 mt-1">
                    {comparison.leverageIrrSpreadOverAllCash !== null
                      ? `${comparison.leverageIrrSpreadOverAllCash >= 0 ? "+" : ""}${fmtPct(comparison.leverageIrrSpreadOverAllCash, 2)}`
                      : "N/A"}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-xs border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{t("colMetric")}</th>
                        <th className="px-4 py-3 font-semibold text-emerald-700">{t("stratLeveraged")}</th>
                        <th className="px-4 py-3 font-semibold text-blue-700">{t("stratAllCash")}</th>
                        <th className="px-4 py-3 font-semibold text-violet-700">{t("stratIndexFund")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowCashInvested")}</td>
                        <td className="px-4 py-2.5 font-semibold">{fmtMoney(comparison.leveraged.totalCashInvested)}</td>
                        <td className="px-4 py-2.5">{fmtMoney(comparison.allCash.totalCashInvested)}</td>
                        <td className="px-4 py-2.5">{fmtMoney(comparison.indexFund.totalCashInvested)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowYr1MonthlyCf")}</td>
                        <td className="px-4 py-2.5 font-semibold">{fmtMoney(comparison.leveraged.year1MonthlyCashFlow, 2)}</td>
                        <td className="px-4 py-2.5">{fmtMoney(comparison.allCash.year1MonthlyCashFlow, 2)}</td>
                        <td className="px-4 py-2.5 text-slate-400">{fmtMoney(0)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowYr1Coc")}</td>
                        <td className="px-4 py-2.5 font-semibold">{fmtPct(comparison.leveraged.year1CashOnCashPct)}</td>
                        <td className="px-4 py-2.5">{fmtPct(comparison.allCash.year1CashOnCashPct)}</td>
                        <td className="px-4 py-2.5 text-slate-400">—</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowCumCf")}</td>
                        <td className="px-4 py-2.5">{fmtMoney(comparison.leveraged.cumulativeCashFlow)}</td>
                        <td className="px-4 py-2.5">{fmtMoney(comparison.allCash.cumulativeCashFlow)}</td>
                        <td className="px-4 py-2.5 text-slate-400">—</td>
                      </tr>
                      <tr className="bg-emerald-50/50">
                        <td className="px-4 py-2.5 font-bold text-slate-900">{t("rowNetProfit")}</td>
                        <td className="px-4 py-2.5 font-extrabold text-emerald-700">{fmtMoney(comparison.leveraged.totalNetProfit)}</td>
                        <td className="px-4 py-2.5 font-bold text-blue-700">{fmtMoney(comparison.allCash.totalNetProfit)}</td>
                        <td className="px-4 py-2.5 font-bold text-violet-700">{fmtMoney(comparison.indexFund.totalNetProfit)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowEquityMultiple")}</td>
                        <td className="px-4 py-2.5 font-semibold">{comparison.leveraged.equityMultiple.toFixed(2)}x</td>
                        <td className="px-4 py-2.5">{comparison.allCash.equityMultiple.toFixed(2)}x</td>
                        <td className="px-4 py-2.5">{comparison.indexFund.equityMultiple.toFixed(2)}x</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-slate-800">{t("rowAnnualizedIrr")}</td>
                        <td className="px-4 py-2.5 font-extrabold text-emerald-700">
                          {comparison.leveraged.annualizedReturnPct !== null
                            ? fmtPct(comparison.leveraged.annualizedReturnPct, 2)
                            : "N/A"}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-blue-700">
                          {comparison.allCash.annualizedReturnPct !== null
                            ? fmtPct(comparison.allCash.annualizedReturnPct, 2)
                            : "N/A"}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-violet-700">
                          {comparison.indexFund.annualizedReturnPct !== null
                            ? fmtPct(comparison.indexFund.annualizedReturnPct, 2)
                            : "N/A"}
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
