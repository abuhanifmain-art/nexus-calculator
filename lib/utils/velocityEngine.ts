// ═════════════════════════════════════════════════════════════════════════════
// lib/utils/velocityEngine.ts
// Classical 1D Kinematics, Constant-Velocity, SUVAT Acceleration, Multi-Leg
// Average Velocity, Kinetic Energy & True Logarithmic Speed Scale Engine
// ═════════════════════════════════════════════════════════════════════════════

export type PhysicsMode = 'constant' | 'accelerated' | 'multileg';
export type ConstantTarget = 'velocity' | 'distance' | 'time';
export type AccelTarget = 'vf' | 'vi' | 'a' | 't' | 'vf-no-time';

export type DistanceUnit = 'mm' | 'cm' | 'm' | 'km' | 'in' | 'ft' | 'yd' | 'mi' | 'nmi';
export type TimeUnit = 'ms' | 's' | 'min' | 'h' | 'd' | 'yr';
export type VelocityUnit = 'm/s' | 'km/h' | 'mph' | 'ft/s' | 'knots' | 'Mach' | 'c';
export type AccelUnit = 'm/s²' | 'ft/s²' | 'g' | 'km/h/s' | 'mph/s';
export type MassUnit = 'kg' | 'lb';

export const SPEED_OF_LIGHT_MS = 299_792_458;
export const SPEED_OF_SOUND_MS = 343.0; // Dry air at 20°C
export const STANDARD_GRAVITY = 9.80665;

export const DISTANCE_TO_M: Record<DistanceUnit, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1000,
  in: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mi: 1609.344,
  nmi: 1852,
};

export const TIME_TO_S: Record<TimeUnit, number> = {
  ms: 0.001,
  s: 1,
  min: 60,
  h: 3600,
  d: 86400,
  yr: 31_557_600, // Julian year (365.25 days)
};

export const VELOCITY_TO_MS: Record<VelocityUnit, number> = {
  'm/s': 1,
  'km/h': 1 / 3.6,
  mph: 0.44704,
  'ft/s': 0.3048,
  knots: 1852 / 3600,
  Mach: SPEED_OF_SOUND_MS,
  c: SPEED_OF_LIGHT_MS,
};

export const ACCEL_TO_MS2: Record<AccelUnit, number> = {
  'm/s²': 1,
  'ft/s²': 0.3048,
  g: STANDARD_GRAVITY,
  'km/h/s': 1 / 3.6,
  'mph/s': 0.44704,
};

export const MASS_TO_KG: Record<MassUnit, number> = {
  kg: 1,
  lb: 0.45359237,
};

export interface ConstantVelocityInputs {
  target: ConstantTarget;
  distance: number;
  distanceUnit: DistanceUnit;
  time: number;
  timeUnit: TimeUnit;
  velocity: number;
  velocityUnit: VelocityUnit;
}

export interface AcceleratedInputs {
  target: AccelTarget;
  vi: number;
  vf: number;
  velocityUnit: VelocityUnit;
  accel: number;
  accelUnit: AccelUnit;
  time: number;
  timeUnit: TimeUnit;
  displacement: number;
  distanceUnit: DistanceUnit;
}

export interface TripSegment {
  id: string;
  label: string;
  /** Signed displacement (+ forward, - reverse) */
  displacement: number;
  distanceUnit: DistanceUnit;
  time: number;
  timeUnit: TimeUnit;
}

export interface MotionGraphPoint {
  timeS: number;
  positionM: number;
  velocityMs: number;
}

export interface VelocitySolveSuccess {
  ok: true;
  mode: PhysicsMode;
  /** Core SI quantities */
  velocitySI: number; // Primary velocity (v or final vf or average velocity)
  initialVelocitySI: number;
  averageVelocitySI: number;
  averageSpeedSI: number;
  accelerationSI: number;
  distanceSI: number; // Net displacement (signed)
  totalPathDistanceSI: number; // Scalar total path length
  timeSI: number;
  /** Primary display outputs */
  velocityDisplay: number;
  initialVelocityDisplay: number;
  averageVelocityDisplay: number;
  averageSpeedDisplay: number;
  accelerationDisplay: number;
  distanceDisplay: number;
  totalPathDistanceDisplay: number;
  timeDisplay: number;
  /** Units used */
  velocityUnit: VelocityUnit;
  distanceUnit: DistanceUnit;
  timeUnit: TimeUnit;
  accelUnit: AccelUnit;
  /** Equivalent velocities in all supported units */
  equivalents: Array<{ unit: VelocityUnit; value: number }>;
  /** Step-by-step physics formula & substituted solution */
  formulaLatexText: string;
  stepByStep: string[];
  /** Dual kinematics chart curves (Position x(t) & Velocity v(t)) */
  graphData: MotionGraphPoint[];
  /** Optional energy/momentum when massKg > 0 */
  kineticEnergyJ: number | null;
  momentumKgMs: number | null;
}

