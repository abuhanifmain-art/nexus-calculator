/**
 * Personal Loan, Origination Fee / True TILA APR & EU TAEG,
 * Early Payoff (Sondertilgung), Credit Card Consolidation & DTI Engine
 * Pure TypeScript, zero external dependencies.
 */

export type OriginationFeeMode = 'deducted_from_proceeds' | 'financed_on_top';
export type DtiStatus = 'healthy' | 'caution' | 'strained';

export interface PersonalLoanInput {
  loanAmount: number;
  nominalRatePct: number;
  termMonths: number;
  originationFeePct: number;
  originationFeeMode: OriginationFeeMode;
  extraMonthlyPayment: number;
  oneTimePrepayment: number;
  oneTimePrepaymentMonth: number;
}

export interface PersonalLoanMonthRow {
  month: number;
  payment: number;
  scheduledPrincipal: number;
  extraPrincipal: number;
  interest: number;
  cumulativeInterest: number;
  endingBalance: number;
  baselineBalance: number;
}

export interface PersonalLoanYearRow {
  year: number;
  annualPayment: number;
  annualPrincipal: number;
  annualInterest: number;
  cumulativeInterest: number;
  endingBalance: number;
  baselineBalance: number;
}

export interface PersonalLoanTermRow {
  termMonths: number;
  monthlyPayment: number;
  totalInterest: number;
  totalCostWithFee: number;
  interestPctOfLoan: number;
  isCurrent: boolean;
}

export interface PersonalLoanResult {
  status: 'ok' | 'invalid';
  loanAmount: number;
  financedPrincipal: number;
  originationFeePct: number;
  originationFeeAmount: number;
  netCashDisbursed: number;
  grossUpAmountNeeded: number;
  nominalRatePct: number;
  termMonths: number;

  // Immutable scheduled payment (never mutated by final-month rounding)
  scheduledMonthlyPayment: number;
  trueTilaNominalAprPct: number;
  effectiveTaegPct: number;

  basePayoffMonths: number;
  acceleratedPayoffMonths: number;
  monthsSaved: number;
  baseTotalInterest: number;
  acceleratedTotalInterest: number;
  interestSaved: number;
  hasPrepayment: boolean;

  totalFinanceCost: number; // acceleratedTotalInterest + originationFeeAmount
  totalRepayment: number; // financedPrincipal + acceleratedTotalInterest
  euPrepaymentCap1Pct: number; // Max EU/DE § 502 BGB 1% fee reference at month 12 or midpoint

  month1Interest: number;
  month1Principal: number;

  termComparison: PersonalLoanTermRow[];
  monthlySchedule: PersonalLoanMonthRow[];
  yearlySchedule: PersonalLoanYearRow[];
}

export interface ConsolidationCheckInput {
  loan: PersonalLoanResult;
  creditCardAprPct: number;
}

export interface ConsolidationCheckResult {
  status: 'ok' | 'card_never_pays_off' | 'invalid';
  cardAprPct: number;
  monthlyBudgetUsed: number;
  cardPayoffMonths: number;
  cardTotalInterest: number;
  cardTotalPaid: number;
  loanPayoffMonths: number;
  loanTotalCostWithFee: number;
  netSavingsWithLoan: number;
  monthsSaved: number;
  isWorthConsolidating: boolean;
}

export interface CreditTierRow {
  tierId: 'excellent' | 'good' | 'fair' | 'subprime' | 'high_risk';
  scoreBand: string;
  aprPct: number;
  monthlyPayment: number;
  totalInterest: number;
  interestDeltaVsExcellent: number;
}

export interface CreditTierDtiInput {
  loanAmount: number;
  termMonths: number;
  scheduledMonthlyPayment: number;
  monthlyNetIncome: number;
  existingMonthlyDebt: number;
}

export interface CreditTierDtiResult {
  tiers: CreditTierRow[];
  currentDtiPct: number;
  newDtiPct: number;
  recommendedMinNetIncome: number;
  dtiStatus: DtiStatus;
}

