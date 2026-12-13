export type BmiGender = 'male' | 'female';
export type BmiStandard = 'who' | 'asian';
export type BmiTone = 'sky' | 'emerald' | 'amber' | 'rose' | 'slate';

export type BmiCategoryCode =
  | 'severe_thinness'
  | 'moderate_thinness'
  | 'mild_thinness'
  | 'normal'
  | 'overweight'
  | 'obese_1'
  | 'obese_2'
  | 'obese_3'
  | 'pediatric_underweight'
  | 'pediatric_healthy'
  | 'pediatric_overweight'
  | 'pediatric_obese'
  | 'invalid';

export type WhtrStatusCode = 'whtr_low' | 'whtr_healthy' | 'whtr_increased' | 'whtr_high';

export interface PediatricLmsRow {
  L: number;
  M: number;
  S: number;
}

export interface PediatricMetrics {
  ageYears: number;
  zScore: number;
  percentile: number;
  p5Bmi: number;
  p50Bmi: number;
  p85Bmi: number;
  p95Bmi: number;
}

export interface WhtrMetrics {
  ratio: number;
  status: WhtrStatusCode;
  tone: BmiTone;
  maxHealthyWaistCm: number;
}

export interface ClinicalBmiReport {
  valid: boolean;
  isPediatric: boolean;
  standard: BmiStandard;
  bmi: number;
  newBmi: number; // Oxford / Trefethen stature-adjusted BMI: 1.3 * kg / m^2.5
  bmiPrime: number; // BMI / 25 (WHO) or BMI / 23 (Asian)
  ponderalIndex: number; // kg / m^3
  bodyFatPercentage: number | null; // Deurenberg clinical estimate
  categoryCode: BmiCategoryCode;
  legacyCategory: 'Underweight' | 'Normal weight' | 'Overweight' | 'Obesity' | 'Invalid input';
  tone: BmiTone;
  healthyWeightRangeKg: { min: number; max: number };
  healthyBmiRange: { min: number; max: number };
  /** Positive = kg to gain to enter healthy range; Negative = kg to lose; 0 = already healthy */
  weightDeltaKg: number;
  pediatric: PediatricMetrics | null;
  whtr: WhtrMetrics | null;
}

// Exact NIST / SI Constants (1959 International Yard and Pound Agreement)
export const KG_PER_LB = 0.45359237;
export const CM_PER_INCH = 2.54;

export function kgToLbs(kg: number): number {
  return kg / KG_PER_LB;
}

export function lbsToKg(lbs: number): number {
  return lbs * KG_PER_LB;
}

export function cmToInches(cm: number): number {
  return cm / CM_PER_INCH;
}

export function inchesToCm(inches: number): number {
  return inches * CM_PER_INCH;
}

/**
 * Converts cm -> { feet, inches } with exact carry handling so 182.8 cm yields 6 ft 0 in (never 5 ft 12 in).
 */
export function cmToFeetInches(cm: number, inchDecimals = 1): { feet: number; inches: number } {
  if (!Number.isFinite(cm) || cm <= 0) return { feet: 0, inches: 0 };
  const totalInches = cm / CM_PER_INCH;
  const factor = Math.pow(10, inchDecimals);
  let feet = Math.floor(totalInches / 12);
  let inches = Math.round((totalInches - feet * 12) * factor) / factor;
  if (inches >= 12) {
    feet += Math.floor(inches / 12);
    inches = Math.round((inches % 12) * factor) / factor;
  }
  return { feet, inches };
}

export function feetInchesToCm(feet: number, inches: number): number {
  const safeFeet = Number.isFinite(feet) ? feet : 0;
  const safeInches = Number.isFinite(inches) ? inches : 0;
  return (safeFeet * 12 + safeInches) * CM_PER_INCH;
}

/**
 * Official CDC 2000 BMI-for-Age LMS Parameters (bmiagerev.csv, exact integer years 2–20).
 * Verified directly from CDC public-domain growth chart reference data (ages 24 to 240 months).
 */
