// ═══════════════════════════════════════════════════════════════════════════
// lib/utils/creditCardMinPaymentEngine.ts
// Institutional Credit Card Minimum Payment, CARD Act 36-Month Warning Box,
// Utilization Runway & Balance Transfer / Refinance Comparator Engine.
// Features:
//  - Exact Bank Minimum Payment Rules:
//      1) 'pctPlusInterest': max(floor, balance * pct + monthlyInterest) [US Standard 1% + Int]
//      2) 'flatPct':         max(floor, balance * pct)                   [2% / 2.5% / 3% / 5%]
//  - Strict Negative-Amortization / Perpetual-Debt Guard (zero Infinity/NaN)
//  - 4 Side-by-Side Payoff Paths: Declining Minimum, Locked Initial Min,
//    User Fixed Payment, and Federal Credit CARD Act 36-Month Target
//  - 0% APR Balance Transfer & Consolidation Loan Refinance Savings Comparator
//  - Credit Utilization & Months-to-30% / 10% FICO Threshold Tracker
//  - Daily Interest Burn (APR ÷ 365) & Effective Annual Rate (EAR)
//  - Yearly & Monthly Schedules + Excel-friendly UTF-8 BOM CSV Exporter
// ═══════════════════════════════════════════════════════════════════════════

export type MinPaymentFormula = 'pctPlusInterest' | 'flatPct';

export interface CreditCardMinInput {
  balance: number;
  aprPct: number;
  formula: MinPaymentFormula;
  minPct: number; // e.g., 1 for 1% + interest, or 2 / 2.5 / 3 / 5 for flat %
  minFloor: number; // e.g., $35 or €30 minimum floor
  fixedMonthlyPayment: number; // user's accelerated fixed monthly payment
  creditLimit?: number; // optional limit for utilization & FICO milestone tracking
  btPromoMonths?: number; // 0% balance transfer promo months (default 18)
  btFeePct?: number; // transfer fee % (default 3)
  refinanceAprPct?: number; // fixed consolidation loan APR % (default 9.99)
  refinanceTermMonths?: number; // consolidation loan term months (default 36)
}

export interface CcScheduleMonth {
  month: number;
  year: number;
  payment: number;
  interest: number;
  principal: number;
  endingBalance: number;
  cumulativeInterest: number;
}

export interface CcScheduleYear {
  year: number;
  totalPayment: number;
  interestPaid: number;
  principalPaid: number;
  endingBalance: number;
  cumulativeInterest: number;
}

export interface PayoffPathResult {
  isPayable: boolean;
  isNegativeAmortization: boolean;
  startingPayment: number;
  months: number | null;
  totalInterest: number | null;
  totalPaid: number | null;
  month1Interest: number;
  month1Principal: number;
  month1InterestSharePct: number;
  monthsTo30PctUtil: number | null;
  monthsTo10PctUtil: number | null;
  yearlySchedule: CcScheduleYear[];
  monthlySchedule: CcScheduleMonth[];
}

export interface BalanceTransferComparison {
  promoMonths: number;
  feePct: number;
  transferFee: number;
  totalToRepay: number;
  requiredMonthlyPayment: number;
  netSavingsVsMin: number | null;
  netSavingsVsUserFixed: number | null;
}

export interface ConsolidationComparison {
  aprPct: number;
  termMonths: number;
  monthlyPayment: number;
  totalInterest: number;
  totalPaid: number;
  netSavingsVsMin: number | null;
  netSavingsVsUserFixed: number | null;
}

export interface CreditCardMinResult {
  balance: number;
  aprPct: number;
  effectiveEarPct: number;
  monthlyRatePct: number;
  dailyInterestMonth1: number;
  month1Interest: number;
  creditLimit: number;
  currentUtilizationPct: number | null;

  // 4 Side-by-Side Paths
  minimumPath: PayoffPathResult;
  lockedInitialMinPath: PayoffPathResult;
  userFixedPath: PayoffPathResult;
  cardAct36Path: PayoffPathResult;

  // Savings KPIs (User Fixed & CARD Act vs. Declining Minimum)
  userInterestSavedVsMin: number | null;
  userMonthsSavedVsMin: number | null;
  lockedInterestSavedVsMin: number | null;
  lockedMonthsSavedVsMin: number | null;
  cardActInterestSavedVsMin: number | null;
  cardActMonthsSavedVsMin: number | null;