export interface VelocitySolveError {
  ok: false;
  message: string;
}

export type VelocityResult = VelocitySolveSuccess | VelocitySolveError;

export interface PlanetaryBenchmark {
  id: string;
  name: Record<string, string>;
  escapeKms: number;
  gravityMs2: number;
  radiusKm: number;
  freefall5sMs: number;
  freefall5sDisplay: number;
}

export interface LogSpeedBenchmark {
  id: string;
  name: string;
  valueMs: number;
  logPct: number;
  color: string;
  isUser?: boolean;
}

export interface TravelModeEstimate {
  id: string;
  speedMs: number;
  timeSec: number;
  formattedTime: string;
}

export const PLANET_DATA = [
  { id: 'earth', name: { en: 'Earth', es: 'Tierra', fr: 'Terre', de: 'Erde' }, gravity: 9.80665, radiusKm: 6371 },
  { id: 'moon', name: { en: 'Moon', es: 'Luna', fr: 'Lune', de: 'Mond' }, gravity: 1.62, radiusKm: 1737.4 },
  { id: 'mars', name: { en: 'Mars', es: 'Marte', fr: 'Mars', de: 'Mars' }, gravity: 3.72076, radiusKm: 3389.5 },
  { id: 'jupiter', name: { en: 'Jupiter', es: 'Júpiter', fr: 'Jupiter', de: 'Jupiter' }, gravity: 24.79, radiusKm: 69911 },
];

export const TRAVEL_MODES = [
  { id: 'walk', speedMs: 1.4 },
  { id: 'bike', speedMs: 5.5 },
  { id: 'car', speedMs: 28.0 },
  { id: 'train', speedMs: 83.33 },
  { id: 'jet', speedMs: 250.0 },
];

const BENCHMARK_SPEEDS: Array<{ id: string; name: string; valueMs: number; color: string }> = [
  { id: 'walk', name: 'Human Walk', valueMs: 1.4, color: '#64748b' },
  { id: 'sprint', name: 'Usain Bolt Sprint', valueMs: 10.44, color: '#14b8a6' },
  { id: 'cheetah', name: 'Cheetah Sprint', valueMs: 30.0, color: '#f59e0b' },
  { id: 'f1', name: 'Formula 1 Car', valueMs: 95.0, color: '#ef4444' },
  { id: 'jet', name: 'Commercial Jet', valueMs: 250.0, color: '#3b82f6' },
  { id: 'mach1', name: 'Speed of Sound (Mach 1)', valueMs: 343.0, color: '#6366f1' },
  { id: 'iss', name: 'ISS Orbital Speed', valueMs: 7660.0, color: '#8b5cf6' },
  { id: 'light', name: 'Speed of Light (c)', valueMs: SPEED_OF_LIGHT_MS, color: '#ec4899' },
];

function cleanZero(v: number): number {
  return Math.abs(v) < 1e-12 ? 0 : v;
}

export function buildVelocityEquivalents(velocitySI: number): Array<{ unit: VelocityUnit; value: number }> {
  return (Object.keys(VELOCITY_TO_MS) as VelocityUnit[]).map((unit) => ({
    unit,
    value: cleanZero(velocitySI / VELOCITY_TO_MS[unit]),
  }));
}

function buildMotionGraph(
  viSI: number,
  aSI: number,
  tSI: number,
  steps = 24
): MotionGraphPoint[] {
  const safeT = Math.max(0, tSI);
  if (safeT <= 0) {
    return [{ timeS: 0, positionM: 0, velocityMs: Number(viSI.toFixed(4)) }];
  }
  const points: MotionGraphPoint[] = [];
  const dt = safeT / steps;
  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    const x = viSI * t + 0.5 * aSI * t * t;
    const v = viSI + aSI * t;
    points.push({
      timeS: Number(t.toFixed(3)),
      positionM: Number(x.toFixed(3)),
      velocityMs: Number(v.toFixed(3)),
    });
  }
  return points;
}

