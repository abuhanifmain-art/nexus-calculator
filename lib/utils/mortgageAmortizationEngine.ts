/**
 * Mortgage Amortization & Equity Acceleration Engine
 * Pure TypeScript, zero external dependencies.
 *
 * Features:
 * - Fixed-Term (15/20/25/30 yr) AND German Anfänglicher Tilgungssatz (1%–10%) modes
 * - US/EU Monthly Compounding AND Canadian Semi-Annual Compounding ((1 + i/2)^(1/6) - 1)
 * - Exact 0% interest rate handling (PTZ / zero-APR schedules with zero stale state)
 * - Extra Monthly, Annual Sondertilgung, One-Time Lump-Sum & Bi-Weekly acceleration
 * - Optional PITI Escrow (Property Tax, Insurance, HOA) + automatic PMI drop at <= 78% LTV
 * - Exact Amortization Tipping Point (k*: first month principal > interest)
 * - Zinsbindung / Checkpoint Restschuld & Refinance Rate-Shock stress test
 * - Live 15 / 20 / 25 / 30-year comparison matrix + Yearly/Monthly schedules & CSV export
 */

export type MortgageCalcMode = 'fixed_term' | 'tilgung';
export type MortgageCompoundingStandard = 'monthly' | 'canadian_semiannual';

export interface MortgageAmortizationInput {
  loanAmount: number;
  homeValue: number;
  annualRatePct: number;
  calcMode: MortgageCalcMode;
  termYears: number;
  initialTilgungPct: number;
  compoundingStandard: MortgageCompoundingStandard;
  extraMonthly: number;
  extraAnnual: number;
  oneTimeLumpSum: number;
  oneTimeLumpMonth: number;
  biweeklyMode: boolean;
  annualPropertyTax: number;
  annualHomeInsurance: number;
  monthlyHoa: number;
  monthlyPmi: number;
  checkpointYears: number;
  refiShockRatePct: number;
  startYear: number;
  startMonth: number; // 1..12
}

export interface MortgageMonthRow {
  month: number;
  yearIndex: number;
  calendarYear: number;
  calendarMonth: number;
  scheduledPI: number;
  interest: number;
  scheduledPrincipal: number;
  extraPrincipal: number;
  totalPrincipal: number;
  escrowAndPmi: number;
  totalOutflow: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
  endingBalance: number;
  baselineBalance: number;
  ltvPct: number;
}

export interface MortgageYearRow {
  year: number;
  calendarYear: number;
  annualInterest: number;
  annualPrincipal: number;
  annualExtraPrincipal: number;
  annualEscrowAndPmi: number;
  annualTotalPaid: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
  endingBalance: number;
  baselineBalance: number;
  equityBuilt: number;
  ltvPct: number;
}

export interface MortgageTermComparisonRow {
  termYears: number;
  monthlyPI: number;
  month1Interest: number;
  month1Principal: number;
  tippingPointMonth: number;
  checkpointBalance: number;
  totalInterest: number;
  totalPaid: number;
}

export interface MortgageAmortizationResult {
  loanAmount: number;
  homeValue: number;
  startingLtvPct: number;
  annualRatePct: number;
  effectiveMonthlyRatePct: number;
  calcMode: MortgageCalcMode;
  compoundingStandard: MortgageCompoundingStandard;

  // Monthly payments
  baseMonthlyPI: number;
  biweeklyExtraMonthlyEquiv: number;
  totalMonthlyEscrowBase: number;
  month1Pmi: number;
  month1TotalPiti: number;
  postPmiTotalPiti: number;
  month1Interest: number;
  month1Principal: number;

  // Baseline vs Accelerated payoff
  hasAcceleration: boolean;
  basePayoffMonths: number;
  acceleratedPayoffMonths: number;
  monthsSaved: number;
  yearsSaved: number;
  remMonthsSaved: number;
  baseTotalInterest: number;
  acceleratedTotalInterest: number;
  interestSaved: number;
  baseTotalPaidPI: number;
  acceleratedTotalPaidPI: number;
  totalEscrowAndPmiPaid: number;
  basePayoffLabel: string;
  acceleratedPayoffLabel: string;

  // Tipping point & PMI drop-off
  baseTippingPointMonth: number;
  acceleratedTippingPointMonth: number;
  pmiDropOffMonth: number | null;

