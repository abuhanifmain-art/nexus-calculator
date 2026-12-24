/**
 * 2026 SECURE 2.0 Required Minimum Distribution (RMD) & Canada RRIF/FERR Engine
 * Pure TypeScript, Zero Dependencies
 *
 * Statutory Coverage:
 *  - IRS Publication 590-B Table III (Uniform Lifetime Table, ages 72-120+)
 *  - IRS Publication 590-B Table II (Joint Life & Last Survivor Table, sole-beneficiary spouse >10 yrs younger)
 *  - SECURE 2.0 Act Birth-Year RMD Start Age (<=1950: 72, 1951-1959: 73, 1960+: 75)
 *  - 2026 IRS Qualified Charitable Distribution (QCD) cap: $111,000/person
 *  - 2026 SECURE 2.0 Missed-RMD Excise Tax: 25% standard / 10% timely correction (Form 5329)
 *  - Canada CRA Statutory RRIF / FERR Minimum Withdrawal Rates (ages 71-95+)
 *
 * Modes:
 *  1. Current-Year RMD + Multi-Year Lifetime Schedule (through age 100) + QCD + Penalty + RFC-4180 CSV
 *  2. April-1 First-Year Delay Trap Comparator (Dec 31 vs. April 1 Double-RMD Bracket Creep)
 *  3. Roth Conversion & Younger-Spouse Table II Tax Optimizer
 */

export type RmdRegime = 'US_IRS' | 'CA_RRIF';
export type RmdCurrency = 'USD' | 'CAD' | 'EUR';
export type RmdTab = 'schedule' | 'delayTrap' | 'optimizer';

export const IRS_2026_QCD_LIMIT = 111000;

export interface RmdInputs {
  regime: RmdRegime;
  currency: RmdCurrency;
  calcYear: number;
  birthYear: number;
  priorDec31Balance: number;
  expectedAnnualReturnPct: number;
  marginalTaxRatePct: number;
  spouseSoleBeneficiary: boolean;
  spouseBirthYear: number;
  qcdAmount: number;
  stillWorking401kExempt: boolean;
}

export interface RmdScheduleRow {
  year: number;
  ownerAge: number;
  spouseAge: number;
  tableUsed: 'Table III' | 'Table II' | 'CRA RRIF' | 'Deferred';
  factor: number | null;
  withdrawalRatePct: number;
  startingBalance: number;
  rmdAmount: number;
  qcdApplied: number;
  taxableRmd: number;
  estimatedTax: number;
  afterTaxCash: number;
  endingBalance: number;
}

export interface RmdResult {
  ownerAge: number;
  spouseAge: number;
  ageGap: number;
  rmdStartAge: number;
  isRmdDueThisYear: boolean;
  usesTableII: boolean;
  activeTableLabel: 'Table III' | 'Table II' | 'CRA RRIF' | 'Deferred';
  currentFactor: number | null;
  currentWithdrawalRatePct: number;
  currentYearRmd: number;
  currentQcdApplied: number;
  currentTaxableRmd: number;
  currentEstimatedTax: number;
  currentQcdTaxSaved: number;
  currentAfterTaxCash: number;
  endingBalanceYear1: number;
  penalty25Pct: number;
  penalty10Pct: number;
  firstDueYear: number;
  firstDueAge: number;
  firstDueProjectedRmd: number;
  cumulativeRmdsToAge95: number;
  cumulativeTaxToAge95: number;
  balanceAtAge95: number;
  tableIIAnnualReduction: number;
  schedule: RmdScheduleRow[];
}

export interface AprilDelayTrapResult {
  firstRmdYear: number;
  secondRmdYear: number;
  firstRmdAmount: number;
  secondRmdAmount: number;
  combinedDoubleYearRmd: number;
  normalTwoYearTax: number;
  delayedTwoYearTax: number;
  extraTaxFromDelay: number;
  effectiveSpikeRatePct: number;
}

export interface RothOptimizerInputs {
  base: RmdInputs;
  annualRothConversion: number;
  conversionYears: number;
  conversionTaxRatePct: number;
}

export interface RothOptimizerResult {
  totalConverted: number;
  upfrontConversionTax: number;
  baselineCumulativeRmds: number;
  optimizedCumulativeRmds: number;
  rmdReductionTotal: number;
  rmdTaxSavedTotal: number;
  netLifetimeTaxAdvantage: number;
  tableIIFirstYearSavings: number;
}

