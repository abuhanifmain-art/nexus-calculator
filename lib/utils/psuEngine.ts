export type PsuMode = 'pc_builder' | 'single_dc_ac' | 'multi_load' | 'led_motor' | 'battery_ups';

export type EfficiencyTierId = 'standard' | 'white' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'titanium';
export type OverclockLevel = 'stock' | 'mild' | 'heavy';
export type MotherboardFormFactor = 'mini-itx' | 'micro-atx' | 'atx' | 'e-atx';
export type CoolingType = 'air' | 'aio-240' | 'aio-360' | 'custom-loop';
export type RedundancyMode = 'none' | 'n+1' | '2n';
export type GpuConnectorType = '12v-2x6' | 'pcie-8pin-3' | 'pcie-8pin-2' | 'pcie-8pin-1' | 'slot-only';
export type BatteryChemistry = 'agm' | 'lifepo4' | 'li-ion';

export interface GpuSpec {
  id: string;
  name: string;
  brand: 'NVIDIA' | 'AMD' | 'Intel' | 'Custom';
  tgpW: number;
  transientMultiplier: number;
  connector: GpuConnectorType;
  minOfficialPsuW: number;
  requiresAtx31: boolean;
}

export interface CpuSpec {
  id: string;
  name: string;
  brand: 'AMD' | 'Intel' | 'Custom';
  tdpW: number;
  peakBoostW: number;
  eps8PinCount: 1 | 2;
}

export interface EfficiencyTierSpec {
  id: EfficiencyTierId;
  label: string;
  /** Efficiency % at [10%, 20%, 50%, 100%] load (115V internal benchmark) */
  points: [number, number, number, number];
}

export interface CustomLoadItem {
  id: string;
  name: string;
  voltage: number;
  current: number;
  quantity: number;
  isPeak: boolean;
  surgeMultiplier: number;
}

export interface PcPreset {
  id: string;
  labelKey: string;
  badge: string;
  cpuId: string;
  gpuId: string;
  gpuCount: 1 | 2;
  motherboard: MotherboardFormFactor;
  ramSticks: number;
  nvmeCount: number;
  sataCount: number;
  cooling: CoolingType;
  fanCount: number;
  overclock: OverclockLevel;
  efficiencyTier: EfficiencyTierId;
}

export interface BreakdownSlice {
  id: string;
  label: string;
  watts: number;
  sharePct: number;
  color: string;
}

export interface PsuSummarySnapshot {
  mode: PsuMode;
  continuousLoadW: number;
  peakLoadW: number;
  recommendedRawW: number;
  recommendedRetailW: number;
  recommendedCurrentA: number;
  rail12vAmps: number;
  utilizationPct: number;
  actualEfficiencyPct: number;
  acWallInputW: number;
  heatLossW: number;
  heatLossBtuHr: number;
  apparentPowerVa: number;
  annualCostUsd: number;
  breakdown: BreakdownSlice[];
}

export interface PcPsuInputs {
  cpuId: string;
  customCpuW: number;
  gpuId: string;
  customGpuW: number;
  gpuCount: 1 | 2;
  motherboard: MotherboardFormFactor;
  ramSticks: number;
  nvmeCount: number;
  sataCount: number;
  cooling: CoolingType;
  fanCount: number;
  usbPeripheralsW: number;
  overclock: OverclockLevel;
  safetyMarginPct: number;
  efficiencyTier: EfficiencyTierId;
  powerFactorPf: number;
  redundancy: RedundancyMode;
  dailyActiveHours: number;
  kwhRateUsd: number;
}

export interface PcPsuResult extends PsuSummarySnapshot {
  cpuW: number;
  gpuW: number;
  moboW: number;
  ramW: number;
  storageW: number;
  coolingW: number;
  fansW: number;
  usbW: number;
  transientPeakW: number;
  atxStandard: 'ATX 3.1 / PCIe 5.1' | 'ATX 3.0 / 3.1' | 'ATX 2.x / 3.x';
  requires12v2x6: boolean;
  gpuConnectorSummary: string;
  eps8PinCount: 1 | 2;
  psuUnitCount: 1 | 2;
  perUnitLoadPct: number;
  inSweetSpot: boolean;
}

export interface SingleLoadInputs {
  voltageV: number;
  currentA: number;
  safetyMarginPct: number;
  efficiencyTier: EfficiencyTierId;
  powerFactorPf: number;
  dailyActiveHours: number;
  kwhRateUsd: number;
}

export interface MultiLoadInputs {
  supplyVoltageV: number;
  loads: CustomLoadItem[];
  buckBoostEfficiencyPct: number;
  safetyMarginPct: number;
  efficiencyTier: EfficiencyTierId;
  powerFactorPf: number;
  dailyActiveHours: number;
  kwhRateUsd: number;
}

export interface MultiLoadResult extends PsuSummarySnapshot {
  voltageMismatchDetected: boolean;
  busCurrentContinuousA: number;
  busCurrentPeakA: number;
  conversionLossW: number;
}

export interface LedMotorInputs {
  subMode: 'led' | 'motor';
  ledVoltageV: number;
  ledLengthMeters: number;
  ledWattsPerMeter: number;
  motorVoltageV: number;
  motorRunningCurrentA: number;
  motorInrushFactor: number;
  safetyMarginPct: number;
  efficiencyTier: EfficiencyTierId;
  powerFactorPf: number;
  dailyActiveHours: number;
  kwhRateUsd: number;
}

export interface LedMotorResult extends PsuSummarySnapshot {
  voltageDropWarning: boolean;
  maxSingleRunMeters: number;
  inrushPeakW: number;
  inrushPeakA: number;
  inrushOcpRisk: boolean;
}

export interface UpsBatteryInputs {
  loadW: number;
  upsPowerFactor: number;
  safetyMarginPct: number;
  batteryVoltageV: number;
  batteryCapacityAh: number;
  chemistry: BatteryChemistry;
  inverterEfficiencyPct: number;
  targetBackupMinutes: number;
  efficiencyTier: EfficiencyTierId;
  dailyActiveHours: number;
  kwhRateUsd: number;
}

