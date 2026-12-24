/**
 * Pure TypeScript 3-Mode Annuity Payout & Retirement Drawdown Engine (Track B #35)
 * Supports:
 *  - Mode 1: Fixed-Term Annuity Payout (Ordinary End vs. Annuity Due Beginning, Residual Legacy Target,
 *            Inflation/COLA Purchasing Power Decay & Real Start Payout, Non-Qualified Exclusion Ratio vs.
 *            Qualified Pre-Tax After-Tax Payouts, Full Yearly Drawdown Schedule)
 *  - Mode 2: Fixed-Amount Longevity & True Perpetuity / Capital-Preservation Detector (fixes bogus n=999)
 *  - Mode 3: Reverse Nest Egg / Required Lump Sum Solver + 3%–7% Return Sensitivity Matrix
 *  - RFC-4180 Formula-Safe CSV Drawdown Exporter
 */

export type PayoutFrequency = "monthly" | "quarterly" | "semiannually" | "annually";
export type PayoutTiming = "end" | "beginning";
export type AnnuityTaxRegime = "non_qualified" | "qualified";

export interface FixedTermPayoutInputs {
  principal: number;
  annualReturnPct: number;
  payoutYears: number;
  frequency: PayoutFrequency;
  timing: PayoutTiming;
  targetLegacyBalance: number;
  inflationPct: number;
  taxRatePct: number;
  taxRegime: AnnuityTaxRegime;
}

export interface AnnuityYearRow {
  year: number;
  startingBalance: number;
  annualWithdrawal: number;
  annualInterest: number;
  annualTax: number;
  netAnnualWithdrawal: number;
  endingBalance: number;
  realAnnualWithdrawal: number;
}

export interface FixedTermPayoutResult {
  principal: number;
  targetLegacyBalance: number;
  periodsPerYear: number;
  totalPeriods: number;
  periodicPayout: number;
  annualPayout: number;
  afterTaxPeriodicPayout: number;
  afterTaxAnnualPayout: number;
  exclusionRatioPct: number;
  perpetuityPeriodicPayout: number;
  totalGrossWithdrawn: number;
  totalInterestEarned: number;
  totalTaxesPaid: number;
  totalAfterTaxWithdrawn: number;
  finalYearRealPeriodicPayout: number;
  purchasingPowerRetainedPct: number;
  realReturnRatePct: number;
  inflationIndexedStartPayout: number;
  yearlySchedule: AnnuityYearRow[];
}

export interface FixedAmountDurationInputs {
  principal: number;
  annualReturnPct: number;
  desiredPeriodicPayout: number;
  frequency: PayoutFrequency;
  timing: PayoutTiming;
  inflationPct: number;
  taxRatePct: number;
  taxRegime: AnnuityTaxRegime;
}

export interface FixedAmountDurationResult {
  principal: number;
  desiredPeriodicPayout: number;
  periodsPerYear: number;
  perpetuityPeriodicPayout: number;
  isPerpetual: boolean;
  exactPeriods: number;
  durationYears: number;
  durationMonths: number;
  totalGrossWithdrawn: number;
  totalInterestEarned: number;
  afterTaxPeriodicPayout: number;
  finalYearRealPeriodicPayout: number;
  yearlySchedule: AnnuityYearRow[];
}

export interface ReverseNestEggInputs {
  desiredPeriodicIncome: number;
  annualReturnPct: number;
  payoutYears: number;
  frequency: PayoutFrequency;
  timing: PayoutTiming;
  targetLegacyBalance: number;
}

export interface ReverseNestEggResult {
  desiredPeriodicIncome: number;
  desiredAnnualIncome: number;
  requiredPrincipal: number;
  perpetualPrincipal: number;
  totalGrossPayouts: number;
  impliedInterestEarned: number;
  rateSensitivity: Array<{
    annualReturnPct: number;
    requiredPrincipal: number;
  }>;
}

export interface AnnuityCsvLabels {
  year: string;
  startingBalance: string;
  annualWithdrawal: string;
  annualInterest: string;
  annualTax: string;
  netWithdrawal: string;
  realWithdrawal: string;
  endingBalance: string;
}