export interface RmdPreset {
  id: 'usAge73' | 'usSpouseTableII' | 'caRrif73' | 'dachExpat401k';
  regime: RmdRegime;
  currency: RmdCurrency;
  birthYear: number;
  priorDec31Balance: number;
  expectedAnnualReturnPct: number;
  marginalTaxRatePct: number;
  spouseSoleBeneficiary: boolean;
  spouseBirthYear: number;
  qcdAmount: number;
}

export const RMD_PRESETS: readonly RmdPreset[] = [
  {
    id: 'usAge73',
    regime: 'US_IRS',
    currency: 'USD',
    birthYear: 1953, // Age 73 in 2026
    priorDec31Balance: 500000,
    expectedAnnualReturnPct: 5.5,
    marginalTaxRatePct: 24,
    spouseSoleBeneficiary: false,
    spouseBirthYear: 1955,
    qcdAmount: 0,
  },
  {
    id: 'usSpouseTableII',
    regime: 'US_IRS',
    currency: 'USD',
    birthYear: 1952, // Age 74 in 2026
    priorDec31Balance: 750000,
    expectedAnnualReturnPct: 5.5,
    marginalTaxRatePct: 24,
    spouseSoleBeneficiary: true,
    spouseBirthYear: 1966, // Age 60 in 2026 (14 yrs younger -> Table II!)
    qcdAmount: 10000,
  },
  {
    id: 'caRrif73',
    regime: 'CA_RRIF',
    currency: 'CAD',
    birthYear: 1953, // Age 73 in 2026
    priorDec31Balance: 500000,
    expectedAnnualReturnPct: 5.0,
    marginalTaxRatePct: 26,
    spouseSoleBeneficiary: false,
    spouseBirthYear: 1955,
    qcdAmount: 0,
  },
  {
    id: 'dachExpat401k',
    regime: 'US_IRS',
    currency: 'USD',
    birthYear: 1953, // Age 73 in 2026 (420k 401k + 180k IRA = 600k)
    priorDec31Balance: 600000,
    expectedAnnualReturnPct: 5.0,
    marginalTaxRatePct: 30,
    spouseSoleBeneficiary: false,
    spouseBirthYear: 1956,
    qcdAmount: 0,
  },
] as const;

export const RMD_CURRENCY_META: Record<RmdCurrency, { symbol: string }> = {
  USD: { symbol: '$' },
  CAD: { symbol: 'CA$' },
  EUR: { symbol: '€' },
};

// Official IRS Publication 590-B Table III (Uniform Lifetime Table, 2022-2026+)
export const IRS_UNIFORM_LIFETIME_TABLE: Record<number, number> = {
  72: 27.4,
  73: 26.5,
  74: 25.5,
  75: 24.6,
  76: 23.7,
  77: 22.9,
  78: 22.0,
  79: 21.1,
  80: 20.2,
  81: 19.4,
  82: 18.5,
  83: 17.7,
  84: 16.8,
  85: 16.0,
  86: 15.2,
  87: 14.4,
  88: 13.7,
  89: 12.9,
  90: 12.2,
  91: 11.5,
  92: 10.8,
  93: 10.1,
  94: 9.5,
  95: 8.9,
  96: 8.4,
  97: 7.8,
  98: 7.3,
  99: 6.8,
  100: 6.4,
  101: 6.0,
  102: 5.6,
  103: 5.2,
  104: 4.9,
  105: 4.6,
  106: 4.3,
  107: 4.1,
  108: 3.9,
  109: 3.7,
  110: 3.5,
  111: 3.4,
  112: 3.3,
  113: 3.1,
  114: 3.0,
  115: 2.9,
  116: 2.8,
  117: 2.7,
  118: 2.5,
  119: 2.3,
  120: 2.0,
};

