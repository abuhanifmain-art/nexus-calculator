export type HeightUnitSystem = 'metric' | 'imperial';
export type Sex = 'male' | 'female';
export type HeightTab = 'converter' | 'predictor' | 'compare' | 'percentile' | 'bmi';
export type PredictionMethod = 'khamis_roche' | 'mid_parental' | 'toddler_2x';

export interface FtIn {
  feet: number;
  inches: number;
}

export interface ConvertedHeight {
  cm: number;
  meters: number;
  mm: number;
  totalInches: number;
  feet: number;
  inches: number;
  fractionalFeet: number;
  fractionalWholeInches: number;
  fractionalNum: number;
  fractionalDen: number;
  fractionalDisplay: string;
}

export interface KhamisRocheRow {
  age: number;
  b0: number;
  bStat: number;
  bWt: number;
  bMid: number;
}

export interface ChildPredictionResult {
  method: PredictionMethod;
  predictedCm: number;
  predictedFtIn: FtIn;
  lowCm: number;
  highCm: number;
  lowFtIn: FtIn;
  highFtIn: FtIn;
  marginCm: number;
  midParentalCm: number;
  midParentalTargetCm: number;
  pctAdultAchieved: number | null;
}

export interface RegionalHeightSpec {
  id: string;
  mMean: number;
  mSd: number;
  fMean: number;
  fSd: number;
}

export interface PercentileResult {
  heightCm: number;
  meanCm: number;
  sdCm: number;
  zScore: number;
  percentile: number;
  oneInN: number;
  tallerSide: 'taller' | 'shorter' | 'average';
  classKey: 'veryShort' | 'belowAvg' | 'average' | 'aboveAvg' | 'veryTall';
}

export interface CompareSubject {
  id: string;
  name: string;
  heightCm: number;
  color: string;
}

export interface BmiHeightResult {
  heightCm: number;
  weightKg: number;
  bmi: number;
  ponderalIndex: number;
  minHealthyKg: number;
  maxHealthyKg: number;
  categoryKey: 'underweight' | 'normal' | 'overweight' | 'obesity';
}

export const REGIONAL_HEIGHT_DATA: RegionalHeightSpec[] = [
  { id: 'global', mMean: 171.0, mSd: 7.0, fMean: 159.0, fSd: 6.5 },
  { id: 'us', mMean: 175.3, mSd: 7.4, fMean: 161.8, fSd: 6.9 },
  { id: 'uk', mMean: 177.5, mSd: 7.2, fMean: 163.5, fSd: 6.7 },
  { id: 'canada', mMean: 178.1, mSd: 7.2, fMean: 163.9, fSd: 6.6 },
  { id: 'germany', mMean: 180.0, mSd: 7.1, fMean: 166.0, fSd: 6.5 },
  { id: 'france', mMean: 178.6, mSd: 7.0, fMean: 164.5, fSd: 6.4 },
  { id: 'spain', mMean: 176.1, mSd: 6.9, fMean: 162.6, fSd: 6.3 },
  { id: 'netherlands', mMean: 183.8, mSd: 7.1, fMean: 170.4, fSd: 6.5 },
  { id: 'australia', mMean: 178.8, mSd: 7.2, fMean: 164.6, fSd: 6.6 },
  { id: 'japan', mMean: 170.8, mSd: 6.1, fMean: 158.0, fSd: 5.8 },
  { id: 'china', mMean: 171.8, mSd: 6.5, fMean: 160.0, fSd: 6.0 },
  { id: 'india', mMean: 166.5, mSd: 6.8, fMean: 155.2, fSd: 6.2 },
];

/**
 * Erratum-corrected Khamis-Roche (Pediatrics 1994/1995) regression tables
 * Imperial base: Stature & Mid-parental height in inches, Weight in pounds.
 * Verified against CDC 50th-percentile growth trajectories across ages 4–17.
 */
