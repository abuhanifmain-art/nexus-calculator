export type CompoundingFrequency =
  | 'annually'
  | 'semiannually'
  | 'quarterly'
  | 'monthly'
  | 'daily'
  | 'continuous';

export type DepositFrequency = 'annually' | 'semiannually' | 'quarterly' | 'monthly';
export type DepositTiming = 'end' | 'beginning';

export interface FutureValueInput {
  presentValue: number;
  periodicDeposit: number;
  depositFrequency: DepositFrequency;
  depositTiming: DepositTiming;
  annualRatePct: number;
  compoundingFrequency: CompoundingFrequency;
  years: number;
  inflationRatePct?: number;
  annualStepUpPct?: number;
  capitalGainsTaxPct?: number;
}

export interface FutureValueYearRow {
  year: number;
  startingBalance: number;
  annualContribution: number;
  annualInterest: number;
  endingBalance: number;
  pvBalance: number;
  pmtBalance: number;
  cumulativeInvested: number;
  cumulativeInterest: number;
  realEndingBalance: number;
}

export interface FutureValueResult {
  futureValue: number;
  fvFromPv: number;
  fvFromPmt: number;
  totalInvested: number;
  totalContributions: number;
  totalInterest: number;
  interestSharePct: number;
  effectiveAnnualRatePct: number;
  periodicRatePct: number;
  realFutureValue: number;
  purchasingPowerLost: number;
  afterTaxFutureValue: number;
  afterTaxRealFutureValue: number;
  estimatedTax: number;
  annuityDueBonus: number;
  exactDoublingYears: number | null;
  ruleOf72Years: number | null;
  growthMultiple: number;
  schedule: FutureValueYearRow[];
}

export interface CompoundingComparisonRow {
  frequency: CompoundingFrequency;
  effectiveAnnualRatePct: number;
  periodicRatePct: number;
  fvEnd: number;
  fvBeginning: number;
  interestEnd: number;
  deltaVsAnnual: number;
}

export interface ReverseGoalResult {
  targetFutureValue: number;
  currentProjectedFv: number;
  shortfallOrSurplus: number;
  requiredPvOnly: number;
  requiredPvWithCurrentPmt: number;
  requiredPmtWithCurrentPv: number;
  requiredPmtOnly: number;
  onTrack: boolean;
}

export const DEPOSIT_PERIODS_PER_YEAR: Record<DepositFrequency, number> = {
  annually: 1,
  semiannually: 2,
  quarterly: 4,
  monthly: 12,
};

export const COMPOUND_PERIODS_PER_YEAR: Record<Exclude<CompoundingFrequency, 'continuous'>, number> = {
  annually: 1,
  semiannually: 2,
  quarterly: 4,
  monthly: 12,
  daily: 365,
};

export const ALL_COMPOUNDING_FREQUENCIES: ReadonlyArray<CompoundingFrequency> = [
  'annually',
  'semiannually',
  'quarterly',
  'monthly',
  'daily',
  'continuous',
];

export const FUTURE_VALUE_PRESETS: Record<
  'lumpSum' | 'monthlyAnnuity' | 'euSavings' | 'retirement',
  FutureValueInput