// IRS Publication 590-B Table II (2022-2026+) anchor matrix by ownerAge x ageGap (ownerAge - spouseAge)
const TABLE_II_GAPS = [10, 12, 14, 15, 18, 20, 25, 30] as const;
const TABLE_II_AGES = [72, 73, 74, 75, 80, 85, 90, 95, 100] as const;
const TABLE_II_GRID: Record<number, readonly number[]> = {
  72: [27.4, 28.9, 30.5, 31.4, 33.9, 35.7, 40.2, 44.9],
  73: [26.5, 28.1, 29.7, 30.6, 33.2, 34.9, 39.5, 44.2],
  74: [25.5, 27.1, 28.8, 29.6, 32.2, 34.0, 38.6, 43.2],
  75: [24.6, 26.2, 27.9, 28.7, 31.3, 33.1, 37.6, 42.3],
  80: [20.2, 21.7, 23.3, 24.1, 26.6, 28.4, 32.8, 37.4],
  85: [16.0, 17.5, 19.0, 19.8, 22.2, 23.9, 28.2, 32.7],
  90: [12.2, 13.6, 15.1, 15.8, 18.2, 19.8, 24.0, 28.3],
  95: [8.9, 10.2, 11.6, 12.3, 14.5, 16.0, 19.9, 24.2],
  100: [6.4, 7.6, 8.8, 9.4, 11.5, 12.9, 16.6, 20.5],
};

// Canada CRA Statutory RRIF / FERR Minimum Withdrawal Percentages (Reg. 7308)
export const CANADA_RRIF_RATES_PCT: Record<number, number> = {
  71: 5.28,
  72: 5.4,
  73: 5.53,
  74: 5.67,
  75: 5.82,
  76: 5.98,
  77: 6.17,
  78: 6.36,
  79: 6.58,
  80: 6.82,
  81: 7.08,
  82: 7.38,
  83: 7.71,
  84: 8.08,
  85: 8.51,
  86: 8.99,
  87: 9.55,
  88: 10.21,
  89: 10.99,
  90: 11.92,
  91: 13.06,
  92: 14.49,
  93: 16.34,
  94: 18.79,
  95: 20.0,
};