export const KHAMIS_ROCHE_BOYS: KhamisRocheRow[] = [
  { age: 4, b0: -10.2567, bStat: 1.23812, bWt: -0.087235, bMid: 0.50286 },
  { age: 5, b0: -11.0213, bStat: 1.10674, bWt: -0.064778, bMid: 0.53919 },
  { age: 6, b0: -11.1138, bStat: 1.05923, bWt: -0.052947, bMid: 0.52513 },
  { age: 7, b0: -10.9984, bStat: 1.05877, bWt: -0.048144, bMid: 0.48538 },
  { age: 8, b0: -11.0696, bStat: 1.06853, bWt: -0.046778, bMid: 0.44469 },
  { age: 9, b0: -11.1571, bStat: 1.05166, bWt: -0.045254, bMid: 0.42776 },
  { age: 10, b0: -11.038, bStat: 0.97135, bWt: -0.039981, bMid: 0.45932 },
  { age: 11, b0: -10.4917, bStat: 0.81239, bWt: -0.02905, bMid: 0.54781 },
  { age: 12, b0: -9.3522, bStat: 0.68325, bWt: -0.020076, bMid: 0.60927 },
  { age: 13, b0: -7.8632, bStat: 0.60818, bWt: -0.013895, bMid: 0.62407 },
  { age: 14, b0: -6.4299, bStat: 0.59151, bWt: -0.009776, bMid: 0.58762 },
  { age: 15, b0: -5.1282, bStat: 0.63757, bWt: -0.006988, bMid: 0.49536 },
  { age: 16, b0: -3.9292, bStat: 0.75069, bWt: -0.004795, bMid: 0.34271 },
  { age: 17, b0: -3.283, bStat: 0.9352, bWt: -0.00247, bMid: 0.1251 },
];

export const KHAMIS_ROCHE_GIRLS: KhamisRocheRow[] = [
  { age: 4, b0: -8.1325, bStat: 1.24768, bWt: -0.19435, bMid: 0.44774 },
  { age: 5, b0: -5.13582, bStat: 1.19932, bWt: -0.1753, bMid: 0.38467 },
  { age: 6, b0: -3.51039, bStat: 1.15866, bWt: -0.154, bMid: 0.34105 },
  { age: 7, b0: -2.87645, bStat: 1.11342, bWt: -0.13184, bMid: 0.31748 },
  { age: 8, b0: -2.45559, bStat: 1.05135, bWt: -0.11019, bMid: 0.31457 },
  { age: 9, b0: -1.87098, bStat: 0.9602, bWt: -0.09044, bMid: 0.33291 },
  { age: 10, b0: 0.33468, bStat: 0.82771, bWt: -0.07397, bMid: 0.37312 },
  { age: 11, b0: 3.50436, bStat: 0.67173, bWt: -0.06136, bMid: 0.42042 },
  { age: 12, b0: 4.84365, bStat: 0.64452, bWt: -0.04894, bMid: 0.3949 },
  { age: 13, b0: 3.21417, bStat: 0.7226, bWt: -0.03661, bMid: 0.31163 },
  { age: 14, b0: 0.32425, bStat: 0.85062, bWt: -0.025, bMid: 0.20235 },
  { age: 15, b0: -2.35055, bStat: 0.97319, bWt: -0.01477, bMid: 0.0988 },
  { age: 16, b0: -3.17885, bStat: 1.03496, bWt: -0.00655, bMid: 0.03272 },
  { age: 17, b0: -0.65579, bStat: 0.98054, bWt: -0.001, bMid: 0.03584 },
];

