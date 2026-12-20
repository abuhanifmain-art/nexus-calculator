/**
 * Universal Interest Calculator Engine (Simple, Compound & Continuous)
 * Pure TypeScript, zero external dependencies.
 *
 * Features:
 * - All 7 interest regimes: Simple, Annual (1), Semi-Annual (2), Quarterly (4),
 *   Monthly (12), Daily (365), and Continuous (e^(r*t))
 * - Flexible horizon in Years, Months, or Days (Act/365 vs. German 30/360 commercial basis)
 * - Optional recurring Monthly and/or Annual contributions (end or beginning of period)
 * - Exact EAR / APY / TAE conversion & live 7-mode side-by-side comparison matrix
 * - Annual tax drag & Fisher real inflation-adjusted purchasing power (Year-0 deflated deposits)
 * - Exact logarithmic doubling time + Rule of 72 + Rule of 69.3
 * - Year-by-year & month-by-month schedules + RFC-4180 CSV export
 */

export type InterestCompoundingMode =
  | 'simple'
  | 'annually'
  | 'semiAnnually'
  | 'quarterly'
  | 'monthly'
  | 'daily'
  | 'continuously';

export type InterestTimeUnit = 'years' | 'months' | 'days';
export type DayCountBasis = 'act365' | '30_360';
export type DepositTiming = 'end' | 'beginning';

export interface InterestInput {
  principal: number;
  annualContribution: number;
  monthlyContribution: number;
  depositTiming: DepositTiming;
  annualRatePct: number;
  timeValue: number;
  timeUnit: InterestTimeUnit;
  dayCountBasis: DayCountBasis;
  compoundingMode: InterestCompoundingMode;
  taxRatePct: number;
  inflationRatePct: number;
}

export interface InterestModeComparisonRow {
  mode: InterestCompoundingMode;
  periodsPerYear: number | null; // null for simple, Infinity for continuously
  earPct: number;
  grossInterest: number;
  grossEndingBalance: number;
  afterTaxInterest: number;
  afterTaxEndingBalance: number;
  realEndingBalance: number;
  extraVsSimpleGross: number;
  extraVsSimpleNet: number;
}

export interface InterestMonthRow {
  periodIndex: number;
  year: number;
  elapsedYears: number;
  deposit: number;
  cumulativeDeposits: number;
  grossInterest: number;
  taxPaid: number;
  netInterest: number;
  grossEndingBalance: number;
  afterTaxEndingBalance: number;
  simpleEndingBalance: number;
  realAfterTaxBalance: number;
}

export interface InterestYearRow {
  year: number;
  elapsedYears: number;
  annualDeposits: number;
  cumulativeDeposits: number;
  annualGrossInterest: number;
  annualTaxPaid: number;
  annualNetInterest: number;
  grossEndingBalance: number;
  afterTaxEndingBalance: number;
  simpleEndingBalance: number;
  realAfterTaxBalance: number;
}

export interface InterestResult {
  // Core parameters normalized
  principal: number;
  totalRecurringDeposits: number;
  totalContributions: number;
  timeInYears: number;
  compoundingMode: InterestCompoundingMode;

  // Rates
  nominalRatePct: number;
  effectiveAnnualRatePct: number;
  afterTaxEarPct: number;
  realAfterTaxRatePct: number;

  // Totals (selected mode)
  grossEndingBalance: number;
  totalGrossInterest: number;
  totalTaxPaid: number;
  afterTaxEndingBalance: number;
  totalNetInterest: number;
  realAfterTaxEndingBalance: number;
  realPurchasingPowerGain: number;
  inflationErosion: number;

  // Simple vs. Compound benchmark
  simpleGrossEndingBalance: number;
  simpleGrossInterest: number;
  compoundBonusGross: number;
  compoundBonusNet: number;

  // Interest split & growth ratios
  interestShareOfBalancePct: number;
  principalShareOfBalancePct: number;
  contributionsShareOfBalancePct: number;
  totalGrowthMultiple: number;