  // Refinance Comparators
  balanceTransfer: BalanceTransferComparison;
  consolidation: ConsolidationComparison;
}

const MAX_SIM_MONTHS = 1200; // 100 years safety cap

function cleanNonNeg(val: number | undefined): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, val);
}

export function calcFixedPaymentForMonths(
  balance: number,
  aprPct: number,
  targetMonths: number
): number {
  const b = cleanNonNeg(balance);
  const n = Math.max(1, Math.round(cleanNonNeg(targetMonths)));
  if (b <= 0) return 0;
  const r = cleanNonNeg(aprPct) / 100 / 12;
  if (r < 1e-10) return b / n;
  const f = Math.pow(1 + r, n);
  return (b * (r * f)) / (f - 1);
}

function buildYearlyFromMonthly(monthly: CcScheduleMonth[]): CcScheduleYear[] {
  if (monthly.length === 0) return [];
  const totalYears = monthly[monthly.length - 1].year;
  const out: CcScheduleYear[] = [];
  for (let y = 1; y <= totalYears; y++) {
    const slice = monthly.filter((m) => m.year === y);
    if (slice.length === 0) continue;
    const last = slice[slice.length - 1];
    out.push({
      year: y,
      totalPayment: slice.reduce((s, x) => s + x.payment, 0),
      interestPaid: slice.reduce((s, x) => s + x.interest, 0),
      principalPaid: slice.reduce((s, x) => s + x.principal, 0),
      endingBalance: last.endingBalance,
      cumulativeInterest: last.cumulativeInterest,
    });
  }
  return out;
}

function simulatePath(
  balance: number,
  aprPct: number,
  creditLimit: number,
  paymentFn: (currentBalance: number, monthlyInterest: number) => number
): PayoffPathResult {
  const b0 = cleanNonNeg(balance);
  const r = cleanNonNeg(aprPct) / 100 / 12;

  if (b0 <= 0) {
    return {
      isPayable: true,
      isNegativeAmortization: false,
      startingPayment: 0,
      months: 0,
      totalInterest: 0,
      totalPaid: 0,
      month1Interest: 0,
      month1Principal: 0,
      month1InterestSharePct: 0,
      monthsTo30PctUtil: creditLimit > 0 ? 0 : null,
      monthsTo10PctUtil: creditLimit > 0 ? 0 : null,
      yearlySchedule: [],
      monthlySchedule: [],
    };
  }

  const m1Interest = b0 * r;
  const rawM1Pay = paymentFn(b0, m1Interest);
  const startingPayment = Math.min(b0 + m1Interest, Math.max(0, rawM1Pay));

  // Negative amortization check on Month 1 (if payment <= interest, balance never decreases)
  if (startingPayment <= m1Interest + 1e-6 && b0 + m1Interest > startingPayment + 1e-6) {
    return {
      isPayable: false,
      isNegativeAmortization: true,
      startingPayment,
      months: null,
      totalInterest: null,
      totalPaid: null,
      month1Interest: m1Interest,
      month1Principal: Math.max(0, startingPayment - m1Interest),
      month1InterestSharePct: startingPayment > 0 ? Math.min(100, (m1Interest / startingPayment) * 100) : 100,
      monthsTo30PctUtil: null,
      monthsTo10PctUtil: null,
      yearlySchedule: [],
      monthlySchedule: [],
    };
  }

  let curr = b0;
  let cumInterest = 0;
  let totalPaid = 0;
  const schedule: CcScheduleMonth[] = [];
  const util30Target = creditLimit > 0 ? creditLimit * 0.3 : -1;
  const util10Target = creditLimit > 0 ? creditLimit * 0.1 : -1;
  let monthsTo30PctUtil: number | null =
    creditLimit > 0 ? (b0 <= util30Target ? 0 : null) : null;
  let monthsTo10PctUtil: number | null =
    creditLimit > 0 ? (b0 <= util10Target ? 0 : null) : null;

  for (let m = 1; m <= MAX_SIM_MONTHS && curr > 0.005; m++) {
    const interest = curr * r;
    const dueTotal = curr + interest;
    const rawPay = paymentFn(curr, interest);
    const payment = Math.min(dueTotal, Math.max(0, rawPay));

    if (payment <= interest + 1e-7 && dueTotal > payment + 0.01) {
      return {
        isPayable: false,
        isNegativeAmortization: true,
        startingPayment,
        months: null,
        totalInterest: null,
        totalPaid: null,
        month1Interest: m1Interest,
        month1Principal: Math.max(0, startingPayment - m1Interest),
        month1InterestSharePct: startingPayment > 0 ? (m1Interest / startingPayment) * 100 : 100,
        monthsTo30PctUtil: null,
        monthsTo10PctUtil: null,
        yearlySchedule: [],
        monthlySchedule: [],
      };
    }

    const principal = Math.min(curr, payment - interest);
    curr = Math.max(0, curr - principal);
    if (curr < 0.005) curr = 0;

    cumInterest += interest;
    totalPaid += payment;

    if (monthsTo30PctUtil === null && creditLimit > 0 && curr <= util30Target + 0.01) {
      monthsTo30PctUtil = m;
    }
    if (monthsTo10PctUtil === null && creditLimit > 0 && curr <= util10Target + 0.01) {
      monthsTo10PctUtil = m;
    }

    schedule.push({
      month: m,
      year: Math.ceil(m / 12),
      payment,
      interest,
      principal,
      endingBalance: curr,
      cumulativeInterest: cumInterest,
    });
  }

  const finished = curr <= 0.005;
  const m1Principal = Math.max(0, startingPayment - m1Interest);

  return {
    isPayable: finished,
    isNegativeAmortization: !finished,
    startingPayment,
    months: finished ? schedule.length : null,
    totalInterest: finished ? cumInterest : null,
    totalPaid: finished ? totalPaid : null,
    month1Interest: m1Interest,
    month1Principal: m1Principal,
    month1InterestSharePct: startingPayment > 0 ? (m1Interest / startingPayment) * 100 : 0,
    monthsTo30PctUtil,
    monthsTo10PctUtil,
    yearlySchedule: finished ? buildYearlyFromMonthly(schedule) : [],
    monthlySchedule: finished ? schedule : [],
  };
}