const FREQ_MAP: Record<PayoutFrequency, number> = {
  monthly: 12,
  quarterly: 4,
  semiannually: 2,
  annually: 1,
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function solvePayout(
  principal: number,
  periodicRate: number,
  totalPeriods: number,
  legacy: number,
  timing: PayoutTiming
): number {
  if (principal <= 0 || totalPeriods <= 0) return 0;
  const effLegacy = Math.min(principal, Math.max(0, legacy));
  if (periodicRate <= 1e-12) {
    return Math.max(0, (principal - effLegacy) / totalPeriods);
  }
  const discountFactor = Math.pow(1 + periodicRate, -totalPeriods);
  const numerator = (principal - effLegacy * discountFactor) * periodicRate;
  const denominator = 1 - discountFactor;
  const endPayout = denominator > 0 ? numerator / denominator : 0;
  return timing === "beginning" ? endPayout / (1 + periodicRate) : endPayout;
}

/**
 * Mode 1: Fixed-Term Annuity Payout with Residual Legacy, Timing, Inflation & Tax Exclusion Ratio
 */
export function calculateFixedTermPayout(
  inputs: FixedTermPayoutInputs
): FixedTermPayoutResult {
  const principal = clamp(inputs.principal, 0, 500_000_000);
  const annualReturnPct = clamp(inputs.annualReturnPct, 0, 40);
  const payoutYears = Math.round(clamp(inputs.payoutYears, 1, 60));
  const periodsPerYear = FREQ_MAP[inputs.frequency] || 12;
  const totalPeriods = payoutYears * periodsPerYear;
  const targetLegacyBalance = clamp(inputs.targetLegacyBalance, 0, principal);
  const inflationPct = clamp(inputs.inflationPct, 0, 20);
  const taxRatePct = clamp(inputs.taxRatePct, 0, 60);

  const r = annualReturnPct / 100 / periodsPerYear;
  const periodicPayout = solvePayout(
    principal,
    r,
    totalPeriods,
    targetLegacyBalance,
    inputs.timing
  );
  const annualPayout = periodicPayout * periodsPerYear;
  const perpetuityPeriodicPayout =
    r > 1e-12
      ? inputs.timing === "beginning"
        ? (principal * r) / (1 + r)
        : principal * r
      : 0;

  const totalGrossWithdrawn = periodicPayout * totalPeriods;
  const totalInterestEarned = Math.max(
    0,
    totalGrossWithdrawn + targetLegacyBalance - principal
  );

  // IRS Exclusion Ratio (Non-Qualified taxes only interest fraction; Qualified taxes 100%)
  const principalReturned = Math.max(0, principal - targetLegacyBalance);
  const exclusionRatioPct =
    totalGrossWithdrawn > 0
      ? Math.min(100, Math.max(0, (principalReturned / totalGrossWithdrawn) * 100))
      : 0;
  const taxableFraction =
    inputs.taxRegime === "qualified" ? 1 : 1 - exclusionRatioPct / 100;
  const effectiveTaxDec = (taxRatePct / 100) * taxableFraction;

  const afterTaxPeriodicPayout = periodicPayout * (1 - effectiveTaxDec);
  const afterTaxAnnualPayout = afterTaxPeriodicPayout * periodsPerYear;
  const totalTaxesPaid = totalGrossWithdrawn * effectiveTaxDec;
  const totalAfterTaxWithdrawn = totalGrossWithdrawn - totalTaxesPaid;

  // Inflation purchasing power & inflation-indexed growing payout
  const infDec = inflationPct / 100;
  const finalInflationDivisor = Math.pow(1 + infDec, payoutYears);
  const finalYearRealPeriodicPayout =
    finalInflationDivisor > 0 ? periodicPayout / finalInflationDivisor : periodicPayout;
  const purchasingPowerRetainedPct =
    periodicPayout > 0 ? (finalYearRealPeriodicPayout / periodicPayout) * 100 : 100;
  const realReturnRatePct =
    ((1 + annualReturnPct / 100) / (1 + infDec) - 1) * 100;

  // Growing annuity starting payout (indexing withdrawals each period by inflation)
  const gPeriod = Math.pow(1 + infDec, 1 / periodsPerYear) - 1;
  let inflationIndexedStartPayout = periodicPayout;
  if (infDec > 1e-6 && principal > 0) {
    const pvLegacy =
      r > 1e-12 ? targetLegacyBalance * Math.pow(1 + r, -totalPeriods) : targetLegacyBalance;
    const netPv = Math.max(0, principal - pvLegacy);
    let pvFactor = 0;
    if (Math.abs(r - gPeriod) < 1e-9) {
      pvFactor = totalPeriods / (1 + r);
    } else {
      pvFactor =
        (1 - Math.pow((1 + gPeriod) / (1 + r), totalPeriods)) / (r - gPeriod);
    }
    if (inputs.timing === "beginning") pvFactor *= 1 + r;
    inflationIndexedStartPayout = pvFactor > 0 ? netPv / pvFactor : 0;
  }

  // Exact period-by-period simulation aggregated into Yearly Schedule
  const yearlySchedule: AnnuityYearRow[] = [];
  let balance = principal;
  for (let yr = 1; yr <= payoutYears; yr++) {
    const startingBalance = balance;
    let annualWithdrawal = 0;
    let annualInterest = 0;

    for (let p = 0; p < periodsPerYear; p++) {
      if (inputs.timing === "beginning") {
        const w = Math.min(balance, periodicPayout);
        balance = Math.max(0, balance - w);
        const interest = balance * r;
        balance += interest;
        annualWithdrawal += w;
        annualInterest += interest;
      } else {
        const interest = balance * r;
        balance += interest;
        const w =
          yr === payoutYears && p === periodsPerYear - 1
            ? Math.max(0, balance - targetLegacyBalance)
            : Math.min(balance, periodicPayout);
        balance = Math.max(0, balance - w);
        annualWithdrawal += w;
        annualInterest += interest;
      }
    }

    if (yr === payoutYears && Math.abs(balance - targetLegacyBalance) < 0.05) {
      balance = targetLegacyBalance;
    }

    const annualTax = annualWithdrawal * effectiveTaxDec;
    const netAnnualWithdrawal = annualWithdrawal - annualTax;
    const realAnnualWithdrawal = annualWithdrawal / Math.pow(1 + infDec, yr);

    yearlySchedule.push({
      year: yr,
      startingBalance,
      annualWithdrawal,
      annualInterest,
      annualTax,
      netAnnualWithdrawal,
      endingBalance: balance,
      realAnnualWithdrawal,
    });
  }

  return {
    principal,
    targetLegacyBalance,
    periodsPerYear,
    totalPeriods,
    periodicPayout,
    annualPayout,
    afterTaxPeriodicPayout,
    afterTaxAnnualPayout,
    exclusionRatioPct,
    perpetuityPeriodicPayout,
    totalGrossWithdrawn,
    totalInterestEarned,
    totalTaxesPaid,
    totalAfterTaxWithdrawn,
    finalYearRealPeriodicPayout,
    purchasingPowerRetainedPct,
    realReturnRatePct,
    inflationIndexedStartPayout,
    yearlySchedule,
  };
}

/**
 * Mode 2: Fixed-Amount Longevity & True Perpetuity Detector
 */
export function calculateFixedAmountDuration(
  inputs: FixedAmountDurationInputs
): FixedAmountDurationResult {
  const principal = clamp(inputs.principal, 0, 500_000_000);
  const annualReturnPct = clamp(inputs.annualReturnPct, 0, 40);
  const desiredPeriodicPayout = clamp(inputs.desiredPeriodicPayout, 0, 50_000_000);
  const periodsPerYear = FREQ_MAP[inputs.frequency] || 12;
  const inflationPct = clamp(inputs.inflationPct, 0, 20);
  const taxRatePct = clamp(inputs.taxRatePct, 0, 60);

  const r = annualReturnPct / 100 / periodsPerYear;
  const perpetuityPeriodicPayout =
    r > 1e-12
      ? inputs.timing === "beginning"
        ? (principal * r) / (1 + r)
        : principal * r
      : 0;

  const infDec = inflationPct / 100;

  // True perpetuity check (fixes bogus n=999 hack & division by zero)
  if (
    principal <= 0 ||
    desiredPeriodicPayout <= 0 ||
    (r > 1e-12 && desiredPeriodicPayout <= perpetuityPeriodicPayout + 1e-9)
  ) {
    const isPerp = principal > 0;
    const effectiveTaxDec =
      inputs.taxRegime === "qualified" ? taxRatePct / 100 : taxRatePct / 100; // Perpetual withdrawals are 100% earnings
    const afterTaxPeriodicPayout = desiredPeriodicPayout * (1 - effectiveTaxDec);

    const yearlySchedule: AnnuityYearRow[] = [];
    let balance = principal;
    for (let yr = 1; yr <= 30 && principal > 0; yr++) {
      const startingBalance = balance;
      let annualWithdrawal = 0;
      let annualInterest = 0;
      for (let p = 0; p < periodsPerYear; p++) {
        if (inputs.timing === "beginning") {
          balance = Math.max(0, balance - desiredPeriodicPayout);
          const interest = balance * r;
          balance += interest;
          annualWithdrawal += desiredPeriodicPayout;
          annualInterest += interest;
        } else {
          const interest = balance * r;
          balance = balance + interest - desiredPeriodicPayout;
          annualWithdrawal += desiredPeriodicPayout;
          annualInterest += interest;
        }
      }
      const annualTax = annualWithdrawal * effectiveTaxDec;
      yearlySchedule.push({
        year: yr,
        startingBalance,
        annualWithdrawal,
        annualInterest,
        annualTax,
        netAnnualWithdrawal: annualWithdrawal - annualTax,
        endingBalance: balance,
        realAnnualWithdrawal: annualWithdrawal / Math.pow(1 + infDec, yr),
      });
    }

    return {
      principal,
      desiredPeriodicPayout,
      periodsPerYear,
      perpetuityPeriodicPayout,
      isPerpetual: isPerp,
      exactPeriods: 0,
      durationYears: 0,
      durationMonths: 0,
      totalGrossWithdrawn: desiredPeriodicPayout * periodsPerYear * 30,
      totalInterestEarned:
        yearlySchedule.reduce((acc, row) => acc + row.annualInterest, 0),
      afterTaxPeriodicPayout,
      finalYearRealPeriodicPayout:
        desiredPeriodicPayout / Math.pow(1 + infDec, 30),
      yearlySchedule,
    };
  }

  let exactPeriods = 0;
  if (r <= 1e-12) {
    exactPeriods = principal / desiredPeriodicPayout;
  } else if (inputs.timing === "end") {
    exactPeriods =
      -Math.log(1 - (principal * r) / desiredPeriodicPayout) / Math.log(1 + r);
  } else {
    const effPmt = desiredPeriodicPayout * (1 + r);
    exactPeriods =
      -Math.log(1 - (principal * r) / effPmt) / Math.log(1 + r);
  }

  const totalMonthsRounded = Math.round((exactPeriods / periodsPerYear) * 12);
  const durationYears = Math.floor(totalMonthsRounded / 12);
  const durationMonths = totalMonthsRounded % 12;

  const totalGrossWithdrawn = desiredPeriodicPayout * exactPeriods;
  const totalInterestEarned = Math.max(0, totalGrossWithdrawn - principal);

  const exclusionRatio =
    totalGrossWithdrawn > 0
      ? Math.min(1, principal / totalGrossWithdrawn)
      : 0;
  const taxableFraction =
    inputs.taxRegime === "qualified" ? 1 : 1 - exclusionRatio;
  const effectiveTaxDec = (taxRatePct / 100) * taxableFraction;
  const afterTaxPeriodicPayout = desiredPeriodicPayout * (1 - effectiveTaxDec);

  const maxSimYears = Math.min(80, Math.ceil(exactPeriods / periodsPerYear));
  const yearlySchedule: AnnuityYearRow[] = [];
  let balance = principal;
  for (let yr = 1; yr <= maxSimYears && balance > 0.01; yr++) {
    const startingBalance = balance;
    let annualWithdrawal = 0;
    let annualInterest = 0;
    for (let p = 0; p < periodsPerYear && balance > 0.01; p++) {
      if (inputs.timing === "beginning") {
        const w = Math.min(balance, desiredPeriodicPayout);
        balance = Math.max(0, balance - w);
        const interest = balance * r;
        balance += interest;
        annualWithdrawal += w;
        annualInterest += interest;
      } else {
        const interest = balance * r;
        balance += interest;
        const w = Math.min(balance, desiredPeriodicPayout);
        balance = Math.max(0, balance - w);
        annualWithdrawal += w;
        annualInterest += interest;
      }
      if (balance < 0.01) balance = 0;
    }
    const annualTax = annualWithdrawal * effectiveTaxDec;
    yearlySchedule.push({
      year: yr,
      startingBalance,
      annualWithdrawal,
      annualInterest,
      annualTax,
      netAnnualWithdrawal: annualWithdrawal - annualTax,
      endingBalance: balance,
      realAnnualWithdrawal: annualWithdrawal / Math.pow(1 + infDec, yr),
    });
  }

  return {
    principal,
    desiredPeriodicPayout,
    periodsPerYear,
    perpetuityPeriodicPayout,
    isPerpetual: false,
    exactPeriods,
    durationYears,
    durationMonths,
    totalGrossWithdrawn,
    totalInterestEarned,
    afterTaxPeriodicPayout,
    finalYearRealPeriodicPayout:
      desiredPeriodicPayout / Math.pow(1 + infDec, Math.max(1, exactPeriods / periodsPerYear)),
    yearlySchedule,
  };
}

/**
 * Mode 3: Reverse Nest Egg / Required Lump Sum Solver
 */
export function solveRequiredLumpSum(
  inputs: ReverseNestEggInputs
): ReverseNestEggResult {
  const desiredPeriodicIncome = clamp(inputs.desiredPeriodicIncome, 0, 50_000_000);
  const annualReturnPct = clamp(inputs.annualReturnPct, 0, 40);
  const payoutYears = Math.round(clamp(inputs.payoutYears, 1, 60));
  const periodsPerYear = FREQ_MAP[inputs.frequency] || 12;
  const totalPeriods = payoutYears * periodsPerYear;
  const targetLegacy = clamp(inputs.targetLegacyBalance, 0, 500_000_000);

  const pvAtRate = (ratePct: number): number => {
    const r = ratePct / 100 / periodsPerYear;
    if (r <= 1e-12) {
      return desiredPeriodicIncome * totalPeriods + targetLegacy;
    }
    const factor = (1 - Math.pow(1 + r, -totalPeriods)) / r;
    const pvPayouts =
      desiredPeriodicIncome * factor * (inputs.timing === "beginning" ? 1 + r : 1);
    const pvLegacy = targetLegacy * Math.pow(1 + r, -totalPeriods);
    return pvPayouts + pvLegacy;
  };

  const requiredPrincipal = pvAtRate(annualReturnPct);
  const desiredAnnualIncome = desiredPeriodicIncome * periodsPerYear;
  const perpetualPrincipal =
    annualReturnPct > 1e-6
      ? desiredAnnualIncome / (annualReturnPct / 100)
      : 0;
  const totalGrossPayouts = desiredPeriodicIncome * totalPeriods;
  const impliedInterestEarned = Math.max(
    0,
    totalGrossPayouts + targetLegacy - requiredPrincipal
  );

  const rateSensitivity = [3, 4, 5, 6, 7].map((ratePct) => ({
    annualReturnPct: ratePct,
    requiredPrincipal: pvAtRate(ratePct),
  }));

  return {
    desiredPeriodicIncome,
    desiredAnnualIncome,
    requiredPrincipal,
    perpetualPrincipal,
    totalGrossPayouts,
    impliedInterestEarned,
    rateSensitivity,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  const isNumeric = /^-?\d+(?:\.\d+)?$/.test(s);
  const safe = !isNumeric && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * RFC-4180 Formula-Safe CSV Drawdown Exporter
 */
export function buildAnnuityPayoutCsv(
  rows: AnnuityYearRow[],
  labels: AnnuityCsvLabels
): string {
  const header = [
    csvEscape(labels.year),
    csvEscape(labels.startingBalance),
    csvEscape(labels.annualWithdrawal),
    csvEscape(labels.annualInterest),
    csvEscape(labels.annualTax),
    csvEscape(labels.netWithdrawal),
    csvEscape(labels.realWithdrawal),
    csvEscape(labels.endingBalance),
  ].join(",");

  const body = rows.map((r) =>
    [
      csvEscape(r.year),
      csvEscape(r.startingBalance.toFixed(2)),
      csvEscape(r.annualWithdrawal.toFixed(2)),
      csvEscape(r.annualInterest.toFixed(2)),
      csvEscape(r.annualTax.toFixed(2)),
      csvEscape(r.netAnnualWithdrawal.toFixed(2)),
      csvEscape(r.realAnnualWithdrawal.toFixed(2)),
      csvEscape(r.endingBalance.toFixed(2)),
    ].join(",")
  );

  return [header, ...body].join("\r\n");
}
