// ═════════════════════════════════════════════════════════════════════════════
// lib/utils/calorieEngine.ts
// Clinical Metabolism, TDEE, Macro, 7-Day Zig-Zag & Weight Timeline Engine
//   - 3 Verified BMR Formulas: Mifflin-St Jeor (1990), Revised Harris-Benedict
//     (1984), and Katch-McArdle (Lean Body Mass via Body Fat %)
//   - 6-Tier Weight Goal Ladder with Clinical Safety Floors (1,200 F / 1,500 M)
//   - Exact kcal & kJ (x 4.184) energy conversion
//   - 4 Dietary Macro Presets (Balanced, High-Protein, Low-Carb, Keto)
//   - 2 Exact 7-Day Zig-Zag Calorie Cycling Schedules (exact weekly sum parity)
//   - Target Weight Timeline & Weekly Projection Curve (7,700 kcal/kg)
//   - Lossless Metric <-> US Imperial converters & Matrix URL param hydrator
// ═════════════════════════════════════════════════════════════════════════════

export type UnitSystem = 'imperial' | 'metric';
export type EnergyUnit = 'kcal' | 'kj';
export type BiologicalSex = 'male' | 'female';
export type BmrFormula = 'mifflin' | 'harris' | 'katch';
export type ActivityLevel = 1.2 | 1.375 | 1.55 | 1.725 | 1.9;
export type CalorieGoalId = 'extreme-loss' | 'loss' | 'mild-loss' | 'maintain' | 'mild-gain' | 'gain';
export type MacroPresetId = 'balanced' | 'high-protein' | 'low-carb' | 'keto';

export const KG_PER_LB = 0.45359237;
export const CM_PER_INCH = 2.54;
export const KJ_PER_KCAL = 4.184;
export const KCAL_PER_KG_FAT = 7700;
export const KCAL_PER_LB_FAT = 3500;

export interface CalorieInputs {
  age: number;
  sex: BiologicalSex;
  weightKg: number;
  heightCm: number;
  activity: ActivityLevel;
  formula: BmrFormula;
  /** Optional body fat % (3..65) required for Katch-McArdle */
  bodyFatPct?: number;
  selectedGoal: CalorieGoalId;
  macroPreset: MacroPresetId;
  /** Optional goal weight in kg for timeline projection */
  targetWeightKg?: number;
}

export interface CalorieGoalTier {
  id: CalorieGoalId;
  dailyDeltaKcal: number;
  rawCalories: number;
  safeCalories: number;
  percentOfMaintenance: number;
  weeklyChangeKg: number;
  weeklyChangeLb: number;
  belowSafetyFloor: boolean;
}

export interface MacroTargets {
  presetId: MacroPresetId;
  calories: number;
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  proteinKcal: number;
  carbsKcal: number;
  fatKcal: number;
}

export interface ZigZagDay {
  dayIndex: number; // 0 = Mon .. 6 = Sun
  dayKey: 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
  scheduleA: number; // Weekend High Days
  scheduleB: number; // Gradual Wave
}

export interface WeightProjectionPoint {
  week: number;
  weightKg: number;
  weightLb: number;
}

export interface WeightTimeline {
  reachable: boolean;
  direction: 'loss' | 'gain' | 'maintain';
  weightDeltaKg: number;
  weightDeltaLb: number;
  weeklyPaceKg: number;
  weeklyPaceLb: number;
  weeksToGoal: number;
  estimatedDateIso: string | null;
  points: WeightProjectionPoint[];
}

export interface CalorieCalculationResult {
  ok: true;
  formulaUsed: BmrFormula;
  bmr: number;
  tdee: number;
  bmi: number;
  leanBodyMassKg: number | null;
  safetyFloorKcal: number;
  formulaComparison: {
    mifflinBmr: number;
    harrisBmr: number;
    katchBmr: number | null;
  };
  tiers: CalorieGoalTier[];
  activeTier: CalorieGoalTier;
  macros: MacroTargets;
  zigZagDays: ZigZagDay[];
  zigZagWeeklyTotal: number;
  timeline: WeightTimeline | null;
}

export interface CalorieCalculationError {
  ok: false;
  message: string;
}

export type CalorieResult = CalorieCalculationResult | CalorieCalculationError;

export const MACRO_PRESETS: Record<
  MacroPresetId,
  { proteinPct: number; carbsPct: number; fatPct: number }
