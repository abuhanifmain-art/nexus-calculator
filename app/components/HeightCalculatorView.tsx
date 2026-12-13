"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Link, resolveIntlHref } from "@/i18n/routing";
import { CalculatorDef } from "@/lib/types";
import { InlineMath, BlockMath } from "@/app/components/KatexMath";
import {
  Ruler,
  Users,
  Baby,
  Scale,
  ArrowLeftRight,
  Copy,
  Check,
  Download,
  RotateCcw,
  Activity,
  Share2,
  Printer,
  Plus,
  Trash2,
  Layers,
  Sparkles,
} from "lucide-react";
import {
  type HeightTab,
  type HeightUnitSystem,
  type Sex,
  type PredictionMethod,
  type CompareSubject,
  REGIONAL_HEIGHT_DATA,
  convertHeightFromCm,
  cmToFtIn,
  ftInToCm,
  formatFtIn,
  predictChildAdultHeight,
  calculateHeightPercentile,
  calculateHeightBmi,
  clampNum,
} from "@/lib/utils/heightEngine";

interface HeightCalculatorViewProps {
  calcDef: CalculatorDef;
  locale?: string;
}

const SILHOUETTE_COLORS = ["#518231", "#3b82f6", "#f59e0b", "#8b5cf6"];

const QUICK_CONVERTER_CM = [155, 160, 165, 170, 175, 180, 183, 190];

