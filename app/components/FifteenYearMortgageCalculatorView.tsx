"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalculatorDef } from "../../lib/types";
import {
  calculateFifteenYearMortgage,
  compareFifteenVsThirty,
  calculateRefiAndDti,
  buildFifteenYearCsv,
  REGIONAL_PRESETS,
  CURRENCY_META,
  MortgageCurrencyCode,
  FifteenYearMode,
  DownPaymentMode,
  DtiStatusTier,
  RegionalPreset,
} from "../../lib/utils/fifteenYearMortgageEngine";

const INTL_LOCALES: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
};

interface Props {
  calcDef?: CalculatorDef;
}

export const FifteenYearMortgageCalculatorView: React.FC<Props> = () => {
  const locale = useLocale();
  const t = useTranslations("FifteenYearMortgageCalculator");
  const intlLocale = INTL_LOCALES[locale] || "en-US";
  const isEuroLocale = locale !== "en";

  const defaultPreset = useMemo<RegionalPreset>(() => {
    if (locale === "de") return REGIONAL_PRESETS[3]; // DACH Volltilger 3.65%
    if (locale === "fr" || locale === "es") return REGIONAL_PRESETS[2]; // EU Fixed 3.45%
    return REGIONAL_PRESETS[0]; // US 20% Down 5.75%
  }, [locale]);

  // Global state
  const [currency, setCurrency] = useState<MortgageCurrencyCode>(defaultPreset.currency);
  const [activeTab, setActiveTab] = useState<FifteenYearMode>("payment");
  const [copiedLink, setCopiedLink] = useState(false);

  // Core mortgage inputs
  const [homePrice, setHomePrice] = useState<number>(defaultPreset.homePrice);
  const [downPaymentMode, setDownPaymentMode] = useState<DownPaymentMode>("percent");
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(defaultPreset.downPaymentPercent);
  const [downPaymentAmount, setDownPaymentAmount] = useState<number>(
    Math.round((defaultPreset.homePrice * defaultPreset.downPaymentPercent) / 100)
  );
  const [rate15Year, setRate15Year] = useState<number>(defaultPreset.rate15Year);
  const [rate30Year, setRate30Year] = useState<number>(defaultPreset.rate30Year);
  const [annualPropertyTax, setAnnualPropertyTax] = useState<number>(defaultPreset.annualPropertyTax);
  const [annualHomeInsurance, setAnnualHomeInsurance] = useState<number>(defaultPreset.annualHomeInsurance);
  const [monthlyHoa, setMonthlyHoa] = useState<number>(defaultPreset.monthlyHoa);
  const [pmiAnnualRate, setPmiAnnualRate] = useState<number>(defaultPreset.pmiAnnualRate);
  const [extraMonthlyPrincipal, setExtraMonthlyPrincipal] = useState<number>(0);
  const [biweeklyAccelerated, setBiweeklyAccelerated] = useState<boolean>(false);

  // Mode 3: Refinance & DTI inputs
  const [currentBalance, setCurrentBalance] = useState<number>(280000);
  const [currentRate, setCurrentRate] = useState<number>(isEuroLocale ? 4.65 : 6.75);
  const [currentRemainingYears, setCurrentRemainingYears] = useState<number>(24);
  const [new15YearRate, setNew15YearRate] = useState<number>(defaultPreset.rate15Year);
  const [closingCosts, setClosingCosts] = useState<number>(isEuroLocale ? 3500 : 4500);
  const [grossAnnualIncome, setGrossAnnualIncome] = useState<number>(isEuroLocale ? 105000 : 135000);
  const [otherMonthlyDebts, setOtherMonthlyDebts] = useState<number>(isEuroLocale ? 350 : 500);

  // Schedule state
  const [scheduleView, setScheduleView] = useState<"yearly" | "monthly">("yearly");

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

    const cur = params.get("cur")?.toUpperCase() as MortgageCurrencyCode | undefined;
    if (cur && cur in CURRENCY_META) setCurrency(cur);

    const tab = params.get("tab") as FifteenYearMode | null;
    if (tab === "payment" || tab === "compare" || tab === "refiDti") setActiveTab(tab);

    const hp = num("homePrice") ?? num("price");
    if (hp !== null && hp > 0) setHomePrice(hp);

    const dpPct = num("downPct");
    const dpAmt = num("downPayment");
    if (dpPct !== null && dpPct >= 0 && dpPct <= 100) {
      setDownPaymentMode("percent");
      setDownPaymentPercent(dpPct);
      if (hp !== null && hp > 0) setDownPaymentAmount(Math.round((hp * dpPct) / 100));
    } else if (dpAmt !== null && dpAmt >= 0) {
      setDownPaymentMode("amount");
      setDownPaymentAmount(dpAmt);
      const basePrice = hp ?? defaultPreset.homePrice;
      if (basePrice > 0) setDownPaymentPercent(Number(((dpAmt / basePrice) * 100).toFixed(2)));
    }

    const r15 = num("interestRate") ?? num("r15");
    if (r15 !== null && r15 >= 0 && r15 <= 30) {
      setRate15Year(r15);
      setNew15YearRate(r15);
    }
    const r30 = num("r30");
    if (r30 !== null && r30 >= 0 && r30 <= 30) setRate30Year(r30);

    const tax = num("propertyTax") ?? num("tax");
    if (tax !== null && tax >= 0) setAnnualPropertyTax(tax);

    const ins = num("homeInsurance") ?? num("ins");
    if (ins !== null && ins >= 0) setAnnualHomeInsurance(ins);

    const hoa = num("hoaFees") ?? num("hoa");
    if (hoa !== null && hoa >= 0) setMonthlyHoa(hoa);

    const extra = num("extra");
    if (extra !== null && extra >= 0) setExtraMonthlyPrincipal(extra);

    if (params.get("bw") === "1") setBiweeklyAccelerated(true);
  }, [defaultPreset.homePrice]);

  // Formatters
  const fmtCurrency = (val: number, decimals = 2) =>
    new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0);

  const fmtWhole = (val: number) => fmtCurrency(val, 0);

  const fmtPct = (val: number, decimals = 1) =>
    `${new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(val) ? val : 0)}%`;

  const fmtPayoffTime = (totalMonths: number) => {
    const yrs = Math.floor(totalMonths / 12);
    const mos = totalMonths % 12;
    if (mos === 0) return `${yrs} ${t("yearsShort")}`;
    return `${yrs} ${t("yearsShort")} ${mos} ${t("monthsShort")}`;
  };

  // Calculations
  const paymentResult = useMemo(
    () =>
      calculateFifteenYearMortgage({
        homePrice,
        downPaymentMode,
        downPaymentPercent,
        downPaymentAmount,
        annualRate: rate15Year,
        annualPropertyTax,
        annualHomeInsurance,
        monthlyHoa,
        pmiAnnualRate,
        extraMonthlyPrincipal,
        biweeklyAccelerated,
      }),
    [
      homePrice,
      downPaymentMode,
      downPaymentPercent,
      downPaymentAmount,
      rate15Year,
      annualPropertyTax,
      annualHomeInsurance,
      monthlyHoa,
      pmiAnnualRate,
      extraMonthlyPrincipal,
      biweeklyAccelerated,
    ]
  );

  const compareResult = useMemo(
    () =>
      compareFifteenVsThirty({
        homePrice,
        downPaymentMode,
        downPaymentPercent,
        downPaymentAmount,
        rate15Year,
        rate30Year,
        annualPropertyTax,
        annualHomeInsurance,
        monthlyHoa,
        pmiAnnualRate,
      }),
    [
      homePrice,
      downPaymentMode,
      downPaymentPercent,
      downPaymentAmount,
      rate15Year,
      rate30Year,
      annualPropertyTax,
      annualHomeInsurance,
      monthlyHoa,
      pmiAnnualRate,
    ]
  );

  const refiDtiResult = useMemo(() => {
    const escrow15 =
      paymentResult.monthlyPropertyTax +
      paymentResult.monthlyHomeInsurance +
      paymentResult.monthlyHoa +
      paymentResult.initialMonthlyPmi;
    const escrow30 =
      paymentResult.monthlyPropertyTax +
      paymentResult.monthlyHomeInsurance +
      paymentResult.monthlyHoa +
      (compareResult.fixed30.totalPmiPaid > 0 ? paymentResult.initialMonthlyPmi : 0);

    return calculateRefiAndDti({
      currentBalance,
      currentRate,
      currentRemainingYears,
      new15YearRate,
      closingCosts,
      grossAnnualIncome,
      otherMonthlyDebts,
      homePrice,
      downPaymentDollars: paymentResult.downPaymentDollars,
      rate15Year,
      rate30Year,
      monthlyTaxInsuranceHoaPmi15: escrow15,
      monthlyTaxInsuranceHoaPmi30: escrow30,
    });
  }, [
    currentBalance,
    currentRate,
    currentRemainingYears,
    new15YearRate,
    closingCosts,
    grossAnnualIncome,
    otherMonthlyDebts,
    homePrice,
    paymentResult.downPaymentDollars,
    paymentResult.monthlyPropertyTax,
    paymentResult.monthlyHomeInsurance,
    paymentResult.monthlyHoa,
    paymentResult.initialMonthlyPmi,
    compareResult.fixed30.totalPmiPaid,
    rate15Year,
    rate30Year,
  ]);

  // Preset & action handlers
  const applyPreset = (p: RegionalPreset) => {
    setCurrency(p.currency);
    setHomePrice(p.homePrice);
    setDownPaymentMode("percent");
    setDownPaymentPercent(p.downPaymentPercent);
    setDownPaymentAmount(Math.round((p.homePrice * p.downPaymentPercent) / 100));
    setRate15Year(p.rate15Year);
    setNew15YearRate(p.rate15Year);
    setRate30Year(p.rate30Year);
    setAnnualPropertyTax(p.annualPropertyTax);
    setAnnualHomeInsurance(p.annualHomeInsurance);
    setMonthlyHoa(p.monthlyHoa);
    setPmiAnnualRate(p.pmiAnnualRate);
    setExtraMonthlyPrincipal(0);
    setBiweeklyAccelerated(false);
  };

  const handleReset = () => {
    applyPreset(defaultPreset);
    setActiveTab("payment");
  };

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("cur", currency);
    params.set("tab", activeTab);
    params.set("price", String(homePrice));
    if (downPaymentMode === "percent") {
      params.set("downPct", String(downPaymentPercent));
    } else {
      params.set("downPayment", String(downPaymentAmount));
    }
    params.set("r15", String(rate15Year));
    params.set("r30", String(rate30Year));
    params.set("tax", String(annualPropertyTax));
    params.set("ins", String(annualHomeInsurance));
    if (monthlyHoa > 0) params.set("hoa", String(monthlyHoa));
    if (extraMonthlyPrincipal > 0) params.set("extra", String(extraMonthlyPrincipal));
    if (biweeklyAccelerated) params.set("bw", "1");

    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleExportCsv = () => {
    const csv = buildFifteenYearCsv(paymentResult, scheduleView, {
      period: scheduleView === "yearly" ? t("colPeriodYear") : t("colPeriodMonth"),
      principal: t("colPrincipal"),
      interest: t("colInterest"),
      extra: t("colExtra"),
      pmi: t("colPmi"),
      balance: t("colBalance"),
      equityPct: t("colEquityPct"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `15-year-mortgage-${scheduleView}-schedule.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sym = CURRENCY_META[currency].symbol;

  const dtiBadgeStyle = (tier: DtiStatusTier): { bg: string; label: string } => {
    switch (tier) {
      case "comfortable":
        return { bg: "bg-emerald-100 text-emerald-800 border-emerald-200", label: t("dtiComfortable") };
      case "qualified":
        return { bg: "bg-blue-100 text-blue-800 border-blue-200", label: t("dtiQualified") };
      case "stretched":
        return { bg: "bg-amber-100 text-amber-800 border-amber-200", label: t("dtiStretched") };
      default:
        return { bg: "bg-rose-100 text-rose-800 border-rose-200", label: t("dtiOverLimit") };
    }
  };

  // Pure SVG Donut Chart geometry for Monthly Payment Breakdown
  const donutSlices = useMemo(() => {
    const escrow =
      paymentResult.monthlyPropertyTax + paymentResult.monthlyHomeInsurance + paymentResult.monthlyHoa;
    const raw = [
      {
        key: "principal",
        label: t("slicePrincipal"),
        value: paymentResult.month1BasePrincipal,
        strokeClass: "text-emerald-500 dark:text-emerald-400",
        dotClass: "bg-emerald-500",
      },
      {
        key: "interest",
        label: t("sliceInterest"),
        value: paymentResult.month1Interest,
        strokeClass: "text-amber-500 dark:text-amber-400",
        dotClass: "bg-amber-500",
      },
      {
        key: "escrow",
        label: t("sliceEscrow"),
        value: escrow,
        strokeClass: "text-blue-500 dark:text-blue-400",
        dotClass: "bg-blue-500",
      },
      {
        key: "pmi",
        label: t("slicePmi"),
        value: paymentResult.initialMonthlyPmi,
        strokeClass: "text-rose-500 dark:text-rose-400",
        dotClass: "bg-rose-500",
      },
      {
        key: "extra",
        label: t("sliceExtra"),
        value: paymentResult.effectiveExtraMonthly,
        strokeClass: "text-violet-500 dark:text-violet-400",
        dotClass: "bg-violet-500",
      },
    ].filter((s) => s.value > 0.01);

    const total = raw.reduce((acc, s) => acc + s.value, 0) || 1;
    const radius = 56;
    const circumference = 2 * Math.PI * radius;

    return {
      total,
      radius,
      circumference,
      items: raw.map((s, idx) => {
        const fraction = s.value / total;
        const dash = fraction * circumference;
        const offset = raw
          .slice(0, idx)
          .reduce((acc, prev) => acc + (prev.value / total) * circumference, 0);
        return { ...s, pct: fraction * 100, dash, offset };
      }),
    };
  }, [paymentResult, t]);

  // Pure SVG Balance Race Chart geometry (15y vs 30y vs DIY Hybrid)
  const raceSvg = useMemo(() => {
    const width = 620;
    const height = 240;
    const padL = 56;
    const padR = 16;
    const padT = 16;
    const padB = 30;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const maxBal = Math.max(1, compareResult.loanAmount);

    const xFor = (year: number) => padL + (year / 30) * plotW;
    const yFor = (bal: number) => padT + (1 - Math.max(0, bal) / maxBal) * plotH;

    const toPolyline = (pts: { year: number; val: number }[]) =>
      pts.map((p) => `${xFor(p.year).toFixed(1)},${yFor(p.val).toFixed(1)}`).join(" ");

    const curve15 = compareResult.balanceCurve.filter((p) => p.year <= 15);
    const poly30 = toPolyline(compareResult.balanceCurve.map((p) => ({ year: p.year, val: p.balance30 })));
    const poly15 = toPolyline(curve15.map((p) => ({ year: p.year, val: p.balance15 })));
    const polyHybrid = toPolyline(curve15.map((p) => ({ year: p.year, val: p.balanceHybrid })));

    const area15 = `${xFor(0).toFixed(1)},${yFor(0).toFixed(1)} ${poly15} ${xFor(15).toFixed(1)},${yFor(0).toFixed(1)}`;
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: yFor(maxBal * f),
      label: `${sym}${Math.round((maxBal * f) / 1000)}k`,
    }));
    const xTicks = [0, 5, 10, 15, 20, 25, 30].map((yr) => ({ x: xFor(yr), yr }));

    return { width, height, padL, padR, padT, padB, poly30, poly15, polyHybrid, area15, yTicks, xTicks, xFor, yFor };
  }, [compareResult, sym]);

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Badge, Currency Switcher, Presets, Share/Reset */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {t("badge")}
            </span>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1" role="group" aria-label={t("currencyLabel")}>
              {(Object.keys(CURRENCY_META) as MortgageCurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    currency === code
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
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
          {REGIONAL_PRESETS.map((preset) => {
            const labelKey =
              preset.id === "usStandard"
                ? "presetUsStandard"
                : preset.id === "usLowDownPmi"
                ? "presetUsLowDown"
                : preset.id === "euFixed"
                ? "presetEuFixed"
                : "presetDachVolltilger";
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-2.5 py-1 text-xs font-medium rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
              >
                {t(labelKey)}
              </button>
            );
          })}
        </div>

        {/* 3-Mode Tab Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          {(
            [
              { id: "payment", label: t("tabPayment") },
              { id: "compare", label: t("tabCompare") },
              { id: "refiDti", label: t("tabRefiDti") },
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
          {activeTab !== "refiDti" ? (
            <>
              {/* Home Price */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  {t("homePrice")}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={homePrice}
                    onChange={(e) => {
                      const next = Math.max(0, Number(e.target.value) || 0);
                      setHomePrice(next);
                      if (downPaymentMode === "percent") {
                        setDownPaymentAmount(Math.round((next * downPaymentPercent) / 100));
                      }
                    }}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Down Payment (% or Amount toggle) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-semibold text-slate-700">{t("downPayment")}</label>
                  <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setDownPaymentMode("percent")}
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        downPaymentMode === "percent" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                      }`}
                    >
                      {t("downModePercent")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDownPaymentMode("amount")}
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        downPaymentMode === "amount" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                      }`}
                    >
                      {t("downModeAmount")}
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
                        setDownPaymentAmount(Math.round((homePrice * pct) / 100));
                      }}
                      className="w-full pl-3.5 pr-9 py-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium">
                      %
                    </span>
                  </div>
                ) : (
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={homePrice}
                      step={1000}
                      value={downPaymentAmount}
                      onChange={(e) => {
                        const amt = Math.min(homePrice, Math.max(0, Number(e.target.value) || 0));
                        setDownPaymentAmount(amt);
                        setDownPaymentPercent(homePrice > 0 ? Number(((amt / homePrice) * 100).toFixed(2)) : 0);
                      }}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                )}

                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {t("loanAmountLabel")}: <strong className="text-slate-800">{fmtWhole(paymentResult.loanAmount)}</strong>
                  </span>
                  <span>
                    {t("ltvLabel")}:{" "}
                    <strong className={paymentResult.initialLtv > 80 ? "text-amber-700" : "text-emerald-700"}>
                      {fmtPct(paymentResult.initialLtv, 1)}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Interest Rates */}
              <div className={activeTab === "compare" ? "grid grid-cols-1 sm:grid-cols-2 gap-3" : ""}>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {t("rate15Label")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={25}
                      step={0.05}
                      value={rate15Year}
                      onChange={(e) => {
                        const r = Math.min(25, Math.max(0, Number(e.target.value) || 0));
                        setRate15Year(r);
                        setNew15YearRate(r);
                      }}
                      className="w-full pl-3.5 pr-8 py-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">%</span>
                  </div>
                </div>

                {activeTab === "compare" && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      {t("rate30Label")}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        max={25}
                        step={0.05}
                        value={rate30Year}
                        onChange={(e) => setRate30Year(Math.min(25, Math.max(0, Number(e.target.value) || 0)))}
                        className="w-full pl-3.5 pr-8 py-2.5 rounded-xl border border-slate-300 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">%</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Property Tax, Insurance, HOA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("propertyTaxAnnual")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={annualPropertyTax}
                      onChange={(e) => setAnnualPropertyTax(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("homeInsuranceAnnual")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={annualHomeInsurance}
                      onChange={(e) => setAnnualHomeInsurance(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("monthlyHoa")}</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                    <input
                      type="number"
                      min={0}
                      step={25}
                      value={monthlyHoa}
                      onChange={(e) => setMonthlyHoa(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t("pmiRateLabel")}</label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={3}
                      step={0.05}
                      value={pmiAnnualRate}
                      onChange={(e) => setPmiAnnualRate(Math.min(3, Math.max(0, Number(e.target.value) || 0)))}
                      className="w-full pl-3 pr-7 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-500 -mt-3">{t("pmiAutoNote")}</p>

              {/* Extra Payment & Biweekly (Mode 1 only) */}
              {activeTab === "payment" && (
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t("extraMonthlyLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                      <input
                        type="number"
                        min={0}
                        step={50}
                        value={extraMonthlyPrincipal}
                        onChange={(e) => setExtraMonthlyPrincipal(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                  <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-emerald-300">
                    <input
                      type="checkbox"
                      checked={biweeklyAccelerated}
                      onChange={(e) => setBiweeklyAccelerated(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-xs">
                      <strong className="block text-slate-800">{t("biweeklyToggle")}</strong>
                      <span className="text-slate-500">{t("biweeklyHint")}</span>
                    </span>
                  </label>
                </div>
              )}
            </>
          ) : (
            /* Mode 3 Inputs: Refinance & DTI */
            <div className="space-y-5">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-800">{t("refiSectionTitle")}</h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("currentBalanceLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={currentBalance}
                      onChange={(e) => setCurrentBalance(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t("currentRateLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={25}
                      step={0.05}
                      value={currentRate}
                      onChange={(e) => setCurrentRate(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t("currentRemYearsLabel")}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={35}
                      step={1}
                      value={currentRemainingYears}
                      onChange={(e) => setCurrentRemainingYears(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t("new15RateLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={25}
                      step={0.05}
                      value={new15YearRate}
                      onChange={(e) => setNew15YearRate(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t("closingCostsLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                      <input
                        type="number"
                        min={0}
                        step={250}
                        value={closingCosts}
                        onChange={(e) => setClosingCosts(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h3 className="text-sm font-bold text-slate-800">{t("dtiSectionTitle")}</h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("grossAnnualIncomeLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                    <input
                      type="number"
                      min={0}
                      step={2500}
                      value={grossAnnualIncome}
                      onChange={(e) => setGrossAnnualIncome(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t("otherMonthlyDebtsLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{sym}</span>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={otherMonthlyDebts}
                      onChange={(e) => setOtherMonthlyDebts(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Results */}
        <div className="lg:col-span-7 space-y-5">
          {activeTab === "payment" && (
            <>
              {/* Hero KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-md">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
                        {t("totalMonthlyOutflow")}
                      </p>
                      <p className="text-3xl sm:text-4xl font-extrabold mt-1">
                        {fmtCurrency(paymentResult.totalMonthlyOutflow)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-emerald-100">{t("monthlyPILabel")}</p>
                      <p className="text-xl font-bold">{fmtCurrency(paymentResult.baseMonthlyPI)}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("totalInterestLabel")}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{fmtWhole(paymentResult.totalInterest)}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {t("month1PrincipalShare")}:{" "}
                    <strong className="text-emerald-700">{fmtPct(paymentResult.month1PrincipalSharePct, 1)}</strong>
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("payoffTimeLabel")}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {fmtPayoffTime(paymentResult.payoffMonths)}
                  </p>
                  {paymentResult.interestSavedByExtra > 0 ? (
                    <p className="text-xs text-emerald-700 font-medium mt-1">
                      {t("savedWithExtra")}: {fmtWhole(paymentResult.interestSavedByExtra)} ({paymentResult.monthsSavedByExtra}{" "}
                      {t("monthsEarlier")})
                    </p>
                  ) : (
                    <p className="text-xs text-slate-500 mt-1">
                      {t("initialTilgungLabel")}:{" "}
                      <strong className="text-slate-800">{fmtPct(paymentResult.initialTilgungPct, 2)}</strong>
                    </p>
                  )}
                </div>
              </div>

              {/* Equity & DACH § 489 BGB Milestone Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <p className="text-[11px] font-semibold text-slate-500">{t("year5EquityLabel")}</p>
                  <p className="text-base font-bold text-slate-900 mt-0.5">
                    {fmtWhole(paymentResult.year5PrincipalPaid)}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <p className="text-[11px] font-semibold text-slate-500">{t("year10BalanceLabel")}</p>
                  <p className="text-base font-bold text-slate-900 mt-0.5">
                    {fmtWhole(paymentResult.year10Balance)}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <p className="text-[11px] font-semibold text-slate-500">{t("halfPaidLabel")}</p>
                  <p className="text-base font-bold text-slate-900 mt-0.5">
                    {t("monthLabel")} #{paymentResult.halfPaidMonth}
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <p className="text-[11px] font-semibold text-slate-500">{t("pmiDropLabel")}</p>
                  <p className="text-base font-bold text-slate-900 mt-0.5">
                    {paymentResult.pmiDropMonth
                      ? `${t("monthLabel")} #${paymentResult.pmiDropMonth}`
                      : t("noPmiLabel")}
                  </p>
                </div>
              </div>

              {/* Pure SVG Monthly PITI Donut Breakdown */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-4">{t("pitiBreakdownTitle")}</h3>
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <svg viewBox="0 0 150 150" className="w-40 h-40 shrink-0" role="img" aria-label={t("pitiBreakdownTitle")}>
                    <circle
                      cx="75"
                      cy="75"
                      r={donutSlices.radius}
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-100 dark:text-slate-700"
                      strokeWidth="22"
                    />
                    {donutSlices.items.map((slice) => (
                      <circle
                        key={slice.key}
                        cx="75"
                        cy="75"
                        r={donutSlices.radius}
                        fill="none"
                        stroke="currentColor"
                        className={slice.strokeClass}
                        strokeWidth="22"
                        strokeDasharray={`${slice.dash} ${donutSlices.circumference}`}
                        strokeDashoffset={-slice.offset}
                        transform="rotate(-90 75 75)"
                      />
                    ))}
                    <text x="75" y="72" textAnchor="middle" className="fill-slate-900 dark:fill-white text-[13px] font-bold">
                      {fmtWhole(paymentResult.totalMonthlyOutflow)}
                    </text>
                    <text x="75" y="88" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9px] font-medium">
                      / {t("monthsShort")}
                    </text>
                  </svg>

                  <div className="flex-1 w-full space-y-2">
                    {donutSlices.items.map((s) => (
                      <div key={s.key} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-slate-700">
                          <span className={`w-3 h-3 rounded-full shrink-0 ${s.dotClass}`} />
                          <span>{s.label}</span>
                        </span>
                        <span className="font-semibold text-slate-900">
                          {fmtCurrency(s.value)}{" "}
                          <span className="text-xs font-normal text-slate-500">({fmtPct(s.pct, 1)})</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === "compare" && (
            <>
              {/* Comparator KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-2xl p-4 shadow-md">
                  <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">
                    {t("interestSavedHeadline")}
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold mt-1">
                    {fmtWhole(compareResult.lifetimeInterestSaved15Vs30)}
                  </p>
                  <p className="text-xs text-emerald-100 mt-1">
                    {fmtPct(compareResult.interestSavedPct15Vs30, 1)}
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">{t("monthlyDeltaHeadline")}</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                    +{fmtCurrency(compareResult.monthlyDelta15Vs30)}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    +{fmtPct(compareResult.monthlyDeltaPct15Vs30, 1)}
                  </p>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                  <p className="text-xs font-semibold text-amber-800">{t("flexPremiumHeadline")}</p>
                  <p className="text-xl font-bold text-amber-950 mt-1">
                    {fmtWhole(compareResult.flexibilityPremiumTotalInterest)}{" "}
                    <span className="text-xs font-semibold text-amber-800">
                      ({fmtCurrency(compareResult.flexibilityPremiumMonthly)}/{t("monthsShort")})
                    </span>
                  </p>
                  <p className="text-xs text-amber-800 mt-1">{t("flexibilityInsight")}</p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
                  <p className="text-xs font-semibold text-blue-800">{t("year5AdvantageHeadline")}</p>
                  <p className="text-xl font-bold text-blue-950 mt-1">
                    +{fmtWhole(compareResult.year5EquityAdvantage15Vs30)}
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    {t("rowYear10Principal")}: +{fmtWhole(compareResult.year10EquityAdvantage15Vs30)}
                  </p>
                </div>
              </div>

              {/* Pure SVG Dual/Triple Balance Race Chart */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-800">{t("balanceRaceTitle")}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-emerald-700">
                      <span className="w-3 h-1 rounded bg-emerald-600 inline-block" />
                      {t("legend15Yr")}
                    </span>
                    <span className="flex items-center gap-1.5 text-violet-700">
                      <span className="w-3 h-1 rounded bg-violet-500 inline-block border-t border-dashed" />
                      {t("legendDiyHybrid")}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-3 h-1 rounded bg-slate-400 inline-block" />
                      {t("legend30Yr")}
                    </span>
                  </div>
                </div>

                <svg
                  viewBox={`0 0 ${raceSvg.width} ${raceSvg.height}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={t("balanceRaceTitle")}
                >
                  {raceSvg.yTicks.map((tk, idx) => (
                    <g key={idx}>
                      <line
                        x1={raceSvg.padL}
                        y1={tk.y}
                        x2={raceSvg.width - raceSvg.padR}
                        y2={tk.y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-700"
                        strokeDasharray="3 3"
                      />
                      <text x={raceSvg.padL - 8} y={tk.y + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                        {tk.label}
                      </text>
                    </g>
                  ))}
                  {raceSvg.xTicks.map((tk) => (
                    <text
                      key={tk.yr}
                      x={tk.x}
                      y={raceSvg.height - 8}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {tk.yr}
                    </text>
                  ))}
                  <polygon points={raceSvg.area15} className="fill-emerald-500 dark:fill-emerald-400" fillOpacity="0.12" />
                  <polyline
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-400 dark:text-slate-500"
                    strokeWidth="2.5"
                    points={raceSvg.poly30}
                  />
                  <polyline
                    fill="none"
                    stroke="currentColor"
                    className="text-violet-500 dark:text-violet-400"
                    strokeWidth="2.2"
                    strokeDasharray="5 4"
                    points={raceSvg.polyHybrid}
                  />
                  <polyline
                    fill="none"
                    stroke="currentColor"
                    className="text-emerald-600 dark:text-emerald-400"
                    strokeWidth="3"
                    points={raceSvg.poly15}
                  />
                </svg>
              </div>

              {/* 3-Way Comparison Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{t("colMetric")}</th>
                        <th className="px-4 py-3 font-semibold text-emerald-700">{t("legend15Yr")}</th>
                        <th className="px-4 py-3 font-semibold text-slate-700">{t("legend30Yr")}</th>
                        <th className="px-4 py-3 font-semibold text-violet-700">{t("legendDiyHybrid")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowRate")}</td>
                        <td className="px-4 py-2.5 font-semibold text-emerald-700">{fmtPct(compareResult.fixed15.annualRate, 2)}</td>
                        <td className="px-4 py-2.5 text-slate-700">{fmtPct(compareResult.fixed30.annualRate, 2)}</td>
                        <td className="px-4 py-2.5 text-violet-700">{fmtPct(compareResult.diyHybrid30.annualRate, 2)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowRequiredPI")}</td>
                        <td className="px-4 py-2.5 font-bold text-slate-900">{fmtCurrency(compareResult.fixed15.requiredMonthlyPI)}</td>
                        <td className="px-4 py-2.5 text-slate-800">{fmtCurrency(compareResult.fixed30.requiredMonthlyPI)}</td>
                        <td className="px-4 py-2.5 text-slate-800">{fmtCurrency(compareResult.diyHybrid30.requiredMonthlyPI)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowVoluntaryExtra")}</td>
                        <td className="px-4 py-2.5 text-slate-500">{fmtCurrency(0)}</td>
                        <td className="px-4 py-2.5 text-slate-500">{fmtCurrency(0)}</td>
                        <td className="px-4 py-2.5 font-semibold text-violet-700">+{fmtCurrency(compareResult.diyHybrid30.voluntaryExtraMonthly)}</td>
                      </tr>
                      <tr className="bg-slate-50/70">
                        <td className="px-4 py-2.5 font-semibold text-slate-800">{t("rowTotalPiti")}</td>
                        <td className="px-4 py-2.5 font-bold text-emerald-700">{fmtCurrency(compareResult.fixed15.totalMonthlyPiti)}</td>
                        <td className="px-4 py-2.5 font-semibold text-slate-800">{fmtCurrency(compareResult.fixed30.totalMonthlyPiti)}</td>
                        <td className="px-4 py-2.5 font-semibold text-violet-700">{fmtCurrency(compareResult.diyHybrid30.totalMonthlyPiti)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowMonth1Principal")}</td>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">
                          {fmtCurrency(compareResult.fixed15.month1Principal)} ({fmtPct(compareResult.fixed15.month1PrincipalSharePct, 1)})
                        </td>
                        <td className="px-4 py-2.5 text-slate-700">
                          {fmtCurrency(compareResult.fixed30.month1Principal)} ({fmtPct(compareResult.fixed30.month1PrincipalSharePct, 1)})
                        </td>
                        <td className="px-4 py-2.5 text-violet-700">
                          {fmtCurrency(compareResult.diyHybrid30.month1Principal)} ({fmtPct(compareResult.diyHybrid30.month1PrincipalSharePct, 1)})
                        </td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowYear5Principal")}</td>
                        <td className="px-4 py-2.5 font-semibold text-emerald-700">{fmtWhole(compareResult.fixed15.year5PrincipalPaid)}</td>
                        <td className="px-4 py-2.5 text-slate-700">{fmtWhole(compareResult.fixed30.year5PrincipalPaid)}</td>
                        <td className="px-4 py-2.5 text-violet-700">{fmtWhole(compareResult.diyHybrid30.year5PrincipalPaid)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-medium text-slate-700">{t("rowYear10Principal")}</td>
                        <td className="px-4 py-2.5 font-semibold text-emerald-700">{fmtWhole(compareResult.fixed15.year10PrincipalPaid)}</td>
                        <td className="px-4 py-2.5 text-slate-700">{fmtWhole(compareResult.fixed30.year10PrincipalPaid)}</td>
                        <td className="px-4 py-2.5 text-violet-700">{fmtWhole(compareResult.diyHybrid30.year10PrincipalPaid)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2.5 font-semibold text-slate-800">{t("rowTotalInterest")}</td>
                        <td className="px-4 py-2.5 font-bold text-emerald-700">{fmtWhole(compareResult.fixed15.totalInterest)}</td>
                        <td className="px-4 py-2.5 font-semibold text-rose-700">{fmtWhole(compareResult.fixed30.totalInterest)}</td>
                        <td className="px-4 py-2.5 font-semibold text-violet-700">{fmtWhole(compareResult.diyHybrid30.totalInterest)}</td>
                      </tr>
                      <tr className="bg-emerald-50/50">
                        <td className="px-4 py-2.5 font-semibold text-slate-800">{t("rowSavingsVs30")}</td>
                        <td className="px-4 py-2.5 font-extrabold text-emerald-700">
                          {fmtWhole(compareResult.lifetimeInterestSaved15Vs30)} ({fmtPct(compareResult.interestSavedPct15Vs30, 1)})
                        </td>
                        <td className="px-4 py-2.5 text-slate-500">{t("baselineLabel")}</td>
                        <td className="px-4 py-2.5 font-bold text-violet-700">
                          {fmtWhole(compareResult.diyInterestSavedVs30)} ({fmtPct(compareResult.diyInterestSavedPctVs30, 1)})
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "refiDti" && (
            <>
              {/* Refinance Results Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800">{t("refiSectionTitle")}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    <p className="text-xs text-slate-500 font-semibold">{t("currentMonthlyPILabel")}</p>
                    <p className="text-xl font-bold text-slate-900 mt-1">
                      {fmtCurrency(refiDtiResult.currentMonthlyPI)}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    <p className="text-xs text-slate-500 font-semibold">{t("new15MonthlyPILabel")}</p>
                    <p className="text-xl font-bold text-slate-900 mt-1">
                      {fmtCurrency(refiDtiResult.new15MonthlyPI)}{" "}
                      <span
                        className={`text-xs font-semibold ${
                          refiDtiResult.monthlyPaymentDelta <= 0 ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        ({refiDtiResult.monthlyPaymentDelta >= 0 ? "+" : ""}
                        {fmtCurrency(refiDtiResult.monthlyPaymentDelta)})
                      </span>
                    </p>
                  </div>
                  <div
                    className={`rounded-xl p-3.5 border ${
                      refiDtiResult.refiWorthIt
                        ? "bg-emerald-50 border-emerald-200"
                        : "bg-rose-50 border-rose-200"
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-700">{t("netLifetimeSavingsLabel")}</p>
                    <p
                      className={`text-2xl font-extrabold mt-1 ${
                        refiDtiResult.refiWorthIt ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {fmtWhole(refiDtiResult.netLifetimeSavings)}
                    </p>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5">
                    <p className="text-xs font-semibold text-blue-800">{t("interestBreakevenLabel")}</p>
                    <p className="text-2xl font-extrabold text-blue-950 mt-1">
                      {refiDtiResult.interestBreakEvenMonth
                        ? `${t("monthLabel")} #${refiDtiResult.interestBreakEvenMonth}`
                        : t("noBreakevenLabel")}
                    </p>
                    <p className="text-xs text-blue-700 mt-0.5">
                      {t("yearsShavedLabel")}: <strong>{refiDtiResult.yearsShaved.toFixed(1)} {t("yearsShort")}</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* DTI Qualification & Borrowing Power Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-800">{t("dtiSectionTitle")}</h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                      dtiBadgeStyle(refiDtiResult.dtiStatus15).bg
                    }`}
                  >
                    {dtiBadgeStyle(refiDtiResult.dtiStatus15).label}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    <p className="text-xs font-semibold text-slate-500">{t("frontEndDtiLabel")}</p>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">
                      {fmtPct(refiDtiResult.frontEndDti15Pct, 1)}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {t("legend30Yr")}: {fmtPct(refiDtiResult.frontEndDti30Pct, 1)}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    <p className="text-xs font-semibold text-slate-500">{t("backEndDtiLabel")}</p>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">
                      {fmtPct(refiDtiResult.backEndDti15Pct, 1)}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {t("legend30Yr")}: {fmtPct(refiDtiResult.backEndDti30Pct, 1)}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    <p className="text-xs font-semibold text-slate-500">{t("reqIncomeLabel")}</p>
                    <p className="text-xl font-bold text-slate-900 mt-1">
                      {fmtWhole(refiDtiResult.requiredAnnualIncomeAt36Dti)}
                    </p>
                  </div>
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5">
                    <p className="text-xs font-semibold text-amber-900">{t("borrowingPowerImpactLabel")}</p>
                    <p className="text-lg font-bold text-amber-950 mt-1">
                      {fmtWhole(refiDtiResult.maxLoan15At36Dti)} vs {fmtWhole(refiDtiResult.maxLoan30At36Dti)}
                    </p>
                    <p className="text-xs text-amber-800 mt-0.5">
                      -{fmtPct(refiDtiResult.borrowingPowerReductionPct, 1)}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Full Amortization Schedule + CSV Export */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-800">{t("scheduleTitle")}</h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setScheduleView("yearly")}
                className={`px-3 py-1.5 rounded-md font-semibold ${
                  scheduleView === "yearly" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
              >
                {t("viewYearly")}
              </button>
              <button
                type="button"
                onClick={() => setScheduleView("monthly")}
                className={`px-3 py-1.5 rounded-md font-semibold ${
                  scheduleView === "monthly" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
              >
                {t("viewMonthly")}
              </button>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
            >
              {t("downloadCsv")}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[420px] overflow-y-auto border border-slate-200 rounded-xl">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2.5 font-semibold">
                  {scheduleView === "yearly" ? t("colPeriodYear") : t("colPeriodMonth")}
                </th>
                <th className="px-3 py-2.5 font-semibold">{t("colPrincipal")}</th>
                <th className="px-3 py-2.5 font-semibold">{t("colInterest")}</th>
                <th className="px-3 py-2.5 font-semibold">{t("colExtra")}</th>
                <th className="px-3 py-2.5 font-semibold">{t("colPmi")}</th>
                <th className="px-3 py-2.5 font-semibold">{t("colBalance")}</th>
                <th className="px-3 py-2.5 font-semibold">{t("colEquityPct")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {scheduleView === "yearly"
                ? paymentResult.yearlySchedule.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-semibold text-slate-800">{row.year}</td>
                      <td className="px-3 py-2 text-emerald-700 font-medium">{fmtCurrency(row.principalPaid)}</td>
                      <td className="px-3 py-2 text-amber-700">{fmtCurrency(row.interestPaid)}</td>
                      <td className="px-3 py-2 text-violet-700">{fmtCurrency(row.extraPaid)}</td>
                      <td className="px-3 py-2 text-rose-700">{fmtCurrency(row.pmiPaid)}</td>
                      <td className="px-3 py-2 font-semibold text-slate-900">{fmtCurrency(row.endingBalance)}</td>
                      <td className="px-3 py-2 text-slate-700">{fmtPct(row.equityPercent, 1)}</td>
                    </tr>
                  ))
                : paymentResult.monthlySchedule.map((row) => (
                    <tr key={row.month} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-semibold text-slate-800">{row.month}</td>
                      <td className="px-3 py-2 text-emerald-700 font-medium">{fmtCurrency(row.principal)}</td>
                      <td className="px-3 py-2 text-amber-700">{fmtCurrency(row.interest)}</td>
                      <td className="px-3 py-2 text-violet-700">{fmtCurrency(row.extraPrincipal)}</td>
                      <td className="px-3 py-2 text-rose-700">{fmtCurrency(row.pmi)}</td>
                      <td className="px-3 py-2 font-semibold text-slate-900">{fmtCurrency(row.endingBalance)}</td>
                      <td className="px-3 py-2 text-slate-700">{fmtPct(row.equityPercent, 1)}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
