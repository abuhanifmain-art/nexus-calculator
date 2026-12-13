"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { CalculatorDef } from "@/lib/types";
import { useTranslations } from "next-intl";
import {
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  Download,
  Printer,
  Copy,
  Share2,
  CheckCircle2,
  ChevronRight,
  Compass,
  Gauge,
  Zap,
  Bike,
  Car,
  Train,
  Plane,
  Plus,
  Trash2,
  Sparkles,
  Check,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  solveConstantVelocity,
  solveAcceleratedMotion,
  solveMultiLegVelocity,
  computePlanetaryBenchmarks,
  buildLogSpeedScale,
  computeTravelEstimates,
  parseVelocityQueryParams,
  generateVelocityCsv,
  DISTANCE_TO_M,
  TIME_TO_S,
  VELOCITY_TO_MS,
  ACCEL_TO_MS2,
  MASS_TO_KG,
  type PhysicsMode,
  type ConstantTarget,
  type AccelTarget,
  type DistanceUnit,
  type TimeUnit,
  type VelocityUnit,
  type AccelUnit,
  type MassUnit,
  type TripSegment,
  type VelocitySolveSuccess,
} from "@/lib/utils/velocityEngine";

interface VelocityCalculatorViewProps {
  calcDef?: CalculatorDef;
  locale?: string;
}

interface LegDraft {
  id: string;
  label: string;
  dispStr: string;
  distanceUnit: DistanceUnit;
  timeStr: string;
  timeUnit: TimeUnit;
}

interface QuizItem {
  q: string;
  answer: number;
  unit: string;
}

const QUIZ_BANK: QuizItem[] = [
  {
    q: "A sprinter covers 100 m in 10.0 s at constant speed. What is their velocity in m/s?",
    answer: 10,
    unit: "m/s",
  },
  {
    q: "A car accelerates from 0 m/s at 4 m/s² for 6 seconds (v = v₀ + at). What is its final velocity in m/s?",
    answer: 24,
    unit: "m/s",
  },
  {
    q: "An object starts at 10 m/s and accelerates at 2 m/s² over a displacement of 75 m (v² = v₀² + 2ad). Find final v in m/s.",
    answer: 20,
    unit: "m/s",
  },
  {
    q: "A commuter drives 30 km East in 0.5 h and returns 30 km West in 1.0 h. What is the average SPEED in km/h?",
    answer: 40,
    unit: "km/h",
  },
  {
    q: "In that same 30 km East + 30 km West round trip back to start, what is the average VELOCITY (vector) in km/h?",
    answer: 0,
    unit: "km/h",
  },
  {
    q: "A commercial jet cruises at 250 m/s for 7,200 s (2 hours). How many kilometers does it travel?",
    answer: 1800,
    unit: "km",
  },
];

const INITIAL_LEGS: LegDraft[] = [
  { id: "leg-1", label: "Outbound (East)", dispStr: "30", distanceUnit: "km", timeStr: "0.5", timeUnit: "h" },
  { id: "leg-2", label: "Return (West)", dispStr: "-30", distanceUnit: "km", timeStr: "1.0", timeUnit: "h" },
];

const TRAVEL_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  walk: Zap,
  bike: Bike,
  car: Car,
  train: Train,
  jet: Plane,
};