  // Zinsbindung / Checkpoint Restschuld & Rate-Shock
  checkpointYears: number;
  checkpointBalance: number;
  checkpointBaseBalance: number;
  checkpointInterestPaid: number;
  checkpointPrincipalPaid: number;
  refiShockRatePct: number;
  checkpointShockMonthlyInterest: number;
  checkpointShockMonthlyPI: number;

  // Term comparison & Schedules
  termComparison: MortgageTermComparisonRow[];
  monthlySchedule: MortgageMonthRow[];
  yearlySchedule: MortgageYearRow[];
}

export const DEFAULT_MORTGAGE_AMORT_INPUT: MortgageAmortizationInput = {
  loanAmount: 400000,
  homeValue: 500000,
  annualRatePct: 7.0,
  calcMode: 'fixed_term',
  termYears: 30,
  initialTilgungPct: 2.0,
  compoundingStandard: 'monthly',
  extraMonthly: 0,
  extraAnnual: 0,
  oneTimeLumpSum: 0,
  oneTimeLumpMonth: 24,
  biweeklyMode: false,
  annualPropertyTax: 0,
  annualHomeInsurance: 0,
  monthlyHoa: 0,
  monthlyPmi: 0,
  checkpointYears: 10,
  refiShockRatePct: 5.5,
  startYear: 2027,
  startMonth: 1,
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

/**
 * Monthly periodic interest rate (decimal) under US/EU Monthly vs. Canadian Semi-Annual rule.
 */
export function getMonthlyMortgageRate(
  annualRatePct: number,
  standard: MortgageCompoundingStandard,
): number {
  const rAnn = clamp(annualRatePct, 0, 35) / 100;
  if (rAnn === 0) return 0;
  if (standard === 'canadian_semiannual') {
    return Math.pow(1 + rAnn / 2, 1 / 6) - 1;
  }
  return rAnn / 12;
}

/**
 * Standard fixed monthly P&I payment formula (handles 0% cleanly).
 */
export function computeFixedMonthlyPI(
  principal: number,
  monthlyRate: number,
  totalMonths: number,
): number {
  if (principal <= 0 || totalMonths <= 0) return 0;
  if (monthlyRate <= 0) return principal / totalMonths;
  const pow = Math.pow(1 + monthlyRate, totalMonths);
  return (principal * (monthlyRate * pow)) / (pow - 1);
}

function formatCalendarYM(startYear: number, startMonth: number, monthsElapsed: number): string {
  const zeroIdx = (startMonth - 1) + Math.max(0, monthsElapsed - 1);
  const yr = startYear + Math.floor(zeroIdx / 12);
  const mo = (zeroIdx % 12) + 1;
  return `${yr}-${String(mo).padStart(2, '0')}`;
}

interface CoreSimStep {
  month: number;
  scheduledPI: number;
  interest: number;
  scheduledPrincipal: number;
  extraPrincipal: number;
  totalPrincipal: number;
  escrowAndPmi: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
  endingBalance: number;
  ltvPct: number;
}

interface CoreSimResult {
  steps: CoreSimStep[];
  totalMonths: number;
  totalInterest: number;
  totalPaidPI: number;
  totalEscrowAndPmi: number;
  tippingPointMonth: number;
  pmiDropOffMonth: number | null;
}

function runAmortizationSim(params: {
  principal: number;
  homeValue: number;
  monthlyRate: number;
  monthlyPI: number;
  maxMonthsCap: number;
  extraMonthly: number;
  extraAnnual: number;
  oneTimeLumpSum: number;
  oneTimeLumpMonth: number;
  monthlyEscrowBase: number;
  monthlyPmi: number;
}): CoreSimResult {
  const {
    principal,
    homeValue,
    monthlyRate,
    monthlyPI,
    maxMonthsCap,
    extraMonthly,
    extraAnnual,
    oneTimeLumpSum,
    oneTimeLumpMonth,
    monthlyEscrowBase,
    monthlyPmi,
  } = params;

  if (principal <= 0 || monthlyPI <= 0) {
    return {
      steps: [],
      totalMonths: 0,
      totalInterest: 0,
      totalPaidPI: 0,
      totalEscrowAndPmi: 0,
      tippingPointMonth: 0,
      pmiDropOffMonth: null,
    };
  }

  let balance = principal;
  let cumInterest = 0;
  let cumPrincipal = 0;
  let totalEscrowAndPmi = 0;
  let tippingPointMonth = 0;
  let pmiDropOffMonth: number | null =
    monthlyPmi > 0 && homeValue > 0 && principal / homeValue <= 0.78 ? 0 : null;

  const steps: CoreSimStep[] = [];
  let month = 0;

  while (balance > 0.005 && month < maxMonthsCap) {
    month++;
    const interest = balance * monthlyRate;

    // Guard against negative amortization if Tilgung is near zero
    const scheduledPrincipalRaw = Math.max(0, monthlyPI - interest);
    const scheduledPrincipal = Math.min(balance, scheduledPrincipalRaw);
    const remAfterSched = Math.max(0, balance - scheduledPrincipal);

    const annualHit = extraAnnual > 0 && month % 12 === 0 ? extraAnnual : 0;
    const lumpHit = oneTimeLumpSum > 0 && month === oneTimeLumpMonth ? oneTimeLumpSum : 0;
    const requestedExtra = extraMonthly + annualHit + lumpHit;
    const extraPrincipal = Math.min(remAfterSched, requestedExtra);

    const totalPrincipal = scheduledPrincipal + extraPrincipal;
    balance = Math.max(0, balance - totalPrincipal);
    if (balance < 0.005) balance = 0;

    // PMI automatically drops once balance <= 78% of homeValue
    const ltvStart = homeValue > 0 ? (balance + totalPrincipal) / homeValue : 0;
    const pmiActive = monthlyPmi > 0 && (homeValue <= 0 || ltvStart > 0.78);
    const pmiThisMonth = pmiActive ? monthlyPmi : 0;
    const ltvEnd = homeValue > 0 ? balance / homeValue : 0;
    if (monthlyPmi > 0 && pmiDropOffMonth === null && homeValue > 0 && ltvEnd <= 0.78) {
      pmiDropOffMonth = month;
    }

    const escrowAndPmi = monthlyEscrowBase + pmiThisMonth;
    cumInterest += interest;
    cumPrincipal += totalPrincipal;
    totalEscrowAndPmi += escrowAndPmi;

    if (tippingPointMonth === 0 && totalPrincipal > interest) {
      tippingPointMonth = month;
    }

    steps.push({
      month,
      scheduledPI: interest + scheduledPrincipal,
      interest,
      scheduledPrincipal,
      extraPrincipal,
      totalPrincipal,
      escrowAndPmi,
      cumulativeInterest: cumInterest,
      cumulativePrincipal: cumPrincipal,
      endingBalance: balance,
      ltvPct: ltvEnd * 100,
    });
  }

  return {
    steps,
    totalMonths: month,
    totalInterest: cumInterest,
    totalPaidPI: cumPrincipal + cumInterest,
    totalEscrowAndPmi,
    tippingPointMonth,
    pmiDropOffMonth,
  };
}

/**
 * Primary Mortgage Amortization calculation entry point.
 */
export function calculateMortgageAmortization(
  rawInput: Partial<MortgageAmortizationInput> = {},
): MortgageAmortizationResult {
  const merged: MortgageAmortizationInput = {
    ...DEFAULT_MORTGAGE_AMORT_INPUT,
    ...rawInput,
  };

  const loanAmount = clamp(merged.loanAmount, 0, 50_000_000);
  const homeValue =
    merged.homeValue > 0 ? clamp(merged.homeValue, loanAmount, 100_000_000) : Math.round(loanAmount * 1.25);
  const annualRatePct = clamp(merged.annualRatePct, 0, 30);
  const termYears = Math.round(clamp(merged.termYears, 1, 50));
  const initialTilgungPct = clamp(merged.initialTilgungPct, 0.5, 15);
  const extraMonthly = clamp(merged.extraMonthly, 0, 1_000_000);
  const extraAnnual = clamp(merged.extraAnnual, 0, 10_000_000);
  const oneTimeLumpSum = clamp(merged.oneTimeLumpSum, 0, 50_000_000);
  const oneTimeLumpMonth = Math.round(clamp(merged.oneTimeLumpMonth, 1, 600));
  const annualPropertyTax = clamp(merged.annualPropertyTax, 0, 500_000);
  const annualHomeInsurance = clamp(merged.annualHomeInsurance, 0, 200_000);
  const monthlyHoa = clamp(merged.monthlyHoa, 0, 50_000);
  const monthlyPmi = clamp(merged.monthlyPmi, 0, 50_000);
  const checkpointYears = Math.round(clamp(merged.checkpointYears, 1, 30));
  const refiShockRatePct = clamp(merged.refiShockRatePct, 0, 25);
  const startYear = Math.round(clamp(merged.startYear, 2020, 2100));
  const startMonth = Math.round(clamp(merged.startMonth, 1, 12));

  const monthlyRate = getMonthlyMortgageRate(annualRatePct, merged.compoundingStandard);

  // Base monthly P&I under Fixed-Term vs. German Tilgungssatz mode
  let baseMonthlyPI: number;
  if (merged.calcMode === 'tilgung') {
    // R = P * (p + t0) / 1200 (exact German Annuitätendarlehen formula)
    baseMonthlyPI = (loanAmount * (annualRatePct + initialTilgungPct)) / 1200;
  } else {
    baseMonthlyPI = computeFixedMonthlyPI(loanAmount, monthlyRate, termYears * 12);
  }

  const biweeklyExtraMonthlyEquiv = merged.biweeklyMode ? baseMonthlyPI / 12 : 0;
  const totalExtraMonthly = extraMonthly + biweeklyExtraMonthlyEquiv;
  const hasAcceleration =
    totalExtraMonthly > 0 || extraAnnual > 0 || oneTimeLumpSum > 0;

  const monthlyEscrowBase = annualPropertyTax / 12 + annualHomeInsurance / 12 + monthlyHoa;
  const maxMonthsCap = 1200; // up to 100 years safety cap

  // 1. Baseline simulation (no extra payments)
  const baseSim = runAmortizationSim({
    principal: loanAmount,
    homeValue,
    monthlyRate,
    monthlyPI: baseMonthlyPI,
    maxMonthsCap,
    extraMonthly: 0,
    extraAnnual: 0,
    oneTimeLumpSum: 0,
    oneTimeLumpMonth: 0,
    monthlyEscrowBase,
    monthlyPmi,
  });

  // 2. Accelerated simulation (with user extra payments / bi-weekly)
  const accSim = hasAcceleration
    ? runAmortizationSim({
        principal: loanAmount,
        homeValue,
        monthlyRate,
        monthlyPI: baseMonthlyPI,
        maxMonthsCap,
        extraMonthly: totalExtraMonthly,
        extraAnnual,
        oneTimeLumpSum,
        oneTimeLumpMonth,
        monthlyEscrowBase,
        monthlyPmi,
      })
    : baseSim;

  // Build monthly and yearly schedules (displaying accelerated trajectory alongside baseline balance)
  const monthlySchedule: MortgageMonthRow[] = [];
  const yearlySchedule: MortgageYearRow[] = [];

  let yrInt = 0;
  let yrPrin = 0;
  let yrExtra = 0;
  let yrEscrow = 0;

  for (let i = 0; i < accSim.steps.length; i++) {
    const step = accSim.steps[i];
    const baseStep = baseSim.steps[i];
    const zeroIdx = (startMonth - 1) + (step.month - 1);
    const calYr = startYear + Math.floor(zeroIdx / 12);
    const calMo = (zeroIdx % 12) + 1;
    const yrIdx = Math.ceil(step.month / 12);

    monthlySchedule.push({
      month: step.month,
      yearIndex: yrIdx,
      calendarYear: calYr,
      calendarMonth: calMo,
      scheduledPI: step.scheduledPI,
      interest: step.interest,
      scheduledPrincipal: step.scheduledPrincipal,
      extraPrincipal: step.extraPrincipal,
      totalPrincipal: step.totalPrincipal,
      escrowAndPmi: step.escrowAndPmi,
      totalOutflow: step.scheduledPI + step.extraPrincipal + step.escrowAndPmi,
      cumulativeInterest: step.cumulativeInterest,
      cumulativePrincipal: step.cumulativePrincipal,
      endingBalance: step.endingBalance,
      baselineBalance: baseStep ? baseStep.endingBalance : 0,
      ltvPct: step.ltvPct,
    });

    yrInt += step.interest;
    yrPrin += step.totalPrincipal;
    yrExtra += step.extraPrincipal;
    yrEscrow += step.escrowAndPmi;

    if (step.month % 12 === 0 || i === accSim.steps.length - 1) {
      yearlySchedule.push({
        year: yrIdx,
        calendarYear: calYr,
        annualInterest: yrInt,
        annualPrincipal: yrPrin,
        annualExtraPrincipal: yrExtra,
        annualEscrowAndPmi: yrEscrow,
        annualTotalPaid: yrInt + yrPrin + yrEscrow,
        cumulativeInterest: step.cumulativeInterest,
        cumulativePrincipal: step.cumulativePrincipal,
        endingBalance: step.endingBalance,
        baselineBalance: baseStep ? baseStep.endingBalance : 0,
        equityBuilt: Math.max(0, homeValue - step.endingBalance),
        ltvPct: step.ltvPct,
      });
      yrInt = 0;
      yrPrin = 0;
      yrExtra = 0;
      yrEscrow = 0;
    }
  }

  // Zinsbindung / Checkpoint Restschuld & Rate-Shock Preview
  const cpMonth = checkpointYears * 12;
  const cpStep =
    accSim.steps[cpMonth - 1] || accSim.steps[accSim.steps.length - 1];
  const cpBaseStep =
    baseSim.steps[cpMonth - 1] || baseSim.steps[baseSim.steps.length - 1];
  const checkpointBalance = cpStep ? cpStep.endingBalance : 0;
  const checkpointBaseBalance = cpBaseStep ? cpBaseStep.endingBalance : 0;
  const checkpointInterestPaid = cpStep ? cpStep.cumulativeInterest : 0;
  const checkpointPrincipalPaid = cpStep ? cpStep.cumulativePrincipal : 0;

  const shockMonthlyRate = getMonthlyMortgageRate(refiShockRatePct, merged.compoundingStandard);
  const remainingMonthsAtCp = Math.max(12, accSim.totalMonths - cpMonth);
  const checkpointShockMonthlyInterest = checkpointBalance * shockMonthlyRate;
  const checkpointShockMonthlyPI =
    checkpointBalance > 0
      ? computeFixedMonthlyPI(checkpointBalance, shockMonthlyRate, remainingMonthsAtCp)
      : 0;

  // Live 15 / 20 / 25 / 30-Year Comparison Matrix (always using current loanAmount, rate & compounding standard)
  const termComparison: MortgageTermComparisonRow[] = [15, 20, 25, 30].map((yrs) => {
    const mPI = computeFixedMonthlyPI(loanAmount, monthlyRate, yrs * 12);
    const sim = runAmortizationSim({
      principal: loanAmount,
      homeValue,
      monthlyRate,
      monthlyPI: mPI,
      maxMonthsCap: yrs * 12 + 12,
      extraMonthly: 0,
      extraAnnual: 0,
      oneTimeLumpSum: 0,
      oneTimeLumpMonth: 0,
      monthlyEscrowBase: 0,
      monthlyPmi: 0,
    });
    const cpRow = sim.steps[cpMonth - 1];
    return {
      termYears: yrs,
      monthlyPI: mPI,
      month1Interest: sim.steps[0]?.interest ?? 0,
      month1Principal: sim.steps[0]?.totalPrincipal ?? 0,
      tippingPointMonth: sim.tippingPointMonth,
      checkpointBalance: cpRow ? cpRow.endingBalance : 0,
      totalInterest: sim.totalInterest,
      totalPaid: sim.totalPaidPI,
    };
  });

  const monthsSaved = Math.max(0, baseSim.totalMonths - accSim.totalMonths);
  const startingLtvPct = homeValue > 0 ? (loanAmount / homeValue) * 100 : 100;
  const month1Pmi = monthlyPmi > 0 && startingLtvPct > 78 ? monthlyPmi : 0;

  return {
    loanAmount,
    homeValue,
    startingLtvPct,
    annualRatePct,
    effectiveMonthlyRatePct: monthlyRate * 100,
    calcMode: merged.calcMode,
    compoundingStandard: merged.compoundingStandard,

    baseMonthlyPI,
    biweeklyExtraMonthlyEquiv,
    totalMonthlyEscrowBase: monthlyEscrowBase,
    month1Pmi,
    month1TotalPiti: baseMonthlyPI + monthlyEscrowBase + month1Pmi,
    postPmiTotalPiti: baseMonthlyPI + monthlyEscrowBase,
    month1Interest: accSim.steps[0]?.interest ?? 0,
    month1Principal: accSim.steps[0]?.scheduledPrincipal ?? 0,

    hasAcceleration,
    basePayoffMonths: baseSim.totalMonths,
    acceleratedPayoffMonths: accSim.totalMonths,
    monthsSaved,
    yearsSaved: Math.floor(monthsSaved / 12),
    remMonthsSaved: monthsSaved % 12,
    baseTotalInterest: baseSim.totalInterest,
    acceleratedTotalInterest: accSim.totalInterest,
    interestSaved: Math.max(0, baseSim.totalInterest - accSim.totalInterest),
    baseTotalPaidPI: baseSim.totalPaidPI,
    acceleratedTotalPaidPI: accSim.totalPaidPI,
    totalEscrowAndPmiPaid: accSim.totalEscrowAndPmi,
    basePayoffLabel: formatCalendarYM(startYear, startMonth, baseSim.totalMonths),
    acceleratedPayoffLabel: formatCalendarYM(startYear, startMonth, accSim.totalMonths),

    baseTippingPointMonth: baseSim.tippingPointMonth,
    acceleratedTippingPointMonth: accSim.tippingPointMonth,
    pmiDropOffMonth: accSim.pmiDropOffMonth,

    checkpointYears,
    checkpointBalance,
    checkpointBaseBalance,
    checkpointInterestPaid,
    checkpointPrincipalPaid,
    refiShockRatePct,
    checkpointShockMonthlyInterest,
    checkpointShockMonthlyPI,

    termComparison,
    monthlySchedule,
    yearlySchedule,
  };
}

/**
 * Generates an RFC-4180 CSV export of either the yearly or monthly mortgage amortization schedule.
 */
export function buildMortgageAmortizationCsv(
  result: MortgageAmortizationResult,
  mode: 'yearly' | 'monthly' = 'yearly',
): string {
  const fmt = (n: number) => n.toFixed(2);
  if (mode === 'monthly') {
    const header = [
      'Month',
      'Date (YYYY-MM)',
      'Scheduled P&I',
      'Interest',
      'Scheduled Principal',
      'Extra Principal',
      'Escrow & PMI',
      'Total Outflow',
      'Cumulative Interest',
      'Ending Balance',
      'Baseline Balance',
      'LTV (%)',
    ].join(',');
    const rows = result.monthlySchedule.map((r) =>
      [
        r.month,
        `${r.calendarYear}-${String(r.calendarMonth).padStart(2, '0')}`,
        fmt(r.scheduledPI),
        fmt(r.interest),
        fmt(r.scheduledPrincipal),
        fmt(r.extraPrincipal),
        fmt(r.escrowAndPmi),
        fmt(r.totalOutflow),
        fmt(r.cumulativeInterest),
        fmt(r.endingBalance),
        fmt(r.baselineBalance),
        r.ltvPct.toFixed(2),
      ].join(','),
    );
    return [header, ...rows].join('\n');
  }

  const header = [
    'Year',
    'Calendar Year',
    'Annual Interest',
    'Annual Principal',
    'Annual Extra Principal',
    'Annual Escrow & PMI',
    'Cumulative Interest',
    'Ending Balance',
    'Baseline Balance',
    'Home Equity Built',
    'LTV (%)',
  ].join(',');
  const rows = result.yearlySchedule.map((r) =>
    [
      r.year,
      r.calendarYear,
      fmt(r.annualInterest),
      fmt(r.annualPrincipal),
      fmt(r.annualExtraPrincipal),
      fmt(r.annualEscrowAndPmi),
      fmt(r.cumulativeInterest),
      fmt(r.endingBalance),
      fmt(r.baselineBalance),
      fmt(r.equityBuilt),
      r.ltvPct.toFixed(2),
    ].join(','),
  );
  return [header, ...rows].join('\n');
}
