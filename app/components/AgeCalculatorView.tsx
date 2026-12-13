"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, resolveIntlHref } from "@/i18n/routing";
import { CalculatorDef } from "../../lib/types";
import { useSettings } from "../context/SettingsContext";
import {
  Calendar,
  Clock,
  Sparkles,
  Copy,
  Share2,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Users,
  Calculator,
  Cake,
  Layers,
  Award,
  Pause,
  Play,
} from "lucide-react";
import {
  type AgeMode,
  type CivilDate,
  type LeapDayRule,
  calculateDetailedAge,
  calculateAgeDifference,
  convertUnitsToAge,
  findTargetAgeDate,
  civilToIso,
  parseIsoToCivil,
  dateToCivil,
  toUtcMs,
} from "@/lib/utils/ageEngine";

interface Props {
  calcDef: CalculatorDef;
}

const DEFAULT_SSR_TARGET: CivilDate = { year: 2026, month: 12, day: 13 };
const DEFAULT_BIRTH: CivilDate = { year: 1990, month: 1, day: 1 };
const DEFAULT_PERSON_B: CivilDate = { year: 1994, month: 6, day: 15 };

function formatCivilLong(c: CivilDate, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(toUtcMs(c)));
  } catch {
    return civilToIso(c);
  }
}

function formatWeekday(c: CivilDate, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      weekday: "long",
      timeZone: "UTC",
    }).format(new Date(toUtcMs(c)));
  } catch {
    return "";
  }
}

