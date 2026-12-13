"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link, resolveIntlHref } from "@/i18n/routing";
import { CalculatorDef } from "@/lib/types";
import {
  ArrowLeftRight,
  Ruler,
  Weight,
  Thermometer,
  Droplet,
  Square,
  Gauge,
  Clock,
  HardDrive,
  Activity,
  Flame,
  Zap,
  Fuel,
  Compass,
  Search,
  Copy,
  Check,
  Share2,
  Printer,
  AlertTriangle,
  Sparkles,
  Layers,
  X,
} from "lucide-react";
import {
  type ConversionCategoryId,
  type UnitDefinition,
  CONVERSION_CATEGORIES,
  POPULAR_CONVERSION_PAIRS,
  getCategory,
  getUnit,
  getTotalUnitCount,
  convertUnitValue,
  convertToAllInCategory,
  searchUnitsAcrossCategories,
} from "@/lib/utils/conversionEngine";

interface ConversionCalculatorViewProps {
  calcDef: CalculatorDef;
}

const CATEGORY_ICONS: Record<ConversionCategoryId, React.ComponentType<{ size?: number; className?: string }>> = {
  length: Ruler,
  weight: Weight,
  temperature: Thermometer,
  volume: Droplet,
  area: Square,
  speed: Gauge,
  time: Clock,
  data: HardDrive,
  pressure: Activity,
  energy: Flame,
  power: Zap,
  fuel: Fuel,
  angle: Compass,
};