function clampFinite(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function getRmdStartAge(birthYear: number, regime: RmdRegime): number {
  if (regime === 'CA_RRIF') return 72; // RRSP must convert by end of age 71; first RRIF withdrawal at 72
  if (birthYear <= 1950) return 72;
  if (birthYear <= 1959) return 73;
  return 75;
}

export function getUniformLifetimeFactor(age: number): number {
  const a = Math.round(age);
  if (a < 72) return 27.4 + (72 - a) * 0.9;
  if (a >= 120) return 2.0;
  return IRS_UNIFORM_LIFETIME_TABLE[a] ?? 2.0;
}

function interpRowByGap(row: readonly number[], gap: number): number {
  if (gap <= TABLE_II_GAPS[0]) return row[0];
  const lastIdx = TABLE_II_GAPS.length - 1;
  if (gap >= TABLE_II_GAPS[lastIdx]) {
    // Extend linearly (~0.93 per additional year of gap beyond 30)
    return row[lastIdx] + (gap - TABLE_II_GAPS[lastIdx]) * 0.93;
  }
  for (let i = 0; i < lastIdx; i++) {
    const g0 = TABLE_II_GAPS[i];
    const g1 = TABLE_II_GAPS[i + 1];
    if (gap >= g0 && gap <= g1) {
      const t = (gap - g0) / (g1 - g0);
      return row[i] + t * (row[i + 1] - row[i]);
    }
  }
  return row[0];
}

export function getJointLifeFactor(ownerAge: number, spouseAge: number): number {
  const gap = ownerAge - spouseAge;
  if (gap <= 10) return getUniformLifetimeFactor(ownerAge);

  const clampedAge = clampFinite(ownerAge, 72, 100);
  if (ownerAge > 100) {
    const base100 = interpRowByGap(TABLE_II_GRID[100], gap);
    return Math.max(getUniformLifetimeFactor(ownerAge), Math.round((base100 - (ownerAge - 100) * 0.35) * 10) / 10);
  }

  for (let i = 0; i < TABLE_II_AGES.length - 1; i++) {
    const a0 = TABLE_II_AGES[i];
    const a1 = TABLE_II_AGES[i + 1];
    if (clampedAge >= a0 && clampedAge <= a1) {
      const f0 = interpRowByGap(TABLE_II_GRID[a0], gap);
      const f1 = interpRowByGap(TABLE_II_GRID[a1], gap);
      const t = (clampedAge - a0) / (a1 - a0);
      return Math.round((f0 + t * (f1 - f0)) * 10) / 10;
    }
  }
  return Math.round(interpRowByGap(TABLE_II_GRID[100], gap) * 10) / 10;
}

export function getCanadaRrifRatePct(age: number): number {
  const a = Math.round(age);
  if (a < 71) return (1 / Math.max(1, 90 - a)) * 100;
  if (a >= 95) return 20.0;
  return CANADA_RRIF_RATES_PCT[a] ?? 20.0;
}

/**
 * Mode 1: Current-Year RMD + Multi-Year Lifetime Schedule through Age 100
 */
export function calculateRmdProjection(inputs: RmdInputs): RmdResult {
  const calcYear = Math.round(clampFinite(inputs.calcYear, 2024, 2045));
  const birthYear = Math.round(clampFinite(inputs.birthYear, 1915, 1985));
  const spouseBirthYear = Math.round(clampFinite(inputs.spouseBirthYear, 1915, 2005));
  const startBalance = clampFinite(inputs.priorDec31Balance, 0, 100_000_000);
  const growthPct = clampFinite(inputs.expectedAnnualReturnPct, -10, 20);
  const taxRatePct = clampFinite(inputs.marginalTaxRatePct, 0, 60);
  const plannedQcd = clampFinite(inputs.qcdAmount, 0, IRS_2026_QCD_LIMIT);

  const ownerAge = Math.max(40, calcYear - birthYear);
  const spouseAge = Math.max(20, calcYear - spouseBirthYear);
  const ageGap = ownerAge - spouseAge;
  const rmdStartAge = getRmdStartAge(birthYear, inputs.regime);
  const usesTableII = inputs.regime === 'US_IRS' && inputs.spouseSoleBeneficiary && ageGap > 10;

  const endAge = Math.max(ownerAge + 5, 100);
  const schedule: RmdScheduleRow[] = [];
  let bal = startBalance;

  for (let age = ownerAge; age <= endAge; age++) {
    const year = calcYear + (age - ownerAge);
    const spAge = spouseAge + (age - ownerAge);
    const dueThisYear = age >= rmdStartAge && !(inputs.stillWorking401kExempt && age === ownerAge);

    let factor: number | null = null;
    let withdrawalRatePct = 0;
    let tableUsed: RmdScheduleRow['tableUsed'] = 'Deferred';
    let rmdAmount = 0;

    if (dueThisYear && bal > 0) {
      if (inputs.regime === 'CA_RRIF') {
        tableUsed = 'CRA RRIF';
        withdrawalRatePct = getCanadaRrifRatePct(age);
        factor = withdrawalRatePct > 0 ? 100 / withdrawalRatePct : null;
        rmdAmount = bal * (withdrawalRatePct / 100);
      } else {
        tableUsed = usesTableII ? 'Table II' : 'Table III';
        factor = usesTableII ? getJointLifeFactor(age, spAge) : getUniformLifetimeFactor(age);
        withdrawalRatePct = factor > 0 ? (1 / factor) * 100 : 0;
        rmdAmount = factor > 0 ? bal / factor : 0;
      }
    }

    const qcdEligible = inputs.regime === 'US_IRS' && age >= 71;
    const qcdApplied = qcdEligible && rmdAmount > 0 ? Math.min(plannedQcd, rmdAmount, IRS_2026_QCD_LIMIT) : 0;
    const taxableRmd = Math.max(0, rmdAmount - qcdApplied);
    const estimatedTax = taxableRmd * (taxRatePct / 100);
    const afterTaxCash = Math.max(0, taxableRmd - estimatedTax);

    // Year-end balance grows on balance after withdrawal (conservative mid/start-year withdrawal convention)
    const endingBalance = Math.max(0, (bal - rmdAmount) * (1 + growthPct / 100));

    schedule.push({
      year,
      ownerAge: age,
      spouseAge: spAge,
      tableUsed,
      factor,
      withdrawalRatePct,
      startingBalance: bal,
      rmdAmount,
      qcdApplied,
      taxableRmd,
      estimatedTax,
      afterTaxCash,
      endingBalance,
    });

    bal = endingBalance;
  }

  const row0 = schedule[0];
  const firstDueRow = schedule.find((r) => r.rmdAmount > 0) || row0;

  let cumulativeRmdsToAge95 = 0;
  let cumulativeTaxToAge95 = 0;
  let balanceAtAge95 = schedule[schedule.length - 1]?.endingBalance ?? 0;
  for (const r of schedule) {
    if (r.ownerAge <= 95) {
      cumulativeRmdsToAge95 += r.rmdAmount;
      cumulativeTaxToAge95 += r.estimatedTax;
      balanceAtAge95 = r.endingBalance;
    }
  }

  // Compute Table II annual reduction vs Table III when Table II is active
  let tableIIAnnualReduction = 0;
  if (usesTableII && row0.rmdAmount > 0) {
    const stdFactor = getUniformLifetimeFactor(ownerAge);
    const stdRmd = stdFactor > 0 ? startBalance / stdFactor : 0;
    tableIIAnnualReduction = Math.max(0, stdRmd - row0.rmdAmount);
  }

  return {
    ownerAge,
    spouseAge,
    ageGap,
    rmdStartAge,
    isRmdDueThisYear: row0.rmdAmount > 0,
    usesTableII,
    activeTableLabel: row0.tableUsed,
    currentFactor: row0.factor,
    currentWithdrawalRatePct: row0.withdrawalRatePct,
    currentYearRmd: row0.rmdAmount,
    currentQcdApplied: row0.qcdApplied,
    currentTaxableRmd: row0.taxableRmd,
    currentEstimatedTax: row0.estimatedTax,
    currentQcdTaxSaved: row0.qcdApplied * (taxRatePct / 100),
    currentAfterTaxCash: row0.afterTaxCash,
    endingBalanceYear1: row0.endingBalance,
    penalty25Pct: row0.rmdAmount * 0.25,
    penalty10Pct: row0.rmdAmount * 0.1,
    firstDueYear: firstDueRow.year,
    firstDueAge: firstDueRow.ownerAge,
    firstDueProjectedRmd: firstDueRow.rmdAmount,
    cumulativeRmdsToAge95,
    cumulativeTaxToAge95,
    balanceAtAge95,
    tableIIAnnualReduction,
    schedule,
  };
}

/**
 * Mode 2: April-1 First-Year Delay Trap Comparator
 * Delaying Year-1 RMD to April 1 forces TWO RMDs into Year 2, often bumping marginal tax rate by +4% to +10%.
 */
export function analyzeAprilDelayTrap(inputs: RmdInputs, doubleYearBracketBumpPct = 6): AprilDelayTrapResult {
  const proj = calculateRmdProjection(inputs);
  const firstIdx = proj.schedule.findIndex((r) => r.rmdAmount > 0);
  const row1 = firstIdx >= 0 ? proj.schedule[firstIdx] : proj.schedule[0];

  // If Year 1 is delayed to April 1 of Year 2, Year-2 starting balance has NOT had Year-1 RMD withdrawn yet by Dec 31 of Year 1!
  const growthPct = clampFinite(inputs.expectedAnnualReturnPct, -10, 20);
  const delayedYear2Balance = row1.startingBalance * (1 + growthPct / 100);
  const age2 = row1.ownerAge + 1;
  const spAge2 = row1.spouseAge + 1;

  let secondRmdAmount = 0;
  if (inputs.regime === 'CA_RRIF') {
    secondRmdAmount = delayedYear2Balance * (getCanadaRrifRatePct(age2) / 100);
  } else {
    const f2 = proj.usesTableII ? getJointLifeFactor(age2, spAge2) : getUniformLifetimeFactor(age2);
    secondRmdAmount = f2 > 0 ? delayedYear2Balance / f2 : 0;
  }

  const baseRate = clampFinite(inputs.marginalTaxRatePct, 0, 60);
  const bump = clampFinite(doubleYearBracketBumpPct, 0, 20);
  const spikedRate = Math.min(60, baseRate + bump);

  // Normal path: Year 1 RMD taxed at baseRate, Year 2 RMD (from reduced balance) taxed at baseRate
  const normalRow2Rmd = firstIdx >= 0 && proj.schedule[firstIdx + 1] ? proj.schedule[firstIdx + 1].rmdAmount : secondRmdAmount;
  const normalTwoYearTax = (row1.rmdAmount + normalRow2Rmd) * (baseRate / 100);

  // Delayed path: Year 1 RMD + larger Year 2 RMD both hit Year 2; second half pushed into higher bracket
  const combinedDoubleYearRmd = row1.rmdAmount + secondRmdAmount;
  const delayedTwoYearTax = row1.rmdAmount * (baseRate / 100) + secondRmdAmount * (spikedRate / 100);
  const extraTaxFromDelay = Math.max(0, delayedTwoYearTax - normalTwoYearTax);
  const effectiveSpikeRatePct = combinedDoubleYearRmd > 0 ? (delayedTwoYearTax / combinedDoubleYearRmd) * 100 : baseRate;

  return {
    firstRmdYear: row1.year,
    secondRmdYear: row1.year + 1,
    firstRmdAmount: row1.rmdAmount,
    secondRmdAmount,
    combinedDoubleYearRmd,
    normalTwoYearTax,
    delayedTwoYearTax,
    extraTaxFromDelay,
    effectiveSpikeRatePct,
  };
}

/**
 * Mode 3: Pre-RMD Roth Conversion & Younger-Spouse Table II Optimizer
 */
export function analyzeRothAndSpouseOptimizer(opt: RothOptimizerInputs): RothOptimizerResult {
  const baseline = calculateRmdProjection(opt.base);
  const annualConv = clampFinite(opt.annualRothConversion, 0, 5_000_000);
  const convYears = Math.round(clampFinite(opt.conversionYears, 1, 15));
  const convTaxRate = clampFinite(opt.conversionTaxRatePct, 0, 60);

  const totalConverted = Math.min(opt.base.priorDec31Balance, annualConv * convYears);
  const upfrontConversionTax = totalConverted * (convTaxRate / 100);

  const optimized = calculateRmdProjection({
    ...opt.base,
    priorDec31Balance: Math.max(0, opt.base.priorDec31Balance - totalConverted),
  });

  const rmdReductionTotal = Math.max(0, baseline.cumulativeRmdsToAge95 - optimized.cumulativeRmdsToAge95);
  const rmdTaxSavedTotal = Math.max(0, baseline.cumulativeTaxToAge95 - optimized.cumulativeTaxToAge95);
  const netLifetimeTaxAdvantage = rmdTaxSavedTotal - upfrontConversionTax;

  // Compare Table II vs Table III savings for a hypothetical 15-year younger spouse if not already enabled
  let tableIIFirstYearSavings = baseline.tableIIAnnualReduction;
  if (!baseline.usesTableII && opt.base.regime === 'US_IRS' && baseline.firstDueProjectedRmd > 0) {
    const fStd = getUniformLifetimeFactor(baseline.firstDueAge);
    const fJoint = getJointLifeFactor(baseline.firstDueAge, baseline.firstDueAge - 15);
    const stdRmd = baseline.firstDueProjectedRmd;
    const jointRmd = fJoint > 0 ? (stdRmd * fStd) / fJoint : stdRmd;
    tableIIFirstYearSavings = Math.max(0, stdRmd - jointRmd);
  }

  return {
    totalConverted,
    upfrontConversionTax,
    baselineCumulativeRmds: baseline.cumulativeRmdsToAge95,
    optimizedCumulativeRmds: optimized.cumulativeRmdsToAge95,
    rmdReductionTotal,
    rmdTaxSavedTotal,
    netLifetimeTaxAdvantage,
    tableIIFirstYearSavings,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export interface RmdCsvHeaders {
  year: string;
  age: string;
  factor: string;
  startBalance: string;
  rmdAmount: string;
  estimatedTax: string;
  endingBalance: string;
}

export function buildRmdCsv(result: RmdResult, headers: RmdCsvHeaders): string {
  const head = [
    headers.year,
    headers.age,
    headers.factor,
    headers.startBalance,
    headers.rmdAmount,
    headers.estimatedTax,
    headers.endingBalance,
  ]
    .map(csvEscape)
    .join(',');

  const rows = result.schedule.map((r) =>
    [
      r.year,
      r.ownerAge,
      r.factor !== null ? r.factor.toFixed(1) : 'Deferred',
      r.startingBalance.toFixed(2),
      r.rmdAmount.toFixed(2),
      r.estimatedTax.toFixed(2),
      r.endingBalance.toFixed(2),
    ]
      .map(csvEscape)
      .join(',')
  );

  return [head, ...rows].join('\r\n');
}
