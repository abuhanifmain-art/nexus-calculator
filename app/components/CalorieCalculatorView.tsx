"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { CalculatorDef } from "@/lib/types";
import { useTranslations } from "next-intl";
import {
  Flame,
  AlertTriangle,
  Check,
  Copy,
  Download,
  RotateCcw,
  Activity,
  PieChart as PieChartIcon,
  CalendarDays,
  TrendingDown,
  ShieldAlert,
  Sliders,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  calculateCaloriePlan,
  parseCalorieQueryParams,
  generateCaloriePlanCsv,
  convertEnergy,
  lbsToKg,
  kgToLbs,
  ftInToCm,
  cmToFtIn,
  type UnitSystem,
  type EnergyUnit,
  type BiologicalSex,
  type BmrFormula,
  type ActivityLevel,
  type CalorieGoalId,
  type MacroPresetId,
  type CalorieCalculationResult,
} from "@/lib/utils/calorieEngine";

interface CalorieCalculatorViewProps {
  calcDef: CalculatorDef;
  locale?: string;
}

const MACRO_COLORS = ["#518231", "#0ea5e9", "#f59e0b"];

function parseSafeNum(raw: string): number {
  const cleaned = raw.replace(/,/g, "").trim();
  if (cleaned === "" || cleaned === ".") return NaN;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

export function CalorieCalculatorView({ calcDef, locale = "en" }: CalorieCalculatorViewProps) {
  const t = useTranslations("CalorieCalculator");

  const defaultUnit: UnitSystem = locale === "en" ? "imperial" : "metric";
  const [unit, setUnit] = useState<UnitSystem>(defaultUnit);
  const [energyUnit, setEnergyUnit] = useState<EnergyUnit>("kcal");

  // Core biometric inputs (pre-populated for instant interactive feedback!)
  const [ageStr, setAgeStr] = useState<string>("30");
  const [sex, setSex] = useState<BiologicalSex>("male");
  const [weightStr, setWeightStr] = useState<string>(defaultUnit === "imperial" ? "165" : "75");
  const [heightCmStr, setHeightCmStr] = useState<string>("175");
  const [heightFtStr, setHeightFtStr] = useState<string>("5");
  const [heightInStr, setHeightInStr] = useState<string>("9");
  const [activity, setActivity] = useState<ActivityLevel>(1.55);

  // Clinical equation & goals
  const [formula, setFormula] = useState<BmrFormula>("mifflin");
  const [bodyFatStr, setBodyFatStr] = useState<string>("20");
  const [selectedGoal, setSelectedGoal] = useState<CalorieGoalId>("loss");
  const [macroPreset, setMacroPreset] = useState<MacroPresetId>("high-protein");
  const [targetWeightStr, setTargetWeightStr] = useState<string>(defaultUnit === "imperial" ? "155" : "70");

  // Active dashboard tab
  const [activeTab, setActiveTab] = useState<"goals" | "macros" | "zigzag" | "timeline">("goals");
  const [copied, setCopied] = useState<boolean>(false);

  // Hydrate URL query parameters from healthMatrices.ts deep links (?age=30&weight_kg=75&height_cm=175&activity=1.2)
  useEffect(() => {
    if (typeof window === "undefined" || !window.location.search) return;
    const h = parseCalorieQueryParams(window.location.search);
    if (h.age !== undefined) setAgeStr(String(h.age));
    if (h.sex !== undefined) setSex(h.sex);
    if (h.activity !== undefined) setActivity(h.activity);
    if (h.unit === "metric" && h.weightKg !== undefined) {
      setUnit("metric");
      setWeightStr(String(Number(h.weightKg.toFixed(1))));
      setTargetWeightStr(String(Number(Math.max(40, h.weightKg - 5).toFixed(1))));
      if (h.heightCm !== undefined) {
        setHeightCmStr(String(Math.round(h.heightCm)));
        const fi = cmToFtIn(h.heightCm);
        setHeightFtStr(String(fi.ft));
        setHeightInStr(String(fi.inches));
      }
    } else if (h.unit === "imperial" && h.weightKg !== undefined) {
      setUnit("imperial");
      const lb = kgToLbs(h.weightKg);
      setWeightStr(String(Number(lb.toFixed(1))));
      setTargetWeightStr(String(Number(Math.max(90, lb - 10).toFixed(1))));
    } else if (h.heightCm !== undefined) {
      setHeightCmStr(String(Math.round(h.heightCm)));
      const fi = cmToFtIn(h.heightCm);
      setHeightFtStr(String(fi.ft));
      setHeightInStr(String(fi.inches));
    }
  }, []);

  // Lossless Metric <-> US Imperial Unit Switcher (never loses numbers or wipes results!)
  const handleUnitSwitch = useCallback(
    (nextUnit: UnitSystem) => {
      if (nextUnit === unit) return;
      const curW = parseSafeNum(weightStr);
      const curTW = parseSafeNum(targetWeightStr);

      if (nextUnit === "imperial") {
        // Metric -> Imperial
        if (Number.isFinite(curW) && curW > 0) setWeightStr(String(Number(kgToLbs(curW).toFixed(1))));
        if (Number.isFinite(curTW) && curTW > 0) setTargetWeightStr(String(Number(kgToLbs(curTW).toFixed(1))));
        const curCm = parseSafeNum(heightCmStr);
        if (Number.isFinite(curCm) && curCm > 0) {
          const fi = cmToFtIn(curCm);
          setHeightFtStr(String(fi.ft));
          setHeightInStr(String(fi.inches));
        }
      } else {
        // Imperial -> Metric
        if (Number.isFinite(curW) && curW > 0) setWeightStr(String(Number(lbsToKg(curW).toFixed(1))));
        if (Number.isFinite(curTW) && curTW > 0) setTargetWeightStr(String(Number(lbsToKg(curTW).toFixed(1))));
        const ft = parseSafeNum(heightFtStr) || 0;
        const inc = parseSafeNum(heightInStr) || 0;
        if (ft > 0 || inc > 0) {
          setHeightCmStr(String(Math.round(ftInToCm(ft, inc))));
        }
      }
      setUnit(nextUnit);
    },
    [unit, weightStr, targetWeightStr, heightCmStr, heightFtStr, heightInStr]
  );

  const handleReset = useCallback(() => {
    setUnit(defaultUnit);
    setEnergyUnit("kcal");
    setAgeStr("30");
    setSex("male");
    setWeightStr(defaultUnit === "imperial" ? "165" : "75");
    setHeightCmStr("175");
    setHeightFtStr("5");
    setHeightInStr("9");
    setActivity(1.55);
    setFormula("mifflin");
    setBodyFatStr("20");
    setSelectedGoal("loss");
    setMacroPreset("high-protein");
    setTargetWeightStr(defaultUnit === "imperial" ? "155" : "70");
  }, [defaultUnit]);

  // Real-time calculation
  const result = useMemo(() => {
    const age = parseSafeNum(ageStr);
    const rawW = parseSafeNum(weightStr);
    const weightKg = unit === "metric" ? rawW : lbsToKg(rawW);
    const heightCm =
      unit === "metric"
        ? parseSafeNum(heightCmStr)
        : ftInToCm(parseSafeNum(heightFtStr) || 0, parseSafeNum(heightInStr) || 0);

    const rawTW = parseSafeNum(targetWeightStr);
    const targetWeightKg =
      Number.isFinite(rawTW) && rawTW > 0 ? (unit === "metric" ? rawTW : lbsToKg(rawTW)) : undefined;

    const bf = parseSafeNum(bodyFatStr);
    const bodyFatPct = Number.isFinite(bf) ? bf : undefined;

    return calculateCaloriePlan({
      age,
      sex,
      weightKg,
      heightCm,
      activity,
      formula,
      bodyFatPct,
      selectedGoal,
      macroPreset,
      targetWeightKg,
    });
  }, [
    ageStr,
    sex,
    unit,
    weightStr,
    heightCmStr,
    heightFtStr,
    heightInStr,
    activity,
    formula,
    bodyFatStr,
    selectedGoal,
    macroPreset,
    targetWeightStr,
  ]);

  const energyLabel = energyUnit === "kj" ? t("kjDay") : t("caloriesDay");
  const fmtEnergy = (kcal: number) => convertEnergy(kcal, energyUnit).toLocaleString("en-US");

  const goalLabelMap: Record<CalorieGoalId, string> = {
    maintain: t("goalMaintain"),
    "mild-loss": t("goalMildLoss"),
    loss: t("goalLoss"),
    "extreme-loss": t("goalExtremeLoss"),
    "mild-gain": t("goalMildGain"),
    gain: t("goalGain"),
  };

  const handleCopyPlan = async (res: CalorieCalculationResult) => {
    const lines = [
      `${calcDef.title} — Daily Plan (${res.formulaUsed})`,
      `${t("bmrLabel")}: ${fmtEnergy(res.bmr)} ${energyLabel}`,
      `${t("tdeeLabel")}: ${fmtEnergy(res.tdee)} ${energyLabel}`,
      `${goalLabelMap[res.activeTier.id]}: ${fmtEnergy(res.activeTier.safeCalories)} ${energyLabel}`,
      `${t("protein")}: ${res.macros.proteinGrams}g | ${t("carbs")}: ${res.macros.carbsGrams}g | ${t("fat")}: ${res.macros.fatGrams}g`,
    ];
    if (res.timeline?.reachable && res.timeline.estimatedDateIso) {
      lines.push(`${t("timelineDate")}: ${res.timeline.estimatedDateIso} (${res.timeline.weeksToGoal} ${t("timelineWeeksUnit")})`);
    }
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // clipboard denied
    }
  };

  const handleExportCsv = (res: CalorieCalculationResult) => {
    const csv = generateCaloriePlanCsv(res, energyUnit);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus-calorie-plan-${res.activeTier.id}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const macroChartData = useMemo(() => {
    if (!result.ok) return [];
    return [
      { name: t("protein"), value: result.macros.proteinKcal, grams: result.macros.proteinGrams, pct: result.macros.proteinPct, color: MACRO_COLORS[0] },
      { name: t("carbs"), value: result.macros.carbsKcal, grams: result.macros.carbsGrams, pct: result.macros.carbsPct, color: MACRO_COLORS[1] },
      { name: t("fat"), value: result.macros.fatKcal, grams: result.macros.fatGrams, pct: result.macros.fatPct, color: MACRO_COLORS[2] },
    ];
  }, [result, t]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Studio Header */}
      <div className="p-5 sm:p-6 border-b border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-white to-orange-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-orange-950/20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 rounded-xl flex items-center justify-center shrink-0">
            <Flame size={22} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {calcDef.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("studioSubtitle")}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* kcal / kJ toggle */}
          <div
            className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5"
            role="group"
            aria-label={t("energyUnitLabel")}
          >
            {(["kcal", "kj"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setEnergyUnit(u)}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors ${
                  energyUnit === u
                    ? "bg-[#518231] text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                }`}
              >
                {u === "kcal" ? "kcal" : "kJ"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t("reset")}</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="p-5 sm:p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* LEFT COLUMN: Inputs */}
        <div className="lg:col-span-5 space-y-4">
          {/* Unit Switcher */}
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200/70 dark:border-slate-700">
            <button
              type="button"
              onClick={() => handleUnitSwitch("imperial")}
              className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
                unit === "imperial"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {t("imperial")}
            </button>
            <button
              type="button"
              onClick={() => handleUnitSwitch("metric")}
              className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
                unit === "metric"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {t("metric")}
            </button>
          </div>

          {/* Sex & Age */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="cal-sex" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {t("gender")}
              </label>
              <div id="cal-sex" className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/70 dark:border-slate-700">
                {(["male", "female"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSex(s)}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      sex === s
                        ? "bg-[#518231] text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {t(s)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cal-age" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {t("age")}
              </label>
              <input
                id="cal-age"
                name="age"
                type="number"
                min={15}
                max={100}
                value={ageStr}
                onChange={(e) => setAgeStr(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
              />
            </div>
          </div>

          {/* Height & Weight */}
          <div className="grid grid-cols-2 gap-3.5">
            {unit === "metric" ? (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="cal-height-cm" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {t("height")} (cm)
                  </label>
                  <input
                    id="cal-height-cm"
                    name="height_cm"
                    type="number"
                    min={100}
                    max={250}
                    value={heightCmStr}
                    onChange={(e) => setHeightCmStr(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="cal-weight" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {t("weight")} (kg)
                  </label>
                  <input
                    id="cal-weight"
                    name="weight_kg"
                    type="number"
                    step="0.5"
                    min={25}
                    max={350}
                    value={weightStr}
                    onChange={(e) => setWeightStr(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    {t("height")} (ft / in)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      id="cal-height-ft"
                      type="number"
                      min={3}
                      max={8}
                      value={heightFtStr}
                      onChange={(e) => setHeightFtStr(e.target.value)}
                      placeholder="ft"
                      aria-label="Height feet"
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
                    />
                    <input
                      id="cal-height-in"
                      type="number"
                      min={0}
                      max={11.9}
                      step="0.5"
                      value={heightInStr}
                      onChange={(e) => setHeightInStr(e.target.value)}
                      placeholder="in"
                      aria-label="Height inches"
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="cal-weight" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {t("weight")} (lb)
                  </label>
                  <input
                    id="cal-weight"
                    name="weight_lb"
                    type="number"
                    step="0.5"
                    min={55}
                    max={770}
                    value={weightStr}
                    onChange={(e) => setWeightStr(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
                  />
                </div>
              </>
            )}
          </div>

          {/* Activity Level */}
          <div className="space-y-1.5">
            <label htmlFor="cal-activity" className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {t("activity")}
            </label>
            <select
              id="cal-activity"
              name="activity"
              value={String(activity)}
              onChange={(e) => setActivity(Number(e.target.value) as ActivityLevel)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
            >
              <option value="1.2">{t("sedentary")}</option>
              <option value="1.375">{t("light")}</option>
              <option value="1.55">{t("moderate")}</option>
              <option value="1.725">{t("active")}</option>
              <option value="1.9">{t("veryActive")}</option>
            </select>
          </div>

          {/* Clinical BMR Equation & Optional Target Weight */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-1.5">
              <label htmlFor="cal-formula" className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-[#518231] dark:text-[#78ba4b]" />
                <span>{t("formulaLabel")}</span>
              </label>
              <select
                id="cal-formula"
                value={formula}
                onChange={(e) => setFormula(e.target.value as BmrFormula)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
              >
                <option value="mifflin">{t("formulaMifflin")}</option>
                <option value="harris">{t("formulaHarris")}</option>
                <option value="katch">{t("formulaKatch")}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cal-target-weight" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {t("targetWeightLabel")} ({unit === "metric" ? "kg" : "lb"})
              </label>
              <input
                id="cal-target-weight"
                type="number"
                step="0.5"
                value={targetWeightStr}
                onChange={(e) => setTargetWeightStr(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
              />
            </div>
          </div>

          {/* Conditional Body Fat % for Katch-McArdle */}
          {formula === "katch" && (
            <div className="space-y-1.5 p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-[#518231]/25">
              <label htmlFor="cal-bf" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {t("bodyFatLabel")}
              </label>
              <div className="relative">
                <input
                  id="cal-bf"
                  type="number"
                  min={3}
                  max={65}
                  step="0.5"
                  value={bodyFatStr}
                  onChange={(e) => setBodyFatStr(e.target.value)}
                  className="w-full pl-3.5 pr-8 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
                />
                <span className="absolute inset-y-0 right-3 flex items-center text-xs font-bold text-slate-400">%</span>
              </div>
            </div>
          )}

          {/* Clinical Advisory Note */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
            {t("resultWarning")}
          </div>
        </div>

        {/* RIGHT COLUMN: Multi-Tab Results Studio */}
        <div className="lg:col-span-7 bg-slate-50/90 dark:bg-slate-950/60 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 flex flex-col space-y-5">
          {!result.ok ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center min-h-[320px] p-6">
              <AlertTriangle className="w-10 h-10 text-amber-500 mb-3" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{result.message}</p>
            </div>
          ) : (
            <>
              {/* Hero Summary + Actions */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-[#518231]/30 dark:border-[#518231]/40 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#518231] dark:text-[#78ba4b]">
                    {t("dailyTargetLabel")} · {goalLabelMap[result.activeTier.id]}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyPlan(result)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-[#518231]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? t("copied") : t("copyPlan")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportCsv(result)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#518231] hover:bg-[#436b27] text-white transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t("exportCsv")}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tabular-nums tracking-tight">
                    {fmtEnergy(result.activeTier.safeCalories)}
                  </span>
                  <span className="text-sm font-bold text-orange-600 dark:text-orange-400">{energyLabel}</span>
                </div>

                {/* BMR · TDEE · BMI Strip */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-3 text-center">
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                    <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{t("bmrLabel")}</div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {fmtEnergy(result.bmr)}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                    <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{t("tdeeLabel")}</div>
                    <div className="text-sm sm:text-base font-extrabold text-[#518231] dark:text-[#78ba4b] tabular-nums">
                      {fmtEnergy(result.tdee)}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                    <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">{t("bmiLabel")}</div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {result.bmi.toFixed(1)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Clinical Safety Floor Warning */}
              {result.activeTier.belowSafetyFloor && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                  <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{t("safetyFloorAlert", { floor: result.safetyFloorKcal.toLocaleString("en-US") })}</span>
                </div>
              )}

              {/* 4 Output Studio Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-200/70 dark:bg-slate-800 p-1 rounded-xl" role="tablist">
                {(
                  [
                    { id: "goals", label: t("tabGoals"), icon: Activity },
                    { id: "macros", label: t("tabMacros"), icon: PieChartIcon },
                    { id: "zigzag", label: t("tabZigZag"), icon: CalendarDays },
                    { id: "timeline", label: t("tabTimeline"), icon: TrendingDown },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] sm:text-xs font-bold transition-all ${
                        active
                          ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: 6-TIER CALORIE GOAL LADDER */}
              {activeTab === "goals" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.tiers.map((tier) => {
                    const isSelected = tier.id === result.activeTier.id;
                    const paceText =
                      tier.dailyDeltaKcal === 0
                        ? "0"
                        : unit === "imperial"
                        ? `${tier.weeklyChangeLb > 0 ? "+" : ""}${tier.weeklyChangeLb.toFixed(1)} lb ${t("perWeek")}`
                        : `${tier.weeklyChangeKg > 0 ? "+" : ""}${tier.weeklyChangeKg.toFixed(2)} kg ${t("perWeek")}`;

                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedGoal(tier.id)}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          isSelected
                            ? "bg-white dark:bg-slate-900 border-[#518231] ring-2 ring-[#518231]/20 shadow-sm"
                            : "bg-white/80 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-[#518231]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                            {goalLabelMap[tier.id]}
                          </span>
                          {tier.belowSafetyFloor ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300">
                              {t("safetyFloorBadge")}
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {tier.percentOfMaintenance}%
                            </span>
                          )}
                        </div>
                        <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                          {fmtEnergy(tier.safeCalories)}{" "}
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            {energyUnit}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                          {paceText}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* TAB 2: DAILY MACRO TARGETS */}
              {activeTab === "macros" && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: "balanced", key: "macroBalanced" },
                        { id: "high-protein", key: "macroHighProtein" },
                        { id: "low-carb", key: "macroLowCarb" },
                        { id: "keto", key: "macroKeto" },
                      ] as const
                    ).map((mp) => (
                      <button
                        key={mp.id}
                        type="button"
                        onClick={() => setMacroPreset(mp.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                          macroPreset === mp.id
                            ? "bg-[#518231] border-[#518231] text-white"
                            : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {t(mp.key)}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div className="w-full h-[190px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={macroChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={48}
                            outerRadius={76}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {macroChartData.map((m, idx) => (
                              <Cell key={idx} fill={m.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(val: unknown) => `${fmtEnergy(Number(val))} ${energyUnit}`} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-2.5">
                      {macroChartData.map((m) => (
                        <div
                          key={m.name}
                          className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700"
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                            <div>
                              <div className="text-xs font-extrabold text-slate-900 dark:text-white">{m.name}</div>
                              <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                {m.pct}% · {fmtEnergy(m.value)} {energyUnit}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-lg font-black text-slate-900 dark:text-white tabular-nums">
                              {m.grams}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 ml-1">
                              {t("gramsDay")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: 7-DAY ZIG-ZAG CALORIE CYCLING */}
              {activeTab === "zigzag" && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t("zigZagDesc", {
                      weekly: `${fmtEnergy(result.zigZagWeeklyTotal)} ${energyUnit}`,
                    })}
                  </p>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-xs sm:text-sm text-right border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="py-2 px-3 text-left font-bold">{t("zigZagDay")}</th>
                          <th className="py-2 px-3 font-bold">{t("zigZagSchedA")}</th>
                          <th className="py-2 px-3 font-bold">{t("zigZagSchedB")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                        {result.zigZagDays.map((d) => (
                          <tr key={d.dayKey} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="py-2 px-3 text-left font-bold text-slate-900 dark:text-white">
                              {t(d.dayKey)}
                            </td>
                            <td className="py-2 px-3 font-bold text-[#518231] dark:text-[#78ba4b]">
                              {fmtEnergy(d.scheduleA)} {energyUnit}
                            </td>
                            <td className="py-2 px-3 font-semibold text-slate-700 dark:text-slate-300">
                              {fmtEnergy(d.scheduleB)} {energyUnit}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 4: TARGET WEIGHT TIMELINE CHART */}
              {activeTab === "timeline" && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 space-y-4">
                  {!result.timeline ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t("timelineMismatch")}</p>
                  ) : !result.timeline.reachable ? (
                    <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                      {t("timelineMismatch")}
                    </div>
                  ) : result.timeline.direction === "maintain" ? (
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{t("timelineAlready")}</p>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                          <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                            {t("timelineWeeks")}
                          </div>
                          <div className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
                            ~{result.timeline.weeksToGoal} {t("timelineWeeksUnit")}
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                          <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                            {t("timelineDate")}
                          </div>
                          <div className="text-xl font-black text-[#518231] dark:text-[#78ba4b] tabular-nums">
                            {result.timeline.estimatedDateIso || "10+ yrs"}
                          </div>
                        </div>
                      </div>

                      <div className="w-full h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={result.timeline.points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                            <defs>
                              <linearGradient id="weightProjGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#518231" stopOpacity={0.32} />
                                <stop offset="95%" stopColor="#518231" stopOpacity={0.02} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.22} />
                            <XAxis
                              dataKey="week"
                              tickFormatter={(w) => `W${w}`}
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: "#64748b", fontSize: 11 }}
                            />
                            <YAxis
                              domain={["auto", "auto"]}
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: "#64748b", fontSize: 11 }}
                              width={48}
                            />
                            <Tooltip
                              formatter={(val: unknown) => [
                                `${Number(val).toFixed(1)} ${unit === "imperial" ? "lb" : "kg"}`,
                                t("weight"),
                              ]}
                              labelFormatter={(w) => `Week ${w}`}
                            />
                            <Area
                              type="monotone"
                              dataKey={unit === "imperial" ? "weightLb" : "weightKg"}
                              stroke="#518231"
                              strokeWidth={2.5}
                              fill="url(#weightProjGrad)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
