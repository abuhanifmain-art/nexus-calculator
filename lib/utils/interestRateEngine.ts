/**
 * Interest Rate, Loan APR Reverse-Solver & Investment Rate Engine
 * Pure TypeScript, zero external dependencies.
 *
 * 3 Complete Institutional-Grade Modes:
 * 1. Loan Interest Rate / APR Reverse-Solver:
 *    - Solves exact Contract Nominal Rate, Effective Annual Rate (EAR/APY),
 *      and Fee-Adjusted True TILA APR / EU TAEG from Principal, Monthly Payment,
 *      Loan Term, Upfront Fees, and Monthly vs. Canadian Semi-Annual compounding.
 *    - Generates live Term-Trap Comparison Matrix (36–84 mo auto / 10–30 yr mortgage)
 *      and yearly amortization schedule + RFC-4180 CSV export.
 * 2. Investment / Savings Required Rate Solver:
 *    - Solves exact required Effective Annual Rate (APY/TAE) and equivalent
 *      Nominal Rate (APR/TIN) for lump-sum AND recurring monthly contributions,
 *      across 6 compounding frequencies, with Fisher inflation adjustment,
 *      pre-tax gross rate calculation, simple-vs-compound gap, Rule of 72,
 *      risk tier indicator, yearly growth schedule & CSV export.
 * 3. Nominal APR ↔ Effective APY/EAR Converter + Short-Term Flat-Fee APR Exposer:
 *    - Exact bidirectional conversion across all 6 compounding frequencies.
 *    - Payday / BNPL / flat-fee TILA Nominal APR (365/days) & Effective EAR calculator.
 */

export type InterestRateCompounding =
  | 'annually'
  | 'semiAnnually'
  | 'quarterly'
  | 'monthly'
  | 'daily'
  | 'continuously';

export type LoanCompoundingStandard = 'monthly' | 'canadian_semiannual';

export type RateRiskTier =
  | 'cash_treasury'
  | 'balanced_bonds'
  | 'global_equity'
  | 'high_risk_speculative';

export interface LoanRateInput {
  loanAmount: number;
  monthlyPayment: number;
  termMonths: number;
  upfrontFees: number;
  compoundingStandard: LoanCompoundingStandard;
}

export interface LoanTermTrapRow {
  termMonths: number;
  termYears: number;
  monthlyPayment: number;
  totalInterest: number;
  totalPaid: number;
  interestDeltaVsCurrent: number;
  isCurrentTerm: boolean;
}

export interface LoanYearRow {
  year: number;
  annualPayment: number;
  annualInterest: number;
  annualPrincipal: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
  endingBalance: number;
}

export interface LoanRateResult {
  status: 'ok' | 'payment_too_low' | 'invalid';
  loanAmount: number;
  monthlyPayment: number;
  termMonths: number;
  upfrontFees: number;
  netAmountFinanced: number;
  compoundingStandard: LoanCompoundingStandard;
  minZeroRatePayment: number;

  monthlyRatePct: number;
  nominalAnnualRatePct: number;
  effectiveAnnualRatePct: number;
  trueAprNominalPct: number;
  trueAprEffectivePct: number;

  totalPayments: number;
  totalInterest: number;
  totalFinanceCharge: number;
  interestToPrincipalPct: number;
  month1Interest: number;
  month1Principal: number;

  termComparison: LoanTermTrapRow[];
  yearlySchedule: LoanYearRow[];
}

export interface InvestmentRateInput {
  startingPrincipal: number;
  targetValue: number;
  years: number;
  monthlyContribution: number;
  compounding: InterestRateCompounding;
  inflationRatePct: number;
  taxRatePct: number;
}

export interface InvestmentYearRow {
  year: number;
  totalContributed: number;
  interestEarned: number;
  balance: number;
}

export interface CompoundingMatrixRow {
  compounding: InterestRateCompounding;
  periodsPerYear: number | null;
  nominalRatePct: number;
  effectiveRatePct: number;
  spreadBps: number;
}

