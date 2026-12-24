"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  CreditCardItem,
  SingleCardMode,
  analyzeBalanceTransfer,
  buildPayoffScheduleCsv,
  solveMultiCardPayoff,
  solveSingleCardPayoff,
} from "@/lib/utils/creditCardsPayoffEngine";

interface CreditCardsPayoffViewProps {
  calcDef?: CalculatorDef;
}

type PayoffTab = "single" | "multi" | "transfer";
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
      balance: 5000,
      aprPct: 21.6,
      monthlyPayment: 150,
      targetMonths: 24,
    };
  }
  if (locale === "fr") {
    return {
      currency: "EUR" as CurrencyCode,
      balance: 4500,
      aprPct: 19.8,
      monthlyPayment: 150,
      targetMonths: 24,
    };
  }
  if (locale === "de") {
    return {
      currency: "EUR" as CurrencyCode,
      balance: 4500,
      aprPct: 18.0,
      monthlyPayment: 150,
      targetMonths: 24,
    };
  }
  return {
    currency: "USD" as CurrencyCode,
    balance: 5000,
    aprPct: 21.99,
    monthlyPayment: 175,
    targetMonths: 24,
  };
}

function defaultCardsForLocale(locale: string): CreditCardItem[] {
  const prefix = locale === "es" ? "Tarjeta" : locale === "fr" ? "Carte" : locale === "de" ? "Karte" : "Card";
  return [
    { id: "c1", name: `${prefix} A`, balance: 4200, aprPct: 24.99, minPayment: 110 },
    { id: "c2", name: `${prefix} B`, balance: 1400, aprPct: 19.99, minPayment: 45 },
    { id: "c3", name: `${prefix} C`, balance: 2800, aprPct: 15.99, minPayment: 75 },
  ];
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

function formatCompactMoney(val: number, symbol: string): string {
  if (!Number.isFinite(val)) return `${symbol}0`;
  const abs = Math.abs(val);
  const sign = val < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(1)}k`;
  return `${sign}${symbol}${Math.round(abs)}`;
}

export function CreditCardsPayoffView(_props: CreditCardsPayoffViewProps) {
  const t = useTranslations("CreditCardsPayoff");
  const locale = useLocale();
  const defaults = useMemo(() => defaultPresetForLocale(locale), [locale]);

  const [tab, setTab] = useState<PayoffTab>("single");
  const [currency, setCurrency] = useState<CurrencyCode>(defaults.currency);

  // Mode 1: Single Card
  const [balance, setBalance] = useState<number>(defaults.balance);
  const [aprPct, setAprPct] = useState<number>(defaults.aprPct);
  const [singleMode, setSingleMode] = useState<SingleCardMode>("fixedPayment");
  const [monthlyPayment, setMonthlyPayment] = useState<number>(defaults.monthlyPayment);
  const [extraMonthly, setExtraMonthly] = useState<number>(0);
  const [targetMonths, setTargetMonths] = useState<number>(defaults.targetMonths);
  const [showAllMonths, setShowAllMonths] = useState<boolean>(false);

  // Mode 2: Multi-Card Avalanche vs. Snowball
  const [cards, setCards] = useState<CreditCardItem[]>(() => defaultCardsForLocale(locale));
  const [extraBudget, setExtraBudget] = useState<number>(150);

  // Mode 3: 0% Balance Transfer & Refi
  const [transferFeePct, setTransferFeePct] = useState<number>(3.0);
  const [promoMonths, setPromoMonths] = useState<number>(18);
  const [promoAprPct, setPromoAprPct] = useState<number>(0);
  const [postPromoAprPct, setPostPromoAprPct] = useState<number>(22.99);
  const [refiAprPct, setRefiAprPct] = useState<number>(9.5);
  const [refiFeePct, setRefiFeePct] = useState<number>(0);

  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // URL Query Hydration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qMode = params.get("mode");
    if (qMode === "single" || qMode === "multi" || qMode === "transfer") setTab(qMode);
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
    const qBal = num("balance");
    if (qBal !== null && qBal >= 0) setBalance(qBal);
    const qApr = num("apr");
    if (qApr !== null && qApr >= 0 && qApr <= 100) setAprPct(qApr);
    const qPay = num("payment");
    if (qPay !== null && qPay >= 0) setMonthlyPayment(qPay);
    const qExtra = num("extra");
    if (qExtra !== null && qExtra >= 0) setExtraMonthly(qExtra);
    const qMonths = num("months");
    if (qMonths !== null && qMonths >= 1 && qMonths <= 600) {
      setTargetMonths(Math.round(qMonths));
    }
    const qGoal = params.get("goal");
    if (qGoal === "fixedPayment" || qGoal === "targetMonths") setSingleMode(qGoal);
  }, []);

  const symbol = CURRENCY_META[currency].symbol;

  const singleResult = useMemo(
    () =>
      solveSingleCardPayoff({
        balance,
        aprPct,
        mode: singleMode,
        monthlyPayment,
        targetMonths,
        extraMonthly,
      }),
    [balance, aprPct, singleMode, monthlyPayment, targetMonths, extraMonthly]
  );

  const multiResult = useMemo(
    () => solveMultiCardPayoff(cards, extraBudget),
    [cards, extraBudget]
  );

  const transferResult = useMemo(
    () =>
      analyzeBalanceTransfer({
        balance,
        currentAprPct: aprPct,
        monthlyPayment: monthlyPayment + extraMonthly,
        transferFeePct,
        promoMonths,
        promoAprPct,
        postPromoAprPct,
        refiAprPct,
        refiFeePct,
      }),
    [
      balance,
      aprPct,
      monthlyPayment,
      extraMonthly,
      transferFeePct,
      promoMonths,
      promoAprPct,
      postPromoAprPct,
      refiAprPct,
      refiFeePct,
    ]
  );

  const applyPreset = (region: "us" | "es" | "fr" | "de") => {
    setExtraMonthly(0);
    setSingleMode("fixedPayment");
    if (region === "us") {
      setCurrency("USD");
      setBalance(5000);
      setAprPct(21.99);
      setMonthlyPayment(175);
      setTargetMonths(24);
    } else if (region === "es") {
      setCurrency("EUR");
      setBalance(5000);
      setAprPct(21.6);
      setMonthlyPayment(150);
      setTargetMonths(24);
    } else if (region === "fr") {
      setCurrency("EUR");
      setBalance(4500);
      setAprPct(19.8);
      setMonthlyPayment(150);
      setTargetMonths(24);
    } else {
      setCurrency("EUR");
      setBalance(4500);
      setAprPct(18.0);
      setMonthlyPayment(150);
      setTargetMonths(24);
    }
  };

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", tab);
    url.searchParams.set("currency", currency);
    url.searchParams.set("balance", String(balance));
    url.searchParams.set("apr", String(aprPct));
    url.searchParams.set("goal", singleMode);
    url.searchParams.set("payment", String(monthlyPayment));
    if (extraMonthly > 0) url.searchParams.set("extra", String(extraMonthly));
    else url.searchParams.delete("extra");
    url.searchParams.set("months", String(targetMonths));
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleExportCsv = () => {
    if (singleResult.schedule.length === 0) return;
    const csv = buildPayoffScheduleCsv(singleResult.schedule, {
      month: t("colMonth"),
      payment: t("colPayment"),
      principal: t("colPrincipal"),
      interest: t("colInterest"),
      cumulativeInterest: t("colCumInterest"),
      remainingBalance: t("colBalance"),
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "credit-card-payoff-schedule.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  };

  const handleReset = () => {
    const def = defaultPresetForLocale(locale);
    setCurrency(def.currency);
    setBalance(def.balance);
    setAprPct(def.aprPct);
    setSingleMode("fixedPayment");
    setMonthlyPayment(def.monthlyPayment);
    setExtraMonthly(0);
    setTargetMonths(def.targetMonths);
    setCards(defaultCardsForLocale(locale));
    setExtraBudget(150);
    setTransferFeePct(3.0);
    setPromoMonths(18);
    setPromoAprPct(0);
    setPostPromoAprPct(22.99);
    setRefiAprPct(9.5);
    setRefiFeePct(0);
  };

  const updateCard = (id: string, patch: Partial<CreditCardItem>) => {
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const addCard = () => {
    if (cards.length >= 8) return;
    const prefix = locale === "es" ? "Tarjeta" : locale === "fr" ? "Carte" : locale === "de" ? "Karte" : "Card";
    setCards((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        name: `${prefix} ${prev.length + 1}`,
        balance: 2000,
        aprPct: 21.99,
        minPayment: 60,
      },
    ]);
  };

  const removeCard = (id: string) => {
    if (cards.length <= 1) return;
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  // --- SVG Single-Card Balance & Cumulative Interest Chart ---
  const singleChartSvg = useMemo(() => {
    const rows = singleResult.schedule;
    const W = 560;
    const H = 220;
    const padL = 58;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const points = [
      { month: 0, balance: singleResult.balance, cumInterest: 0 },
      ...rows.map((r) => ({
        month: r.month,
        balance: r.remainingBalance,
        cumInterest: r.cumulativeInterest,
      })),
    ];

    const maxMonth = Math.max(1, points[points.length - 1]?.month ?? 1);
    const maxY = Math.max(
      1,
      ...points.map((p) => Math.max(p.balance, p.cumInterest))
    );

    const xFor = (m: number) => padL + (m / maxMonth) * plotW;
    const yFor = (val: number) => padT + plotH - (val / maxY) * plotH;

    const balPts = points.map((p) => `${xFor(p.month).toFixed(1)},${yFor(p.balance).toFixed(1)}`).join(" ");
    const intPts = points.map((p) => `${xFor(p.month).toFixed(1)},${yFor(p.cumInterest).toFixed(1)}`).join(" ");
    const balArea = `${padL},${padT + plotH} ${balPts} ${xFor(maxMonth).toFixed(1)},${padT + plotH}`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: padT + plotH - f * plotH,
      label: formatCompactMoney(maxY * f, symbol),
    }));

    const xStep = maxMonth <= 12 ? 3 : maxMonth <= 36 ? 6 : maxMonth <= 84 ? 12 : 24;
    const xTicks: number[] = [];
    for (let m = 0; m <= maxMonth; m += xStep) xTicks.push(m);
    if (xTicks[xTicks.length - 1] !== maxMonth) xTicks.push(maxMonth);

    return { W, H, padL, padR, padT, padB, balPts, intPts, balArea, yTicks, xTicks, xFor };
  }, [singleResult.balance, singleResult.schedule, symbol]);

  // --- SVG Multi-Card Avalanche vs. Snowball Trajectory ---
  const multiChartSvg = useMemo(() => {
    const aPts = multiResult.avalanche.timeline;
    const sPts = multiResult.snowball.timeline;
    const W = 560;
    const H = 210;
    const padL = 58;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxMonth = Math.max(
      1,
      aPts[aPts.length - 1]?.month ?? 1,
      sPts[sPts.length - 1]?.month ?? 1
    );
    const maxY = Math.max(1, multiResult.totalStartingBalance);
    const xFor = (m: number) => padL + (m / maxMonth) * plotW;
    const yFor = (val: number) => padT + plotH - (val / maxY) * plotH;

    const lineA = aPts.map((p) => `${xFor(p.month).toFixed(1)},${yFor(p.totalBalance).toFixed(1)}`).join(" ");
    const lineS = sPts.map((p) => `${xFor(p.month).toFixed(1)},${yFor(p.totalBalance).toFixed(1)}`).join(" ");

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: padT + plotH - f * plotH,
      label: formatCompactMoney(maxY * f, symbol),
    }));
    const xStep = maxMonth <= 12 ? 3 : maxMonth <= 36 ? 6 : maxMonth <= 84 ? 12 : 24;
    const xTicks: number[] = [];
    for (let m = 0; m <= maxMonth; m += xStep) xTicks.push(m);
    if (xTicks[xTicks.length - 1] !== maxMonth) xTicks.push(maxMonth);

    return { W, H, padL, padR, lineA, lineS, yTicks, xTicks, xFor };
  }, [multiResult, symbol]);

  const visibleSchedule = showAllMonths
    ? singleResult.schedule
    : singleResult.schedule.slice(0, 12);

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
                { id: "single", label: t("modeSingle") },
                { id: "multi", label: t("modeMulti") },
                { id: "transfer", label: t("modeTransfer") },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors ${
                  tab === item.id
                    ? "bg-rose-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Currency & Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="cc-currency-select">
              {t("currencyLabel")}
            </label>
            <select
              id="cc-currency-select"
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
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-rose-500 transition-colors"
            >
              {copiedLink ? t("linkCopied") : t("copyShareLink")}
            </button>

            {tab === "single" && singleResult.schedule.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                {t("exportCsv")}
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {t("resetDefaults")}
            </button>
          </div>
        </div>

        {/* Regional Presets Row */}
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
              className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-rose-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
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
          {tab === "single" && (
            <>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t("singleHeading")}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("balanceLabel")} ({symbol.trim()})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={balance}
                    onChange={(e) => setBalance(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("aprLabel")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.1}
                    value={aprPct}
                    onChange={(e) =>
                      setAprPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Calculation Goal Toggle */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("calcGoalLabel")}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSingleMode("fixedPayment")}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-colors ${
                      singleMode === "fixedPayment"
                        ? "bg-rose-600 text-white border-rose-600"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {t("goalFixedPayment")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSingleMode("targetMonths")}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-colors ${
                      singleMode === "targetMonths"
                        ? "bg-rose-600 text-white border-rose-600"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {t("goalTargetMonths")}
                  </button>
                </div>
              </div>

              {singleMode === "fixedPayment" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("monthlyPaymentLabel")} ({symbol.trim()})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={10}
                      value={monthlyPayment}
                      onChange={(e) => setMonthlyPayment(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("extraMonthlyLabel")} ({symbol.trim()})
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={25}
                      value={extraMonthly}
                      onChange={(e) => setExtraMonthly(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              ) : (
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("targetMonthsLabel")} ({targetMonths} {t("monthsUnit")})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={600}
                    step={1}
                    value={targetMonths}
                    onChange={(e) =>
                      setTargetMonths(
                        Math.max(1, Math.min(600, Math.round(Number(e.target.value) || 1)))
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                  <input
                    type="range"
                    min={3}
                    max={84}
                    value={Math.min(84, Math.max(3, targetMonths))}
                    onChange={(e) => setTargetMonths(Number(e.target.value))}
                    aria-label={t("targetMonthsLabel")}
                    className="w-full mt-2 accent-rose-600"
                  />
                </div>
              )}

              {/* Live Rate & Month-1 Diagnostics */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 p-3.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex justify-between">
                  <span>{t("firstMonthInterestNote")}</span>
                  <span className="font-bold text-rose-600 dark:text-rose-400">
                    {formatMoney(singleResult.firstMonthInterest, symbol)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t("dailyInterestBadge")}</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {formatMoney(singleResult.dailyInterestDay1, symbol)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t("earBadge")}</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {singleResult.earPct.toFixed(2)}%
                  </span>
                </div>
              </div>
            </>
          )}

          {tab === "multi" && (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {t("multiHeading")}
                </h2>
                <button
                  type="button"
                  onClick={addCard}
                  disabled={cards.length >= 8}
                  className="rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-40 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                >
                  {t("addCardBtn")}
                </button>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t("extraBudgetLabel")} ({symbol.trim()})
                </label>
                <input
                  type="number"
                  min={0}
                  step={25}
                  value={extraBudget}
                  onChange={(e) => setExtraBudget(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-3">
                {cards.map((card) => (
                  <div
                    key={card.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={card.name}
                        onChange={(e) => updateCard(card.id, { name: e.target.value })}
                        aria-label={t("cardNameLabel")}
                        className="font-bold text-xs sm:text-sm bg-transparent border-b border-transparent focus:border-rose-500 outline-none text-slate-900 dark:text-white w-full"
                      />
                      {cards.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeCard(card.id)}
                          aria-label={t("removeCardAria")}
                          className="text-rose-600 dark:text-rose-400 text-sm font-bold px-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded"
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="min-w-0">
                        <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                          {t("balanceLabel")}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={card.balance}
                          onChange={(e) =>
                            updateCard(card.id, { balance: Math.max(0, Number(e.target.value) || 0) })
                          }
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="min-w-0">
                        <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                          {t("aprLabel")} (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={0.1}
                          value={card.aprPct}
                          onChange={(e) =>
                            updateCard(card.id, {
                              aprPct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                            })
                          }
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="min-w-0">
                        <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                          {t("minPaymentLabel")}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={card.minPayment}
                          onChange={(e) =>
                            updateCard(card.id, {
                              minPayment: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "transfer" && (
            <>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t("transferHeading")}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="min-w-0">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("balanceLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={balance}
                    onChange={(e) => setBalance(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("aprLabel")} (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.1}
                    value={aprPct}
                    onChange={(e) =>
                      setAprPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                    }
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t("monthlyPaymentLabel")}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={monthlyPayment}
                    onChange={(e) => setMonthlyPayment(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Balance Transfer Card Settings */}
              <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-3.5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  {t("transferOfferTitle")}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("transferFeeLabel")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      step={0.5}
                      value={transferFeePct}
                      onChange={(e) => setTransferFeePct(Math.max(0, Math.min(20, Number(e.target.value) || 0)))}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("promoMonthsLabel")}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={promoMonths}
                      onChange={(e) => setPromoMonths(Math.max(1, Math.min(60, Math.round(Number(e.target.value) || 1))))}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("promoAprLabel")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={promoAprPct}
                      onChange={(e) => setPromoAprPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("postPromoAprLabel")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={postPromoAprPct}
                      onChange={(e) => setPostPromoAprPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Personal Loan Refi Settings */}
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {t("refiOfferTitle")}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("refiAprLabel")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={refiAprPct}
                      onChange={(e) => setRefiAprPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {t("refiFeeLabel")} (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      step={0.5}
                      value={refiFeePct}
                      onChange={(e) => setRefiFeePct(Math.max(0, Math.min(20, Number(e.target.value) || 0)))}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {tab === "single" && (
            <>
              {singleResult.status === "payment_too_low" ? (
                <div className="rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-5 space-y-2">
                  <h3 className="text-sm font-bold text-rose-800 dark:text-rose-300">
                    {t("errorTitle")}
                  </h3>
                  <p className="text-sm text-rose-700 dark:text-rose-200">
                    {t("errorPaymentTooLow", {
                      minPayment: formatMoney(singleResult.firstMonthInterest + 1, symbol),
                    })}
                  </p>
                </div>
              ) : (
                <>
                  {singleResult.status === "exceeds_cap" && (
                    <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                      {t("errorExceedsCap", {
                        remaining: formatMoney(singleResult.remainingBalanceAtCap, symbol),
                      })}
                    </div>
                  )}

                  {/* 2x2 Hero KPIs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-gradient-to-br from-rose-50 to-white dark:from-rose-950/30 dark:to-slate-900 p-4 shadow-sm">
                      <div className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                        {singleMode === "fixedPayment"
                          ? t("kpiPayoffTime")
                          : t("kpiRequiredPayment")}
                      </div>
                      <div className="mt-1 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white break-words">
                        {singleMode === "fixedPayment"
                          ? t("timeFormat", {
                              years: singleResult.yearsWhole,
                              months: singleResult.monthsRemainder,
                            })
                          : formatMoney(singleResult.monthlyPaymentUsed, symbol)}
                      </div>
                      <div className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                        {t("kpiTotalMonthsNote", { months: singleResult.months })}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/20 dark:to-slate-900 p-4 shadow-sm">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                        {t("kpiTotalInterest")}
                      </div>
                      <div className="mt-1 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white break-words">
                        {formatMoney(singleResult.totalInterest, symbol)}
                      </div>
                      <div className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                        {t("kpiInterestRatioNote", {
                          pct: singleResult.interestToPrincipalPct.toFixed(1),
                        })}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {t("kpiTotalPaid")}
                      </div>
                      <div className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white break-words">
                        {formatMoney(singleResult.totalPaid, symbol)}
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {t("kpiPrincipalNote", {
                          principal: formatMoney(singleResult.balance, symbol),
                        })}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {t("kpiFirstMonthSplit")}
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                        <div
                          className="h-full bg-emerald-500"
                          style={{ width: `${Math.min(100, Math.max(0, singleResult.principalSharePct))}%` }}
                        />
                        <div
                          className="h-full bg-rose-500"
                          style={{ width: `${Math.min(100, Math.max(0, singleResult.interestSharePct))}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] font-semibold">
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {t("colPrincipal")}: {singleResult.principalSharePct.toFixed(1)}%
                        </span>
                        <span className="text-rose-600 dark:text-rose-400">
                          {t("colInterest")}: {singleResult.interestSharePct.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Inline SVG Payoff Trajectory */}
                  {singleResult.schedule.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {t("chartPayoffTitle")}
                        </h3>
                        <div className="flex items-center gap-3 text-[11px] font-semibold">
                          <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                            {t("legendBalance")}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                            {t("legendCumInterest")}
                          </span>
                        </div>
                      </div>
                      <div className="w-full overflow-x-auto">
                        <svg
                          viewBox={`0 0 ${singleChartSvg.W} ${singleChartSvg.H}`}
                          className="w-full h-auto min-w-[320px]"
                          role="img"
                          aria-label={t("chartPayoffTitle")}
                        >
                          <defs>
                            <linearGradient id="ccBalGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#e11d48" stopOpacity="0.22" />
                              <stop offset="100%" stopColor="#e11d48" stopOpacity="0.02" />
                            </linearGradient>
                          </defs>
                          {singleChartSvg.yTicks.map((tick, idx) => (
                            <g key={idx}>
                              <line
                                x1={singleChartSvg.padL}
                                y1={tick.y}
                                x2={singleChartSvg.W - singleChartSvg.padR}
                                y2={tick.y}
                                stroke="currentColor"
                                className="text-slate-200 dark:text-slate-800"
                                strokeDasharray="3 3"
                              />
                              <text
                                x={singleChartSvg.padL - 8}
                                y={tick.y + 3}
                                textAnchor="end"
                                className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                              >
                                {tick.label}
                              </text>
                            </g>
                          ))}
                          <polygon points={singleChartSvg.balArea} fill="url(#ccBalGrad)" />
                          <polyline
                            fill="none"
                            stroke="#e11d48"
                            strokeWidth="2.6"
                            points={singleChartSvg.balPts}
                          />
                          <polyline
                            fill="none"
                            stroke="#f59e0b"
                            strokeWidth="2.2"
                            strokeDasharray="5 3"
                            points={singleChartSvg.intPts}
                          />
                          {singleChartSvg.xTicks.map((m) => (
                            <text
                              key={m}
                              x={singleChartSvg.xFor(m)}
                              y={singleChartSvg.H - 8}
                              textAnchor="middle"
                              className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                            >
                              {t("axisMonth", { month: m })}
                            </text>
                          ))}
                        </svg>
                      </div>
                    </div>
                  )}

                  {/* Extra Payment Boost Sensitivity Table */}
                  {singleResult.boostComparisons.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2.5">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {t("boostTitle")}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {t("boostSubtitle")}
                        </p>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                              <th className="py-1.5 text-left font-semibold">{t("colExtra")}</th>
                              <th className="py-1.5 text-right font-semibold">{t("colNewPayment")}</th>
                              <th className="py-1.5 text-right font-semibold">{t("colNewTime")}</th>
                              <th className="py-1.5 text-right font-semibold">{t("colInterestSaved")}</th>
                              <th className="py-1.5 text-right font-semibold">{t("colMonthsSaved")}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {singleResult.boostComparisons.map((row) => (
                              <tr key={row.extraMonthly}>
                                <td className="py-1.5 font-bold text-slate-800 dark:text-slate-200">
                                  +{formatMoney(row.extraMonthly, symbol, 0)}
                                </td>
                                <td className="py-1.5 text-right text-slate-700 dark:text-slate-300">
                                  {formatMoney(row.totalMonthlyPayment, symbol, 0)}
                                </td>
                                <td className="py-1.5 text-right font-semibold text-slate-800 dark:text-slate-200">
                                  {row.months} {t("monthsUnit")}
                                </td>
                                <td className="py-1.5 text-right font-bold text-emerald-700 dark:text-emerald-400">
                                  {formatMoney(row.interestSaved, symbol)}
                                </td>
                                <td className="py-1.5 text-right font-semibold text-blue-700 dark:text-blue-400">
                                  -{row.monthsSaved} {t("monthsUnit")}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {tab === "multi" && (
            <div className="space-y-4">
              {/* Portfolio Summary Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
                  <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("multiTotalDebt")}
                  </div>
                  <div className="mt-1 text-lg font-black text-slate-900 dark:text-white">
                    {formatMoney(multiResult.totalStartingBalance, symbol)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
                  <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("multiWeightedApr")}
                  </div>
                  <div className="mt-1 text-lg font-black text-rose-600 dark:text-rose-400">
                    {multiResult.weightedAvgAprPct.toFixed(2)}%
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
                  <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("multiMonthlyBudget")}
                  </div>
                  <div className="mt-1 text-lg font-black text-emerald-700 dark:text-emerald-400">
                    {formatMoney(multiResult.totalMonthlyBudget, symbol)}
                  </div>
                </div>
              </div>

              {!multiResult.avalanche.isPossible ? (
                <div className="rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-5 text-sm font-semibold text-rose-700 dark:text-rose-200">
                  {t("multiBudgetTooLow", {
                    minInterest: formatMoney(multiResult.initialMonthlyInterest + 1, symbol),
                  })}
                </div>
              ) : (
                <>
                  {/* Avalanche vs. Snowball Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-1.5">
                      <div className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">
                        {t("avalancheTitle")}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        {t("avalancheDesc")}
                      </p>
                      <div className="text-2xl font-black text-slate-900 dark:text-white">
                        {t("timeFormat", {
                          years: multiResult.avalanche.yearsWhole,
                          months: multiResult.avalanche.monthsRemainder,
                        })}
                      </div>
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {t("kpiTotalInterest")}: {formatMoney(multiResult.avalanche.totalInterest, symbol)}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-4 space-y-1.5">
                      <div className="text-xs font-bold uppercase text-blue-700 dark:text-blue-400">
                        {t("snowballTitle")}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        {t("snowballDesc")}
                      </p>
                      <div className="text-2xl font-black text-slate-900 dark:text-white">
                        {t("timeFormat", {
                          years: multiResult.snowball.yearsWhole,
                          months: multiResult.snowball.monthsRemainder,
                        })}
                      </div>
                      <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                        {t("kpiTotalInterest")}: {formatMoney(multiResult.snowball.totalInterest, symbol)}
                      </div>
                    </div>
                  </div>

                  {/* Advantage Banner */}
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-3.5 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {t("avalancheSavingsBanner", {
                      saved: formatMoney(Math.max(0, multiResult.interestSavedByAvalanche), symbol),
                      months: Math.max(0, multiResult.monthsSavedByAvalanche),
                    })}
                  </div>

                  {/* Dual Strategy SVG Chart */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {t("multiChartTitle")}
                      </h3>
                      <div className="flex items-center gap-3 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                          {t("avalancheTitle")}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                          <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                          {t("snowballTitle")}
                        </span>
                      </div>
                    </div>
                    <div className="w-full overflow-x-auto">
                      <svg
                        viewBox={`0 0 ${multiChartSvg.W} ${multiChartSvg.H}`}
                        className="w-full h-auto min-w-[320px]"
                        role="img"
                        aria-label={t("multiChartTitle")}
                      >
                        {multiChartSvg.yTicks.map((tick, idx) => (
                          <g key={idx}>
                            <line
                              x1={multiChartSvg.padL}
                              y1={tick.y}
                              x2={multiChartSvg.W - multiChartSvg.padR}
                              y2={tick.y}
                              stroke="currentColor"
                              className="text-slate-200 dark:text-slate-800"
                              strokeDasharray="3 3"
                            />
                            <text
                              x={multiChartSvg.padL - 8}
                              y={tick.y + 3}
                              textAnchor="end"
                              className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                            >
                              {tick.label}
                            </text>
                          </g>
                        ))}
                        <polyline
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="2.4"
                          strokeDasharray="5 3"
                          points={multiChartSvg.lineS}
                        />
                        <polyline
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="2.6"
                          points={multiChartSvg.lineA}
                        />
                        {multiChartSvg.xTicks.map((m) => (
                          <text
                            key={m}
                            x={multiChartSvg.xFor(m)}
                            y={multiChartSvg.H - 8}
                            textAnchor="middle"
                            className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                          >
                            {t("axisMonth", { month: m })}
                          </text>
                        ))}
                      </svg>
                    </div>
                  </div>

                  {/* Avalanche Payoff Milestones */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2.5">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t("milestonesTitle")}
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                            <th className="py-1.5 text-left font-semibold">{t("colCard")}</th>
                            <th className="py-1.5 text-right font-semibold">{t("colApr")}</th>
                            <th className="py-1.5 text-right font-semibold">{t("colPayoffMonth")}</th>
                            <th className="py-1.5 text-right font-semibold">{t("colCardInterest")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {multiResult.avalanche.milestones.map((m) => (
                            <tr key={m.id}>
                              <td className="py-1.5 font-bold text-slate-800 dark:text-slate-200">
                                {m.name}
                              </td>
                              <td className="py-1.5 text-right text-rose-600 dark:text-rose-400 font-semibold">
                                {m.aprPct.toFixed(2)}%
                              </td>
                              <td className="py-1.5 text-right font-semibold text-slate-800 dark:text-slate-200">
                                {t("axisMonth", { month: m.payoffMonth })}
                              </td>
                              <td className="py-1.5 text-right text-slate-700 dark:text-slate-300">
                                {formatMoney(m.interestPaid, symbol)}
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
          )}

          {tab === "transfer" && (
            <div className="space-y-4">
              {/* 3-Way Comparison Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5">
                  <div className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                    {t("optionCurrentCard")}
                  </div>
                  <div className="text-xl font-black text-slate-900 dark:text-white">
                    {transferResult.currentCard.status === "ok"
                      ? formatMoney(transferResult.currentCard.totalInterest, symbol)
                      : "—"}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {transferResult.currentCard.status === "ok"
                      ? `${transferResult.currentCard.months} ${t("monthsUnit")}`
                      : t("errorTitle")}
                  </div>
                </div>

                <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-4 space-y-1.5">
                  <div className="text-xs font-bold uppercase text-blue-700 dark:text-blue-400">
                    {t("optionBalanceTransfer")}
                  </div>
                  <div className="text-xl font-black text-slate-900 dark:text-white">
                    {transferResult.transferOption.isPossible
                      ? formatMoney(transferResult.transferOption.totalCost, symbol)
                      : "—"}
                  </div>
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {transferResult.transferOption.isPossible
                      ? `${t("btNetSavingsLabel")}: ${formatMoney(
                          transferResult.transferOption.netSavingsVsCurrent,
                          symbol
                        )}`
                      : t("errorTitle")}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    {transferResult.transferOption.months} {t("monthsUnit")}
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-1.5">
                  <div className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">
                    {t("optionPersonalLoan")}
                  </div>
                  <div className="text-xl font-black text-slate-900 dark:text-white">
                    {transferResult.refiOption.isPossible
                      ? formatMoney(transferResult.refiOption.totalCost, symbol)
                      : "—"}
                  </div>
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {transferResult.refiOption.isPossible
                      ? `${t("btNetSavingsLabel")}: ${formatMoney(
                          transferResult.refiOption.netSavingsVsCurrent,
                          symbol
                        )}`
                      : t("errorTitle")}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    {transferResult.refiOption.months} {t("monthsUnit")}
                  </div>
                </div>
              </div>

              {/* Balance Transfer Deep Breakdown */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t("btBreakdownTitle")}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <span className="text-slate-600 dark:text-slate-300">{t("btFeeCostLabel")}</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatMoney(transferResult.transferOption.transferFeeCost, symbol)}
                    </span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <span className="text-slate-600 dark:text-slate-300">
                      {t("btPromoEndBalanceLabel")}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatMoney(transferResult.transferOption.balanceAtPromoEnd, symbol)}
                    </span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <span className="text-slate-600 dark:text-slate-300">{t("btBreakevenLabel")}</span>
                    <span className="font-bold text-blue-700 dark:text-blue-400">
                      {transferResult.transferOption.breakevenMonth !== null
                        ? t("axisMonth", { month: transferResult.transferOption.breakevenMonth })
                        : t("btNoBreakeven")}
                    </span>
                  </div>
                  <div className="flex justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <span className="text-slate-600 dark:text-slate-300">{t("btPromoStatusLabel")}</span>
                    <span
                      className={`font-bold ${
                        transferResult.transferOption.paidOffWithinPromo
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-amber-700 dark:text-amber-400"
                      }`}
                    >
                      {transferResult.transferOption.paidOffWithinPromo
                        ? t("btPaidInPromoYes")
                        : t("btPaidInPromoNo")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Full Monthly Amortization Table (Mode 1) */}
      {tab === "single" && singleResult.schedule.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {t("scheduleTitle")}
            </h3>
            {singleResult.schedule.length > 12 && (
              <button
                type="button"
                onClick={() => setShowAllMonths((v) => !v)}
                className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline"
              >
                {showAllMonths
                  ? t("showLessMonths")
                  : t("showAllMonths", { count: singleResult.schedule.length })}
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold">{t("colMonth")}</th>
                  <th className="py-2 px-3 text-right font-semibold">{t("colPayment")}</th>
                  <th className="py-2 px-3 text-right font-semibold">{t("colPrincipal")}</th>
                  <th className="py-2 px-3 text-right font-semibold">{t("colInterest")}</th>
                  <th className="py-2 px-3 text-right font-semibold">{t("colCumInterest")}</th>
                  <th className="py-2 pl-3 text-right font-semibold">{t("colBalance")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visibleSchedule.map((row) => (
                  <tr
                    key={row.month}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2 pr-3 font-bold text-slate-800 dark:text-slate-200">
                      {row.month}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-700 dark:text-slate-200">
                      {formatMoney(row.payment, symbol)}
                    </td>
                    <td className="py-2 px-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                      {formatMoney(row.principal, symbol)}
                    </td>
                    <td className="py-2 px-3 text-right text-rose-600 dark:text-rose-400">
                      {formatMoney(row.interest, symbol)}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-600 dark:text-slate-300">
                      {formatMoney(row.cumulativeInterest, symbol)}
                    </td>
                    <td className="py-2 pl-3 text-right font-bold text-slate-900 dark:text-white">
                      {formatMoney(row.remainingBalance, symbol)}
                    </td>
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
