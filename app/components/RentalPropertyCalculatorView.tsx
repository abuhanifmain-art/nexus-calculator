"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  Building2,
  TrendingUp,
  RefreshCw,
  Share2,
  Check,
  RotateCcw,
  Download,
  Sparkles,
  LineChart,
  BarChart3,
  ShieldCheck,
  Infinity as InfinityIcon,
} from "lucide-react";
import type { CalculatorDef } from "@/lib/types";
import {
  CURRENCIES,
  RENTAL_PRESETS,
  analyzeRentalProperty,
  generateRentalCsv,
  type RentalMode,
  type CurrencyCode,
  type RentalPreset,
} from "@/lib/utils/rentalPropertyEngine";

interface RentalPropertyCalculatorViewProps {
  calcDef?: CalculatorDef;
}

function toNum(v: string, fallback = 0): number {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

export function RentalPropertyCalculatorView({ calcDef: _calcDef }: RentalPropertyCalculatorViewProps) {
  const t = useTranslations("RentalPropertyCalculator");
  const locale = useLocale();

  const initialPreset = useMemo<RentalPreset>(() => {
    const l = locale.toLowerCase();
    if (l.startsWith("de")) return RENTAL_PRESETS[2]; // dach_afa
    if (l.startsWith("fr") || l.startsWith("es")) return RENTAL_PRESETS[3]; // fr_lmnp
    return RENTAL_PRESETS[0]; // us_sfh
  }, [locale]);

  const [mode, setMode] = useState<RentalMode>("cashflow");
  const [currency, setCurrency] = useState<CurrencyCode>(initialPreset.currency);
  const [copied, setCopied] = useState(false);

  // Acquisition & Financing
  const [purchasePrice, setPurchasePrice] = useState(String(initialPreset.purchasePrice));
  const [closingCostsPct, setClosingCostsPct] = useState(String(initialPreset.closingCostsPct));
  const [rehabCosts, setRehabCosts] = useState(String(initialPreset.rehabCosts));
  const [downPaymentPct, setDownPaymentPct] = useState(String(initialPreset.downPaymentPct));
  const [interestRatePct, setInterestRatePct] = useState(String(initialPreset.interestRatePct));
  const [loanTermYears, setLoanTermYears] = useState(String(initialPreset.loanTermYears));

  // Income & OpEx
  const [monthlyRent, setMonthlyRent] = useState(String(initialPreset.monthlyRent));
  const [otherMonthlyIncome, setOtherMonthlyIncome] = useState(String(initialPreset.otherMonthlyIncome));
  const [vacancyRatePct, setVacancyRatePct] = useState(String(initialPreset.vacancyRatePct));
  const [annualPropertyTax, setAnnualPropertyTax] = useState(String(initialPreset.annualPropertyTax));
  const [annualInsurance, setAnnualInsurance] = useState(String(initialPreset.annualInsurance));
  const [maintenancePctEgi, setMaintenancePctEgi] = useState(String(initialPreset.maintenancePctEgi));
  const [capExPctEgi, setCapExPctEgi] = useState(String(initialPreset.capExPctEgi));
  const [managementPctEgi, setManagementPctEgi] = useState(String(initialPreset.managementPctEgi));
  const [monthlyHoaAndUtils, setMonthlyHoaAndUtils] = useState(String(initialPreset.monthlyHoaAndUtils));

  // Multi-Year & Depreciation
  const [holdYears, setHoldYears] = useState(String(initialPreset.holdYears));
  const [rentGrowthPct, setRentGrowthPct] = useState(String(initialPreset.rentGrowthPct));
  const [expenseGrowthPct, setExpenseGrowthPct] = useState(String(initialPreset.expenseGrowthPct));
  const [appreciationPct, setAppreciationPct] = useState(String(initialPreset.appreciationPct));
  const [sellingCostsPct, setSellingCostsPct] = useState(String(initialPreset.sellingCostsPct));
  const [buildingValueSharePct, setBuildingValueSharePct] = useState(String(initialPreset.buildingValueSharePct));
  const [depreciationYears, setDepreciationYears] = useState(String(initialPreset.depreciationYears));
  const [marginalTaxRatePct, setMarginalTaxRatePct] = useState(String(initialPreset.marginalTaxRatePct));

  // BRRRR Refinance
  const [arv, setArv] = useState(String(initialPreset.arv));
  const [refiLtvPct, setRefiLtvPct] = useState(String(initialPreset.refiLtvPct));
  const [refiRatePct, setRefiRatePct] = useState(String(initialPreset.refiRatePct));
  const [refiClosingPct, setRefiClosingPct] = useState(String(initialPreset.refiClosingPct));

  // URL hydration once on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    const m = p.get("m");
    if (m === "cashflow" || m === "projection" || m === "brrrr") setMode(m);
    const cur = p.get("cur") as CurrencyCode | null;
    if (cur && cur in CURRENCIES) setCurrency(cur);
    if (p.get("pp") !== null) setPurchasePrice(p.get("pp")!);
    if (p.get("cc") !== null) setClosingCostsPct(p.get("cc")!);
    if (p.get("rh") !== null) setRehabCosts(p.get("rh")!);
    if (p.get("dp") !== null) setDownPaymentPct(p.get("dp")!);
    if (p.get("r") !== null) setInterestRatePct(p.get("r")!);
    if (p.get("lt") !== null) setLoanTermYears(p.get("lt")!);
    if (p.get("rent") !== null) setMonthlyRent(p.get("rent")!);
    if (p.get("vac") !== null) setVacancyRatePct(p.get("vac")!);
    if (p.get("tax") !== null) setAnnualPropertyTax(p.get("tax")!);
    if (p.get("ins") !== null) setAnnualInsurance(p.get("ins")!);
    if (p.get("mgmt") !== null) setManagementPctEgi(p.get("mgmt")!);
    if (p.get("hy") !== null) setHoldYears(p.get("hy")!);
    if (p.get("arv") !== null) setArv(p.get("arv")!);
  }, []);

  const fmtCurrency = useCallback(
    (val: number, decimals = 0) => {
      if (!Number.isFinite(val)) return "—";
      try {
        return new Intl.NumberFormat(locale, {
          style: "currency",
          currency,
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(val);
      } catch {
        return `${CURRENCIES[currency].symbol}${val.toFixed(decimals)}`;
      }
    },
    [locale, currency]
  );

  const fmtPct = useCallback(
    (val: number, showSign = false) => {
      if (!Number.isFinite(val)) return "∞";
      const sign = showSign && val > 0 ? "+" : "";
      try {
        const s = new Intl.NumberFormat(locale, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(val);
        return `${sign}${s}%`;
      } catch {
        return `${sign}${val.toFixed(2)}%`;
      }
    },
    [locale]
  );

  const result = useMemo(
    () =>
      analyzeRentalProperty({
        purchasePrice: toNum(purchasePrice, 300000),
        closingCostsPct: toNum(closingCostsPct, 3),
        rehabCosts: toNum(rehabCosts, 5000),
        downPaymentPct: toNum(downPaymentPct, 20),
        interestRatePct: toNum(interestRatePct, 6.5),
        loanTermYears: toNum(loanTermYears, 30),
        monthlyRent: toNum(monthlyRent, 2600),
        otherMonthlyIncome: toNum(otherMonthlyIncome, 0),
        vacancyRatePct: toNum(vacancyRatePct, 5),
        annualPropertyTax: toNum(annualPropertyTax, 3600),
        annualInsurance: toNum(annualInsurance, 1400),
        maintenancePctEgi: toNum(maintenancePctEgi, 5),
        capExPctEgi: toNum(capExPctEgi, 5),
        managementPctEgi: toNum(managementPctEgi, 8),
        monthlyHoaAndUtils: toNum(monthlyHoaAndUtils, 0),
        holdYears: toNum(holdYears, 10),
        rentGrowthPct: toNum(rentGrowthPct, 3),
        expenseGrowthPct: toNum(expenseGrowthPct, 2.5),
        appreciationPct: toNum(appreciationPct, 3.5),
        sellingCostsPct: toNum(sellingCostsPct, 6),
        buildingValueSharePct: toNum(buildingValueSharePct, 80),
        depreciationYears: toNum(depreciationYears, 27.5),
        marginalTaxRatePct: toNum(marginalTaxRatePct, 24),
        arv: toNum(arv, 335000),
        refiLtvPct: toNum(refiLtvPct, 75),
        refiRatePct: toNum(refiRatePct, 6.5),
        refiClosingPct: toNum(refiClosingPct, 2),
      }),
    [
      purchasePrice, closingCostsPct, rehabCosts, downPaymentPct, interestRatePct, loanTermYears,
      monthlyRent, otherMonthlyIncome, vacancyRatePct, annualPropertyTax, annualInsurance,
      maintenancePctEgi, capExPctEgi, managementPctEgi, monthlyHoaAndUtils,
      holdYears, rentGrowthPct, expenseGrowthPct, appreciationPct, sellingCostsPct,
      buildingValueSharePct, depreciationYears, marginalTaxRatePct,
      arv, refiLtvPct, refiRatePct, refiClosingPct,
    ]
  );

  const applyPreset = (p: RentalPreset) => {
    setCurrency(p.currency);
    setPurchasePrice(String(p.purchasePrice));
    setClosingCostsPct(String(p.closingCostsPct));
    setRehabCosts(String(p.rehabCosts));
    setDownPaymentPct(String(p.downPaymentPct));
    setInterestRatePct(String(p.interestRatePct));
    setLoanTermYears(String(p.loanTermYears));
    setMonthlyRent(String(p.monthlyRent));
    setOtherMonthlyIncome(String(p.otherMonthlyIncome));
    setVacancyRatePct(String(p.vacancyRatePct));
    setAnnualPropertyTax(String(p.annualPropertyTax));
    setAnnualInsurance(String(p.annualInsurance));
    setMaintenancePctEgi(String(p.maintenancePctEgi));
    setCapExPctEgi(String(p.capExPctEgi));
    setManagementPctEgi(String(p.managementPctEgi));
    setMonthlyHoaAndUtils(String(p.monthlyHoaAndUtils));
    setHoldYears(String(p.holdYears));
    setRentGrowthPct(String(p.rentGrowthPct));
    setExpenseGrowthPct(String(p.expenseGrowthPct));
    setAppreciationPct(String(p.appreciationPct));
    setSellingCostsPct(String(p.sellingCostsPct));
    setBuildingValueSharePct(String(p.buildingValueSharePct));
    setDepreciationYears(String(p.depreciationYears));
    setMarginalTaxRatePct(String(p.marginalTaxRatePct));
    setArv(String(p.arv));
    setRefiLtvPct(String(p.refiLtvPct));
    setRefiRatePct(String(p.refiRatePct));
    setRefiClosingPct(String(p.refiClosingPct));
    if (p.id === "us_brrrr") setMode("brrrr");
  };

  const handleReset = () => {
    applyPreset(initialPreset);
    setMode("cashflow");
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams();
    p.set("m", mode);
    p.set("cur", currency);
    p.set("pp", purchasePrice);
    p.set("cc", closingCostsPct);
    p.set("rh", rehabCosts);
    p.set("dp", downPaymentPct);
    p.set("r", interestRatePct);
    p.set("lt", loanTermYears);
    p.set("rent", monthlyRent);
    p.set("vac", vacancyRatePct);
    p.set("tax", annualPropertyTax);
    p.set("ins", annualInsurance);
    p.set("mgmt", managementPctEgi);
    p.set("hy", holdYears);
    p.set("arv", arv);
    const url = `${window.location.origin}${window.location.pathname}?${p.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.history.replaceState(null, "", url);
    }
  };

  const handleExportCsv = () => {
    if (!result.valid) return;
    const csv = generateRentalCsv(result, [
      t("colYear"),
      t("colEgi"),
      t("colOpEx"),
      t("colNoi"),
      t("colDebt"),
      t("colCashFlow"),
      t("colPrincipal"),
      t("colLoanBal"),
      t("colPropVal"),
      t("colEquity"),
    ]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rental-property-projection.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const presetLabels: Record<RentalPreset["id"], string> = {
    us_sfh: t("presetUsSfh"),
    us_brrrr: t("presetUsBrrrr"),
    dach_afa: t("presetDachAfa"),
    fr_lmnp: t("presetFrLmnp"),
  };

  const currencySymbol = CURRENCIES[currency].symbol;

  // Pure SVG Chart 1: Multi-Year Property Value, Net Equity & Loan Balance Trajectory
  const renderWealthSvg = () => {
    if (!result.valid || result.schedule.length === 0) return null;
    const W = 680;
    const H = 248;
    const padL = 68;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const pts = [
      { yr: 0, val: result.purchasePrice, eq: result.downPayment, loan: result.loanAmount },
      ...result.schedule.map((row) => ({
        yr: row.year,
        val: row.propertyValue,
        eq: Math.max(0, row.netEquity + row.cumCashFlow),
        loan: row.loanBalance,
      })),
    ];

    const yMax = Math.max(1, ...pts.flatMap((p) => [p.val, p.eq, p.loan])) * 1.06;
    const xAt = (i: number) => padL + (i / (pts.length - 1)) * plotW;
    const yAt = (v: number) => padT + (1 - Math.max(0, v) / yMax) * plotH;

    const line = (fn: (p: (typeof pts)[number]) => number) =>
      pts.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(fn(p)).toFixed(1)}`).join(" ");

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => yMax * f);
    const xStep = Math.max(1, Math.ceil((pts.length - 1) / 8));

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <LineChart className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t("chartWealthTitle")} ({result.holdYears} yr)
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-blue-500 inline-block" />
              {t("legendPropVal")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-emerald-500 inline-block" />
              {t("legendEquityPlusCf")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-rose-500 inline-block" />
              {t("legendLoanBal")}
            </span>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={t("chartWealthTitle")}>
          {yTicks.map((val, idx) => (
            <g key={idx}>
              <line x1={padL} y1={yAt(val)} x2={W - padR} y2={yAt(val)} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
              <text x={padL - 8} y={yAt(val) + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                {val >= 1e6 ? `${(val / 1e6).toFixed(1)}M` : `${(val / 1e3).toFixed(0)}k`}
              </text>
            </g>
          ))}
          <path d={line((p) => p.val)} fill="none" stroke="#3b82f6" strokeWidth="2.2" />
          <path d={line((p) => p.eq)} fill="none" stroke="#10b981" strokeWidth="2.5" />
          <path d={line((p) => p.loan)} fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="5 4" />
          {pts.map((p, idx) =>
            idx === 0 || idx === pts.length - 1 || idx % xStep === 0 ? (
              <text key={idx} x={xAt(idx)} y={H - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
                {p.yr}
              </text>
            ) : null
          )}
        </svg>
      </div>
    );
  };

  // Pure SVG Chart 2: Monthly Gross Rent Allocation Stacked Bar
  const renderAllocationSvg = () => {
    if (!result.valid || result.grossScheduledMonthly <= 0) return null;
    const slices = [
      { key: "debt", label: t("legendDebt"), val: result.monthlyMortgagePI, color: "#3b82f6" },
      { key: "taxins", label: t("legendTaxIns"), val: result.monthlyPropertyTax + result.monthlyInsurance + result.monthlyHoaAndUtils, color: "#f59e0b" },
      { key: "ops", label: t("legendMaintMgmt"), val: result.monthlyMaintenance + result.monthlyCapEx + result.monthlyManagement, color: "#8b5cf6" },
      { key: "vac", label: t("legendVacancy"), val: result.vacancyLossMonthly, color: "#94a3b8" },
      { key: "cf", label: t("legendCashFlow"), val: Math.max(0, result.cashFlowMonthly), color: "#10b981" },
    ].filter((s) => s.val > 0.01);

    const sumVals = Math.max(1, slices.reduce((a, b) => a + b.val, 0));
    let offset = 0;

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            {t("chartAllocationTitle")}
          </h3>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            {fmtCurrency(result.grossScheduledMonthly, 0)} / mo
          </span>
        </div>
        <svg viewBox="0 0 600 42" className="w-full h-auto" role="img" aria-label={t("chartAllocationTitle")}>
          <rect x="0" y="6" width="600" height="26" rx="8" fill="#e2e8f0" className="dark:fill-slate-800" />
          {slices.map((s) => {
            const w = (s.val / sumVals) * 600;
            const x = offset;
            offset += w;
            return <rect key={s.key} x={x} y="6" width={Math.max(2, w)} height="26" fill={s.color} />;
          })}
        </svg>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2 text-xs">
          {slices.map((s) => (
            <div key={s.key} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: s.color }} />
                <span className="truncate">{s.label}</span>
              </span>
              <strong className="text-slate-900 dark:text-white ml-1">{fmtCurrency(s.val, 0)}</strong>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Mode & Utility Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode("cashflow")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "cashflow"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Building2 className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeCashFlow")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("projection")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "projection"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeProjection")}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("brrrr")}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              mode === "brrrr"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <RefreshCw className="w-4 h-4 shrink-0" />
            <span className="truncate">{t("modeBrrrr")}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="rp-currency" className="sr-only">{t("currencyLabel")}</label>
          <select
            id="rp-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
              <option key={c} value={c}>{c} ({CURRENCIES[c].symbol.trim()})</option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleShare}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? t("copiedButton") : t("shareButton")}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t("resetButton")}
          </button>
        </div>
      </div>

      {/* Presets Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          {t("presetsLabel")}:
        </span>
        {RENTAL_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/40 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            {presetLabels[p.id]}
          </button>
        ))}
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              {t("acquisitionSectionTitle")}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t("purchasePriceLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">{currencySymbol}</span>
                  <input
                    type="number"
                    min="10000"
                    step="5000"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.target.value)}
                    className="w-full pl-8 pr-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t("downPaymentPctLabel")}
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="5"
                  value={downPaymentPct}
                  onChange={(e) => setDownPaymentPct(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t("closingCostsPctLabel")}
                </label>
                <input
                  type="number"
                  min="0"
                  max="25"
                  step="0.5"
                  value={closingCostsPct}
                  onChange={(e) => setClosingCostsPct(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t("rehabCostsLabel")}
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={rehabCosts}
                  onChange={(e) => setRehabCosts(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t("interestRateLabel")}
                </label>
                <input
                  type="number"
                  min="0"
                  max="25"
                  step="0.1"
                  value={interestRatePct}
                  onChange={(e) => setInterestRatePct(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {t("loanTermLabel")}
                </label>
                <input
                  type="number"
                  min="5"
                  max="40"
                  step="5"
                  value={loanTermYears}
                  onChange={(e) => setLoanTermYears(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Income & Operating Expenses */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {t("incomeOpExSectionTitle")}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("monthlyRentLabel")}</label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={monthlyRent}
                    onChange={(e) => setMonthlyRent(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("otherIncomeLabel")}</label>
                  <input
                    type="number"
                    min="0"
                    step="25"
                    value={otherMonthlyIncome}
                    onChange={(e) => setOtherMonthlyIncome(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("vacancyPctLabel")}</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    step="0.5"
                    value={vacancyRatePct}
                    onChange={(e) => setVacancyRatePct(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("propTaxLabel")}</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={annualPropertyTax}
                    onChange={(e) => setAnnualPropertyTax(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("insuranceLabel")}</label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    value={annualInsurance}
                    onChange={(e) => setAnnualInsurance(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("hoaUtilsLabel")}</label>
                  <input
                    type="number"
                    min="0"
                    step="25"
                    value={monthlyHoaAndUtils}
                    onChange={(e) => setMonthlyHoaAndUtils(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("maintenancePctLabel")}</label>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    step="0.5"
                    value={maintenancePctEgi}
                    onChange={(e) => setMaintenancePctEgi(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("capExPctLabel")}</label>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    step="0.5"
                    value={capExPctEgi}
                    onChange={(e) => setCapExPctEgi(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("managementPctLabel")}</label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    step="0.5"
                    value={managementPctEgi}
                    onChange={(e) => setManagementPctEgi(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {mode === "projection" && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  {t("projectionSectionTitle")}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("holdYearsLabel")}</label>
                    <input type="number" min="1" max="30" value={holdYears} onChange={(e) => setHoldYears(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("appreciationPctLabel")}</label>
                    <input type="number" step="0.25" value={appreciationPct} onChange={(e) => setAppreciationPct(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("rentGrowthPctLabel")}</label>
                    <input type="number" step="0.25" value={rentGrowthPct} onChange={(e) => setRentGrowthPct(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("sellingCostsPctLabel")}</label>
                    <input type="number" step="0.5" value={sellingCostsPct} onChange={(e) => setSellingCostsPct(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("depreciationYearsLabel")}</label>
                    <input type="number" step="0.5" value={depreciationYears} onChange={(e) => setDepreciationYears(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("marginalTaxLabel")}</label>
                    <input type="number" step="1" value={marginalTaxRatePct} onChange={(e) => setMarginalTaxRatePct(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" />
                  </div>
                </div>
              </div>
            )}

            {mode === "brrrr" && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {t("brrrrSectionTitle")}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("arvLabel")}</label>
                    <input type="number" step="5000" value={arv} onChange={(e) => setArv(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("refiLtvLabel")}</label>
                    <input type="number" step="5" value={refiLtvPct} onChange={(e) => setRefiLtvPct(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("refiRateLabel")}</label>
                    <input type="number" step="0.1" value={refiRatePct} onChange={(e) => setRefiRatePct(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">{t("refiClosingLabel")}</label>
                    <input type="number" step="0.25" value={refiClosingPct} onChange={(e) => setRefiClosingPct(e.target.value)} className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Results & Charts */}
        <div className="lg:col-span-7 space-y-5">
          {!result.valid ? (
            <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-sm">
              {t("noValidDataWarning")}
            </div>
          ) : (
            <>
              {/* MODE 1: YEAR-1 CASH FLOW & UNDERWRITING */}
              {mode === "cashflow" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                      className={`p-5 rounded-2xl border ${
                        result.cashFlowMonthly >= 0
                          ? "bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border-emerald-200 dark:border-emerald-800/60"
                          : "bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                          {t("kpiMonthlyCashFlow")}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            result.dscrTier === "strong"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300"
                              : result.dscrTier === "tight"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300"
                                : "bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300"
                          }`}
                        >
                          DSCR {result.dscr.toFixed(2)}× ({result.dscrTier === "strong" ? t("dscrStrong") : result.dscrTier === "tight" ? t("dscrTight") : t("dscrNegative")})
                        </span>
                      </div>
                      <div
                        className={`text-3xl font-extrabold mt-1 ${
                          result.cashFlowMonthly >= 0 ? "text-emerald-700 dark:text-emerald-300" : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {result.cashFlowMonthly >= 0 ? "+" : ""}
                        {fmtCurrency(result.cashFlowMonthly, 2)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiAnnualCashFlow")}: <strong>{fmtCurrency(result.cashFlowAnnual, 0)}</strong> · {t("kpiTotalCashIn")}: {fmtCurrency(result.totalCashInvested, 0)}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        {t("kpiCashOnCash")}
                      </div>
                      <div
                        className={`text-3xl font-extrabold mt-1 ${
                          result.cashOnCashPct >= 0 ? "text-blue-700 dark:text-blue-300" : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {fmtPct(result.cashOnCashPct, true)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiCapRate")}: <strong>{fmtPct(result.capRatePurchasePct)}</strong> ({t("kpiAllInCap")}: {fmtPct(result.capRateAllInPct)})
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiNoiAnnual")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{fmtCurrency(result.noiAnnual)}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiOpExRatio")}</div>
                      <div className="text-base font-bold text-amber-600 dark:text-amber-400 mt-0.5">{fmtPct(result.opExRatioPct)}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiOnePctRule")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{fmtPct(result.onePercentRulePct)}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{t("kpiGrm")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{result.grm.toFixed(1)}×</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">{t("kpiBreakEvenOcc")}</span>
                      <strong className="text-slate-900 dark:text-white">{fmtPct(result.breakEvenOccupancyPct)}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">{t("kpiDepreciationShield")}</span>
                      <strong className="text-emerald-600 dark:text-emerald-400">
                        {fmtCurrency(result.annualDepreciation)}/yr ({result.year1TaxImpact >= 0 ? "+" : ""}{fmtCurrency(result.year1TaxImpact)} {t("taxYr1Short")})
                      </strong>
                    </div>
                  </div>
                </>
              )}

              {/* MODE 2: MULTI-YEAR HOLD & IRR */}
              {mode === "projection" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                        {t("kpiDealIrr")} ({result.holdYears} yr)
                      </div>
                      <div className="text-3xl font-extrabold text-blue-700 dark:text-blue-300 mt-1">
                        {fmtPct(result.annualizedIrrPct, true)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiEquityMultiple")}: <strong>{result.equityMultiple.toFixed(2)}×</strong>
                      </div>
                    </div>
                    <div className="p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        {t("kpiTotalProfit")}
                      </div>
                      <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
                        {fmtCurrency(result.totalProfit)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {t("kpiNetSaleProceeds")}: <strong>{fmtCurrency(result.netSaleProceeds)}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500">{t("pillarCashFlow")}</div>
                      <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">{fmtCurrency(result.totalCumCashFlow)}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500">{t("pillarPrincipal")}</div>
                      <div className="text-base font-bold text-blue-600 dark:text-blue-400">{fmtCurrency(result.totalPrincipalPaidDown)}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500">{t("pillarAppreciation")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white">{fmtCurrency(result.totalAppreciationGain)}</div>
                    </div>
                  </div>
                </>
              )}

              {/* MODE 3: BRRRR CASH-OUT REFINANCE */}
              {mode === "brrrr" && (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" />
                        {t("brrrrSummaryTitle")}
                      </div>
                      <div className="text-xs text-slate-300 mt-1">
                        {t("kpiRefiLoan")}: <strong>{fmtCurrency(result.brrrr.refiLoanAmount)}</strong> · {t("kpiCashOutNet")}:{" "}
                        <strong className="text-emerald-400">{fmtCurrency(result.brrrr.cashOutNet)}</strong>
                      </div>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <div className="text-[11px] text-slate-400">{t("kpiPostRefiCoc")}</div>
                      <div className="text-2xl font-extrabold text-emerald-400 flex items-center sm:justify-end gap-1">
                        {result.brrrr.isInfiniteReturn ? (
                          <>
                            <InfinityIcon className="w-6 h-6" /> {t("infiniteReturnLabel")}
                          </>
                        ) : (
                          fmtPct(result.brrrr.postRefiCoCPct, true)
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500">{t("kpiCashLeftInDeal")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white">{fmtCurrency(result.brrrr.cashLeftInDeal)}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500">{t("kpiPostRefiPI")}</div>
                      <div className="text-base font-bold text-slate-900 dark:text-white">{fmtCurrency(result.brrrr.postRefiMonthlyPI, 2)}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500">{t("kpiPostRefiCF")}</div>
                      <div className={`text-base font-bold ${result.brrrr.postRefiMonthlyCashFlow >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                        {fmtCurrency(result.brrrr.postRefiMonthlyCashFlow, 2)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[11px] font-semibold text-slate-500">{t("kpiPostRefiDscr")}</div>
                      <div className="text-base font-bold text-blue-600 dark:text-blue-400">{result.brrrr.postRefiDscr.toFixed(2)}×</div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2 Pure Inline SVGs */}
              {renderWealthSvg()}
              {renderAllocationSvg()}
            </>
          )}
        </div>
      </div>

      {/* Multi-Year Pro-Forma Table + CSV Export */}
      {result.valid && result.schedule.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t("scheduleTitle")}</h3>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800"
            >
              <Download className="w-3.5 h-3.5" />
              {t("exportCsvButton")}
            </button>
          </div>
          <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
            <table className="w-full text-xs text-left">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                <tr>
                  <th className="px-3.5 py-3">{t("colYear")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colEgi")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colOpEx")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colNoi")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colDebt")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colCashFlow")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colPrincipal")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colLoanBal")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colPropVal")}</th>
                  <th className="px-3.5 py-3 text-right">{t("colEquity")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {result.schedule.map((row) => (
                  <tr key={row.year} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-3.5 py-2.5 font-semibold text-slate-800 dark:text-slate-200">{row.year}</td>
                    <td className="px-3.5 py-2.5 text-right text-slate-700 dark:text-slate-300">{fmtCurrency(row.egi)}</td>
                    <td className="px-3.5 py-2.5 text-right text-amber-600 dark:text-amber-400">{fmtCurrency(row.opEx)}</td>
                    <td className="px-3.5 py-2.5 text-right font-semibold text-slate-900 dark:text-white">{fmtCurrency(row.noi)}</td>
                    <td className="px-3.5 py-2.5 text-right text-slate-600 dark:text-slate-300">{fmtCurrency(row.debtService)}</td>
                    <td className={`px-3.5 py-2.5 text-right font-bold ${row.cashFlow >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                      {fmtCurrency(row.cashFlow)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-blue-600 dark:text-blue-400">{fmtCurrency(row.principalPaydown)}</td>
                    <td className="px-3.5 py-2.5 text-right text-rose-600 dark:text-rose-400">{fmtCurrency(row.loanBalance)}</td>
                    <td className="px-3.5 py-2.5 text-right text-slate-700 dark:text-slate-300">{fmtCurrency(row.propertyValue)}</td>
                    <td className="px-3.5 py-2.5 text-right font-bold text-emerald-700 dark:text-emerald-300">{fmtCurrency(row.netEquity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