export interface InvestmentRateResult {
  status: 'ok' | 'target_below_contributions' | 'invalid';
  startingPrincipal: number;
  targetValue: number;
  years: number;
  monthlyContribution: number;
  compounding: InterestRateCompounding;

  totalContributed: number;
  totalInterestNeeded: number;
  growthMultiple: number;

  requiredEffectiveAnnualRatePct: number;
  requiredNominalRatePct: number;
  simpleRateEquivalentPct: number;
  compoundAdvantagePctPts: number;
  fisherNominalRatePct: number;
  preTaxGrossRatePct: number;

  exactDoublingYears: number | null;
  ruleOf72Years: number | null;
  riskTier: RateRiskTier;

  compoundingMatrix: CompoundingMatrixRow[];
  yearlySchedule: InvestmentYearRow[];
}

export interface RateConverterInput {
  direction: 'nominal_to_effective' | 'effective_to_nominal';
  inputRatePct: number;
  compounding: InterestRateCompounding;
  feePrincipal: number;
  flatFee: number;
  termDays: number;
}

export interface RateConverterResult {
  direction: 'nominal_to_effective' | 'effective_to_nominal';
  compounding: InterestRateCompounding;
  nominalRatePct: number;
  effectiveRatePct: number;
  compoundingSpreadBps: number;
  matrix: CompoundingMatrixRow[];

  feePrincipal: number;
  flatFee: number;
  termDays: number;
  periodicFeePct: number;
  periodsPerYear: number;
  tilaNominalAprPct: number;
  effectiveAnnualEarPct: number;
  annualizedFeeCost: number;
}

export const DEFAULT_LOAN_RATE_INPUT: LoanRateInput = {
  loanAmount: 25000,
  monthlyPayment: 450,
  termMonths: 72,
  upfrontFees: 0,
  compoundingStandard: 'monthly',
};

export const DEFAULT_INVESTMENT_RATE_INPUT: InvestmentRateInput = {
  startingPrincipal: 15000,
  targetValue: 40000,
  years: 12,
  monthlyContribution: 0,
  compounding: 'monthly',
  inflationRatePct: 2.5,
  taxRatePct: 0,
};

export const DEFAULT_CONVERTER_INPUT: RateConverterInput = {
  direction: 'nominal_to_effective',
  inputRatePct: 20.0,
  compounding: 'daily',
  feePrincipal: 500,
  flatFee: 75,
  termDays: 14,
};

const ALL_COMPOUNDING: InterestRateCompounding[] = [
  'annually',
  'semiAnnually',
  'quarterly',
  'monthly',
  'daily',
  'continuously',
];

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

export function getCompoundingPeriods(compounding: InterestRateCompounding): number | null {
  switch (compounding) {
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
      return null;
  }
}

/**
 * Convert a Nominal Annual Rate (decimal) to Effective Annual Rate (decimal).
 */
export function nominalToEffective(
  nominalDec: number,
  compounding: InterestRateCompounding,
): number {
  if (nominalDec <= 0) return 0;
  const m = getCompoundingPeriods(compounding);
  if (m === null) return Math.exp(nominalDec) - 1;
  return Math.pow(1 + nominalDec / m, m) - 1;
}

/**
 * Convert an Effective Annual Rate (decimal) to Nominal Annual Rate (decimal).
 */
export function effectiveToNominal(
  effectiveDec: number,
  compounding: InterestRateCompounding,
): number {
  if (effectiveDec <= 0) return 0;
  const m = getCompoundingPeriods(compounding);
  if (m === null) return Math.log(1 + effectiveDec);
  return m * (Math.pow(1 + effectiveDec, 1 / m) - 1);
}

/**
 * Monthly payment given principal P, periodic monthly rate r_m (decimal), and n months.
 */
export function loanMonthlyPayment(principal: number, monthlyRateDec: number, nMonths: number): number {
  if (nMonths <= 0 || principal <= 0) return 0;
  if (monthlyRateDec <= 1e-14) return principal / nMonths;
  const factor = Math.pow(1 + monthlyRateDec, nMonths);
  return (principal * monthlyRateDec * factor) / (factor - 1);
}

