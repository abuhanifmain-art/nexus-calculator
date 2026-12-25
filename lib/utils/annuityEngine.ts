/**
 * 2026 3-Mode Annuity Engine: Accumulation (FV/PV), Immediate Payout (PMT/Exclusion Ratio) & Deferred 2-Stage
 * Pure TypeScript, Zero Dependencies
 *
 * Modes:
 *  1. Accumulation (FV & PV of Ordinary / Annuity Due, Lump Sum + Periodic + COLA Escalation + M&E Fee Drag + Inflation + RFC-4180 CSV)
 *  2. Immediate Payout Solver (Periodic PMT from Lump Sum + Reverse Required Lump Sum for Target Income + Tax Exclusion Ratio)
 *  3. Two-Stage Deferred Annuity (Accumulate N Years -> Annuitize M Years into Guaranteed Income)
 */

export type AnnuityCurrency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';
export type AnnuityFrequency = 12 | 4 | 2 | 1;
export type AnnuityTiming = 'ordinary' | 'due';
export type AnnuityTab = 'accumulate' | 'payout' | 'deferred';

export interface AnnuityAccumInputs {
  startingPrincipal: number;
  periodicContribution: number;
  annualRatePct: number;
  annualFeePct: number;
  years: number;
  frequency: AnnuityFrequency;
  timing: AnnuityTiming;
  annualContributionGrowthPct: number;
  inflationRatePct: number;
}

export interface AnnuityYearRow {
  year: number;
  cumulativePrincipal: number;
  netBalance: number;
  grossNoFeeBalance: number;
  feeDragCumulative: number;
  realBalance: number;
}

export interface AnnuityAccumResult {
  years: number;
  totalPeriods: number;
  netAnnualRatePct: number;
  totalPrincipalContributed: number;
  futureValue: number;
  presentValueOfPayments: number;
  grossNoFeeFutureValue: number;
  totalFeeDrag: number;
  totalInterestEarned: number;
  realFutureValue: number;
  ordinaryVsDueDelta: number; // extra FV earned by Due vs Ordinary
  yearlySchedule: AnnuityYearRow[];
}

export interface ImmediatePayoutInputs {
  lumpSum: number;
  targetPeriodicPayment: number;
  annualRatePct: number;
  annualFeePct: number;
  payoutYears: number;
  frequency: AnnuityFrequency;
  timing: AnnuityTiming;
  annualColaPct: number;
  marginalTaxRatePct: number;
}

export interface ImmediatePayoutResult {
  year1PeriodicPayment: number;
  year1AnnualIncome: number;
  finalYearPeriodicPayment: number;
  totalGrossPayouts: number;
  totalInterestInPayouts: number;
  exclusionRatioPct: number;
  taxFreePortionPerPayment: number;
  taxablePortionPerPayment: number;
  afterTaxYear1Payment: number;
  payoutRatePctOfPrincipal: number;
  requiredLumpSumForTarget: number;
  ordinaryVsDuePaymentDiff: number;
}

export interface DeferredAnnuityInputs {
  accum: AnnuityAccumInputs;
  payoutYears: number;
  payoutAnnualRatePct: number;
  payoutAnnualFeePct: number;
  payoutColaPct: number;
  marginalTaxRatePct: number;
}

export interface DeferredAnnuityResult {
  accumulation: AnnuityAccumResult;
  payout: ImmediatePayoutResult;
  totalOriginalContributions: number;
  totalLifetimeInterest: number;
  effectiveIncomeYieldOnCostPct: number;
}

export interface AnnuityPreset {
  id: 'usDeferred' | 'esImmediate250k' | 'frTarget1500' | 'deAnspar500';
  tab: AnnuityTab;
  currency: AnnuityCurrency;
  startingPrincipal: number;
  periodicContribution: number;
  annualRatePct: number;
  annualFeePct: number;
  years: number;
  frequency: AnnuityFrequency;
  timing: AnnuityTiming;
  inflationRatePct: number;
  lumpSum: number;
  targetPeriodicPayment: number;
  payoutYears: number;
  payoutRatePct: number;
  marginalTaxRatePct: number;
}