> = {
  balanced: { proteinPct: 30, carbsPct: 40, fatPct: 30 },
  'high-protein': { proteinPct: 35, carbsPct: 40, fatPct: 25 },
  'low-carb': { proteinPct: 35, carbsPct: 25, fatPct: 40 },
  keto: { proteinPct: 25, carbsPct: 5, fatPct: 70 },
};

const GOAL_CONFIGS: Array<{ id: CalorieGoalId; delta: number }> = [
  { id: 'maintain', delta: 0 },
  { id: 'mild-loss', delta: -250 },
  { id: 'loss', delta: -500 },
  { id: 'extreme-loss', delta: -1000 },
  { id: 'mild-gain', delta: 250 },
  { id: 'gain', delta: 500 },
];

const DAY_KEYS: Array<ZigZagDay['dayKey']> = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

// ─────────────────────────────────────────────────────────────────────────────
// LOSSLESS UNIT CONVERSIONS
// ─────────────────────────────────────────────────────────────────────────────

export function lbsToKg(lbs: number): number {
  return lbs * KG_PER_LB;
}

export function kgToLbs(kg: number): number {
  return kg / KG_PER_LB;
}

export function ftInToCm(ft: number, inches: number): number {
  return (ft * 12 + inches) * CM_PER_INCH;
}

export function cmToFtIn(cm: number): { ft: number; inches: number } {
  const totalInches = Math.max(0, cm / CM_PER_INCH);
  let ft = Math.floor(totalInches / 12);
  let inches = Number((totalInches - ft * 12).toFixed(1));
  if (inches >= 12) {
    ft += 1;
    inches = 0;
  }
  return { ft, inches };
}

export function convertEnergy(kcal: number, unit: EnergyUnit): number {
  return unit === 'kj' ? Math.round(kcal * KJ_PER_KCAL) : Math.round(kcal);
}

// ─────────────────────────────────────────────────────────────────────────────
// CLINICAL BMR EQUATIONS
// ─────────────────────────────────────────────────────────────────────────────

export function calcMifflinBmr(weightKg: number, heightCm: number, age: number, sex: BiologicalSex): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

export function calcHarrisBenedictBmr(weightKg: number, heightCm: number, age: number, sex: BiologicalSex): number {
  if (sex === 'male') {
    return 13.397 * weightKg + 4.799 * heightCm - 5.677 * age + 88.362;
  }
  return 9.247 * weightKg + 3.098 * heightCm - 4.33 * age + 447.593;
}

export function calcKatchMcArdleBmr(weightKg: number, bodyFatPct: number): { bmr: number; lbmKg: number } {
  const lbmKg = weightKg * (1 - bodyFatPct / 100);
  return { bmr: 370 + 21.6 * lbmKg, lbmKg };
}

// ─────────────────────────────────────────────────────────────────────────────
// ZIG-ZAG 7-DAY CYCLING (EXACT WEEKLY SUM PARITY)
// ─────────────────────────────────────────────────────────────────────────────