  // Doubling time
  exactDoublingYears: number | null;
  ruleOf72Years: number | null;
  ruleOf693Years: number | null;

  // Full 7-mode comparison matrix
  modeComparison: InterestModeComparisonRow[];

  // Schedules
  monthlySchedule: InterestMonthRow[];
  yearlySchedule: InterestYearRow[];
}

export const ALL_COMPOUNDING_MODES: InterestCompoundingMode[] = [
  'simple',
  'annually',
  'semiAnnually',
  'quarterly',
  'monthly',
  'daily',
  'continuously',
];

export const DEFAULT_INTEREST_INPUT: InterestInput = {
  principal: 10000,
  annualContribution: 0,
  monthlyContribution: 0,
  depositTiming: 'end',
  annualRatePct: 5,
  timeValue: 10,
  timeUnit: 'years',
  dayCountBasis: 'act365',
  compoundingMode: 'monthly',
  taxRatePct: 0,
  inflationRatePct: 2.5,
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

/**
 * Returns numeric compounding periods per year (null for simple, Infinity for continuous).
 */
export function getPeriodsPerYear(mode: InterestCompoundingMode): number | null {
  switch (mode) {
    case 'simple':
      return null;
    case 'annually':
      return 1;
    case 'semiAnnually':
      return 2;
    case 'quarterly':
      return 4;
    case 'monthly':
      return 12;
    case 'daily':
      return 365;
    case 'continuously':
      return Infinity;
  }
}

/**
 * Computes exact Effective Annual Rate (EAR / APY / TAE) in decimal form from nominal annual rate `r`.
 */
export function computeEarDecimal(annualRatePct: number, mode: InterestCompoundingMode): number {
  const r = clamp(annualRatePct, 0, 100) / 100;
  if (r === 0) return 0;
  switch (mode) {
    case 'simple':
      return r;
    case 'annually':
      return r;
    case 'semiAnnually':
      return Math.pow(1 + r / 2, 2) - 1;
    case 'quarterly':
      return Math.pow(1 + r / 4, 4) - 1;
    case 'monthly':
      return Math.pow(1 + r / 12, 12) - 1;
    case 'daily':
      return Math.pow(1 + r / 365, 365) - 1;
    case 'continuously':
      return Math.exp(r) - 1;
  }
}

/**
 * Computes the exact growth factor over `dtYears` under a given compounding mode.
 */
function growthFactorForPeriod(
  r: number,
  mode: InterestCompoundingMode,
  dtYears: number,
): number {
  if (r === 0 || dtYears <= 0) return 1;
  switch (mode) {
    case 'simple':
      return 1 + r * dtYears;
    case 'annually':
      return Math.pow(1 + r, dtYears);
    case 'semiAnnually':
      return Math.pow(1 + r / 2, 2 * dtYears);
    case 'quarterly':
      return Math.pow(1 + r / 4, 4 * dtYears);
    case 'monthly':
      return Math.pow(1 + r / 12, 12 * dtYears);
    case 'daily':
      return Math.pow(1 + r / 365, 365 * dtYears);
    case 'continuously':
      return Math.exp(r * dtYears);
  }
}

interface ModeSimStep {
  periodIndex: number;
  elapsedYears: number;
  dtYears: number;
  deposit: number;
  cumulativeDeposits: number;
  grossInterest: number;
  taxPaid: number;
  netInterest: number;
  grossEndingBalance: number;
  afterTaxEndingBalance: number;
  realDepositPv: number;
}

interface ModeSimOutput {
  steps: ModeSimStep[];
  grossEndingBalance: number;
  afterTaxEndingBalance: number;
  totalContributions: number;
  totalRealDeposits: number;
  totalGrossInterest: number;
  totalTaxPaid: number;
  totalNetInterest: number;
}

/**
 * Simulates one compounding mode across monthly steps (plus any fractional final stub for days/decimal years).
 * - For `simple` mode, interest accrues strictly on deposited principal (never on prior interest).
 * - For compound/continuous modes, growth uses exact continuous/discrete compounding factors per step.
 * - Tax is settled at each 12-month boundary and at final horizon end.
 */
function simulateMode(
  input: {
    principal: number;
    annualContribution: number;
    monthlyContribution: number;
    depositTiming: DepositTiming;
    r: number;
    timeInYears: number;
    taxRate: number;
    inflationRate: number;
  },
  mode: InterestCompoundingMode,
): ModeSimOutput {
  const {
    principal,
    annualContribution,
    monthlyContribution,
    depositTiming,
    r,
    timeInYears,
    taxRate,
    inflationRate,
  } = input;

  const totalMonthsFloat = timeInYears * 12;
  const fullMonths = Math.floor(totalMonthsFloat + 1e-9);
  const remainderMonths = Math.max(0, totalMonthsFloat - fullMonths);
  const hasStub = remainderMonths > 1e-6;
  const totalSteps = Math.max(1, fullMonths + (hasStub ? 1 : 0));

  let grossBal = principal;
  let netBal = principal;
  let simplePrincipalBase = principal;
  let cumulativeDeposits = principal;
  let totalRealDeposits = principal;
  let totalGrossInterest = 0;
  let totalTaxPaid = 0;
  let ytdGrossOnNetTrack = 0;
  let elapsedYears = 0;

  const steps: ModeSimStep[] = [];

  for (let s = 1; s <= totalSteps; s++) {
    const isStubStep = hasStub && s === totalSteps;
    const isZeroMonthShortHorizon = fullMonths === 0;
    const dtYears = isZeroMonthShortHorizon
      ? timeInYears
      : isStubStep
        ? remainderMonths / 12
        : 1 / 12;

    // Deposits only occur on full monthly / annual steps (not tiny day stubs unless horizon < 1 month)
    let deposit = 0;
    if (!isStubStep && !isZeroMonthShortHorizon) {
      deposit += monthlyContribution;
      if (annualContribution > 0) {
        if (depositTiming === 'beginning' && (s - 1) % 12 === 0) {
          deposit += annualContribution;
        } else if (depositTiming === 'end' && s % 12 === 0) {
          deposit += annualContribution;
        }
      }
    }

    const startElapsed = elapsedYears;
    elapsedYears += dtYears;

    if (depositTiming === 'beginning' && deposit > 0) {
      grossBal += deposit;
      netBal += deposit;
      simplePrincipalBase += deposit;
    }

    let grossIntPreTaxTrack = 0;
    let grossIntNetTrack = 0;

    if (mode === 'simple') {
      // Strictly linear on deposited principal — never compounds on prior interest
      grossIntPreTaxTrack = simplePrincipalBase * r * dtYears;
      grossIntNetTrack = simplePrincipalBase * r * dtYears;
    } else {
      const factor = growthFactorForPeriod(r, mode, dtYears);
      grossIntPreTaxTrack = grossBal * (factor - 1);
      grossIntNetTrack = netBal * (factor - 1);
    }

    grossBal += grossIntPreTaxTrack;
    netBal += grossIntNetTrack;
    totalGrossInterest += grossIntPreTaxTrack;
    ytdGrossOnNetTrack += grossIntNetTrack;

    // Annual tax settlement at 12-month boundaries and final step
    let taxThisStep = 0;
    const isSettlement = (!isStubStep && s % 12 === 0) || s === totalSteps;
    if (taxRate > 0 && isSettlement) {
      taxThisStep = Math.max(0, ytdGrossOnNetTrack * taxRate);
      netBal = Math.max(0, netBal - taxThisStep);
      ytdGrossOnNetTrack = 0;
    }

    if (depositTiming === 'end' && deposit > 0) {
      grossBal += deposit;
      netBal += deposit;
      simplePrincipalBase += deposit;
    }

    cumulativeDeposits += deposit;
    const depTimeYears = depositTiming === 'beginning' ? startElapsed : elapsedYears;
    const realDepositPv =
      deposit > 0 ? deposit / Math.pow(1 + inflationRate, depTimeYears) : 0;
    totalRealDeposits += realDepositPv;
    totalTaxPaid += taxThisStep;

    steps.push({
      periodIndex: s,
      elapsedYears,
      dtYears,
      deposit,
      cumulativeDeposits,
      grossInterest: grossIntNetTrack,
      taxPaid: taxThisStep,
      netInterest: grossIntNetTrack - taxThisStep,
      grossEndingBalance: grossBal,
      afterTaxEndingBalance: netBal,
      realDepositPv,
    });
  }

  return {
    steps,
    grossEndingBalance: grossBal,
    afterTaxEndingBalance: netBal,
    totalContributions: cumulativeDeposits,
    totalRealDeposits,
    totalGrossInterest,
    totalTaxPaid,
    totalNetInterest: netBal - cumulativeDeposits,
  };
}

/**
 * Primary Universal Interest Calculator entry point.
 */
export function calculateInterest(rawInput: Partial<InterestInput> = {}): InterestResult {
  const merged: InterestInput = { ...DEFAULT_INTEREST_INPUT, ...rawInput };

  const principal = clamp(merged.principal, 0, 100_000_000);
  const annualContribution = clamp(merged.annualContribution, 0, 10_000_000);
  const monthlyContribution = clamp(merged.monthlyContribution, 0, 10_000_000);
  const annualRatePct = clamp(merged.annualRatePct, 0, 100);
  const taxRatePct = clamp(merged.taxRatePct, 0, 60);
  const inflationRatePct = clamp(merged.inflationRatePct, 0, 25);

  const maxTime =
    merged.timeUnit === 'years' ? 100 : merged.timeUnit === 'months' ? 1200 : 36500;
  const timeValue = clamp(merged.timeValue, 0.01, maxTime);

  const timeInYears =
    merged.timeUnit === 'years'
      ? timeValue
      : merged.timeUnit === 'months'
        ? timeValue / 12
        : merged.dayCountBasis === '30_360'
          ? timeValue / 360
          : timeValue / 365;

  const r = annualRatePct / 100;
  const taxRate = taxRatePct / 100;
  const inflationRate = inflationRatePct / 100;

  const simParams = {
    principal,
    annualContribution,
    monthlyContribution,
    depositTiming: merged.depositTiming,
    r,
    timeInYears,
    taxRate,
    inflationRate,
  };

  // Run all 7 modes to build exact comparison matrix + selected & simple baselines
  const simByMode: Record<InterestCompoundingMode, ModeSimOutput> = {
    simple: simulateMode(simParams, 'simple'),
    annually: simulateMode(simParams, 'annually'),
    semiAnnually: simulateMode(simParams, 'semiAnnually'),
    quarterly: simulateMode(simParams, 'quarterly'),
    monthly: simulateMode(simParams, 'monthly'),
    daily: simulateMode(simParams, 'daily'),
    continuously: simulateMode(simParams, 'continuously'),
  };

  const selectedSim = simByMode[merged.compoundingMode];
  const simpleSim = simByMode.simple;

  const finalInflDeflator = Math.pow(1 + inflationRate, timeInYears);

  const modeComparison: InterestModeComparisonRow[] = ALL_COMPOUNDING_MODES.map((mode) => {
    const sim = simByMode[mode];
    const ear = computeEarDecimal(annualRatePct, mode) * 100;
    return {
      mode,
      periodsPerYear: getPeriodsPerYear(mode),
      earPct: ear,
      grossInterest: sim.totalGrossInterest,
      grossEndingBalance: sim.grossEndingBalance,
      afterTaxInterest: sim.totalNetInterest,
      afterTaxEndingBalance: sim.afterTaxEndingBalance,
      realEndingBalance: sim.afterTaxEndingBalance / finalInflDeflator,
      extraVsSimpleGross: sim.grossEndingBalance - simpleSim.grossEndingBalance,
      extraVsSimpleNet: sim.afterTaxEndingBalance - simpleSim.afterTaxEndingBalance,
    };
  });

  // Build monthly and yearly schedules for selected mode alongside simple baseline
  const monthlySchedule: InterestMonthRow[] = [];
  const yearlySchedule: InterestYearRow[] = [];

  let yrDeposits = 0;
  let yrGross = 0;
  let yrTax = 0;
  let yrNet = 0;

  for (let i = 0; i < selectedSim.steps.length; i++) {
    const step = selectedSim.steps[i];
    const simpStep = simpleSim.steps[i];
    const yrNum = Math.max(1, Math.ceil(step.periodIndex / 12));
    const stepInfl = Math.pow(1 + inflationRate, step.elapsedYears);
    const realBal = step.afterTaxEndingBalance / stepInfl;

    monthlySchedule.push({
      periodIndex: step.periodIndex,
      year: yrNum,
      elapsedYears: step.elapsedYears,
      deposit: step.deposit,
      cumulativeDeposits: step.cumulativeDeposits,
      grossInterest: step.grossInterest,
      taxPaid: step.taxPaid,
      netInterest: step.netInterest,
      grossEndingBalance: step.grossEndingBalance,
      afterTaxEndingBalance: step.afterTaxEndingBalance,
      simpleEndingBalance: simpStep.afterTaxEndingBalance,
      realAfterTaxBalance: realBal,
    });

    yrDeposits += step.deposit;
    yrGross += step.grossInterest;
    yrTax += step.taxPaid;
    yrNet += step.netInterest;

    const isYearClose =
      step.periodIndex % 12 === 0 || i === selectedSim.steps.length - 1;
    if (isYearClose) {
      yearlySchedule.push({
        year: yrNum,
        elapsedYears: step.elapsedYears,
        annualDeposits: yrDeposits,
        cumulativeDeposits: step.cumulativeDeposits,
        annualGrossInterest: yrGross,
        annualTaxPaid: yrTax,
        annualNetInterest: yrNet,
        grossEndingBalance: step.grossEndingBalance,
        afterTaxEndingBalance: step.afterTaxEndingBalance,
        simpleEndingBalance: simpStep.afterTaxEndingBalance,
        realAfterTaxBalance: realBal,
      });
      yrDeposits = 0;
      yrGross = 0;
      yrTax = 0;
      yrNet = 0;
    }
  }

  const earDecimal = computeEarDecimal(annualRatePct, merged.compoundingMode);
  const afterTaxEarDecimal = earDecimal * (1 - taxRate);
  const realAfterTaxRateDecimal = (1 + afterTaxEarDecimal) / (1 + inflationRate) - 1;

  const realAfterTaxEndingBalance = selectedSim.afterTaxEndingBalance / finalInflDeflator;
  const realPurchasingPowerGain = realAfterTaxEndingBalance - selectedSim.totalRealDeposits;
  const inflationErosion = selectedSim.afterTaxEndingBalance - realAfterTaxEndingBalance;

  const totalRecurringDeposits = selectedSim.totalContributions - principal;
  const denom = Math.max(1e-9, selectedSim.afterTaxEndingBalance);
  const principalShareOfBalancePct = clamp((principal / denom) * 100, 0, 100);
  const contributionsShareOfBalancePct = clamp((totalRecurringDeposits / denom) * 100, 0, 100);
  const interestShareOfBalancePct = clamp(
    (Math.max(0, selectedSim.totalNetInterest) / denom) * 100,
    0,
    100,
  );
  const totalGrowthMultiple =
    selectedSim.totalContributions > 0
      ? selectedSim.afterTaxEndingBalance / selectedSim.totalContributions
      : 1;

  // Doubling times (pre-tax nominal regime)
  let exactDoublingYears: number | null = null;
  if (r > 0) {
    if (merged.compoundingMode === 'simple') {
      exactDoublingYears = 1 / r;
    } else if (merged.compoundingMode === 'continuously') {
      exactDoublingYears = Math.LN2 / r;
    } else {
      exactDoublingYears = Math.LN2 / Math.log(1 + earDecimal);
    }
  }

  return {
    principal,
    totalRecurringDeposits,
    totalContributions: selectedSim.totalContributions,
    timeInYears,
    compoundingMode: merged.compoundingMode,

    nominalRatePct: annualRatePct,
    effectiveAnnualRatePct: earDecimal * 100,
    afterTaxEarPct: afterTaxEarDecimal * 100,
    realAfterTaxRatePct: realAfterTaxRateDecimal * 100,

    grossEndingBalance: selectedSim.grossEndingBalance,
    totalGrossInterest: selectedSim.totalGrossInterest,
    totalTaxPaid: selectedSim.totalTaxPaid,
    afterTaxEndingBalance: selectedSim.afterTaxEndingBalance,
    totalNetInterest: selectedSim.totalNetInterest,
    realAfterTaxEndingBalance,
    realPurchasingPowerGain,
    inflationErosion,

    simpleGrossEndingBalance: simpleSim.grossEndingBalance,
    simpleGrossInterest: simpleSim.totalGrossInterest,
    compoundBonusGross: selectedSim.grossEndingBalance - simpleSim.grossEndingBalance,
    compoundBonusNet: selectedSim.afterTaxEndingBalance - simpleSim.afterTaxEndingBalance,

    interestShareOfBalancePct,
    principalShareOfBalancePct,
    contributionsShareOfBalancePct,
    totalGrowthMultiple,

    exactDoublingYears,
    ruleOf72Years: annualRatePct > 0 ? 72 / annualRatePct : null,
    ruleOf693Years: annualRatePct > 0 ? (Math.LN2 * 100) / annualRatePct : null,

    modeComparison,
    monthlySchedule,
    yearlySchedule,
  };
}

/**
 * Generates an RFC-4180 CSV export of either the yearly or monthly interest schedule.
 */
export function buildInterestCsv(
  result: InterestResult,
  mode: 'yearly' | 'monthly' = 'yearly',
): string {
  const fmt = (n: number) => n.toFixed(2);
  if (mode === 'monthly') {
    const header = [
      'Period',
      'Year',
      'Elapsed Years',
      'Deposit',
      'Cumulative Deposits',
      'Gross Interest',
      'Tax Paid',
      'Net Interest',
      'Gross Balance',
      'After-Tax Balance',
      'Simple Interest Balance',
      'Real Balance (Inflation-Adj)',
    ].join(',');
    const rows = result.monthlySchedule.map((r) =>
      [
        r.periodIndex,
        r.year,
        r.elapsedYears.toFixed(3),
        fmt(r.deposit),
        fmt(r.cumulativeDeposits),
        fmt(r.grossInterest),
        fmt(r.taxPaid),
        fmt(r.netInterest),
        fmt(r.grossEndingBalance),
        fmt(r.afterTaxEndingBalance),
        fmt(r.simpleEndingBalance),
        fmt(r.realAfterTaxBalance),
      ].join(','),
    );
    return [header, ...rows].join('\n');
  }

  const header = [
    'Year',
    'Elapsed Years',
    'Annual Deposits',
    'Cumulative Deposits',
    'Annual Gross Interest',
    'Annual Tax Paid',
    'Annual Net Interest',
    'Gross Balance',
    'After-Tax Balance',
    'Simple Interest Balance',
    'Real Balance (Inflation-Adj)',
  ].join(',');
  const rows = result.yearlySchedule.map((r) =>
    [
      r.year,
      r.elapsedYears.toFixed(3),
      fmt(r.annualDeposits),
      fmt(r.cumulativeDeposits),
      fmt(r.annualGrossInterest),
      fmt(r.annualTaxPaid),
      fmt(r.annualNetInterest),
      fmt(r.grossEndingBalance),
      fmt(r.afterTaxEndingBalance),
      fmt(r.simpleEndingBalance),
      fmt(r.realAfterTaxBalance),
    ].join(','),
  );
  return [header, ...rows].join('\n');
}