export const ANNUITY_PRESETS: readonly AnnuityPreset[] = [
  {
    id: 'usDeferred',
    tab: 'deferred',
    currency: 'USD',
    startingPrincipal: 100000,
    periodicContribution: 1000,
    annualRatePct: 6.0,
    annualFeePct: 0.5,
    years: 15,
    frequency: 12,
    timing: 'ordinary',
    inflationRatePct: 2.5,
    lumpSum: 250000,
    targetPeriodicPayment: 2000,
    payoutYears: 20,
    payoutRatePct: 5.0,
    marginalTaxRatePct: 22,
  },
  {
    id: 'esImmediate250k',
    tab: 'payout',
    currency: 'EUR',
    startingPrincipal: 25000,
    periodicContribution: 500,
    annualRatePct: 4.8,
    annualFeePct: 0,
    years: 15,
    frequency: 12,
    timing: 'ordinary',
    inflationRatePct: 2.5,
    lumpSum: 250000,
    targetPeriodicPayment: 1500,
    payoutYears: 20,
    payoutRatePct: 4.8,
    marginalTaxRatePct: 21,
  },
  {
    id: 'frTarget1500',
    tab: 'payout',
    currency: 'EUR',
    startingPrincipal: 20000,
    periodicContribution: 500,
    annualRatePct: 3.6,
    annualFeePct: 0,
    years: 15,
    frequency: 12,
    timing: 'ordinary',
    inflationRatePct: 2.0,
    lumpSum: 256361,
    targetPeriodicPayment: 1500,
    payoutYears: 20,
    payoutRatePct: 3.6,
    marginalTaxRatePct: 18,
  },
  {
    id: 'deAnspar500',
    tab: 'accumulate',
    currency: 'EUR',
    startingPrincipal: 0,
    periodicContribution: 500,
    annualRatePct: 5.0,
    annualFeePct: 0,
    years: 20,
    frequency: 12,
    timing: 'ordinary',
    inflationRatePct: 2.5,
    lumpSum: 284179,
    targetPeriodicPayment: 1500,
    payoutYears: 25,
    payoutRatePct: 4.0,
    marginalTaxRatePct: 26.375,
  },
] as const;

export const ANNUITY_CURRENCY_META: Record<AnnuityCurrency, { symbol: string }> = {
  USD: { symbol: '$' },
  EUR: { symbol: '€' },
  GBP: { symbol: '£' },
  CAD: { symbol: 'CA$' },
  CHF: { symbol: 'CHF ' },
};