export function calculateCreditCardMinPayment(input: CreditCardMinInput): CreditCardMinResult {
  const balance = cleanNonNeg(input.balance);
  const aprPct = Math.min(60, cleanNonNeg(input.aprPct));
  const formula: MinPaymentFormula = input.formula || 'pctPlusInterest';
  const minPct = Math.min(25, Math.max(0.5, cleanNonNeg(input.minPct) || 1));
  const minFloor = cleanNonNeg(input.minFloor);
  const fixedMonthlyPayment = cleanNonNeg(input.fixedMonthlyPayment);
  const creditLimit = cleanNonNeg(input.creditLimit);

  const monthlyRate = aprPct / 100 / 12;
  const monthlyRatePct = monthlyRate * 100;
  const effectiveEarPct = (Math.pow(1 + monthlyRate, 12) - 1) * 100;
  const month1Interest = balance * monthlyRate;
  const dailyInterestMonth1 = balance * (aprPct / 100 / 365);
  const currentUtilizationPct = creditLimit > 0 ? (balance / creditLimit) * 100 : null;

  // Path 1: Declining Issuer Minimum Payment
  const minimumPath = simulatePath(balance, aprPct, creditLimit, (currBal, monInt) => {
    const computed =
      formula === 'pctPlusInterest'
        ? currBal * (minPct / 100) + monInt
        : currBal * (minPct / 100);
    return Math.max(minFloor, computed);
  });

  // Path 2: Locking the Month-1 Minimum Payment Flat (never letting it shrink!)
  const lockedPayment = minimumPath.startingPayment;
  const lockedInitialMinPath = simulatePath(balance, aprPct, creditLimit, () => lockedPayment);

  // Path 3: User's Fixed Monthly Payment
  const userFixedPath = simulatePath(balance, aprPct, creditLimit, () => fixedMonthlyPayment);

  // Path 4: Federal Credit CARD Act 36-Month Target Payment
  const cardActMonthly = calcFixedPaymentForMonths(balance, aprPct, 36);
  const cardAct36Path = simulatePath(balance, aprPct, creditLimit, () => cardActMonthly);

  const diffOrNull = (a: number | null, b: number | null): number | null => {
    if (a === null || b === null) return null;
    return Math.max(0, a - b);
  };

  const userInterestSavedVsMin = diffOrNull(minimumPath.totalInterest, userFixedPath.totalInterest);
  const userMonthsSavedVsMin = diffOrNull(minimumPath.months, userFixedPath.months);
  const lockedInterestSavedVsMin = diffOrNull(minimumPath.totalInterest, lockedInitialMinPath.totalInterest);
  const lockedMonthsSavedVsMin = diffOrNull(minimumPath.months, lockedInitialMinPath.months);
  const cardActInterestSavedVsMin = diffOrNull(minimumPath.totalInterest, cardAct36Path.totalInterest);
  const cardActMonthsSavedVsMin = diffOrNull(minimumPath.months, cardAct36Path.months);

  // 0% Intro APR Balance Transfer Comparator
  const btPromoMonths = Math.max(6, Math.min(36, Math.round(cleanNonNeg(input.btPromoMonths ?? 18) || 18)));
  const btFeePct = Math.min(10, cleanNonNeg(input.btFeePct ?? 3));
  const transferFee = balance * (btFeePct / 100);
  const btTotalToRepay = balance + transferFee;
  const btRequiredMonthly = btPromoMonths > 0 ? btTotalToRepay / btPromoMonths : 0;

  const balanceTransfer: BalanceTransferComparison = {
    promoMonths: btPromoMonths,
    feePct: btFeePct,
    transferFee,
    totalToRepay: btTotalToRepay,
    requiredMonthlyPayment: btRequiredMonthly,
    netSavingsVsMin:
      minimumPath.totalInterest !== null
        ? Math.max(0, minimumPath.totalInterest - transferFee)
        : null,
    netSavingsVsUserFixed:
      userFixedPath.totalInterest !== null
        ? Math.max(0, userFixedPath.totalInterest - transferFee)
        : null,
  };

  // Fixed Personal Consolidation Loan Comparator
  const refinanceAprPct = Math.min(35, cleanNonNeg(input.refinanceAprPct ?? 9.99));
  const refinanceTermMonths = Math.max(12, Math.min(84, Math.round(cleanNonNeg(input.refinanceTermMonths ?? 36) || 36)));
  const refiMonthly = calcFixedPaymentForMonths(balance, refinanceAprPct, refinanceTermMonths);
  const refiTotalPaid = refiMonthly * refinanceTermMonths;
  const refiTotalInterest = Math.max(0, refiTotalPaid - balance);

  const consolidation: ConsolidationComparison = {
    aprPct: refinanceAprPct,
    termMonths: refinanceTermMonths,
    monthlyPayment: refiMonthly,
    totalInterest: refiTotalInterest,
    totalPaid: refiTotalPaid,
    netSavingsVsMin:
      minimumPath.totalInterest !== null
        ? Math.max(0, minimumPath.totalInterest - refiTotalInterest)
        : null,
    netSavingsVsUserFixed:
      userFixedPath.totalInterest !== null
        ? Math.max(0, userFixedPath.totalInterest - refiTotalInterest)
        : null,
  };

  return {
    balance,
    aprPct,
    effectiveEarPct,
    monthlyRatePct,
    dailyInterestMonth1,
    month1Interest,
    creditLimit,
    currentUtilizationPct,
    minimumPath,
    lockedInitialMinPath,
    userFixedPath,
    cardAct36Path,
    userInterestSavedVsMin,
    userMonthsSavedVsMin,
    lockedInterestSavedVsMin,
    lockedMonthsSavedVsMin,
    cardActInterestSavedVsMin,
    cardActMonthsSavedVsMin,
    balanceTransfer,
    consolidation,
  };
}