export function clampNum(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

export function cmToFtIn(cm: number): FtIn {
  const safe = Math.max(0, Number.isFinite(cm) ? cm : 0);
  const totalIn = safe / 2.54;
  let feet = Math.floor(totalIn / 12);
  let inches = Number((totalIn - feet * 12).toFixed(2));
  if (inches >= 12) {
    feet += 1;
    inches = 0;
  }
  return { feet, inches };
}

export function ftInToCm(feet: number, inches: number): number {
  const safeFt = Number.isFinite(feet) ? feet : 0;
  const safeIn = Number.isFinite(inches) ? inches : 0;
  return Math.max(0, (safeFt * 12 + safeIn) * 2.54);
}

export function formatFtIn(cm: number, decimals = 1): string {
  const safe = Math.max(0, Number.isFinite(cm) ? cm : 0);
  const totalIn = safe / 2.54;
  let feet = Math.floor(totalIn / 12);
  let inches = Number((totalIn - feet * 12).toFixed(decimals));
  if (inches >= 12) {
    feet += 1;
    inches = 0;
  }
  return `${feet}' ${inches.toFixed(decimals)}"`;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/**
 * Exact conversion from centimeters with proper fractional-inch carry (never outputs 5' 12").
 */
export function convertHeightFromCm(cmRaw: number, fractionDenominator = 8): ConvertedHeight {
  const cm = clampNum(cmRaw, 0, 350, 175);
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches - feet * 12;

  const denom = [4, 8, 16].includes(fractionDenominator) ? fractionDenominator : 8;
  const roundedTicks = Math.round(totalInches * denom);
  const totalWholeInches = Math.floor(roundedTicks / denom);
  const remTicks = roundedTicks % denom;

  const fractionalFeet = Math.floor(totalWholeInches / 12);
  const fractionalWholeInches = totalWholeInches % 12;

  let fractionalNum = 0;
  let fractionalDen = denom;
  if (remTicks > 0) {
    const g = gcd(remTicks, denom);
    fractionalNum = remTicks / g;
    fractionalDen = denom / g;
  }

  const fractionalDisplay =
    fractionalNum > 0
      ? `${fractionalFeet}' ${fractionalWholeInches} ${fractionalNum}/${fractionalDen}"`
      : `${fractionalFeet}' ${fractionalWholeInches}"`;

  return {
    cm,
    meters: cm / 100,
    mm: cm * 10,
    totalInches,
    feet,
    inches,
    fractionalFeet,
    fractionalWholeInches,
    fractionalNum,
    fractionalDen,
    fractionalDisplay,
  };
}

function interpolateKhamisRow(sex: Sex, ageYears: number): KhamisRocheRow {
  const table = sex === 'male' ? KHAMIS_ROCHE_BOYS : KHAMIS_ROCHE_GIRLS;
  const a = clampNum(ageYears, 4, 17, 10);
  const lowIdx = Math.min(table.length - 2, Math.max(0, Math.floor(a - 4)));
  const r1 = table[lowIdx];
  const r2 = table[lowIdx + 1];
  const frac = clampNum((a - r1.age) / (r2.age - r1.age), 0, 1, 0);

  return {
    age: a,
    b0: r1.b0 + (r2.b0 - r1.b0) * frac,
    bStat: r1.bStat + (r2.bStat - r1.bStat) * frac,
    bWt: r1.bWt + (r2.bWt - r1.bWt) * frac,
    bMid: r1.bMid + (r2.bMid - r1.bMid) * frac,
  };
}

export interface PredictChildInputs {
  method: PredictionMethod;
  sex: Sex;
  childAgeYears: number;
  childHeightCm: number;
  childWeightKg: number;
  fatherHeightCm: number;
  motherHeightCm: number;
}

export function predictChildAdultHeight(inputs: PredictChildInputs): ChildPredictionResult {
  const fatherCm = clampNum(inputs.fatherHeightCm, 100, 240, 178);
  const motherCm = clampNum(inputs.motherHeightCm, 100, 230, 164);
  const midParentalCm = (fatherCm + motherCm) / 2;
  const offset = inputs.sex === 'male' ? 13 : -13;
  const midParentalTargetCm = (fatherCm + motherCm + offset) / 2;

  if (inputs.method === 'khamis_roche' && inputs.childAgeYears >= 4 && inputs.childAgeYears <= 17.5) {
    const childHIn = clampNum(inputs.childHeightCm, 60, 220, 138) / 2.54;
    const childWLb = clampNum(inputs.childWeightKg, 8, 160, 32) * 2.20462262;
    const midIn = midParentalCm / 2.54;

    const row = interpolateKhamisRow(inputs.sex, Math.min(17, inputs.childAgeYears));
    const predIn = row.b0 + row.bStat * childHIn + row.bWt * childWLb + row.bMid * midIn;
    // Clamp below current stature so adolescent prediction never falls beneath already-achieved height
    const predictedCm = Math.max(inputs.childHeightCm, predIn * 2.54);
    const marginCm = inputs.sex === 'male' ? 5.3 : 4.3; // Published Khamis-Roche median error (±2.1" / ±1.7")
    const lowCm = Math.max(inputs.childHeightCm, predictedCm - marginCm);
    const highCm = predictedCm + marginCm;

    return {
      method: 'khamis_roche',
      predictedCm,
      predictedFtIn: cmToFtIn(predictedCm),
      lowCm,
      highCm,
      lowFtIn: cmToFtIn(lowCm),
      highFtIn: cmToFtIn(highCm),
      marginCm,
      midParentalCm,
      midParentalTargetCm,
      pctAdultAchieved: Math.min(100, (inputs.childHeightCm / predictedCm) * 100),
    };
  }

  if (inputs.method === 'toddler_2x') {
    const predictedCm = clampNum(inputs.childHeightCm, 40, 130, 87) * 2;
    const marginCm = 10.0;
    const lowCm = Math.max(100, predictedCm - marginCm);
    const highCm = predictedCm + marginCm;
    return {
      method: 'toddler_2x',
      predictedCm,
      predictedFtIn: cmToFtIn(predictedCm),
      lowCm,
      highCm,
      lowFtIn: cmToFtIn(lowCm),
      highFtIn: cmToFtIn(highCm),
      marginCm,
      midParentalCm,
      midParentalTargetCm,
      pctAdultAchieved: 50,
    };
  }

  // Tanner Mid-Parental Height (1970)
  const marginCm = 8.5;
  const lowCm = midParentalTargetCm - marginCm;
  const highCm = midParentalTargetCm + marginCm;
  return {
    method: 'mid_parental',
    predictedCm: midParentalTargetCm,
    predictedFtIn: cmToFtIn(midParentalTargetCm),
    lowCm,
    highCm,
    lowFtIn: cmToFtIn(lowCm),
    highFtIn: cmToFtIn(highCm),
    marginCm,
    midParentalCm,
    midParentalTargetCm,
    pctAdultAchieved:
      inputs.childHeightCm > 0 ? Math.min(100, (inputs.childHeightCm / midParentalTargetCm) * 100) : null,
  };
}

/**
 * Abramowitz-Stegun 7.1.26 error function approximation (max error < 1.5e-7).
 */
export function erf(x: number): number {
  const sign = x >= 0 ? 1 : -1;
  const absX = Math.abs(x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const t = 1.0 / (1.0 + p * absX);
  const y = 1.0 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-absX * absX);
  return sign * y;
}

export function normalCdf(x: number, mean: number, sd: number): number {
  if (sd <= 0) return 0.5;
  return 0.5 * (1 + erf((x - mean) / (sd * Math.SQRT2)));
}

export function calculateHeightPercentile(heightCmRaw: number, sex: Sex, regionId: string): PercentileResult {
  const heightCm = clampNum(heightCmRaw, 50, 270, 175);
  const region = REGIONAL_HEIGHT_DATA.find((r) => r.id === regionId) ?? REGIONAL_HEIGHT_DATA[0];
  const meanCm = sex === 'male' ? region.mMean : region.fMean;
  const sdCm = sex === 'male' ? region.mSd : region.fSd;

  const zScore = (heightCm - meanCm) / sdCm;
  const percentile = clampNum(normalCdf(heightCm, meanCm, sdCm) * 100, 0.01, 99.99, 50);

  let classKey: PercentileResult['classKey'] = 'average';
  if (percentile < 5) classKey = 'veryShort';
  else if (percentile < 25) classKey = 'belowAvg';
  else if (percentile > 95) classKey = 'veryTall';
  else if (percentile > 75) classKey = 'aboveAvg';

  const tailProb = percentile >= 50 ? (100 - percentile) / 100 : percentile / 100;
  const oneInN = Math.max(2, Math.round(1 / Math.max(0.0001, tailProb)));
  const tallerSide: PercentileResult['tallerSide'] =
    Math.abs(percentile - 50) < 5 ? 'average' : percentile > 50 ? 'taller' : 'shorter';

  return {
    heightCm,
    meanCm,
    sdCm,
    zScore,
    percentile,
    oneInN,
    tallerSide,
    classKey,
  };
}

export function calculateHeightBmi(heightCmRaw: number, weightKgRaw: number): BmiHeightResult {
  const heightCm = clampNum(heightCmRaw, 50, 270, 175);
  const weightKg = clampNum(weightKgRaw, 10, 400, 70);
  const hM = heightCm / 100;
  const bmi = weightKg / (hM * hM);
  const ponderalIndex = weightKg / (hM * hM * hM);
  const minHealthyKg = 18.5 * hM * hM;
  const maxHealthyKg = 24.9 * hM * hM;

  let categoryKey: BmiHeightResult['categoryKey'] = 'normal';
  if (bmi < 18.5) categoryKey = 'underweight';
  else if (bmi >= 30) categoryKey = 'obesity';
  else if (bmi >= 25) categoryKey = 'overweight';

  return {
    heightCm,
    weightKg,
    bmi,
    ponderalIndex,
    minHealthyKg,
    maxHealthyKg,
    categoryKey,
  };
}