function clampFinite(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function runAccumulationCore(
  c0: number,
  pmt: number,
  annualRatePct: number,
  annualFeePct: number,
  years: number,
  m: AnnuityFrequency,
  timing: AnnuityTiming,
  contribGrowthPct: number,
  inflationPct: number
): {
  totalPrincipal: number;
  fvNet: number;
  pvPayments: number;
  fvGross: number;
  schedule: AnnuityYearRow[];
} {
  const rNet = (annualRatePct - annualFeePct) / 100 / m;
  const rGross = annualRatePct / 100 / m;
  const g = contribGrowthPct / 100;

  let balNet = c0;
  let balGross = c0;
  let totalPrincipal = c0;
  let pvPayments = 0;

  const schedule: AnnuityYearRow[] = [
    {
      year: 0,
      cumulativePrincipal: c0,
      netBalance: c0,
      grossNoFeeBalance: c0,
      feeDragCumulative: 0,
      realBalance: c0,
    },
  ];

  let periodCounter = 0;
  for (let y = 1; y <= years; y++) {
    const pmtThisYear = pmt * Math.pow(1 + g, y - 1);
    for (let p = 1; p <= m; p++) {
      periodCounter++;
      if (timing === 'due') {
        balNet = (balNet + pmtThisYear) * (1 + rNet);
        balGross = (balGross + pmtThisYear) * (1 + rGross);
        const discExp = periodCounter - 1;
        pvPayments += rNet <= -1 ? pmtThisYear : pmtThisYear / Math.pow(1 + rNet, discExp);
      } else {
        balNet = balNet * (1 + rNet) + pmtThisYear;
        balGross = balGross * (1 + rGross) + pmtThisYear;
        pvPayments += rNet <= -1 ? pmtThisYear : pmtThisYear / Math.pow(1 + rNet, periodCounter);
      }
      totalPrincipal += pmtThisYear;
    }

    balNet = Math.max(0, balNet);
    balGross = Math.max(0, balGross);
    const inflFactor = Math.pow(1 + inflationPct / 100, y);

    schedule.push({
      year: y,
      cumulativePrincipal: totalPrincipal,
      netBalance: balNet,
      grossNoFeeBalance: balGross,
      feeDragCumulative: Math.max(0, balGross - balNet),
      realBalance: balNet / inflFactor,
    });
  }

  return { totalPrincipal, fvNet: balNet, pvPayments, fvGross: balGross, schedule };
}

/**
 * Mode 1: Annuity Accumulation (Future Value + Present Value of Periodic Stream + Fee Drag + Real Value)
 */
export function calculateAnnuityAccumulation(inputs: AnnuityAccumInputs): AnnuityAccumResult {
  const c0 = clampFinite(inputs.startingPrincipal, 0, 100_000_000);
  const pmt = clampFinite(inputs.periodicContribution, 0, 5_000_000);
  const annualRatePct = clampFinite(inputs.annualRatePct, -10, 25);
  const annualFeePct = clampFinite(inputs.annualFeePct, 0, 8);
  const years = Math.round(clampFinite(inputs.years, 1, 50));
  const m = inputs.frequency;
  const gPct = clampFinite(inputs.annualContributionGrowthPct, 0, 15);
  const inflPct = clampFinite(inputs.inflationRatePct, 0, 15);

  const main = runAccumulationCore(c0, pmt, annualRatePct, annualFeePct, years, m, inputs.timing, gPct, inflPct);
  const ord =
    inputs.timing === 'ordinary'
      ? main
      : runAccumulationCore(c0, pmt, annualRatePct, annualFeePct, years, m, 'ordinary', gPct, inflPct);
  const due =
    inputs.timing === 'due'
      ? main
      : runAccumulationCore(c0, pmt, annualRatePct, annualFeePct, years, m, 'due', gPct, inflPct);

  const realFutureValue = main.fvNet / Math.pow(1 + inflPct / 100, years);

  return {
    years,
    totalPeriods: years * m,
    netAnnualRatePct: annualRatePct - annualFeePct,
    totalPrincipalContributed: main.totalPrincipal,
    futureValue: main.fvNet,
    presentValueOfPayments: main.pvPayments,
    grossNoFeeFutureValue: main.fvGross,
    totalFeeDrag: Math.max(0, main.fvGross - main.fvNet),
    totalInterestEarned: main.fvNet - main.totalPrincipal,
    realFutureValue,
    ordinaryVsDueDelta: Math.max(0, due.fvNet - ord.fvNet),
    yearlySchedule: main.schedule,
  };
}

function unitAnnuityPvFactor(
  years: number,
  m: AnnuityFrequency,
  rNet: number,
  timing: AnnuityTiming,
  colaPct: number
): { pvFactor: number; grossSumFactor: number; finalYearFactor: number } {
  const g = colaPct / 100;
  let pvFactor = 0;
  let grossSumFactor = 0;
  let periodIdx = 0;

  for (let y = 0; y < years; y++) {
    const scale = Math.pow(1 + g, y);
    for (let p = 1; p <= m; p++) {
      periodIdx++;
      const exp = timing === 'due' ? periodIdx - 1 : periodIdx;
      pvFactor += rNet <= -1 ? scale : scale / Math.pow(1 + rNet, exp);
      grossSumFactor += scale;
    }
  }
  const finalYearFactor = Math.pow(1 + g, Math.max(0, years - 1));
  return { pvFactor, grossSumFactor, finalYearFactor };
}

/**
 * Mode 2: Immediate Annuity Payout Solver (PMT from Lump Sum + Reverse Required PV + Exclusion Ratio)
 */
export function calculateImmediatePayout(inputs: ImmediatePayoutInputs): ImmediatePayoutResult {
  const lumpSum = clampFinite(inputs.lumpSum, 0, 100_000_000);
  const targetPmt = clampFinite(inputs.targetPeriodicPayment, 0, 5_000_000);
  const annualRatePct = clampFinite(inputs.annualRatePct, 0, 25);
  const annualFeePct = clampFinite(inputs.annualFeePct, 0, 8);
  const years = Math.round(clampFinite(inputs.payoutYears, 1, 50));
  const m = inputs.frequency;
  const colaPct = clampFinite(inputs.annualColaPct, 0, 10);
  const taxRatePct = clampFinite(inputs.marginalTaxRatePct, 0, 60);

  const rNet = (annualRatePct - annualFeePct) / 100 / m;
  const active = unitAnnuityPvFactor(years, m, rNet, inputs.timing, colaPct);
  const ord = unitAnnuityPvFactor(years, m, rNet, 'ordinary', colaPct);
  const due = unitAnnuityPvFactor(years, m, rNet, 'due', colaPct);

  const year1PeriodicPayment = active.pvFactor > 0 ? lumpSum / active.pvFactor : 0;
  const year1AnnualIncome = year1PeriodicPayment * m;
  const finalYearPeriodicPayment = year1PeriodicPayment * active.finalYearFactor;
  const totalGrossPayouts = year1PeriodicPayment * active.grossSumFactor;
  const totalInterestInPayouts = totalGrossPayouts - lumpSum;

  const exclusionRatioPct =
    totalGrossPayouts > 0 ? Math.min(100, Math.max(0, (lumpSum / totalGrossPayouts) * 100)) : 100;
  const taxFreePortionPerPayment = year1PeriodicPayment * (exclusionRatioPct / 100);
  const taxablePortionPerPayment = Math.max(0, year1PeriodicPayment - taxFreePortionPerPayment);
  const afterTaxYear1Payment = year1PeriodicPayment - taxablePortionPerPayment * (taxRatePct / 100);

  const payoutRatePctOfPrincipal = lumpSum > 0 ? (year1AnnualIncome / lumpSum) * 100 : 0;
  const requiredLumpSumForTarget = targetPmt * active.pvFactor;

  const ordPmt = ord.pvFactor > 0 ? lumpSum / ord.pvFactor : 0;
  const duePmt = due.pvFactor > 0 ? lumpSum / due.pvFactor : 0;

  return {
    year1PeriodicPayment,
    year1AnnualIncome,
    finalYearPeriodicPayment,
    totalGrossPayouts,
    totalInterestInPayouts,
    exclusionRatioPct,
    taxFreePortionPerPayment,
    taxablePortionPerPayment,
    afterTaxYear1Payment,
    payoutRatePctOfPrincipal,
    requiredLumpSumForTarget,
    ordinaryVsDuePaymentDiff: Math.abs(ordPmt - duePmt),
  };
}

/**
 * Mode 3: Two-Stage Deferred Annuity (Accumulate N Years -> Annuitize M Years)
 */
export function calculateDeferredAnnuity(inputs: DeferredAnnuityInputs): DeferredAnnuityResult {
  const accumulation = calculateAnnuityAccumulation(inputs.accum);
  const payout = calculateImmediatePayout({
    lumpSum: accumulation.futureValue,
    targetPeriodicPayment: 0,
    annualRatePct: inputs.payoutAnnualRatePct,
    annualFeePct: inputs.payoutAnnualFeePct,
    payoutYears: inputs.payoutYears,
    frequency: inputs.accum.frequency,
    timing: inputs.accum.timing,
    annualColaPct: inputs.payoutColaPct,
    marginalTaxRatePct: inputs.marginalTaxRatePct,
  });

  // Override exclusion ratio based on ORIGINAL after-tax cost basis vs. total payouts
  const totalOriginalContributions = accumulation.totalPrincipalContributed;
  const totalLifetimeInterest = payout.totalGrossPayouts - totalOriginalContributions;
  const effectiveIncomeYieldOnCostPct =
    totalOriginalContributions > 0 ? (payout.year1AnnualIncome / totalOriginalContributions) * 100 : 0;

  return {
    accumulation,
    payout,
    totalOriginalContributions,
    totalLifetimeInterest,
    effectiveIncomeYieldOnCostPct,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export interface AnnuityCsvHeaders {
  year: string;
  principal: string;
  netBalance: string;
  grossNoFee: string;
  feeDrag: string;
  realBalance: string;
}

export function buildAnnuityCsv(result: AnnuityAccumResult, headers: AnnuityCsvHeaders): string {
  const head = [
    headers.year,
    headers.principal,
    headers.netBalance,
    headers.grossNoFee,
    headers.feeDrag,
    headers.realBalance,
  ]
    .map(csvEscape)
    .join(',');

  const rows = result.yearlySchedule.map((r) =>
    [
      r.year,
      r.cumulativePrincipal.toFixed(2),
      r.netBalance.toFixed(2),
      r.grossNoFeeBalance.toFixed(2),
      r.feeDragCumulative.toFixed(2),
      r.realBalance.toFixed(2),
    ]
      .map(csvEscape)
      .join(',')
  );

  return [head, ...rows].join('\r\n');
}