/**
 * Solve exact periodic monthly interest rate r_m (decimal) such that
 * loanMonthlyPayment(principal, r_m, nMonths) === monthlyPayment.
 * Uses safeguarded Newton-Raphson with bisection fallback (< 1e-13 tolerance).
 */
export function solveMonthlyLoanRate(
  principal: number,
  monthlyPayment: number,
  nMonths: number,
): number | null {
  if (principal <= 0 || monthlyPayment <= 0 || nMonths <= 0) return null;
  const totalPaid = monthlyPayment * nMonths;
  if (totalPaid < principal - 1e-6) return null;
  if (Math.abs(totalPaid - principal) <= 1e-6) return 0;

  let lo = 0;
  let hi = 0.05; // 60% nominal APR initial upper bound
  while (loanMonthlyPayment(principal, hi, nMonths) < monthlyPayment && hi < 5.0) {
    hi *= 2;
  }
  if (loanMonthlyPayment(principal, hi, nMonths) < monthlyPayment) {
    return hi;
  }

  let r = (lo + hi) / 2;
  for (let iter = 0; iter < 120; iter++) {
    const f = loanMonthlyPayment(principal, r, nMonths) - monthlyPayment;
    if (Math.abs(f) < 1e-11 || hi - lo < 1e-14) break;
    if (f < 0) lo = r;
    else hi = r;

    // Numerical derivative for safe Newton step
    const h = Math.max(1e-8, r * 1e-6);
    const fPlus = loanMonthlyPayment(principal, r + h, nMonths) - monthlyPayment;
    const df = (fPlus - f) / h;

    const next = df > 1e-12 ? r - f / df : (lo + hi) / 2;
    r = next > lo && next < hi ? next : (lo + hi) / 2;
  }

  return r;
}

/**
 * Mode 1: Loan Interest Rate / APR Reverse-Solver
 */