export const AgeCalculatorView: React.FC<Props> = () => {
  const t = useTranslations("AgeCalculator");
  const { locale } = useSettings();
  const activeLocale = (locale as string) || "en";

  const [mode, setMode] = useState<AgeMode>("exact_age");

  // Mode 1: Exact Age from DOB
  const [birthCivil, setBirthCivil] = useState<CivilDate>(DEFAULT_BIRTH);
  const [targetCivil, setTargetCivil] = useState<CivilDate>(DEFAULT_SSR_TARGET);
  const [todayCivil, setTodayCivil] = useState<CivilDate>(DEFAULT_SSR_TARGET);
  const [leapRule, setLeapRule] = useState<LeapDayRule>("mar-1");
  const [liveExtraSec, setLiveExtraSec] = useState<number>(0);
  const [isLiveTicking, setIsLiveTicking] = useState<boolean>(true);

  // Mode 2: Age Difference
  const [personACivil, setPersonACivil] = useState<CivilDate>(DEFAULT_BIRTH);
  const [personBCivil, setPersonBCivil] = useState<CivilDate>(DEFAULT_PERSON_B);

  // Mode 3: Months/Weeks Converter & Target Age Finder
  const [convertVal, setConvertVal] = useState<number>(206);
  const [convertUnit, setConvertUnit] = useState<"months" | "weeks" | "days">("months");
  const [targetAmount, setTargetAmount] = useState<number>(10000);
  const [targetUnit, setTargetUnit] = useState<"years" | "months" | "weeks" | "days">("days");

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  // Sync actual local today after hydration + parse URL query params
  useEffect(() => {
    const now = new Date();
    const localToday = dateToCivil(now);
    setTodayCivil(localToday);
    setLiveExtraSec(now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds());

    if (typeof window === "undefined") {
      setTargetCivil(localToday);
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const parsedTarget = parseIsoToCivil(params.get("target") || "");
    setTargetCivil(parsedTarget ?? localToday);

    const parsedDob = parseIsoToCivil(params.get("dob") || "");
    if (parsedDob) {
      setBirthCivil(parsedDob);
      setPersonACivil(parsedDob);
    }

    const modeParam = params.get("mode")?.toLowerCase();
    const dob1 = parseIsoToCivil(params.get("dob1") || "");
    const dob2 = parseIsoToCivil(params.get("dob2") || "");
    const monthsParam = params.get("months");
    const weeksParam = params.get("weeks");
    const daysParam = params.get("days");

    if (modeParam === "diff" || (dob1 && dob2)) {
      setMode("age_diff");
      if (dob1) setPersonACivil(dob1);
      if (dob2) setPersonBCivil(dob2);
    } else if (modeParam === "convert" || monthsParam || weeksParam || daysParam) {
      setMode("converter");
      if (monthsParam) {
        setConvertUnit("months");
        setConvertVal(Math.max(0, parseFloat(monthsParam) || 206));
      } else if (weeksParam) {
        setConvertUnit("weeks");
        setConvertVal(Math.max(0, parseFloat(weeksParam) || 100));
      } else if (daysParam) {
        setConvertUnit("days");
        setConvertVal(Math.max(0, parseFloat(daysParam) || 10000));
      }
    }
  }, []);

  const isTargetToday =
    targetCivil.year === todayCivil.year &&
    targetCivil.month === todayCivil.month &&
    targetCivil.day === todayCivil.day;

  // Live ticking seconds when targetDate === today
  useEffect(() => {
    if (!isLiveTicking || !isTargetToday || mode !== "exact_age") return;
    const timer = setInterval(() => {
      const now = new Date();
      setLiveExtraSec(now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds());
    }, 1000);
    return () => clearInterval(timer);
  }, [isLiveTicking, isTargetToday, mode]);

  const ageResult = useMemo(
    () => calculateDetailedAge(birthCivil, targetCivil, leapRule, isTargetToday ? liveExtraSec : 0),
    [birthCivil, targetCivil, leapRule, isTargetToday, liveExtraSec]
  );

  const diffResult = useMemo(
    () => calculateAgeDifference(personACivil, personBCivil, leapRule),
    [personACivil, personBCivil, leapRule]
  );

  const unitConv = useMemo(() => convertUnitsToAge(convertVal, convertUnit), [convertVal, convertUnit]);
  const targetMilestoneDate = useMemo(
    () => findTargetAgeDate(birthCivil, targetAmount, targetUnit, leapRule),
    [birthCivil, targetAmount, targetUnit, leapRule]
  );

  const nf = useMemo(() => new Intl.NumberFormat(activeLocale), [activeLocale]);

  const applyPreset = (dob: CivilDate) => {
    setMode("exact_age");
    setBirthCivil(dob);
    setTargetCivil(todayCivil);
  };

  const handleCopySummary = () => {
    const lines =
      mode === "exact_age" && ageResult.isValid
        ? [
            t("copyTitle"),
            "-----------------------------------------",
            `${t("dateOfBirth")}: ${formatCivilLong(birthCivil, activeLocale)} (${formatWeekday(birthCivil, activeLocale)})`,
            `${t("targetDateShort")}: ${formatCivilLong(targetCivil, activeLocale)}`,
            `${t("exactAgeLabel")}: ${ageResult.years} ${t("years")}, ${ageResult.months} ${t("months")}, ${ageResult.days} ${t("days")} (${ageResult.decimalYears} ${t("years")})`,
            `${t("totalMonths")}: ${nf.format(ageResult.totalMonths)} (+${ageResult.remainderDaysAfterMonths} ${t("days")})`,
            `${t("totalWeeks")}: ${nf.format(ageResult.totalWeeks)} (+${ageResult.remainderDaysAfterWeeks} ${t("days")})`,
            `${t("totalDays")}: ${nf.format(ageResult.totalDays)}`,
            `${t("totalHours")}: ${nf.format(ageResult.totalHours)}`,
            `${t("daysToNextBirthday")}: ${ageResult.isBirthdayToday ? t("happyBirthday") : `${nf.format(ageResult.nextBirthdayDays)} (${formatCivilLong(ageResult.nextBirthdayDate, activeLocale)})`}`,
            `${t("leapDaysLived")}: ${ageResult.leapDaysLived}`,
          ]
        : mode === "age_diff"
        ? [
            t("tabAgeDiff"),
            "-----------------------------------------",
            `${t("personALabel")}: ${formatCivilLong(personACivil, activeLocale)}`,
            `${t("personBLabel")}: ${formatCivilLong(personBCivil, activeLocale)}`,
            `${t("diffHeadline")}: ${diffResult.years} ${t("years")}, ${diffResult.months} ${t("months")}, ${diffResult.days} ${t("days")} (${nf.format(diffResult.totalDays)} ${t("days")})`,
          ]
        : [
            t("tabConverter"),
            `${convertVal} ${convertUnit} ≈ ${unitConv.years} ${t("years")}, ${unitConv.months} ${t("months")}, ${unitConv.days} ${t("days")}`,
          ];

    navigator.clipboard.writeText(lines.join("\n")).then(() => showToast(t("toastCopied")));
  };

  const handleShareLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.search = "";
    if (mode === "exact_age") {
      url.searchParams.set("dob", civilToIso(birthCivil));
      if (!isTargetToday) url.searchParams.set("target", civilToIso(targetCivil));
    } else if (mode === "age_diff") {
      url.searchParams.set("mode", "diff");
      url.searchParams.set("dob1", civilToIso(personACivil));
      url.searchParams.set("dob2", civilToIso(personBCivil));
    } else {
      url.searchParams.set("mode", "convert");
      url.searchParams.set(convertUnit, String(convertVal));
    }
    navigator.clipboard.writeText(url.toString()).then(() => showToast(t("toastLinkCopied")));
  };

  // SVG Ring Geometry for Birthday Year Progress
  const ringRadius = 36;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - ageResult.yearProgressPct / 100);

  // Relevant milestones to display (last 2 achieved + next 4 upcoming)
  const visibleMilestones = useMemo(() => {
    const past = ageResult.milestones.filter((m) => m.achieved);
    const future = ageResult.milestones.filter((m) => !m.achieved);
    return [...past.slice(-2), ...future.slice(0, 4)];
  }, [ageResult.milestones]);

  return (
    <div className="w-full space-y-6 pb-8">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200 text-sm font-medium"
        >
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Time & Date Hub Navigation Pill Bar */}
      <div className="bg-slate-100 dark:bg-slate-900/80 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between overflow-x-auto gap-2">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider px-3 flex items-center gap-1.5 shrink-0">
          <Layers size={14} className="text-[#518231]" />
          {t("hubLabel")}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <span className="px-3 py-1.5 bg-[#518231] text-white rounded-xl text-xs font-bold shadow-sm">
            {t("hubAge")}
          </span>
          <Link
            href={resolveIntlHref("/calculators/date-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubDate")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/time-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubTime")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/hours-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubHours")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/due-date-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubDueDate")}
          </Link>
        </div>
      </div>

      {/* 3-Mode Switcher */}
      <div
        role="tablist"
        aria-label={t("modeAria")}
        className="bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-1.5"
      >
        {(
          [
            { key: "exact_age", label: t("tabExactAge"), icon: Calendar },
            { key: "age_diff", label: t("tabAgeDiff"), icon: Users },
            { key: "converter", label: t("tabConverter"), icon: Calculator },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={mode === tab.key}
              type="button"
              onClick={() => setMode(tab.key)}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                mode === tab.key
                  ? "bg-white dark:bg-slate-800 text-[#518231] dark:text-emerald-400 shadow-sm ring-1 ring-[#518231]/25"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ================= MODE 1: EXACT AGE FROM DOB ================= */}
      {mode === "exact_age" && (
        <>
          {/* Quick DOB Presets */}
          <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-900 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1 mr-1">
              <Sparkles size={13} className="text-[#518231]" />
              {t("quickPresets")}
            </span>
            {[
              { id: "child", label: t("presetChild"), dob: { year: todayCivil.year - 1, month: Math.max(1, todayCivil.month - 6), day: Math.min(28, todayCivil.day) } },
              { id: "genz", label: "Gen Z (2000)", dob: { year: 2000, month: 5, day: 15 } },
              { id: "millennial", label: "Millennial (1990)", dob: { year: 1990, month: 1, day: 1 } },
              { id: "genx", label: "Gen X (1975)", dob: { year: 1975, month: 8, day: 20 } },
              { id: "leap", label: t("presetLeapDay"), dob: { year: 2000, month: 2, day: 29 } },
            ].map((p) => {
              const active = civilToIso(birthCivil) === civilToIso(p.dob);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.dob)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    active
                      ? "bg-[#518231] text-white border-[#518231] shadow-sm"
                      : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#518231]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Date Inputs + Birthday & Life Insights */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-5">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar size={18} className="text-[#518231]" />
                  {t("selectDates")}
                </h2>

                {/* Date of Birth */}
                <div className="space-y-1.5">
                  <label htmlFor="age-dob" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t("dateOfBirth")}
                  </label>
                  <input
                    id="age-dob"
                    type="date"
                    value={civilToIso(birthCivil)}
                    onChange={(e) => {
                      const parsed = parseIsoToCivil(e.target.value);
                      if (parsed) setBirthCivil(parsed);
                    }}
                    className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-semibold text-sm focus:ring-2 focus:ring-[#518231] focus:outline-none"
                  />
                </div>

                {/* Target Date */}
                <div className="space-y-1.5">
                  <label htmlFor="age-target" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t("targetDate")}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="age-target"
                      type="date"
                      value={civilToIso(targetCivil)}
                      onChange={(e) => {
                        const parsed = parseIsoToCivil(e.target.value);
                        if (parsed) setTargetCivil(parsed);
                      }}
                      className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-semibold text-sm focus:ring-2 focus:ring-[#518231] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setTargetCivil(todayCivil)}
                      className="px-4 py-3 bg-[#518231]/10 dark:bg-[#518231]/20 text-[#518231] dark:text-emerald-400 font-bold text-xs rounded-xl whitespace-nowrap hover:bg-[#518231]/20 transition-colors border border-[#518231]/25"
                    >
                      {t("today")}
                    </button>
                  </div>
                </div>

                {/* Inverted Date Validation Alert */}
                {ageResult.isInverted && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 rounded-2xl text-xs flex items-start gap-2">
                    <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                    <span>{t("invertedDateError")}</span>
                  </div>
                )}

                {/* Feb 29 Statutory Rule Toggle (auto-shown for leap-day babies) */}
                {ageResult.isLeapDayBaby && (
                  <div className="p-3.5 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-2xl space-y-2">
                    <span className="text-xs font-bold text-amber-900 dark:text-amber-200 block">
                      {t("leapRuleTitle")}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: "mar-1", label: t("leapMar1") },
                          { id: "feb-28", label: t("leapFeb28") },
                        ] as const
                      ).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setLeapRule(r.id)}
                          className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border ${
                            leapRule === r.id
                              ? "bg-[#518231] text-white border-[#518231]"
                              : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-amber-200 dark:border-slate-700"
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Birthday & Life Insights Card (replaces old developer-jargon box!) */}
              {ageResult.isValid && (
                <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Award size={16} className="text-[#518231]" />
                    {t("lifeInsightsTitle")}
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <InsightCell label={t("bornWeekday")} value={formatWeekday(birthCivil, activeLocale)} />
                    <InsightCell label={t("nextBdayWeekday")} value={formatWeekday(ageResult.nextBirthdayDate, activeLocale)} />
                    <InsightCell label={t("generationLabel")} value={t(`gen_${ageResult.generationKey}`)} />
                    <InsightCell label={t("nearestAgeLabel")} value={`${ageResult.nearestBirthdayAge} ${t("years")}`} />
                    <InsightCell label={t("westernZodiacLabel")} value={t(`zodiac_${ageResult.westernZodiacKey}`)} />
                    <InsightCell label={t("chineseZodiacLabel")} value={t(`chinese_${ageResult.chineseZodiacKey}`)} />
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Hero Chronological Age + Live Units + Milestones */}
            <div className="lg:col-span-7 space-y-5">
              {/* Hero Dark Card with Instant-SSR SVG Year Progress Ring */}
              <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-800 space-y-5">
                {ageResult.isValid ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                          <Cake size={13} />
                          {t("calculationResults")}
                        </span>
                        <div className="flex items-baseline gap-2.5 mt-1.5">
                          <span className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                            {ageResult.years}
                          </span>
                          <span className="text-xl font-bold text-slate-400">{t("years")}</span>
                        </div>
                        <div className="text-xl sm:text-2xl font-bold text-slate-200 mt-0.5">
                          {ageResult.months} <span className="text-base font-medium text-slate-400">{t("months")}</span>,{" "}
                          {ageResult.days} <span className="text-base font-medium text-slate-400">{t("days")}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-2.5">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-emerald-300">
                            {t("decimalAge", { val: ageResult.decimalYears.toFixed(2) })}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-sky-300">
                            {t("leapDaysBadge", { count: ageResult.leapDaysLived })}
                          </span>
                        </div>
                      </div>

                      {/* Pure SVG Birthday Year Progress Ring */}
                      <div className="flex flex-col items-center justify-center bg-slate-950/90 border border-slate-800 rounded-2xl px-4 py-3 min-w-[140px]">
                        <svg width="92" height="92" viewBox="0 0 92 92" role="img" aria-label={t("birthdayProgressAria")}>
                          <circle cx="46" cy="46" r={ringRadius} fill="none" stroke="#1e293b" strokeWidth="7" />
                          <circle
                            cx="46"
                            cy="46"
                            r={ringRadius}
                            fill="none"
                            stroke={ageResult.isBirthdayToday ? "#fbbf24" : "#518231"}
                            strokeWidth="7"
                            strokeLinecap="round"
                            strokeDasharray={ringCircumference}
                            strokeDashoffset={ringDashOffset}
                            transform="rotate(-90 46 46)"
                          />
                          <text x="46" y="44" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="800">
                            {ageResult.isBirthdayToday ? "🎂" : `${ageResult.nextBirthdayDays}d`}
                          </text>
                          <text x="46" y="59" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="700">
                            {ageResult.isBirthdayToday ? t("today") : `${ageResult.yearProgressPct.toFixed(0)}%`}
                          </text>
                        </svg>
                        <span className="text-[11px] font-bold text-slate-300 mt-1 text-center">
                          {ageResult.isBirthdayToday
                            ? t("happyBirthday")
                            : t("nextBdayDateShort", { date: formatCivilLong(ageResult.nextBirthdayDate, activeLocale) })}
                        </span>
                      </div>
                    </div>

                    {/* 6-Tile Chronological Breakdown Grid (Years/Months/Weeks/Days/Hours/Minutes/Live Seconds) */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-800">
                      <UnitTile
                        label={t("totalMonths")}
                        value={nf.format(ageResult.totalMonths)}
                        sub={`+${ageResult.remainderDaysAfterMonths} ${t("days")}`}
                      />
                      <UnitTile
                        label={t("totalWeeks")}
                        value={nf.format(ageResult.totalWeeks)}
                        sub={`+${ageResult.remainderDaysAfterWeeks} ${t("days")}`}
                      />
                      <UnitTile
                        label={t("totalDays")}
                        value={nf.format(ageResult.totalDays)}
                        sub={t("calendarDaysSub")}
                      />
                      <UnitTile
                        label={t("totalHours")}
                        value={nf.format(ageResult.totalHours)}
                        sub="hrs"
                      />
                      <UnitTile
                        label={t("totalMinutes")}
                        value={nf.format(ageResult.totalMinutes)}
                        sub="min"
                      />
                      <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {t("totalSeconds")}
                          </span>
                          {isTargetToday && (
                            <button
                              type="button"
                              onClick={() => setIsLiveTicking((v) => !v)}
                              aria-label={isLiveTicking ? "Pause live seconds" : "Resume live seconds"}
                              className="text-emerald-400 hover:text-emerald-300"
                            >
                              {isLiveTicking ? <Pause size={11} /> : <Play size={11} />}
                            </button>
                          )}
                        </div>
                        <span className="text-sm sm:text-base font-black text-emerald-300 font-mono block mt-0.5 truncate">
                          {nf.format(ageResult.totalSeconds)}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          {isTargetToday && isLiveTicking ? t("liveTicking") : "sec"}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 px-3 rounded-xl text-xs transition-colors border border-slate-700"
                      >
                        <Copy size={13} />
                        {t("copySummary")}
                      </button>
                      <button
                        type="button"
                        onClick={handleShareLink}
                        className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 px-3 rounded-xl text-xs transition-colors border border-slate-700"
                      >
                        <Share2 size={13} />
                        {t("shareLink")}
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex items-center justify-center gap-1.5 bg-[#518231] hover:bg-[#436a28] text-white font-semibold py-2 px-3 rounded-xl text-xs transition-colors"
                      >
                        <Printer size={13} />
                        {t("printPdf")}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="py-10 text-center text-slate-400 text-sm font-semibold">{t("invertedDateError")}</div>
                )}
              </div>

              {/* Life Milestones Timeline Card */}
              {ageResult.isValid && visibleMilestones.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Clock size={16} className="text-[#518231]" />
                      {t("milestonesTitle")}
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {t("milestonesSub")}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {visibleMilestones.map((ms) => (
                      <div
                        key={ms.id}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-2 text-xs ${
                          ms.achieved
                            ? "bg-slate-50 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800"
                            : "bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60"
                        }`}
                      >
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white block">{t(ms.labelKey)}</span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {formatCivilLong(ms.date, activeLocale)}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold shrink-0 ${
                            ms.achieved
                              ? "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                              : "bg-[#518231] text-white"
                          }`}
                        >
                          {ms.achieved
                            ? t("msPast", { days: nf.format(Math.abs(ms.daysDelta)) })
                            : t("msInDays", { days: nf.format(ms.daysDelta) })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ================= MODE 2: AGE DIFFERENCE (COMPARE 2 BIRTHDAYS) ================= */}
      {mode === "age_diff" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users size={18} className="text-[#518231]" />
              {t("tabAgeDiff")}
            </h2>
            <div className="space-y-1.5">
              <label htmlFor="diff-a" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                {t("personALabel")}
              </label>
              <input
                id="diff-a"
                type="date"
                value={civilToIso(personACivil)}
                onChange={(e) => {
                  const p = parseIsoToCivil(e.target.value);
                  if (p) setPersonACivil(p);
                }}
                className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-semibold text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="diff-b" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                {t("personBLabel")}
              </label>
              <input
                id="diff-b"
                type="date"
                value={civilToIso(personBCivil)}
                onChange={(e) => {
                  const p = parseIsoToCivil(e.target.value);
                  if (p) setPersonBCivil(p);
                }}
                className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-semibold text-sm"
              />
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
              {t("diffHeadline")}
            </span>
            <div className="text-3xl sm:text-4xl font-black text-white">
              {diffResult.years} <span className="text-xl font-semibold text-slate-400">{t("years")}</span>,{" "}
              {diffResult.months} <span className="text-xl font-semibold text-slate-400">{t("months")}</span>,{" "}
              {diffResult.days} <span className="text-xl font-semibold text-slate-400">{t("days")}</span>
            </div>
            <p className="text-xs text-slate-300">
              {diffResult.older === "same"
                ? t("diffSameDay")
                : t("diffOlderNote", { person: diffResult.older === "A" ? t("personALabel") : t("personBLabel") })}
            </p>
            <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-800">
              <UnitTile label={t("totalMonths")} value={nf.format(diffResult.totalMonths)} />
              <UnitTile label={t("totalWeeks")} value={nf.format(diffResult.totalWeeks)} />
              <UnitTile label={t("totalDays")} value={nf.format(diffResult.totalDays)} />
            </div>
            {diffResult.doubleAgeDate && (
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-300">
                <strong className="text-emerald-400">{t("doubleAgeTitle")}:</strong>{" "}
                {t("doubleAgeBody", {
                  date: formatCivilLong(diffResult.doubleAgeDate, activeLocale),
                  age: diffResult.doubleAgeYears ?? 0,
                })}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={handleCopySummary}
                className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 px-3 rounded-xl text-xs border border-slate-700"
              >
                <Copy size={13} />
                {t("copySummary")}
              </button>
              <button
                type="button"
                onClick={handleShareLink}
                className="flex items-center justify-center gap-1.5 bg-[#518231] hover:bg-[#436a28] text-white font-semibold py-2 px-3 rounded-xl text-xs"
              >
                <Share2 size={13} />
                {t("shareLink")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODE 3: MONTHS/WEEKS CONVERTER & TARGET AGE DATE FINDER ================= */}
      {mode === "converter" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card A: Convert Months / Weeks / Days to Years */}
          <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calculator size={17} className="text-[#518231]" />
              {t("unitConvTitle")}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("unitConvSub")}</p>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "18 mo", v: 18, u: "months" as const },
                { label: "36 mo", v: 36, u: "months" as const },
                { label: "206 mo", v: 206, u: "months" as const },
                { label: "500 wks", v: 500, u: "weeks" as const },
                { label: "10,000 days", v: 10000, u: "days" as const },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    setConvertVal(chip.v);
                    setConvertUnit(chip.u);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                    convertVal === chip.v && convertUnit === chip.u
                      ? "bg-[#518231] text-white border-[#518231]"
                      : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={0}
                max={1000000}
                value={convertVal}
                onChange={(e) => setConvertVal(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-bold text-sm"
              />
              <select
                value={convertUnit}
                onChange={(e) => setConvertUnit(e.target.value as "months" | "weeks" | "days")}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-bold text-sm"
              >
                <option value="months">{t("months")}</option>
                <option value="weeks">{t("weeksLabel")}</option>
                <option value="days">{t("days")}</option>
              </select>
            </div>

            <div className="bg-slate-900 text-white p-5 rounded-2xl space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                {t("exactAgeLabel")}
              </span>
              <div className="text-2xl sm:text-3xl font-black">
                {unitConv.years} {t("years")}, {unitConv.months} {t("months")}
                {unitConv.days > 0 ? `, ${unitConv.days} ${t("days")}` : ""}
              </div>
              <div className="text-xs text-slate-400">
                ≈ {nf.format(unitConv.approxTotalDays)} {t("days")} · {nf.format(unitConv.approxTotalWeeks)} {t("weeksLabel")}
              </div>
            </div>
          </div>

          {/* Card B: When Will I Turn X Years / Months / Days Old? */}
          <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cake size={17} className="text-[#518231]" />
              {t("targetFinderTitle")}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("targetFinderSub")}</p>

            <div className="space-y-1.5">
              <label htmlFor="finder-dob" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                {t("dateOfBirth")}
              </label>
              <input
                id="finder-dob"
                type="date"
                value={civilToIso(birthCivil)}
                onChange={(e) => {
                  const p = parseIsoToCivil(e.target.value);
                  if (p) setBirthCivil(p);
                }}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-semibold text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={0}
                max={100000}
                value={targetAmount}
                onChange={(e) => setTargetAmount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-bold text-sm"
              />
              <select
                value={targetUnit}
                onChange={(e) => setTargetUnit(e.target.value as "years" | "months" | "weeks" | "days")}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-bold text-sm"
              >
                <option value="years">{t("years")}</option>
                <option value="months">{t("months")}</option>
                <option value="weeks">{t("weeksLabel")}</option>
                <option value="days">{t("days")}</option>
              </select>
            </div>

            <div className="bg-slate-900 text-white p-5 rounded-2xl space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                {t("milestoneDateResult")}
              </span>
              <div className="text-2xl sm:text-3xl font-black">
                {formatCivilLong(targetMilestoneDate, activeLocale)}
              </div>
              <div className="text-xs text-slate-400">{formatWeekday(targetMilestoneDate, activeLocale)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function UnitTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block truncate">{label}</span>
      <span className="text-sm sm:text-base font-black text-white font-mono block mt-0.5 truncate">{value}</span>
      {sub && <span className="text-[10px] text-slate-500 block truncate">{sub}</span>}
    </div>
  );
}

function InsightCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block truncate">
        {label}
      </span>
      <span className="text-xs font-bold text-slate-900 dark:text-white block mt-0.5 truncate">{value}</span>
    </div>
  );
}