export const CDC_LMS_BOYS: Record<number, PediatricLmsRow> = {
  2: { L: -2.011181, M: 16.57503, S: 0.080592 },
  3: { L: -1.43131, M: 16.01953, S: 0.072812 },
  4: { L: -1.684301, M: 15.64061, S: 0.07181 },
  5: { L: -2.578974, M: 15.42459, S: 0.075757 },
  6: { L: -3.197299, M: 15.38172, S: 0.082709 },
  7: { L: -3.32503, M: 15.50462, S: 0.091727 },
  8: { L: -3.191108, M: 15.76872, S: 0.101675 },
  9: { L: -2.980156, M: 16.14915, S: 0.111338 },
  10: { L: -2.773692, M: 16.62461, S: 0.119794 },
  11: { L: -2.597216, M: 17.17654, S: 0.126496 },
  12: { L: -2.452849, M: 17.78813, S: 0.131233 },
  13: { L: -2.334003, M: 18.44377, S: 0.13406 },
  14: { L: -2.231427, M: 19.12864, S: 0.135232 },
  15: { L: -2.136253, M: 19.82839, S: 0.135134 },
  16: { L: -2.042882, M: 20.52866, S: 0.134245 },
  17: { L: -1.952703, M: 21.21443, S: 0.133102 },
  18: { L: -1.877247, M: 21.86945, S: 0.132303 },
  19: { L: -1.835897, M: 22.47664, S: 0.132525 },
  20: { L: -1.84233, M: 23.02029, S: 0.134539 },
};

export const CDC_LMS_GIRLS: Record<number, PediatricLmsRow> = {
  2: { L: -0.986609, M: 16.4234, S: 0.085452 },
  3: { L: -2.050063, M: 15.72225, S: 0.078741 },
  4: { L: -2.990551, M: 15.31012, S: 0.078596 },
  5: { L: -3.347063, M: 15.15366, S: 0.08398 },
  6: { L: -3.235772, M: 15.21066, S: 0.093356 },
  7: { L: -2.939559, M: 15.44087, S: 0.104829 },
  8: { L: -2.629268, M: 15.80921, S: 0.116677 },
  9: { L: -2.370339, M: 16.28447, S: 0.127592 },
  10: { L: -2.177938, M: 16.838, S: 0.136721 },
  11: { L: -2.04936, M: 17.44313, S: 0.143629 },
  12: { L: -1.97744, M: 18.07494, S: 0.148217 },
  13: { L: -1.954975, M: 18.7102, S: 0.150645 },
  14: { L: -1.975418, M: 19.3275, S: 0.151261 },
  15: { L: -2.031902, M: 19.90743, S: 0.15056 },
  16: { L: -2.115293, M: 20.43272, S: 0.149154 },
  17: { L: -2.21171, M: 20.88841, S: 0.147769 },
  18: { L: -2.300506, M: 21.26165, S: 0.147259 },
  19: { L: -2.354561, M: 21.54127, S: 0.148613 },
  20: { L: -2.344958, M: 21.717, S: 0.152975 },
};

// Standard normal CDF via Abramowitz & Stegun 7.1.26 (max error < 1.5e-7)
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const poly =
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t);
  return sign * (1 - poly * Math.exp(-ax * ax));
}

export function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

function getInterpolatedLms(ageYears: number, gender: BmiGender): PediatricLmsRow {
  const table = gender === 'male' ? CDC_LMS_BOYS : CDC_LMS_GIRLS;
  const clamped = Math.max(2, Math.min(20, ageYears));
  const lo = Math.floor(clamped);
  const hi = Math.min(20, Math.ceil(clamped));
  const rowLo = table[lo];
  const rowHi = table[hi];
  if (lo === hi || !rowHi) return rowLo;
  const frac = clamped - lo;
  return {
    L: rowLo.L + (rowHi.L - rowLo.L) * frac,
    M: rowLo.M + (rowHi.M - rowLo.M) * frac,
    S: rowLo.S + (rowHi.S - rowLo.S) * frac,
  };
}

function bmiFromLmsZ(lms: PediatricLmsRow, z: number): number {
  if (Math.abs(lms.L) < 1e-6) {
    return lms.M * Math.exp(lms.S * z);
  }
  const inner = 1 + lms.L * lms.S * z;
  if (inner <= 0.05) return lms.M * Math.exp(lms.S * z);
  return lms.M * Math.pow(inner, 1 / lms.L);
}