function buildZigZagSchedule(dailyTarget: number, safetyFloor: number): ZigZagDay[] {
  const target = Math.max(800, Math.round(dailyTarget));
  const weeklyTotal = target * 7;

  // Compute safe amplitude (up to ~10% or 250 kcal, keeping weekdays comfortably above floor when possible)
  const maxSafeDrop = Math.max(40, target - Math.min(target, Math.round(safetyFloor * 0.92)));
  const ampA = Math.min(180, Math.round(target * 0.08), maxSafeDrop);

  // Schedule A: 5 lower weekdays (Mon–Fri) + 2 higher weekend days (Sat–Sun)
  // 5*(target - ampA) + 2*(target + highBump) === 7*target => 2*highBump = 5*ampA
  const weekdayA = target - ampA;
  const weekendRem = weeklyTotal - weekdayA * 5;
  const satA = Math.floor(weekendRem / 2);
  const sunA = weekendRem - satA;
  const schedA = [weekdayA, weekdayA, weekdayA, weekdayA, weekdayA, satA, sunA];

  // Schedule B: Gradual symmetric wave across 7 days (exact zero net sum)
  const ampB = Math.min(220, Math.round(target * 0.1), maxSafeDrop);
  const halfB = Math.round(ampB * 0.5);
  const schedB = [
    target - ampB,   // Mon (low)
    target - halfB,  // Tue
    target,          // Wed (mid)
    target + halfB,  // Thu
    target + ampB,   // Fri (high)
    target + halfB,  // Sat
    target - halfB,  // Sun
  ];
  // Guarantee exact weekly sum parity
  const diffB = weeklyTotal - schedB.reduce((a, b) => a + b, 0);
  schedB[2] += diffB;

  return DAY_KEYS.map((dayKey, idx) => ({
    dayIndex: idx,
    dayKey,
    scheduleA: schedA[idx],
    scheduleB: schedB[idx],
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// MACRO CALCULATOR
// ─────────────────────────────────────────────────────────────────────────────

export function computeMacros(calories: number, presetId: MacroPresetId): MacroTargets {
  const { proteinPct, carbsPct, fatPct } = MACRO_PRESETS[presetId];
  const target = Math.max(0, Math.round(calories));
  const proteinGrams = Math.round((target * (proteinPct / 100)) / 4);
  const fatGrams = Math.round((target * (fatPct / 100)) / 9);
  // Derive carbs from remaining kcal so 4*P + 4*C + 9*F reconciles tightly with target
  const remainingKcal = Math.max(0, target - proteinGrams * 4 - fatGrams * 9);
  const carbsGrams = Math.round(remainingKcal / 4);

  return {
    presetId,
    calories: target,
    proteinPct,
    carbsPct,
    fatPct,
    proteinGrams,
    carbsGrams,
    fatGrams,
    proteinKcal: proteinGrams * 4,
    carbsKcal: carbsGrams * 4,
    fatKcal: fatGrams * 9,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN ENGINE
// ─────────────────────────────────────────────────────────────────────────────

export function calculateCaloriePlan(inputs: CalorieInputs, nowMs = Date.now()): CalorieResult {
  const { age, sex, weightKg, heightCm, activity, formula, selectedGoal, macroPreset } = inputs;

  if (!Number.isFinite(age) || age < 15 || age > 100) {
    return { ok: false, message: 'Please enter a valid age between 15 and 100 years.' };
  }
  if (!Number.isFinite(weightKg) || weightKg < 25 || weightKg > 350) {
    return { ok: false, message: 'Please enter a valid weight (25–350 kg / 55–770 lbs).' };
  }
  if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250) {
    return { ok: false, message: 'Please enter a valid height (100–250 cm / 3\'3"–8\'2").' };
  }

  const mifflinBmr = calcMifflinBmr(weightKg, heightCm, age, sex);
  const harrisBmr = calcHarrisBenedictBmr(weightKg, heightCm, age, sex);

  const hasValidBodyFat =
    typeof inputs.bodyFatPct === 'number' &&
    Number.isFinite(inputs.bodyFatPct) &&
    inputs.bodyFatPct >= 3 &&
    inputs.bodyFatPct <= 65;

  const katchObj = hasValidBodyFat ? calcKatchMcArdleBmr(weightKg, inputs.bodyFatPct!) : null;
  const formulaUsed: BmrFormula = formula === 'katch' && !katchObj ? 'mifflin' : formula;

  const bmr =
    formulaUsed === 'katch' && katchObj
      ? katchObj.bmr
      : formulaUsed === 'harris'
      ? harrisBmr
      : mifflinBmr;

  const tdee = bmr * activity;
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  const safetyFloorKcal = sex === 'male' ? 1500 : 1200;

  const tiers: CalorieGoalTier[] = GOAL_CONFIGS.map((cfg) => {
    const rawCalories = Math.round(tdee + cfg.delta);
    const belowSafetyFloor = cfg.delta < 0 && rawCalories < safetyFloorKcal;
    const safeCalories = belowSafetyFloor ? safetyFloorKcal : Math.max(800, rawCalories);
    const weeklyChangeKg = (cfg.delta * 7) / KCAL_PER_KG_FAT;
    const weeklyChangeLb = (cfg.delta * 7) / KCAL_PER_LB_FAT;
    return {
      id: cfg.id,
      dailyDeltaKcal: cfg.delta,
      rawCalories,
      safeCalories,
      percentOfMaintenance: Math.round((rawCalories / tdee) * 100),
      weeklyChangeKg,
      weeklyChangeLb,
      belowSafetyFloor,
    };
  });

  const activeTier = tiers.find((t) => t.id === selectedGoal) || tiers[0];
  const effectiveDailyCalories = activeTier.safeCalories;
  const macros = computeMacros(effectiveDailyCalories, macroPreset);
  const zigZagDays = buildZigZagSchedule(effectiveDailyCalories, safetyFloorKcal);
  const zigZagWeeklyTotal = zigZagDays.reduce((acc, d) => acc + d.scheduleA, 0);

  // Target Weight Timeline Projection
  let timeline: WeightTimeline | null = null;
  if (
    typeof inputs.targetWeightKg === 'number' &&
    Number.isFinite(inputs.targetWeightKg) &&
    inputs.targetWeightKg >= 25 &&
    inputs.targetWeightKg <= 350
  ) {
    const weightDeltaKg = inputs.targetWeightKg - weightKg;
    const weightDeltaLb = kgToLbs(weightDeltaKg);
    const actualDailyDelta = effectiveDailyCalories - tdee;
    const weeklyPaceKg = (actualDailyDelta * 7) / KCAL_PER_KG_FAT;
    const weeklyPaceLb = (actualDailyDelta * 7) / KCAL_PER_LB_FAT;

    const direction: WeightTimeline['direction'] =
      Math.abs(weightDeltaKg) < 0.1 ? 'maintain' : weightDeltaKg < 0 ? 'loss' : 'gain';

    const alignedDirection =
      direction === 'maintain' ||
      (direction === 'loss' && weeklyPaceKg < -0.01) ||
      (direction === 'gain' && weeklyPaceKg > 0.01);

    if (direction === 'maintain') {
      timeline = {
        reachable: true,
        direction: 'maintain',
        weightDeltaKg: 0,
        weightDeltaLb: 0,
        weeklyPaceKg: 0,
        weeklyPaceLb: 0,
        weeksToGoal: 0,
        estimatedDateIso: new Date(nowMs).toISOString().split('T')[0],
        points: [
          { week: 0, weightKg: Number(weightKg.toFixed(1)), weightLb: Number(kgToLbs(weightKg).toFixed(1)) },
        ],
      };
    } else if (alignedDirection) {
      const weeksToGoal = Math.abs(weightDeltaKg) / Math.abs(weeklyPaceKg);
      const daysToGoal = Math.round(weeksToGoal * 7);
      const targetDate = new Date(nowMs + daysToGoal * 86400 * 1000);
      const estimatedDateIso =
        weeksToGoal <= 520 ? targetDate.toISOString().split('T')[0] : null;

      const totalWeeksCapped = Math.min(Math.ceil(weeksToGoal), 104);
      const step = Math.max(1, Math.ceil(totalWeeksCapped / 26));
      const points: WeightProjectionPoint[] = [];
      for (let wk = 0; wk < totalWeeksCapped; wk += step) {
        const projKg = weightKg + weeklyPaceKg * wk;
        points.push({
          week: wk,
          weightKg: Number(projKg.toFixed(1)),
          weightLb: Number(kgToLbs(projKg).toFixed(1)),
        });
      }
      const endWk = Number(Math.min(weeksToGoal, 104).toFixed(1));
      const endKg = weeksToGoal <= 104 ? inputs.targetWeightKg : weightKg + weeklyPaceKg * 104;
      points.push({
        week: endWk,
        weightKg: Number(endKg.toFixed(1)),
        weightLb: Number(kgToLbs(endKg).toFixed(1)),
      });

      timeline = {
        reachable: true,
        direction,
        weightDeltaKg: Number(weightDeltaKg.toFixed(2)),
        weightDeltaLb: Number(weightDeltaLb.toFixed(2)),
        weeklyPaceKg: Number(weeklyPaceKg.toFixed(2)),
        weeklyPaceLb: Number(weeklyPaceLb.toFixed(2)),
        weeksToGoal: Number(weeksToGoal.toFixed(1)),
        estimatedDateIso,
        points,
      };
    } else {
      timeline = {
        reachable: false,
        direction,
        weightDeltaKg: Number(weightDeltaKg.toFixed(2)),
        weightDeltaLb: Number(weightDeltaLb.toFixed(2)),
        weeklyPaceKg: Number(weeklyPaceKg.toFixed(2)),
        weeklyPaceLb: Number(weeklyPaceLb.toFixed(2)),
        weeksToGoal: 0,
        estimatedDateIso: null,
        points: [],
      };
    }
  }

  return {
    ok: true,
    formulaUsed,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    bmi: Number(bmi.toFixed(1)),
    leanBodyMassKg: katchObj ? Number(katchObj.lbmKg.toFixed(1)) : null,
    safetyFloorKcal,
    formulaComparison: {
      mifflinBmr: Math.round(mifflinBmr),
      harrisBmr: Math.round(harrisBmr),
      katchBmr: katchObj ? Math.round(katchObj.bmr) : null,
    },
    tiers,
    activeTier,
    macros,
    zigZagDays,
    zigZagWeeklyTotal,
    timeline,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// UNIVERSAL URL HYDRATION (SUPPORTS healthMatrices.ts DEEP LINKS)
// ─────────────────────────────────────────────────────────────────────────────

export interface HydratedCalorieParams {
  age?: number;
  sex?: BiologicalSex;
  weightKg?: number;
  heightCm?: number;
  activity?: ActivityLevel;
  unit?: UnitSystem;
}

const VALID_ACTIVITIES: ActivityLevel[] = [1.2, 1.375, 1.55, 1.725, 1.9];

export function parseCalorieQueryParams(search: string): HydratedCalorieParams {
  const params = new URLSearchParams(search);
  const out: HydratedCalorieParams = {};

  const ageRaw = params.get('age');
  if (ageRaw) {
    const n = Number(ageRaw);
    if (Number.isFinite(n) && n >= 15 && n <= 100) out.age = Math.round(n);
  }

  const sexRaw = (params.get('sex') || params.get('gender') || '').toLowerCase();
  if (sexRaw === 'male' || sexRaw === 'female') out.sex = sexRaw;

  const wKgRaw = params.get('weight_kg');
  if (wKgRaw) {
    const n = Number(wKgRaw);
    if (Number.isFinite(n) && n >= 25 && n <= 350) {
      out.weightKg = n;
      out.unit = 'metric';
    }
  } else if (params.get('weight_lb')) {
    const n = Number(params.get('weight_lb'));
    if (Number.isFinite(n) && n >= 55 && n <= 770) {
      out.weightKg = lbsToKg(n);
      out.unit = 'imperial';
    }
  }

  const hCmRaw = params.get('height_cm');
  if (hCmRaw) {
    const n = Number(hCmRaw);
    if (Number.isFinite(n) && n >= 100 && n <= 250) out.heightCm = n;
  }

  const actRaw = params.get('activity');
  if (actRaw) {
    const n = Number(actRaw);
    const closest = VALID_ACTIVITIES.find((a) => Math.abs(a - n) < 0.02);
    if (closest) out.activity = closest;
  }

  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// PLAN SUMMARY & RFC-4180 CSV EXPORT
// ─────────────────────────────────────────────────────────────────────────────

export function generateCaloriePlanCsv(res: CalorieCalculationResult, energyUnit: EnergyUnit): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const fmtE = (kcal: number) => `${convertEnergy(kcal, energyUnit)} ${energyUnit}`;
  const lines: string[] = [
    ['Metric', 'Value'].map(esc).join(','),
    ['Formula', res.formulaUsed].map(esc).join(','),
    ['BMR (Resting)', fmtE(res.bmr)].map(esc).join(','),
    ['Maintenance TDEE', fmtE(res.tdee)].map(esc).join(','),
    ['BMI', res.bmi.toFixed(1)].map(esc).join(','),
    ['Selected Goal', res.activeTier.id].map(esc).join(','),
    ['Daily Target', fmtE(res.activeTier.safeCalories)].map(esc).join(','),
    ['Protein (g/day)', res.macros.proteinGrams].map(esc).join(','),
    ['Carbs (g/day)', res.macros.carbsGrams].map(esc).join(','),
    ['Fat (g/day)', res.macros.fatGrams].map(esc).join(','),
    '',
    ['7-Day Zig-Zag Day', `Weekend High (${energyUnit})`, `Gradual Wave (${energyUnit})`].map(esc).join(','),
    ...res.zigZagDays.map((d) =>
      [d.dayKey.toUpperCase(), convertEnergy(d.scheduleA, energyUnit), convertEnergy(d.scheduleB, energyUnit)]
        .map(esc)
        .join(',')
    ),
  ];
  return lines.join('\n');
}