export function solveLoanInterestRate(raw: LoanRateInput): LoanRateResult {
  const loanAmount = clamp(raw.loanAmount, 0, 1e9);
  const monthlyPayment = clamp(raw.monthlyPayment, 0, 1e8);
  const termMonths = Math.round(clamp(raw.termMonths, 1, 600));
  const upfrontFees = clamp(raw.upfrontFees, 0, Math.max(0, loanAmount - 1));
  const compoundingStandard: LoanCompoundingStandard =
    raw.compoundingStandard === 'canadian_semiannual' ? 'canadian_semiannual' : 'monthly';

  const minZeroRatePayment = termMonths > 0 ? loanAmount / termMonths : 0;
  const netAmountFinanced = Math.max(1, loanAmount - upfrontFees);

  const emptyResult = (status: 'invalid' | 'payment_too_low'): LoanRateResult => ({
    status,
    loanAmount,
    monthlyPayment,
    termMonths,
    upfrontFees,
    netAmountFinanced,
    compoundingStandard,
    minZeroRatePayment,
    monthlyRatePct: 0,
    nominalAnnualRatePct: 0,
    effectiveAnnualRatePct: 0,
    trueAprNominalPct: 0,
    trueAprEffectivePct: 0,
    totalPayments: monthlyPayment * termMonths,
    totalInterest: 0,
    totalFinanceCharge: upfrontFees,
    interestToPrincipalPct: 0,
    month1Interest: 0,
    month1Principal: 0,
    termComparison: [],
    yearlySchedule: [],
  });

  if (loanAmount <= 0 || monthlyPayment <= 0 || termMonths <= 0) {
    return emptyResult('invalid');
  }

  const totalPayments = monthlyPayment * termMonths;
  if (totalPayments < loanAmount - 0.01) {
    return emptyResult('payment_too_low');
  }

  const rMonthly = solveMonthlyLoanRate(loanAmount, monthlyPayment, termMonths);
  if (rMonthly === null) {
    return emptyResult('payment_too_low');
  }

  const nominalAnnualDec =
    compoundingStandard === 'canadian_semiannual'
      ? 2 * (Math.pow(1 + rMonthly, 6) - 1)
      : rMonthly * 12;
  const effectiveAnnualDec = Math.pow(1 + rMonthly, 12) - 1;

  // Fee-Adjusted True TILA APR (Regulation Z / EU TAEG)
  const rAprMonthly =
    upfrontFees > 0
      ? (solveMonthlyLoanRate(netAmountFinanced, monthlyPayment, termMonths) ?? rMonthly)
      : rMonthly;
  const trueAprNominalDec =
    compoundingStandard === 'canadian_semiannual'
      ? 2 * (Math.pow(1 + rAprMonthly, 6) - 1)
      : rAprMonthly * 12;
  const trueAprEffectiveDec = Math.pow(1 + rAprMonthly, 12) - 1;

  // Build exact yearly amortization schedule
  const yearlySchedule: LoanYearRow[] = [];
  let balance = loanAmount;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  let month1Interest = 0;
  let month1Principal = 0;

  let yearPayment = 0;
  let yearInterest = 0;
  let yearPrincipal = 0;

  for (let m = 1; m <= termMonths; m++) {
    const interest = balance * rMonthly;
    let principalPaid = monthlyPayment - interest;
    let actualPayment = monthlyPayment;

    if (m === termMonths || principalPaid >= balance) {
      principalPaid = balance;
      actualPayment = principalPaid + interest;
    }

    if (m === 1) {
      month1Interest = interest;
      month1Principal = principalPaid;
    }

    balance = Math.max(0, balance - principalPaid);
    cumulativeInterest += interest;
    cumulativePrincipal += principalPaid;
    yearPayment += actualPayment;
    yearInterest += interest;
    yearPrincipal += principalPaid;

    if (m % 12 === 0 || m === termMonths) {
      yearlySchedule.push({
        year: Math.ceil(m / 12),
        annualPayment: yearPayment,
        annualInterest: yearInterest,
        annualPrincipal: yearPrincipal,
        cumulativeInterest,
        cumulativePrincipal,
        endingBalance: balance,
      });
      yearPayment = 0;
      yearInterest = 0;
      yearPrincipal = 0;
    }
  }

  const totalInterest = Math.max(0, cumulativeInterest);
  const totalFinanceCharge = totalInterest + upfrontFees;
  const interestToPrincipalPct = loanAmount > 0 ? (totalInterest / loanAmount) * 100 : 0;

  // Dealer / Mortgage Term-Extension Trap Comparison Matrix
  const candidateTerms =
    termMonths <= 120 ? [36, 48, 60, 72, 84] : [120, 180, 240, 300, 360];
  const termsSet = Array.from(new Set([...candidateTerms, termMonths])).sort((a, b) => a - b);

  const termComparison: LoanTermTrapRow[] = termsSet.map((t) => {
    const pmt = loanMonthlyPayment(loanAmount, rMonthly, t);
    const tPaid = pmt * t;
    const tInt = Math.max(0, tPaid - loanAmount);
    return {
      termMonths: t,
      termYears: Number((t / 12).toFixed(2)),
      monthlyPayment: pmt,
      totalInterest: tInt,
      totalPaid: tPaid,
      interestDeltaVsCurrent: tInt - totalInterest,
      isCurrentTerm: t === termMonths,
    };
  });

  return {
    status: 'ok',
    loanAmount,
    monthlyPayment,
    termMonths,
    upfrontFees,
    netAmountFinanced,
    compoundingStandard,
    minZeroRatePayment,
    monthlyRatePct: rMonthly * 100,
    nominalAnnualRatePct: nominalAnnualDec * 100,
    effectiveAnnualRatePct: effectiveAnnualDec * 100,
    trueAprNominalPct: trueAprNominalDec * 100,
    trueAprEffectivePct: trueAprEffectiveDec * 100,
    totalPayments: loanAmount + totalInterest,
    totalInterest,
    totalFinanceCharge,
    interestToPrincipalPct,
    month1Interest,
    month1Principal,
    termComparison,
    yearlySchedule,
  };
}

/**
 * Future value with starting principal PV, end-of-month contribution PMT,
 * monthly effective rate r_m (decimal), and N months (supports fractional N).
 */