export function evaluatePediatricBmi(
  bmi: number,
  ageYears: number,
  gender: BmiGender
): PediatricMetrics {
  const lms = getInterpolatedLms(ageYears, gender);
  const zScore =
    Math.abs(lms.L) < 1e-6
      ? Math.log(bmi / lms.M) / lms.S
      : (Math.pow(bmi / lms.M, lms.L) - 1) / (lms.L * lms.S);

  const percentile = Math.max(0.1, Math.min(99.9, normalCdf(zScore) * 100));
  const p5Bmi = bmiFromLmsZ(lms, -1.6448536);
  const p50Bmi = lms.M;
  const p85Bmi = bmiFromLmsZ(lms, 1.0364334);
  const p95Bmi = bmiFromLmsZ(lms, 1.6448536);

  return {
    ageYears: Math.max(2, Math.min(19.9, ageYears)),
    zScore,
    percentile,
    p5Bmi,
    p50Bmi,
    p85Bmi,
    p95Bmi,
  };
}

export function evaluateWhtr(waistCm: number, heightCm: number): WhtrMetrics | null {
  if (!Number.isFinite(waistCm) || !Number.isFinite(heightCm) || waistCm <= 0 || heightCm <= 0) {
    return null;
  }
  const ratio = waistCm / heightCm;
  let status: WhtrStatusCode = 'whtr_healthy';
  let tone: BmiTone = 'emerald';
  if (ratio < 0.4) {
    status = 'whtr_low';
    tone = 'sky';
  } else if (ratio < 0.5) {
    status = 'whtr_healthy';
    tone = 'emerald';
  } else if (ratio < 0.6) {
    status = 'whtr_increased';
    tone = 'amber';
  } else {
    status = 'whtr_high';
    tone = 'rose';
  }
  return {
    ratio,
    status,
    tone,
    maxHealthyWaistCm: heightCm * 0.5,
  };
}