function attachEnergy(vSI: number, massKg?: number): { kineticEnergyJ: number | null; momentumKgMs: number | null } {
  if (typeof massKg === 'number' && Number.isFinite(massKg) && massKg > 0) {
    return {
      kineticEnergyJ: cleanZero(0.5 * massKg * vSI * vSI),
      momentumKgMs: cleanZero(massKg * vSI),
    };
  }
  return { kineticEnergyJ: null, momentumKgMs: null };
}

// ─────────────────────────────────────────────────────────────────────────────
// MODE 1: CONSTANT VELOCITY (v = Δd / Δt) — SUPPORTS SIGNED VECTOR MOTION
// ─────────────────────────────────────────────────────────────────────────────

export function solveConstantVelocity(inputs: ConstantVelocityInputs, massKg?: number): VelocityResult {
  const { target, distanceUnit, timeUnit, velocityUnit } = inputs;
  const dFactor = DISTANCE_TO_M[distanceUnit] || 1;
  const tFactor = TIME_TO_S[timeUnit] || 1;
  const vFactor = VELOCITY_TO_MS[velocityUnit] || 1;

  let dSI = inputs.distance * dFactor;
  let tSI = inputs.time * tFactor;
  let vSI = inputs.velocity * vFactor;

  let formulaLatexText = 'v = Δd / Δt';
  const stepByStep: string[] = [];

  if (target === 'velocity') {
    if (!Number.isFinite(dSI) || !Number.isFinite(tSI) || tSI <= 0) {
      return { ok: false, message: 'Time duration (Δt) must be strictly greater than 0.' };
    }
    vSI = dSI / tSI;
    formulaLatexText = 'v = Δd / Δt';
    stepByStep.push(`Convert inputs to SI: Δd = ${dSI.toFixed(3)} m, Δt = ${tSI.toFixed(3)} s`);
    stepByStep.push(`v = ${dSI.toFixed(3)} m / ${tSI.toFixed(3)} s = ${vSI.toFixed(4)} m/s`);
    stepByStep.push(`Converted output: ${(vSI / vFactor).toFixed(4)} ${velocityUnit}`);
  } else if (target === 'distance') {
    if (!Number.isFinite(vSI) || !Number.isFinite(tSI) || tSI < 0) {
      return { ok: false, message: 'Please enter a valid velocity and non-negative time duration.' };
    }
    dSI = vSI * tSI;
    formulaLatexText = 'Δd = v × Δt';
    stepByStep.push(`Convert inputs to SI: v = ${vSI.toFixed(4)} m/s, Δt = ${tSI.toFixed(3)} s`);
    stepByStep.push(`Δd = ${vSI.toFixed(4)} m/s × ${tSI.toFixed(3)} s = ${dSI.toFixed(3)} m`);
    stepByStep.push(`Converted output: ${(dSI / dFactor).toFixed(4)} ${distanceUnit}`);
  } else {
    if (!Number.isFinite(dSI) || !Number.isFinite(vSI) || Math.abs(vSI) < 1e-12) {
      return { ok: false, message: 'Velocity (v) must be non-zero to compute travel time.' };
    }
    tSI = dSI / vSI;
    if (tSI < 0) {
      return {
        ok: false,
        message: 'Displacement (Δd) and Velocity (v) have opposite signs, yielding negative time. Match signs for forward or reverse travel.',
      };
    }
    formulaLatexText = 'Δt = Δd / v';
    stepByStep.push(`Convert inputs to SI: Δd = ${dSI.toFixed(3)} m, v = ${vSI.toFixed(4)} m/s`);
    stepByStep.push(`Δt = ${dSI.toFixed(3)} m / ${vSI.toFixed(4)} m/s = ${tSI.toFixed(4)} s`);
    stepByStep.push(`Converted output: ${(tSI / tFactor).toFixed(4)} ${timeUnit}`);
  }

  vSI = cleanZero(vSI);
  dSI = cleanZero(dSI);
  tSI = cleanZero(tSI);
  const energy = attachEnergy(vSI, massKg);

  return {
    ok: true,
    mode: 'constant',
    velocitySI: vSI,
    initialVelocitySI: vSI,
    averageVelocitySI: vSI,
    averageSpeedSI: Math.abs(vSI),
    accelerationSI: 0,
    distanceSI: dSI,
    totalPathDistanceSI: Math.abs(dSI),
    timeSI: tSI,
    velocityDisplay: cleanZero(vSI / vFactor),
    initialVelocityDisplay: cleanZero(vSI / vFactor),
    averageVelocityDisplay: cleanZero(vSI / vFactor),
    averageSpeedDisplay: cleanZero(Math.abs(vSI) / vFactor),
    accelerationDisplay: 0,
    distanceDisplay: cleanZero(dSI / dFactor),
    totalPathDistanceDisplay: cleanZero(Math.abs(dSI) / dFactor),
    timeDisplay: cleanZero(tSI / tFactor),
    velocityUnit,
    distanceUnit,
    timeUnit,
    accelUnit: 'm/s²',
    equivalents: buildVelocityEquivalents(vSI),
    formulaLatexText,
    stepByStep,
    graphData: buildMotionGraph(vSI, 0, tSI),
    ...energy,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// MODE 2: CONSTANT ACCELERATION KINEMATICS (SUVAT)
// ─────────────────────────────────────────────────────────────────────────────

export function solveAcceleratedMotion(inputs: AcceleratedInputs, massKg?: number): VelocityResult {
  const { target, velocityUnit, accelUnit, timeUnit, distanceUnit } = inputs;
  const vFactor = VELOCITY_TO_MS[velocityUnit] || 1;
  const aFactor = ACCEL_TO_MS2[accelUnit] || 1;
  const tFactor = TIME_TO_S[timeUnit] || 1;
  const dFactor = DISTANCE_TO_M[distanceUnit] || 1;

  let viSI = inputs.vi * vFactor;
  let vfSI = inputs.vf * vFactor;
  let aSI = inputs.accel * aFactor;
  let tSI = inputs.time * tFactor;
  let dSI = inputs.displacement * dFactor;

  let formulaLatexText = 'v = v₀ + a·t';
  const stepByStep: string[] = [];

  if (target === 'vf') {
    if (!Number.isFinite(viSI) || !Number.isFinite(aSI) || !Number.isFinite(tSI) || tSI < 0) {
      return { ok: false, message: 'Enter valid v₀, acceleration a, and non-negative time t.' };
    }
    vfSI = viSI + aSI * tSI;
    dSI = viSI * tSI + 0.5 * aSI * tSI * tSI;
    formulaLatexText = 'v = v₀ + a·t  |  Δx = v₀t + ½at²';
    stepByStep.push(`SI Inputs: v₀ = ${viSI.toFixed(3)} m/s, a = ${aSI.toFixed(3)} m/s², t = ${tSI.toFixed(3)} s`);
    stepByStep.push(`v = ${viSI.toFixed(3)} + (${aSI.toFixed(3)} × ${tSI.toFixed(3)}) = ${vfSI.toFixed(4)} m/s`);
    stepByStep.push(`Displacement Δx = v₀t + ½at² = ${dSI.toFixed(3)} m`);
  } else if (target === 'vi') {
    if (!Number.isFinite(vfSI) || !Number.isFinite(aSI) || !Number.isFinite(tSI) || tSI < 0) {
      return { ok: false, message: 'Enter valid final velocity v, acceleration a, and non-negative time t.' };
    }
    viSI = vfSI - aSI * tSI;
    dSI = viSI * tSI + 0.5 * aSI * tSI * tSI;
    formulaLatexText = 'v₀ = v − a·t  |  Δx = ½(v₀ + v)t';
    stepByStep.push(`SI Inputs: v = ${vfSI.toFixed(3)} m/s, a = ${aSI.toFixed(3)} m/s², t = ${tSI.toFixed(3)} s`);
    stepByStep.push(`v₀ = ${vfSI.toFixed(3)} − (${aSI.toFixed(3)} × ${tSI.toFixed(3)}) = ${viSI.toFixed(4)} m/s`);
    stepByStep.push(`Displacement Δx = ${dSI.toFixed(3)} m`);
  } else if (target === 'a') {
    if (!Number.isFinite(viSI) || !Number.isFinite(vfSI) || !Number.isFinite(tSI) || tSI <= 0) {
      return { ok: false, message: 'Time duration (t) must be greater than 0 to compute acceleration.' };
    }
    aSI = (vfSI - viSI) / tSI;
    dSI = 0.5 * (viSI + vfSI) * tSI;
    formulaLatexText = 'a = (v − v₀) / t';
    stepByStep.push(`SI Inputs: v₀ = ${viSI.toFixed(3)} m/s, v = ${vfSI.toFixed(3)} m/s, t = ${tSI.toFixed(3)} s`);
    stepByStep.push(`a = (${vfSI.toFixed(3)} − ${viSI.toFixed(3)}) / ${tSI.toFixed(3)} = ${aSI.toFixed(4)} m/s² (${(aSI / STANDARD_GRAVITY).toFixed(3)} g)`);
    stepByStep.push(`Displacement Δx = ${dSI.toFixed(3)} m`);
  } else if (target === 't') {
    if (!Number.isFinite(viSI) || !Number.isFinite(vfSI) || !Number.isFinite(aSI) || Math.abs(aSI) < 1e-12) {
      return { ok: false, message: 'Acceleration (a) must be non-zero to solve for time t = (v − v₀) / a.' };
    }
    tSI = (vfSI - viSI) / aSI;
    if (tSI < 0) {
      return {
        ok: false,
        message: 'Velocity change (v − v₀) and acceleration (a) have opposite signs, yielding negative time. Flip the sign of a for deceleration.',
      };
    }
    dSI = 0.5 * (viSI + vfSI) * tSI;
    formulaLatexText = 't = (v − v₀) / a';
    stepByStep.push(`SI Inputs: v₀ = ${viSI.toFixed(3)} m/s, v = ${vfSI.toFixed(3)} m/s, a = ${aSI.toFixed(3)} m/s²`);
    stepByStep.push(`t = (${vfSI.toFixed(3)} − ${viSI.toFixed(3)}) / ${aSI.toFixed(3)} = ${tSI.toFixed(4)} s`);
    stepByStep.push(`Displacement Δx = ${dSI.toFixed(3)} m`);
  } else {
    // vf-no-time: v² = v₀² + 2·a·Δx
    if (!Number.isFinite(viSI) || !Number.isFinite(aSI) || !Number.isFinite(dSI)) {
      return { ok: false, message: 'Enter valid v₀, acceleration a, and displacement Δx.' };
    }
    const disc = viSI * viSI + 2 * aSI * dSI;
    if (disc < -1e-9) {
      return {
        ok: false,
        message: 'No real final velocity exists (v₀² + 2aΔx < 0): the object stops before reaching that displacement.',
      };
    }
    const mag = Math.sqrt(Math.max(0, disc));
    if (Math.abs(aSI) < 1e-12) {
      vfSI = viSI;
      tSI = Math.abs(viSI) > 1e-12 ? Math.max(0, dSI / viSI) : 0;
    } else {
      // Pick the sign of vf that yields a non-negative forward time t = (vf - vi)/a
      const tPos = (mag - viSI) / aSI;
      const tNeg = (-mag - viSI) / aSI;
      if (tPos >= -1e-9 && (tNeg < -1e-9 || tPos <= tNeg)) {
        vfSI = mag;
        tSI = Math.max(0, tPos);
      } else if (tNeg >= -1e-9) {
        vfSI = -mag;
        tSI = Math.max(0, tNeg);
      } else {
        return {
          ok: false,
          message: 'Displacement Δx cannot be reached in forward time (t ≥ 0) with these v₀ and a signs.',
        };
      }
    }
    formulaLatexText = 'v = √(v₀² + 2·a·Δx)';
    stepByStep.push(`SI Inputs: v₀ = ${viSI.toFixed(3)} m/s, a = ${aSI.toFixed(3)} m/s², Δx = ${dSI.toFixed(3)} m`);
    stepByStep.push(`v² = ${viSI.toFixed(3)}² + 2(${aSI.toFixed(3)})(${dSI.toFixed(3)}) = ${Math.max(0, disc).toFixed(4)}`);
    stepByStep.push(`v = ${vfSI.toFixed(4)} m/s  |  Elapsed Time t = ${tSI.toFixed(4)} s`);
  }

  // Exact scalar path length (accounts for reversal if object changes direction mid-interval!)
  let totalPathDistanceSI = Math.abs(dSI);
  if (Math.abs(aSI) > 1e-12 && viSI * vfSI < 0 && tSI > 0) {
    const tZero = -viSI / aSI;
    if (tZero > 0 && tZero < tSI) {
      const d1 = viSI * tZero + 0.5 * aSI * tZero * tZero;
      const d2 = dSI - d1;
      totalPathDistanceSI = Math.abs(d1) + Math.abs(d2);
    }
  }

  const avgVelSI = tSI > 0 ? dSI / tSI : 0.5 * (viSI + vfSI);
  const avgSpdSI = tSI > 0 ? totalPathDistanceSI / tSI : Math.abs(avgVelSI);
  const energy = attachEnergy(vfSI, massKg);

  return {
    ok: true,
    mode: 'accelerated',
    velocitySI: cleanZero(vfSI),
    initialVelocitySI: cleanZero(viSI),
    averageVelocitySI: cleanZero(avgVelSI),
    averageSpeedSI: cleanZero(avgSpdSI),
    accelerationSI: cleanZero(aSI),
    distanceSI: cleanZero(dSI),
    totalPathDistanceSI: cleanZero(totalPathDistanceSI),
    timeSI: cleanZero(tSI),
    velocityDisplay: cleanZero(vfSI / vFactor),
    initialVelocityDisplay: cleanZero(viSI / vFactor),
    averageVelocityDisplay: cleanZero(avgVelSI / vFactor),
    averageSpeedDisplay: cleanZero(avgSpdSI / vFactor),
    accelerationDisplay: cleanZero(aSI / aFactor),
    distanceDisplay: cleanZero(dSI / dFactor),
    totalPathDistanceDisplay: cleanZero(totalPathDistanceSI / dFactor),
    timeDisplay: cleanZero(tSI / tFactor),
    velocityUnit,
    distanceUnit,
    timeUnit,
    accelUnit,
    equivalents: buildVelocityEquivalents(vfSI),
    formulaLatexText,
    stepByStep,
    graphData: buildMotionGraph(viSI, aSI, tSI),
    ...energy,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// MODE 3: MULTI-LEG AVERAGE VELOCITY vs. AVERAGE SPEED
// ─────────────────────────────────────────────────────────────────────────────

export function solveMultiLegVelocity(
  segments: TripSegment[],
  outputVelocityUnit: VelocityUnit,
  outputDistanceUnit: DistanceUnit,
  outputTimeUnit: TimeUnit,
  massKg?: number
): VelocityResult {
  if (!segments.length) {
    return { ok: false, message: 'Add at least one trip segment.' };
  }

  let totalTimeSI = 0;
  let netDispSI = 0;
  let totalPathSI = 0;
  const graphData: MotionGraphPoint[] = [{ timeS: 0, positionM: 0, velocityMs: 0 }];

  for (const seg of segments) {
    const dM = seg.displacement * (DISTANCE_TO_M[seg.distanceUnit] || 1);
    const tS = seg.time * (TIME_TO_S[seg.timeUnit] || 1);
    if (!Number.isFinite(dM) || !Number.isFinite(tS) || tS <= 0) {
      return { ok: false, message: `Segment "${seg.label || 'Leg'}" must have a positive time duration.` };
    }
    const segV = dM / tS;
    if (graphData.length === 1) {
      graphData[0].velocityMs = Number(segV.toFixed(3));
    }
    totalTimeSI += tS;
    netDispSI += dM;
    totalPathSI += Math.abs(dM);
    graphData.push({
      timeS: Number(totalTimeSI.toFixed(3)),
      positionM: Number(netDispSI.toFixed(3)),
      velocityMs: Number(segV.toFixed(3)),
    });
  }

  const avgVelSI = netDispSI / totalTimeSI;
  const avgSpdSI = totalPathSI / totalTimeSI;
  const vFactor = VELOCITY_TO_MS[outputVelocityUnit] || 1;
  const dFactor = DISTANCE_TO_M[outputDistanceUnit] || 1;
  const tFactor = TIME_TO_S[outputTimeUnit] || 1;
  const energy = attachEnergy(avgSpdSI, massKg);

  return {
    ok: true,
    mode: 'multileg',
    velocitySI: cleanZero(avgVelSI),
    initialVelocitySI: graphData[0]?.velocityMs ?? 0,
    averageVelocitySI: cleanZero(avgVelSI),
    averageSpeedSI: cleanZero(avgSpdSI),
    accelerationSI: 0,
    distanceSI: cleanZero(netDispSI),
    totalPathDistanceSI: cleanZero(totalPathSI),
    timeSI: cleanZero(totalTimeSI),
    velocityDisplay: cleanZero(avgVelSI / vFactor),
    initialVelocityDisplay: cleanZero((graphData[0]?.velocityMs ?? 0) / vFactor),
    averageVelocityDisplay: cleanZero(avgVelSI / vFactor),
    averageSpeedDisplay: cleanZero(avgSpdSI / vFactor),
    accelerationDisplay: 0,
    distanceDisplay: cleanZero(netDispSI / dFactor),
    totalPathDistanceDisplay: cleanZero(totalPathSI / dFactor),
    timeDisplay: cleanZero(totalTimeSI / tFactor),
    velocityUnit: outputVelocityUnit,
    distanceUnit: outputDistanceUnit,
    timeUnit: outputTimeUnit,
    accelUnit: 'm/s²',
    equivalents: buildVelocityEquivalents(avgSpdSI),
    formulaLatexText: 'v_avg = ΣΔd / ΣΔt  |  s_avg = Σ|Δd| / ΣΔt',
    stepByStep: [
      `Total Path Distance Σ|Δd| = ${totalPathSI.toFixed(2)} m`,
      `Net Displacement ΣΔd = ${netDispSI.toFixed(2)} m`,
      `Total Time ΣΔt = ${totalTimeSI.toFixed(2)} s`,
      `Average Speed = ${avgSpdSI.toFixed(4)} m/s (${(avgSpdSI / vFactor).toFixed(3)} ${outputVelocityUnit})`,
      `Average Velocity (vector) = ${avgVelSI.toFixed(4)} m/s (${(avgVelSI / vFactor).toFixed(3)} ${outputVelocityUnit})`,
    ],
    graphData,
    ...energy,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// FIXED PLANETARY FREEFALL, TRUE LOG10 SPEED SCALE & TRAVEL ESTIMATOR
// ─────────────────────────────────────────────────────────────────────────────

export function computePlanetaryBenchmarks(velocityUnit: VelocityUnit): PlanetaryBenchmark[] {
  const vFactor = VELOCITY_TO_MS[velocityUnit] || 1;
  return PLANET_DATA.map((p) => {
    const escapeKms = Math.sqrt(2 * p.gravity * p.radiusKm * 1000) / 1000;
    const freefall5sMs = p.gravity * 5;
    // FIXED: Divide by VELOCITY_TO_MS[unit] to convert m/s -> target unit!
    const freefall5sDisplay = freefall5sMs / vFactor;
    return {
      id: p.id,
      name: p.name,
      escapeKms,
      gravityMs2: p.gravity,
      radiusKm: p.radiusKm,
      freefall5sMs,
      freefall5sDisplay,
    };
  });
}

const LOG_MIN = Math.log10(0.1); // -1
const LOG_MAX = Math.log10(SPEED_OF_LIGHT_MS); // ~8.4768

export function computeLogScalePercent(speedMs: number): number {
  const abs = Math.abs(speedMs);
  if (abs <= 0.1) return 2;
  const pct = ((Math.log10(abs) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;
  return Number(Math.max(2, Math.min(100, pct)).toFixed(2));
}

export function buildLogSpeedScale(userSpeedMs: number, userLabel = 'Your Speed'): LogSpeedBenchmark[] {
  const items: LogSpeedBenchmark[] = BENCHMARK_SPEEDS.map((b) => ({
    ...b,
    logPct: computeLogScalePercent(b.valueMs),
  }));
  if (Number.isFinite(userSpeedMs) && Math.abs(userSpeedMs) > 0) {
    items.push({
      id: 'user',
      name: userLabel,
      valueMs: Math.abs(userSpeedMs),
      logPct: computeLogScalePercent(userSpeedMs),
      color: '#518231',
      isUser: true,
    });
  }
  return items.sort((a, b) => a.valueMs - b.valueMs);
}

export function computeTravelEstimates(totalDistanceMeters: number): TravelModeEstimate[] {
  const d = Math.abs(totalDistanceMeters);
  return TRAVEL_MODES.map((m) => {
    const timeSec = d / m.speedMs;
    let formattedTime: string;
    if (timeSec < 60) formattedTime = `${timeSec.toFixed(1)} s`;
    else if (timeSec < 3600) formattedTime = `${(timeSec / 60).toFixed(1)} min`;
    else if (timeSec < 86400) formattedTime = `${(timeSec / 3600).toFixed(2)} h`;
    else formattedTime = `${(timeSec / 86400).toFixed(2)} d`;
    return { id: m.id, speedMs: m.speedMs, timeSec, formattedTime };
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// FULL-UNIT URL SERIALIZATION / HYDRATION & CSV EXPORT
// ─────────────────────────────────────────────────────────────────────────────

export interface HydratedVelocityParams {
  mode?: PhysicsMode;
  target?: ConstantTarget;
  d?: number;
  du?: DistanceUnit;
  t?: number;
  tu?: TimeUnit;
  v?: number;
  vu?: VelocityUnit;
}

export function parseVelocityQueryParams(search: string): HydratedVelocityParams {
  const p = new URLSearchParams(search);
  const out: HydratedVelocityParams = {};
  const m = p.get('mode');
  if (m === 'constant' || m === 'accelerated' || m === 'multileg') out.mode = m;
  else if (m === 'velocity' || m === 'distance' || m === 'time') {
    out.mode = 'constant';
    out.target = m;
  }
  const tgt = p.get('target');
  if (tgt === 'velocity' || tgt === 'distance' || tgt === 'time') out.target = tgt;

  const dRaw = p.get('d') ?? p.get('distance');
  if (dRaw !== null && dRaw.trim() !== '' && Number.isFinite(Number(dRaw))) out.d = Number(dRaw);

  const tRaw = p.get('t') ?? p.get('time');
  if (tRaw !== null && tRaw.trim() !== '' && Number.isFinite(Number(tRaw))) out.t = Number(tRaw);

  const vRaw = p.get('v') ?? p.get('velocity');
  if (vRaw !== null && vRaw.trim() !== '' && Number.isFinite(Number(vRaw))) out.v = Number(vRaw);

  const du = p.get('du') as DistanceUnit | null;
  if (du && du in DISTANCE_TO_M) out.du = du;

  const tu = p.get('tu') as TimeUnit | null;
  if (tu && tu in TIME_TO_S) out.tu = tu;

  const vu = p.get('vu') as VelocityUnit | null;
  if (vu && vu in VELOCITY_TO_MS) out.vu = vu;

  return out;
}

export function generateVelocityCsv(res: VelocitySolveSuccess): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines: string[] = [
    ['Metric', 'Display Value', 'SI Value'].map(esc).join(','),
    ['Mode', res.mode, res.formulaLatexText].map(esc).join(','),
    ['Velocity', `${res.velocityDisplay.toFixed(4)} ${res.velocityUnit}`, `${res.velocitySI.toFixed(4)} m/s`].map(esc).join(','),
    ['Initial Velocity', `${res.initialVelocityDisplay.toFixed(4)} ${res.velocityUnit}`, `${res.initialVelocitySI.toFixed(4)} m/s`].map(esc).join(','),
    ['Acceleration', `${res.accelerationDisplay.toFixed(4)} ${res.accelUnit}`, `${res.accelerationSI.toFixed(4)} m/s²`].map(esc).join(','),
    ['Net Displacement', `${res.distanceDisplay.toFixed(4)} ${res.distanceUnit}`, `${res.distanceSI.toFixed(4)} m`].map(esc).join(','),
    ['Time Duration', `${res.timeDisplay.toFixed(4)} ${res.timeUnit}`, `${res.timeSI.toFixed(4)} s`].map(esc).join(','),
  ];
  if (res.kineticEnergyJ !== null) {
    lines.push(['Kinetic Energy', `${(res.kineticEnergyJ / 1000).toFixed(4)} kJ`, `${res.kineticEnergyJ.toFixed(2)} J`].map(esc).join(','));
  }
  lines.push('');
  lines.push(['Time (s)', 'Position (m)', 'Velocity (m/s)'].map(esc).join(','));
  for (const pt of res.graphData) {
    lines.push([pt.timeS, pt.positionM, pt.velocityMs].map(esc).join(','));
  }
  return lines.join('\n');
}