function futureValueWithMonthlyDeposits(
  pv: number,
  pmt: number,
  rMonthly: number,
  nMonths: number,
): number {
  if (nMonths <= 0) return pv;
  if (Math.abs(rMonthly) <= 1e-13) {
    return pv + pmt * nMonths;
  }
  const growth = Math.pow(1 + rMonthly, nMonths);
  return pv * growth + pmt * ((growth - 1) / rMonthly);
}

/**
 * Mode 2: Investment / Savings Required Rate Solver
 */
export function solveInvestmentRequiredRate(raw: InvestmentRateInput): InvestmentRateResult {
  const startingPrincipal = clamp(raw.startingPrincipal, 0, 1e9);
  const targetValue = clamp(raw.targetValue, 0, 1e10);
  const years = clamp(raw.years, 0.1, 100);
  const monthlyContribution = clamp(raw.monthlyContribution, 0, 1e7);
  const compounding: InterestRateCompounding = ALL_COMPOUNDING.includes(raw.compounding)
    ? raw.compounding
    : 'annually';
  const inflationRatePct = clamp(raw.inflationRatePct, 0, 50);
  const taxRatePct = clamp(raw.taxRatePct, 0, 60);

  const nMonths = years * 12;
  const totalContributed = startingPrincipal + monthlyContribution * nMonths;

  const emptyResult = (
    status: 'invalid' | 'target_below_contributions',
  ): InvestmentRateResult => ({
    status,
    startingPrincipal,
    targetValue,
    years,
    monthlyContribution,
    compounding,
    totalContributed,
    totalInterestNeeded: Math.max(0, targetValue - totalContributed),
    growthMultiple: totalContributed > 0 ? targetValue / totalContributed : 0,
    requiredEffectiveAnnualRatePct: 0,
    requiredNominalRatePct: 0,
    simpleRateEquivalentPct: 0,
    compoundAdvantagePctPts: 0,
    fisherNominalRatePct: 0,
    preTaxGrossRatePct: 0,
    exactDoublingYears: null,
    ruleOf72Years: null,
    riskTier: 'cash_treasury',
    compoundingMatrix: [],
    yearlySchedule: [],
  });

  if (targetValue <= 0 || years <= 0 || (startingPrincipal <= 0 && monthlyContribution <= 0)) {
    return emptyResult('invalid');
  }

  if (targetValue < totalContributed - 0.01) {
    return emptyResult('target_below_contributions');
  }

  let earDec = 0;
  let rMonthlyDec = 0;

  if (Math.abs(targetValue - totalContributed) <= 0.01) {
    earDec = 0;
    rMonthlyDec = 0;
  } else if (monthlyContribution <= 0 && startingPrincipal > 0) {
    // Exact closed-form lump-sum CAGR
    earDec = Math.pow(targetValue / startingPrincipal, 1 / years) - 1;
    rMonthlyDec = Math.pow(1 + earDec, 1 / 12) - 1;
  } else {
    // Safeguarded bisection + Newton solver for recurring monthly contributions
    let lo = 0;
    let hi = 0.05; // ~79.6% EAR initial upper bound
    while (
      futureValueWithMonthlyDeposits(startingPrincipal, monthlyContribution, hi, nMonths) <
        targetValue &&
      hi < 3.0
    ) {
      hi *= 2;
    }

    let r = (lo + hi) / 2;
    for (let iter = 0; iter < 120; iter++) {
      const f =
        futureValueWithMonthlyDeposits(startingPrincipal, monthlyContribution, r, nMonths) -
        targetValue;
      if (Math.abs(f) < 1e-9 || hi - lo < 1e-14) break;
      if (f < 0) lo = r;
      else hi = r;

      const h = Math.max(1e-8, r * 1e-6);
      const fPlus =
        futureValueWithMonthlyDeposits(startingPrincipal, monthlyContribution, r + h, nMonths) -
        targetValue;
      const df = (fPlus - f) / h;
      const next = df > 1e-12 ? r - f / df : (lo + hi) / 2;
      r = next > lo && next < hi ? next : (lo + hi) / 2;
    }
    rMonthlyDec = r;
    earDec = Math.pow(1 + rMonthlyDec, 12) - 1;
  }

  const nominalDec = effectiveToNominal(earDec, compounding);
  const totalInterestNeeded = Math.max(0, targetValue - totalContributed);
  const growthMultiple = totalContributed > 0 ? targetValue / totalContributed : 0;

  // Simple annual rate equivalent
  const avgCapital =
    monthlyContribution > 0
      ? startingPrincipal + 0.5 * monthlyContribution * nMonths
      : startingPrincipal;
  const simpleRateEquivalentPct =
    avgCapital > 0 && years > 0 ? (totalInterestNeeded / (avgCapital * years)) * 100 : 0;
  const compoundAdvantagePctPts = Math.max(0, simpleRateEquivalentPct - earDec * 100);

  // Fisher inflation-adjusted nominal rate
  const fisherNominalRatePct =
    ((1 + earDec) * (1 + inflationRatePct / 100) - 1) * 100;

  // Pre-tax gross annual rate needed under annual tax drag
  const preTaxGrossRatePct =
    taxRatePct > 0 && taxRatePct < 99
      ? (earDec / (1 - taxRatePct / 100)) * 100
      : earDec * 100;

  const requiredEffectiveAnnualRatePct = earDec * 100;
  const exactDoublingYears =
    earDec > 1e-8 ? Math.log(2) / Math.log(1 + earDec) : null;
  const ruleOf72Years =
    requiredEffectiveAnnualRatePct > 1e-6 ? 72 / requiredEffectiveAnnualRatePct : null;

  let riskTier: RateRiskTier = 'cash_treasury';
  if (requiredEffectiveAnnualRatePct > 10.0) riskTier = 'high_risk_speculative';
  else if (requiredEffectiveAnnualRatePct > 6.5) riskTier = 'global_equity';
  else if (requiredEffectiveAnnualRatePct > 3.5) riskTier = 'balanced_bonds';

  const compoundingMatrix: CompoundingMatrixRow[] = ALL_COMPOUNDING.map((comp) => {
    const nom = effectiveToNominal(earDec, comp) * 100;
    const eff = earDec * 100;
    return {
      compounding: comp,
      periodsPerYear: getCompoundingPeriods(comp),
      nominalRatePct: nom,
      effectiveRatePct: eff,
      spreadBps: Math.round((eff - nom) * 100),
    };
  });

  // Build yearly growth trajectory (0 .. Math.ceil(years))
  const wholeYears = Math.floor(years);
  const yearlySchedule: InvestmentYearRow[] = [];
  for (let y = 0; y <= wholeYears; y++) {
    const monthsElapsed = y * 12;
    const contrib = startingPrincipal + monthlyContribution * monthsElapsed;
    const bal = futureValueWithMonthlyDeposits(
      startingPrincipal,
      monthlyContribution,
      rMonthlyDec,
      monthsElapsed,
    );
    yearlySchedule.push({
      year: y,
      totalContributed: contrib,
      interestEarned: Math.max(0, bal - contrib),
      balance: bal,
    });
  }
  if (years > wholeYears + 1e-4) {
    yearlySchedule.push({
      year: Number(years.toFixed(2)),
      totalContributed,
      interestEarned: Math.max(0, targetValue - totalContributed),
      balance: targetValue,
    });
  }

  return {
    status: 'ok',
    startingPrincipal,
    targetValue,
    years,
    monthlyContribution,
    compounding,
    totalContributed,
    totalInterestNeeded,
    growthMultiple,
    requiredEffectiveAnnualRatePct,
    requiredNominalRatePct: nominalDec * 100,
    simpleRateEquivalentPct,
    compoundAdvantagePctPts,
    fisherNominalRatePct,
    preTaxGrossRatePct,
    exactDoublingYears,
    ruleOf72Years,
    riskTier,
    compoundingMatrix,
    yearlySchedule,
  };
}