function parseSignedNum(raw: string): number {
  const s = raw.replace(/,/g, "").trim();
  if (s === "" || s === "-" || s === "." || s === "-.") return NaN;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

function fmtSmart(n: number, decimals = 4): string {
  if (!Number.isFinite(n)) return "0";
  const abs = Math.abs(n);
  if (abs === 0) return "0";
  if (abs >= 1e6 || abs < 1e-4) return n.toExponential(3);
  return Number(n.toFixed(decimals)).toLocaleString("en-US", { maximumFractionDigits: decimals });
}

export function VelocityCalculatorView({ calcDef, locale = "en" }: VelocityCalculatorViewProps) {
  const t = useTranslations("VelocityCalculator");

  const [isClient, setIsClient] = useState(false);
  const [physicsMode, setPhysicsMode] = useState<PhysicsMode>("constant");

  // Mode 1: Constant Velocity (v = d/t)
  const [constTarget, setConstTarget] = useState<ConstantTarget>("velocity");
  const [distStr, setDistStr] = useState<string>("100");
  const [distUnit, setDistUnit] = useState<DistanceUnit>("m");
  const [timeStr, setTimeStr] = useState<string>("9.58");
  const [timeUnit, setTimeUnit] = useState<TimeUnit>("s");
  const [velStr, setVelStr] = useState<string>("10.44");
  const [velUnit, setVelUnit] = useState<VelocityUnit>("m/s");

  // Mode 2: Constant Acceleration (SUVAT)
  const [accelTarget, setAccelTarget] = useState<AccelTarget>("vf");
  const [viStr, setViStr] = useState<string>("0");
  const [vfStr, setVfStr] = useState<string>("30");
  const [accelStr, setAccelStr] = useState<string>("3.5");
  const [accelUnit, setAccelUnit] = useState<AccelUnit>("m/s²");
  const [accelTimeStr, setAccelTimeStr] = useState<string>("8");
  const [accelDispStr, setAccelDispStr] = useState<string>("50");

  // Mode 3: Multi-Leg Average Velocity
  const [legs, setLegs] = useState<LegDraft[]>(INITIAL_LEGS);

  // Optional Mass (for Kinetic Energy & Momentum)
  const [massStr, setMassStr] = useState<string>("");
  const [massUnit, setMassUnit] = useState<MassUnit>("kg");

  // Sub-tabs & feedback
  const [activeTab, setActiveTab] = useState<"graphs" | "steps" | "scale" | "benchmarks" | "quiz">("graphs");
  const [copiedFlag, setCopiedFlag] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Smooth normalized 4-second motion track animation (0..1 progress)
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [animProgress, setAnimProgress] = useState<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  // Practice Quiz
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizInput, setQuizInput] = useState<string>("");
  const [quizChecked, setQuizChecked] = useState<boolean>(false);
  const [quizCorrect, setQuizCorrect] = useState<boolean>(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  // Hydrate full-unit URL query parameters
  useEffect(() => {
    setIsClient(true);
    if (typeof window === "undefined" || !window.location.search) return;
    const h = parseVelocityQueryParams(window.location.search);
    if (h.mode) setPhysicsMode(h.mode);
    if (h.target) setConstTarget(h.target);
    if (h.d !== undefined) setDistStr(String(h.d));
    if (h.du) setDistUnit(h.du);
    if (h.t !== undefined) setTimeStr(String(h.t));
    if (h.tu) setTimeUnit(h.tu);
    if (h.v !== undefined) setVelStr(String(h.v));
    if (h.vu) setVelUnit(h.vu);
  }, []);

  const massKg = useMemo(() => {
    const raw = parseSignedNum(massStr);
    if (!Number.isFinite(raw) || raw <= 0) return undefined;
    return raw * (MASS_TO_KG[massUnit] || 1);
  }, [massStr, massUnit]);

  // Real-time Physics Solver
  const result = useMemo(() => {
    if (physicsMode === "constant") {
      return solveConstantVelocity(
        {
          target: constTarget,
          distance: parseSignedNum(distStr),
          distanceUnit: distUnit,
          time: parseSignedNum(timeStr),
          timeUnit: timeUnit,
          velocity: parseSignedNum(velStr),
          velocityUnit: velUnit,
        },
        massKg
      );
    }
    if (physicsMode === "accelerated") {
      return solveAcceleratedMotion(
        {
          target: accelTarget,
          vi: parseSignedNum(viStr),
          vf: parseSignedNum(vfStr),
          velocityUnit: velUnit,
          accel: parseSignedNum(accelStr),
          accelUnit: accelUnit,
          time: parseSignedNum(accelTimeStr),
          timeUnit: timeUnit,
          displacement: parseSignedNum(accelDispStr),
          distanceUnit: distUnit,
        },
        massKg
      );
    }
    const parsedLegs: TripSegment[] = legs.map((l) => ({
      id: l.id,
      label: l.label,
      displacement: parseSignedNum(l.dispStr),
      distanceUnit: l.distanceUnit,
      time: parseSignedNum(l.timeStr),
      timeUnit: l.timeUnit,
    }));
    return solveMultiLegVelocity(parsedLegs, velUnit, distUnit, timeUnit, massKg);
  }, [
    physicsMode,
    constTarget,
    distStr,
    distUnit,
    timeStr,
    timeUnit,
    velStr,
    velUnit,
    accelTarget,
    viStr,
    vfStr,
    accelStr,
    accelUnit,
    accelTimeStr,
    accelDispStr,
    legs,
    massKg,
  ]);

  // Carry solved value over when switching target inside Constant Velocity mode
  const handleConstTargetSwitch = (nextTarget: ConstantTarget) => {
    if (nextTarget === constTarget) return;
    if (result.ok && result.mode === "constant") {
      if (constTarget === "velocity") setVelStr(String(Number(result.velocityDisplay.toFixed(4))));
      if (constTarget === "distance") setDistStr(String(Number(result.distanceDisplay.toFixed(4))));
      if (constTarget === "time") setTimeStr(String(Number(result.timeDisplay.toFixed(4))));
    }
    setConstTarget(nextTarget);
  };

  // Apply 1-click real-world physics presets
  const applyPreset = (id: "bolt" | "brake" | "freefall" | "commute" | "mach1") => {
    setIsPlaying(false);
    setAnimProgress(0);
    if (id === "bolt") {
      setPhysicsMode("constant");
      setConstTarget("velocity");
      setDistStr("100");
      setDistUnit("m");
      setTimeStr("9.58");
      setTimeUnit("s");
      setVelUnit("km/h");
      setMassStr("94");
      setMassUnit("kg");
    } else if (id === "brake") {
      setPhysicsMode("accelerated");
      setAccelTarget("t");
      setViStr("30");
      setVfStr("0");
      setAccelStr("-7.5");
      setAccelUnit("m/s²");
      setVelUnit("m/s");
      setDistUnit("m");
      setTimeUnit("s");
      setMassStr("1500");
      setMassUnit("kg");
    } else if (id === "freefall") {
      setPhysicsMode("accelerated");
      setAccelTarget("vf-no-time");
      setViStr("0");
      setAccelStr("1");
      setAccelUnit("g");
      setAccelDispStr("50");
      setDistUnit("m");
      setVelUnit("m/s");
      setTimeUnit("s");
      setMassStr("");
    } else if (id === "commute") {
      setPhysicsMode("multileg");
      setLegs(INITIAL_LEGS);
      setVelUnit("km/h");
      setDistUnit("km");
      setTimeUnit("h");
    } else if (id === "mach1") {
      setPhysicsMode("constant");
      setConstTarget("distance");
      setVelStr("1");
      setVelUnit("Mach");
      setTimeStr("1");
      setTimeUnit("h");
      setDistUnit("km");
    }
  };

  const handleReset = () => applyPreset("bolt");

  // Smooth 4-second normalized requestAnimationFrame playback loop (NO CSS transition-all lag!)
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastFrameRef.current = null;
      return;
    }
    const NORMALIZED_DURATION_S = 4.0;
    lastFrameRef.current = performance.now();
    const tick = (now: number) => {
      const dt = (now - (lastFrameRef.current ?? now)) / 1000;
      lastFrameRef.current = now;
      setAnimProgress((prev) => {
        const next = prev + (dt * playbackSpeed) / NORMALIZED_DURATION_S;
        if (next >= 1) {
          setIsPlaying(false);
          return 1;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, playbackSpeed]);

  // Exact kinematic track position percentage at normalized time u = animProgress
  const trackPosPct = useMemo(() => {
    if (!result.ok || result.timeSI <= 0) return 0;
    const tCur = animProgress * result.timeSI;
    if (result.mode === "accelerated" && Math.abs(result.distanceSI) > 1e-9) {
      const xCur = result.initialVelocitySI * tCur + 0.5 * result.accelerationSI * tCur * tCur;
      return Math.max(0, Math.min(100, (xCur / result.distanceSI) * 100));
    }
    return animProgress * 100;
  }, [animProgress, result]);

  const planetaryBenchmarks = useMemo(() => computePlanetaryBenchmarks(velUnit), [velUnit]);
  const logScaleItems = useMemo(
    () => buildLogSpeedScale(result.ok ? result.averageSpeedSI : 0, t("yourSpeedLabel")),
    [result, t]
  );
  const travelEstimates = useMemo(
    () => computeTravelEstimates(result.ok ? result.totalPathDistanceSI : 100),
    [result]
  );

  // Full-unit Share Link (fixes missing units bug!)
  const handleShareLink = async () => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams({
      mode: physicsMode,
      target: constTarget,
      d: distStr,
      du: distUnit,
      t: timeStr,
      tu: timeUnit,
      v: velStr,
      vu: velUnit,
    });
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?${q.toString()}`);
      showToast(t("copied"));
    } catch {
      // ignore
    }
  };

  const handleCopySummary = async (res: VelocitySolveSuccess) => {
    const text = [
      `${calcDef?.title || "Velocity Calculator"} (${res.formulaLatexText})`,
      ...res.stepByStep,
      `SI: v = ${res.velocitySI.toFixed(4)} m/s | Δd = ${res.distanceSI.toFixed(3)} m | Δt = ${res.timeSI.toFixed(3)} s`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFlag(true);
      setTimeout(() => setCopiedFlag(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleExportCsv = (res: VelocitySolveSuccess) => {
    const csv = generateVelocityCsv(res);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus-velocity-${res.mode}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const currentQuiz = QUIZ_BANK[quizIdx % QUIZ_BANK.length];
  const handleCheckQuiz = () => {
    const val = parseSignedNum(quizInput);
    setQuizCorrect(Number.isFinite(val) && Math.abs(val - currentQuiz.answer) <= 0.15);
    setQuizChecked(true);
  };

  return (
    <div className="w-full space-y-6">
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold"
        >
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Studio Header + 3 Physics Modes + 5 Presets */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#518231]/15 text-[#518231] dark:text-[#78ba4b] flex items-center justify-center shrink-0">
              <Gauge className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {calcDef?.title || "Velocity Calculator"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t("studioSubtitle")}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t("reset")}</span>
          </button>
        </div>

        {/* 3 Physics Mode Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" role="tablist">
          {(
            [
              { id: "constant", label: t("modeConstant") },
              { id: "accelerated", label: t("modeAccelerated") },
              { id: "multileg", label: t("modeMultileg") },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={physicsMode === m.id}
              onClick={() => {
                setPhysicsMode(m.id);
                setIsPlaying(false);
                setAnimProgress(0);
              }}
              className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                physicsMode === m.id
                  ? "bg-[#518231] border-[#518231] text-white shadow-sm"
                  : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#518231]/60"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* 1-Click Real-World Physics Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-[#518231] dark:text-[#78ba4b]" />
            {t("presetsLabel")}
          </span>
          {(
            [
              { id: "bolt", key: "presetBolt" },
              { id: "brake", key: "presetBrake" },
              { id: "freefall", key: "presetFreefall" },
              { id: "commute", key: "presetCommute" },
              { id: "mach1", key: "presetMach1" },
            ] as const
          ).map((pr) => (
            <button
              key={pr.id}
              type="button"
              onClick={() => applyPreset(pr.id)}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#518231] hover:text-[#518231] dark:hover:text-[#78ba4b] transition-colors"
            >
              {t(pr.key)}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT COLUMN: Inputs & Unit Equivalents */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            {physicsMode === "constant" && (
              <>
                {/* Solve For Selector */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                    {t("solveFor")}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                    {(
                      [
                        { id: "velocity", key: "targetVelocity" },
                        { id: "distance", key: "targetDistance" },
                        { id: "time", key: "targetTime" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleConstTargetSwitch(opt.id)}
                        className={`py-2 px-1.5 rounded-lg text-xs font-bold transition-all ${
                          constTarget === opt.id
                            ? "bg-white dark:bg-slate-900 text-[#518231] dark:text-[#78ba4b] shadow-xs"
                            : "text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {t(opt.key)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Distance Input */}
                {constTarget !== "distance" && (
                  <div className="space-y-1.5">
                    <label htmlFor="vel-dist" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t("distanceLabel")}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="vel-dist"
                        name="d"
                        type="number"
                        step="any"
                        value={distStr}
                        onChange={(e) => setDistStr(e.target.value)}
                        className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
                      />
                      <select
                        value={distUnit}
                        onChange={(e) => setDistUnit(e.target.value as DistanceUnit)}
                        aria-label="Distance unit"
                        className="w-24 px-2.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        {(Object.keys(DISTANCE_TO_M) as DistanceUnit[]).map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Time Input */}
                {constTarget !== "time" && (
                  <div className="space-y-1.5">
                    <label htmlFor="vel-time" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t("timeLabel")}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="vel-time"
                        name="t"
                        type="number"
                        step="any"
                        min="0"
                        value={timeStr}
                        onChange={(e) => setTimeStr(e.target.value)}
                        className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
                      />
                      <select
                        value={timeUnit}
                        onChange={(e) => setTimeUnit(e.target.value as TimeUnit)}
                        aria-label="Time unit"
                        className="w-24 px-2.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        {(Object.keys(TIME_TO_S) as TimeUnit[]).map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Velocity Input */}
                {constTarget !== "velocity" ? (
                  <div className="space-y-1.5">
                    <label htmlFor="vel-v" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t("velocityLabel")}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="vel-v"
                        name="v"
                        type="number"
                        step="any"
                        value={velStr}
                        onChange={(e) => setVelStr(e.target.value)}
                        className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231]"
                      />
                      <select
                        value={velUnit}
                        onChange={(e) => setVelUnit(e.target.value as VelocityUnit)}
                        aria-label="Velocity unit"
                        className="w-24 px-2.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        {(Object.keys(VELOCITY_TO_MS) as VelocityUnit[]).map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label htmlFor="vel-out-unit" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t("velocityLabel")} (Unit)
                    </label>
                    <select
                      id="vel-out-unit"
                      value={velUnit}
                      onChange={(e) => setVelUnit(e.target.value as VelocityUnit)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100"
                    >
                      {(Object.keys(VELOCITY_TO_MS) as VelocityUnit[]).map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            {physicsMode === "accelerated" && (
              <>
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                    {t("solveFor")}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "vf", key: "targetVf" },
                        { id: "vi", key: "targetVi" },
                        { id: "a", key: "targetAccel" },
                        { id: "t", key: "targetTimeAccel" },
                        { id: "vf-no-time", key: "targetVfNoTime" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAccelTarget(opt.id)}
                        className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                          accelTarget === opt.id
                            ? "bg-[#518231] border-[#518231] text-white"
                            : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {t(opt.key)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Initial Velocity v0 */}
                {accelTarget !== "vi" && (
                  <div className="space-y-1.5">
                    <label htmlFor="acc-vi" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t("initialVelLabel")}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="acc-vi"
                        type="number"
                        step="any"
                        value={viStr}
                        onChange={(e) => setViStr(e.target.value)}
                        className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white"
                      />
                      <select
                        value={velUnit}
                        onChange={(e) => setVelUnit(e.target.value as VelocityUnit)}
                        className="w-24 px-2.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        {(Object.keys(VELOCITY_TO_MS) as VelocityUnit[]).map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Final Velocity vf */}
                {(accelTarget === "vi" || accelTarget === "a" || accelTarget === "t") && (
                  <div className="space-y-1.5">
                    <label htmlFor="acc-vf" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t("finalVelLabel")} ({velUnit})
                    </label>
                    <input
                      id="acc-vf"
                      type="number"
                      step="any"
                      value={vfStr}
                      onChange={(e) => setVfStr(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                )}

                {/* Acceleration a */}
                {accelTarget !== "a" && (
                  <div className="space-y-1.5">
                    <label htmlFor="acc-a" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t("accelLabel")}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="acc-a"
                        type="number"
                        step="any"
                        value={accelStr}
                        onChange={(e) => setAccelStr(e.target.value)}
                        className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white"
                      />
                      <select
                        value={accelUnit}
                        onChange={(e) => setAccelUnit(e.target.value as AccelUnit)}
                        className="w-24 px-2.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        {(Object.keys(ACCEL_TO_MS2) as AccelUnit[]).map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Time t (for vf, vi, a) */}
                {(accelTarget === "vf" || accelTarget === "vi" || accelTarget === "a") && (
                  <div className="space-y-1.5">
                    <label htmlFor="acc-t" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t("timeLabel")}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="acc-t"
                        type="number"
                        step="any"
                        min="0"
                        value={accelTimeStr}
                        onChange={(e) => setAccelTimeStr(e.target.value)}
                        className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white"
                      />
                      <select
                        value={timeUnit}
                        onChange={(e) => setTimeUnit(e.target.value as TimeUnit)}
                        className="w-24 px-2.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        {(Object.keys(TIME_TO_S) as TimeUnit[]).map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Displacement Δx (for vf-no-time) */}
                {accelTarget === "vf-no-time" && (
                  <div className="space-y-1.5">
                    <label htmlFor="acc-d" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {t("distanceLabel")}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="acc-d"
                        type="number"
                        step="any"
                        value={accelDispStr}
                        onChange={(e) => setAccelDispStr(e.target.value)}
                        className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white"
                      />
                      <select
                        value={distUnit}
                        onChange={(e) => setDistUnit(e.target.value as DistanceUnit)}
                        className="w-24 px-2.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        {(Object.keys(DISTANCE_TO_M) as DistanceUnit[]).map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </>
            )}

            {physicsMode === "multileg" && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{t("legLabel")}</span>
                  <button
                    type="button"
                    onClick={() =>
                      legs.length < 8 &&
                      setLegs((prev) => [
                        ...prev,
                        {
                          id: `leg-${Date.now()}`,
                          label: `${t("legNamePlaceholder")} ${prev.length + 1}`,
                          dispStr: "10",
                          distanceUnit: "km",
                          timeStr: "0.25",
                          timeUnit: "h",
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#518231] text-white text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t("addLegBtn")}</span>
                  </button>
                </div>

                {legs.map((leg) => (
                  <div
                    key={leg.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={leg.label}
                        onChange={(e) =>
                          setLegs((prev) => prev.map((l) => (l.id === leg.id ? { ...l, label: e.target.value } : l)))
                        }
                        className="flex-1 bg-transparent text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={legs.length <= 1}
                        onClick={() => setLegs((prev) => prev.filter((l) => l.id !== leg.id))}
                        className="text-slate-400 hover:text-red-500 disabled:opacity-30"
                        aria-label="Remove segment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex gap-1">
                        <input
                          type="number"
                          step="any"
                          value={leg.dispStr}
                          onChange={(e) =>
                            setLegs((prev) => prev.map((l) => (l.id === leg.id ? { ...l, dispStr: e.target.value } : l)))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white"
                        />
                        <select
                          value={leg.distanceUnit}
                          onChange={(e) =>
                            setLegs((prev) =>
                              prev.map((l) => (l.id === leg.id ? { ...l, distanceUnit: e.target.value as DistanceUnit } : l))
                            )
                          }
                          className="px-1.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-bold"
                        >
                          {(["m", "km", "mi", "ft"] as DistanceUnit[]).map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex gap-1">
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={leg.timeStr}
                          onChange={(e) =>
                            setLegs((prev) => prev.map((l) => (l.id === leg.id ? { ...l, timeStr: e.target.value } : l)))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white"
                        />
                        <select
                          value={leg.timeUnit}
                          onChange={(e) =>
                            setLegs((prev) =>
                              prev.map((l) => (l.id === leg.id ? { ...l, timeUnit: e.target.value as TimeUnit } : l))
                            )
                          }
                          className="px-1.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-bold"
                        >
                          {(["s", "min", "h"] as TimeUnit[]).map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Optional Object Mass for Kinetic Energy & Momentum */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
              <label htmlFor="vel-mass" className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {t("optionalMassLabel")}
              </label>
              <div className="flex gap-2">
                <input
                  id="vel-mass"
                  type="number"
                  step="any"
                  min="0"
                  placeholder="e.g. 1000"
                  value={massStr}
                  onChange={(e) => setMassStr(e.target.value)}
                  className="flex-1 px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white"
                />
                <select
                  value={massUnit}
                  onChange={(e) => setMassUnit(e.target.value as MassUnit)}
                  className="w-20 px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100"
                >
                  <option value="kg">kg</option>
                  <option value="lb">lb</option>
                </select>
              </div>
            </div>
          </div>

          {/* All-Unit Speed Conversion Table (including Mach & c!) */}
          {result.ok && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-3 flex items-center gap-1.5">
                <Compass size={15} className="text-[#518231] dark:text-[#78ba4b]" />
                {t("equivalentsTitle")}
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {result.equivalents.map((eq) => (
                  <div key={eq.unit} className="flex justify-between items-center py-2 text-xs">
                    <span className="font-bold text-slate-500 dark:text-slate-400">{eq.unit}</span>
                    <span className="font-mono font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {fmtSmart(eq.value, eq.unit === "c" ? 6 : 4)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Visualizer Dashboard & 5 Interactive Tabs */}
        <div className="lg:col-span-7 space-y-5">
          {!result.ok ? (
            <div className="bg-slate-900 text-white rounded-3xl p-8 border border-slate-800 flex flex-col items-center justify-center text-center min-h-[260px]">
              <AlertTriangle className="w-10 h-10 text-amber-400 mb-3" />
              <p className="text-sm font-bold text-amber-200 max-w-md">{result.message}</p>
            </div>
          ) : (
            <>
              {/* Dark Motion Telemetry Card */}
              <div className="bg-slate-900 dark:bg-slate-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-800 space-y-5">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Activity size={14} className="text-[#78ba4b]" />
                    {t("trackTitle")} · <span className="font-mono text-slate-300">{result.formulaLatexText}</span>
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-mono font-bold text-amber-400">
                    {fmtSmart(result.velocitySI, 2)} m/s
                  </span>
                </div>

                {/* Normalized Track (zero CSS transition-all lag!) */}
                <div className="bg-slate-950/90 rounded-2xl border border-slate-800 px-6 py-7 relative">
                  <div className="w-full h-1.5 bg-slate-800 rounded-full relative">
                    <div
                      className="h-full bg-[#518231] rounded-full"
                      style={{ width: `${trackPosPct}%` }}
                    />
                    <div
                      className="absolute -top-3.5 -translate-x-1/2 w-8 h-8 bg-[#518231] rounded-full border-2 border-white flex items-center justify-center shadow-lg"
                      style={{ left: `${trackPosPct}%` }}
                    >
                      <Car size={14} className="text-white" />
                    </div>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-4">
                    <span>{t("startLabel")} (0 {result.distanceUnit})</span>
                    <span>
                      {t("endLabel")} ({fmtSmart(result.distanceDisplay, 2)} {result.distanceUnit})
                    </span>
                  </div>
                </div>

                {/* Playback Controls */}
                <div className="bg-slate-950/80 px-4 py-3 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (animProgress >= 1) setAnimProgress(0);
                        setIsPlaying((p) => !p);
                      }}
                      aria-label={isPlaying ? "Pause" : "Play"}
                      className="bg-[#518231] hover:bg-[#436a28] text-white p-2 rounded-xl transition-colors"
                    >
                      {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setAnimProgress(0);
                      }}
                      aria-label="Reset animation"
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-xl transition-colors"
                    >
                      <RotateCcw size={15} />
                    </button>
                  </div>

                  <div className="text-xs font-mono text-slate-300 tabular-nums">
                    t = <strong>{fmtSmart(animProgress * result.timeDisplay, 2)}</strong> /{" "}
                    {fmtSmart(result.timeDisplay, 2)} {result.timeUnit}
                  </div>

                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-0.5 rounded-xl">
                    {[0.5, 1, 2].map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setPlaybackSpeed(sp)}
                        className={`px-2 py-1 text-[10px] font-bold rounded-lg ${
                          playbackSpeed === sp ? "bg-[#518231] text-white" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {sp}×
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary Telemetry KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="bg-slate-800/60 border border-slate-800 p-3 rounded-2xl">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      {result.mode === "multileg" ? t("avgVelocityLabel") : t("primaryVelocity")}
                    </span>
                    <div className="text-sm sm:text-base font-black text-amber-400 mt-0.5 tabular-nums">
                      {fmtSmart(result.velocityDisplay, 3)} {result.velocityUnit}
                    </div>
                  </div>
                  <div className="bg-slate-800/60 border border-slate-800 p-3 rounded-2xl">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      {result.mode === "multileg" ? t("avgSpeedLabel") : t("displacementLabel")}
                    </span>
                    <div className="text-sm sm:text-base font-black text-emerald-400 mt-0.5 tabular-nums">
                      {result.mode === "multileg"
                        ? `${fmtSmart(result.averageSpeedDisplay, 3)} ${result.velocityUnit}`
                        : `${fmtSmart(result.distanceDisplay, 3)} ${result.distanceUnit}`}
                    </div>
                  </div>
                  <div className="bg-slate-800/60 border border-slate-800 p-3 rounded-2xl">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">{t("durationLabel")}</span>
                    <div className="text-sm sm:text-base font-black text-sky-400 mt-0.5 tabular-nums">
                      {fmtSmart(result.timeDisplay, 3)} {result.timeUnit}
                    </div>
                  </div>
                  <div className="bg-slate-800/60 border border-slate-800 p-3 rounded-2xl">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">{t("accelResultLabel")}</span>
                    <div className="text-sm sm:text-base font-black text-indigo-400 mt-0.5 tabular-nums">
                      {fmtSmart(result.accelerationDisplay, 3)} {result.accelUnit}
                    </div>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="grid grid-cols-4 gap-2 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={handleShareLink}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700"
                  >
                    <Share2 size={13} />
                    <span className="hidden sm:inline">{t("shareLink")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopySummary(result)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700"
                  >
                    {copiedFlag ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                    <span className="hidden sm:inline">{copiedFlag ? t("copied") : t("copyResults")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700"
                  >
                    <Printer size={13} />
                    <span className="hidden sm:inline">PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportCsv(result)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-[#518231] hover:bg-[#436b27] text-white text-xs font-bold"
                  >
                    <Download size={13} />
                    <span className="hidden sm:inline">{t("exportCsv")}</span>
                  </button>
                </div>
              </div>

              {/* 5-Tab Analysis Panel */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1 p-1.5 bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                  {(
                    [
                      { id: "graphs", key: "tabGraphs" },
                      { id: "steps", key: "tabSteps" },
                      { id: "scale", key: "tabScale" },
                      { id: "benchmarks", key: "tabBenchmarks" },
                      { id: "quiz", key: "tabQuiz" },
                    ] as const
                  ).map((tb) => (
                    <button
                      key={tb.id}
                      type="button"
                      onClick={() => setActiveTab(tb.id)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold transition-all ${
                        activeTab === tb.id
                          ? "bg-white dark:bg-slate-900 text-[#518231] dark:text-[#78ba4b] shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {t(tb.key)}
                    </button>
                  ))}
                </div>

                <div className="p-5 sm:p-6">
                  {/* TAB 1: Dual x(t) & v(t) Kinematics Graphs */}
                  {activeTab === "graphs" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100">{t("posGraphTitle")}</h4>
                        {isClient && (
                          <div className="h-48 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={result.graphData} margin={{ top: 5, right: 10, left: -12, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.25} />
                                <XAxis dataKey="timeS" tick={{ fill: "#64748b", fontSize: 10 }} />
                                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} />
                                <Tooltip />
                                <Line type="monotone" dataKey="positionM" stroke="#518231" strokeWidth={2.5} dot={false} name="x (m)" />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100">{t("velGraphTitle")}</h4>
                        {isClient && (
                          <div className="h-48 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={result.graphData} margin={{ top: 5, right: 10, left: -12, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.25} />
                                <XAxis dataKey="timeS" tick={{ fill: "#64748b", fontSize: 10 }} />
                                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} />
                                <Tooltip />
                                <Line type="monotone" dataKey="velocityMs" stroke="#4f46e5" strokeWidth={2.5} dot={false} name="v (m/s)" />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: Step-by-Step Solution + Kinetic Energy & Momentum */}
                  {activeTab === "steps" && (
                    <div className="space-y-5">
                      <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2.5">
                          {t("stepsTitle")}
                        </h4>
                        <div className="space-y-2">
                          {result.stepByStep.map((line, i) => (
                            <div
                              key={i}
                              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-slate-200"
                            >
                              <span className="font-black text-[#518231] dark:text-[#78ba4b] mr-2">{i + 1}.</span>
                              {line}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2.5">
                          {t("kineticEnergyTitle")}
                        </h4>
                        {result.kineticEnergyJ !== null ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-[#518231]/30">
                              <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                                {t("kineticEnergyLabel")}
                              </div>
                              <div className="text-lg font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                                {result.kineticEnergyJ >= 1000
                                  ? `${fmtSmart(result.kineticEnergyJ / 1000, 3)} kJ`
                                  : `${fmtSmart(result.kineticEnergyJ, 2)} J`}
                              </div>
                            </div>
                            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                              <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                                {t("momentumLabel")}
                              </div>
                              <div className="text-lg font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                                {fmtSmart(result.momentumKgMs ?? 0, 3)} kg·m/s
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 dark:text-slate-400">{t("massPrompt")}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: TRUE LOG10 SPEED SCALE */}
                  {activeTab === "scale" && (
                    <div className="space-y-3.5">
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">{t("logScaleTitle")}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{t("logScaleDesc")}</p>
                      </div>
                      <div className="space-y-2.5">
                        {logScaleItems.map((item) => (
                          <div
                            key={item.id}
                            className={`space-y-1 p-2 rounded-xl ${
                              item.isUser
                                ? "bg-emerald-50 dark:bg-emerald-950/40 border border-[#518231]/40"
                                : ""
                            }`}
                          >
                            <div className="flex justify-between items-center text-xs">
                              <span
                                className={`font-bold ${
                                  item.isUser ? "text-[#3f6924] dark:text-[#86cf58]" : "text-slate-700 dark:text-slate-200"
                                }`}
                              >
                                {item.name}
                              </span>
                              <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                                {fmtSmart(item.valueMs, 2)} m/s
                              </span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${item.logPct}%`, backgroundColor: item.color }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: Travel Time & FIXED Planetary Freefall Benchmarks */}
                  {activeTab === "benchmarks" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2.5">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                          {t("travelTitle")} ({fmtSmart(result.totalPathDistanceDisplay, 2)} {result.distanceUnit})
                        </h4>
                        {travelEstimates.map((est) => {
                          const Icon = TRAVEL_ICONS[est.id] || Car;
                          return (
                            <div
                              key={est.id}
                              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-xs"
                            >
                              <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                                <Icon size={15} className="text-[#518231] dark:text-[#78ba4b]" />
                                {t(est.id)}
                              </span>
                              <span className="font-mono font-extrabold text-slate-900 dark:text-white">
                                {est.formattedTime}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="space-y-2.5">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                          {t("planetsTitle")}
                        </h4>
                        {planetaryBenchmarks.map((pl) => (
                          <div
                            key={pl.id}
                            className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-xs"
                          >
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white">
                                {pl.name[locale] || pl.name.en}
                              </div>
                              <div className="text-[10px] text-slate-500">g = {pl.gravityMs2.toFixed(2)} m/s²</div>
                            </div>
                            <div className="text-right font-mono">
                              <div className="font-bold text-[#518231] dark:text-[#78ba4b]">
                                {t("escapeLabel")}: {pl.escapeKms.toFixed(2)} km/s
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                {t("freefallLabel")}: {fmtSmart(pl.freefall5sDisplay, 1)} {velUnit}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 5: Practice Kinematics Quiz */}
                  {activeTab === "quiz" && (
                    <div className="space-y-4">
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">{t("quizTitle")}</h4>
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                        <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 leading-relaxed">
                          {currentQuiz.q}
                        </p>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            step="any"
                            value={quizInput}
                            onChange={(e) => setQuizInput(e.target.value)}
                            placeholder={`${t("quizPlaceholder")} (${currentQuiz.unit})`}
                            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={handleCheckQuiz}
                            className="px-4 py-2 rounded-xl bg-[#518231] hover:bg-[#436b27] text-white text-xs font-bold"
                          >
                            {t("quizCheck")}
                          </button>
                        </div>

                        {quizChecked && (
                          <div
                            className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                              quizCorrect
                                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                : "bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800"
                            }`}
                          >
                            {quizCorrect ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                            <span>
                              {quizCorrect ? t("quizCorrect") : t("quizWrong")} {currentQuiz.answer} {currentQuiz.unit}
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setQuizIdx((i) => (i + 1) % QUIZ_BANK.length);
                          setQuizInput("");
                          setQuizChecked(false);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#518231] dark:text-[#78ba4b] hover:underline"
                      >
                        <span>{t("quizNext")}</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