// ── Curated Realistic Credit Card Presets ───────────────────────────────────
export const CC_PRESETS: Record<'usRevolving' | 'avgCard' | 'highDebt' | 'euRevolving', CreditCardMinInput> = {
  usRevolving: {
    balance: 7500,
    aprPct: 24.99,
    formula: 'pctPlusInterest',
    minPct: 1,
    minFloor: 35,
    fixedMonthlyPayment: 240,
    creditLimit: 10000,
    btPromoMonths: 18,
    btFeePct: 3,
    refinanceAprPct: 9.99,
    refinanceTermMonths: 36,
  },
  avgCard: {
    balance: 5000,
    aprPct: 21.99,
    formula: 'flatPct',
    minPct: 2.5,
    minFloor: 25,
    fixedMonthlyPayment: 200,
    creditLimit: 8000,
    btPromoMonths: 18,
    btFeePct: 3,
    refinanceAprPct: 8.99,
    refinanceTermMonths: 36,
  },
  highDebt: {
    balance: 15000,
    aprPct: 27.99,
    formula: 'pctPlusInterest',
    minPct: 1,
    minFloor: 35,
    fixedMonthlyPayment: 550,
    creditLimit: 18000,
    btPromoMonths: 18,
    btFeePct: 3,
    refinanceAprPct: 10.99,
    refinanceTermMonths: 36,
  },
  euRevolving: {
    balance: 5000,
    aprPct: 19.8,
    formula: 'flatPct',
    minPct: 3,
    minFloor: 30,
    fixedMonthlyPayment: 180,
    creditLimit: 6000,
    btPromoMonths: 12,
    btFeePct: 2,
    refinanceAprPct: 6.5,
    refinanceTermMonths: 36,
  },
};