/**
 * Mode 3: Nominal APR <-> Effective APY/EAR Converter & Short-Term Flat-Fee APR Exposer
 */
export function solveRateConversionAndFeeApr(raw: RateConverterInput): RateConverterResult {
  const direction =
    raw.direction === 'effective_to_nominal' ? 'effective_to_nominal' : 'nominal_to_effective';
  const inputRatePct = clamp(raw.inputRatePct, 0, 500);
  const compounding: InterestRateCompounding = ALL_COMPOUNDING.includes(raw.compounding)
    ? raw.compounding
    : 'daily';

  const inputDec = inputRatePct / 100;
  const nominalDec =
    direction === 'nominal_to_effective'
      ? inputDec
      : effectiveToNominal(inputDec, compounding);
  const effectiveDec =
    direction === 'nominal_to_effective'
      ? nominalToEffective(inputDec, compounding)
      : inputDec;

  const matrix: CompoundingMatrixRow[] = ALL_COMPOUNDING.map((comp) => {
    const nom =
      direction === 'nominal_to_effective'
        ? inputDec
        : effectiveToNominal(inputDec, comp);
    const eff =
      direction === 'nominal_to_effective'
        ? nominalToEffective(inputDec, comp)
        : inputDec;
    return {
      compounding: comp,
      periodsPerYear: getCompoundingPeriods(comp),
      nominalRatePct: nom * 100,
      effectiveRatePct: eff * 100,
      spreadBps: Math.round((eff - nom) * 10000),
    };
  });

  // Short-term / Payday Flat-Fee APR Exposer (exact 365-day TILA convention)
  const feePrincipal = clamp(raw.feePrincipal, 1, 1e8);
  const flatFee = clamp(raw.flatFee, 0, 1e8);
  const termDays = clamp(raw.termDays, 1, 3650);

  const periodicRatio = flatFee / feePrincipal;
  const periodsPerYear = 365 / termDays;
  const tilaNominalAprPct = periodicRatio * periodsPerYear * 100;
  // Cap exponent safely to avoid Infinity for extreme fees on 1-day loans
  const effectiveAnnualEarPct =
    periodsPerYear * Math.log(1 + periodicRatio) < 30
      ? (Math.pow(1 + periodicRatio, periodsPerYear) - 1) * 100
      : Number.POSITIVE_INFINITY;
  const annualizedFeeCost = flatFee * periodsPerYear;

  return {
    direction,
    compounding,
    nominalRatePct: nominalDec * 100,
    effectiveRatePct: effectiveDec * 100,
    compoundingSpreadBps: Math.round((effectiveDec - nominalDec) * 10000),
    matrix,
    feePrincipal,
    flatFee,
    termDays,
    periodicFeePct: periodicRatio * 100,
    periodsPerYear,
    tilaNominalAprPct,
    effectiveAnnualEarPct,
    annualizedFeeCost,
  };
}