> = {
  lumpSum: {
    presentValue: 10000,
    periodicDeposit: 0,
    depositFrequency: 'annually',
    depositTiming: 'end',
    annualRatePct: 8.0,
    compoundingFrequency: 'annually',
    years: 20,
    inflationRatePct: 2.5,
    annualStepUpPct: 0,
    capitalGainsTaxPct: 0,
  },
  monthlyAnnuity: {
    presentValue: 10000,
    periodicDeposit: 500,
    depositFrequency: 'monthly',
    depositTiming: 'end',
    annualRatePct: 7.0,
    compoundingFrequency: 'monthly',
    years: 20,
    inflationRatePct: 2.5,
    annualStepUpPct: 0,
    capitalGainsTaxPct: 0,
  },
  euSavings: {
    presentValue: 10000,
    periodicDeposit: 300,
    depositFrequency: 'monthly',
    depositTiming: 'end',
    annualRatePct: 7.2,
    compoundingFrequency: 'monthly',
    years: 20,
    inflationRatePct: 2.5,
    annualStepUpPct: 0,
    capitalGainsTaxPct: 0,
  },
  retirement: {
    presentValue: 25000,
    periodicDeposit: 750,
    depositFrequency: 'monthly',
    depositTiming: 'beginning',
    annualRatePct: 7.5,
    compoundingFrequency: 'monthly',
    years: 30,
    inflationRatePct: 2.5,
    annualStepUpPct: 2.0,
    capitalGainsTaxPct: 15,
  },
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

/**
 * Computes exact Effective Annual Rate (EAR) and equivalent rate per deposit period (i_p).
 * Supports continuous compounding (e^r - 1) and negative rates safely.
 */
export function getEffectiveRates(
  annualRatePct: number,
  compoundingFrequency: CompoundingFrequency,
  depositFrequency: DepositFrequency
): { ear: number; periodicRate: number } {
  const r = clamp(annualRatePct, -99, 100) / 100;
  const p = DEPOSIT_PERIODS_PER_YEAR[depositFrequency];

  if (compoundingFrequency === 'continuous') {
    const ear = Math.exp(r) - 1;
    const periodicRate = Math.exp(r / p) - 1;
    return { ear, periodicRate };
  }

  const m = COMPOUND_PERIODS_PER_YEAR[compoundingFrequency];
  const base = Math.max(1e-9, 1 + r / m);
  const ear = Math.pow(base, m) - 1;
  const periodicRate = Math.pow(base, m / p) - 1;
  return { ear, periodicRate };
}

/**
 * Core institutional Future Value (FV) calculation engine.
 * Tracks PV growth and Periodic Annuity growth separately for exact decomposition,
 * handles fractional years, negative rates, continuous compounding, step-ups,
 * inflation-adjusted real FV, and capital-gains tax.
 */
export function calculateFutureValue(input: FutureValueInput): FutureValueResult {
  const pv = Math.max(0, Number.isFinite(input.presentValue) ? input.presentValue : 0);
  const basePmt = Math.max(0, Number.isFinite(input.periodicDeposit) ? input.periodicDeposit : 0);
  const years = clamp(input.years, 0, 100);
  const inflationPct = clamp(input.inflationRatePct ?? 0, -20, 50);
  const stepUpPct = clamp(input.annualStepUpPct ?? 0, 0, 50);
  const taxPct = clamp(input.capitalGainsTaxPct ?? 0, 0, 60);

  const p = DEPOSIT_PERIODS_PER_YEAR[input.depositFrequency];
  const { ear, periodicRate } = getEffectiveRates(
    input.annualRatePct,
    input.compoundingFrequency,
    input.depositFrequency
  );
  const infRate = inflationPct / 100;
  const stepUpRate = stepUpPct / 100;
  const isBeginning = input.depositTiming === 'beginning';

  const exactPeriods = years * p;
  const wholePeriods = Math.floor(exactPeriods + 1e-9);
  const rawFrac = exactPeriods - wholePeriods;
  const fracPeriod = rawFrac > 1e-7 ? rawFrac : 0;

  let pvBalance = pv;
  let pmtBalance = 0;
  let totalContributions = 0;

  const schedule: FutureValueYearRow[] = [
    {
      year: 0,
      startingBalance: pv,
      annualContribution: 0,
      annualInterest: 0,
      endingBalance: pv,
      pvBalance: pv,
      pmtBalance: 0,
      cumulativeInvested: pv,
      cumulativeInterest: 0,
      realEndingBalance: pv,
    },
  ];

  let yearStartBalance = pv;
  let yearContrib = 0;

  for (let k = 1; k <= wholePeriods; k++) {
    const yearIdx = Math.floor((k - 1) / p);
    const deposit = basePmt > 0 ? basePmt * Math.pow(1 + stepUpRate, yearIdx) : 0;

    pvBalance = pvBalance * (1 + periodicRate);
    if (isBeginning) {
      pmtBalance = (pmtBalance + deposit) * (1 + periodicRate);
    } else {
      pmtBalance = pmtBalance * (1 + periodicRate) + deposit;
    }

    totalContributions += deposit;
    yearContrib += deposit;

    if (k % p === 0) {
      const yr = k / p;
      const endBal = pvBalance + pmtBalance;
      const cumInv = pv + totalContributions;
      const annInt = endBal - yearStartBalance - yearContrib;
      const inflFactor = Math.pow(1 + infRate, yr);
      schedule.push({
        year: yr,
        startingBalance: yearStartBalance,
        annualContribution: yearContrib,
        annualInterest: annInt,
        endingBalance: endBal,
        pvBalance,
        pmtBalance,
        cumulativeInvested: cumInv,
        cumulativeInterest: endBal - cumInv,
        realEndingBalance: inflFactor > 0 ? endBal / inflFactor : endBal,
      });
      yearStartBalance = endBal;
      yearContrib = 0;
    }
  }

  // Handle remaining sub-year whole periods or fractional final period cleanly
  const hasUnflushedPeriods = wholePeriods % p !== 0;
  if (fracPeriod > 0) {
    const fracFactor = Math.pow(Math.max(1e-9, 1 + periodicRate), fracPeriod);
    pvBalance *= fracFactor;
    pmtBalance *= fracFactor;
  }

  if ((hasUnflushedPeriods || fracPeriod > 0) && years > 0) {
    const endBal = pvBalance + pmtBalance;
    const cumInv = pv + totalContributions;
    const annInt = endBal - yearStartBalance - yearContrib;
    const inflFactor = Math.pow(1 + infRate, years);
    schedule.push({
      year: Number(years.toFixed(2)),
      startingBalance: yearStartBalance,
      annualContribution: yearContrib,
      annualInterest: annInt,
      endingBalance: endBal,
      pvBalance,
      pmtBalance,
      cumulativeInvested: cumInv,
      cumulativeInterest: endBal - cumInv,
      realEndingBalance: inflFactor > 0 ? endBal / inflFactor : endBal,
    });
  }

  const futureValue = pvBalance + pmtBalance;
  const totalInvested = pv + totalContributions;
  const totalInterest = futureValue - totalInvested;
  const interestSharePct = futureValue > 0 ? (totalInterest / futureValue) * 100 : 0;

  const finalInflFactor = Math.pow(1 + infRate, years);
  const realFutureValue = finalInflFactor > 0 ? futureValue / finalInflFactor : futureValue;
  const purchasingPowerLost = Math.max(0, futureValue - realFutureValue);

  const taxableGain = Math.max(0, totalInterest);
  const estimatedTax = taxableGain * (taxPct / 100);
  const afterTaxFutureValue = futureValue - estimatedTax;
  const afterTaxRealFutureValue =
    finalInflFactor > 0 ? afterTaxFutureValue / finalInflFactor : afterTaxFutureValue;

  // Annuity due bonus vs ordinary annuity for current parameters
  const pmtOrdinary = isBeginning
    ? periodicRate !== -1
      ? pmtBalance / (1 + periodicRate)
      : pmtBalance
    : pmtBalance;
  const annuityDueBonus = basePmt > 0 ? Math.abs(pmtOrdinary * periodicRate) : 0;

  const exactDoublingYears = ear > 0 ? Math.log(2) / Math.log(1 + ear) : null;
  const ruleOf72Years = input.annualRatePct > 0 ? 72 / input.annualRatePct : null;
  const growthMultiple = totalInvested > 0 ? futureValue / totalInvested : 0;

  return {
    futureValue,
    fvFromPv: pvBalance,
    fvFromPmt: pmtBalance,
    totalInvested,
    totalContributions,
    totalInterest,
    interestSharePct,
    effectiveAnnualRatePct: ear * 100,
    periodicRatePct: periodicRate * 100,
    realFutureValue,
    purchasingPowerLost,
    afterTaxFutureValue,
    afterTaxRealFutureValue,
    estimatedTax,
    annuityDueBonus,
    exactDoublingYears,
    ruleOf72Years,
    growthMultiple,
    schedule,
  };
}

/**
 * Compares all 6 compounding frequencies (Annually -> Continuous) side-by-side.
 */
export function buildCompoundingComparison(input: FutureValueInput): CompoundingComparisonRow[] {
  const rows = ALL_COMPOUNDING_FREQUENCIES.map((freq) => {
    const endRes = calculateFutureValue({
      ...input,
      compoundingFrequency: freq,
      depositTiming: 'end',
    });
    const begRes = calculateFutureValue({
      ...input,
      compoundingFrequency: freq,
      depositTiming: 'beginning',
    });
    return {
      frequency: freq,
      effectiveAnnualRatePct: endRes.effectiveAnnualRatePct,
      periodicRatePct: endRes.periodicRatePct,
      fvEnd: endRes.futureValue,
      fvBeginning: begRes.futureValue,
      interestEnd: endRes.totalInterest,
      deltaVsAnnual: 0,
    };
  });

  const annualFv = rows[0]?.fvEnd ?? 0;
  return rows.map((row) => ({
    ...row,
    deltaVsAnnual: row.fvEnd - annualFv,
  }));
}

/**
 * Reverse / Goal Solver:
 * Computes exact starting PV or periodic PMT required to achieve any target Future Value,
 * algebraically consistent with step-up, fractional years, and continuous compounding.
 */
export function solveFutureValueGoal(
  targetFutureValue: number,
  input: FutureValueInput
): ReverseGoalResult {
  const target = Math.max(0, Number.isFinite(targetFutureValue) ? targetFutureValue : 0);
  const current = calculateFutureValue(input);

  const unitPv = calculateFutureValue({
    ...input,
    presentValue: 1,
    periodicDeposit: 0,
  }).fvFromPv;

  const unitPmt = calculateFutureValue({
    ...input,
    presentValue: 0,
    periodicDeposit: 1,
  }).fvFromPmt;

  const requiredPvOnly = unitPv > 0 ? target / unitPv : target;
  const remainingForPv = Math.max(0, target - current.fvFromPmt);
  const requiredPvWithCurrentPmt = unitPv > 0 ? remainingForPv / unitPv : remainingForPv;

  const remainingForPmt = Math.max(0, target - current.fvFromPv);
  const requiredPmtWithCurrentPv = unitPmt > 0 ? remainingForPmt / unitPmt : 0;
  const requiredPmtOnly = unitPmt > 0 ? target / unitPmt : 0;

  return {
    targetFutureValue: target,
    currentProjectedFv: current.futureValue,
    shortfallOrSurplus: current.futureValue - target,
    requiredPvOnly,
    requiredPvWithCurrentPmt,
    requiredPmtWithCurrentPv,
    requiredPmtOnly,
    onTrack: current.futureValue >= target,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Generates a UTF-8 BOM Excel-compatible CSV export of summary metrics,
 * compounding comparison table, and full year-by-year growth schedule.
 */
export function buildFutureValueCsv(
  input: FutureValueInput,
  result: FutureValueResult,
  compoundingRows: CompoundingComparisonRow[],
  currencyCode: string
): string {
  const lines: string[] = [];
  const pushRow = (cols: Array<string | number>) => lines.push(cols.map(escapeCsvCell).join(','));

  pushRow(['NexusCalculator Future Value Report', currencyCode, `${input.years} Years`]);
  pushRow([]);
  pushRow(['Metric', 'Value']);
  pushRow(['Starting Present Value (PV)', input.presentValue.toFixed(2)]);
  pushRow(['Periodic Deposit (PMT)', input.periodicDeposit.toFixed(2)]);
  pushRow(['Deposit Frequency', input.depositFrequency]);
  pushRow(['Deposit Timing', input.depositTiming]);
  pushRow(['Nominal Annual Rate (%)', input.annualRatePct.toFixed(2)]);
  pushRow(['Compounding Frequency', input.compoundingFrequency]);
  pushRow(['Effective Annual Rate (EAR %)', result.effectiveAnnualRatePct.toFixed(3)]);
  pushRow(['Nominal Future Value (FV)', result.futureValue.toFixed(2)]);
  pushRow(['FV from Starting Lump Sum', result.fvFromPv.toFixed(2)]);
  pushRow(['FV from Periodic Deposits', result.fvFromPmt.toFixed(2)]);
  pushRow(['Total Principal Invested', result.totalInvested.toFixed(2)]);
  pushRow(['Total Compound Interest', result.totalInterest.toFixed(2)]);
  pushRow(['Inflation-Adjusted Real FV', result.realFutureValue.toFixed(2)]);
  pushRow(['After-Tax Future Value', result.afterTaxFutureValue.toFixed(2)]);

  pushRow([]);
  pushRow([
    'Compounding Frequency',
    'EAR (%)',
    'Period Rate (%)',
    'FV End of Period',
    'FV Beginning of Period',
    'Interest (End)',
    'Gain vs Annual',
  ]);
  for (const r of compoundingRows) {
    pushRow([
      r.frequency,
      r.effectiveAnnualRatePct.toFixed(3),
      r.periodicRatePct.toFixed(4),
      r.fvEnd.toFixed(2),
      r.fvBeginning.toFixed(2),
      r.interestEnd.toFixed(2),
      r.deltaVsAnnual.toFixed(2),
    ]);
  }

  pushRow([]);
  pushRow([
    'Year',
    'Starting Balance',
    'Annual Contributions',
    'Annual Interest',
    'Ending Balance',
    'Cumulative Invested',
    'Cumulative Interest',
    'Real Balance (Inflation-Adjusted)',
  ]);
  for (const row of result.schedule) {
    pushRow([
      row.year,
      row.startingBalance.toFixed(2),
      row.annualContribution.toFixed(2),
      row.annualInterest.toFixed(2),
      row.endingBalance.toFixed(2),
      row.cumulativeInvested.toFixed(2),
      row.cumulativeInterest.toFixed(2),
      row.realEndingBalance.toFixed(2),
    ]);
  }

  return '\uFEFF' + lines.join('\r\n');
}