export interface UpsBatteryResult extends PsuSummarySnapshot {
  requiredUpsVaRaw: number;
  recommendedUpsVa: number;
  batteryEnergyWh: number;
  usableEnergyWh: number;
  dodPct: number;
  runtimeHours: number;
  runtimeMinutes: number;
  requiredBatteryAhForTarget: number;
}

export const STANDARD_PSU_WATTS = [
  300, 400, 450, 500, 550, 600, 650, 750, 850, 1000, 1200, 1300, 1500, 1600, 2000,
] as const;

export const STANDARD_UPS_VA = [
  450, 600, 750, 850, 1000, 1200, 1500, 2000, 2200, 3000, 5000, 6000, 10000,
] as const;

export const EFFICIENCY_TIERS: Record<EfficiencyTierId, EfficiencyTierSpec> = {
  standard: { id: 'standard', label: '75% Standard Adapter', points: [65, 72, 76, 74] },
  white: { id: 'white', label: '80 PLUS White', points: [72, 80, 80, 80] },
  bronze: { id: 'bronze', label: '80 PLUS Bronze', points: [77, 82, 85, 82] },
  silver: { id: 'silver', label: '80 PLUS Silver', points: [80, 85, 88, 85] },
  gold: { id: 'gold', label: '80 PLUS Gold', points: [83, 87, 90, 87] },
  platinum: { id: 'platinum', label: '80 PLUS Platinum', points: [86, 90, 92, 89] },
  titanium: { id: 'titanium', label: '80 PLUS Titanium', points: [90, 92, 94, 90] },
};

export const BATTERY_DOD: Record<BatteryChemistry, number> = {
  agm: 50,
  lifepo4: 85,
  'li-ion': 80,
};

export const GPU_CATALOG: GpuSpec[] = [
  // NVIDIA RTX 50 Series (Blackwell)
  { id: 'rtx-5090', name: 'NVIDIA GeForce RTX 5090 (575W)', brand: 'NVIDIA', tgpW: 575, transientMultiplier: 1.57, connector: '12v-2x6', minOfficialPsuW: 1000, requiresAtx31: true },
  { id: 'rtx-5080', name: 'NVIDIA GeForce RTX 5080 (360W)', brand: 'NVIDIA', tgpW: 360, transientMultiplier: 1.85, connector: '12v-2x6', minOfficialPsuW: 850, requiresAtx31: true },
  { id: 'rtx-5070-ti', name: 'NVIDIA GeForce RTX 5070 Ti (300W)', brand: 'NVIDIA', tgpW: 300, transientMultiplier: 1.80, connector: '12v-2x6', minOfficialPsuW: 750, requiresAtx31: true },
  { id: 'rtx-5070', name: 'NVIDIA GeForce RTX 5070 (250W)', brand: 'NVIDIA', tgpW: 250, transientMultiplier: 1.75, connector: '12v-2x6', minOfficialPsuW: 650, requiresAtx31: true },
  { id: 'rtx-5060-ti', name: 'NVIDIA GeForce RTX 5060 Ti (180W)', brand: 'NVIDIA', tgpW: 180, transientMultiplier: 1.60, connector: 'pcie-8pin-1', minOfficialPsuW: 550, requiresAtx31: false },
  { id: 'rtx-5060', name: 'NVIDIA GeForce RTX 5060 (145W)', brand: 'NVIDIA', tgpW: 145, transientMultiplier: 1.55, connector: 'pcie-8pin-1', minOfficialPsuW: 500, requiresAtx31: false },
  // NVIDIA RTX 40 & 30 Series
  { id: 'rtx-4090', name: 'NVIDIA GeForce RTX 4090 (450W)', brand: 'NVIDIA', tgpW: 450, transientMultiplier: 1.65, connector: '12v-2x6', minOfficialPsuW: 850, requiresAtx31: true },
  { id: 'rtx-4080-super', name: 'NVIDIA GeForce RTX 4080 Super (320W)', brand: 'NVIDIA', tgpW: 320, transientMultiplier: 1.65, connector: '12v-2x6', minOfficialPsuW: 750, requiresAtx31: true },
  { id: 'rtx-4070-ti-super', name: 'NVIDIA GeForce RTX 4070 Ti Super (285W)', brand: 'NVIDIA', tgpW: 285, transientMultiplier: 1.65, connector: '12v-2x6', minOfficialPsuW: 700, requiresAtx31: true },
  { id: 'rtx-4070-super', name: 'NVIDIA GeForce RTX 4070 Super (220W)', brand: 'NVIDIA', tgpW: 220, transientMultiplier: 1.60, connector: '12v-2x6', minOfficialPsuW: 650, requiresAtx31: false },
  { id: 'rtx-4060-ti', name: 'NVIDIA GeForce RTX 4060 Ti (165W)', brand: 'NVIDIA', tgpW: 165, transientMultiplier: 1.50, connector: 'pcie-8pin-1', minOfficialPsuW: 550, requiresAtx31: false },
  { id: 'rtx-4060', name: 'NVIDIA GeForce RTX 4060 (115W)', brand: 'NVIDIA', tgpW: 115, transientMultiplier: 1.45, connector: 'pcie-8pin-1', minOfficialPsuW: 450, requiresAtx31: false },
  { id: 'rtx-3090', name: 'NVIDIA GeForce RTX 3090 (350W)', brand: 'NVIDIA', tgpW: 350, transientMultiplier: 1.95, connector: 'pcie-8pin-3', minOfficialPsuW: 850, requiresAtx31: true },
  { id: 'rtx-3080', name: 'NVIDIA GeForce RTX 3080 (320W)', brand: 'NVIDIA', tgpW: 320, transientMultiplier: 1.90, connector: 'pcie-8pin-2', minOfficialPsuW: 750, requiresAtx31: false },
  { id: 'rtx-3060', name: 'NVIDIA GeForce RTX 3060 (170W)', brand: 'NVIDIA', tgpW: 170, transientMultiplier: 1.50, connector: 'pcie-8pin-1', minOfficialPsuW: 550, requiresAtx31: false },
  // AMD Radeon RX 9000 / 7000 / 6000
  { id: 'rx-9070-xt', name: 'AMD Radeon RX 9070 XT (304W)', brand: 'AMD', tgpW: 304, transientMultiplier: 2.00, connector: 'pcie-8pin-2', minOfficialPsuW: 750, requiresAtx31: true },
  { id: 'rx-9070', name: 'AMD Radeon RX 9070 (220W)', brand: 'AMD', tgpW: 220, transientMultiplier: 1.80, connector: 'pcie-8pin-2', minOfficialPsuW: 650, requiresAtx31: false },
  { id: 'rx-7900-xtx', name: 'AMD Radeon RX 7900 XTX (355W)', brand: 'AMD', tgpW: 355, transientMultiplier: 1.75, connector: 'pcie-8pin-3', minOfficialPsuW: 800, requiresAtx31: true },
  { id: 'rx-7900-xt', name: 'AMD Radeon RX 7900 XT (315W)', brand: 'AMD', tgpW: 315, transientMultiplier: 1.70, connector: 'pcie-8pin-2', minOfficialPsuW: 750, requiresAtx31: false },
  { id: 'rx-7800-xt', name: 'AMD Radeon RX 7800 XT (263W)', brand: 'AMD', tgpW: 263, transientMultiplier: 1.65, connector: 'pcie-8pin-2', minOfficialPsuW: 700, requiresAtx31: false },
  { id: 'rx-7700-xt', name: 'AMD Radeon RX 7700 XT (245W)', brand: 'AMD', tgpW: 245, transientMultiplier: 1.65, connector: 'pcie-8pin-2', minOfficialPsuW: 650, requiresAtx31: false },
  { id: 'rx-7600', name: 'AMD Radeon RX 7600 (165W)', brand: 'AMD', tgpW: 165, transientMultiplier: 1.50, connector: 'pcie-8pin-1', minOfficialPsuW: 550, requiresAtx31: false },
  { id: 'rx-6700-xt', name: 'AMD Radeon RX 6700 XT (230W)', brand: 'AMD', tgpW: 230, transientMultiplier: 1.65, connector: 'pcie-8pin-2', minOfficialPsuW: 650, requiresAtx31: false },
  // Intel Arc / Integrated / Custom
  { id: 'arc-b580', name: 'Intel Arc B580 (190W)', brand: 'Intel', tgpW: 190, transientMultiplier: 1.55, connector: 'pcie-8pin-1', minOfficialPsuW: 600, requiresAtx31: false },
  { id: 'arc-a770', name: 'Intel Arc A770 (225W)', brand: 'Intel', tgpW: 225, transientMultiplier: 1.60, connector: 'pcie-8pin-2', minOfficialPsuW: 650, requiresAtx31: false },
  { id: 'igpu', name: 'Integrated Graphics (No Discrete GPU)', brand: 'Custom', tgpW: 0, transientMultiplier: 1.0, connector: 'slot-only', minOfficialPsuW: 300, requiresAtx31: false },
  { id: 'custom-gpu', name: 'Custom GPU Wattage', brand: 'Custom', tgpW: 250, transientMultiplier: 1.70, connector: 'pcie-8pin-2', minOfficialPsuW: 550, requiresAtx31: false },
];