export const DEFAULT_PERSONAL_LOAN_INPUT: PersonalLoanInput = {
  loanAmount: 15000,
  nominalRatePct: 10.5,
  termMonths: 36,
  originationFeePct: 0,
  originationFeeMode: 'deducted_from_proceeds',
  extraMonthlyPayment: 0,
  oneTimePrepayment: 0,
  oneTimePrepaymentMonth: 12,
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

export function calcAnnuityPayment(principal: number, monthlyRateDec: number, nMonths: number): number {
  if (principal <= 0 || nMonths <= 0) return 0;
  if (monthlyRateDec <= 1e-13) return principal / nMonths;
  const f = Math.pow(1 + monthlyRateDec, nMonths);
  return (principal * monthlyRateDec * f) / (f - 1);
}

/**
 * Solve exact periodic monthly rate r_m such that PV(r_m, n, M) === netCashDisbursed.
 */
function solveMonthlyAprRate(netCash: number, monthlyPmt: number, nMonths: number): number {
  if (netCash <= 0 || monthlyPmt <= 0 || nMonths <= 0) return 0;
  if (monthlyPmt * nMonths <= netCash + 1e-9) return 0;

  let lo = 0;
  let hi = 0.05;
  while (calcAnnuityPayment(netCash, hi, nMonths) < monthlyPmt && hi < 5.0) {
    hi *= 2;
  }

  let r = (lo + hi) / 2;
  for (let i = 0; i < 120; i++) {
    const f = calcAnnuityPayment(netCash, r, nMonths) - monthlyPmt;
    if (Math.abs(f) < 1e-11 || hi - lo < 1e-14) break;
    if (f < 0) lo = r;
    else hi = r;

    const h = Math.max(1e-8, r * 1e-6);
    const df = (calcAnnuityPayment(netCash, r + h, nMonths) - monthlyPmt - f) / h;
    const next = df > 1e-12 ? r - f / df : (lo + hi) / 2;
    r = next > lo && next < hi ? next : (lo + hi) / 2;
  }
  return r;
}

/**
 * Mode 1: Personal Loan Payment, Origination Fee, True TILA APR / EU TAEG & Early Payoff
 */
export function solvePersonalLoan(raw: PersonalLoanInput): PersonalLoanResult {
  const loanAmount = clamp(raw.loanAmount, 0, 1e8);
  const nominalRatePct = clamp(raw.nominalRatePct, 0, 60);
  const termMonths = Math.round(clamp(raw.termMonths, 0, 180));
  const originationFeePct = clamp(raw.originationFeePct, 0, 20);
  const originationFeeMode: OriginationFeeMode =
    raw.originationFeeMode === 'financed_on_top' ? 'financed_on_top' : 'deducted_from_proceeds';
  const extraMonthlyPayment = clamp(raw.extraMonthlyPayment, 0, 1e7);
  const oneTimePrepayment = clamp(raw.oneTimePrepayment, 0, 1e8);
  const oneTimePrepaymentMonth = Math.round(clamp(raw.oneTimePrepaymentMonth, 1, Math.max(1, termMonths)));

  if (loanAmount <= 0 || termMonths <= 0) {
    return {
      status: 'invalid',
      loanAmount,
      financedPrincipal: 0,
      originationFeePct,
      originationFeeAmount: 0,
      netCashDisbursed: 0,
      grossUpAmountNeeded: 0,
      nominalRatePct,
      termMonths,
      scheduledMonthlyPayment: 0,
      trueTilaNominalAprPct: 0,
      effectiveTaegPct: 0,
      basePayoffMonths: 0,
      acceleratedPayoffMonths: 0,
      monthsSaved: 0,
      baseTotalInterest: 0,
      acceleratedTotalInterest: 0,
      interestSaved: 0,
      hasPrepayment: false,
      totalFinanceCost: 0,
      totalRepayment: 0,
      euPrepaymentCap1Pct: 0,
      month1Interest: 0,
      month1Principal: 0,
      termComparison: [],
      monthlySchedule: [],
      yearlySchedule: [],
    };
  }

  const feeDec = originationFeePct / 100;
  const originationFeeAmount = loanAmount * feeDec;
  const financedPrincipal =
    originationFeeMode === 'financed_on_top' ? loanAmount + originationFeeAmount : loanAmount;
  const netCashDisbursed =
    originationFeeMode === 'financed_on_top' ? loanAmount : Math.max(1, loanAmount - originationFeeAmount);
  const grossUpAmountNeeded = feeDec < 0.99 ? loanAmount / (1 - feeDec) : loanAmount;

  const rMonthly = nominalRatePct / 100 / 12;
  const scheduledMonthlyPayment = calcAnnuityPayment(financedPrincipal, rMonthly, termMonths);

  // Exact True TILA APR & Effective EU TAEG / PAngV Effektivzins
  const rAprMonthly =
    originationFeeAmount > 0
      ? solveMonthlyAprRate(netCashDisbursed, scheduledMonthlyPayment, termMonths)
      : rMonthly;
  const trueTilaNominalAprPct = rAprMonthly * 12 * 100;
  const effectiveTaegPct = (Math.pow(1 + rAprMonthly, 12) - 1) * 100;

  // 1. Baseline schedule (for exact comparison)
  const baseBalances: number[] = [];
  let baseBal = financedPrincipal;
  let baseTotalInterest = 0;
  for (let m = 1; m <= termMonths; m++) {
    const interest = baseBal * rMonthly;
    let prin = scheduledMonthlyPayment - interest;
    if (m === termMonths || prin >= baseBal) prin = baseBal;
    baseBal = Math.max(0, baseBal - prin);
    baseTotalInterest += interest;
    baseBalances.push(baseBal);
  }

  // 2. Accelerated schedule (with extra monthly & optional one-time Sondertilgung)
  const hasPrepayment = extraMonthlyPayment > 0 || oneTimePrepayment > 0;
  const monthlySchedule: PersonalLoanMonthRow[] = [];
  const yearlySchedule: PersonalLoanYearRow[] = [];

  let bal = financedPrincipal;
  let cumInt = 0;
  let month1Interest = 0;
  let month1Principal = 0;

  let yrPay = 0;
  let yrPrin = 0;
  let yrInt = 0;

  for (let m = 1; m <= termMonths && bal > 1e-6; m++) {
    const interest = bal * rMonthly;
    let schedPrin = scheduledMonthlyPayment - interest;
    if (m === termMonths || schedPrin >= bal) {
      schedPrin = bal;
    }
    const afterSched = Math.max(0, bal - schedPrin);

    let extraPrin = extraMonthlyPayment + (m === oneTimePrepaymentMonth ? oneTimePrepayment : 0);
    if (extraPrin > afterSched) extraPrin = afterSched;

    const totalPrin = schedPrin + extraPrin;
    const actualPayment = totalPrin + interest;
    bal = Math.max(0, bal - totalPrin);
    cumInt += interest;

    if (m === 1) {
      month1Interest = interest;
      month1Principal = schedPrin;
    }

    const baseBalanceAtM = baseBalances[m - 1] ?? 0;
    monthlySchedule.push({
      month: m,
      payment: actualPayment,
      scheduledPrincipal: schedPrin,
      extraPrincipal: extraPrin,
      interest,
      cumulativeInterest: cumInt,
      endingBalance: bal,
      baselineBalance: baseBalanceAtM,
    });

    yrPay += actualPayment;
    yrPrin += totalPrin;
    yrInt += interest;

    if (m % 12 === 0 || bal <= 1e-6 || m === termMonths) {
      yearlySchedule.push({
        year: Math.ceil(m / 12),
        annualPayment: yrPay,
        annualPrincipal: yrPrin,
        annualInterest: yrInt,
        cumulativeInterest: cumInt,
        endingBalance: bal,
        baselineBalance: baseBalanceAtM,
      });
      yrPay = 0;
      yrPrin = 0;
      yrInt = 0;
    }
  }

  const acceleratedPayoffMonths = monthlySchedule.length;
  const monthsSaved = Math.max(0, termMonths - acceleratedPayoffMonths);
  const acceleratedTotalInterest = cumInt;
  const interestSaved = Math.max(0, baseTotalInterest - acceleratedTotalInterest);
  const totalFinanceCost = acceleratedTotalInterest + originationFeeAmount;
  const totalRepayment = financedPrincipal + acceleratedTotalInterest;

  // Midpoint balance for EU § 502 BGB / FR IRA 1% prepayment cap reference
  const midIdx = Math.max(0, Math.floor(monthlySchedule.length / 2) - 1);
  const midBal = monthlySchedule[midIdx]?.endingBalance ?? 0;
  const euPrepaymentCap1Pct = midBal * 0.01;

  // Live Term Comparison Matrix (24 / 36 / 48 / 60 / 72 / 84 mo + current term)
  const termCandidates = Array.from(new Set([24, 36, 48, 60, 72, 84, termMonths])).sort(
    (a, b) => a - b,
  );
  const termComparison: PersonalLoanTermRow[] = termCandidates.map((t) => {
    const pmt = calcAnnuityPayment(financedPrincipal, rMonthly, t);
    const tInt = Math.max(0, pmt * t - financedPrincipal);
    return {
      termMonths: t,
      monthlyPayment: pmt,
      totalInterest: tInt,
      totalCostWithFee: tInt + originationFeeAmount,
      interestPctOfLoan: loanAmount > 0 ? (tInt / loanAmount) * 100 : 0,
      isCurrent: t === termMonths,
    };
  });

  return {
    status: 'ok',
    loanAmount,
    financedPrincipal,
    originationFeePct,
    originationFeeAmount,
    netCashDisbursed,
    grossUpAmountNeeded,
    nominalRatePct,
    termMonths,
    scheduledMonthlyPayment,
    trueTilaNominalAprPct,
    effectiveTaegPct,
    basePayoffMonths: termMonths,
    acceleratedPayoffMonths,
    monthsSaved,
    baseTotalInterest,
    acceleratedTotalInterest,
    interestSaved,
    hasPrepayment,
    totalFinanceCost,
    totalRepayment,
    euPrepaymentCap1Pct,
    month1Interest,
    month1Principal,
    termComparison,
    monthlySchedule,
    yearlySchedule,
  };
}

/**
 * Mode 2: Credit Card Debt Consolidation Savings Check
 */
export function solveDebtConsolidationCheck(
  raw: ConsolidationCheckInput,
): ConsolidationCheckResult {
  const { loan } = raw;
  const cardAprPct = clamp(raw.creditCardAprPct, 0, 60);

  if (loan.status !== 'ok' || loan.loanAmount <= 0) {
    return {
      status: 'invalid',
      cardAprPct,
      monthlyBudgetUsed: 0,
      cardPayoffMonths: 0,
      cardTotalInterest: 0,
      cardTotalPaid: 0,
      loanPayoffMonths: 0,
      loanTotalCostWithFee: 0,
      netSavingsWithLoan: 0,
      monthsSaved: 0,
      isWorthConsolidating: false,
    };
  }

  const monthlyBudgetUsed = loan.scheduledMonthlyPayment;
  const rCard = cardAprPct / 100 / 12;
  const month1CardInterest = loan.loanAmount * rCard;

  if (monthlyBudgetUsed <= month1CardInterest + 0.01) {
    return {
      status: 'card_never_pays_off',
      cardAprPct,
      monthlyBudgetUsed,
      cardPayoffMonths: 0,
      cardTotalInterest: 0,
      cardTotalPaid: 0,
      loanPayoffMonths: loan.basePayoffMonths,
      loanTotalCostWithFee: loan.baseTotalInterest + loan.originationFeeAmount,
      netSavingsWithLoan: 0,
      monthsSaved: 0,
      isWorthConsolidating: true,
    };
  }

  let bal = loan.loanAmount;
  let cardInt = 0;
  let months = 0;
  while (bal > 1e-4 && months < 600) {
    months += 1;
    const interest = bal * rCard;
    const prin = Math.min(bal, monthlyBudgetUsed - interest);
    bal = Math.max(0, bal - prin);
    cardInt += interest;
  }

  const cardTotalPaid = loan.loanAmount + cardInt;
  const loanTotalCostWithFee = loan.baseTotalInterest + loan.originationFeeAmount;
  const netSavingsWithLoan = cardInt - loanTotalCostWithFee;
  const monthsSaved = Math.max(0, months - loan.basePayoffMonths);

  return {
    status: 'ok',
    cardAprPct,
    monthlyBudgetUsed,
    cardPayoffMonths: months,
    cardTotalInterest: cardInt,
    cardTotalPaid,
    loanPayoffMonths: loan.basePayoffMonths,
    loanTotalCostWithFee,
    netSavingsWithLoan,
    monthsSaved,
    isWorthConsolidating: netSavingsWithLoan > 0,
  };
}

/**
 * Mode 3: 2026 Credit-Score Tier Rate Matrix & DTI Affordability Check
 */
export function solveCreditTiersAndDti(raw: CreditTierDtiInput): CreditTierDtiResult {
  const loanAmount = clamp(raw.loanAmount, 0, 1e8);
  const termMonths = Math.round(clamp(raw.termMonths, 1, 180));
  const scheduledMonthlyPayment = clamp(raw.scheduledMonthlyPayment, 0, 1e7);
  const monthlyNetIncome = clamp(raw.monthlyNetIncome, 1, 1e8);
  const existingMonthlyDebt = clamp(raw.existingMonthlyDebt, 0, 1e8);

  const defs: Array<{ tierId: CreditTierRow['tierId']; scoreBand: string; aprPct: number }> = [
    { tierId: 'excellent', scoreBand: '740+', aprPct: 7.5 },
    { tierId: 'good', scoreBand: '690–739', aprPct: 11.0 },
    { tierId: 'fair', scoreBand: '640–689', aprPct: 16.5 },
    { tierId: 'subprime', scoreBand: '580–639', aprPct: 23.5 },
    { tierId: 'high_risk', scoreBand: '< 580', aprPct: 30.0 },
  ];

  let baseInt = 0;
  const tiers: CreditTierRow[] = defs.map((d, idx) => {
    const pmt = calcAnnuityPayment(loanAmount, d.aprPct / 100 / 12, termMonths);
    const totInt = Math.max(0, pmt * termMonths - loanAmount);
    if (idx === 0) baseInt = totInt;
    return {
      ...d,
      monthlyPayment: pmt,
      totalInterest: totInt,
      interestDeltaVsExcellent: totInt - baseInt,
    };
  });

  const currentDtiPct = (existingMonthlyDebt / monthlyNetIncome) * 100;
  const newDtiPct = ((existingMonthlyDebt + scheduledMonthlyPayment) / monthlyNetIncome) * 100;
  const recommendedMinNetIncome = scheduledMonthlyPayment / 0.25;

  let dtiStatus: DtiStatus = 'healthy';
  if (newDtiPct > 36) dtiStatus = 'strained';
  else if (newDtiPct > 30) dtiStatus = 'caution';

  return {
    tiers,
    currentDtiPct,
    newDtiPct,
    recommendedMinNetIncome,
    dtiStatus,
  };
}

/**
 * RFC-4180 CSV export for Monthly or Yearly Personal Loan Schedule
 */
export function buildPersonalLoanCsv(
  res: PersonalLoanResult,
  mode: 'monthly' | 'yearly' = 'monthly',
): string {
  const f = (n: number) => n.toFixed(2);
  if (mode === 'yearly') {
    const header = [
      'Year',
      'Annual Payment',
      'Annual Principal',
      'Annual Interest',
      'Cumulative Interest',
      'Ending Balance',
    ].join(',');
    const rows = res.yearlySchedule.map((r) =>
      [
        r.year,
        f(r.annualPayment),
        f(r.annualPrincipal),
        f(r.annualInterest),
        f(r.cumulativeInterest),
        f(r.endingBalance),
      ].join(','),
    );
    return [header, ...rows].join('\n');
  }

  const header = [
    'Month',
    'Total Payment',
    'Scheduled Principal',
    'Extra Principal',
    'Interest',
    'Cumulative Interest',
    'Ending Balance',
  ].join(',');
  const rows = res.monthlySchedule.map((r) =>
    [
      r.month,
      f(r.payment),
      f(r.scheduledPrincipal),
      f(r.extraPrincipal),
      f(r.interest),
      f(r.cumulativeInterest),
      f(r.endingBalance),
    ].join(','),
  );
  return [header, ...rows].join('\n');
}
