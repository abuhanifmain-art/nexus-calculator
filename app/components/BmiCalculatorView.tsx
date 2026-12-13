"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Link, resolveIntlHref } from "@/i18n/routing";
import { CalculatorDef } from "@/lib/types";
import { useSettings, type UnitSystem } from "@/app/context/SettingsContext";
import {
  Activity,
  Scale,
  Ruler,
  HeartPulse,
  Baby,
  Check,
  Copy,
  Share2,
  Printer,
  Layers,
  Sparkles,
  Info,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  type BmiGender,
  type BmiStandard,
  type BmiCategoryCode,
  type BmiTone,
  kgToLbs,
  lbsToKg,
  cmToInches,
  inchesToCm,
  cmToFeetInches,
  feetInchesToCm,
  computeClinicalBmi,
} from "@/lib/utils/bmiEngine";

interface BmiCalculatorViewProps {
  calcDef: CalculatorDef;
}

const TONE_BADGE: Record<BmiTone, string> = {
  sky: "bg-sky-500/20 text-sky-300 border-sky-400/40",
  emerald: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40",
  amber: "bg-amber-500/20 text-amber-300 border-amber-400/40",
  rose: "bg-rose-500/20 text-rose-300 border-rose-400/40",
  slate: "bg-slate-700 text-slate-300 border-slate-600",
};

const TONE_TEXT: Record<BmiTone, string> = {
  sky: "text-sky-400",
  emerald: "text-emerald-400",
  amber: "text-amber-400",
  rose: "text-rose-400",
  slate: "text-slate-400",
};

function roundClean(n: number, decimals = 1): string {
  if (!Number.isFinite(n)) return "";
  const factor = Math.pow(10, decimals);
  return String(Math.round(n * factor) / factor);
}