export const CPU_CATALOG: CpuSpec[] = [
  // AMD Ryzen 9000 / 7000 / 5000
  { id: 'ryzen-9-9950x3d', name: 'AMD Ryzen 9 9950X3D (230W Peak)', brand: 'AMD', tdpW: 170, peakBoostW: 230, eps8PinCount: 2 },
  { id: 'ryzen-9-9950x', name: 'AMD Ryzen 9 9950X (230W Peak)', brand: 'AMD', tdpW: 170, peakBoostW: 230, eps8PinCount: 2 },
  { id: 'ryzen-9-9900x', name: 'AMD Ryzen 9 9900X (162W Peak)', brand: 'AMD', tdpW: 120, peakBoostW: 162, eps8PinCount: 2 },
  { id: 'ryzen-7-9800x3d', name: 'AMD Ryzen 7 9800X3D (162W Peak)', brand: 'AMD', tdpW: 120, peakBoostW: 162, eps8PinCount: 1 },
  { id: 'ryzen-7-9700x', name: 'AMD Ryzen 7 9700X (88W Peak)', brand: 'AMD', tdpW: 65, peakBoostW: 88, eps8PinCount: 1 },
  { id: 'ryzen-5-9600x', name: 'AMD Ryzen 5 9600X (88W Peak)', brand: 'AMD', tdpW: 65, peakBoostW: 88, eps8PinCount: 1 },
  { id: 'ryzen-9-7950x', name: 'AMD Ryzen 9 7950X (230W Peak)', brand: 'AMD', tdpW: 170, peakBoostW: 230, eps8PinCount: 2 },
  { id: 'ryzen-7-7800x3d', name: 'AMD Ryzen 7 7800X3D (120W Peak)', brand: 'AMD', tdpW: 120, peakBoostW: 120, eps8PinCount: 1 },
  { id: 'ryzen-5-7600x', name: 'AMD Ryzen 5 7600X (142W Peak)', brand: 'AMD', tdpW: 105, peakBoostW: 142, eps8PinCount: 1 },
  { id: 'ryzen-7-5800x3d', name: 'AMD Ryzen 7 5800X3D (142W Peak)', brand: 'AMD', tdpW: 105, peakBoostW: 142, eps8PinCount: 1 },
  { id: 'ryzen-5-5600x', name: 'AMD Ryzen 5 5600X (88W Peak)', brand: 'AMD', tdpW: 65, peakBoostW: 88, eps8PinCount: 1 },
  // Intel Core Ultra 200S / 14th / 13th / 12th Gen
  { id: 'core-ultra-9-285k', name: 'Intel Core Ultra 9 285K (250W MTP)', brand: 'Intel', tdpW: 125, peakBoostW: 250, eps8PinCount: 2 },
  { id: 'core-ultra-7-265k', name: 'Intel Core Ultra 7 265K (250W MTP)', brand: 'Intel', tdpW: 125, peakBoostW: 250, eps8PinCount: 2 },
  { id: 'core-ultra-5-245k', name: 'Intel Core Ultra 5 245K (159W MTP)', brand: 'Intel', tdpW: 125, peakBoostW: 159, eps8PinCount: 1 },
  { id: 'i9-14900k', name: 'Intel Core i9-14900K (253W MTP)', brand: 'Intel', tdpW: 125, peakBoostW: 253, eps8PinCount: 2 },
  { id: 'i7-14700k', name: 'Intel Core i7-14700K (253W MTP)', brand: 'Intel', tdpW: 125, peakBoostW: 253, eps8PinCount: 2 },
  { id: 'i5-14600k', name: 'Intel Core i5-14600K (181W MTP)', brand: 'Intel', tdpW: 125, peakBoostW: 181, eps8PinCount: 1 },
  { id: 'i5-13600k', name: 'Intel Core i5-13600K (181W MTP)', brand: 'Intel', tdpW: 125, peakBoostW: 181, eps8PinCount: 1 },
  { id: 'i5-12400f', name: 'Intel Core i5-12400F (117W MTP)', brand: 'Intel', tdpW: 65, peakBoostW: 117, eps8PinCount: 1 },
  // Workstation / Server & Custom
  { id: 'threadripper-7980x', name: 'AMD Threadripper 7980X (350W)', brand: 'AMD', tdpW: 350, peakBoostW: 350, eps8PinCount: 2 },
  { id: 'epyc-9654', name: 'AMD EPYC / Intel Xeon Server (280W)', brand: 'AMD', tdpW: 240, peakBoostW: 280, eps8PinCount: 2 },
  { id: 'custom-cpu', name: 'Custom CPU Wattage', brand: 'Custom', tdpW: 125, peakBoostW: 150, eps8PinCount: 1 },
];