/**
 * Generates an Excel-friendly UTF-8 BOM RFC-4180 CSV export comparing Minimum vs. Fixed Payoff.
 */
export function buildCreditCardCsv(
  result: CreditCardMinResult,
  currencyCode: string,
  pathMode: 'minimum' | 'fixed' = 'minimum'
): string {
  const cur = currencyCode.toUpperCase();
  const active = pathMode === 'fixed' ? result.userFixedPath : result.minimumPath;

  const header = [
    'Year',
    `Total Paid (${cur})`,
    `Principal Paid (${cur})`,
    `Interest Paid (${cur})`,
    `Cumulative Interest (${cur})`,
    `Ending Balance (${cur})`,
  ].join(',');

  const rows = active.yearlySchedule.map((r) =>
    [
      r.year,
      r.totalPayment.toFixed(2),
      r.principalPaid.toFixed(2),
      r.interestPaid.toFixed(2),
      r.cumulativeInterest.toFixed(2),
      r.endingBalance.toFixed(2),
    ].join(',')
  );

  const fmtOpt = (v: number | null, dec = 2) => (v !== null ? v.toFixed(dec) : 'Never');

  const summary = [
    '',
    'Strategy Comparison Summary,Starting Payment,Payoff Months,Total Interest,Total Paid',
    `Declining Minimum,${result.minimumPath.startingPayment.toFixed(2)},${result.minimumPath.months ?? 'Never'},${fmtOpt(result.minimumPath.totalInterest)},${fmtOpt(result.minimumPath.totalPaid)}`,
    `Locked Initial Min Flat,${result.lockedInitialMinPath.startingPayment.toFixed(2)},${result.lockedInitialMinPath.months ?? 'Never'},${fmtOpt(result.lockedInitialMinPath.totalInterest)},${fmtOpt(result.lockedInitialMinPath.totalPaid)}`,
    `Your Fixed Monthly Plan,${result.userFixedPath.startingPayment.toFixed(2)},${result.userFixedPath.months ?? 'Never'},${fmtOpt(result.userFixedPath.totalInterest)},${fmtOpt(result.userFixedPath.totalPaid)}`,
    `CARD Act 36-Month Target,${result.cardAct36Path.startingPayment.toFixed(2)},${result.cardAct36Path.months ?? 'Never'},${fmtOpt(result.cardAct36Path.totalInterest)},${fmtOpt(result.cardAct36Path.totalPaid)}`,
    `0% Balance Transfer (${result.balanceTransfer.promoMonths}m / ${result.balanceTransfer.feePct}% fee),${result.balanceTransfer.requiredMonthlyPayment.toFixed(2)},${result.balanceTransfer.promoMonths},${result.balanceTransfer.transferFee.toFixed(2)},${result.balanceTransfer.totalToRepay.toFixed(2)}`,
    `Consolidation Loan (${result.consolidation.aprPct}% / ${result.consolidation.termMonths}m),${result.consolidation.monthlyPayment.toFixed(2)},${result.consolidation.termMonths},${result.consolidation.totalInterest.toFixed(2)},${result.consolidation.totalPaid.toFixed(2)}`,
  ];

  return '\uFEFF' + [header, ...rows, ...summary].join('\n');
}
