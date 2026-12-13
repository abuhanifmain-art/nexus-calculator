"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link, resolveIntlHref } from "@/i18n/routing";
import {
  Zap,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Printer,
  Share2,
  Plus,
  Trash2,
  Layers,
  ShieldCheck,
  Flame,
  BatteryCharging,
  ExternalLink,
  Sliders,
  PlugZap,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import {
  type PsuMode,
  type EfficiencyTierId,
  type OverclockLevel,
  type MotherboardFormFactor,
  type CoolingType,
  type RedundancyMode,
  type BatteryChemistry,
  type CustomLoadItem,
  CPU_CATALOG,
  GPU_CATALOG,
  PC_BUILD_PRESETS,
  EFFICIENCY_TIERS,
  DEFAULT_MULTI_LOADS,
  getEfficiencyCurvePoints,
  calculatePcPsu,
  calculateSingleLoad,
  calculateMultiLoad,
  calculateLedMotor,
  calculateUpsBattery,
  clampNum,
} from "@/lib/utils/psuEngine";

type AnalysisTab = "curve" | "breakdown" | "headroom";

const LED_PRESETS = [
  { id: "2835", label: "2835 White (4.8 W/m)", wpm: 4.8, v: 12 },
  { id: "cob", label: "COB High-CRI (10 W/m)", wpm: 10, v: 24 },
  { id: "5050", label: "5050 RGB (14.4 W/m)", wpm: 14.4, v: 12 },
  { id: "ws2812b", label: "WS2812B Addressable (18 W/m)", wpm: 18, v: 5 },
  { id: "rgbw", label: "5050 RGBW (19.2 W/m)", wpm: 19.2, v: 24 },
] as const;

export function PowerSupplyCalculatorView() {
  const t = useTranslations("PowerSupplyCalculator");

  // Active Mode (Default to PC & Workstation PSU to match primary search intent)
  const [activeTab, setActiveTab] = useState<PsuMode>("pc_builder");
  const [analysisTab, setAnalysisTab] = useState<AnalysisTab>("curve");

  // Shared Electrical Preferences
  const [safetyMarginPct, setSafetyMarginPct] = useState<number>(25);
  const [efficiencyTier, setEfficiencyTier] = useState<EfficiencyTierId>("gold");
  const [powerFactorPf, setPowerFactorPf] = useState<number>(0.95);
  const [dailyActiveHours, setDailyActiveHours] = useState<number>(4);
  const [kwhRateUsd, setKwhRateUsd] = useState<number>(0.16);
  const [showCostControls, setShowCostControls] = useState<boolean>(false);

  // Mode 1: PC & Workstation PSU State
  const [cpuId, setCpuId] = useState<string>("ryzen-7-9800x3d");
  const [customCpuW, setCustomCpuW] = useState<number>(170);
  const [gpuId, setGpuId] = useState<string>("rtx-5080");
  const [customGpuW, setCustomGpuW] = useState<number>(320);
  const [gpuCount, setGpuCount] = useState<1 | 2>(1);
  const [motherboard, setMotherboard] = useState<MotherboardFormFactor>("atx");
  const [ramSticks, setRamSticks] = useState<number>(2);
  const [nvmeCount, setNvmeCount] = useState<number>(2);
  const [sataCount, setSataCount] = useState<number>(0);
  const [cooling, setCooling] = useState<CoolingType>("aio-360");
  const [fanCount, setFanCount] = useState<number>(5);
  const [usbPeripheralsW, setUsbPeripheralsW] = useState<number>(15);
  const [overclock, setOverclock] = useState<OverclockLevel>("stock");
  const [redundancy, setRedundancy] = useState<RedundancyMode>("none");

  // Mode 2: Single DC/AC Load State
  const [voltageV, setVoltageV] = useState<number>(12);
  const [currentA, setCurrentA] = useState<number>(5);

  // Mode 3: Multi-Load System State
  const [multiSupplyVoltageV, setMultiSupplyVoltageV] = useState<number>(12);
  const [buckBoostEfficiencyPct, setBuckBoostEfficiencyPct] = useState<number>(90);
  const [loadList, setLoadList] = useState<CustomLoadItem[]>(DEFAULT_MULTI_LOADS);
  const [newLoadName, setNewLoadName] = useState<string>("");
  const [newLoadVoltage, setNewLoadVoltage] = useState<number>(12);
  const [newLoadCurrent, setNewLoadCurrent] = useState<number>(1.0);
  const [newLoadQuantity, setNewLoadQuantity] = useState<number>(1);
  const [newLoadIsPeak, setNewLoadIsPeak] = useState<boolean>(false);
  const [newLoadSurge, setNewLoadSurge] = useState<number>(1.5);

  // Mode 4: LED Strip & Motor Inrush State
  const [ledMotorSubMode, setLedMotorSubMode] = useState<"led" | "motor">("led");
  const [ledVoltageV, setLedVoltageV] = useState<number>(12);
  const [ledLengthInput, setLedLengthInput] = useState<number>(5);
  const [ledLengthUnit, setLedLengthUnit] = useState<"m" | "ft">("m");
  const [ledWattsPerMeter, setLedWattsPerMeter] = useState<number>(14.4);
  const [motorVoltageV, setMotorVoltageV] = useState<number>(24);
  const [motorRunningCurrentA, setMotorRunningCurrentA] = useState<number>(3.0);
  const [motorInrushFactor, setMotorInrushFactor] = useState<number>(4.0);

  // Mode 5: UPS & Battery Backup State
  const [upsLoadW, setUpsLoadW] = useState<number>(550);
  const [upsPowerFactor, setUpsPowerFactor] = useState<number>(0.8);
  const [batteryVoltageV, setBatteryVoltageV] = useState<number>(12);
  const [batteryCapacityAh, setBatteryCapacityAh] = useState<number>(100);
  const [batteryChemistry, setBatteryChemistry] = useState<BatteryChemistry>("lifepo4");
  const [inverterEfficiencyPct, setInverterEfficiencyPct] = useState<number>(88);
  const [targetBackupMinutes, setTargetBackupMinutes] = useState<number>(30);

  // Toast notification
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const triggerNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3200);
  };

  // URL Query Hydration (supports matrix deep-links & shareable build URLs)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!params.toString()) return;

    const modeParam = params.get("mode")?.toLowerCase();
    const gpuParam = params.get("gpu")?.toLowerCase();
    const cpuParam = params.get("cpu")?.toLowerCase();
    const ocParam = params.get("oc")?.toLowerCase();
    const powerParam = params.get("power");
    const voltageParam = params.get("voltage") || params.get("v");
    const ampsParam = params.get("a") || params.get("amps");
    const loadParam = params.get("load");

    if (modeParam === "pc" || modeParam === "pc_builder" || gpuParam || cpuParam) {
      setActiveTab("pc_builder");
      if (gpuParam && GPU_CATALOG.some((g) => g.id === gpuParam)) setGpuId(gpuParam);
      if (cpuParam && CPU_CATALOG.some((c) => c.id === cpuParam)) setCpuId(cpuParam);
      if (ocParam === "mild" || ocParam === "heavy" || ocParam === "stock") setOverclock(ocParam);
      const gc = params.get("gpus");
      if (gc === "2") setGpuCount(2);
    } else if (modeParam === "dc" || modeParam === "single_dc_ac" || (powerParam && voltageParam) || (voltageParam && ampsParam)) {
      setActiveTab("single_dc_ac");
      const v = clampNum(parseFloat(voltageParam || "12"), 0.5, 1000, 12);
      setVoltageV(v);
      if (ampsParam) {
        setCurrentA(clampNum(parseFloat(ampsParam), 0.1, 500, 5));
      } else if (powerParam) {
        const p = clampNum(parseFloat(powerParam), 1, 50000, 100);
        setCurrentA(Number((p / v).toFixed(2)));
      }
    } else if (modeParam === "multi" || modeParam === "multi_load") {
      setActiveTab("multi_load");
    } else if (modeParam === "led" || modeParam === "motor" || modeParam === "led_motor") {
      setActiveTab("led_motor");
      if (modeParam === "motor") setLedMotorSubMode("motor");
      else if (modeParam === "led") setLedMotorSubMode("led");
    } else if (modeParam === "ups" || modeParam === "battery_ups") {
      setActiveTab("battery_ups");
      if (loadParam) setUpsLoadW(clampNum(parseFloat(loadParam), 10, 50000, 550));
    }
  }, []);

  // Compute All 5 Engines
  const pcResult = useMemo(
    () =>
      calculatePcPsu({
        cpuId,
        customCpuW,
        gpuId,
        customGpuW,
        gpuCount,
        motherboard,
        ramSticks,
        nvmeCount,
        sataCount,
        cooling,
        fanCount,
        usbPeripheralsW,
        overclock,
        safetyMarginPct,
        efficiencyTier,
        powerFactorPf,
        redundancy,
        dailyActiveHours,
        kwhRateUsd,
      }),
    [
      cpuId,
      customCpuW,
      gpuId,
      customGpuW,
      gpuCount,
      motherboard,
      ramSticks,
      nvmeCount,
      sataCount,
      cooling,
      fanCount,
      usbPeripheralsW,
      overclock,
      safetyMarginPct,
      efficiencyTier,
      powerFactorPf,
      redundancy,
      dailyActiveHours,
      kwhRateUsd,
    ]
  );

  const singleResult = useMemo(
    () =>
      calculateSingleLoad({
        voltageV,
        currentA,
        safetyMarginPct,
        efficiencyTier,
        powerFactorPf,
        dailyActiveHours,
        kwhRateUsd,
      }),
    [voltageV, currentA, safetyMarginPct, efficiencyTier, powerFactorPf, dailyActiveHours, kwhRateUsd]
  );

  const multiResult = useMemo(
    () =>
      calculateMultiLoad({
        supplyVoltageV: multiSupplyVoltageV,
        loads: loadList,
        buckBoostEfficiencyPct,
        safetyMarginPct,
        efficiencyTier,
        powerFactorPf,
        dailyActiveHours,
        kwhRateUsd,
      }),
    [multiSupplyVoltageV, loadList, buckBoostEfficiencyPct, safetyMarginPct, efficiencyTier, powerFactorPf, dailyActiveHours, kwhRateUsd]
  );

  const ledLengthMeters = ledLengthUnit === "ft" ? ledLengthInput * 0.3048 : ledLengthInput;

  const ledMotorResult = useMemo(
    () =>
      calculateLedMotor({
        subMode: ledMotorSubMode,
        ledVoltageV,
        ledLengthMeters,
        ledWattsPerMeter,
        motorVoltageV,
        motorRunningCurrentA,
        motorInrushFactor,
        safetyMarginPct,
        efficiencyTier,
        powerFactorPf,
        dailyActiveHours,
        kwhRateUsd,
      }),
    [
      ledMotorSubMode,
      ledVoltageV,
      ledLengthMeters,
      ledWattsPerMeter,
      motorVoltageV,
      motorRunningCurrentA,
      motorInrushFactor,
      safetyMarginPct,
      efficiencyTier,
      powerFactorPf,
      dailyActiveHours,
      kwhRateUsd,
    ]
  );

  const upsResult = useMemo(
    () =>
      calculateUpsBattery({
        loadW: upsLoadW,
        upsPowerFactor,
        safetyMarginPct,
        batteryVoltageV,
        batteryCapacityAh,
        chemistry: batteryChemistry,
        inverterEfficiencyPct,
        targetBackupMinutes,
        efficiencyTier,
        dailyActiveHours,
        kwhRateUsd,
      }),
    [
      upsLoadW,
      upsPowerFactor,
      safetyMarginPct,
      batteryVoltageV,
      batteryCapacityAh,
      batteryChemistry,
      inverterEfficiencyPct,
      targetBackupMinutes,
      efficiencyTier,
      dailyActiveHours,
      kwhRateUsd,
    ]
  );

  // Unified Active Summary (Guarantees right-hand dashboard ALWAYS matches the selected tab!)
  const activeSummary = useMemo(() => {
    switch (activeTab) {
      case "pc_builder":
        return pcResult;
      case "single_dc_ac":
        return singleResult;
      case "multi_load":
        return multiResult;
      case "led_motor":
        return ledMotorResult;
      case "battery_ups":
        return upsResult;
    }
  }, [activeTab, pcResult, singleResult, multiResult, ledMotorResult, upsResult]);

  // 80 PLUS Efficiency Curve Points for SVG Visualization
  const curvePoints = useMemo(() => getEfficiencyCurvePoints(efficiencyTier), [efficiencyTier]);

  const applyPreset = (presetId: string) => {
    const preset = PC_BUILD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActiveTab("pc_builder");
    setCpuId(preset.cpuId);
    setGpuId(preset.gpuId);
    setGpuCount(preset.gpuCount);
    setMotherboard(preset.motherboard);
    setRamSticks(preset.ramSticks);
    setNvmeCount(preset.nvmeCount);
    setSataCount(preset.sataCount);
    setCooling(preset.cooling);
    setFanCount(preset.fanCount);
    setOverclock(preset.overclock);
    setEfficiencyTier(preset.efficiencyTier);
    setRedundancy("none");
  };

  const handleAddLoad = () => {
    if (!newLoadName.trim()) {
      triggerNotification("error", t("errLoadName"));
      return;
    }
    const item: CustomLoadItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: newLoadName.trim(),
      voltage: clampNum(newLoadVoltage, 0.5, 480, 12),
      current: clampNum(newLoadCurrent, 0.01, 500, 1),
      quantity: Math.max(1, Math.round(clampNum(newLoadQuantity, 1, 500, 1))),
      isPeak: newLoadIsPeak,
      surgeMultiplier: newLoadIsPeak ? clampNum(newLoadSurge, 1, 10, 1.5) : 1.0,
    };
    setLoadList((prev) => [...prev, item]);
    setNewLoadName("");
    triggerNotification("success", t("toastLoadAdded", { name: item.name }));
  };

  const handleRemoveLoad = (id: string) => {
    setLoadList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleToggleLoadPeak = (id: string) => {
    setLoadList((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, isPeak: !item.isPeak, surgeMultiplier: !item.isPeak && item.surgeMultiplier <= 1 ? 1.5 : item.surgeMultiplier }
          : item
      )
    );
  };

  const handleCopySummary = () => {
    const lines = [
      t("copyHeader"),
      "-----------------------------------------",
      `${t("copyMode")}: ${activeTab.toUpperCase()}`,
      `${t("kpiContinuous")}: ${activeSummary.continuousLoadW.toFixed(1)} W`,
      `${t("kpiPeak")}: ${activeSummary.peakLoadW.toFixed(1)} W`,
      `${t("heroRecommendedLabel")}: ${
        activeTab === "battery_ups"
          ? `${upsResult.recommendedUpsVa} VA (${upsResult.recommendedRetailW} W)`
          : `${activeSummary.recommendedRetailW} W`
      }`,
      `${t("kpiUtilization")}: ${activeSummary.utilizationPct.toFixed(1)}%`,
      `${t("effLabel")}: ${activeSummary.actualEfficiencyPct.toFixed(1)}% (${EFFICIENCY_TIERS[efficiencyTier].label})`,
      `${t("acInputLabel")}: ${activeSummary.acWallInputW.toFixed(1)} W`,
      `${t("heatLossLabel")}: ${activeSummary.heatLossW.toFixed(1)} W (${activeSummary.heatLossBtuHr.toFixed(0)} BTU/hr)`,
      `${t("kpiApparent")}: ${activeSummary.apparentPowerVa.toFixed(1)} VA`,
    ];
    if (activeTab === "pc_builder") {
      lines.push(`ATX Standard: ${pcResult.atxStandard} | +12V Rail: ${pcResult.rail12vAmps.toFixed(1)} A`);
      lines.push(`GPU Connectors: ${pcResult.gpuConnectorSummary} | CPU EPS: ${pcResult.eps8PinCount}× 8-Pin`);
    } else if (activeTab === "battery_ups") {
      lines.push(`Battery Runtime: ${formatRuntime(upsResult.runtimeMinutes)} | Target (${targetBackupMinutes}m) Needs: ${upsResult.requiredBatteryAhForTarget.toFixed(1)} Ah`);
    }

    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      triggerNotification("success", t("toastCopied"));
    });
  };

  const handleCopyShareLink = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.search = "";
    if (activeTab === "pc_builder") {
      url.searchParams.set("mode", "pc");
      url.searchParams.set("cpu", cpuId);
      url.searchParams.set("gpu", gpuId);
      if (gpuCount === 2) url.searchParams.set("gpus", "2");
      if (overclock !== "stock") url.searchParams.set("oc", overclock);
    } else if (activeTab === "single_dc_ac") {
      url.searchParams.set("mode", "dc");
      url.searchParams.set("v", String(voltageV));
      url.searchParams.set("a", String(currentA));
    } else if (activeTab === "multi_load") {
      url.searchParams.set("mode", "multi");
    } else if (activeTab === "led_motor") {
      url.searchParams.set("mode", ledMotorSubMode);
    } else {
      url.searchParams.set("mode", "ups");
      url.searchParams.set("load", String(upsLoadW));
    }
    navigator.clipboard.writeText(url.toString()).then(() => {
      triggerNotification("success", t("toastLinkCopied"));
    });
  };

  const handleReset = () => {
    if (activeTab === "pc_builder") {
      applyPreset("rtx5080-4k");
    } else if (activeTab === "single_dc_ac") {
      setVoltageV(12);
      setCurrentA(5);
    } else if (activeTab === "multi_load") {
      setMultiSupplyVoltageV(12);
      setLoadList(DEFAULT_MULTI_LOADS);
    } else if (activeTab === "led_motor") {
      setLedVoltageV(12);
      setLedLengthInput(5);
      setLedLengthUnit("m");
      setLedWattsPerMeter(14.4);
      setMotorVoltageV(24);
      setMotorRunningCurrentA(3);
      setMotorInrushFactor(4);
    } else {
      setUpsLoadW(550);
      setUpsPowerFactor(0.8);
      setBatteryVoltageV(12);
      setBatteryCapacityAh(100);
      setBatteryChemistry("lifepo4");
      setInverterEfficiencyPct(88);
      setTargetBackupMinutes(30);
    }
    setSafetyMarginPct(25);
  };

  // Headroom comparison chart bars
  const headroomBars = useMemo(() => {
    const items = [
      { label: t("barContinuous"), watts: activeSummary.continuousLoadW, color: "#3b82f6" },
      { label: t("barWithMargin", { pct: safetyMarginPct }), watts: activeSummary.recommendedRawW, color: "#14b8a6" },
      { label: t("barRecommended"), watts: activeSummary.recommendedRetailW, color: "#518231" },
      { label: t("barPeak"), watts: activeSummary.peakLoadW, color: "#f59e0b" },
    ];
    const maxW = Math.max(10, ...items.map((i) => i.watts));
    return items.map((i) => ({ ...i, pct: Math.min(100, (i.watts / maxW) * 100) }));
  }, [activeSummary, safetyMarginPct, t]);

  // SVG 80 PLUS Efficiency Curve coordinates
  const svgCurve = useMemo(() => {
    const w = 440;
    const h = 170;
    const padL = 38;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;
    const minEff = 60;
    const maxEff = 98;

    const toX = (loadPct: number) => padL + (clampNum(loadPct, 0, 100, 50) / 100) * innerW;
    const toY = (effPct: number) =>
      padT + innerH - ((clampNum(effPct, minEff, maxEff, 85) - minEff) / (maxEff - minEff)) * innerH;

    const pathD = curvePoints
      .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${toX(pt.loadPct).toFixed(1)} ${toY(pt.effPct).toFixed(1)}`)
      .join(" ");

    const activeLoadPct = activeTab === "pc_builder" ? pcResult.perUnitLoadPct : activeSummary.utilizationPct;
    const dotX = toX(activeLoadPct);
    const dotY = toY(activeSummary.actualEfficiencyPct);

    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      innerW,
      innerH,
      pathD,
      sweetX1: toX(40),
      sweetX2: toX(70),
      dotX,
      dotY,
      activeLoadPct,
      yTicks: [65, 75, 85, 95].map((eff) => ({ eff, y: toY(eff) })),
      xTicks: [10, 20, 50, 75, 100].map((load) => ({ load, x: toX(load) })),
    };
  }, [curvePoints, activeSummary, activeTab, pcResult.perUnitLoadPct]);

  return (
    <div className="w-full space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div
          role="status"
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
            notification.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200"
              : "bg-red-50 border-red-200 text-red-900 dark:bg-red-950 dark:border-red-800 dark:text-red-200"
          }`}
        >
          {notification.type === "success" ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Power Engineering Hub Pill Nav */}
      <div className="bg-slate-100 dark:bg-slate-900/80 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between overflow-x-auto gap-2">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider px-3 flex items-center gap-1.5 shrink-0">
          <Layers size={14} className="text-[#518231]" />
          {t("hubLabel")}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <span className="px-3 py-1.5 bg-[#518231] text-white rounded-xl text-xs font-bold shadow-sm">
            {t("hubPowerSupply")}
          </span>
          <Link
            href={resolveIntlHref("/calculators/electrical-power-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubElectricalPower")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/ups-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubUps")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/battery-runtime-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubBattery")}
          </Link>
          <Link
            href={resolveIntlHref("/calculators/electricity-cost-calculator")}
            className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            {t("hubElectricityCost")}
          </Link>
        </div>
      </div>

      {/* Mode Switcher Bar (5 Fully Working Modes) */}
      <div
        role="tablist"
        aria-label={t("modeAriaLabel")}
        className="bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-5 gap-1.5"
      >
        {(
          [
            { key: "pc_builder", label: t("tabPcBuilder") },
            { key: "single_dc_ac", label: t("tabSingleDc") },
            { key: "multi_load", label: t("tabMultiLoad") },
            { key: "led_motor", label: t("tabLedMotor") },
            { key: "battery_ups", label: t("tabUpsBattery") },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeTab === tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all text-center ${
              activeTab === tab.key
                ? "bg-white dark:bg-slate-800 text-[#518231] dark:text-emerald-400 shadow-sm ring-1 ring-[#518231]/25"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Popular 2026 PC Presets Bar (when in PC Builder mode) */}
      {activeTab === "pc_builder" && (
        <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-900 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1 mr-1">
            <Sparkles size={13} className="text-[#518231]" />
            {t("quickPresets")}
          </span>
          {PC_BUILD_PRESETS.map((preset) => {
            const isSelected = cpuId === preset.cpuId && gpuId === preset.gpuId && gpuCount === preset.gpuCount;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  isSelected
                    ? "bg-[#518231] text-white border-[#518231] shadow-sm"
                    : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#518231]"
                }`}
              >
                {preset.badge}
              </button>
            );
          })}
        </div>
      )}

      {/* Main 12-Column Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Input Cockpit (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200 dark:border-slate-800 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu size={18} className="text-[#518231]" />
                {t("cockpitTitle")}
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <RotateCcw size={13} />
                {t("reset")}
              </button>
            </div>

            {/* ================= MODE 1: PC & WORKSTATION PSU ================= */}
            {activeTab === "pc_builder" && (
              <div className="space-y-4">
                {/* GPU Picker */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="psu-gpu" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {t("gpuLabel")}
                    </label>
                    <div className="flex items-center gap-1">
                      {([1, 2] as const).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => setGpuCount(cnt)}
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border ${
                            gpuCount === cnt
                              ? "bg-[#518231] text-white border-[#518231]"
                              : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800"
                          }`}
                        >
                          {cnt}× GPU
                        </button>
                      ))}
                    </div>
                  </div>
                  <select
                    id="psu-gpu"
                    value={gpuId}
                    onChange={(e) => setGpuId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#518231]"
                  >
                    <optgroup label="NVIDIA GeForce RTX 50 / 40 / 30">
                      {GPU_CATALOG.filter((g) => g.brand === "NVIDIA").map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="AMD Radeon RX 9000 / 7000 / 6000">
                      {GPU_CATALOG.filter((g) => g.brand === "AMD").map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Intel Arc / Integrated / Custom">
                      {GPU_CATALOG.filter((g) => g.brand === "Intel" || g.brand === "Custom").map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                  {gpuId === "custom-gpu" && (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-slate-500 dark:text-slate-400">{t("customGpuWatts")}</span>
                      <input
                        type="number"
                        min={0}
                        max={1200}
                        value={customGpuW}
                        onChange={(e) => setCustomGpuW(clampNum(parseFloat(e.target.value), 0, 1200, 0))}
                        className="w-28 bg-slate-50 dark:bg-slate-950 text-right px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                      />
                    </div>
                  )}
                </div>

                {/* CPU Picker */}
                <div className="space-y-1.5">
                  <label htmlFor="psu-cpu" className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    {t("cpuLabel")}
                  </label>
                  <select
                    id="psu-cpu"
                    value={cpuId}
                    onChange={(e) => setCpuId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#518231]"
                  >
                    <optgroup label="AMD Ryzen 9000 / 7000 / 5000 & Workstation">
                      {CPU_CATALOG.filter((c) => c.brand === "AMD").map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Intel Core Ultra 200S / 14th / 13th / 12th">
                      {CPU_CATALOG.filter((c) => c.brand === "Intel").map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Custom">
                      {CPU_CATALOG.filter((c) => c.brand === "Custom").map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                  {cpuId === "custom-cpu" && (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-slate-500 dark:text-slate-400">{t("customCpuWatts")}</span>
                      <input
                        type="number"
                        min={0}
                        max={1000}
                        value={customCpuW}
                        onChange={(e) => setCustomCpuW(clampNum(parseFloat(e.target.value), 0, 1000, 0))}
                        className="w-28 bg-slate-50 dark:bg-slate-950 text-right px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                      />
                    </div>
                  )}
                </div>

                {/* Overclocking Toggle */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">{t("overclockLabel")}</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "stock", label: t("ocStock") },
                        { id: "mild", label: t("ocMild") },
                        { id: "heavy", label: t("ocHeavy") },
                      ] as const
                    ).map((oc) => (
                      <button
                        key={oc.id}
                        type="button"
                        onClick={() => setOverclock(oc.id)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                          overclock === oc.id
                            ? "bg-[#518231] text-white border-[#518231]"
                            : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        {oc.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Motherboard & Cooling */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="psu-mobo" className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">
                      {t("motherboardLabel")}
                    </label>
                    <select
                      id="psu-mobo"
                      value={motherboard}
                      onChange={(e) => setMotherboard(e.target.value as MotherboardFormFactor)}
                      className="w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold"
                    >
                      <option value="mini-itx">Mini-ITX (35W)</option>
                      <option value="micro-atx">Micro-ATX (45W)</option>
                      <option value="atx">ATX Standard (55W)</option>
                      <option value="e-atx">E-ATX / Dual-Socket (80W)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="psu-cooling" className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">
                      {t("coolingLabel")}
                    </label>
                    <select
                      id="psu-cooling"
                      value={cooling}
                      onChange={(e) => setCooling(e.target.value as CoolingType)}
                      className="w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold"
                    >
                      <option value="air">{t("coolAir")}</option>
                      <option value="aio-240">{t("coolAio240")}</option>
                      <option value="aio-360">{t("coolAio360")}</option>
                      <option value="custom-loop">{t("coolCustom")}</option>
                    </select>
                  </div>
                </div>

                {/* RAM, NVMe, SATA, Fans */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <NumberBox label={t("ramLabel")} value={ramSticks} min={1} max={16} onChange={setRamSticks} />
                  <NumberBox label={t("nvmeLabel")} value={nvmeCount} min={0} max={12} onChange={setNvmeCount} />
                  <NumberBox label={t("sataLabel")} value={sataCount} min={0} max={16} onChange={setSataCount} />
                  <NumberBox label={t("fansLabel")} value={fanCount} min={0} max={24} onChange={setFanCount} />
                </div>

                {/* USB Peripherals & Server Redundancy */}
                <div className="grid grid-cols-2 gap-3">
                  <NumberBox
                    label={t("usbLabel")}
                    value={usbPeripheralsW}
                    min={0}
                    max={250}
                    step={5}
                    onChange={setUsbPeripheralsW}
                  />
                  <div className="space-y-1">
                    <label htmlFor="psu-redundancy" className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">
                      {t("redundancyLabel")}
                    </label>
                    <select
                      id="psu-redundancy"
                      value={redundancy}
                      onChange={(e) => setRedundancy(e.target.value as RedundancyMode)}
                      className="w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold"
                    >
                      <option value="none">{t("redundancySingle")}</option>
                      <option value="n+1">{t("redundancyN1")}</option>
                      <option value="2n">{t("redundancy2N")}</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* ================= MODE 2: SINGLE DC / AC LOAD ================= */}
            {activeTab === "single_dc_ac" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span>{t("supplyVoltageLabel")}</span>
                    <input
                      type="number"
                      step="0.5"
                      min={0.5}
                      max={1000}
                      value={voltageV}
                      onChange={(e) => setVoltageV(clampNum(parseFloat(e.target.value), 0.5, 1000, 12))}
                      className="w-24 bg-slate-50 dark:bg-slate-950 text-right px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 font-black text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[5, 9, 12, 19, 24, 48, 120, 230].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setVoltageV(v)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg font-bold border transition-all ${
                          voltageV === v
                            ? "bg-[#518231] text-white border-[#518231]"
                            : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        {v}V
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span>{t("loadCurrentLabel")}</span>
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      max={500}
                      value={currentA}
                      onChange={(e) => setCurrentA(clampNum(parseFloat(e.target.value), 0, 500, 0))}
                      className="w-24 bg-slate-50 dark:bg-slate-950 text-right px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 font-black text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={50}
                    step={0.5}
                    value={Math.min(50, currentA)}
                    onChange={(e) => setCurrentA(parseFloat(e.target.value))}
                    className="w-full accent-[#518231] cursor-pointer"
                  />
                </div>
              </div>
            )}

            {/* ================= MODE 3: MULTI-LOAD SYSTEM BUILDER ================= */}
            {activeTab === "multi_load" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <NumberBox
                    label={t("busVoltageLabel")}
                    value={multiSupplyVoltageV}
                    min={3.3}
                    max={480}
                    step={1}
                    onChange={setMultiSupplyVoltageV}
                  />
                  <NumberBox
                    label={t("buckEffLabel")}
                    value={buckBoostEfficiencyPct}
                    min={65}
                    max={100}
                    step={1}
                    onChange={setBuckBoostEfficiencyPct}
                  />
                </div>

                {multiResult.voltageMismatchDetected && (
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-2xl text-xs flex items-start gap-2">
                    <AlertTriangle size={15} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                    <span>
                      {t("voltageMismatchWarning", {
                        voltage: multiSupplyVoltageV,
                        eff: buckBoostEfficiencyPct,
                        loss: multiResult.conversionLossW.toFixed(1),
                      })}
                    </span>
                  </div>
                )}

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {loadList.map((item) => {
                    const totalW = item.voltage * item.current * item.quantity;
                    const peakW = totalW * (item.isPeak ? item.surgeMultiplier : 1);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-slate-900 dark:text-white block truncate">
                            {item.name} {item.quantity > 1 ? `(×${item.quantity})` : ""}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.voltage}V · {item.current}A × {item.quantity} ={" "}
                            <strong className="text-slate-800 dark:text-slate-200">{totalW.toFixed(1)}W</strong>
                            {item.isPeak ? ` (Peak ${peakW.toFixed(1)}W)` : ""}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleLoadPeak(item.id)}
                            title={t("toggleSurge")}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                              item.isPeak
                                ? "bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700"
                                : "bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            {item.isPeak ? `${item.surgeMultiplier}×` : "1×"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveLoad(item.id)}
                            aria-label={t("removeLoad")}
                            className="text-red-500 hover:text-red-700 p-1"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add New Load Form */}
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <input
                    type="text"
                    placeholder={t("loadNamePlaceholder")}
                    value={newLoadName}
                    onChange={(e) => setNewLoadName(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <NumberBox label="Volts (V)" value={newLoadVoltage} min={1} max={480} step={1} onChange={setNewLoadVoltage} />
                    <NumberBox label="Amps (A)" value={newLoadCurrent} min={0.05} max={200} step={0.1} onChange={setNewLoadCurrent} />
                    <NumberBox label={t("qtyLabel")} value={newLoadQuantity} min={1} max={100} step={1} onChange={setNewLoadQuantity} />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newLoadIsPeak}
                        onChange={(e) => setNewLoadIsPeak(e.target.checked)}
                        className="accent-[#518231]"
                      />
                      {t("hasSurgeLabel")}
                    </label>
                    {newLoadIsPeak && (
                      <input
                        type="number"
                        step="0.5"
                        min={1}
                        max={8}
                        value={newLoadSurge}
                        onChange={(e) => setNewLoadSurge(clampNum(parseFloat(e.target.value), 1, 8, 1.5))}
                        className="w-20 bg-white dark:bg-slate-900 text-right px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-bold"
                      />
                    )}
                    <button
                      type="button"
                      onClick={handleAddLoad}
                      className="bg-[#518231] hover:bg-[#436a28] text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 ml-auto"
                    >
                      <Plus size={14} /> {t("addLoad")}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ================= MODE 4: LED STRIP & MOTOR INRUSH ================= */}
            {activeTab === "led_motor" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setLedMotorSubMode("led")}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${
                      ledMotorSubMode === "led"
                        ? "bg-white dark:bg-slate-800 text-[#518231] shadow-sm"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {t("subLedStrip")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLedMotorSubMode("motor")}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${
                      ledMotorSubMode === "motor"
                        ? "bg-white dark:bg-slate-800 text-[#518231] shadow-sm"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {t("subMotorInrush")}
                  </button>
                </div>

                {ledMotorSubMode === "led" ? (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">{t("ledPresetLabel")}</span>
                      <div className="flex flex-wrap gap-1.5">
                        {LED_PRESETS.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setLedWattsPerMeter(p.wpm);
                              setLedVoltageV(p.v);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                              ledWattsPerMeter === p.wpm && ledVoltageV === p.v
                                ? "bg-[#518231] text-white border-[#518231]"
                                : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">{t("stripVoltage")}</span>
                        <select
                          value={ledVoltageV}
                          onChange={(e) => setLedVoltageV(Number(e.target.value))}
                          className="w-full bg-slate-50 dark:bg-slate-950 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                        >
                          <option value={5}>5V DC</option>
                          <option value={12}>12V DC</option>
                          <option value={24}>24V DC</option>
                          <option value={48}>48V DC</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{t("stripLength")}</span>
                          <button
                            type="button"
                            onClick={() => setLedLengthUnit((u) => (u === "m" ? "ft" : "m"))}
                            className="text-[10px] font-bold text-[#518231] underline"
                          >
                            {ledLengthUnit}
                          </button>
                        </div>
                        <input
                          type="number"
                          step="0.5"
                          min={0.5}
                          max={500}
                          value={ledLengthInput}
                          onChange={(e) => setLedLengthInput(clampNum(parseFloat(e.target.value), 0.1, 500, 5))}
                          className="w-full bg-slate-50 dark:bg-slate-950 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                        />
                      </div>
                      <NumberBox
                        label="W / m"
                        value={ledWattsPerMeter}
                        min={1}
                        max={60}
                        step={0.4}
                        onChange={setLedWattsPerMeter}
                      />
                    </div>

                    {ledMotorResult.voltageDropWarning && (
                      <div className="p-3 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-2xl text-xs flex items-start gap-2">
                        <AlertTriangle size={15} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                        <span>
                          {t("ledVoltageDropWarning", {
                            voltage: ledVoltageV,
                            maxM: ledMotorResult.maxSingleRunMeters,
                          })}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <NumberBox
                        label={t("motorVoltageLabel")}
                        value={motorVoltageV}
                        min={5}
                        max={480}
                        step={1}
                        onChange={setMotorVoltageV}
                      />
                      <NumberBox
                        label={t("motorCurrentLabel")}
                        value={motorRunningCurrentA}
                        min={0.1}
                        max={200}
                        step={0.5}
                        onChange={setMotorRunningCurrentA}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                        <span>{t("inrushFactorLabel")}</span>
                        <span className="text-[#518231]">{motorInrushFactor.toFixed(1)}×</span>
                      </div>
                      <input
                        type="range"
                        min={1.5}
                        max={6.5}
                        step={0.5}
                        value={motorInrushFactor}
                        onChange={(e) => setMotorInrushFactor(parseFloat(e.target.value))}
                        className="w-full accent-[#518231] cursor-pointer"
                      />
                    </div>
                    <div className="p-3 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-2xl text-xs">
                      <strong>{t("motorInrushNoteTitle")}:</strong>{" "}
                      {t("motorInrushNoteBody", {
                        peakW: ledMotorResult.inrushPeakW.toFixed(0),
                        peakA: ledMotorResult.inrushPeakA.toFixed(1),
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= MODE 5: BATTERY & UPS BACKUP ================= */}
            {activeTab === "battery_ups" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{t("upsLoadLabel")}</span>
                  <button
                    type="button"
                    onClick={() => setUpsLoadW(Math.round(pcResult.acWallInputW))}
                    className="text-[11px] font-bold text-[#518231] hover:underline"
                  >
                    {t("syncPcLoad", { watts: Math.round(pcResult.acWallInputW) })}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <NumberBox label={t("upsWattsBox")} value={upsLoadW} min={10} max={50000} step={25} onChange={setUpsLoadW} />
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">{t("upsPfLabel")}</span>
                    <select
                      value={upsPowerFactor}
                      onChange={(e) => setUpsPowerFactor(parseFloat(e.target.value))}
                      className="w-full bg-slate-50 dark:bg-slate-950 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                    >
                      <option value={0.6}>0.60 (Budget Standby UPS)</option>
                      <option value={0.7}>0.70 (Standard Consumer UPS)</option>
                      <option value={0.8}>0.80 (Pure Sine-Wave UPS)</option>
                      <option value={0.9}>0.90 (Online Double-Conversion)</option>
                      <option value={1.0}>1.00 (Unity-PF Enterprise)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">{t("batteryVoltageLabel")}</span>
                    <select
                      value={batteryVoltageV}
                      onChange={(e) => setBatteryVoltageV(Number(e.target.value))}
                      className="w-full bg-slate-50 dark:bg-slate-950 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                    >
                      <option value={12}>12V Bank</option>
                      <option value={24}>24V Bank</option>
                      <option value={48}>48V Bank</option>
                    </select>
                  </div>
                  <NumberBox
                    label={t("batteryAhLabel")}
                    value={batteryCapacityAh}
                    min={1}
                    max={2000}
                    step={5}
                    onChange={setBatteryCapacityAh}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1 col-span-2">
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">{t("chemistryLabel")}</span>
                    <select
                      value={batteryChemistry}
                      onChange={(e) => setBatteryChemistry(e.target.value as BatteryChemistry)}
                      className="w-full bg-slate-50 dark:bg-slate-950 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                    >
                      <option value="agm">AGM / Sealed Lead-Acid (50% DoD)</option>
                      <option value="lifepo4">LiFePO4 Lithium (85% DoD)</option>
                      <option value="li-ion">Li-Ion NMC (80% DoD)</option>
                    </select>
                  </div>
                  <NumberBox
                    label={t("inverterEffLabel")}
                    value={inverterEfficiencyPct}
                    min={65}
                    max={98}
                    step={1}
                    onChange={setInverterEfficiencyPct}
                  />
                </div>

                <NumberBox
                  label={t("targetBackupLabel")}
                  value={targetBackupMinutes}
                  min={5}
                  max={1440}
                  step={5}
                  onChange={setTargetBackupMinutes}
                />
              </div>
            )}

            {/* ================= SHARED CONTROLS: HEADROOM, 80 PLUS, PF & ENERGY COST ================= */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
              {/* Safety Margin Headroom */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span>{t("safetyMarginLabel")}</span>
                  <span className="text-[#518231]">{safetyMarginPct}%</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[15, 20, 25, 30, 50].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSafetyMarginPct(m)}
                      className={`py-1.5 text-[11px] font-bold rounded-xl border transition-all ${
                        safetyMarginPct === m
                          ? "bg-[#518231] text-white border-[#518231]"
                          : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      {m}%
                    </button>
                  ))}
                </div>
              </div>

              {/* 80 PLUS Efficiency Tier & AC Power Factor */}
              {activeTab !== "battery_ups" && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="psu-eff" className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">
                      {t("effTierLabel")}
                    </label>
                    <select
                      id="psu-eff"
                      value={efficiencyTier}
                      onChange={(e) => setEfficiencyTier(e.target.value as EfficiencyTierId)}
                      className="w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold"
                    >
                      {Object.values(EFFICIENCY_TIERS).map((tier) => (
                        <option key={tier.id} value={tier.id}>
                          {tier.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="psu-pf" className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block">
                      {t("pfLabel")}
                    </label>
                    <select
                      id="psu-pf"
                      value={powerFactorPf}
                      onChange={(e) => setPowerFactorPf(parseFloat(e.target.value))}
                      className="w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold"
                    >
                      <option value={0.7}>0.70 (Non-PFC)</option>
                      <option value={0.9}>0.90 (Active PFC)</option>
                      <option value={0.95}>0.95 (ATX 3.1 PFC)</option>
                      <option value={0.99}>0.99 (Server PFC)</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Electricity Cost Assumptions Toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowCostControls((v) => !v)}
                  className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-[#518231] flex items-center gap-1.5"
                >
                  <Sliders size={13} />
                  {t("energyCostSettings", { hours: dailyActiveHours, rate: kwhRateUsd.toFixed(2) })}
                </button>
                {showCostControls && (
                  <div className="grid grid-cols-2 gap-3 mt-2.5 p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <NumberBox
                      label={t("dailyHoursLabel")}
                      value={dailyActiveHours}
                      min={0}
                      max={24}
                      step={0.5}
                      onChange={setDailyActiveHours}
                    />
                    <NumberBox
                      label={t("kwhRateLabel")}
                      value={kwhRateUsd}
                      min={0.01}
                      max={1.5}
                      step={0.01}
                      onChange={setKwhRateUsd}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cross-Link Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">{t("crossLinkTitle")}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">{t("crossLinkSub")}</span>
            </div>
            <Link
              href={resolveIntlHref("/calculators/electrical-power-calculator")}
              className="flex items-center gap-1 bg-[#518231] hover:bg-[#436a28] text-white text-xs font-bold px-3 py-2 rounded-xl transition-colors shrink-0"
            >
              {t("hubElectricalPower")}
              <ExternalLink size={13} />
            </Link>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Engineering Dashboard & Instant-SSR SVG Visuals (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Hero Recommendation & Energy Pipeline Card */}
          <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-800 space-y-5">
            {/* Top Hero Readout */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Zap size={13} />
                  {activeTab === "battery_ups" ? t("heroUpsLabel") : t("heroRecommendedLabel")}
                </span>
                <div className="flex items-baseline gap-2.5 mt-1">
                  <span className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                    {activeTab === "battery_ups"
                      ? `${upsResult.recommendedUpsVa} VA`
                      : `${activeSummary.recommendedRetailW} W`}
                  </span>
                  {activeTab === "pc_builder" && pcResult.psuUnitCount === 2 && (
                    <span className="px-2.5 py-0.5 rounded-lg bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold">
                      2× ({redundancy.toUpperCase()})
                    </span>
                  )}
                  {activeTab === "battery_ups" && (
                    <span className="text-sm font-bold text-slate-400">({upsResult.recommendedRetailW} W)</span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {activeTab === "pc_builder"
                    ? t("heroPcSub", {
                        std: pcResult.atxStandard,
                        tier: EFFICIENCY_TIERS[efficiencyTier].label,
                        rail: pcResult.rail12vAmps.toFixed(1),
                      })
                    : activeTab === "battery_ups"
                    ? t("heroUpsSub", {
                        runtime: formatRuntime(upsResult.runtimeMinutes),
                        ah: upsResult.requiredBatteryAhForTarget.toFixed(1),
                        mins: targetBackupMinutes,
                      })
                    : t("heroDcSub", {
                        rawW: activeSummary.recommendedRawW.toFixed(0),
                        amps: activeSummary.recommendedCurrentA.toFixed(2),
                        margin: safetyMarginPct,
                      })}
                </p>
              </div>

              {/* Status Badges */}
              <div className="flex flex-col items-end gap-1.5">
                {activeTab === "pc_builder" && (
                  <span
                    className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                      pcResult.requires12v2x6
                        ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
                        : "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                    }`}
                  >
                    {pcResult.atxStandard}
                  </span>
                )}
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                    activeSummary.utilizationPct <= 75
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                      : "bg-amber-500/15 text-amber-300 border-amber-400/30"
                  }`}
                >
                  {t("kpiUtilization")}: {activeSummary.utilizationPct.toFixed(0)}%
                  {activeTab === "pc_builder" && pcResult.inSweetSpot ? ` · ${t("sweetSpotTag")}` : ""}
                </span>
              </div>
            </div>

            {/* Instant-SSR Pure SVG AC -> PSU -> DC Pipeline */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-[11px] font-mono">
                <span className="text-slate-400">
                  P<sub>AC</sub> = {activeSummary.continuousLoadW.toFixed(0)}W / {(activeSummary.actualEfficiencyPct / 100).toFixed(2)} ={" "}
                  <strong className="text-blue-300">{activeSummary.acWallInputW.toFixed(0)} W</strong>
                </span>
                <span className="text-amber-300 flex items-center gap-1">
                  <Flame size={12} />
                  {t("heatLossLabel")}: {activeSummary.heatLossW.toFixed(1)} W ({activeSummary.heatLossBtuHr.toFixed(0)} BTU/h)
                </span>
              </div>

              <div className="w-full max-w-lg mx-auto">
                <svg viewBox="0 0 460 116" className="w-full h-auto" role="img" aria-label={t("pipelineAria")}>
                  <defs>
                    <marker id="psuArrowBlue" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                      <path d="M0,0 L6,3 L0,6 Z" fill="#60a5fa" />
                    </marker>
                    <marker id="psuArrowGreen" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                      <path d="M0,0 L6,3 L0,6 Z" fill="#34d399" />
                    </marker>
                    <marker id="psuArrowRed" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                      <path d="M0,0 L6,3 L0,6 Z" fill="#f87171" />
                    </marker>
                  </defs>

                  {/* Connectors */}
                  <line x1="118" y1="68" x2="176" y2="68" stroke="#60a5fa" strokeWidth="3" strokeDasharray="5 4" markerEnd="url(#psuArrowBlue)" />
                  <line x1="284" y1="68" x2="342" y2="68" stroke="#34d399" strokeWidth="3" strokeDasharray="5 4" markerEnd="url(#psuArrowGreen)" />
                  <line x1="230" y1="38" x2="230" y2="18" stroke="#f87171" strokeWidth="2.5" strokeDasharray="3 3" markerEnd="url(#psuArrowRed)" />

                  {/* Heat Label */}
                  <text x="230" y="12" fill="#fca5a5" fontSize="10" fontWeight="700" textAnchor="middle">
                    {t("svgHeat", { watts: activeSummary.heatLossW.toFixed(0) })}
                  </text>

                  {/* Node 1: AC Wall Input */}
                  <rect x="8" y="42" width="108" height="52" rx="10" fill="#1e293b" stroke="#60a5fa" strokeWidth="1.8" />
                  <text x="62" y="62" fill="#93c5fd" fontSize="10" fontWeight="700" textAnchor="middle">
                    {t("acInputLabel")}
                  </text>
                  <text x="62" y="80" fill="#f8fafc" fontSize="13" fontWeight="800" textAnchor="middle">
                    {activeSummary.acWallInputW.toFixed(0)} W
                  </text>

                  {/* Node 2: PSU Conversion */}
                  <rect x="180" y="38" width="100" height="60" rx="12" fill="#0f172a" stroke="#518231" strokeWidth="2.2" />
                  <text x="230" y="61" fill="#86efac" fontSize="11" fontWeight="800" textAnchor="middle">
                    {activeTab === "battery_ups" ? "UPS / INV" : "PSU"}
                  </text>
                  <text x="230" y="80" fill="#e2e8f0" fontSize="11" fontWeight="700" textAnchor="middle">
                    {activeSummary.actualEfficiencyPct.toFixed(1)}% η
                  </text>

                  {/* Node 3: System DC Load */}
                  <rect x="346" y="42" width="106" height="52" rx="10" fill="#1e293b" stroke="#34d399" strokeWidth="1.8" />
                  <text x="399" y="62" fill="#6ee7b7" fontSize="10" fontWeight="700" textAnchor="middle">
                    {t("dcOutputLabel")}
                  </text>
                  <text x="399" y="80" fill="#f8fafc" fontSize="13" fontWeight="800" textAnchor="middle">
                    {activeSummary.continuousLoadW.toFixed(0)} W
                  </text>
                </svg>
              </div>
            </div>

            {/* 4 Key Telemetry Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <MetricTile
                label={t("kpiContinuous")}
                value={`${activeSummary.continuousLoadW.toFixed(0)} W`}
                tone="text-white"
              />
              <MetricTile
                label={activeTab === "pc_builder" ? t("kpiTransient") : t("kpiPeak")}
                value={`${activeSummary.peakLoadW.toFixed(0)} W`}
                tone="text-amber-300"
              />
              <MetricTile
                label={t("kpiApparent")}
                value={`${activeSummary.apparentPowerVa.toFixed(0)} VA`}
                tone="text-sky-300"
              />
              <MetricTile
                label={t("kpiAnnualCost")}
                value={`$${activeSummary.annualCostUsd.toFixed(0)}/yr`}
                tone="text-emerald-300"
              />
            </div>

            {/* PC Hardware Connector Checklist OR UPS Battery Runtime Card */}
            {activeTab === "pc_builder" && (
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <PlugZap size={15} className="text-emerald-400 shrink-0" />
                  <span>
                    <strong className="text-white">{t("connectorsLabel")}:</strong> 24-Pin ATX · {pcResult.eps8PinCount}× 8-Pin EPS ·{" "}
                    <span className="text-emerald-300 font-semibold">{pcResult.gpuConnectorSummary}</span>
                  </span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  +12V Rail: <strong className="text-white">{pcResult.rail12vAmps.toFixed(1)} A</strong>
                </span>
              </div>
            )}

            {activeTab === "battery_ups" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 text-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block">{t("upsRuntimeTitle")}</span>
                  <span className="text-base font-black text-emerald-400 flex items-center gap-1.5 mt-0.5">
                    <BatteryCharging size={15} />
                    {formatRuntime(upsResult.runtimeMinutes)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block">{t("upsUsableWhTitle")}</span>
                  <span className="text-sm font-bold text-white mt-0.5 block">
                    {upsResult.usableEnergyWh.toFixed(0)} Wh{" "}
                    <span className="text-slate-400 font-normal">({upsResult.dodPct}% DoD)</span>
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                    {t("upsTargetAhTitle", { mins: targetBackupMinutes })}
                  </span>
                  <span className="text-sm font-bold text-amber-300 mt-0.5 block">
                    {upsResult.requiredBatteryAhForTarget.toFixed(1)} Ah @ {batteryVoltageV}V
                  </span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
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
                onClick={handleCopyShareLink}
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
          </div>

          {/* Interactive Instant-SSR Analysis Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="grid grid-cols-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-1.5 gap-1">
              {(
                [
                  { id: "curve", label: t("vizCurve") },
                  { id: "breakdown", label: t("vizBreakdown") },
                  { id: "headroom", label: t("vizHeadroom") },
                ] as const
              ).map((vtab) => (
                <button
                  key={vtab.id}
                  type="button"
                  onClick={() => setAnalysisTab(vtab.id)}
                  className={`py-2 px-2 text-xs font-bold rounded-xl transition-all ${
                    analysisTab === vtab.id
                      ? "bg-white dark:bg-slate-900 text-[#518231] dark:text-emerald-400 shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  {vtab.label}
                </button>
              ))}
            </div>

            <div className="p-5 sm:p-6">
              {/* TAB A: 80 PLUS EFFICIENCY CURVE */}
              {analysisTab === "curve" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <ShieldCheck size={16} className="text-[#518231]" />
                      {t("curveTitle", { tier: EFFICIENCY_TIERS[efficiencyTier].label })}
                    </h3>
                    <span className="text-xs font-bold text-[#518231] dark:text-emerald-400">
                      {t("curveOperatingPoint", {
                        load: svgCurve.activeLoadPct.toFixed(0),
                        eff: activeSummary.actualEfficiencyPct.toFixed(1),
                      })}
                    </span>
                  </div>

                  <div className="w-full overflow-x-auto">
                    <svg viewBox={`0 0 ${svgCurve.w} ${svgCurve.h}`} className="w-full h-auto min-w-[300px]">
                      {/* Optimal Sweet-Spot Band (40%–70% Load) */}
                      <rect
                        x={svgCurve.sweetX1}
                        y={svgCurve.padT}
                        width={svgCurve.sweetX2 - svgCurve.sweetX1}
                        height={svgCurve.innerH}
                        fill="#518231"
                        fillOpacity="0.12"
                        rx="4"
                      />
                      <text
                        x={(svgCurve.sweetX1 + svgCurve.sweetX2) / 2}
                        y={svgCurve.padT + 12}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="700"
                        fill="#518231"
                      >
                        40–70% Sweet Spot
                      </text>

                      {/* Horizontal Grid & Y Ticks */}
                      {svgCurve.yTicks.map((yt) => (
                        <g key={yt.eff}>
                          <line
                            x1={svgCurve.padL}
                            y1={yt.y}
                            x2={svgCurve.w - svgCurve.padR}
                            y2={yt.y}
                            stroke="currentColor"
                            strokeOpacity="0.12"
                            strokeDasharray="3 3"
                          />
                          <text x={svgCurve.padL - 6} y={yt.y + 3} textAnchor="end" fontSize="9" fill="#94a3b8">
                            {yt.eff}%
                          </text>
                        </g>
                      ))}

                      {/* X Ticks */}
                      {svgCurve.xTicks.map((xt) => (
                        <text key={xt.load} x={xt.x} y={svgCurve.h - 8} textAnchor="middle" fontSize="9" fill="#94a3b8">
                          {xt.load}%
                        </text>
                      ))}

                      {/* Efficiency Curve Path */}
                      <path d={svgCurve.pathD} fill="none" stroke="#518231" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

                      {/* Current Build Operating Marker */}
                      <line
                        x1={svgCurve.dotX}
                        y1={svgCurve.dotY}
                        x2={svgCurve.dotX}
                        y2={svgCurve.padT + svgCurve.innerH}
                        stroke="#f59e0b"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                      />
                      <circle cx={svgCurve.dotX} cy={svgCurve.dotY} r="5.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
                    </svg>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{t("curveCaption")}</p>
                </div>
              )}

              {/* TAB B: COMPONENT / LOAD WATTAGE BREAKDOWN */}
              {analysisTab === "breakdown" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t("breakdownTitle")}</h3>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {activeSummary.continuousLoadW.toFixed(1)} W
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {activeSummary.breakdown.map((slice) => (
                      <div key={slice.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{slice.label}</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {slice.watts.toFixed(1)} W ({slice.sharePct.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{ width: `${Math.max(2, slice.sharePct)}%`, backgroundColor: slice.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB C: HEADROOM & TRANSIENT SPIKE COMPARISON */}
              {analysisTab === "headroom" && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t("headroomTitle")}</h3>
                  <div className="space-y-3">
                    {headroomBars.map((bar) => (
                      <div key={bar.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{bar.label}</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">{bar.watts.toFixed(0)} W</span>
                        </div>
                        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{ width: `${Math.max(4, bar.pct)}%`, backgroundColor: bar.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">{t("headroomCaption")}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricTile({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-center">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block truncate">{label}</span>
      <span className={`text-sm sm:text-base font-black block mt-0.5 ${tone}`}>{value}</span>
    </div>
  );
}

function NumberBox({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="space-y-1">
      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block truncate">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(clampNum(parseFloat(e.target.value), min, max, min))}
        className="w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#518231]"
      />
    </div>
  );
}

function formatRuntime(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "0 min";
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