export const PC_BUILD_PRESETS: PcPreset[] = [
  {
    id: 'rtx5090-flagship',
    labelKey: 'presetFlagship5090',
    badge: 'RTX 5090 + 9950X',
    cpuId: 'ryzen-9-9950x',
    gpuId: 'rtx-5090',
    gpuCount: 1,
    motherboard: 'atx',
    ramSticks: 4,
    nvmeCount: 2,
    sataCount: 0,
    cooling: 'aio-360',
    fanCount: 6,
    overclock: 'stock',
    efficiencyTier: 'platinum',
  },
  {
    id: 'rtx5080-4k',
    labelKey: 'preset4k5080',
    badge: 'RTX 5080 + 9800X3D',
    cpuId: 'ryzen-7-9800x3d',
    gpuId: 'rtx-5080',
    gpuCount: 1,
    motherboard: 'atx',
    ramSticks: 2,
    nvmeCount: 2,
    sataCount: 0,
    cooling: 'aio-360',
    fanCount: 5,
    overclock: 'stock',
    efficiencyTier: 'gold',
  },
  {
    id: 'rx9070xt-gaming',
    labelKey: 'presetAmd9070xt',
    badge: 'RX 9070 XT + 9800X3D',
    cpuId: 'ryzen-7-9800x3d',
    gpuId: 'rx-9070-xt',
    gpuCount: 1,
    motherboard: 'atx',
    ramSticks: 2,
    nvmeCount: 1,
    sataCount: 0,
    cooling: 'aio-240',
    fanCount: 4,
    overclock: 'stock',
    efficiencyTier: 'gold',
  },
  {
    id: 'rtx5070-mid',
    labelKey: 'presetMid5070',
    badge: 'RTX 5070 + i5-14600K',
    cpuId: 'i5-14600k',
    gpuId: 'rtx-5070',
    gpuCount: 1,
    motherboard: 'micro-atx',
    ramSticks: 2,
    nvmeCount: 1,
    sataCount: 0,
    cooling: 'air',
    fanCount: 3,
    overclock: 'stock',
    efficiencyTier: 'gold',
  },
  {
    id: 'rtx4060-budget',
    labelKey: 'presetBudget4060',
    badge: 'RTX 4060 + 9600X',
    cpuId: 'ryzen-5-9600x',
    gpuId: 'rtx-4060',
    gpuCount: 1,
    motherboard: 'micro-atx',
    ramSticks: 2,
    nvmeCount: 1,
    sataCount: 0,
    cooling: 'air',
    fanCount: 3,
    overclock: 'stock',
    efficiencyTier: 'bronze',
  },
];

export const DEFAULT_MULTI_LOADS: CustomLoadItem[] = [
  { id: '1', name: 'Raspberry Pi 5 / Controller', voltage: 5, current: 3.0, quantity: 1, isPeak: false, surgeMultiplier: 1.0 },
  { id: '2', name: '5V Sensor & Indicator Array', voltage: 5, current: 0.2, quantity: 5, isPeak: false, surgeMultiplier: 1.0 },
  { id: '3', name: 'PoE / Wi-Fi Router', voltage: 12, current: 1.5, quantity: 1, isPeak: true, surgeMultiplier: 1.2 },
  { id: '4', name: '12V PWM Cooling Fan', voltage: 12, current: 0.4, quantity: 2, isPeak: true, surgeMultiplier: 1.5 },
];

export function clampNum(val: number, min: number, max: number, fallback = 0): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

export function snapToStandardPsu(rawWatts: number): number {
  const safe = Math.max(0, Number.isFinite(rawWatts) ? rawWatts : 0);
  if (safe === 0) return 300;
  for (const tier of STANDARD_PSU_WATTS) {
    if (tier >= safe) return tier;
  }
  return Math.ceil(safe / 100) * 100;
}

export function snapToStandardUpsVa(rawVa: number): number {
  const safe = Math.max(0, Number.isFinite(rawVa) ? rawVa : 0);
  if (safe === 0) return 450;
  for (const tier of STANDARD_UPS_VA) {
    if (tier >= safe) return tier;
  }
  return Math.ceil(safe / 500) * 500;
}

/**
 * Piecewise-linear 80 PLUS load-dependent efficiency interpolation.
 * Models realistic light-load dip (<10%) and 50% efficiency sweet-spot peak.
 */