export function HeightCalculatorView({ calcDef }: HeightCalculatorViewProps) {
  const t = useTranslations("HeightCalculator");

  const [activeTab, setActiveTab] = useState<HeightTab>("converter");
  const [unitSystem, setUnitSystem] = useState<HeightUnitSystem>("metric");

  // TAB 1: Converter canonical height (cm) + active-field string buffer (prevents cursor jump!)
  const [convCm, setConvCm] = useState<number>(175.26);
  const [activeField, setActiveField] = useState<"cm" | "m" | "mm" | "ft" | "in" | "totalIn" | null>(null);
  const [draftStr, setDraftStr] = useState<string>("");
  const [precision, setPrecision] = useState<number>(1);
  const [fractionDenom, setFractionDenom] = useState<number>(8);

  // TAB 2: Child Adult Height Predictor (Khamis-Roche + Mid-Parental + Toddler 2x)
  const [predMethod, setPredMethod] = useState<PredictionMethod>("khamis_roche");
  const [childSex, setChildSex] = useState<Sex>("male");
  const [childAgeYears, setChildAgeYears] = useState<number>(10);
  const [childHeightCm, setChildHeightCm] = useState<number>(138.5);
  const [childWeightKg, setChildWeightKg] = useState<number>(32.0);
  const [fatherCm, setFatherCm] = useState<number>(178.0);
  const [motherCm, setMotherCm] = useState<number>(164.0);

  // TAB 3: Multi-Person Visual Silhouette Comparison (2 to 4 subjects)
  const [subjects, setSubjects] = useState<CompareSubject[]>([
    { id: "s1", name: "Person A", heightCm: 175, color: SILHOUETTE_COLORS[0] },
    { id: "s2", name: "Person B", heightCm: 164, color: SILHOUETTE_COLORS[1] },
  ]);

  // TAB 4: Adult Regional Height Percentile
  const [pctSex, setPctSex] = useState<Sex>("male");
  const [pctHeightCm, setPctHeightCm] = useState<number>(175);
  const [regionId, setRegionId] = useState<string>("us");

  // TAB 5: Height-Linked BMI & Healthy Weight
  const [bmiHeightCm, setBmiHeightCm] = useState<number>(175);
  const [bmiWeightKg, setBmiWeightKg] = useState<number>(70);

  // Toast / Copy Feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = (msg: string, id?: string) => {
    setToastMsg(msg);
    if (id) setCopiedId(id);
    setTimeout(() => {
      setToastMsg(null);
      if (id) setCopiedId(null);
    }, 2400);
  };

  // URL Query Hydration (supports matrix deep-links ?cm=175, ?height_cm=175, ?ft=5&in=9, ?tab=predictor)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!params.toString()) return;

    const tabP = params.get("tab")?.toLowerCase();
    if (tabP === "converter" || tabP === "predictor" || tabP === "compare" || tabP === "percentile" || tabP === "bmi") {
      setActiveTab(tabP);
    }
    const unitP = params.get("unit")?.toLowerCase();
    if (unitP === "imperial" || unitP === "metric") {
      setUnitSystem(unitP);
    }

    const cmParam = params.get("cm") || params.get("height_cm");
    const ftParam = params.get("ft");
    const inParam = params.get("in");

    let hydratedCm: number | null = null;
    if (cmParam && Number.isFinite(parseFloat(cmParam))) {
      hydratedCm = clampNum(parseFloat(cmParam), 30, 300, 175);
    } else if (ftParam && Number.isFinite(parseFloat(ftParam))) {
      hydratedCm = clampNum(ftInToCm(parseFloat(ftParam), parseFloat(inParam || "0") || 0), 30, 300, 175);
      setUnitSystem("imperial");
    }

    if (hydratedCm !== null) {
      setConvCm(hydratedCm);
      setPctHeightCm(hydratedCm);
      setBmiHeightCm(hydratedCm);
      setSubjects((prev) => prev.map((s, idx) => (idx === 0 ? { ...s, heightCm: hydratedCm as number } : s)));
    }
  }, []);

  // Derived Calculations
  const converted = useMemo(() => convertHeightFromCm(convCm, fractionDenom), [convCm, fractionDenom]);

  const prediction = useMemo(
    () =>
      predictChildAdultHeight({
        method: predMethod,
        sex: childSex,
        childAgeYears,
        childHeightCm,
        childWeightKg,
        fatherHeightCm: fatherCm,
        motherHeightCm: motherCm,
      }),
    [predMethod, childSex, childAgeYears, childHeightCm, childWeightKg, fatherCm, motherCm]
  );

  const percentileRes = useMemo(
    () => calculateHeightPercentile(pctHeightCm, pctSex, regionId),
    [pctHeightCm, pctSex, regionId]
  );

  const bmiRes = useMemo(() => calculateHeightBmi(bmiHeightCm, bmiWeightKg), [bmiHeightCm, bmiWeightKg]);

  // Dynamic SVG Bell Curve Geometry (Tab 4)
  const bellCurve = useMemo(() => {
    const w = 420;
    const h = 155;
    const padL = 22;
    const padR = 22;
    const padT = 18;
    const padB = 26;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;
    const zMin = -3.4;
    const zMax = 3.4;
    const toX = (z: number) => padL + ((clampNum(z, zMin, zMax, 0) - zMin) / (zMax - zMin)) * innerW;
    const gauss = (z: number) => Math.exp(-0.5 * z * z);
    const toY = (z: number) => padT + innerH - gauss(z) * innerH;

    const steps = 68;
    const pts: Array<{ z: number; x: number; y: number }> = [];
    for (let i = 0; i <= steps; i++) {
      const z = zMin + (i / steps) * (zMax - zMin);
      pts.push({ z, x: toX(z), y: toY(z) });
    }
    const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

    const userZ = clampNum(percentileRes.zScore, zMin, zMax, 0);
    const shadedPts = pts.filter((p) => p.z <= userZ);
    const userX = toX(userZ);
    const userY = toY(userZ);
    const baseY = padT + innerH;
    const areaD =
      shadedPts.length > 0
        ? `M ${toX(zMin).toFixed(1)} ${baseY.toFixed(1)} ` +
          shadedPts.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") +
          ` L ${userX.toFixed(1)} ${userY.toFixed(1)} L ${userX.toFixed(1)} ${baseY.toFixed(1)} Z`
        : "";

    return { w, h, padT, innerH, baseY, lineD, areaD, userX, userY, meanX: toX(0) };
  }, [percentileRes.zScore]);

  // Dynamic Auto-Scaling Silhouette Viewport (Tab 3 — NEVER clips tall or short heights!)
  const silhouetteScale = useMemo(() => {
    const maxCm = Math.max(200, ...subjects.map((s) => s.heightCm));
    const scaleTopCm = Math.ceil((maxCm + 25) / 20) * 20;
    const gridMarks: number[] = [];
    const step = scaleTopCm > 260 ? 50 : 40;
    for (let v = step; v < scaleTopCm; v += step) {
      gridMarks.push(v);
    }
    return { scaleTopCm, gridMarks };
  }, [subjects]);

  // Converter Input Display Helpers (Active-field safe!)
  const cmDisplay = activeField === "cm" ? draftStr : converted.cm.toFixed(precision);
  const mDisplay = activeField === "m" ? draftStr : converted.meters.toFixed(precision + 2);
  const mmDisplay = activeField === "mm" ? draftStr : converted.mm.toFixed(0);
  const ftDisplay = activeField === "ft" ? draftStr : String(converted.feet);
  const inDisplay = activeField === "in" ? draftStr : converted.inches.toFixed(precision);
  const totalInDisplay = activeField === "totalIn" ? draftStr : converted.totalInches.toFixed(precision);

  // Actions: Copy, Share Link, Download TXT/CSV/JSON
  const buildSummaryText = (): string => {
    if (activeTab === "converter") {
      return `${converted.cm.toFixed(precision)} cm = ${converted.meters.toFixed(precision + 2)} m = ${formatFtIn(converted.cm, precision)} (${converted.fractionalDisplay}) = ${converted.totalInches.toFixed(precision)} in`;
    }
    if (activeTab === "predictor") {
      return `${t("tabPredictor")} (${predMethod.toUpperCase()} · ${childSex}): ${prediction.predictedCm.toFixed(1)} cm (${formatFtIn(prediction.predictedCm, 1)}) | Range: ${prediction.lowCm.toFixed(1)}–${prediction.highCm.toFixed(1)} cm`;
    }
    if (activeTab === "compare") {
      const sorted = [...subjects].sort((a, b) => b.heightCm - a.heightCm);
      const span = sorted.length >= 2 ? sorted[0].heightCm - sorted[sorted.length - 1].heightCm : 0;
      return `${subjects.map((s) => `${s.name}: ${s.heightCm.toFixed(1)} cm (${formatFtIn(s.heightCm, 1)})`).join(" | ")} | Gap: ${span.toFixed(1)} cm`;
    }
    if (activeTab === "percentile") {
      return `${pctHeightCm.toFixed(1)} cm (${formatFtIn(pctHeightCm, 1)}) · ${regionId.toUpperCase()} (${pctSex}): ${percentileRes.percentile.toFixed(1)}th percentile (Z = ${percentileRes.zScore.toFixed(2)})`;
    }
    return `Height: ${bmiHeightCm.toFixed(1)} cm | Weight: ${bmiWeightKg.toFixed(1)} kg | BMI: ${bmiRes.bmi.toFixed(1)} | Healthy: ${bmiRes.minHealthyKg.toFixed(1)}–${bmiRes.maxHealthyKg.toFixed(1)} kg`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(buildSummaryText()).then(() => notify(t("toastCopied"), "copy"));
  };

  const handleShareLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("tab", activeTab);
    url.searchParams.set("unit", unitSystem);
    const activeCm =
      activeTab === "converter"
        ? convCm
        : activeTab === "percentile"
        ? pctHeightCm
        : activeTab === "bmi"
        ? bmiHeightCm
        : subjects[0]?.heightCm ?? 175;
    url.searchParams.set("cm", activeCm.toFixed(1));
    navigator.clipboard.writeText(url.toString()).then(() => notify(t("toastLinkCopied"), "share"));
  };

  const handleDownloadTxt = () => {
    const content = `Nexus ${calcDef.title}\n========================================\n${buildSummaryText()}\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "nexus-height-report.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleReset = () => {
    setActiveField(null);
    if (activeTab === "converter") {
      setConvCm(175.26);
      setPrecision(1);
      setFractionDenom(8);
    } else if (activeTab === "predictor") {
      setPredMethod("khamis_roche");
      setChildSex("male");
      setChildAgeYears(10);
      setChildHeightCm(138.5);
      setChildWeightKg(32.0);
      setFatherCm(178.0);
      setMotherCm(164.0);
    } else if (activeTab === "compare") {
      setSubjects([
        { id: "s1", name: "Person A", heightCm: 175, color: SILHOUETTE_COLORS[0] },
        { id: "s2", name: "Person B", heightCm: 164, color: SILHOUETTE_COLORS[1] },
      ]);
    } else if (activeTab === "percentile") {
      setPctSex("male");
      setPctHeightCm(175);
      setRegionId("us");
    } else {
      setBmiHeightCm(175);
      setBmiWeightKg(70);
    }
  };

  const addSubject = (name?: string, heightCm = 175) => {
    if (subjects.length >= 4) return;
    const idx = subjects.length;
    setSubjects((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}-${idx}`,
        name: name || `${t("subjectLabel")} ${String.fromCharCode(65 + idx)}`,
        heightCm,
        color: SILHOUETTE_COLORS[idx % SILHOUETTE_COLORS.length],
      },
    ]);
  };

  return (
    <div className="w-full space-y-5 font-sans">
      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200 text-sm font-semibold"
        >
          <Check size={16} />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Health & Body Hub Pill Bar */}
      <div className="bg-slate-100 dark:bg-slate-900/80 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between overflow-x-auto gap-2">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider px-3 flex items-center gap-1.5 shrink-0">
          <Layers size={14} className="text-[#518231]" />
          {t("hubLabel")}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <span className="px-3 py-1.5 bg-[#518231] text-white rounded-xl text-xs font-bold shadow-sm">
            {t("hubHeight")}
          </span>
          <Link
            href={resolveIntlHref("/calculators/bmi-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubBmi")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/ideal-weight-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubIdealWeight")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/age-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubAge")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/calorie-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubCalorie")}
          </Link>
        </div>
      </div>

      {/* Main Card Container */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header + Global Metric/Imperial Toggle */}
        <div className="p-5 sm:p-6 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#518231]/10 text-[#518231] dark:text-emerald-400 rounded-xl shrink-0">
              <Ruler className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {t("studioTitle")}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{t("studioSubtitle")}</p>
            </div>
          </div>

          <div className="flex gap-1 bg-slate-200/70 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setUnitSystem("metric")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                unitSystem === "metric"
                  ? "bg-white dark:bg-slate-700 shadow-sm text-[#518231] dark:text-emerald-400"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {t("unitMetric")}
            </button>
            <button
              type="button"
              onClick={() => setUnitSystem("imperial")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                unitSystem === "imperial"
                  ? "bg-white dark:bg-slate-700 shadow-sm text-[#518231] dark:text-emerald-400"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {t("unitImperial")}
            </button>
          </div>
        </div>

        {/* 5-Tab Bar */}
        <div
          role="tablist"
          aria-label={t("tabsAria")}
          className="border-b border-slate-200 dark:border-slate-800 flex overflow-x-auto bg-slate-50/40 dark:bg-slate-900"
        >
          {(
            [
              { key: "converter", label: t("tabConverter"), icon: ArrowLeftRight },
              { key: "predictor", label: t("tabPredictor"), icon: Baby },
              { key: "compare", label: t("tabCompare"), icon: Users },
              { key: "percentile", label: t("tabPercentile"), icon: Activity },
              { key: "bmi", label: t("tabBmi"), icon: Scale },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={activeTab === tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`py-3.5 px-5 font-bold text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
                  activeTab === tab.key
                    ? "border-[#518231] text-[#518231] dark:text-emerald-400 bg-white dark:bg-slate-800/40"
                    : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Workspace 12-Col Grid */}
        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* ================= LEFT COLUMN: INPUTS (5 COLS) ================= */}
          <div className="lg:col-span-5 space-y-5">
            {/* TAB 1 INPUTS: CONVERTER */}
            {activeTab === "converter" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1 mr-1">
                    <Sparkles size={12} className="text-[#518231]" />
                    {t("quickHeights")}
                  </span>
                  {QUICK_CONVERTER_CM.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        setActiveField(null);
                        setConvCm(q);
                      }}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                        Math.abs(convCm - q) < 0.4
                          ? "bg-[#518231] text-white border-[#518231]"
                          : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      {unitSystem === "metric" ? `${q}cm` : formatFtIn(q, 0)}
                    </button>
                  ))}
                </div>

                {/* Primary Inputs (ordered by chosen unit system!) */}
                {unitSystem === "imperial" ? (
                  <div className="grid grid-cols-2 gap-3">
                    <LabeledNumberInput
                      id="conv-ft"
                      label={t("feetLabel")}
                      value={ftDisplay}
                      onFocus={() => {
                        setActiveField("ft");
                        setDraftStr(String(converted.feet));
                      }}
                      onBlur={() => setActiveField(null)}
                      onChange={(raw) => {
                        setDraftStr(raw);
                        const ft = parseFloat(raw);
                        if (Number.isFinite(ft) && ft >= 0) {
                          setConvCm(clampNum(ftInToCm(ft, converted.inches), 0, 350, convCm));
                        }
                      }}
                    />
                    <LabeledNumberInput
                      id="conv-in"
                      label={t("inchesLabel")}
                      value={inDisplay}
                      step="0.1"
                      onFocus={() => {
                        setActiveField("in");
                        setDraftStr(converted.inches.toFixed(precision));
                      }}
                      onBlur={() => setActiveField(null)}
                      onChange={(raw) => {
                        setDraftStr(raw);
                        const inc = parseFloat(raw);
                        if (Number.isFinite(inc) && inc >= 0) {
                          setConvCm(clampNum(ftInToCm(converted.feet, inc), 0, 350, convCm));
                        }
                      }}
                    />
                  </div>
                ) : (
                  <LabeledNumberInput
                    id="conv-cm"
                    label={t("cmLabel")}
                    value={cmDisplay}
                    step="0.5"
                    onFocus={() => {
                      setActiveField("cm");
                      setDraftStr(converted.cm.toFixed(precision));
                    }}
                    onBlur={() => setActiveField(null)}
                    onChange={(raw) => {
                      setDraftStr(raw);
                      const n = parseFloat(raw);
                      if (Number.isFinite(n) && n > 0) setConvCm(clampNum(n, 0, 350, convCm));
                    }}
                  />
                )}

                {/* Secondary Opposite System Input */}
                {unitSystem === "metric" ? (
                  <div className="grid grid-cols-2 gap-3">
                    <LabeledNumberInput
                      id="conv-ft-2"
                      label={t("feetLabel")}
                      value={ftDisplay}
                      onFocus={() => {
                        setActiveField("ft");
                        setDraftStr(String(converted.feet));
                      }}
                      onBlur={() => setActiveField(null)}
                      onChange={(raw) => {
                        setDraftStr(raw);
                        const ft = parseFloat(raw);
                        if (Number.isFinite(ft) && ft >= 0) {
                          setConvCm(clampNum(ftInToCm(ft, converted.inches), 0, 350, convCm));
                        }
                      }}
                    />
                    <LabeledNumberInput
                      id="conv-in-2"
                      label={t("inchesLabel")}
                      value={inDisplay}
                      step="0.1"
                      onFocus={() => {
                        setActiveField("in");
                        setDraftStr(converted.inches.toFixed(precision));
                      }}
                      onBlur={() => setActiveField(null)}
                      onChange={(raw) => {
                        setDraftStr(raw);
                        const inc = parseFloat(raw);
                        if (Number.isFinite(inc) && inc >= 0) {
                          setConvCm(clampNum(ftInToCm(converted.feet, inc), 0, 350, convCm));
                        }
                      }}
                    />
                  </div>
                ) : (
                  <LabeledNumberInput
                    id="conv-cm-2"
                    label={t("cmLabel")}
                    value={cmDisplay}
                    step="0.5"
                    onFocus={() => {
                      setActiveField("cm");
                      setDraftStr(converted.cm.toFixed(precision));
                    }}
                    onBlur={() => setActiveField(null)}
                    onChange={(raw) => {
                      setDraftStr(raw);
                      const n = parseFloat(raw);
                      if (Number.isFinite(n) && n > 0) setConvCm(clampNum(n, 0, 350, convCm));
                    }}
                  />
                )}

                <div className="grid grid-cols-3 gap-2.5">
                  <LabeledNumberInput
                    id="conv-m"
                    label={t("metersLabel")}
                    value={mDisplay}
                    step="0.01"
                    onFocus={() => {
                      setActiveField("m");
                      setDraftStr(converted.meters.toFixed(precision + 2));
                    }}
                    onBlur={() => setActiveField(null)}
                    onChange={(raw) => {
                      setDraftStr(raw);
                      const n = parseFloat(raw);
                      if (Number.isFinite(n) && n > 0) setConvCm(clampNum(n * 100, 0, 350, convCm));
                    }}
                  />
                  <LabeledNumberInput
                    id="conv-totin"
                    label={t("totalInchesLabel")}
                    value={totalInDisplay}
                    step="0.1"
                    onFocus={() => {
                      setActiveField("totalIn");
                      setDraftStr(converted.totalInches.toFixed(precision));
                    }}
                    onBlur={() => setActiveField(null)}
                    onChange={(raw) => {
                      setDraftStr(raw);
                      const n = parseFloat(raw);
                      if (Number.isFinite(n) && n > 0) setConvCm(clampNum(n * 2.54, 0, 350, convCm));
                    }}
                  />
                  <LabeledNumberInput
                    id="conv-mm"
                    label={t("mmLabel")}
                    value={mmDisplay}
                    step="1"
                    onFocus={() => {
                      setActiveField("mm");
                      setDraftStr(converted.mm.toFixed(0));
                    }}
                    onBlur={() => setActiveField(null)}
                    onChange={(raw) => {
                      setDraftStr(raw);
                      const n = parseFloat(raw);
                      if (Number.isFinite(n) && n > 0) setConvCm(clampNum(n / 10, 0, 350, convCm));
                    }}
                  />
                </div>

                {/* Precision & Fraction Controls */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                      {t("precisionLabel")}
                    </label>
                    <select
                      value={precision}
                      onChange={(e) => setPrecision(Number(e.target.value))}
                      className="w-full h-9 px-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                    >
                      {[0, 1, 2, 3].map((p) => (
                        <option key={p} value={p}>
                          {t("decimalPlaces", { n: p })}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                      {t("fractionsLabel")}
                    </label>
                    <select
                      value={fractionDenom}
                      onChange={(e) => setFractionDenom(Number(e.target.value))}
                      className="w-full h-9 px-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                    >
                      <option value={4}>1/4&quot;</option>
                      <option value={8}>1/8&quot;</option>
                      <option value={16}>1/16&quot;</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2 INPUTS: CHILD ADULT HEIGHT PREDICTOR */}
            {activeTab === "predictor" && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">{t("predMethodLabel")}</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "khamis_roche", label: t("methodKhamis") },
                        { id: "mid_parental", label: t("methodMidParental") },
                        { id: "toddler_2x", label: t("methodToddler") },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPredMethod(m.id)}
                        className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                          predMethod === m.id
                            ? "bg-[#518231] text-white border-[#518231]"
                            : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Child Sex */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setChildSex("male")}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      childSex === "male"
                        ? "bg-blue-500/10 border-blue-500 text-blue-700 dark:text-blue-400"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {t("boyLabel")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChildSex("female")}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      childSex === "female"
                        ? "bg-pink-500/10 border-pink-500 text-pink-700 dark:text-pink-400"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {t("girlLabel")}
                  </button>
                </div>

                {/* Child Age, Height, Weight (for Khamis-Roche) */}
                {predMethod === "khamis_roche" && (
                  <div className="space-y-3 p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                          {t("childAgeLabel")}
                        </label>
                        <input
                          type="number"
                          min={4}
                          max={17.5}
                          step={0.5}
                          value={childAgeYears}
                          onChange={(e) => setChildAgeYears(clampNum(parseFloat(e.target.value), 4, 17.5, 10))}
                          className="w-full h-10 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                          {t("childWeightLabel")} ({unitSystem === "metric" ? "kg" : "lbs"})
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={350}
                          step={0.5}
                          value={
                            unitSystem === "metric"
                              ? Number(childWeightKg.toFixed(1))
                              : Number((childWeightKg * 2.20462).toFixed(1))
                          }
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (Number.isFinite(val) && val > 0) {
                              setChildWeightKg(unitSystem === "metric" ? val : val / 2.20462);
                            }
                          }}
                          className="w-full h-10 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <HeightInputControl
                      label={t("childHeightLabel")}
                      valueCm={childHeightCm}
                      unitSystem={unitSystem}
                      minCm={60}
                      maxCm={215}
                      onChange={setChildHeightCm}
                    />
                  </div>
                )}

                {predMethod === "toddler_2x" && (
                  <HeightInputControl
                    label={childSex === "male" ? t("toddlerBoyHeightLabel") : t("toddlerGirlHeightLabel")}
                    valueCm={Math.min(120, childHeightCm)}
                    unitSystem={unitSystem}
                    minCm={50}
                    maxCm={125}
                    onChange={setChildHeightCm}
                  />
                )}

                {predMethod !== "toddler_2x" && (
                  <div className="space-y-3">
                    <HeightInputControl
                      label={t("fatherHeightLabel")}
                      valueCm={fatherCm}
                      unitSystem={unitSystem}
                      minCm={120}
                      maxCm={235}
                      onChange={setFatherCm}
                    />
                    <HeightInputControl
                      label={t("motherHeightLabel")}
                      valueCm={motherCm}
                      unitSystem={unitSystem}
                      minCm={120}
                      maxCm={220}
                      onChange={setMotherCm}
                    />
                  </div>
                )}
              </div>
            )}

            {/* TAB 3 INPUTS: MULTI-PERSON SILHOUETTE COMPARISON */}
            {activeTab === "compare" && (
              <div className="space-y-3.5">
                {subjects.map((sub, idx) => (
                  <div
                    key={sub.id}
                    className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: sub.color }} />
                        <input
                          type="text"
                          value={sub.name}
                          onChange={(e) =>
                            setSubjects((prev) =>
                              prev.map((s) => (s.id === sub.id ? { ...s, name: e.target.value } : s))
                            )
                          }
                          className="w-full h-8 px-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold text-slate-900 dark:text-white"
                        />
                      </div>
                      {subjects.length > 2 && (
                        <button
                          type="button"
                          onClick={() => setSubjects((prev) => prev.filter((s) => s.id !== sub.id))}
                          aria-label={t("removeSubject")}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <HeightInputControl
                      label={`${t("heightLabel")} (${idx + 1})`}
                      valueCm={sub.heightCm}
                      unitSystem={unitSystem}
                      minCm={50}
                      maxCm={250}
                      onChange={(newCm) =>
                        setSubjects((prev) =>
                          prev.map((s) => (s.id === sub.id ? { ...s, heightCm: newCm } : s))
                        )
                      }
                    />
                  </div>
                ))}

                {subjects.length < 4 && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => addSubject()}
                      className="w-full py-2.5 px-3 bg-[#518231] hover:bg-[#436a28] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Plus size={14} />
                      {t("addSubject")} ({subjects.length}/4)
                    </button>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: "US Male (5'9\")", cm: 175.3 },
                        { label: "US Female (5'3.5\")", cm: 161.8 },
                        { label: "NBA Avg (6'6\")", cm: 198.1 },
                        { label: "Doorway (6'8\")", cm: 203.2 },
                      ].map((ref) => (
                        <button
                          key={ref.label}
                          type="button"
                          onClick={() => addSubject(ref.label.split(" (")[0], ref.cm)}
                          className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#518231] border border-slate-200 dark:border-slate-700"
                        >
                          + {ref.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4 INPUTS: REGIONAL PERCENTILES */}
            {activeTab === "percentile" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPctSex("male")}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      pctSex === "male"
                        ? "bg-blue-500/10 border-blue-500 text-blue-700 dark:text-blue-400"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {t("maleLabel")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPctSex("female")}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      pctSex === "female"
                        ? "bg-pink-500/10 border-pink-500 text-pink-700 dark:text-pink-400"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {t("femaleLabel")}
                  </button>
                </div>

                <HeightInputControl
                  label={t("yourHeightLabel")}
                  valueCm={pctHeightCm}
                  unitSystem={unitSystem}
                  minCm={100}
                  maxCm={240}
                  onChange={setPctHeightCm}
                />

                <div className="space-y-1.5">
                  <label htmlFor="pct-region" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t("regionLabel")}
                  </label>
                  <select
                    id="pct-region"
                    value={regionId}
                    onChange={(e) => setRegionId(e.target.value)}
                    className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                  >
                    {REGIONAL_HEIGHT_DATA.map((r) => (
                      <option key={r.id} value={r.id}>
                        {t(`region_${r.id}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* TAB 5 INPUTS: BMI & HEALTHY WEIGHT */}
            {activeTab === "bmi" && (
              <div className="space-y-4">
                <HeightInputControl
                  label={t("yourHeightLabel")}
                  valueCm={bmiHeightCm}
                  unitSystem={unitSystem}
                  minCm={100}
                  maxCm={240}
                  onChange={setBmiHeightCm}
                />

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t("weightLabel")} ({unitSystem === "metric" ? "kg" : "lbs"})
                  </label>
                  <input
                    type="number"
                    min={20}
                    max={600}
                    step={0.5}
                    value={
                      unitSystem === "metric"
                        ? Number(bmiWeightKg.toFixed(1))
                        : Number((bmiWeightKg * 2.20462).toFixed(1))
                    }
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (Number.isFinite(val) && val > 0) {
                        setBmiWeightKg(unitSystem === "metric" ? val : val / 2.20462);
                      }
                    }}
                    className="w-full h-11 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}

            {/* Reset Button */}
            <button
              type="button"
              onClick={handleReset}
              className="w-full h-10 flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl font-semibold text-xs transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t("reset")}</span>
            </button>
          </div>

          {/* ================= RIGHT COLUMN: RESULTS & VISUALS (7 COLS) ================= */}
          <div className="lg:col-span-7 space-y-5">
            {/* TAB 1 RESULTS: CONVERTER */}
            {activeTab === "converter" && (
              <div className="space-y-5">
                <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                    {t("conversionSummaryTitle")}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("imperialOutput")}</span>
                      <span className="text-2xl font-black text-white font-mono block mt-1">
                        {formatFtIn(converted.cm, precision)}
                      </span>
                      <span className="text-xs text-slate-400 block mt-0.5">
                        {converted.totalInches.toFixed(precision)} {t("totalInchesShort")}
                      </span>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("metricOutput")}</span>
                      <span className="text-2xl font-black text-emerald-400 font-mono block mt-1">
                        {converted.cm.toFixed(precision)} cm
                      </span>
                      <span className="text-xs text-slate-400 block mt-0.5">
                        {converted.meters.toFixed(precision + 2)} m · {converted.mm.toFixed(0)} mm
                      </span>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("fractionalOutput")}</span>
                      <span className="text-2xl font-black text-amber-300 font-mono block mt-1">
                        {converted.fractionalDisplay}
                      </span>
                      <span className="text-xs text-slate-400 block mt-0.5">
                        {t("nearestFraction", { denom: fractionDenom })}
                      </span>
                    </div>
                  </div>
                  <ActionToolbar
                    copiedId={copiedId}
                    onCopy={handleCopy}
                    onShare={handleShareLink}
                    onDownload={handleDownloadTxt}
                    t={t}
                  />
                </div>

                {/* Properly Escaped KaTeX Formula Card */}
                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl text-slate-700 dark:text-slate-300 text-xs space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#518231] dark:text-emerald-400">
                    {t("mathConversionTitle")}
                  </h4>
                  <BlockMath math={`\\text{cm} = (\\text{ft} \\times 12 + \\text{in}) \\times 2.54`} />
                  <BlockMath
                    math={`(${converted.feet} \\times 12 + ${converted.inches.toFixed(precision)}) \\times 2.54 = ${converted.cm.toFixed(precision)}\\text{ cm}`}
                  />
                </div>
              </div>
            )}

            {/* TAB 2 RESULTS: CHILD ADULT HEIGHT PREDICTOR */}
            {activeTab === "predictor" && (
              <div className="space-y-5">
                <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                        {t("predictedAdultTitle")}
                      </span>
                      <div className="text-3xl sm:text-4xl font-black text-white font-mono mt-1">
                        {unitSystem === "metric"
                          ? `${prediction.predictedCm.toFixed(1)} cm`
                          : formatFtIn(prediction.predictedCm, 1)}
                      </div>
                      <div className="text-sm font-bold text-slate-300 mt-0.5 font-mono">
                        {unitSystem === "metric"
                          ? formatFtIn(prediction.predictedCm, 1)
                          : `${prediction.predictedCm.toFixed(1)} cm`}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                      {predMethod === "khamis_roche"
                        ? "Khamis-Roche (1995)"
                        : predMethod === "mid_parental"
                        ? "Tanner Mid-Parental"
                        : "2× Toddler Rule"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("likelyRangeLabel")}</span>
                      <span className="text-sm font-black text-amber-300 font-mono block mt-1">
                        {prediction.lowCm.toFixed(1)} – {prediction.highCm.toFixed(1)} cm
                      </span>
                      <span className="text-xs text-slate-400 font-mono block">
                        {formatFtIn(prediction.lowCm, 1)} – {formatFtIn(prediction.highCm, 1)} (±{prediction.marginCm} cm)
                      </span>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("midParentalBaseline")}</span>
                      <span className="text-sm font-black text-sky-300 font-mono block mt-1">
                        {prediction.midParentalTargetCm.toFixed(1)} cm ({formatFtIn(prediction.midParentalTargetCm, 1)})
                      </span>
                      {prediction.pctAdultAchieved !== null && (
                        <span className="text-xs text-emerald-300 block">
                          {t("pctAchieved", { pct: prediction.pctAdultAchieved.toFixed(1) })}
                        </span>
                      )}
                    </div>
                  </div>

                  {prediction.pctAdultAchieved !== null && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-slate-300">
                        <span>{t("growthProgressLabel")}</span>
                        <span className="text-emerald-400">{prediction.pctAdultAchieved.toFixed(1)}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#518231] rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, Math.max(5, prediction.pctAdultAchieved))}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <ActionToolbar
                    copiedId={copiedId}
                    onCopy={handleCopy}
                    onShare={handleShareLink}
                    onDownload={handleDownloadTxt}
                    t={t}
                  />
                </div>

                {/* Properly Escaped Clinical Equation Card */}
                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl text-slate-700 dark:text-slate-300 text-xs space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#518231] dark:text-emerald-400">
                    {t("pediatricEquationTitle")}
                  </h4>
                  {predMethod === "khamis_roche" ? (
                    <>
                      <p>{t("khamisDesc")}</p>
                      <BlockMath math={`\\hat{H}_{\\text{adult}} = B_0 + b_1 H_{\\text{child}} + b_2 W_{\\text{child}} + b_3 \\left(\\frac{H_{\\text{father}} + H_{\\text{mother}}}{2}\\right)`} />
                    </>
                  ) : (
                    <BlockMath
                      math={`\\hat{H}_{\\text{target}} = \\frac{${fatherCm.toFixed(1)} + ${motherCm.toFixed(1)} ${childSex === "male" ? "+" : "-"} 13}{2} = ${prediction.midParentalTargetCm.toFixed(1)}\\text{ cm}`}
                    />
                  )}
                </div>
              </div>
            )}

            {/* TAB 3 RESULTS: AUTO-SCALING SILHOUETTE COMPARISON */}
            {activeTab === "compare" && (
              <div className="space-y-5">
                <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                    {t("silhouetteTitle")}
                  </span>

                  <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4">
                    <svg viewBox="0 0 440 260" className="w-full h-auto" role="img" aria-label={t("silhouetteTitle")}>
                      {/* Dynamic Horizontal Scale Lines */}
                      {silhouetteScale.gridMarks.map((cm) => {
                        const y = 242 - (cm / silhouetteScale.scaleTopCm) * 212;
                        return (
                          <g key={cm}>
                            <line x1="42" y1={y} x2="430" y2={y} stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />
                            <text x="38" y={y + 3} textAnchor="end" fill="#94a3b8" fontSize="9" fontWeight="700">
                              {unitSystem === "metric" ? `${cm}` : formatFtIn(cm, 0)}
                            </text>
                          </g>
                        );
                      })}
                      {/* Baseline Floor */}
                      <line x1="42" y1="242" x2="430" y2="242" stroke="#64748b" strokeWidth="1.5" />

                      {/* Proportionally Scaled Human Figures (Never clip!) */}
                      {subjects.map((sub, i) => {
                        const slotW = 370 / subjects.length;
                        const cx = 50 + slotW * i + slotW / 2;
                        const figH = Math.max(24, (sub.heightCm / silhouetteScale.scaleTopCm) * 212);
                        const yTop = 242 - figH;
                        const headR = Math.max(4, figH * 0.085);
                        const neckY = yTop + headR * 2 + 2;
                        const hipY = yTop + figH * 0.54;
                        const shoulderW = Math.max(7, figH * 0.13);
                        const legOffset = Math.max(3, shoulderW * 0.45);
                        const armEndY = yTop + figH * 0.58;

                        return (
                          <g key={sub.id}>
                            {/* Top Height Guide Line */}
                            <line x1={cx - 18} y1={yTop} x2={cx + 18} y2={yTop} stroke={sub.color} strokeWidth="1.5" strokeDasharray="2 2" />
                            {/* Head */}
                            <circle cx={cx} cy={yTop + headR} r={headR} fill={sub.color} fillOpacity="0.3" stroke={sub.color} strokeWidth="1.8" />
                            {/* Torso */}
                            <path
                              d={`M ${cx - shoulderW} ${neckY} L ${cx + shoulderW} ${neckY} L ${cx + shoulderW * 0.75} ${hipY} L ${cx - shoulderW * 0.75} ${hipY} Z`}
                              fill={sub.color}
                              fillOpacity="0.28"
                              stroke={sub.color}
                              strokeWidth="1.8"
                            />
                            {/* Arms */}
                            <line x1={cx - shoulderW - 2} y1={neckY + 3} x2={cx - shoulderW - 4} y2={armEndY} stroke={sub.color} strokeWidth="2.5" strokeLinecap="round" />
                            <line x1={cx + shoulderW + 2} y1={neckY + 3} x2={cx + shoulderW + 4} y2={armEndY} stroke={sub.color} strokeWidth="2.5" strokeLinecap="round" />
                            {/* Legs */}
                            <line x1={cx - legOffset} y1={hipY} x2={cx - legOffset} y2="241" stroke={sub.color} strokeWidth="3.5" strokeLinecap="round" />
                            <line x1={cx + legOffset} y1={hipY} x2={cx + legOffset} y2="241" stroke={sub.color} strokeWidth="3.5" strokeLinecap="round" />
                            {/* Labels */}
                            <text x={cx} y={Math.max(12, yTop - 13)} textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="800">
                              {sub.name.slice(0, 12)}
                            </text>
                            <text x={cx} y={Math.max(22, yTop - 3)} textAnchor="middle" fill={sub.color} fontSize="9.5" fontWeight="700">
                              {unitSystem === "metric" ? `${sub.heightCm.toFixed(0)} cm` : formatFtIn(sub.heightCm, 1)}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Pairwise Difference Summary */}
                  {subjects.length >= 2 && (
                    <div className="grid grid-cols-3 gap-2.5 text-center">
                      {(() => {
                        const h1 = subjects[0].heightCm;
                        const h2 = subjects[1].heightCm;
                        const diffCm = Math.abs(h1 - h2);
                        const ratio = h2 > 0 ? h1 / h2 : 1;
                        const pctDiff = Math.min(h1, h2) > 0 ? (diffCm / Math.min(h1, h2)) * 100 : 0;
                        return (
                          <>
                            <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                              <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("diffLabel")}</span>
                              <span className="text-sm font-black text-white font-mono block mt-0.5">
                                {diffCm.toFixed(1)} cm ({(diffCm / 2.54).toFixed(1)}&quot;)
                              </span>
                            </div>
                            <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                              <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("ratioLabel")}</span>
                              <span className="text-sm font-black text-emerald-400 font-mono block mt-0.5">
                                {ratio.toFixed(3)}×
                              </span>
                            </div>
                            <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                              <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("varianceLabel")}</span>
                              <span className="text-sm font-black text-amber-300 font-mono block mt-0.5">
                                {pctDiff.toFixed(1)}%
                              </span>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}

                  <ActionToolbar
                    copiedId={copiedId}
                    onCopy={handleCopy}
                    onShare={handleShareLink}
                    onDownload={handleDownloadTxt}
                    t={t}
                  />
                </div>
              </div>
            )}

            {/* TAB 4 RESULTS: PERCENTILE & GAUSSIAN BELL CURVE */}
            {activeTab === "percentile" && (
              <div className="space-y-5">
                <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                        {t("percentileStanding")}
                      </span>
                      <div className="text-4xl font-black text-white font-mono mt-1">
                        {percentileRes.percentile.toFixed(1)}%
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        {t("tallerThanText", { pct: percentileRes.percentile.toFixed(1), region: t(`region_${regionId}`) })}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                        {t(`class_${percentileRes.classKey}`)}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        Z = {percentileRes.zScore >= 0 ? "+" : ""}
                        {percentileRes.zScore.toFixed(2)} · 1 in {percentileRes.oneInN}
                      </span>
                    </div>
                  </div>

                  {/* Pure SVG Gaussian Normal Distribution Bell Curve */}
                  <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4">
                    <svg viewBox={`0 0 ${bellCurve.w} ${bellCurve.h}`} className="w-full h-auto" role="img" aria-label={t("bellCurveAria")}>
                      {bellCurve.areaD && <path d={bellCurve.areaD} fill="#518231" fillOpacity="0.28" />}
                      <path d={bellCurve.lineD} fill="none" stroke="#94a3b8" strokeWidth="2" />
                      {/* Mean line */}
                      <line x1={bellCurve.meanX} y1={bellCurve.padT} x2={bellCurve.meanX} y2={bellCurve.baseY} stroke="#64748b" strokeDasharray="3 3" strokeWidth="1" />
                      <text x={bellCurve.meanX} y={bellCurve.baseY + 14} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">
                        μ = {percentileRes.meanCm} cm ({formatFtIn(percentileRes.meanCm, 1)})
                      </text>
                      {/* User Height Marker */}
                      <line x1={bellCurve.userX} y1={bellCurve.userY} x2={bellCurve.userX} y2={bellCurve.baseY} stroke="#fbbf24" strokeWidth="2" />
                      <circle cx={bellCurve.userX} cy={bellCurve.userY} r="5" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.8" />
                    </svg>
                  </div>

                  <ActionToolbar
                    copiedId={copiedId}
                    onCopy={handleCopy}
                    onShare={handleShareLink}
                    onDownload={handleDownloadTxt}
                    t={t}
                  />
                </div>

                {/* FIXED KaTeX Normal Distribution Math Card (Double-escaped LaTeX + InlineMath!) */}
                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl text-slate-700 dark:text-slate-300 text-xs space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#518231] dark:text-emerald-400">
                    {t("pdfMathTitle")}
                  </h4>
                  <p className="leading-relaxed">
                    {t("pdfMathIntro")}{" "}
                    <InlineMath math={`X \\sim \\mathcal{N}(\\mu, \\sigma^2)`} />:
                  </p>
                  <BlockMath
                    math={`P(X \\le x) = \\Phi(z) = \\frac{1}{2}\\left[1 + \\operatorname{erf}\\left(\\frac{x - \\mu}{\\sigma\\sqrt{2}}\\right)\\right]`}
                  />
                  <p className="leading-relaxed">
                    <InlineMath
                      math={`x = ${percentileRes.heightCm.toFixed(1)}\\text{ cm},\\; \\mu = ${percentileRes.meanCm}\\text{ cm},\\; \\sigma = ${percentileRes.sdCm}\\text{ cm}`}
                    />
                  </p>
                  <BlockMath
                    math={`z = \\frac{${percentileRes.heightCm.toFixed(1)} - ${percentileRes.meanCm}}{${percentileRes.sdCm}} = ${percentileRes.zScore.toFixed(3)} \\implies P(X \\le x) \\approx ${percentileRes.percentile.toFixed(2)}\\%`}
                  />
                </div>
              </div>
            )}

            {/* TAB 5 RESULTS: BMI & HEALTHY WEIGHT */}
            {activeTab === "bmi" && (
              <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                      {t("bmiTitle")}
                    </span>
                    <div className="text-4xl font-black text-white font-mono mt-1">{bmiRes.bmi.toFixed(1)}</div>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                    {t(`bmi_${bmiRes.categoryKey}`)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("healthyWeightLabel")}</span>
                    <span className="text-base font-black text-emerald-300 font-mono block mt-1">
                      {unitSystem === "metric"
                        ? `${bmiRes.minHealthyKg.toFixed(1)} – ${bmiRes.maxHealthyKg.toFixed(1)} kg`
                        : `${(bmiRes.minHealthyKg * 2.20462).toFixed(1)} – ${(bmiRes.maxHealthyKg * 2.20462).toFixed(1)} lbs`}
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">WHO BMI 18.5 – 24.9</span>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("ponderalLabel")}</span>
                    <span className="text-base font-black text-sky-300 font-mono block mt-1">
                      {bmiRes.ponderalIndex.toFixed(2)} kg/m³
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">{t("ponderalHint")}</span>
                  </div>
                </div>

                <ActionToolbar
                  copiedId={copiedId}
                  onCopy={handleCopy}
                  onShare={handleShareLink}
                  onDownload={handleDownloadTxt}
                  t={t}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Reusable unit-safe height input: renders a clean cm input in Metric mode,
 * and dedicated Feet + Inches inputs in Imperial mode (zero raw-string 180-inch bugs!).
 */
function HeightInputControl({
  label,
  valueCm,
  unitSystem,
  minCm,
  maxCm,
  onChange,
}: {
  label: string;
  valueCm: number;
  unitSystem: HeightUnitSystem;
  minCm: number;
  maxCm: number;
  onChange: (cm: number) => void;
}) {
  const ftIn = cmToFtIn(valueCm);

  if (unitSystem === "imperial") {
    return (
      <div className="space-y-1">
        <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">
          {label} (ft / in)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <input
              type="number"
              min={1}
              max={8}
              step={1}
              value={ftIn.feet}
              onChange={(e) => {
                const f = parseFloat(e.target.value);
                if (Number.isFinite(f)) onChange(clampNum(ftInToCm(f, ftIn.inches), minCm, maxCm, valueCm));
              }}
              className="w-full h-10 pl-3 pr-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">ft</span>
          </div>
          <div className="relative">
            <input
              type="number"
              min={0}
              max={11.9}
              step={0.5}
              value={Number(ftIn.inches.toFixed(1))}
              onChange={(e) => {
                const inc = parseFloat(e.target.value);
                if (Number.isFinite(inc)) onChange(clampNum(ftInToCm(ftIn.feet, inc), minCm, maxCm, valueCm));
              }}
              className="w-full h-10 pl-3 pr-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">in</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">{label} (cm)</span>
      <div className="relative">
        <input
          type="number"
          min={minCm}
          max={maxCm}
          step={0.5}
          value={Number(valueCm.toFixed(1))}
          onChange={(e) => {
            const c = parseFloat(e.target.value);
            if (Number.isFinite(c)) onChange(clampNum(c, minCm, maxCm, valueCm));
          }}
          className="w-full h-10 pl-3 pr-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">cm</span>
      </div>
    </div>
  );
}

function LabeledNumberInput({
  id,
  label,
  value,
  step = "1",
  onFocus,
  onBlur,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  step?: string;
  onFocus: () => void;
  onBlur: () => void;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
        {label}
      </label>
      <input
        id={id}
        type="number"
        step={step}
        value={value}
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-bold text-sm focus:ring-2 focus:ring-[#518231] focus:outline-none"
      />
    </div>
  );
}

function ActionToolbar({
  copiedId,
  onCopy,
  onShare,
  onDownload,
  t,
}: {
  copiedId: string | null;
  onCopy: () => void;
  onShare: () => void;
  onDownload: () => void;
  t: (k: string) => string;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-800">
      <button
        type="button"
        onClick={onCopy}
        className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 px-2.5 rounded-xl text-xs border border-slate-700"
      >
        {copiedId === "copy" ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
        <span>{t("copyBtn")}</span>
      </button>
      <button
        type="button"
        onClick={onShare}
        className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 px-2.5 rounded-xl text-xs border border-slate-700"
      >
        {copiedId === "share" ? <Check size={13} className="text-emerald-400" /> : <Share2 size={13} />}
        <span>{t("shareBtn")}</span>
      </button>
      <button
        type="button"
        onClick={onDownload}
        className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 px-2.5 rounded-xl text-xs border border-slate-700"
      >
        <Download size={13} />
        <span>TXT</span>
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="flex items-center justify-center gap-1.5 bg-[#518231] hover:bg-[#436a28] text-white font-semibold py-2 px-2.5 rounded-xl text-xs"
      >
        <Printer size={13} />
        <span>PDF</span>
      </button>
    </div>
  );
}
