"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  DEFAULT_FREELANCE_INPUT,
  DEFAULT_OFFER_A,
  DEFAULT_OFFER_B,
  DEFAULT_SALARY_INPUT,
  JobOfferInput,
  SalaryPeriod,
  buildSalaryBreakdownCsv,
  solveFreelanceEquivalency,
  solveOfferComparison,
  solveSalaryConversion,
} from "@/lib/utils/salaryEngine";

interface SalaryCalculatorViewProps {
  calcDef?: CalculatorDef;
}

type SalaryTab = "convert" | "offers" | "freelance";
type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD" | "CHF";

const CURRENCY_META: Record<CurrencyCode, { symbol: string }> = {
  USD: { symbol: "$" },
  EUR: { symbol: "€" },
  GBP: { symbol: "£" },
  CAD: { symbol: "C$" },
  CHF: { symbol: "CHF " },
};

function defaultCurrencyForLocale(locale: string): CurrencyCode {
  if (locale === "es" || locale === "fr" || locale === "de") return "EUR";
  return "USD";
}

function formatMoney(val: number, symbol: string, decimals = 2): string {
  if (!Number.isFinite(val)) return `${symbol}0.00`;
  const abs = Math.abs(val);
  const formatted = abs.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return val < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export function SalaryCalculatorView({ calcDef }: SalaryCalculatorViewProps) {
  const t = useTranslations("SalaryCalculator");
  const locale = useLocale();

  const [tab, setTab] = useState<SalaryTab>("convert");
  const [currency, setCurrency] = useState<CurrencyCode>(() => defaultCurrencyForLocale(locale));

  // Mode 1: Global Salary Converter
  const [amount, setAmount] = useState<number>(() =>
    Number(calcDef?.defaultValues?.amount ?? DEFAULT_SALARY_INPUT.amount),
  );
  const [period, setPeriod] = useState<SalaryPeriod>(() => {
    const raw = String(calcDef?.defaultValues?.period ?? DEFAULT_SALARY_INPUT.period);
    const valid: SalaryPeriod[] = [
      "hourly",
      "daily",
      "weekly",
      "biweekly",
      "semimonthly",
      "monthly",
      "monthly13",
      "monthly14",
      "annually",
    ];
    return valid.includes(raw as SalaryPeriod) ? (raw as SalaryPeriod) : "annually";
  });
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(() =>
    Number(calcDef?.defaultValues?.hoursPerWeek ?? DEFAULT_SALARY_INPUT.hoursPerWeek),
  );
  const [daysPerWeek, setDaysPerWeek] = useState<number>(() =>
    Number(calcDef?.defaultValues?.daysPerWeek ?? DEFAULT_SALARY_INPUT.daysPerWeek),
  );
  const [unpaidWeeks, setUnpaidWeeks] = useState<number>(() =>
    Number(calcDef?.defaultValues?.unpaidWeeks ?? DEFAULT_SALARY_INPUT.unpaidWeeks),
  );
  const [effectiveTaxSocialPct, setEffectiveTaxSocialPct] = useState<number>(
    DEFAULT_SALARY_INPUT.effectiveTaxSocialPct,
  );
  const [annualPreTaxDeductions, setAnnualPreTaxDeductions] = useState<number>(
    DEFAULT_SALARY_INPUT.annualPreTaxDeductions,
  );

  // Mode 2: Job Offer & Commute Comparator
  const [offerA, setOfferA] = useState<JobOfferInput>(DEFAULT_OFFER_A);
  const [offerB, setOfferB] = useState<JobOfferInput>(DEFAULT_OFFER_B);

  // Mode 3: Employee vs. Freelance Equivalency
  const [flTargetAnnual, setFlTargetAnnual] = useState<number>(
    DEFAULT_FREELANCE_INPUT.targetAnnualGross,
  );
  const [flUnbillableWeeks, setFlUnbillableWeeks] = useState<number>(
    DEFAULT_FREELANCE_INPUT.unbillableWeeks,
  );
  const [flPayrollTaxPct, setFlPayrollTaxPct] = useState<number>(
    DEFAULT_FREELANCE_INPUT.employerPayrollTaxPct,
  );
  const [flBenefits, setFlBenefits] = useState<number>(
    DEFAULT_FREELANCE_INPUT.annualBenefitsAndInsurance,
  );
  const [flOverhead, setFlOverhead] = useState<number>(
    DEFAULT_FREELANCE_INPUT.annualOverheadExpenses,
  );
  const [flUtilizationPct, setFlUtilizationPct] = useState<number>(
    DEFAULT_FREELANCE_INPUT.billableUtilizationPct,
  );

  // URL Query Hydration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qMode = params.get("mode");
    if (qMode === "convert" || qMode === "offers" || qMode === "freelance") setTab(qMode);

    const qCur = params.get("currency")?.toUpperCase();
    if (qCur === "USD" || qCur === "EUR" || qCur === "GBP" || qCur === "CAD" || qCur === "CHF") {
      setCurrency(qCur);
    }

    const qPeriod = params.get("period") as SalaryPeriod | null;
    const validPeriods: SalaryPeriod[] = [
      "hourly",
      "daily",
      "weekly",
      "biweekly",
      "semimonthly",
      "monthly",
      "monthly13",
      "monthly14",
      "annually",
    ];
    if (qPeriod && validPeriods.includes(qPeriod)) setPeriod(qPeriod);

    const num = (key: string) => {
      const raw = params.get(key);
      if (raw === null || raw.trim() === "") return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null;
    };
    const qAmt = num("amount");
    const qHours = num("hours");
    const qDays = num("days");
    const qUnpaid = num("unpaid");
    const qTax = num("tax");
    if (qAmt !== null && qAmt > 0) setAmount(qAmt);
    if (qHours !== null && qHours > 0) setHoursPerWeek(qHours);
    if (qDays !== null && qDays > 0) setDaysPerWeek(qDays);
    if (qUnpaid !== null && qUnpaid >= 0) setUnpaidWeeks(Math.min(51, qUnpaid));
    if (qTax !== null && qTax >= 0) setEffectiveTaxSocialPct(qTax);
  }, []);

  const sym = CURRENCY_META[currency].symbol;

  const salaryRes = useMemo(
    () =>
      solveSalaryConversion({
        amount,
        period,
        hoursPerWeek,
        daysPerWeek,
        unpaidWeeks,
        effectiveTaxSocialPct,
        annualPreTaxDeductions,
      }),
    [
      amount,
      period,
      hoursPerWeek,
      daysPerWeek,
      unpaidWeeks,
      effectiveTaxSocialPct,
      annualPreTaxDeductions,
    ],
  );

  const offerRes = useMemo(() => solveOfferComparison(offerA, offerB), [offerA, offerB]);

  const freelanceRes = useMemo(
    () =>
      solveFreelanceEquivalency({
        targetAnnualGross: flTargetAnnual,
        hoursPerWeek,
        daysPerWeek,
        unbillableWeeks: flUnbillableWeeks,
        employerPayrollTaxPct: flPayrollTaxPct,
        annualBenefitsAndInsurance: flBenefits,
        annualOverheadExpenses: flOverhead,
        billableUtilizationPct: flUtilizationPct,
      }),
    [
      flTargetAnnual,
      hoursPerWeek,
      daysPerWeek,
      flUnbillableWeeks,
      flPayrollTaxPct,
      flBenefits,
      flOverhead,
      flUtilizationPct,
    ],
  );

  const applyPreset = (preset: "us" | "de" | "es" | "fr") => {
    setDaysPerWeek(5);
    setUnpaidWeeks(0);
    setAnnualPreTaxDeductions(0);
    if (preset === "us") {
      setCurrency("USD");
      setAmount(90000);
      setPeriod("annually");
      setHoursPerWeek(40);
      setEffectiveTaxSocialPct(26);
    } else if (preset === "de") {
      setCurrency("EUR");
      setAmount(54600);
      setPeriod("annually");
      setHoursPerWeek(38.5);
      setEffectiveTaxSocialPct(36);
    } else if (preset === "es") {
      setCurrency("EUR");
      setAmount(52000);
      setPeriod("annually");
      setHoursPerWeek(40);
      setEffectiveTaxSocialPct(24);
    } else {
      setCurrency("EUR");
      setAmount(45500);
      setPeriod("annually");
      setHoursPerWeek(35);
      setEffectiveTaxSocialPct(23);
    }
  };

  const handleExportCsv = () => {
    if (salaryRes.status !== "ok") return;
    const csv = buildSalaryBreakdownCsv(salaryRes);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "salary-paycheck-breakdown.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const regionLabel = (key: "fr35" | "be38" | "de385" | "us40" | "ch42") => {
    switch (key) {
      case "fr35":
        return t("regionFr35");
      case "be38":
        return t("regionBe38");
      case "de385":
        return t("regionDe385");
      case "us40":
        return t("regionUs40");
      default:
        return t("regionCh42");
    }
  };

  const periodRows = useMemo(() => {
    if (salaryRes.status !== "ok") return [];
    return [
      { key: "hourly", label: t("hourly"), gross: salaryRes.gross.hourly, net: salaryRes.net.hourly },
      { key: "daily", label: t("daily"), gross: salaryRes.gross.daily, net: salaryRes.net.daily },
      { key: "weekly", label: t("weekly"), gross: salaryRes.gross.weekly, net: salaryRes.net.weekly },
      { key: "biweekly", label: t("biweekly"), gross: salaryRes.gross.biweekly, net: salaryRes.net.biweekly },
      { key: "semimonthly", label: t("semimonthly"), gross: salaryRes.gross.semimonthly, net: salaryRes.net.semimonthly },
      { key: "monthly", label: t("monthly"), gross: salaryRes.gross.monthly, net: salaryRes.net.monthly },
      { key: "monthly13", label: t("monthly13"), gross: salaryRes.gross.monthly13, net: salaryRes.net.monthly13 },
      { key: "monthly14", label: t("monthly14"), gross: salaryRes.gross.monthly14, net: salaryRes.net.monthly14 },
      { key: "annually", label: t("annually"), gross: salaryRes.gross.annually, net: salaryRes.net.annually },
    ];
  }, [salaryRes, t]);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        {/* Header Bar */}
        <div className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                {t("title")}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{t("desc")}</p>
            </div>

            {/* Currency Switcher */}
            <div
              className="inline-flex flex-wrap rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 self-start sm:self-auto shrink-0"
              role="group"
              aria-label="Currency"
            >
              {(["USD", "EUR", "GBP", "CAD", "CHF"] as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`px-2 py-1 text-xs font-semibold rounded-lg transition-colors ${
                    currency === code
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          {/* Regional Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 me-1">
              {t("presetsLabel")}:
            </span>
            {(
              [
                { id: "us", label: t("presetUs") },
                { id: "de", label: t("presetDe") },
                { id: "es", label: t("presetEs") },
                { id: "fr", label: t("presetFr") },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-400 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* 3-Mode Navigation Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            {(
              [
                { id: "convert", label: t("tabConvert") },
                { id: "offers", label: t("tabOffers") },
                { id: "freelance", label: t("tabFreelance") },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-4 py-2.5 text-sm font-semibold rounded-xl border text-center transition-all ${
                  tab === item.id
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* ===================== MODE 1: GLOBAL SALARY CONVERTER (GROSS + NET) ===================== */}
        {tab === "convert" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* LEFT INPUTS */}
            <div className="xl:col-span-5 min-w-0 space-y-5">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  {t("sectionIncome")}
                </h3>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("amount")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2.5 text-slate-500 dark:text-slate-400 font-semibold text-sm">
                      {sym.trim()}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={period === "hourly" ? 1 : 500}
                      value={amount}
                      onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                      className="w-full ps-10 pe-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("period")}
                  </label>
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value as SalaryPeriod)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="hourly">{t("hourlyPeriod")}</option>
                    <option value="daily">{t("dailyPeriod")}</option>
                    <option value="weekly">{t("weeklyPeriod")}</option>
                    <option value="biweekly">{t("biweeklyPeriod")}</option>
                    <option value="semimonthly">{t("semimonthlyPeriod")}</option>
                    <option value="monthly">{t("monthlyPeriod")}</option>
                    <option value="monthly13">{t("monthly13Period")}</option>
                    <option value="monthly14">{t("monthly14Period")}</option>
                    <option value="annually">{t("annuallyPeriod")}</option>
                  </select>
                </div>

                {/* Schedule */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                    {t("hoursPerWeek")}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    step={0.5}
                    value={hoursPerWeek}
                    onChange={(e) => setHoursPerWeek(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[35, 38, 38.5, 40, 42].map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setHoursPerWeek(h)}
                        className={`px-2 py-0.5 text-xs rounded-md border transition-colors ${
                          Math.abs(hoursPerWeek - h) < 0.05
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                        }`}
                      >
                        {h}h
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                      {t("daysPerWeek")}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={7}
                      step={0.5}
                      value={daysPerWeek}
                      onChange={(e) =>
                        setDaysPerWeek(Math.min(7, Math.max(1, Number(e.target.value))))
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                      {t("unpaidWeeks")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={51}
                      step={1}
                      value={unpaidWeeks}
                      onChange={(e) =>
                        setUnpaidWeeks(Math.min(51, Math.max(0, Number(e.target.value))))
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Estimated Net Take-Home Controls */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  {t("sectionNetEstimate")}
                </h3>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label className="font-medium text-slate-700 dark:text-slate-300">
                      {t("effectiveTaxPctLabel")}
                    </label>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {effectiveTaxSocialPct.toFixed(1)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={0.5}
                    value={effectiveTaxSocialPct}
                    onChange={(e) => setEffectiveTaxSocialPct(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {[0, 20, 25, 35, 42].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setEffectiveTaxSocialPct(r)}
                        className={`px-2 py-0.5 text-[11px] rounded border ${
                          Math.abs(effectiveTaxSocialPct - r) < 0.1
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {r}%
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                    {t("preTaxDeductionsLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute start-3 top-2 text-slate-500 font-semibold text-xs">
                      {sym.trim()}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={annualPreTaxDeductions}
                      onChange={(e) =>
                        setAnnualPreTaxDeductions(Math.max(0, Number(e.target.value)))
                      }
                      className="w-full ps-10 pe-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT RESULTS */}
            <div className="xl:col-span-7 min-w-0 space-y-5">
              {salaryRes.status !== "ok" ? (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-6 text-center text-sm text-amber-800 dark:text-amber-200">
                  {t("invalidInputMsg")}
                </div>
              ) : (
                <>
                  {/* Hero Annual Gross & Net Banner */}
                  <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/80 bg-gradient-to-br from-indigo-50 via-white to-blue-50/70 dark:from-indigo-950/50 dark:via-slate-900 dark:to-blue-950/40 p-5 sm:p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 block">
                          {t("annualGrossHero")}
                        </span>
                        <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                          {formatMoney(salaryRes.gross.annually, sym)}
                        </div>
                        <span className="text-xs text-slate-600 dark:text-slate-400 mt-1 block">
                          {salaryRes.annualWorkingHours.toLocaleString()} {t("hoursYrUnit")} ·{" "}
                          {salaryRes.monthlyHoursAvg.toFixed(2)} {t("hoursMoUnit")}
                        </span>
                      </div>

                      <div className="sm:text-right">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                          {t("annualNetHero")} ({salaryRes.effectiveTakeHomePct.toFixed(1)}%)
                        </span>
                        <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 dark:text-emerald-300 tracking-tight mt-1">
                          {formatMoney(salaryRes.net.annually, sym)}
                        </div>
                        <span className="text-xs text-slate-600 dark:text-slate-400 mt-1 block">
                          {t("monthlyNetLabel")}:{" "}
                          <strong>{formatMoney(salaryRes.net.monthly, sym)}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Visual Gross vs. Tax/Ded vs. Net SVG Bar */}
                    <div className="mt-4 pt-3 border-t border-indigo-200/60 dark:border-indigo-800/50 space-y-1.5">
                      {(() => {
                        const grossAnn = Math.max(salaryRes.gross.annually, 0.01);
                        const netPct = Math.max(0, Math.min(100, salaryRes.effectiveTakeHomePct));
                        const taxPct = Math.max(0, Math.min(100 - netPct, (salaryRes.annualTaxAndSocial / grossAnn) * 100));
                        const prePct = Math.max(0, Math.min(100 - netPct - taxPct, (salaryRes.annualPreTaxDeductions / grossAnn) * 100));
                        return (
                          <svg
                            viewBox="0 0 100 7"
                            preserveAspectRatio="none"
                            className="h-3.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                            role="img"
                            aria-label={`${t("netLabel")} / ${t("taxSocialLabel")}`}
                          >
                            {netPct > 0 && (
                              <rect x={0} y={0} width={netPct} height={7} className="fill-emerald-500 dark:fill-emerald-400" />
                            )}
                            {taxPct > 0 && (
                              <rect x={netPct} y={0} width={taxPct} height={7} className="fill-rose-500 dark:fill-rose-400" />
                            )}
                            {prePct > 0 && (
                              <rect x={netPct + taxPct} y={0} width={prePct} height={7} className="fill-amber-500 dark:fill-amber-400" />
                            )}
                          </svg>
                        );
                      })()}
                      <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                          {t("netLabel")}: {formatMoney(salaryRes.net.annually, sym, 0)}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                          {t("taxSocialLabel")}: {formatMoney(salaryRes.annualTaxAndSocial, sym, 0)}
                        </span>
                        {salaryRes.annualPreTaxDeductions > 0 && (
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                            {t("preTaxShortLabel")}:{" "}
                            {formatMoney(salaryRes.annualPreTaxDeductions, sym, 0)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick Highlight KPIs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("hourly")} ({t("grossLabel")})
                      </span>
                      <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-400 mt-1">
                        {formatMoney(salaryRes.gross.hourly, sym)}
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                        {t("netLabel")}: <strong>{formatMoney(salaryRes.net.hourly, sym)}</strong> ·{" "}
                        {t("daily")}: {formatMoney(salaryRes.gross.daily, sym)}
                      </span>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("monthly12vs14Label")}
                      </span>
                      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {formatMoney(salaryRes.gross.monthly, sym)}
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                        13×: <strong>{formatMoney(salaryRes.gross.monthly13, sym)}</strong> · 14×:{" "}
                        <strong>{formatMoney(salaryRes.gross.monthly14, sym)}</strong>
                      </span>
                    </div>
                  </div>

                  {salaryRes.unpaidWeeks > 0 && (
                    <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap justify-between gap-2">
                      <span>
                        {t("unpaidImpactNote")} ({salaryRes.unpaidWeeks} {t("weeksShort")}):{" "}
                        <strong>-{formatMoney(salaryRes.unpaidTimeOffCost, sym)}/yr</strong>
                      </span>
                      <span>
                        {t("fullYear52Label")}:{" "}
                        <strong>{formatMoney(salaryRes.unadjustedAnnualGross, sym)}</strong>
                      </span>
                    </div>
                  )}

                  {/* Full 9-Frequency Paycheck Breakdown Table + CSV */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        {t("resultsTitle")}
                      </h3>
                      <button
                        type="button"
                        onClick={handleExportCsv}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-400 transition-colors"
                      >
                        {t("exportCsv")}
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs sm:text-sm text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 uppercase text-xs border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="px-4 py-2.5 font-semibold">{t("colFrequency")}</th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colGross")}
                            </th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colDeductions")}
                            </th>
                            <th className="px-4 py-2.5 font-semibold text-right">
                              {t("colNet")}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                          {periodRows.map((row) => (
                            <tr
                              key={row.key}
                              className={`transition-colors ${
                                row.key === period
                                  ? "bg-indigo-50/70 dark:bg-indigo-950/40 font-semibold"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                              }`}
                            >
                              <td className="px-4 py-2.5 text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                {row.label}
                              </td>
                              <td className="px-4 py-2.5 text-right text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                {formatMoney(row.gross, sym)}
                              </td>
                              <td className="px-4 py-2.5 text-right text-rose-600 dark:text-rose-400 whitespace-nowrap">
                                -{formatMoney(Math.max(0, row.gross - row.net), sym)}
                              </td>
                              <td className="px-4 py-2.5 text-right font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                {formatMoney(row.net, sym)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Multi-Country Workweek Matrix */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap justify-between items-center gap-1">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        {t("workweekMatrixTitle")}
                      </h3>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {t("workweekMatrixHint")}
                      </span>
                    </div>
                    <div className="px-4 pt-3 pb-2 border-b border-slate-100 dark:border-slate-800/80">
                      {(() => {
                        const rows = salaryRes.workweekComparison;
                        const maxRate = Math.max(...rows.map((r) => r.hourlyGross), 1);
                        const rowH = 22;
                        const svgH = rows.length * rowH + 8;
                        return (
                          <svg
                            viewBox={`0 0 520 ${svgH}`}
                            className="w-full h-auto"
                            role="img"
                            aria-label={t("workweekMatrixTitle")}
                          >
                            {rows.map((w, idx) => {
                              const y = idx * rowH + 4;
                              const barW = Math.max(8, (w.hourlyGross / maxRate) * 280);
                              return (
                                <g key={w.regionKey}>
                                  <text
                                    x={145}
                                    y={y + 12}
                                    textAnchor="end"
                                    className="fill-slate-600 dark:fill-slate-300 text-[10px] font-semibold"
                                  >
                                    {regionLabel(w.regionKey)}
                                  </text>
                                  <rect
                                    x={155}
                                    y={y + 2}
                                    width={280}
                                    height={13}
                                    rx={4}
                                    className="fill-slate-100 dark:fill-slate-800"
                                  />
                                  <rect
                                    x={155}
                                    y={y + 2}
                                    width={barW}
                                    height={13}
                                    rx={4}
                                    className={
                                      w.isCurrent
                                        ? "fill-indigo-600 dark:fill-indigo-400"
                                        : "fill-emerald-500/80 dark:fill-emerald-400/80"
                                    }
                                  />
                                  <text
                                    x={445}
                                    y={y + 12}
                                    className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold"
                                  >
                                    {formatMoney(w.hourlyGross, sym)}/h
                                  </text>
                                </g>
                              );
                            })}
                          </svg>
                        );
                      })()}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 uppercase border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="px-4 py-2 font-semibold">{t("colRegion")}</th>
                            <th className="px-4 py-2 font-semibold text-right">{t("colHrsWk")}</th>
                            <th className="px-4 py-2 font-semibold text-right">{t("colHrsMo")}</th>
                            <th className="px-4 py-2 font-semibold text-right">
                              {t("colHourlyRate")}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                          {salaryRes.workweekComparison.map((w) => (
                            <tr
                              key={w.regionKey}
                              onClick={() => setHoursPerWeek(w.hoursPerWeek)}
                              className={`cursor-pointer transition-colors ${
                                w.isCurrent
                                  ? "bg-indigo-50/70 dark:bg-indigo-950/40 font-semibold"
                                  : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                              }`}
                            >
                              <td className="px-4 py-2 text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                {regionLabel(w.regionKey)}
                              </td>
                              <td className="px-4 py-2 text-right text-slate-700 dark:text-slate-300">
                                {w.hoursPerWeek}h
                              </td>
                              <td className="px-4 py-2 text-right text-slate-600 dark:text-slate-400">
                                {w.monthlyHoursAvg.toFixed(2)}h
                              </td>
                              <td className="px-4 py-2 text-right font-semibold text-indigo-700 dark:text-indigo-400">
                                {formatMoney(w.hourlyGross, sym)}/h
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ===================== MODE 2: JOB OFFER & COMMUTE COMPARATOR ===================== */}
        {tab === "offers" && (
          <div className="p-5 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Offer A & Offer B Forms */}
              <div className="xl:col-span-6 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { id: "A", title: t("offerATitle"), val: offerA, set: setOfferA },
                  { id: "B", title: t("offerBTitle"), val: offerB, set: setOfferB },
                ].map((o) => (
                  <div
                    key={o.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-3"
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                      {o.title}
                    </h3>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                        {t("baseSalaryLabel")}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={o.val.baseAnnual}
                        onChange={(e) =>
                          o.set({ ...o.val, baseAnnual: Math.max(0, Number(e.target.value)) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                        {t("annualBonusLabel")}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={o.val.annualBonus}
                        onChange={(e) =>
                          o.set({ ...o.val, annualBonus: Math.max(0, Number(e.target.value)) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block">
                          {t("hoursPerWeek")}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={o.val.hoursPerWeek}
                          onChange={(e) =>
                            o.set({ ...o.val, hoursPerWeek: Math.max(1, Number(e.target.value)) })
                          }
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block">
                          {t("paidVacWeeksLabel")}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={o.val.paidVacationWeeks}
                          onChange={(e) =>
                            o.set({
                              ...o.val,
                              paidVacationWeeks: Math.max(0, Number(e.target.value)),
                            })
                          }
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block">
                          {t("commuteMinsLabel")}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={360}
                          step={10}
                          value={o.val.commuteMinutesPerDay}
                          onChange={(e) =>
                            o.set({
                              ...o.val,
                              commuteMinutesPerDay: Math.max(0, Number(e.target.value)),
                            })
                          }
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block">
                          {t("commuteDaysLabel")}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={7}
                          value={o.val.commuteDaysPerWeek}
                          onChange={(e) =>
                            o.set({
                              ...o.val,
                              commuteDaysPerWeek: Math.min(7, Math.max(0, Number(e.target.value))),
                            })
                          }
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                        {t("commuteCostLabel")}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={250}
                        value={o.val.annualCommuteCost}
                        onChange={(e) =>
                          o.set({
                            ...o.val,
                            annualCommuteCost: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Offer Verdict & Comparison Cards */}
              <div className="xl:col-span-6 min-w-0 space-y-4">
                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 p-5">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                    {t("offerWinnerLabel")}
                  </span>
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {offerRes.winnerByTrueHourly === "A"
                      ? t("offerAWins")
                      : offerRes.winnerByTrueHourly === "B"
                        ? t("offerBWins")
                        : t("offersTied")}
                  </div>
                  {offerRes.winnerByTrueHourly !== "tie" && (
                    <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
                      +{formatMoney(offerRes.trueHourlyDiff, sym)}/h {t("higherTrueRateNote")}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      id: "A",
                      title: t("offerATitle"),
                      m: offerRes.offerA,
                      isWin: offerRes.winnerByTrueHourly === "A",
                    },
                    {
                      id: "B",
                      title: t("offerBTitle"),
                      m: offerRes.offerB,
                      isWin: offerRes.winnerByTrueHourly === "B",
                    },
                  ].map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-4 space-y-2 ${
                        item.isWin
                          ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50/30 dark:bg-emerald-950/20"
                          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40"
                      }`}
                    >
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {item.title}
                      </span>
                      <div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                          {t("trueHourlyLabel")}
                        </span>
                        <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                          {formatMoney(item.m.trueEffectiveHourly, sym)}/h
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex justify-between">
                          <span>{t("nominalHourlyLabel")}</span>
                          <strong>{formatMoney(item.m.nominalHourly, sym)}/h</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>{t("commuteHoursYrLabel")}</span>
                          <strong className="text-rose-600 dark:text-rose-400">
                            {Math.round(item.m.annualCommuteHours)} h/yr
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span>{t("netAfterCommuteLabel")}</span>
                          <strong>{formatMoney(item.m.netAfterCommuteComp, sym, 0)}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================== MODE 3: EMPLOYEE VS FREELANCE / 1099 EQUIVALENCY ===================== */}
        {tab === "freelance" && (
          <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-5 min-w-0 space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-3.5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {t("freelanceTitle")}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {t("freelanceDesc")}
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                    {t("targetEmployeeSalary")}
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={2500}
                    value={flTargetAnnual}
                    onChange={(e) => setFlTargetAnnual(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                      {t("unbillableWeeksLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={flUnbillableWeeks}
                      onChange={(e) => setFlUnbillableWeeks(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                      {t("utilizationPctLabel")}
                    </label>
                    <input
                      type="number"
                      min={20}
                      max={100}
                      step={5}
                      value={flUtilizationPct}
                      onChange={(e) =>
                        setFlUtilizationPct(Math.min(100, Math.max(20, Number(e.target.value))))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                      {t("employerTaxPctLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={45}
                      step={0.5}
                      value={flPayrollTaxPct}
                      onChange={(e) => setFlPayrollTaxPct(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                      {t("annualBenefitsLabel")}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={flBenefits}
                      onChange={(e) => setFlBenefits(Math.max(0, Number(e.target.value)))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
                    {t("annualOverheadLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={flOverhead}
                    onChange={(e) => setFlOverhead(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="xl:col-span-7 min-w-0 space-y-5">
              {freelanceRes.status !== "ok" ? (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-6 text-center text-sm text-amber-800 dark:text-amber-200">
                  {t("invalidInputMsg")}
                </div>
              ) : (
                <>
                  <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-indigo-50 via-white to-violet-50/70 dark:from-indigo-950/50 dark:via-slate-900 dark:to-violet-950/40 p-5 sm:p-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 block">
                      {t("requiredFreelanceRateHero")}
                    </span>
                    <div className="mt-1 flex flex-wrap items-baseline gap-3">
                      <span className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                        {formatMoney(freelanceRes.requiredFreelanceHourly, sym)}/h
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-600 text-white">
                        +{freelanceRes.markupPctOverEmployee.toFixed(1)}% {t("vsEmployeeRate")}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
                      {t("dailyDayRateLabel")}:{" "}
                      <strong>{formatMoney(freelanceRes.requiredFreelanceDaily, sym)}/day</strong>{" "}
                      ({Math.round(freelanceRes.billableHoursPerYear).toLocaleString()}{" "}
                      {t("billableHoursUnit")})
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("employeeHourlyRef")}
                      </span>
                      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {formatMoney(freelanceRes.salariedHourlyEquivalent, sym)}/h
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                        {t("employerTaxCostLabel")}:{" "}
                        <strong>{formatMoney(freelanceRes.employerPayrollCost, sym, 0)}/yr</strong>
                      </span>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {t("requiredRevenueLabel")}
                      </span>
                      <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-400 mt-1">
                        {formatMoney(freelanceRes.requiredGrossRevenue, sym, 0)}/yr
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
                        {Math.round(freelanceRes.billableDaysPerYear)} {t("billableDaysUnit")}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
