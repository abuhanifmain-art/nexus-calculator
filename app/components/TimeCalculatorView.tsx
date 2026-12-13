"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link, resolveIntlHref } from "@/i18n/routing";
import { CalculatorDef } from "@/lib/types";
import {
  Clock,
  Hourglass,
  Plus,
  Minus,
  Trash2,
  ArrowLeftRight,
  CalendarClock,
  Divide,
  Layers,
  Sparkles,
  Copy,
  Check,
  Share2,
  Printer,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import {
  type TimeCalculatorMode,
  type TimeOp,
  type ScaleOp,
  type DecimalTimeUnit,
  type DurationLedgerRow,
  calculateClockDifference,
  calculateDurationLedger,
  calculateClockOffset,
  calculateDurationScale,
  convertDecimalTime,
} from "@/lib/utils/timeEngine";

interface TimeCalculatorViewProps {
  calcDef: CalculatorDef;
}

interface RawDurationRow {
  id: string;
  op: TimeOp;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function toNum(v: string): number {
  if (v.trim() === "") return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function fmtNum(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return "0";
  const rounded = Number(n.toFixed(decimals));
  return rounded.toLocaleString(undefined, { maximumFractionDigits: decimals });
}

export function TimeCalculatorView({ calcDef }: TimeCalculatorViewProps) {
  const t = useTranslations("TimeCalculator");

  const [mode, setMode] = useState<TimeCalculatorMode>("diff");

  // Mode 1: Clock Difference (sensible live defaults on first paint!)
  const [startTime, setStartTime] = useState<string>("09:00");
  const [endTime, setEndTime] = useState<string>("17:30");
  const [breakMinsStr, setBreakMinsStr] = useState<string>("30");

  // Mode 2: Multi-Row Add/Subtract Duration Ledger
  const [rows, setRows] = useState<RawDurationRow[]>([
    { id: "r1", op: "add", days: "", hours: "1", minutes: "45", seconds: "" },
    { id: "r2", op: "add", days: "", hours: "1", minutes: "35", seconds: "" },
  ]);

  // Mode 3: Clock Time ± Duration (Schedule Projector)
  const [clockBase, setClockBase] = useState<string>("22:00");
  const [clockOp, setClockOp] = useState<TimeOp>("add");
  const [clockDays, setClockDays] = useState<string>("");
  const [clockHours, setClockHours] = useState<string>("8");
  const [clockMins, setClockMins] = useState<string>("30");
  const [clockSecs, setClockSecs] = useState<string>("");

  // Mode 4A: Multiply / Divide Duration
  const [scaleDays, setScaleDays] = useState<string>("");
  const [scaleHours, setScaleHours] = useState<string>("3");
  const [scaleMins, setScaleMins] = useState<string>("30");
  const [scaleSecs, setScaleSecs] = useState<string>("");
  const [scaleOp, setScaleOp] = useState<ScaleOp>("divide");
  const [scaleFactorStr, setScaleFactorStr] = useState<string>("26.2");

  // Mode 4B: Decimal & Industrial Time Converter
  const [decValueStr, setDecValueStr] = useState<string>("7.75");
  const [decUnit, setDecUnit] = useState<DecimalTimeUnit>("hours");

  const [toast, setToast] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const notify = (msg: string, key?: string) => {
    setToast(msg);
    if (key) setCopiedKey(key);
    setTimeout(() => {
      setToast(null);
      if (key) setCopiedKey(null);
    }, 2200);
  };

  // URL Query Hydration (?mode=diff&start=22:40&end=06:15&break=45 ...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!params.toString()) return;

    const m = params.get("mode");
    if (m === "diff" || m === "ledger" || m === "clock" || m === "convert") {
      setMode(m);
    } else if (m === "math") {
      setMode("ledger");
    }

    const startP = params.get("start");
    const endP = params.get("end");
    const breakP = params.get("break");
    if (startP) {
      setStartTime(startP);
      setClockBase(startP);
    }
    if (endP) setEndTime(endP);
    if (breakP !== null) setBreakMinsStr(breakP);

    const opP = params.get("op");
    if (opP === "add" || opP === "subtract") {
      setClockOp(opP);
    }

    // Hydrate ledger rows if h1/m1/h2/m2 provided
    const h1 = params.get("h1");
    const m1 = params.get("m1");
    const s1 = params.get("s1");
    const d1 = params.get("d1");
    const h2 = params.get("h2");
    const m2 = params.get("m2");
    const s2 = params.get("s2");
    const d2 = params.get("d2");
    if (h1 !== null || m1 !== null || s1 !== null || d1 !== null) {
      setRows([
        { id: "r1", op: "add", days: d1 || "", hours: h1 || "", minutes: m1 || "", seconds: s1 || "" },
        {
          id: "r2",
          op: opP === "subtract" ? "subtract" : "add",
          days: d2 || "",
          hours: h2 || "",
          minutes: m2 || "",
          seconds: s2 || "",
        },
      ]);
      if (m === "clock") {
        setClockDays(d1 || "");
        setClockHours(h1 || "");
        setClockMins(m1 || "");
        setClockSecs(s1 || "");
      }
      if (m === "convert") {
        setScaleDays(d1 || "");
        setScaleHours(h1 || "");
        setScaleMins(m1 || "");
        setScaleSecs(s1 || "");
      }
    }

    const scOp = params.get("scaleOp");
    if (scOp === "multiply" || scOp === "divide") setScaleOp(scOp);
    const factorP = params.get("factor");
    if (factorP) setScaleFactorStr(factorP);

    const decP = params.get("dec");
    const decUP = params.get("decUnit");
    if (decP) setDecValueStr(decP);
    if (decUP === "hours" || decUP === "minutes" || decUP === "seconds" || decUP === "days" || decUP === "industrial") {
      setDecUnit(decUP);
    }
  }, []);

  // Live Synchronous Calculations across all 4 modes
  const diffResult = useMemo(
    () => calculateClockDifference(startTime, endTime, toNum(breakMinsStr)),
    [startTime, endTime, breakMinsStr]
  );

  const ledgerResult = useMemo(() => {
    const parsed: DurationLedgerRow[] = rows.map((r) => ({
      id: r.id,
      op: r.op,
      days: toNum(r.days),
      hours: toNum(r.hours),
      minutes: toNum(r.minutes),
      seconds: toNum(r.seconds),
    }));
    return calculateDurationLedger(parsed);
  }, [rows]);

  const clockResult = useMemo(
    () =>
      calculateClockOffset(clockBase, clockOp, {
        days: toNum(clockDays),
        hours: toNum(clockHours),
        minutes: toNum(clockMins),
        seconds: toNum(clockSecs),
      }),
    [clockBase, clockOp, clockDays, clockHours, clockMins, clockSecs]
  );

  const scaleResult = useMemo(
    () =>
      calculateDurationScale(
        {
          days: toNum(scaleDays),
          hours: toNum(scaleHours),
          minutes: toNum(scaleMins),
          seconds: toNum(scaleSecs),
        },
        scaleOp,
        Number(scaleFactorStr)
      ),
    [scaleDays, scaleHours, scaleMins, scaleSecs, scaleOp, scaleFactorStr]
  );

  const decResult = useMemo(
    () => convertDecimalTime(Number(decValueStr), decUnit),
    [decValueStr, decUnit]
  );

  const addLedgerRow = () => {
    if (rows.length >= 20) return;
    setRows((prev) => [
      ...prev,
      { id: `r_${Date.now()}_${prev.length}`, op: "add", days: "", hours: "", minutes: "", seconds: "" },
    ]);
  };

  const updateRow = (id: string, patch: Partial<RawDurationRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: string) => {
    if (rows.length <= 2) return;
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const resetLedger = () => {
    setRows([
      { id: "r1", op: "add", days: "", hours: "0", minutes: "0", seconds: "" },
      { id: "r2", op: "add", days: "", hours: "0", minutes: "0", seconds: "" },
    ]);
  };

  const applyPreset = (preset: "workday" | "night" | "sum" | "clock" | "marathon") => {
    if (preset === "workday") {
      setMode("diff");
      setStartTime("09:00");
      setEndTime("17:30");
      setBreakMinsStr("30");
    } else if (preset === "night") {
      setMode("diff");
      setStartTime("22:40");
      setEndTime("06:15");
      setBreakMinsStr("0");
    } else if (preset === "sum") {
      setMode("ledger");
      setRows([
        { id: "p1", op: "add", days: "", hours: "1", minutes: "45", seconds: "30" },
        { id: "p2", op: "add", days: "", hours: "1", minutes: "35", seconds: "45" },
      ]);
    } else if (preset === "clock") {
      setMode("clock");
      setClockBase("22:00");
      setClockOp("add");
      setClockDays("");
      setClockHours("8");
      setClockMins("30");
      setClockSecs("");
    } else if (preset === "marathon") {
      setMode("convert");
      setScaleDays("");
      setScaleHours("3");
      setScaleMins("30");
      setScaleSecs("0");
      setScaleOp("divide");
      setScaleFactorStr("26.2");
    }
  };

  const handleCopySummary = () => {
    let text = "";
    if (mode === "diff" && diffResult.valid) {
      text = `${startTime} → ${endTime}${diffResult.breakMinutes > 0 ? ` (-${diffResult.breakMinutes}m)` : ""}: ${diffResult.net.hhmmss} (${fmtNum(diffResult.net.totalHours, 2)} h | ${fmtNum(diffResult.net.totalMinutes, 1)} min)`;
    } else if (mode === "ledger" && ledgerResult.valid) {
      const b = ledgerResult.total;
      text = `Total Duration: ${b.isNegative ? "-" : ""}${b.days}d ${b.hours}h ${b.minutes}m ${b.seconds}s (${b.hhmmss} | ${fmtNum(b.totalHours, 2)} h)`;
    } else if (mode === "clock" && clockResult.valid) {
      text = `${clockBase} ${clockOp === "add" ? "+" : "-"} ${clockResult.delta.hhmmss} = ${clockResult.clock24} (${clockResult.clock12})`;
    } else if (mode === "convert") {
      text = `Scaled: ${scaleResult.scaled.hhmmss} (${fmtNum(scaleResult.scaled.totalHours, 3)} h) | Decimal: ${decValueStr} ${decUnit} = ${decResult.hhmmss}`;
    }
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => notify(t("toastCopied"), "copy"));
  };

  const handleShareLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("mode", mode);
    if (mode === "diff") {
      url.searchParams.set("start", startTime);
      url.searchParams.set("end", endTime);
      if (breakMinsStr) url.searchParams.set("break", breakMinsStr);
    } else if (mode === "ledger" && rows.length >= 2) {
      url.searchParams.set("op", rows[1].op);
      if (rows[0].days) url.searchParams.set("d1", rows[0].days);
      if (rows[0].hours) url.searchParams.set("h1", rows[0].hours);
      if (rows[0].minutes) url.searchParams.set("m1", rows[0].minutes);
      if (rows[0].seconds) url.searchParams.set("s1", rows[0].seconds);
      if (rows[1].days) url.searchParams.set("d2", rows[1].days);
      if (rows[1].hours) url.searchParams.set("h2", rows[1].hours);
      if (rows[1].minutes) url.searchParams.set("m2", rows[1].minutes);
      if (rows[1].seconds) url.searchParams.set("s2", rows[1].seconds);
    } else if (mode === "clock") {
      url.searchParams.set("start", clockBase);
      url.searchParams.set("op", clockOp);
      if (clockDays) url.searchParams.set("d1", clockDays);
      if (clockHours) url.searchParams.set("h1", clockHours);
      if (clockMins) url.searchParams.set("m1", clockMins);
      if (clockSecs) url.searchParams.set("s1", clockSecs);
    } else if (mode === "convert") {
      url.searchParams.set("scaleOp", scaleOp);
      url.searchParams.set("factor", scaleFactorStr);
      if (scaleHours) url.searchParams.set("h1", scaleHours);
      if (scaleMins) url.searchParams.set("m1", scaleMins);
      url.searchParams.set("dec", decValueStr);
      url.searchParams.set("decUnit", decUnit);
    }
    navigator.clipboard.writeText(url.toString()).then(() => notify(t("toastLinkCopied"), "share"));
  };

  const dayOffsetLabel = (offset: number): string => {
    if (offset === 0) return t("daySame");
    if (offset === 1) return t("dayNext");
    if (offset === -1) return t("dayPrev");
    return offset > 0 ? t("daysPlus", { count: offset }) : t("daysMinus", { count: Math.abs(offset) });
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

      {/* Topical Time & Date Hub Bar */}
      <div className="bg-slate-100 dark:bg-slate-900/80 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between overflow-x-auto gap-2">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider px-3 flex items-center gap-1.5 shrink-0">
          <Layers size={14} className="text-[#518231]" />
          {t("hubLabel")}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <span className="px-3 py-1.5 bg-[#518231] text-white rounded-xl text-xs font-bold shadow-sm">
            {t("hubTime")}
          </span>
          <Link
            href={resolveIntlHref("/calculators/hours-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubHours")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/date-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubDate")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/age-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubAge")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/pace-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubPace")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/conversion-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubUnits")}
          </Link>
        </div>
      </div>

      {/* Main Calculator Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#518231]/10 text-[#518231] dark:text-emerald-400 rounded-xl shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {calcDef.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{t("subtitle")}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopySummary}
              className="h-8 px-3 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
            >
              {copiedKey === "copy" ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
              {t("copyBtn")}
            </button>
            <button
              type="button"
              onClick={handleShareLink}
              className="h-8 px-3 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
            >
              {copiedKey === "share" ? <Check size={13} className="text-emerald-500" /> : <Share2 size={13} />}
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

        <div className="p-5 sm:p-7 space-y-6">
          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1 mr-1">
              <Sparkles size={12} className="text-[#518231]" />
              {t("presetsLabel")}
            </span>
            {[
              { id: "workday" as const, label: t("presetWorkday") },
              { id: "night" as const, label: t("presetNight") },
              { id: "sum" as const, label: "1h 45m + 1h 35m" },
              { id: "clock" as const, label: "22:00 + 8h 30m" },
              { id: "marathon" as const, label: t("presetMarathon") },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-[#518231] transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* 4-Mode Tab Switcher */}
          <div
            role="tablist"
            aria-label={t("modesAria")}
            className="grid grid-cols-2 md:grid-cols-4 gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800"
          >
            {[
              { id: "diff" as const, icon: Hourglass, label: t("modeDiff") },
              { id: "ledger" as const, icon: Clock, label: t("modeMath") },
              { id: "clock" as const, icon: CalendarClock, label: t("modeClock") },
              { id: "convert" as const, icon: Divide, label: t("modeConvert") },
            ].map(({ id, icon: Icon, label }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? "bg-[#518231] text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Icon size={15} className="shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>

          {/* ── MODE 1: TIME BETWEEN TWO CLOCKS ── */}
          {mode === "diff" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4 bg-slate-50 dark:bg-slate-950/70 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label htmlFor="time-start" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                      {t("startTime")}
                    </label>
                    <input
                      id="time-start"
                      type="time"
                      step="1"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full h-11 px-3.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-base font-bold font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label={t("swapTimes")}
                    onClick={() => {
                      setStartTime(endTime);
                      setEndTime(startTime);
                    }}
                    className="h-11 w-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-[#518231] flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0"
                  >
                    <ArrowLeftRight size={16} />
                  </button>
                </div>

                <div>
                  <label htmlFor="time-end" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    {t("endTime")}
                  </label>
                  <input
                    id="time-end"
                    type="time"
                    step="1"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full h-11 px-3.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-base font-bold font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="time-break" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    {t("breakLabel")}
                  </label>
                  <div className="relative">
                    <input
                      id="time-break"
                      type="number"
                      min={0}
                      step="5"
                      placeholder="0"
                      value={breakMinsStr}
                      onChange={(e) => setBreakMinsStr(e.target.value)}
                      className="w-full h-11 pl-3.5 pr-12 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      {t("minsShort")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-800 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {t("timeElapsed")}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {diffResult.isCrossMidnight && (
                        <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/40 text-[11px] font-bold">
                          {t("crossMidnight")}
                        </span>
                      )}
                      {diffResult.breakMinutes > 0 && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[11px] font-bold">
                          {t("breakDeducted", { mins: diffResult.breakMinutes })}
                        </span>
                      )}
                    </div>
                  </div>

                  {diffResult.valid ? (
                    <>
                      <div className="flex flex-wrap items-baseline gap-4">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-5xl sm:text-6xl font-black font-mono text-emerald-300">
                            {diffResult.net.hours}
                          </span>
                          <span className="text-sm font-bold text-slate-400">{t("hoursShortLong")}</span>
                        </div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-5xl sm:text-6xl font-black font-mono text-white">
                            {diffResult.net.minutes}
                          </span>
                          <span className="text-sm font-bold text-slate-400">{t("minsShortLong")}</span>
                        </div>
                        {diffResult.net.seconds > 0 && (
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-4xl font-black font-mono text-slate-300">
                              {diffResult.net.seconds}
                            </span>
                            <span className="text-sm font-bold text-slate-400">{t("secsShort")}</span>
                          </div>
                        )}
                      </div>

                      {diffResult.breakExceedsSpan && (
                        <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs flex items-center gap-2">
                          <AlertTriangle size={15} className="shrink-0 text-amber-400" />
                          <span>{t("breakExceedsWarning")}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-4 border-t border-slate-800">
                        <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("decimalHours")}</span>
                          <span className="text-lg font-black font-mono text-emerald-300">
                            {fmtNum(diffResult.net.totalHours, 2)} h
                          </span>
                        </div>
                        <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("totalMinsConverted")}</span>
                          <span className="text-lg font-black font-mono text-white">
                            {fmtNum(diffResult.net.totalMinutes, 1)}
                          </span>
                        </div>
                        <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("totalSeconds")}</span>
                          <span className="text-lg font-black font-mono text-white">
                            {fmtNum(diffResult.net.totalSeconds, 0)}
                          </span>
                        </div>
                        <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                          <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("industrialMins")}</span>
                          <span className="text-lg font-black font-mono text-sky-300">
                            {fmtNum(diffResult.net.industrialMinutes, 1)} IM
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-rose-300 font-semibold">{t("errorTimes")}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── MODE 2: MULTI-ROW ADD / SUBTRACT DURATION LEDGER ── */}
          {mode === "ledger" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 space-y-3">
                {rows.map((row, idx) => (
                  <div
                    key={row.id}
                    className="bg-slate-50 dark:bg-slate-950/70 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-[#518231]/15 text-[#518231] dark:text-emerald-400 text-xs font-black flex items-center justify-center">
                          {idx + 1}
                        </span>
                        {idx > 0 ? (
                          <div className="inline-flex p-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
                            <button
                              type="button"
                              onClick={() => updateRow(row.id, { op: "add" })}
                              className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 ${
                                row.op === "add"
                                  ? "bg-[#518231] text-white"
                                  : "text-slate-600 dark:text-slate-400"
                              }`}
                            >
                              <Plus size={12} /> {t("add")}
                            </button>
                            <button
                              type="button"
                              onClick={() => updateRow(row.id, { op: "subtract" })}
                              className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 ${
                                row.op === "subtract"
                                  ? "bg-rose-600 text-white"
                                  : "text-slate-600 dark:text-slate-400"
                              }`}
                            >
                              <Minus size={12} /> {t("subtract")}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            {t("firstDuration")}
                          </span>
                        )}
                      </div>

                      {rows.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeRow(row.id)}
                          aria-label={t("removeRow")}
                          className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {(
                        [
                          { field: "days" as const, label: t("daysShort") },
                          { field: "hours" as const, label: t("hoursShort") },
                          { field: "minutes" as const, label: t("minsShort") },
                          { field: "seconds" as const, label: t("secsShort") },
                        ]
                      ).map(({ field, label }) => (
                        <div key={field}>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                            {label}
                          </label>
                          <input
                            type="number"
                            step="any"
                            min={0}
                            placeholder="0"
                            value={row[field]}
                            onChange={(e) => updateRow(row.id, { [field]: e.target.value })}
                            className="w-full h-10 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold font-mono text-center text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={addLedgerRow}
                    disabled={rows.length >= 20}
                    className="flex-1 h-10 px-4 bg-[#518231] hover:bg-[#436a28] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Plus size={15} /> {t("addRowBtn")} ({rows.length}/20)
                  </button>
                  <button
                    type="button"
                    onClick={resetLedger}
                    className="h-10 px-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <RotateCcw size={14} /> {t("resetBtn")}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-800 space-y-5">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-extrabold uppercase tracking-wider ${
                        ledgerResult.total.isNegative ? "text-rose-400" : "text-emerald-400"
                      }`}
                    >
                      {ledgerResult.total.isNegative ? t("resNegative") : t("resTotalDuration")}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-400">
                      {ledgerResult.total.hhmmss}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2.5 text-center">
                    {(() => {
                      const tiles = [
                        { val: ledgerResult.total.days, label: t("daysShort") },
                        { val: ledgerResult.total.hours, label: t("hoursShort") },
                        { val: ledgerResult.total.minutes, label: t("minsShort") },
                        { val: ledgerResult.total.seconds, label: t("secsShort") },
                      ];
                      const firstNonZero = tiles.findIndex((x) => x.val > 0);
                      return tiles.map((tile, i) => (
                        <div key={i} className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800">
                          <span className="text-2xl sm:text-3xl font-black font-mono text-white block">
                            {ledgerResult.total.isNegative && i === firstNonZero ? `-${tile.val}` : tile.val}
                          </span>
                          <span className="text-[10px] font-bold uppercase text-slate-400 mt-1 block">
                            {tile.label}
                          </span>
                        </div>
                      ));
                    })()}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-4 border-t border-slate-800">
                    <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("decimalHours")}</span>
                      <span className="text-base font-black font-mono text-emerald-300">
                        {fmtNum(ledgerResult.total.totalHours, 3)} h
                      </span>
                    </div>
                    <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("totalMinsConverted")}</span>
                      <span className="text-base font-black font-mono text-white">
                        {fmtNum(ledgerResult.total.totalMinutes, 2)}
                      </span>
                    </div>
                    <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800 col-span-2 sm:col-span-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("totalSeconds")}</span>
                      <span className="text-base font-black font-mono text-sky-300">
                        {fmtNum(ledgerResult.total.totalSeconds, 1)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── MODE 3: CLOCK TIME ± DURATION (SCHEDULE PROJECTOR) ── */}
          {mode === "clock" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4 bg-slate-50 dark:bg-slate-950/70 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div>
                  <label htmlFor="clock-base" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    {t("startTime")}
                  </label>
                  <input
                    id="clock-base"
                    type="time"
                    step="1"
                    value={clockBase}
                    onChange={(e) => setClockBase(e.target.value)}
                    className="w-full h-11 px-3.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-base font-bold font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setClockOp("add")}
                    className={`h-10 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                      clockOp === "add"
                        ? "bg-[#518231] text-white border-[#518231]"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700"
                    }`}
                  >
                    <Plus size={14} /> {t("add")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setClockOp("subtract")}
                    className={`h-10 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                      clockOp === "subtract"
                        ? "bg-rose-600 text-white border-rose-600"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700"
                    }`}
                  >
                    <Minus size={14} /> {t("subtract")}
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[
                    { val: clockDays, set: setClockDays, label: t("daysShort") },
                    { val: clockHours, set: setClockHours, label: t("hoursShort") },
                    { val: clockMins, set: setClockMins, label: t("minsShort") },
                    { val: clockSecs, set: setClockSecs, label: t("secsShort") },
                  ].map((f, idx) => (
                    <div key={idx}>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                        {f.label}
                      </label>
                      <input
                        type="number"
                        step="any"
                        min={0}
                        placeholder="0"
                        value={f.val}
                        onChange={(e) => f.set(e.target.value)}
                        className="w-full h-10 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold font-mono text-center text-slate-900 dark:text-white focus:ring-2 focus:ring-[#518231] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-800 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {t("resultingClock")}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-xs font-bold">
                      {dayOffsetLabel(clockResult.dayOffset)}
                    </span>
                  </div>

                  {clockResult.valid ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-slate-950/70 p-5 rounded-2xl border border-slate-800">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">24-Hour (ISO 8601)</span>
                        <span className="text-4xl sm:text-5xl font-black font-mono text-emerald-300 mt-1 block">
                          {clockResult.clock24}
                        </span>
                      </div>
                      <div className="bg-slate-950/70 p-5 rounded-2xl border border-slate-800">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">12-Hour (AM / PM)</span>
                        <span className="text-3xl sm:text-4xl font-black font-mono text-white mt-2 block">
                          {clockResult.clock12}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-rose-300 font-semibold">{t("errorTimes")}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── MODE 4: MULTIPLY / DIVIDE DURATION & DECIMAL CONVERTER ── */}
          {mode === "convert" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* 4A: Multiply / Divide Duration */}
              <div className="bg-slate-50 dark:bg-slate-950/70 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{t("scaleTitle")}</h3>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { val: scaleDays, set: setScaleDays, label: t("daysShort") },
                    { val: scaleHours, set: setScaleHours, label: t("hoursShort") },
                    { val: scaleMins, set: setScaleMins, label: t("minsShort") },
                    { val: scaleSecs, set: setScaleSecs, label: t("secsShort") },
                  ].map((f, idx) => (
                    <div key={idx}>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                        {f.label}
                      </label>
                      <input
                        type="number"
                        step="any"
                        min={0}
                        placeholder="0"
                        value={f.val}
                        onChange={(e) => f.set(e.target.value)}
                        className="w-full h-10 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold font-mono text-center text-slate-900 dark:text-white"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setScaleOp("multiply")}
                    className={`h-10 rounded-xl text-xs font-bold border ${
                      scaleOp === "multiply"
                        ? "bg-[#518231] text-white border-[#518231]"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700"
                    }`}
                  >
                    × {t("multiply")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setScaleOp("divide")}
                    className={`h-10 rounded-xl text-xs font-bold border ${
                      scaleOp === "divide"
                        ? "bg-[#518231] text-white border-[#518231]"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700"
                    }`}
                  >
                    ÷ {t("divide")}
                  </button>
                  <input
                    aria-label={t("factorAria")}
                    type="number"
                    step="any"
                    value={scaleFactorStr}
                    onChange={(e) => setScaleFactorStr(e.target.value)}
                    className="h-10 px-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-bold font-mono text-center text-slate-900 dark:text-white"
                  />
                </div>

                <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">{t("scaledResultLabel")}</span>
                  {scaleResult.valid ? (
                    <div className="mt-1 space-y-1">
                      <span className="text-2xl font-black font-mono text-emerald-300 block">
                        {scaleResult.scaled.hhmmss}
                      </span>
                      <span className="text-xs font-mono text-slate-300 block">
                        {scaleResult.scaled.days > 0 ? `${scaleResult.scaled.days}d ` : ""}
                        {scaleResult.scaled.hours}h {scaleResult.scaled.minutes}m {scaleResult.scaled.seconds}s (
                        {fmtNum(scaleResult.scaled.totalHours, 3)} h)
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-rose-300 font-semibold">{t("divideZeroError")}</span>
                  )}
                </div>
              </div>

              {/* 4B: Decimal Hours & Industrial Minutes Converter */}
              <div className="bg-slate-50 dark:bg-slate-950/70 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{t("decimalConverterTitle")}</h3>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    aria-label={t("decimalValueAria")}
                    type="number"
                    step="any"
                    value={decValueStr}
                    onChange={(e) => setDecValueStr(e.target.value)}
                    className="h-11 px-3.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-base font-bold font-mono text-slate-900 dark:text-white"
                  />
                  <select
                    aria-label={t("decimalUnitAria")}
                    value={decUnit}
                    onChange={(e) => setDecUnit(e.target.value as DecimalTimeUnit)}
                    className="h-11 px-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                  >
                    <option value="hours">{t("decimalHours")}</option>
                    <option value="minutes">{t("totalMinsConverted")}</option>
                    <option value="seconds">{t("totalSeconds")}</option>
                    <option value="industrial">{t("industrialMins")}</option>
                    <option value="days">{t("daysShort")}</option>
                  </select>
                </div>

                <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[10px] font-bold uppercase text-slate-400">HH:MM:SS</span>
                    <span className="text-2xl font-black font-mono text-emerald-300">{decResult.hhmmss}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-slate-800">
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t("decimalHours")}</span>
                      <span className="font-bold text-white">{fmtNum(decResult.totalHours, 4)} h</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t("totalMinsConverted")}</span>
                      <span className="font-bold text-white">{fmtNum(decResult.totalMinutes, 2)} min</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t("totalSeconds")}</span>
                      <span className="font-bold text-white">{fmtNum(decResult.totalSeconds, 1)} s</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">{t("industrialMins")}</span>
                      <span className="font-bold text-sky-300">{fmtNum(decResult.industrialMinutes, 2)} IM</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