/**
 * RFC-4180 CSV export for Mode 1 (Loan Amortization Schedule)
 */
export function buildLoanRateCsv(result: LoanRateResult): string {
  const fmt = (n: number) => n.toFixed(2);
  const header = [
    'Year',
    'Annual Payment',
    'Annual Interest',
    'Annual Principal',
    'Cumulative Interest',
    'Cumulative Principal',
    'Ending Balance',
  ].join(',');
  const rows = result.yearlySchedule.map((r) =>
    [
      r.year,
      fmt(r.annualPayment),
      fmt(r.annualInterest),
      fmt(r.annualPrincipal),
      fmt(r.cumulativeInterest),
      fmt(r.cumulativePrincipal),
      fmt(r.endingBalance),
    ].join(','),
  );
  return [header, ...rows].join('\n');
}

/**
 * RFC-4180 CSV export for Mode 2 (Investment Required Rate Trajectory)
 */
export function buildInvestmentRateCsv(result: InvestmentRateResult): string {
  const fmt = (n: number) => n.toFixed(2);
  const header = [
    'Year',
    'Total Contributed',
    'Cumulative Interest',
    'Projected Balance',
  ].join(',');
  const rows = result.yearlySchedule.map((r) =>
    [
      r.year,
      fmt(r.totalContributed),
      fmt(r.interestEarned),
      fmt(r.balance),
    ].join(','),
  );
  return [header, ...rows].join('\n');
}