export function ConversionCalculatorView({ calcDef }: ConversionCalculatorViewProps) {
  const t = useTranslations("ConversionCalculator");

  const [categoryId, setCategoryId] = useState<ConversionCategoryId>("length");
  const [fromUnit, setFromUnit] = useState<string>("cm");
  const [toUnit, setToUnit] = useState<string>("in");
  const [editedSide, setEditedSide] = useState<"from" | "to">("from");
  const [rawInput, setRawInput] = useState<string>("100");
  const [precision, setPrecision] = useState<"auto" | 2 | 4 | 6>("auto");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [toast, setToast] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const totalUnitCount = useMemo(() => getTotalUnitCount(), []);

  const notify = (msg: string, key?: string) => {
    setToast(msg);
    if (key) setCopiedKey(key);
    setTimeout(() => {
      setToast(null);
      if (key) setCopiedKey(null);
    }, 2200);
  };

  // URL Query Hydration (?cat=length&from=cm&to=in&val=68.5)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!params.toString()) return;

    const catP = params.get("cat")?.toLowerCase() as ConversionCategoryId | undefined;
    const fromP = params.get("from");
    const toP = params.get("to");
    const valP = params.get("val") || params.get("value");

    let targetCat = catP ? CONVERSION_CATEGORIES.find((c) => c.id === catP) : undefined;
    if (!targetCat && fromP) {
      targetCat = CONVERSION_CATEGORIES.find((c) => c.units.some((u) => u.id === fromP));
    }

    if (targetCat) {
      setCategoryId(targetCat.id);
      const validFrom = fromP && targetCat.units.some((u) => u.id === fromP) ? fromP : targetCat.defaultFrom;
      const validTo = toP && targetCat.units.some((u) => u.id === toP) ? toP : targetCat.defaultTo;
      setFromUnit(validFrom);
      setToUnit(validTo);
    }
    if (valP && !Number.isNaN(Number(valP))) {
      setEditedSide("from");
      setRawInput(valP);
    }
  }, []);

  const currentCategory = useMemo(() => getCategory(categoryId), [categoryId]);
  const fromDef = useMemo(() => getUnit(currentCategory, fromUnit), [currentCategory, fromUnit]);
  const toDef = useMemo(() => getUnit(currentCategory, toUnit), [currentCategory, toUnit]);

  const parsedNum = useMemo(() => {
    if (rawInput.trim() === "" || rawInput.trim() === "-" || rawInput.trim() === ".") return NaN;
    return Number(rawInput);
  }, [rawInput]);

  // Synchronous calculation — ZERO category-switch NaN race conditions!
  const outcome = useMemo(() => {
    if (editedSide === "from") {
      return convertUnitValue(categoryId, fromDef.id, toDef.id, parsedNum, precision);
    }
    return convertUnitValue(categoryId, toDef.id, fromDef.id, parsedNum, precision);
  }, [categoryId, fromDef.id, toDef.id, parsedNum, editedSide, precision]);

  const fromInputValue = editedSide === "from" ? rawInput : outcome.formatted;
  const toInputValue = editedSide === "to" ? rawInput : outcome.formatted;

  // Canonical value on the "From" side for the All-Units Comparison Table
  const canonicalFromNumeric = editedSide === "from" ? parsedNum : outcome.value;

  const allUnitsComparison = useMemo(() => {
    if (!Number.isFinite(canonicalFromNumeric)) return [];
    return convertToAllInCategory(categoryId, fromDef.id, canonicalFromNumeric, precision);
  }, [categoryId, fromDef.id, canonicalFromNumeric, precision]);

  const searchResults = useMemo(() => searchUnitsAcrossCategories(searchQuery), [searchQuery]);

  // Atomic category switch (updates category + default units in one state batch!)
  const handleSelectCategory = (nextCatId: ConversionCategoryId) => {
    const nextCat = getCategory(nextCatId);
    setCategoryId(nextCat.id);
    setFromUnit(nextCat.defaultFrom);
    setToUnit(nextCat.defaultTo);
    setEditedSide("from");
    if (!Number.isFinite(parsedNum)) setRawInput("1");
  };

  const handleApplyPopular = (catId: ConversionCategoryId, fromId: string, toId: string, val: string) => {
    setCategoryId(catId);
    setFromUnit(fromId);
    setToUnit(toId);
    setEditedSide("from");
    setRawInput(val);
  };

  const handleSwap = () => {
    setFromUnit(toDef.id);
    setToUnit(fromDef.id);
    // Keep exact user-typed value on the newly swapped side (zero rounding drift!)
    setEditedSide((prev) => (prev === "from" ? "to" : "from"));
  };

  const getLocalizedUnitName = (u: UnitDefinition): string => {
    const key = u.i18nKey ?? `unit_${u.id}`;
    // Use existing localized label for legacy keys, cleanly fall back to NIST English name for extended scientific units
    try {
      const translated = t.has(key) ? t(key) : u.name;
      return translated;
    } catch {
      return u.name;
    }
  };

  const handleCopyResult = () => {
    const lhs = fromInputValue || "0";
    const rhs = toInputValue || "0";
    const text = `${lhs} ${fromDef.symbol} = ${rhs} ${toDef.symbol} (${outcome.formulaText})`;
    navigator.clipboard.writeText(text).then(() => notify(t("toastCopied"), "main"));
  };

  const handleShareLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("cat", categoryId);
    url.searchParams.set("from", fromDef.id);
    url.searchParams.set("to", toDef.id);
    url.searchParams.set("val", fromInputValue || "1");
    navigator.clipboard.writeText(url.toString()).then(() => notify(t("toastLinkCopied"), "share"));
  };

  return (
    <div className="w-full space-y-5 font-sans">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200 text-sm font-semibold"
        >
          <Check size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Topical Single-Pair Converter Hub Bar */}
      <div className="bg-slate-100 dark:bg-slate-900/80 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between overflow-x-auto gap-2">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider px-3 flex items-center gap-1.5 shrink-0">
          <Layers size={14} className="text-[#518231]" />
          {t("hubLabel")}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <span className="px-3 py-1.5 bg-[#518231] text-white rounded-xl text-xs font-bold shadow-sm">
            {t("hubAllUnits", { count: totalUnitCount })}
          </span>
          <Link
            href={resolveIntlHref("/calculators/cm-to-inches")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            cm → in
          </Link>
          <Link
            href={resolveIntlHref("/calculators/kg-to-lbs")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            kg → lbs
          </Link>
          <Link
            href={resolveIntlHref("/calculators/celsius-to-fahrenheit")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            °C → °F
          </Link>
          <Link
            href={resolveIntlHref("/calculators/liters-to-gallons")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            L → gal
          </Link>
          <Link
            href={resolveIntlHref("/calculators/psi-to-bar")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            PSI → bar
          </Link>
          <Link
            href={resolveIntlHref("/calculators/mb-to-gb")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            MB → GB
          </Link>
        </div>
      </div>

      {/* Main Converter Shell */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header + Instant Unit Search */}
        <div className="p-5 sm:p-6 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#518231]/10 text-[#518231] dark:text-emerald-400 rounded-xl shrink-0">
              <ArrowLeftRight className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {calcDef.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {t("subtitle", { units: totalUnitCount, categories: CONVERSION_CATEGORIES.length })}
              </p>
            </div>
          </div>

          {/* Cross-Category Quick Search */}
          <div className="relative w-full md:w-72">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="w-full h-10 pl-9 pr-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X size={14} />
              </button>
            )}
            {searchResults.length > 0 && (
              <div className="absolute right-0 left-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl z-30 max-h-64 overflow-y-auto p-1.5 space-y-0.5">
                {searchResults.map(({ category, unit }) => (
                  <button
                    key={`${category.id}-${unit.id}`}
                    type="button"
                    onClick={() => {
                      setCategoryId(category.id);
                      setFromUnit(unit.id);
                      setToUnit(category.defaultTo === unit.id ? category.defaultFrom : category.defaultTo);
                      setEditedSide("from");
                      setSearchQuery("");
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span className="font-bold text-slate-900 dark:text-white">
                      {getLocalizedUnitName(unit)}{" "}
                      <span className="font-mono text-[#518231] dark:text-emerald-400">({unit.symbol})</span>
                    </span>
                    <span className="text-[10px] font-bold uppercase text-slate-400">{t(category.i18nKey)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          {/* Popular Conversion Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1 mr-1">
              <Sparkles size={12} className="text-[#518231]" />
              {t("popularPairs")}
            </span>
            {POPULAR_CONVERSION_PAIRS.map((p) => {
              const isCurrent = categoryId === p.category && fromDef.id === p.from && toDef.id === p.to;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleApplyPopular(p.category, p.from, p.to, p.sampleValue)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all ${
                    isCurrent
                      ? "bg-[#518231] text-white border-[#518231] shadow-sm"
                      : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#518231]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* 13-Category Selector Grid */}
          <div
            role="tablist"
            aria-label={t("categoriesAria")}
            className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-1.5"
          >
            {CONVERSION_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id];
              const active = categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl text-[11px] font-bold border transition-all ${
                    active
                      ? "bg-[#518231] text-white border-[#518231] shadow-sm"
                      : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-[#518231] hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Icon size={15} />
                  <span className="truncate max-w-full">{t(cat.i18nKey)}</span>
                </button>
              );
            })}
          </div>

          {/* Bidirectional Conversion Cockpit */}
          <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-7 shadow-xl border border-slate-800 space-y-5">
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
              {/* FROM Box */}
              <div className="flex-1 space-y-2.5">
                <label htmlFor="conv-from-val" className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  {t("fromLabel")} ({fromDef.symbol})
                </label>
                <input
                  id="conv-from-val"
                  type="number"
                  step="any"
                  value={fromInputValue}
                  onChange={(e) => {
                    setEditedSide("from");
                    setRawInput(e.target.value);
                  }}
                  className="w-full text-2xl sm:text-3xl font-black font-mono text-white bg-slate-950 border-2 border-slate-700 focus:border-[#518231] rounded-2xl px-4 py-3.5 outline-none transition-colors"
                />
                <select
                  aria-label={t("fromUnitAria")}
                  value={fromDef.id}
                  onChange={(e) => setFromUnit(e.target.value)}
                  className="w-full h-11 px-3 bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl border border-slate-700 focus:border-[#518231] outline-none cursor-pointer"
                >
                  {currentCategory.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {getLocalizedUnitName(u)} ({u.symbol})
                    </option>
                  ))}
                </select>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center md:pt-5">
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label={t("swapUnits")}
                  className="w-12 h-12 rounded-full bg-slate-800 hover:bg-[#518231] text-white border border-slate-700 flex items-center justify-center transition-all active:scale-95 shrink-0"
                >
                  <ArrowLeftRight size={20} />
                </button>
              </div>

              {/* TO Box */}
              <div className="flex-1 space-y-2.5">
                <label htmlFor="conv-to-val" className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                  {t("toLabel")} ({toDef.symbol})
                </label>
                <input
                  id="conv-to-val"
                  type="number"
                  step="any"
                  value={toInputValue}
                  onChange={(e) => {
                    setEditedSide("to");
                    setRawInput(e.target.value);
                  }}
                  className="w-full text-2xl sm:text-3xl font-black font-mono text-emerald-300 bg-slate-950 border-2 border-slate-700 focus:border-emerald-400 rounded-2xl px-4 py-3.5 outline-none transition-colors"
                />
                <select
                  aria-label={t("toUnitAria")}
                  value={toDef.id}
                  onChange={(e) => setToUnit(e.target.value)}
                  className="w-full h-11 px-3 bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl border border-slate-700 focus:border-emerald-400 outline-none cursor-pointer"
                >
                  {currentCategory.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {getLocalizedUnitName(u)} ({u.symbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Absolute Zero Warning (Temperature) */}
            {outcome.belowAbsoluteZero && (
              <div className="p-3 bg-amber-500/15 border border-amber-400/40 text-amber-200 rounded-2xl text-xs flex items-center gap-2">
                <AlertTriangle size={15} className="shrink-0 text-amber-400" />
                <span>{t("belowAbsoluteZeroWarning")}</span>
              </div>
            )}

            {/* Live Formula Pill + Precision Selector + Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-800 text-xs">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 font-bold uppercase text-[10px]">
                    {t("formulaTag")}
                  </span>
                  <span className="font-mono font-bold text-white">{outcome.formulaText}</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400 block">{outcome.unitRateText}</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  aria-label={t("precisionLabel")}
                  value={String(precision)}
                  onChange={(e) => {
                    const v = e.target.value;
                    setPrecision(v === "auto" ? "auto" : (Number(v) as 2 | 4 | 6));
                  }}
                  className="h-8 px-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200"
                >
                  <option value="auto">{t("precAuto")}</option>
                  <option value="2">2 dec</option>
                  <option value="4">4 dec</option>
                  <option value="6">6 dec</option>
                </select>
                <button
                  type="button"
                  onClick={handleCopyResult}
                  className="h-8 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-white flex items-center gap-1.5"
                >
                  {copiedKey === "main" ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  {t("copyBtn")}
                </button>
                <button
                  type="button"
                  onClick={handleShareLink}
                  className="h-8 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-white flex items-center gap-1.5"
                >
                  {copiedKey === "share" ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} />}
                  {t("shareBtn")}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-8 px-3 bg-[#518231] hover:bg-[#436a28] rounded-xl text-xs font-bold text-white flex items-center gap-1.5"
                >
                  <Printer size={13} />
                  PDF
                </button>
              </div>
            </div>
          </div>

          {/* All-Units Live Comparison Table */}
          {allUnitsComparison.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t("allUnitsHeading", {
                    value: fromInputValue || "0",
                    symbol: fromDef.symbol,
                    category: t(currentCategory.i18nKey),
                  })}
                </h3>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t("clickToCopyHint")}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {allUnitsComparison.map(({ unit, formatted }) => {
                  const isTarget = unit.id === toDef.id;
                  const isSource = unit.id === fromDef.id;
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => {
                        setToUnit(unit.id);
                        navigator.clipboard
                          .writeText(`${formatted} ${unit.symbol}`)
                          .then(() => notify(`${formatted} ${unit.symbol}`, unit.id));
                      }}
                      className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between gap-2 ${
                        isTarget
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border-[#518231]/50"
                          : isSource
                          ? "bg-slate-100 dark:bg-slate-800/70 border-slate-300 dark:border-slate-700"
                          : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-[#518231]"
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block truncate">
                          {getLocalizedUnitName(unit)}
                        </span>
                        <span className="text-sm font-black font-mono text-slate-900 dark:text-white block truncate">
                          {formatted}{" "}
                          <span className="text-xs font-bold text-[#518231] dark:text-emerald-400">{unit.symbol}</span>
                        </span>
                      </div>
                      {copiedKey === unit.id ? (
                        <Check size={14} className="text-[#518231] shrink-0" />
                      ) : (
                        <Copy size={13} className="text-slate-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
