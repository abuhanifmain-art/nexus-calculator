"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalculatorDef } from "@/lib/types";
import { useLocale, useTranslations } from "next-intl";
import {
  DEFAULT_GROSS_MARGIN_INPUT,
  DEFAULT_LADDER_INPUT,
  DEFAULT_UNIT_ECON_INPUT,
  MarginSolveBy,
  buildPriceLadderCsv,
  buildUnitEconomicsCsv,
  solveGrossMargin,
  solveMarginMarkupLadder,
  solveUnitEconomics,
} from "@/lib/utils/marginEngine";

interface MarginCalculatorViewProps {
  calcDef?: CalculatorDef;
}

type MarginTab = "gross" | "unit" | "ladder";
type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD";

const CURRENCY_META: Record<CurrencyCode, { symbol: string }> = {
  USD: { symbol: "$" },
  EUR: { symbol: "€" },
  GBP: { symbol: "£" },
  CAD: { symbol: "C$" },
};

function defaultCurrencyForLocale(locale: string): CurrencyCode {
  if (locale === "es" || locale === "fr" || locale === "de") return "EUR";
  return "USD";
}

function defaultVatForLocale(locale: string): number {
  if (locale === "de") return 19;
  if (locale === "fr") return 20;
  if (locale === "es") return 21;
  return 0;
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

function formatPct(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return "0.00%";
  return `${val.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function MarginCalculatorView({ calcDef }: MarginCalculatorViewProps) {
  const t = useTranslations("MarginCalculator");
  const locale = useLocale();

  const [tab, setTab] = useState<MarginTab>("gross");
  const [currency, setCurrency] = useState<CurrencyCode>(() => defaultCurrencyForLocale(locale));

  // Mode 1: 3-Way Gross Margin / Markup / Price Solver + VAT
  const [solveBy, setSolveBy] = useState<MarginSolveBy>(DEFAULT_GROSS_MARGIN_INPUT.solveBy);
  const [cost, setCost] = useState<number>(DEFAULT_GROSS_MARGIN_INPUT.cost);
  const [sellingPrice, setSellingPrice] = useState<number>(DEFAULT_GROSS_MARGIN_INPUT.sellingPrice);
  const [targetMarginPct, setTargetMarginPct] = useState<number>(
    DEFAULT_GROSS_MARGIN_INPUT.targetMarginPct,
  );
  const [targetMarkupPct, setTargetMarkupPct] = useState<number>(
    DEFAULT_GROSS_MARGIN_INPUT.targetMarkupPct,
  );
  const [vatRatePct, setVatRatePct] = useState<number>(() => defaultVatForLocale(locale));
  const [priceIncludesVat, setPriceIncludesVat] = useState<boolean>(
    () => defaultVatForLocale(locale) > 0,
  );

  // Mode 2: E-Commerce / SaaS Unit Economics & Net Profit Margin
  const [uePrice, setUePrice] = useState<number>(DEFAULT_UNIT_ECON_INPUT.sellingPriceNet);
  const [ueCost, setUeCost] = useState<number>(DEFAULT_UNIT_ECON_INPUT.productCost);
  const [ueFeePct, setUeFeePct] = useState<number>(DEFAULT_UNIT_ECON_INPUT.platformFeePct);
  const [ueFulfillment, setUeFulfillment] = useState<number>(
    DEFAULT_UNIT_ECON_INPUT.fulfillmentAndShipping,
  );
  const [ueAdSpend, setUeAdSpend] = useState<number>(DEFAULT_UNIT_ECON_INPUT.adSpendPerUnit);
  const [ueFixedOpex, setUeFixedOpex] = useState<number>(DEFAULT_UNIT_ECON_INPUT.monthlyFixedOpex);
  const [ueUnits, setUeUnits] = useState<number>(DEFAULT_UNIT_ECON_INPUT.monthlyUnits);

  // Mode 3: Margin <-> Markup Converter & Wholesale Price Ladder
  const [ladderDir, setLadderDir] = useState<"margin_to_markup" | "markup_to_margin">(
    DEFAULT_LADDER_INPUT.direction,
  );
  const [ladderPct, setLadderPct] = useState<number>(DEFAULT_LADDER_INPUT.inputPct);
  const [ladderCost, setLadderCost] = useState<number>(DEFAULT_LADDER_INPUT.baseCost);
  const [ladderVat, setLadderVat] = useState<number>(() => defaultVatForLocale(locale));

  // URL query parameter hydration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qTab = params.get("mode");
    if (qTab === "gross" || qTab === "unit" || qTab === "ladder") setTab(qTab);

    const qSolve = params.get("solveBy");
    if (qSolve === "cost_and_price" || qSolve === "cost_and_margin" || qSolve === "cost_and_markup") {
      setSolveBy(qSolve);
    }
    const num = (key: string) => {
      const raw = params.get(key);
      if (raw === null || raw.trim() === "") return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null;
    };
    const qCost = num("cost");
    const qPrice = num("price");
    const qMargin = num("margin");
    const qMarkup = num("markup");
    const qVat = num("vat");
    if (qCost !== null) {
      setCost(qCost);
      setLadderCost(qCost);
    }
    if (qPrice !== null) {
      setSellingPrice(qPrice);
      if (!qSolve) setSolveBy("cost_and_price");
    }
    if (qMargin !== null) {
      setTargetMarginPct(qMargin);
      if (!qSolve && qPrice === null) setSolveBy("cost_and_margin");
    }
    if (qMarkup !== null) {
      setTargetMarkupPct(qMarkup);
      if (!qSolve && qPrice === null && qMargin === null) setSolveBy("cost_and_markup");
    }
    if (qVat !== null) {
      setVatRatePct(qVat);
      setLadderVat(qVat);
      setPriceIncludesVat(qVat > 0);
    }
  }, []);

  const sym = CURRENCY_META[currency].symbol;

  const grossResult = useMemo(
    () =>
      solveGrossMargin({
        solveBy,
        cost,
        sellingPrice,
        targetMarginPct,
        targetMarkupPct,
        vatRatePct,
        priceIncludesVat,
      }),
    [solveBy, cost, sellingPrice, targetMarginPct, targetMarkupPct, vatRatePct, priceIncludesVat],
  );

  const unitResult = useMemo(
    () =>
      solveUnitEconomics({
        sellingPriceNet: uePrice,
        productCost: ueCost,
        platformFeePct: ueFeePct,
        fulfillmentAndShipping: ueFulfillment,
        adSpendPerUnit: ueAdSpend,
        monthlyFixedOpex: ueFixedOpex,
        monthlyUnits: ueUnits,
      }),
    [uePrice, ueCost, ueFeePct, ueFulfillment, ueAdSpend, ueFixedOpex, ueUnits],
  );

  const ladderResult = useMemo(
    () =>
      solveMarginMarkupLadder({
        direction: ladderDir,
        inputPct: ladderPct,
        baseCost: ladderCost,
        vatRatePct: ladderVat,
      }),
    [ladderDir, ladderPct, ladderCost, ladderVat],
  );

  const applyPreset = (preset: "keystone" | "eu_vat" | "ecom" | "saas") => {
    if (preset === "keystone") {
      setTab("gross");
      setSolveBy("cost_and_margin");
      setCost(25);
      setTargetMarginPct(50);
      setVatRatePct(0);
      setPriceIncludesVat(false);
    } else if (preset === "eu_vat") {
      setTab("gross");
      setSolveBy("cost_and_price");
      const vat = locale === "es" ? 21 : locale === "fr" ? 20 : 19;
      setCurrency("EUR");
      setVatRatePct(vat);
      setPriceIncludesVat(true);
      setCost(vat === 19 ? 40 : vat === 20 ? 50 : 45);
      setSellingPrice(100 + vat);
    } else if (preset === "ecom") {
      setTab("unit");
      setUePrice(50);
      setUeCost(14);
      setUeFeePct(2.9);
      setUeFulfillment(6.55);
      setUeAdSpend(12);
      setUeFixedOpex(3500);
      setUeUnits(500);
    } else {
      setTab("unit");
      setUePrice(99);
      setUeCost(14);
      setUeFeePct(2.9);
      setUeFulfillment(0);
      setUeAdSpend(18);
      setUeFixedOpex(12000);
      setUeUnits(400);
    }
  };

  const downloadCsv = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Inline SVG Donut geometry for Mode 1 (Cost / Profit / VAT shares of Gross Shelf Price)
  const donutSegments = useMemo(() => {
    if (grossResult.status !== "ok" || grossResult.grossShelfPrice <= 0) return null;
    const total = grossResult.grossShelfPrice;
    const costShare = Math.min(1, Math.max(0, grossResult.cost / total));
    const profitShare = Math.min(1 - costShare, Math.max(0, grossResult.grossProfit / total));
    const vatShare = Math.max(0, 1 - costShare - profitShare);

    const R = 48;
    const C = 2 * Math.PI * R;
    const costLen = costShare * C;
    const profitLen = profitShare * C;
    const vatLen = vatShare * C;

    return {
      R,
      C,
      costLen,
      profitLen,
      vatLen,
      costPct: costShare * 100,
      profitPct: profitShare * 100,
      vatPct: vatShare * 100,
    };
  }, [grossResult]);

  // Inline SVG Stacked Waterfall segments for Mode 2 (Per-Unit Dollar Allocation)
  const waterfallSegments = useMemo(() => {
    if (unitResult.status !== "ok" || unitResult.sellingPriceNet <= 0) return null;
    const rev = unitResult.sellingPriceNet;
    const items = [
      { key: "cogs", label: t("wfCogs"), val: unitResult.productCost, color: "#64748b" },
      {
        key: "fees",
        label: t("wfFeesShip"),
        val: unitResult.platformFeeCost + unitResult.fulfillmentAndShipping,
        color: "#f59e0b",
      },
      { key: "ads", label: t("wfAds"), val: unitResult.adSpendPerUnit, color: "#ec4899" },
      { key: "opex", label: t("wfOpex"), val: unitResult.fixedOpexPerUnit, color: "#6366f1" },
      {
        key: "net",
        label: t("wfNet"),
        val: Math.max(0, unitResult.netProfitPerUnit),
        color: "#10b981",
      },
    ];
    const sumVal = Math.max(
      rev,
      items.reduce((acc, it) => acc + Math.max(0, it.val), 0),
    );
    let cursor = 0;
    return items.map((it) => {
      const w = (Math.max(0, it.val) / sumVal) * 560;
      const seg = { ...it, x: cursor, w, pct: (it.val / rev) * 100 };
      cursor += w;
      return seg;
    });
  }, [unitResult, t]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/60 dark:shadow-slate-950/50 border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header, Currency & Tabs */}
      <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {calcDef?.title || t("defaultTitle")}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t("subtitle")}</p>
          </div>
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0">
            {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  currency === code
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                }`}
              >
                {CURRENCY_META[code].symbol}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Mode Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              { id: "gross", label: t("tabGross") },
              { id: "unit", label: t("tabUnit") },
              { id: "ladder", label: t("tabLadder") },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border text-center ${
                tab === item.id
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Quick Industry Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t("presetsLabel")}:
          </span>
          <button
            type="button"
            onClick={() => applyPreset("keystone")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition-colors"
          >
            {t("presetKeystone")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset("eu_vat")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition-colors"
          >
            {t("presetEuVat")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset("ecom")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition-colors"
          >
            {t("presetEcom")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset("saas")}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition-colors"
          >
            {t("presetSaas")}
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN: INPUTS */}
        <div className="xl:col-span-5 min-w-0 space-y-5">
          {/* MODE 1 INPUTS */}
          {tab === "gross" && (
            <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t("solveDirectionLabel")}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "cost_and_price", label: t("solveCostPrice") },
                      { id: "cost_and_margin", label: t("solveCostMargin") },
                      { id: "cost_and_markup", label: t("solveCostMarkup") },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSolveBy(opt.id)}
                      className={`px-2 py-2 rounded-xl text-xs font-semibold border transition-colors text-center ${
                        solveBy === opt.id
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cost Input */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {t("costLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={cost === 0 ? "" : cost}
                    onChange={(e) => setCost(Math.max(0, Number(e.target.value)))}
                    className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              {/* Conditional 2nd Input */}
              {solveBy === "cost_and_price" && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("sellingPriceLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={sellingPrice === 0 ? "" : sellingPrice}
                      onChange={(e) => setSellingPrice(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  {vatRatePct > 0 && (
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={priceIncludesVat}
                        onChange={(e) => setPriceIncludesVat(e.target.checked)}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      {t("priceIncludesVatLabel")}
                    </label>
                  )}
                </div>
              )}

              {solveBy === "cost_and_margin" && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("targetMarginLabel")}
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={1}
                      max={95}
                      step={1}
                      value={Math.min(95, Math.max(1, targetMarginPct))}
                      onChange={(e) => setTargetMarginPct(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg accent-emerald-600 cursor-pointer"
                    />
                    <div className="relative w-24 shrink-0">
                      <input
                        type="number"
                        min={0}
                        max={99.9}
                        step={0.5}
                        value={targetMarginPct}
                        onChange={(e) => setTargetMarginPct(Number(e.target.value))}
                        className="w-full pl-3 pr-7 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-right font-semibold text-slate-900 dark:text-white"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                        %
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {solveBy === "cost_and_markup" && (
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("targetMarkupLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={10000}
                      step={5}
                      value={targetMarkupPct}
                      onChange={(e) => setTargetMarkupPct(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-3.5 pr-8 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                      %
                    </span>
                  </div>
                </div>
              )}

              {/* VAT / Sales Tax Controls */}
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t("vatRateLabel")}
                  </label>
                  <div className="flex items-center gap-1">
                    {[0, 19, 20, 21].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => {
                          setVatRatePct(rate);
                          if (rate === 0) setPriceIncludesVat(false);
                        }}
                        className={`px-2 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                          vatRatePct === rate
                            ? "bg-slate-800 text-white border-slate-800 dark:bg-slate-200 dark:text-slate-900"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={50}
                    step={0.5}
                    value={vatRatePct}
                    onChange={(e) => setVatRatePct(Math.max(0, Math.min(50, Number(e.target.value))))}
                    className="w-full pl-3.5 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold text-sm"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                    %
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t("vatHint")}</p>
              </div>
            </div>
          )}

          {/* MODE 2 INPUTS */}
          {tab === "unit" && (
            <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {t("unitInputsTitle")}
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("uePriceLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={uePrice}
                      onChange={(e) => setUePrice(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("ueCostLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={ueCost}
                      onChange={(e) => setUeCost(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("ueFeeLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={95}
                      step={0.1}
                      value={ueFeePct}
                      onChange={(e) => setUeFeePct(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-3 pr-7 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      %
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("ueFulfillmentLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={0.25}
                      value={ueFulfillment}
                      onChange={(e) => setUeFulfillment(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("ueAdSpendLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={ueAdSpend}
                      onChange={(e) => setUeAdSpend(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("ueUnitsLabel")}
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={25}
                    value={ueUnits}
                    onChange={(e) => setUeUnits(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {t("ueFixedOpexLabel")}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                    {sym}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={250}
                    value={ueFixedOpex}
                    onChange={(e) => setUeFixedOpex(Math.max(0, Number(e.target.value)))}
                    className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* MODE 3 INPUTS */}
          {tab === "ladder" && (
            <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {t("ladderInputsTitle")}
              </h3>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setLadderDir("margin_to_markup")}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    ladderDir === "margin_to_markup"
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {t("dirMarginToMarkup")}
                </button>
                <button
                  type="button"
                  onClick={() => setLadderDir("markup_to_margin")}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    ladderDir === "markup_to_margin"
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {t("dirMarkupToMargin")}
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {ladderDir === "margin_to_markup" ? t("targetMarginLabel") : t("targetMarkupLabel")}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={ladderDir === "margin_to_markup" ? 99.9 : 10000}
                    step={1}
                    value={ladderPct}
                    onChange={(e) => setLadderPct(Number(e.target.value))}
                    className="w-full pl-3.5 pr-8 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">
                    %
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("ladderBaseCostLabel")}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      {sym}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={ladderCost}
                      onChange={(e) => setLadderCost(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-2 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t("vatRateLabel")}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={50}
                      step={0.5}
                      value={ladderVat}
                      onChange={(e) => setLadderVat(Math.max(0, Math.min(50, Number(e.target.value))))}
                      className="w-full pl-3 pr-7 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-900 dark:text-white"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      %
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: RESULTS & VISUALIZATIONS */}
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* MODE 1 RESULTS */}
          {tab === "gross" && (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 space-y-5">
              {grossResult.status === "invalid_margin" ? (
                <div className="p-5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-sm font-medium">
                  {t("invalidMarginError")}
                </div>
              ) : grossResult.status !== "ok" ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400 font-medium">
                  {t("emptyPrompt")}
                </div>
              ) : (
                <>
                  {/* 4 KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        {t("kpiGrossMargin")}
                      </div>
                      <div
                        className={`text-3xl sm:text-4xl font-extrabold mt-1 tabular-nums ${
                          grossResult.isLoss
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-slate-900 dark:text-white"
                        }`}
                      >
                        {formatPct(grossResult.grossMarginPct, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiMarkupSub", {
                          markup: formatPct(grossResult.markupPct, 2),
                          mult: grossResult.multiplier.toFixed(2),
                        })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {t("kpiGrossProfit")}
                      </div>
                      <div
                        className={`text-3xl sm:text-4xl font-extrabold mt-1 tabular-nums ${
                          grossResult.isLoss
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-slate-900 dark:text-white"
                        }`}
                      >
                        {formatMoney(grossResult.grossProfit, sym, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiCostSub", { cost: formatMoney(grossResult.cost, sym, 2) })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        {t("kpiNetRevenue")}
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatMoney(grossResult.netRevenue, sym, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiNetRevenueSub")}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        {t("kpiShelfPrice")}
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatMoney(grossResult.grossShelfPrice, sym, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiVatSub", {
                          vat: formatMoney(grossResult.vatAmount, sym, 2),
                          rate: grossResult.vatRatePct,
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Inline SVG Donut Breakdown */}
                  {donutSegments && (
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center gap-5">
                      <svg
                        viewBox="0 0 128 128"
                        className="w-32 h-32 shrink-0"
                        role="img"
                        aria-label={t("donutTitle")}
                      >
                        <circle
                          cx={64}
                          cy={64}
                          r={donutSegments.R}
                          fill="none"
                          stroke="#e2e8f0"
                          strokeWidth={16}
                        />
                        <circle
                          cx={64}
                          cy={64}
                          r={donutSegments.R}
                          fill="none"
                          stroke="#64748b"
                          strokeWidth={16}
                          strokeDasharray={`${donutSegments.costLen} ${donutSegments.C}`}
                          transform="rotate(-90 64 64)"
                        />
                        <circle
                          cx={64}
                          cy={64}
                          r={donutSegments.R}
                          fill="none"
                          stroke="#10b981"
                          strokeWidth={16}
                          strokeDasharray={`${donutSegments.profitLen} ${donutSegments.C}`}
                          strokeDashoffset={-donutSegments.costLen}
                          transform="rotate(-90 64 64)"
                        />
                        {donutSegments.vatLen > 0.1 && (
                          <circle
                            cx={64}
                            cy={64}
                            r={donutSegments.R}
                            fill="none"
                            stroke="#f59e0b"
                            strokeWidth={16}
                            strokeDasharray={`${donutSegments.vatLen} ${donutSegments.C}`}
                            strokeDashoffset={-(donutSegments.costLen + donutSegments.profitLen)}
                            transform="rotate(-90 64 64)"
                          />
                        )}
                        <text
                          x={64}
                          y={62}
                          textAnchor="middle"
                          className="fill-slate-900 dark:fill-white text-[13px] font-bold"
                        >
                          {formatPct(grossResult.grossMarginPct, 1)}
                        </text>
                        <text
                          x={64}
                          y={75}
                          textAnchor="middle"
                          className="fill-slate-500 dark:fill-slate-400 text-[9px] font-medium"
                        >
                          {t("donutCenterLabel")}
                        </text>
                      </svg>
                      <div className="flex-1 min-w-0 space-y-2 w-full text-xs sm:text-sm">
                        <div className="font-bold text-slate-800 dark:text-slate-100">
                          {t("donutTitle")}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-slate-500 inline-block" />
                            {t("legendCost")}
                          </span>
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatMoney(grossResult.cost, sym, 2)} ({donutSegments.costPct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                            {t("legendProfit")}
                          </span>
                          <span className="font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                            {formatMoney(grossResult.grossProfit, sym, 2)} (
                            {donutSegments.profitPct.toFixed(1)}%)
                          </span>
                        </div>
                        {grossResult.vatRatePct > 0 && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                              {t("legendVat")} ({grossResult.vatRatePct}%)
                            </span>
                            <span className="font-semibold tabular-nums text-amber-700 dark:text-amber-400">
                              {formatMoney(grossResult.vatAmount, sym, 2)} (
                              {donutSegments.vatPct.toFixed(1)}%)
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Discount / Markdown Erosion Matrix */}
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {t("discountMatrixTitle")}
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs sm:text-sm text-left">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                            <th className="py-1.5 pr-2 font-semibold">{t("colDiscount")}</th>
                            <th className="py-1.5 px-2 font-semibold text-right">{t("colSalePrice")}</th>
                            <th className="py-1.5 px-2 font-semibold text-right">{t("colNewMargin")}</th>
                            <th className="py-1.5 pl-2 font-semibold text-right">{t("colVolumeLift")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {grossResult.discountMatrix.map((row) => (
                            <tr key={row.discountPct}>
                              <td className="py-1.5 pr-2 font-semibold text-rose-600 dark:text-rose-400">
                                -{row.discountPct}%
                              </td>
                              <td className="py-1.5 px-2 text-right tabular-nums text-slate-800 dark:text-slate-200">
                                {formatMoney(
                                  grossResult.vatRatePct > 0
                                    ? row.discountedGrossPrice
                                    : row.discountedNetPrice,
                                  sym,
                                  2,
                                )}
                              </td>
                              <td
                                className={`py-1.5 px-2 text-right tabular-nums font-semibold ${
                                  row.newProfit <= 0
                                    ? "text-rose-600 dark:text-rose-400"
                                    : "text-slate-800 dark:text-slate-200"
                                }`}
                              >
                                {formatPct(row.newMarginPct, 1)}
                              </td>
                              <td className="py-1.5 pl-2 text-right tabular-nums font-semibold text-amber-700 dark:text-amber-400">
                                {row.requiredVolumeLiftPct !== null
                                  ? `+${row.requiredVolumeLiftPct.toFixed(1)}%`
                                  : t("lossBadge")}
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

          {/* MODE 2 RESULTS */}
          {tab === "unit" && (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 space-y-5">
              {unitResult.status !== "ok" ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400 font-medium">
                  {t("emptyPrompt")}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        {t("kpiNetMargin")}
                      </div>
                      <div
                        className={`text-3xl font-extrabold mt-1 tabular-nums ${
                          unitResult.monthlyNetProfit < 0
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-slate-900 dark:text-white"
                        }`}
                      >
                        {formatPct(unitResult.netMarginPct, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiMonthlyNetSub", {
                          net: formatMoney(unitResult.monthlyNetProfit, sym, 0),
                        })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {t("kpiContribMargin")}
                      </div>
                      <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatPct(unitResult.contributionMarginPct, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiContribSub", {
                          profit: formatMoney(unitResult.contributionProfitPerUnit, sym, 2),
                          gm: formatPct(unitResult.grossMarginPct, 1),
                        })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        {t("kpiBreakEvenRoas")}
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {unitResult.breakEvenRoas !== null
                          ? `${unitResult.breakEvenRoas.toFixed(2)}×`
                          : "—"}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("kpiMaxCpaSub", {
                          cpa: formatMoney(unitResult.maxAllowableCpa, sym, 2),
                        })}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        {t("kpiBreakEvenUnits")}
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {unitResult.breakEvenUnits !== null
                          ? unitResult.breakEvenUnits.toLocaleString()
                          : "—"}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {unitResult.breakEvenRevenue !== null
                          ? t("kpiBreakEvenRevSub", {
                              rev: formatMoney(unitResult.breakEvenRevenue, sym, 0),
                            })
                          : t("negativeContribWarn")}
                      </div>
                    </div>
                  </div>

                  {/* Inline SVG Unit Economics Stacked Bar */}
                  {waterfallSegments && (
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                          {t("waterfallTitle")}
                        </h4>
                        <button
                          type="button"
                          onClick={() =>
                            downloadCsv(buildUnitEconomicsCsv(unitResult), "margin-unit-economics.csv")
                          }
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
                        >
                          {t("downloadCsv")}
                        </button>
                      </div>
                      <svg
                        viewBox="0 0 560 44"
                        className="w-full h-11 rounded-lg overflow-hidden"
                        role="img"
                        aria-label={t("waterfallTitle")}
                      >
                        {waterfallSegments.map((seg) => (
                          <rect
                            key={seg.key}
                            x={seg.x}
                            y={4}
                            width={Math.max(0, seg.w)}
                            height={36}
                            fill={seg.color}
                          />
                        ))}
                      </svg>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                        {waterfallSegments.map((seg) => (
                          <div
                            key={seg.key}
                            className="flex items-center justify-between gap-1.5 bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 rounded-lg"
                          >
                            <span className="flex items-center gap-1.5 truncate text-slate-600 dark:text-slate-300">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: seg.color }}
                              />
                              <span className="truncate">{seg.label}</span>
                            </span>
                            <span className="font-semibold tabular-nums text-slate-900 dark:text-white shrink-0">
                              {seg.pct.toFixed(1)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* MODE 3 RESULTS */}
          {tab === "ladder" && (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700/80 space-y-5">
              {ladderResult.status !== "ok" ? (
                <div className="p-5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-sm font-medium">
                  {t("invalidMarginError")}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        {t("kpiGrossMargin")}
                      </div>
                      <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatPct(ladderResult.marginPct, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("ladderMultSub", { mult: ladderResult.multiplier.toFixed(2) })}
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/70 shadow-sm min-w-0">
                      <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {t("colMarkup")}
                      </div>
                      <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
                        {formatPct(ladderResult.markupPct, 2)}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t("ladderPriceSub", {
                          net: formatMoney(ladderResult.netPrice, sym, 2),
                          gross: formatMoney(ladderResult.grossShelfPrice, sym, 2),
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Wholesale-to-Retail Price Ladder */}
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {t("priceLadderTitle")}
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          downloadCsv(buildPriceLadderCsv(ladderResult), "margin-price-ladder.csv")
                        }
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
                      >
                        {t("downloadCsv")}
                      </button>
                    </div>
                    <div className="overflow-x-auto max-h-72">
                      <table className="w-full text-xs sm:text-sm text-left">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                            <th className="py-1.5 pr-2 font-semibold">{t("colMargin")}</th>
                            <th className="py-1.5 px-2 font-semibold text-right">{t("colMarkup")}</th>
                            <th className="py-1.5 px-2 font-semibold text-right">{t("colMult")}</th>
                            <th className="py-1.5 px-2 font-semibold text-right">{t("colNetPrice")}</th>
                            <th className="py-1.5 pl-2 font-semibold text-right">{t("colGrossPrice")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {ladderResult.ladder.map((row) => (
                            <tr
                              key={row.marginPct}
                              className={
                                Math.abs(row.marginPct - ladderResult.marginPct) < 0.5
                                  ? "bg-emerald-50/70 dark:bg-emerald-950/40 font-semibold"
                                  : ""
                              }
                            >
                              <td className="py-1.5 pr-2 text-slate-800 dark:text-slate-200 tabular-nums">
                                {row.marginPct}%
                              </td>
                              <td className="py-1.5 px-2 text-right tabular-nums text-slate-700 dark:text-slate-300">
                                {row.markupPct.toFixed(1)}%
                              </td>
                              <td className="py-1.5 px-2 text-right tabular-nums text-slate-700 dark:text-slate-300">
                                {row.multiplier.toFixed(2)}×
                              </td>
                              <td className="py-1.5 px-2 text-right tabular-nums text-slate-900 dark:text-white font-medium">
                                {formatMoney(row.netPrice, sym, 2)}
                              </td>
                              <td className="py-1.5 pl-2 text-right tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                                {formatMoney(row.grossShelfPrice, sym, 2)}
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
        </div>
      </div>
    </div>
  );
}