export function getEfficiencyAtLoad(tier: EfficiencyTierId, loadPct: number): number {
  const spec = EFFICIENCY_TIERS[tier] ?? EFFICIENCY_TIERS.gold;
  const [e10, e20, e50, e100] = spec.points;
  const p = clampNum(loadPct, 2, 100, 50);

  if (p < 10) {
    // Realistic drop-off below 10% load (down ~12 percentage points at 2% idle)
    const e2 = Math.max(50, e10 - 12);
    return e2 + ((e10 - e2) * (p - 2)) / 8;
  }
  if (p <= 20) {
    return e10 + ((e20 - e10) * (p - 10)) / 10;
  }
  if (p <= 50) {
    return e20 + ((e50 - e20) * (p - 20)) / 30;
  }
  return e50 + ((e100 - e50) * (p - 50)) / 50;
}

export function getEfficiencyCurvePoints(tier: EfficiencyTierId): Array<{ loadPct: number; effPct: number }> {
  const loads = [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  return loads.map((loadPct) => ({
    loadPct,
    effPct: Number(getEfficiencyAtLoad(tier, loadPct).toFixed(1)),
  }));
}

function getOverclockMultiplier(level: OverclockLevel): number {
  if (level === 'heavy') return 1.20;
  if (level === 'mild') return 1.10;
  return 1.0;
}

function getMotherboardWatts(ff: MotherboardFormFactor): number {
  switch (ff) {
    case 'mini-itx':
      return 35;
    case 'micro-atx':
      return 45;
    case 'e-atx':
      return 80;
    case 'atx':
    default:
      return 55;
  }
}

function getCoolingWatts(c: CoolingType): number {
  switch (c) {
    case 'aio-240':
      return 14;
    case 'aio-360':
      return 18;
    case 'custom-loop':
      return 32;
    case 'air':
    default:
      return 6;
  }
}

function makeBreakdown(items: Array<{ id: string; label: string; watts: number; color: string }>): BreakdownSlice[] {
  const filtered = items.filter((i) => i.watts > 0.01);
  const total = filtered.reduce((acc, i) => acc + i.watts, 0);
  return filtered.map((i) => ({
    ...i,
    watts: Number(i.watts.toFixed(1)),
    sharePct: total > 0 ? Number(((i.watts / total) * 100).toFixed(1)) : 0,
  }));
}

export function calculatePcPsu(inputs: PcPsuInputs): PcPsuResult {
  const cpuSpec = CPU_CATALOG.find((c) => c.id === inputs.cpuId) ?? CPU_CATALOG[3];
  const gpuSpec = GPU_CATALOG.find((g) => g.id === inputs.gpuId) ?? GPU_CATALOG[1];

  const ocMult = getOverclockMultiplier(inputs.overclock);
  const rawCpu = cpuSpec.id === 'custom-cpu' ? clampNum(inputs.customCpuW, 0, 1000, 150) : cpuSpec.peakBoostW;
  const rawGpuSingle = gpuSpec.id === 'custom-gpu' ? clampNum(inputs.customGpuW, 0, 1200, 250) : gpuSpec.tgpW;
  const gpuCount: 1 | 2 = inputs.gpuCount === 2 ? 2 : 1;

  const cpuW = rawCpu * ocMult;
  const gpuW = rawGpuSingle * gpuCount * ocMult;
  const moboW = getMotherboardWatts(inputs.motherboard);
  const ramW = clampNum(inputs.ramSticks, 0, 16, 2) * 4;
  const storageW = clampNum(inputs.nvmeCount, 0, 12, 1) * 8 + clampNum(inputs.sataCount, 0, 16, 0) * 7;
  const coolingW = getCoolingWatts(inputs.cooling);
  const fansW = clampNum(inputs.fanCount, 0, 24, 4) * 3.5;
  const usbW = clampNum(inputs.usbPeripheralsW, 0, 250, 15);

  const continuousLoadW = cpuW + gpuW + moboW + ramW + storageW + coolingW + fansW + usbW;

  // Sub-millisecond transient power excursion model (ATX 3.1 / PCIe 5.1)
  const gpuTransientMult = gpuSpec.id === 'custom-gpu' ? (rawGpuSingle >= 300 ? 1.8 : 1.6) : gpuSpec.transientMultiplier;
  const gpuPeakSpikeW = rawGpuSingle * ocMult * gpuTransientMult + (gpuCount > 1 ? rawGpuSingle * ocMult * (gpuCount - 1) * 1.25 : 0);
  const transientPeakW = (continuousLoadW - gpuW) + gpuPeakSpikeW;

  const margin = clampNum(inputs.safetyMarginPct, 0, 100, 25);
  const recommendedRawW = continuousLoadW * (1 + margin / 100);

  // Enforce ATX 3.1 transient floor (ATX 3.1 supports 200% rated power for 100us -> target <= 1.85x) & vendor floor
  const officialFloorW = gpuSpec.id === 'custom-gpu'
    ? (rawGpuSingle >= 450 ? 1000 : rawGpuSingle >= 320 ? 850 : rawGpuSingle >= 250 ? 650 : 450)
    : gpuSpec.minOfficialPsuW;
  const scaledVendorFloorW = gpuCount > 1 ? officialFloorW + rawGpuSingle * 1.25 : officialFloorW;
  const transientFloorW = transientPeakW / 1.85;
  const sizingTargetW = Math.max(recommendedRawW, scaledVendorFloorW, transientFloorW);

  const recommendedRetailW = snapToStandardPsu(sizingTargetW);
  const psuUnitCount: 1 | 2 = inputs.redundancy === 'none' ? 1 : 2;
  const utilizationPct = recommendedRetailW > 0 ? (continuousLoadW / recommendedRetailW) * 100 : 0;
  const perUnitLoadPct = inputs.redundancy === 'none' ? utilizationPct : utilizationPct / 2;
  const inSweetSpot = utilizationPct >= 40 && utilizationPct <= 75;

  // +12V rail accounts for CPU + GPU + Cooling + Fans + ~60% of motherboard VRMs
  const rail12vWatts = cpuW + gpuW + coolingW + fansW + moboW * 0.6;
  const rail12vAmps = rail12vWatts / 12;

  const actualEfficiencyPct = getEfficiencyAtLoad(inputs.efficiencyTier, perUnitLoadPct);
  const acWallInputW = actualEfficiencyPct > 0 ? continuousLoadW / (actualEfficiencyPct / 100) : continuousLoadW;
  const heatLossW = Math.max(0, acWallInputW - continuousLoadW);
  const heatLossBtuHr = heatLossW * 3.41214;

  const pf = clampNum(inputs.powerFactorPf, 0.5, 1.0, 0.95);
  const apparentPowerVa = acWallInputW / pf;
  const annualCostUsd =
    (acWallInputW / 1000) *
    clampNum(inputs.dailyActiveHours, 0, 24, 4) *
    365 *
    clampNum(inputs.kwhRateUsd, 0, 2, 0.16);

  const customNeeds12v = gpuSpec.id === 'custom-gpu' && rawGpuSingle >= 300;
  const requires12v2x6 = (gpuSpec.connector === '12v-2x6' || customNeeds12v) && rawGpuSingle > 0;
  const requiresAtx31 = gpuSpec.requiresAtx31 || requires12v2x6 || transientPeakW >= 750 || gpuCount > 1;
  const atxStandard: PcPsuResult['atxStandard'] = requiresAtx31
    ? 'ATX 3.1 / PCIe 5.1'
    : recommendedRetailW >= 750
    ? 'ATX 3.0 / 3.1'
    : 'ATX 2.x / 3.x';

  let gpuConnectorSummary = 'PCIe Slot (75W)';
  if (rawGpuSingle > 0) {
    if (requires12v2x6) {
      gpuConnectorSummary = `${gpuCount}× Native 12V-2x6 (600W)`;
    } else if (gpuSpec.connector === 'pcie-8pin-3') {
      gpuConnectorSummary = `${gpuCount * 3}× PCIe 6+2 Pin`;
    } else if (gpuSpec.connector === 'pcie-8pin-2' || (gpuSpec.id === 'custom-gpu' && rawGpuSingle >= 200)) {
      gpuConnectorSummary = `${gpuCount * 2}× PCIe 6+2 Pin`;
    } else if (gpuSpec.connector === 'pcie-8pin-1' || rawGpuSingle > 75) {
      gpuConnectorSummary = `${gpuCount}× PCIe 6+2 Pin`;
    }
  }

  const breakdown = makeBreakdown([
    { id: 'gpu', label: 'GPU', watts: gpuW, color: '#518231' },
    { id: 'cpu', label: 'CPU', watts: cpuW, color: '#3b82f6' },
    { id: 'mobo', label: 'Motherboard & RAM', watts: moboW + ramW, color: '#f59e0b' },
    { id: 'storage', label: 'NVMe & SATA Storage', watts: storageW, color: '#8b5cf6' },
    { id: 'cooling', label: 'Cooling, Fans & USB', watts: coolingW + fansW + usbW, color: '#14b8a6' },
  ]);

  return {
    mode: 'pc_builder',
    continuousLoadW,
    peakLoadW: transientPeakW,
    recommendedRawW,
    recommendedRetailW,
    recommendedCurrentA: rail12vAmps,
    rail12vAmps,
    utilizationPct,
    actualEfficiencyPct,
    acWallInputW,
    heatLossW,
    heatLossBtuHr,
    apparentPowerVa,
    annualCostUsd,
    breakdown,
    cpuW,
    gpuW,
    moboW,
    ramW,
    storageW,
    coolingW,
    fansW,
    usbW,
    transientPeakW,
    atxStandard,
    requires12v2x6,
    gpuConnectorSummary,
    eps8PinCount: cpuSpec.eps8PinCount,
    psuUnitCount,
    perUnitLoadPct,
    inSweetSpot,
  };
}

export function calculateSingleLoad(inputs: SingleLoadInputs): PsuSummarySnapshot {
  const v = clampNum(inputs.voltageV, 0.1, 1000, 12);
  const a = clampNum(inputs.currentA, 0, 500, 5);
  const margin = clampNum(inputs.safetyMarginPct, 0, 100, 25);
  const pf = clampNum(inputs.powerFactorPf, 0.5, 1.0, 0.9);

  const continuousLoadW = v * a;
  const recommendedRawW = continuousLoadW * (1 + margin / 100);
  const recommendedRetailW = Math.max(10, Math.ceil(recommendedRawW / 5) * 5);
  const recommendedCurrentA = v > 0 ? recommendedRawW / v : 0;
  const utilizationPct = recommendedRetailW > 0 ? (continuousLoadW / recommendedRetailW) * 100 : 0;

  const actualEfficiencyPct = getEfficiencyAtLoad(inputs.efficiencyTier, utilizationPct);
  const acWallInputW = actualEfficiencyPct > 0 ? continuousLoadW / (actualEfficiencyPct / 100) : continuousLoadW;
  const heatLossW = Math.max(0, acWallInputW - continuousLoadW);
  const heatLossBtuHr = heatLossW * 3.41214;
  const apparentPowerVa = acWallInputW / pf;
  const annualCostUsd =
    (acWallInputW / 1000) *
    clampNum(inputs.dailyActiveHours, 0, 24, 8) *
    365 *
    clampNum(inputs.kwhRateUsd, 0, 2, 0.16);

  return {
    mode: 'single_dc_ac',
    continuousLoadW,
    peakLoadW: continuousLoadW,
    recommendedRawW,
    recommendedRetailW,
    recommendedCurrentA,
    rail12vAmps: recommendedCurrentA,
    utilizationPct,
    actualEfficiencyPct,
    acWallInputW,
    heatLossW,
    heatLossBtuHr,
    apparentPowerVa,
    annualCostUsd,
    breakdown: makeBreakdown([
      { id: 'load', label: `${v}V DC/AC Load`, watts: continuousLoadW, color: '#518231' },
      { id: 'heat', label: 'PSU Waste Heat', watts: heatLossW, color: '#ef4444' },
    ]),
  };
}

export function calculateMultiLoad(inputs: MultiLoadInputs): MultiLoadResult {
  const supplyV = clampNum(inputs.supplyVoltageV, 0.1, 1000, 12);
  const buckEff = clampNum(inputs.buckBoostEfficiencyPct, 60, 100, 90) / 100;
  const margin = clampNum(inputs.safetyMarginPct, 0, 100, 25);
  const pf = clampNum(inputs.powerFactorPf, 0.5, 1.0, 0.9);
  const palette = ['#518231', '#3b82f6', '#f59e0b', '#8b5cf6', '#14b8a6', '#ec4899', '#ef4444', '#64748b'];

  let rawDeviceContinuousW = 0;
  let busContinuousW = 0;
  let busPeakW = 0;
  let voltageMismatchDetected = false;

  const sliceItems: Array<{ id: string; label: string; watts: number; color: string }> = [];

  inputs.loads.forEach((item, idx) => {
    const iv = clampNum(item.voltage, 0, 1000, 0);
    const ia = clampNum(item.current, 0, 500, 0);
    const qty = clampNum(item.quantity, 0, 500, 1);
    const surge = item.isPeak ? clampNum(item.surgeMultiplier, 1, 10, 1) : 1.0;

    const itemW = iv * ia * qty;
    rawDeviceContinuousW += itemW;

    const mismatch = iv > 0 && Math.abs(iv - supplyV) > 0.05;
    if (mismatch) voltageMismatchDetected = true;

    // Buck/boost conversion requires P_bus = P_device / eff_regulator
    const effectiveBusW = mismatch ? itemW / buckEff : itemW;
    busContinuousW += effectiveBusW;
    busPeakW += effectiveBusW * surge;

    sliceItems.push({
      id: item.id,
      label: qty > 1 ? `${item.name} (×${qty})` : item.name,
      watts: effectiveBusW,
      color: palette[idx % palette.length],
    });
  });

  const conversionLossW = Math.max(0, busContinuousW - rawDeviceContinuousW);
  const recommendedRawW = busPeakW * (1 + margin / 100);
  const recommendedRetailW = Math.max(10, Math.ceil(recommendedRawW / 10) * 10);
  const busCurrentContinuousA = supplyV > 0 ? busContinuousW / supplyV : 0;
  const busCurrentPeakA = supplyV > 0 ? busPeakW / supplyV : 0;
  const recommendedCurrentA = supplyV > 0 ? recommendedRawW / supplyV : 0;
  const utilizationPct = recommendedRetailW > 0 ? (busContinuousW / recommendedRetailW) * 100 : 0;

  const actualEfficiencyPct = getEfficiencyAtLoad(inputs.efficiencyTier, utilizationPct);
  const acWallInputW = actualEfficiencyPct > 0 ? busContinuousW / (actualEfficiencyPct / 100) : busContinuousW;
  const heatLossW = Math.max(0, acWallInputW - busContinuousW);
  const heatLossBtuHr = heatLossW * 3.41214;
  const apparentPowerVa = acWallInputW / pf;
  const annualCostUsd =
    (acWallInputW / 1000) *
    clampNum(inputs.dailyActiveHours, 0, 24, 12) *
    365 *
    clampNum(inputs.kwhRateUsd, 0, 2, 0.16);

  return {
    mode: 'multi_load',
    continuousLoadW: busContinuousW,
    peakLoadW: busPeakW,
    recommendedRawW,
    recommendedRetailW,
    recommendedCurrentA,
    rail12vAmps: busCurrentContinuousA,
    utilizationPct,
    actualEfficiencyPct,
    acWallInputW,
    heatLossW,
    heatLossBtuHr,
    apparentPowerVa,
    annualCostUsd,
    breakdown: makeBreakdown(sliceItems),
    voltageMismatchDetected,
    busCurrentContinuousA,
    busCurrentPeakA,
    conversionLossW,
  };
}

export function calculateLedMotor(inputs: LedMotorInputs): LedMotorResult {
  const margin = clampNum(inputs.safetyMarginPct, 0, 100, 25);
  const pf = clampNum(inputs.powerFactorPf, 0.5, 1.0, 0.9);

  if (inputs.subMode === 'led') {
    const v = clampNum(inputs.ledVoltageV, 5, 48, 12);
    const len = clampNum(inputs.ledLengthMeters, 0, 500, 5);
    const wpm = clampNum(inputs.ledWattsPerMeter, 0, 100, 14.4);
    const continuousLoadW = len * wpm;
    const recommendedRawW = continuousLoadW * (1 + margin / 100);
    const recommendedRetailW = Math.max(15, Math.ceil(recommendedRawW / 10) * 10);
    const recommendedCurrentA = v > 0 ? recommendedRawW / v : 0;
    const utilizationPct = recommendedRetailW > 0 ? (continuousLoadW / recommendedRetailW) * 100 : 0;
    const actualEfficiencyPct = getEfficiencyAtLoad(inputs.efficiencyTier, utilizationPct);
    const acWallInputW = actualEfficiencyPct > 0 ? continuousLoadW / (actualEfficiencyPct / 100) : continuousLoadW;
    const heatLossW = Math.max(0, acWallInputW - continuousLoadW);
    const maxSingleRunMeters = v <= 5 ? 2 : v <= 12 ? 5 : 10;
    const voltageDropWarning = len > maxSingleRunMeters;

    return {
      mode: 'led_motor',
      continuousLoadW,
      peakLoadW: continuousLoadW,
      recommendedRawW,
      recommendedRetailW,
      recommendedCurrentA,
      rail12vAmps: recommendedCurrentA,
      utilizationPct,
      actualEfficiencyPct,
      acWallInputW,
      heatLossW,
      heatLossBtuHr: heatLossW * 3.41214,
      apparentPowerVa: acWallInputW / pf,
      annualCostUsd:
        (acWallInputW / 1000) *
        clampNum(inputs.dailyActiveHours, 0, 24, 6) *
        365 *
        clampNum(inputs.kwhRateUsd, 0, 2, 0.16),
      breakdown: makeBreakdown([
        { id: 'led', label: `${len}m LED Strip (${v}V)`, watts: continuousLoadW, color: '#518231' },
        { id: 'margin', label: `${margin}% Safety Margin`, watts: recommendedRawW - continuousLoadW, color: '#3b82f6' },
      ]),
      voltageDropWarning,
      maxSingleRunMeters,
      inrushPeakW: continuousLoadW,
      inrushPeakA: v > 0 ? continuousLoadW / v : 0,
      inrushOcpRisk: false,
    };
  }

  // Inductive Motor / Pump Inrush Surge Mode
  const v = clampNum(inputs.motorVoltageV, 5, 480, 24);
  const runA = clampNum(inputs.motorRunningCurrentA, 0, 200, 3);
  const surgeFactor = clampNum(inputs.motorInrushFactor, 1, 8, 4);
  const continuousLoadW = v * runA;
  const inrushPeakW = continuousLoadW * surgeFactor;
  const inrushPeakA = runA * surgeFactor;

  // Industrial PSUs typically tolerate ~1.5x brief overload; size to safely survive locked-rotor inrush
  const recommendedRawW = Math.max(continuousLoadW * (1 + margin / 100), inrushPeakW / 1.5);
  const recommendedRetailW = Math.max(25, Math.ceil(recommendedRawW / 25) * 25);
  const recommendedCurrentA = v > 0 ? recommendedRawW / v : 0;
  const utilizationPct = recommendedRetailW > 0 ? (continuousLoadW / recommendedRetailW) * 100 : 0;
  const actualEfficiencyPct = getEfficiencyAtLoad(inputs.efficiencyTier, utilizationPct);
  const acWallInputW = actualEfficiencyPct > 0 ? continuousLoadW / (actualEfficiencyPct / 100) : continuousLoadW;
  const heatLossW = Math.max(0, acWallInputW - continuousLoadW);

  return {
    mode: 'led_motor',
    continuousLoadW,
    peakLoadW: inrushPeakW,
    recommendedRawW,
    recommendedRetailW,
    recommendedCurrentA,
    rail12vAmps: recommendedCurrentA,
    utilizationPct,
    actualEfficiencyPct,
    acWallInputW,
    heatLossW,
    heatLossBtuHr: heatLossW * 3.41214,
    apparentPowerVa: acWallInputW / pf,
    annualCostUsd:
      (acWallInputW / 1000) *
      clampNum(inputs.dailyActiveHours, 0, 24, 8) *
      365 *
      clampNum(inputs.kwhRateUsd, 0, 2, 0.16),
    breakdown: makeBreakdown([
      { id: 'running', label: 'Continuous Running Power', watts: continuousLoadW, color: '#518231' },
      { id: 'inrush', label: `Startup Inrush Delta (${surgeFactor}×)`, watts: Math.max(0, inrushPeakW - continuousLoadW), color: '#f59e0b' },
    ]),
    voltageDropWarning: false,
    maxSingleRunMeters: 0,
    inrushPeakW,
    inrushPeakA,
    inrushOcpRisk: surgeFactor >= 3,
  };
}

export function calculateUpsBattery(inputs: UpsBatteryInputs): UpsBatteryResult {
  const loadW = clampNum(inputs.loadW, 0, 50000, 450);
  const upsPf = clampNum(inputs.upsPowerFactor, 0.5, 1.0, 0.8);
  const margin = clampNum(inputs.safetyMarginPct, 0, 100, 25);
  const battV = clampNum(inputs.batteryVoltageV, 6, 480, 12);
  const battAh = clampNum(inputs.batteryCapacityAh, 1, 2000, 100);
  const invEff = clampNum(inputs.inverterEfficiencyPct, 60, 99, 88) / 100;
  const targetMins = clampNum(inputs.targetBackupMinutes, 1, 1440, 30);

  const dodPct = BATTERY_DOD[inputs.chemistry] ?? 50;
  const batteryEnergyWh = battV * battAh;
  const usableEnergyWh = batteryEnergyWh * (dodPct / 100) * invEff;

  const runtimeHours = loadW > 0 ? usableEnergyWh / loadW : 0;
  const runtimeMinutes = runtimeHours * 60;

  const recommendedRawW = loadW * (1 + margin / 100);
  const requiredUpsVaRaw = recommendedRawW / upsPf;
  const recommendedUpsVa = snapToStandardUpsVa(requiredUpsVaRaw);
  const recommendedRetailW = Math.round(recommendedUpsVa * upsPf);
  const utilizationPct = recommendedRetailW > 0 ? (loadW / recommendedRetailW) * 100 : 0;

  const requiredBatteryAhForTarget =
    battV > 0 && dodPct > 0 && invEff > 0
      ? (loadW * (targetMins / 60)) / (battV * (dodPct / 100) * invEff)
      : 0;

  const actualEfficiencyPct = invEff * 100;
  const acWallInputW = loadW / invEff;
  const heatLossW = Math.max(0, acWallInputW - loadW);
  const annualCostUsd =
    (acWallInputW / 1000) *
    clampNum(inputs.dailyActiveHours, 0, 24, 24) *
    365 *
    clampNum(inputs.kwhRateUsd, 0, 2, 0.16);

  return {
    mode: 'battery_ups',
    continuousLoadW: loadW,
    peakLoadW: recommendedRawW,
    recommendedRawW,
    recommendedRetailW,
    recommendedCurrentA: battV > 0 ? acWallInputW / battV : 0,
    rail12vAmps: battV > 0 ? acWallInputW / battV : 0,
    utilizationPct,
    actualEfficiencyPct,
    acWallInputW,
    heatLossW,
    heatLossBtuHr: heatLossW * 3.41214,
    apparentPowerVa: requiredUpsVaRaw,
    annualCostUsd,
    breakdown: makeBreakdown([
      { id: 'protected', label: 'Protected Critical Load', watts: loadW, color: '#518231' },
      { id: 'inverter', label: 'UPS Inverter Loss', watts: heatLossW, color: '#ef4444' },
    ]),
    requiredUpsVaRaw,
    recommendedUpsVa,
    batteryEnergyWh,
    usableEnergyWh,
    dodPct,
    runtimeHours,
    runtimeMinutes,
    requiredBatteryAhForTarget,
  };
}