export function computeClinicalBmi(params: {
  weightKg: number;
  heightCm: number;
  age?: number;
  gender?: BmiGender;
  standard?: BmiStandard;
  waistCm?: number;
}): ClinicalBmiReport {
  const { weightKg, heightCm, age, gender = 'male', standard = 'who', waistCm } = params;
  const heightM = heightCm / 100;

  if (
    !Number.isFinite(weightKg) ||
    !Number.isFinite(heightCm) ||
    weightKg <= 0 ||
    heightCm <= 0 ||
    heightCm < 40 ||
    heightCm > 280
  ) {
    return {
      valid: false,
      isPediatric: false,
      standard,
      bmi: 0,
      newBmi: 0,
      bmiPrime: 0,
      ponderalIndex: 0,
      bodyFatPercentage: null,
      categoryCode: 'invalid',
      legacyCategory: 'Invalid input',
      tone: 'slate',
      healthyWeightRangeKg: { min: 0, max: 0 },
      healthyBmiRange: { min: 18.5, max: 24.9 },
      weightDeltaKg: 0,
      pediatric: null,
      whtr: null,
    };
  }

  const bmi = weightKg / (heightM * heightM);
  const newBmi = (1.3 * weightKg) / Math.pow(heightM, 2.5);
  const ponderalIndex = weightKg / (heightM * heightM * heightM);

  const isPediatric = typeof age === 'number' && Number.isFinite(age) && age >= 2 && age < 20;

  let bodyFatPercentage: number | null = null;
  if (typeof age === 'number' && Number.isFinite(age) && age >= 2 && age <= 120) {
    const isMale = gender === 'male' ? 1 : 0;
    const rawBf =
      age < 15
        ? 1.51 * bmi - 0.7 * age - 3.6 * isMale + 1.4
        : 1.2 * bmi + 0.23 * age - 10.8 * isMale - 5.4;
    bodyFatPercentage = Math.max(3, Math.min(75, rawBf));
  }

  const whtr = typeof waistCm === 'number' && waistCm > 20 ? evaluateWhtr(waistCm, heightCm) : null;

  if (isPediatric && typeof age === 'number') {
    const ped = evaluatePediatricBmi(bmi, age, gender);
    let categoryCode: BmiCategoryCode;
    let legacyCategory: ClinicalBmiReport['legacyCategory'];
    let tone: BmiTone;

    if (ped.percentile < 5) {
      categoryCode = 'pediatric_underweight';
      legacyCategory = 'Underweight';
      tone = 'sky';
    } else if (ped.percentile < 85) {
      categoryCode = 'pediatric_healthy';
      legacyCategory = 'Normal weight';
      tone = 'emerald';
    } else if (ped.percentile < 95) {
      categoryCode = 'pediatric_overweight';
      legacyCategory = 'Overweight';
      tone = 'amber';
    } else {
      categoryCode = 'pediatric_obese';
      legacyCategory = 'Obesity';
      tone = 'rose';
    }

    const healthyMinKg = ped.p5Bmi * heightM * heightM;
    const healthyMaxKg = ped.p85Bmi * heightM * heightM;
    let weightDeltaKg = 0;
    if (weightKg < healthyMinKg) weightDeltaKg = healthyMinKg - weightKg;
    else if (weightKg > healthyMaxKg) weightDeltaKg = healthyMaxKg - weightKg;

    return {
      valid: true,
      isPediatric: true,
      standard,
      bmi,
      newBmi,
      bmiPrime: bmi / ped.p85Bmi,
      ponderalIndex,
      bodyFatPercentage,
      categoryCode,
      legacyCategory,
      tone,
      healthyWeightRangeKg: { min: healthyMinKg, max: healthyMaxKg },
      healthyBmiRange: { min: ped.p5Bmi, max: ped.p85Bmi },
      weightDeltaKg,
      pediatric: ped,
      whtr,
    };
  }

  // Adult WHO Global vs. WHO Asian-Pacific / ADA cutoffs
  const upperHealthyBmi = standard === 'asian' ? 22.9 : 24.9;
  const overweightCut = standard === 'asian' ? 23.0 : 25.0;
  const obese1Cut = standard === 'asian' ? 27.5 : 30.0;
  const obese2Cut = standard === 'asian' ? 32.5 : 35.0;
  const obese3Cut = standard === 'asian' ? 37.5 : 40.0;

  let categoryCode: BmiCategoryCode;
  let legacyCategory: ClinicalBmiReport['legacyCategory'];
  let tone: BmiTone;

  if (bmi < 16.0) {
    categoryCode = 'severe_thinness';
    legacyCategory = 'Underweight';
    tone = 'sky';
  } else if (bmi < 17.0) {
    categoryCode = 'moderate_thinness';
    legacyCategory = 'Underweight';
    tone = 'sky';
  } else if (bmi < 18.5) {
    categoryCode = 'mild_thinness';
    legacyCategory = 'Underweight';
    tone = 'sky';
  } else if (bmi < overweightCut) {
    categoryCode = 'normal';
    legacyCategory = 'Normal weight';
    tone = 'emerald';
  } else if (bmi < obese1Cut) {
    categoryCode = 'overweight';
    legacyCategory = 'Overweight';
    tone = 'amber';
  } else if (bmi < obese2Cut) {
    categoryCode = 'obese_1';
    legacyCategory = 'Obesity';
    tone = 'rose';
  } else if (bmi < obese3Cut) {
    categoryCode = 'obese_2';
    legacyCategory = 'Obesity';
    tone = 'rose';
  } else {
    categoryCode = 'obese_3';
    legacyCategory = 'Obesity';
    tone = 'rose';
  }

  const healthyMinKg = 18.5 * heightM * heightM;
  const healthyMaxKg = upperHealthyBmi * heightM * heightM;
  let weightDeltaKg = 0;
  if (weightKg < healthyMinKg) weightDeltaKg = healthyMinKg - weightKg;
  else if (weightKg > healthyMaxKg) weightDeltaKg = healthyMaxKg - weightKg;

  return {
    valid: true,
    isPediatric: false,
    standard,
    bmi,
    newBmi,
    bmiPrime: bmi / overweightCut,
    ponderalIndex,
    bodyFatPercentage,
    categoryCode,
    legacyCategory,
    tone,
    healthyWeightRangeKg: { min: healthyMinKg, max: healthyMaxKg },
    healthyBmiRange: { min: 18.5, max: upperHealthyBmi },
    weightDeltaKg,
    pediatric: null,
    whtr,
  };
}