export const BmiCalculatorView: React.FC<BmiCalculatorViewProps> = ({ calcDef }) => {
  const { unitSystem, setUnitSystem } = useSettings();
  const t = useTranslations("BmiCalculator");

  const defaultWeightKg = Number(calcDef?.defaultValues?.weightKg ?? 70);
  const defaultHeightCm = Number(calcDef?.defaultValues?.heightCm ?? 175);
  const defaultAge = calcDef?.defaultValues?.age !== undefined ? Number(calcDef.defaultValues.age) : 28;
  const defaultGender: BmiGender = calcDef?.defaultValues?.gender === "female" ? "female" : "male";

  const [unit, setUnit] = useState<UnitSystem>(unitSystem);
  const [ageStr, setAgeStr] = useState<string>(String(defaultAge));
  const [gender, setGender] = useState<BmiGender>(defaultGender);
  const [standard, setStandard] = useState<BmiStandard>("who");

  // Clean string states prevent cursor jumping, allow decimal cm/lbs, and avoid 5' 12" carry issues
  const [weightStr, setWeightStr] = useState<string>(() =>
    unitSystem === "metric" ? roundClean(defaultWeightKg, 1) : roundClean(kgToLbs(defaultWeightKg), 1)
  );
  const [cmStr, setCmStr] = useState<string>(() => roundClean(defaultHeightCm, 1));
  const [feetStr, setFeetStr] = useState<string>(() => String(cmToFeetInches(defaultHeightCm, 1).feet));
  const [inchesStr, setInchesStr] = useState<string>(() => String(cmToFeetInches(defaultHeightCm, 1).inches));
  const [waistStr, setWaistStr] = useState<string>("");

  const [toast, setToast] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const hydratedFromUrlRef = useRef(false);

  const notify = (msg: string, key?: string) => {
    setToast(msg);
    if (key) setCopiedKey(key);
    setTimeout(() => {
      setToast(null);
      if (key) setCopiedKey(null);
    }, 2200);
  };

  // Switch units cleanly while converting currently typed values without drift
  const handleUnitSwitch = (nextUnit: UnitSystem, syncGlobal = true) => {
    if (nextUnit === unit) return;
    const currentWeightNum = Number(weightStr);
    const currentWaistNum = Number(waistStr);

    if (nextUnit === "imperial") {
      // metric -> imperial
      if (Number.isFinite(currentWeightNum) && currentWeightNum > 0) {
        setWeightStr(roundClean(kgToLbs(currentWeightNum), 1));
      }
      const cmVal = Number(cmStr);
      if (Number.isFinite(cmVal) && cmVal > 0) {
        const fi = cmToFeetInches(cmVal, 1);
        setFeetStr(String(fi.feet));
        setInchesStr(String(fi.inches));
      }
      if (waistStr.trim() !== "" && Number.isFinite(currentWaistNum) && currentWaistNum > 0) {
        setWaistStr(roundClean(cmToInches(currentWaistNum), 1));
      }
    } else {
      // imperial -> metric
      if (Number.isFinite(currentWeightNum) && currentWeightNum > 0) {
        setWeightStr(roundClean(lbsToKg(currentWeightNum), 1));
      }
      const ftVal = Number(feetStr);
      const inVal = Number(inchesStr);
      if (Number.isFinite(ftVal) || Number.isFinite(inVal)) {
        const nextCm = feetInchesToCm(Number.isFinite(ftVal) ? ftVal : 0, Number.isFinite(inVal) ? inVal : 0);
        if (nextCm > 0) setCmStr(roundClean(nextCm, 1));
      }
      if (waistStr.trim() !== "" && Number.isFinite(currentWaistNum) && currentWaistNum > 0) {
        setWaistStr(roundClean(inchesToCm(currentWaistNum), 1));
      }
    }

    setUnit(nextUnit);
    if (syncGlobal) setUnitSystem(nextUnit);
  };

  // Sync if user flips global navbar unit switch (unless URL query hydrated a specific unit)
  useEffect(() => {
    if (hydratedFromUrlRef.current) return;
    if (unitSystem !== unit) {
      handleUnitSwitch(unitSystem, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unitSystem]);

  // URL Query Hydration — supports ALL params from healthMatrices.ts & shareable links
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!params.toString()) return;

    const unitParam = params.get("unit");
    const hCm = params.get("height_cm");
    const wKg = params.get("weight_kg");
    const hFt = params.get("height_feet");
    const hIn = params.get("height_inches");
    const wLbs = params.get("weight_lbs");
    const ageP = params.get("age");
    const genderP = params.get("gender");
    const stdP = params.get("standard");
    const waistP = params.get("waist");

    const hasImperialExplicit = unitParam === "imperial" || (!!hFt && !!wLbs && !hCm);
    const targetUnit: UnitSystem =
      unitParam === "metric"
        ? "metric"
        : hasImperialExplicit
        ? "imperial"
        : unitSystem;

    hydratedFromUrlRef.current = true;
    setUnit(targetUnit);

    if (targetUnit === "imperial") {
      if (hFt && !Number.isNaN(Number(hFt))) setFeetStr(hFt);
      if (hIn && !Number.isNaN(Number(hIn))) setInchesStr(hIn);
      else if (hCm && !Number.isNaN(Number(hCm))) {
        const fi = cmToFeetInches(Number(hCm), 1);
        setFeetStr(String(fi.feet));
        setInchesStr(String(fi.inches));
      }
      if (wLbs && !Number.isNaN(Number(wLbs))) setWeightStr(wLbs);
      else if (wKg && !Number.isNaN(Number(wKg))) setWeightStr(roundClean(kgToLbs(Number(wKg)), 1));
    } else {
      if (hCm && !Number.isNaN(Number(hCm))) setCmStr(hCm);
      else if (hFt && !Number.isNaN(Number(hFt))) {
        const cmVal = feetInchesToCm(Number(hFt), Number(hIn || 0));
        setCmStr(roundClean(cmVal, 1));
      }
      if (wKg && !Number.isNaN(Number(wKg))) setWeightStr(wKg);
      else if (wLbs && !Number.isNaN(Number(wLbs))) setWeightStr(roundClean(lbsToKg(Number(wLbs)), 1));
    }

    if (ageP && !Number.isNaN(Number(ageP))) setAgeStr(ageP);
    if (genderP === "male" || genderP === "female") setGender(genderP);
    if (stdP === "who" || stdP === "asian") setStandard(stdP);
    if (waistP && !Number.isNaN(Number(waistP))) setWaistStr(waistP);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Derive metric values for engine
  const weightKg = useMemo(() => {
    const n = Number(weightStr);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return unit === "metric" ? n : lbsToKg(n);
  }, [weightStr, unit]);

  const heightCm = useMemo(() => {
    if (unit === "metric") {
      const n = Number(cmStr);
      return Number.isFinite(n) && n > 0 ? n : 0;
    }
    const f = Number(feetStr);
    const i = Number(inchesStr);
    return feetInchesToCm(Number.isFinite(f) ? f : 0, Number.isFinite(i) ? i : 0);
  }, [unit, cmStr, feetStr, inchesStr]);

  const ageNum = useMemo(() => {
    if (ageStr.trim() === "") return undefined;
    const n = Number(ageStr);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  }, [ageStr]);

  const waistCm = useMemo(() => {
    if (waistStr.trim() === "") return undefined;
    const n = Number(waistStr);
    if (!Number.isFinite(n) || n <= 0) return undefined;
    return unit === "metric" ? n : inchesToCm(n);
  }, [waistStr, unit]);

  const report = useMemo(
    () =>
      computeClinicalBmi({
        weightKg,
        heightCm,
        age: ageNum,
        gender,
        standard,
        waistCm,
      }),
    [weightKg, heightCm, ageNum, gender, standard, waistCm]
  );

  const applyPreset = (pAge: number, pGender: BmiGender, pHeightCm: number, pWeightKg: number) => {
    setAgeStr(String(pAge));
    setGender(pGender);
    if (unit === "metric") {
      setCmStr(roundClean(pHeightCm, 1));
      setWeightStr(roundClean(pWeightKg, 1));
    } else {
      const fi = cmToFeetInches(pHeightCm, 1);
      setFeetStr(String(fi.feet));
      setInchesStr(String(fi.inches));
      setWeightStr(roundClean(kgToLbs(pWeightKg), 1));
    }
  };

  const formatWeight = (kg: number) => {
    if (unit === "metric") return `${kg.toFixed(1)} kg`;
    return `${kgToLbs(kg).toFixed(1)} lbs`;
  };

  const formatWaist = (cm: number) => {
    if (unit === "metric") return `${cm.toFixed(1)} cm`;
    return `${cmToInches(cm).toFixed(1)} in`;
  };

  const getCategoryLabel = (code: BmiCategoryCode): string => {
    switch (code) {
      case "severe_thinness":
        return t("catSevereThinness");
      case "moderate_thinness":
        return t("catModerateThinness");
      case "mild_thinness":
        return t("catMildThinness");
      case "normal":
        return t("normalWeight");
      case "overweight":
        return t("overweight");
      case "obese_1":
        return t("catObese1");
      case "obese_2":
        return t("catObese2");
      case "obese_3":
        return t("catObese3");
      case "pediatric_underweight":
        return t("pedUnderweight");
      case "pediatric_healthy":
        return t("pedHealthy");
      case "pediatric_overweight":
        return t("pedOverweight");
      case "pediatric_obese":
        return t("pedObese");
      default:
        return t("invalidInput");
    }
  };

  // Gauge geometry: mathematically exact percentage positioning for BOTH Adult BMI (12–42) & Pediatric CDC Percentile (0–100%)
  const gaugeData = useMemo(() => {
    if (report.isPediatric && report.pediatric) {
      return {
        pointerPct: Math.max(0, Math.min(100, report.pediatric.percentile)),
        segments: [
          { width: 5, color: "bg-sky-400", label: "<5th" },
          { width: 80, color: "bg-emerald-400", label: "5th–85th" },
          { width: 10, color: "bg-amber-400", label: "85th–95th" },
          { width: 5, color: "bg-rose-500", label: "≥95th" },
        ],
        ticks: [
          { pct: 0, label: "0%" },
          { pct: 5, label: "5th" },
          { pct: 50, label: "50th" },
          { pct: 85, label: "85th" },
          { pct: 95, label: "95th" },
        ],
      };
    }

    const minB = 12;
    const maxB = 42;
    const span = maxB - minB;
    const ow = standard === "asian" ? 23.0 : 25.0;
    const ob = standard === "asian" ? 27.5 : 30.0;
    const toPct = (v: number) => Math.max(0, Math.min(100, ((v - minB) / span) * 100));

    const p185 = toPct(18.5);
    const pOw = toPct(ow);
    const pOb = toPct(ob);

    return {
      pointerPct: toPct(report.bmi),
      segments: [
        { width: p185, color: "bg-sky-400", label: "<18.5" },
        { width: pOw - p185, color: "bg-emerald-400", label: `18.5–${(ow - 0.1).toFixed(1)}` },
        { width: pOb - pOw, color: "bg-amber-400", label: `${ow}–${(ob - 0.1).toFixed(1)}` },
        { width: 100 - pOb, color: "bg-rose-500", label: `≥${ob}` },
      ],
      ticks: [
        { pct: 0, label: "12" },
        { pct: p185, label: "18.5" },
        { pct: pOw, label: String(ow) },
        { pct: pOb, label: String(ob) },
        { pct: 100, label: "42+" },
      ],
    };
  }, [report.isPediatric, report.pediatric, report.bmi, standard]);

  const handleCopySummary = () => {
    if (!report.valid) return;
    const parts = [
      `BMI: ${report.bmi.toFixed(1)} (${getCategoryLabel(report.categoryCode)})`,
      report.isPediatric && report.pediatric
        ? `CDC Percentile: ${report.pediatric.percentile.toFixed(1)}th (Z: ${report.pediatric.zScore.toFixed(2)})`
        : `Standard: ${standard === "asian" ? "WHO Asian-Pacific" : "WHO Global"}`,
      `Healthy Weight: ${formatWeight(report.healthyWeightRangeKg.min)} – ${formatWeight(report.healthyWeightRangeKg.max)}`,
      `BMI Prime: ${report.bmiPrime.toFixed(2)} | New BMI: ${report.newBmi.toFixed(1)} | Ponderal: ${report.ponderalIndex.toFixed(2)} kg/m³`,
    ];
    if (report.bodyFatPercentage !== null) {
      parts.push(`Est. Body Fat (Deurenberg): ${report.bodyFatPercentage.toFixed(1)}%`);
    }
    if (report.whtr) {
      parts.push(`Waist-to-Height Ratio: ${report.whtr.ratio.toFixed(2)}`);
    }
    navigator.clipboard.writeText(parts.join("\n")).then(() => notify(t("toastCopied"), "copy"));
  };

  const handleShareLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("unit", unit);
    if (unit === "metric") {
      url.searchParams.set("height_cm", cmStr);
      url.searchParams.set("weight_kg", weightStr);
    } else {
      url.searchParams.set("height_feet", feetStr);
      url.searchParams.set("height_inches", inchesStr);
      url.searchParams.set("weight_lbs", weightStr);
    }
    if (ageStr) url.searchParams.set("age", ageStr);
    url.searchParams.set("gender", gender);
    if (!report.isPediatric && standard !== "who") url.searchParams.set("standard", standard);
    if (waistStr) url.searchParams.set("waist", waistStr);
    navigator.clipboard.writeText(url.toString()).then(() => notify(t("toastLinkCopied"), "share"));
  };

  const activeSlug = calcDef?.slug ?? "bmi-calculator";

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

      {/* Topical Health & BMI Hub Bar */}
      <div className="bg-slate-100 dark:bg-slate-900/80 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between overflow-x-auto gap-2">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider px-3 flex items-center gap-1.5 shrink-0">
          <Layers size={14} className="text-[#518231]" />
          {t("hubLabel")}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {[
            { slug: "bmi-calculator", label: t("hubGeneral") },
            { slug: "bmi-calculator-for-men", label: t("hubMen") },
            { slug: "bmi-calculator-for-women", label: t("hubWomen") },
            { slug: "body-fat-calculator", label: t("hubBodyFat") },
            { slug: "ideal-weight-calculator", label: t("hubIdealWeight") },
            { slug: "calorie-calculator", label: t("hubCalories") },
            { slug: "height-calculator", label: t("hubHeight") },
          ].map((item) => {
            const isActive = activeSlug === item.slug;
            return isActive ? (
              <span
                key={item.slug}
                className="px-3 py-1.5 bg-[#518231] text-white rounded-xl text-xs font-bold shadow-sm"
              >
                {item.label}
              </span>
            ) : (
              <Link
                key={item.slug}
                href={resolveIntlHref(`/calculators/${item.slug}`)}
                className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Calculator Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header Bar + In-Card Unit Switcher */}
        <div className="p-5 sm:p-6 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#518231]/10 text-[#518231] dark:text-emerald-400 rounded-xl shrink-0">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {calcDef?.title || t("title")}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {t("subtitle")}
              </p>
            </div>
          </div>

          {/* Instant Metric / Imperial Toggle */}
          <div
            role="group"
            aria-label={t("unitToggleAria")}
            className="inline-flex p-1 bg-slate-200/80 dark:bg-slate-800 rounded-xl border border-slate-300/60 dark:border-slate-700 self-start sm:self-auto shrink-0"
          >
            <button
              type="button"
              onClick={() => handleUnitSwitch("metric")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                unit === "metric"
                  ? "bg-[#518231] text-white shadow-sm"
                  : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t("metric")} (kg / cm)
            </button>
            <button
              type="button"
              onClick={() => handleUnitSwitch("imperial")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                unit === "imperial"
                  ? "bg-[#518231] text-white shadow-sm"
                  : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t("imperial")} (lbs / ft)
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          {/* Quick Profile Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1 mr-1">
              <Sparkles size={12} className="text-[#518231]" />
              {t("presetsLabel")}
            </span>
            <button
              type="button"
              onClick={() => applyPreset(30, "male", 178, 76)}
              className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-[#518231] transition-colors"
            >
              {t("presetAdultMale")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(28, "female", 164, 60)}
              className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-[#518231] transition-colors"
            >
              {t("presetAdultFemale")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(15, "male", 170, 58)}
              className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-[#518231] transition-colors"
            >
              {t("presetTeen")}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(10, "female", 138, 32)}
              className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-[#518231] transition-colors"
            >
              {t("presetChild")}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: Input Panel */}
            <div className="lg:col-span-5 space-y-4 bg-slate-50 dark:bg-slate-950/70 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
              {/* Age & Sex */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bmi-age" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    {t("age")} (2–120)
                  </label>
                  <input
                    id="bmi-age"
                    type="number"
                    min={2}
                    max={120}
                    step="1"
                    value={ageStr}
                    onChange={(e) => setAgeStr(e.target.value)}
                    className="w-full h-11 px-3.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    {t("gender")}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 h-11 p-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setGender("male")}
                      className={`rounded-lg text-xs font-bold transition-all ${
                        gender === "male"
                          ? "bg-[#518231] text-white shadow-sm"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {t("male")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setGender("female")}
                      className={`rounded-lg text-xs font-bold transition-all ${
                        gender === "female"
                          ? "bg-[#518231] text-white shadow-sm"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {t("female")}
                    </button>
                  </div>
                </div>
              </div>

              {/* Weight Input */}
              <div>
                <label htmlFor="bmi-weight" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  {t("weightPrm", { unit: unit === "metric" ? "kg" : "lbs" })}
                </label>
                <div className="relative">
                  <Scale size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="bmi-weight"
                    type="number"
                    step="any"
                    min={1}
                    value={weightStr}
                    onChange={(e) => setWeightStr(e.target.value)}
                    className="w-full h-11 pl-10 pr-12 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    {unit === "metric" ? "kg" : "lbs"}
                  </span>
                </div>
              </div>

              {/* Height Input */}
              <div>
                <label htmlFor="bmi-height-main" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  {t("height")} ({unit === "metric" ? "cm" : "ft / in"})
                </label>
                {unit === "metric" ? (
                  <div className="relative">
                    <Ruler size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="bmi-height-main"
                      type="number"
                      step="any"
                      min={40}
                      max={280}
                      value={cmStr}
                      onChange={(e) => setCmStr(e.target.value)}
                      className="w-full h-11 pl-10 pr-12 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      cm
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                      <input
                        id="bmi-height-main"
                        aria-label={t("feetAria")}
                        type="number"
                        step="1"
                        min={1}
                        max={9}
                        value={feetStr}
                        onChange={(e) => setFeetStr(e.target.value)}
                        className="w-full h-11 pl-3.5 pr-9 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        ft
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        aria-label={t("inchesAria")}
                        type="number"
                        step="0.5"
                        min={0}
                        max={11.9}
                        value={inchesStr}
                        onChange={(e) => setInchesStr(e.target.value)}
                        className="w-full h-11 pl-3.5 pr-9 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        in
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Optional Waist Circumference (WHtR Cardiometabolic Check) */}
              <div>
                <label htmlFor="bmi-waist" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  {t("waistOptional", { unit: unit === "metric" ? "cm" : "in" })}
                </label>
                <div className="relative">
                  <HeartPulse size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="bmi-waist"
                    type="number"
                    step="any"
                    min={20}
                    placeholder={unit === "metric" ? "e.g. 82" : "e.g. 32"}
                    value={waistStr}
                    onChange={(e) => setWaistStr(e.target.value)}
                    className="w-full h-11 pl-10 pr-12 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    {unit === "metric" ? "cm" : "in"}
                  </span>
                </div>
              </div>

              {/* Clinical Standard Selector (Adults) OR Pediatric Mode Indicator (Ages 2–19) */}
              {report.isPediatric ? (
                <div className="p-3.5 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-2xl text-xs text-sky-900 dark:text-sky-200 flex items-start gap-2.5">
                  <Baby size={17} className="shrink-0 text-sky-600 dark:text-sky-400 mt-0.5" />
                  <div>
                    <span className="font-bold block">{t("pediatricBadgeTitle")}</span>
                    <span className="opacity-90">{t("pediatricBadgeDesc")}</span>
                  </div>
                </div>
              ) : (
                <div className="pt-1 space-y-1.5">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    {t("standardLabel")}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setStandard("who")}
                      className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${
                        standard === "who"
                          ? "bg-[#518231] text-white shadow-sm"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {t("standardWho")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStandard("asian")}
                      className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${
                        standard === "asian"
                          ? "bg-[#518231] text-white shadow-sm"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {t("standardAsian")}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: Dark-Mode Results Cockpit */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-800 space-y-6">
                {/* Primary Score + Badge */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      {report.isPediatric ? t("pediatricBmiTitle") : t("yourBmi")}
                    </span>
                    <div className="flex items-baseline gap-2.5 mt-1">
                      <span className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-white">
                        {report.valid ? report.bmi.toFixed(1) : "---"}
                      </span>
                      <span className="text-sm font-bold text-slate-400">kg/m²</span>
                    </div>
                  </div>

                  {report.valid && (
                    <div className="flex flex-col sm:items-end gap-1.5">
                      <span
                        className={`inline-flex items-center px-4 py-1.5 rounded-full text-xs sm:text-sm font-extrabold border ${TONE_BADGE[report.tone]}`}
                      >
                        {getCategoryLabel(report.categoryCode)}
                      </span>
                      {report.isPediatric && report.pediatric && (
                        <span className="text-xs font-mono font-bold text-sky-300">
                          {t("percentileReadout", {
                            pct: report.pediatric.percentile.toFixed(1),
                            z: report.pediatric.zScore.toFixed(2),
                          })}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Mathematically Aligned BMI / CDC Percentile Gauge */}
                {report.valid && (
                  <div className="space-y-2.5 pt-2">
                    <div className="relative pt-3">
                      {/* Segmented Bar */}
                      <div className="flex h-3.5 w-full rounded-full overflow-hidden bg-slate-800 shadow-inner">
                        {gaugeData.segments.map((seg, idx) => (
                          <div
                            key={idx}
                            className={`${seg.color} h-full`}
                            style={{ width: `${seg.width}%` }}
                            title={seg.label}
                          />
                        ))}
                      </div>
                      {/* Exact Pointer */}
                      <div
                        className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-500 ease-out"
                        style={{ left: `${gaugeData.pointerPct}%` }}
                      >
                        <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white" />
                        <div className="w-1 h-4 bg-white rounded-b shadow" />
                      </div>
                    </div>

                    {/* Exact Tick Labels Positioned at True Percentage Boundaries */}
                    <div className="relative h-4 text-[10px] font-mono font-bold text-slate-400">
                      {gaugeData.ticks.map((tk, idx) => (
                        <span
                          key={idx}
                          className={`absolute top-0 ${
                            idx === 0
                              ? "left-0"
                              : idx === gaugeData.ticks.length - 1
                              ? "right-0"
                              : "-translate-x-1/2"
                          }`}
                          style={
                            idx === 0 || idx === gaugeData.ticks.length - 1
                              ? undefined
                              : { left: `${tk.pct}%` }
                          }
                        >
                          {tk.label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Healthy Weight Target + Actionable Weight Delta */}
                {report.valid && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-800">
                    <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                        {t("healthyWeightRange")}
                      </span>
                      <span className="text-lg font-black font-mono text-emerald-300 mt-1 block">
                        {formatWeight(report.healthyWeightRangeKg.min)} – {formatWeight(report.healthyWeightRangeKg.max)}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        BMI {report.healthyBmiRange.min.toFixed(1)} – {report.healthyBmiRange.max.toFixed(1)}
                      </span>
                    </div>

                    <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
                      {report.weightDeltaKg === 0 ? (
                        <>
                          <Check size={20} className="text-emerald-400 shrink-0" />
                          <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                              {t("goalStatusLabel")}
                            </span>
                            <span className="text-xs font-bold text-white">{t("goalInRange")}</span>
                          </div>
                        </>
                      ) : report.weightDeltaKg < 0 ? (
                        <>
                          <TrendingDown size={20} className="text-amber-400 shrink-0" />
                          <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block">
                              {t("goalStatusLabel")}
                            </span>
                            <span className="text-xs font-bold text-white">
                              {t("goalLose", { amount: formatWeight(Math.abs(report.weightDeltaKg)) })}
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <TrendingUp size={20} className="text-sky-400 shrink-0" />
                          <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400 block">
                              {t("goalStatusLabel")}
                            </span>
                            <span className="text-xs font-bold text-white">
                              {t("goalGain", { amount: formatWeight(report.weightDeltaKg) })}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Toolbar */}
                {report.valid && (
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="h-8 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-white flex items-center gap-1.5"
                    >
                      {copiedKey === "copy" ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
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
                )}
              </div>

              {/* Clinical Secondary Metrics Grid */}
              {report.valid && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                      {t("bmiPrime")}
                    </span>
                    <span className="text-xl font-black font-mono text-slate-900 dark:text-white mt-1 block">
                      {report.bmiPrime.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {report.bmiPrime <= 1 ? t("primeWithin") : t("primeAbove")}
                    </span>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                      {t("newBmi")}
                    </span>
                    <span className="text-xl font-black font-mono text-slate-900 dark:text-white mt-1 block">
                      {report.newBmi.toFixed(1)}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {t("newBmiHint")}
                    </span>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                      {t("bfp")}
                    </span>
                    <span className="text-xl font-black font-mono text-slate-900 dark:text-white mt-1 block">
                      {report.bodyFatPercentage !== null ? `${report.bodyFatPercentage.toFixed(1)}%` : "---"}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      Deurenberg
                    </span>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                      {t("ponderalIndex")}
                    </span>
                    <span className="text-xl font-black font-mono text-slate-900 dark:text-white mt-1 block">
                      {report.ponderalIndex.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      kg/m³ (11–14)
                    </span>
                  </div>
                </div>
              )}

              {/* Optional WHtR Cardiometabolic Risk Card */}
              {report.valid && report.whtr && (
                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <HeartPulse size={18} className={TONE_TEXT[report.whtr.tone]} />
                    <div>
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white block">
                        {t("whtrTitle")}: <span className="font-mono">{report.whtr.ratio.toFixed(2)}</span> —{" "}
                        <span className={TONE_TEXT[report.whtr.tone]}>{t(report.whtr.status)}</span>
                      </span>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400">
                        {t("whtrBenchmark", { maxWaist: formatWaist(report.whtr.maxHealthyWaistCm) })}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Pediatric Reference Row (Ages 2–19) */}
              {report.valid && report.isPediatric && report.pediatric && (
                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
                  <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Info size={14} className="text-[#518231]" />
                    {t("pediatricCutoffsTitle", {
                      age: report.pediatric.ageYears,
                      sex: gender === "male" ? t("male") : t("female"),
                    })}
                  </div>
                  <div className="grid grid-cols-4 gap-2 font-mono text-[11px] pt-1">
                    <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-sky-600 dark:text-sky-400 font-bold block">5th</span>
                      <span className="font-black text-slate-900 dark:text-white">{report.pediatric.p5Bmi.toFixed(1)}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold block">50th</span>
                      <span className="font-black text-slate-900 dark:text-white">{report.pediatric.p50Bmi.toFixed(1)}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-amber-600 dark:text-amber-400 font-bold block">85th</span>
                      <span className="font-black text-slate-900 dark:text-white">{report.pediatric.p85Bmi.toFixed(1)}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-rose-600 dark:text-rose-400 font-bold block">95th</span>
                      <span className="font-black text-slate-900 dark:text-white">{report.pediatric.p95Bmi.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
