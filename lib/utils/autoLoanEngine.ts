// ═══════════════════════════════════════════════════════════════════════════
// lib/utils/autoLoanEngine.ts
// Pure, zero-dependency, institutional-grade Auto & Vehicle Loan Engine.
// Supports:
//  1. Out-the-Door (OTD) Auto Loan Calculation (Sales Tax, State Trade-In Tax
//     Credit, Negative Equity Rollover, Dealer/Title/Reg Fees, Roll-into-Loan
//     vs Pay-Upfront toggle, Monthly & Biweekly schedules, Extra Monthly Payoff)
//  2. Reverse Affordability Solver ("How Much Car Can I Afford?" by payment)
//  3. Dealer Offer Duel (Manufacturer Cash Rebate vs Promotional Low/0% APR)
//  4. Side-by-Side 36 / 48 / 60 / 72 / 84 Month Term Comparison
//  5. Full Monthly & Yearly Amortization Schedules + CSV Export Builder
//  6. 20/4/10 Financial Health Rule & LTV / Underwater Risk Diagnostics
// ═══════════════════════════════════════════════════════════════════════════

export type PaymentFrequency = 'monthly' | 'biweekly';

export interface CreditTierBenchmark {
  id: 'superPrime' | 'prime' | 'nearPrime' | 'subprime';
  scoreRange: string;
  newApr: number;
  usedApr: number;
}

/** 2026 US Auto Financing APR Benchmarks (Experian-aligned reference ranges) */
export const CREDIT_TIER_BENCHMARKS: CreditTierBenchmark[] = [
  { id: 'superPrime', scoreRange: '781–850', newApr: 5.18, usedApr: 6.79 },
  { id: 'prime', scoreRange: '661–780', newApr: 6.64, usedApr: 9.15 },
  { id: 'nearPrime', scoreRange: '601–660', newApr: 9.85, usedApr: 13.75 },
  { id: 'subprime', scoreRange: '501–600', newApr: 13.22, usedApr: 18.85 },
];

export interface AutoLoanInput {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  tradeInOwed: number;
  salesTaxRate: number; // percentage, e.g. 7.0
  tradeInReducesTax: boolean; // true in ~42 US states (TX, FL, NY, IL); false in CA/HI/VA
  titleAndFees: number;
  includeTaxesFeesInLoan: boolean;
  loanTermMonths: number; // e.g. 36, 48, 60, 72, 84, up to 240 for RV/Boat
  interestRate: number; // annual APR %, e.g. 6.25 (supports 0%)
  extraMonthlyPayment?: number;
  grossMonthlyIncome?: number; // optional for 20/4/10 income check
  startDate?: Date;
}

export interface AmortizationMonthRow {
  month: number;
  year: number;
  dateLabel: string;
  payment: number;
  principal: number;
  interest: number;
  extraPayment: number;
  endingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface AmortizationYearRow {
  year: number;
  payment: number;
  principal: number;
  interest: number;
  extraPayment: number;
  endingBalance: number;
  cumulativeInterest: number;
}

export interface TermComparisonRow {
  termMonths: number;
  monthlyPayment: number;
  totalInterest: number;
  totalCost: number;
  interestSharePct: number;
  deltaInterestVsShortest: number;
  isCurrent: boolean;
}

export interface AutoLoanHealthCheck {
  downAndTradePct: number;
  meets20Down: boolean;
  meets48Term: boolean;
  incomePaymentPct: number | null;
  meets10Income: boolean | null;
  ltvPct: number;
  underwaterRisk: 'low' | 'moderate' | 'high';
}

export interface AutoLoanResult {
  valid: boolean;
  // Core OTD components
  vehiclePrice: number;
  taxablePrice: number;
  salesTaxAmount: number;
  titleAndFees: number;
  netTradeInEquity: number; // positive = equity applied; negative = rolled-over underwater debt
  negativeEquityRolled: number;
  outTheDoorPrice: number;
  upfrontCashDue: number; // Cash down + (taxes & fees if NOT rolled into loan)
  loanPrincipal: number; // Total amount financed

  // Base schedule (no extra payments)
  monthlyPayment: number;
  biweeklyPayment: number; // true half-monthly (26/yr accelerated)
  totalBasePayments: number;
  totalBaseInterest: number;
  totalCostOfOwnership: number; // Down + Net Trade Equity + Taxes/Fees + Principal + Interest

  // Accelerated payoff (with extraMonthlyPayment)
  extraMonthlyPayment: number;
  actualMonths: number;
  monthsSaved: number;
  interestWithExtra: number;
  interestSavedWithExtra: number;
  totalCostWithExtra: number;
  biweeklyMonthsSaved: number;
  biweeklyInterestSaved: number;
  payoffDateLabel: string;
  basePayoffDateLabel: string;

  // Schedules & comparisons
  monthlySchedule: AmortizationMonthRow[];
  yearlySchedule: AmortizationYearRow[];
  termComparison: TermComparisonRow[];
  health: AutoLoanHealthCheck;
}

export interface AffordabilityInput {
  targetMonthlyPayment: number;
  downPayment: number;
  tradeInValue: number;
  tradeInOwed: number;
  salesTaxRate: number;
  tradeInReducesTax: boolean;
  titleAndFees: number;
  includeTaxesFeesInLoan: boolean;
  loanTermMonths: number;
  interestRate: number;
}

export interface AffordabilityResult {
  valid: boolean;
  maxVehiclePrice: number;
  maxLoanAmount: number;
  estimatedSalesTax: number;
  outTheDoorTotal: number;
  upfrontCashDue: number;
  totalInterest: number;
  totalPayments: number;
}

export interface RebateVsAprInput {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  tradeInOwed: number;
  salesTaxRate: number;
  tradeInReducesTax: boolean;
  titleAndFees: number;
  includeTaxesFeesInLoan: boolean;
  loanTermMonths: number;
  cashRebate: number; // e.g. $3,000 manufacturer cash back
  standardApr: number; // e.g. 6.49% bank/credit union APR when taking rebate
  promoApr: number; // e.g. 0% or 1.9% dealer financing APR (forfeits rebate)
  rebateTaxed?: boolean; // in most US states sales tax applies BEFORE manufacturer rebate
}

export interface RebateVsAprResult {
  valid: boolean;
  rebateOption: {
    loanPrincipal: number;
    monthlyPayment: number;
    totalInterest: number;
    totalCost: number;
  };
  promoOption: {
    loanPrincipal: number;
    monthlyPayment: number;
    totalInterest: number;
    totalCost: number;
  };
  winner: 'rebate' | 'promo' | 'tie';
  netSavings: number;
  monthlyDifference: number; // positive means rebate option has lower monthly payment
  breakEvenStandardApr: number; // standard APR at which rebate option equals promo option
}

function clampFinite(v: number, min = 0, max = 1e9): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function formatMonthYear(baseDate: Date, addMonths: number): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + addMonths, 1);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Standard fixed-rate amortizing monthly payment (0% APR safe).
 */
export function computeMonthlyPayment(principal: number, annualAprPct: number, termMonths: number): number {
  const P = Math.max(0, principal);
  const n = Math.round(termMonths);
  if (P <= 0 || n <= 0) return 0;
  const r = Math.max(0, annualAprPct) / 100 / 12;
  if (r === 0) return P / n;
  const factor = Math.pow(1 + r, n);
  return (P * r * factor) / (factor - 1);
}

/**
 * Inverse of computeMonthlyPayment: solves max principal supported by monthly payment M.
 */
export function computeMaxPrincipalFromPayment(
  monthlyPayment: number,
  annualAprPct: number,
  termMonths: number
): number {
  const M = Math.max(0, monthlyPayment);
  const n = Math.round(termMonths);
  if (M <= 0 || n <= 0) return 0;
  const r = Math.max(0, annualAprPct) / 100 / 12;
  if (r === 0) return M * n;
  const factor = Math.pow(1 + r, n);
  return (M * (factor - 1)) / (r * factor);
}

/**
 * Computes Out-the-Door loan principal and upfront cash due.
 */
function computeOtdBreakdown(params: {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  tradeInOwed: number;
  salesTaxRate: number;
  tradeInReducesTax: boolean;
  titleAndFees: number;
  includeTaxesFeesInLoan: boolean;
  cashRebate?: number;
  rebateTaxed?: boolean;
}) {
  const vehiclePrice = clampFinite(params.vehiclePrice, 0, 10_000_000);
  const downPayment = clampFinite(params.downPayment, 0, 10_000_000);
  const tradeInValue = clampFinite(params.tradeInValue, 0, 10_000_000);
  const tradeInOwed = clampFinite(params.tradeInOwed, 0, 10_000_000);
  const salesTaxRate = clampFinite(params.salesTaxRate, 0, 35);
  const titleAndFees = clampFinite(params.titleAndFees, 0, 500_000);
  const cashRebate = clampFinite(params.cashRebate ?? 0, 0, vehiclePrice);
  const rebateTaxed = params.rebateTaxed ?? true;

  const baseForTax = rebateTaxed ? vehiclePrice : Math.max(0, vehiclePrice - cashRebate);
  const taxablePrice = params.tradeInReducesTax
    ? Math.max(0, baseForTax - tradeInValue)
    : baseForTax;

  const salesTaxAmount = taxablePrice * (salesTaxRate / 100);
  const netTradeInEquity = tradeInValue - tradeInOwed; // negative when underwater
  const negativeEquityRolled = Math.max(0, -netTradeInEquity);
  const outTheDoorPrice = Math.max(0, vehiclePrice - cashRebate) + salesTaxAmount + titleAndFees;

  const rawPrincipal = params.includeTaxesFeesInLoan
    ? outTheDoorPrice - downPayment - netTradeInEquity
    : Math.max(0, vehiclePrice - cashRebate) - downPayment - netTradeInEquity;

  const loanPrincipal = Math.max(0, rawPrincipal);
  const upfrontCashDue = params.includeTaxesFeesInLoan
    ? downPayment
    : downPayment + salesTaxAmount + titleAndFees;

  return {
    vehiclePrice,
    taxablePrice,
    salesTaxAmount,
    titleAndFees,
    netTradeInEquity,
    negativeEquityRolled,
    outTheDoorPrice,
    upfrontCashDue,
    loanPrincipal,
  };
}

/**
 * Simulates accelerated biweekly payments (26 half-monthly payments/year = 13 full monthly equivalents).
 */
function simulateBiweeklySavings(
  principal: number,
  annualAprPct: number,
  termMonths: number,
  baseMonthlyPayment: number,
  baseTotalInterest: number
): { biweeklyMonthsSaved: number; biweeklyInterestSaved: number } {
  if (principal <= 0 || termMonths <= 0 || baseMonthlyPayment <= 0) {
    return { biweeklyMonthsSaved: 0, biweeklyInterestSaved: 0 };
  }
  const biweeklyRate = Math.max(0, annualAprPct) / 100 / 26;
  const biweeklyPmt = baseMonthlyPayment / 2;
  let balance = principal;
  let totalInterest = 0;
  let periods = 0;
  const maxPeriods = termMonths * 3 + 26;

  while (balance > 0.01 && periods < maxPeriods) {
    periods++;
    const interest = balance * biweeklyRate;
    const principalPaid = Math.min(balance, Math.max(0, biweeklyPmt - interest));
    if (principalPaid <= 0 && biweeklyRate > 0) break;
    totalInterest += interest;
    balance = Math.max(0, balance - principalPaid);
  }

  const equivalentMonths = Math.round((periods * 12) / 26);
  return {
    biweeklyMonthsSaved: Math.max(0, termMonths - equivalentMonths),
    biweeklyInterestSaved: Math.max(0, baseTotalInterest - totalInterest),
  };
}

/**
 * Mode 1: Full Out-the-Door Auto Loan Engine.
 */
export function calculateAutoLoan(input: AutoLoanInput): AutoLoanResult {
  const termMonths = Math.round(clampFinite(input.loanTermMonths, 0, 360));
  const interestRate = clampFinite(input.interestRate, 0, 45);
  const extraMonthly = clampFinite(input.extraMonthlyPayment ?? 0, 0, 1_000_000);
  const startDate = input.startDate ?? new Date(2026, 11, 18); // deterministic default if omitted

  const otd = computeOtdBreakdown(input);

  if (termMonths < 1 || otd.vehiclePrice <= 0) {
    return {
      valid: false,
      ...otd,
      monthlyPayment: 0,
      biweeklyPayment: 0,
      totalBasePayments: 0,
      totalBaseInterest: 0,
      totalCostOfOwnership: otd.outTheDoorPrice,
      extraMonthlyPayment: extraMonthly,
      actualMonths: 0,
      monthsSaved: 0,
      interestWithExtra: 0,
      interestSavedWithExtra: 0,
      totalCostWithExtra: otd.outTheDoorPrice,
      biweeklyMonthsSaved: 0,
      biweeklyInterestSaved: 0,
      payoffDateLabel: '—',
      basePayoffDateLabel: '—',
      monthlySchedule: [],
      yearlySchedule: [],
      termComparison: [],
      health: {
        downAndTradePct: 0,
        meets20Down: false,
        meets48Term: false,
        incomePaymentPct: null,
        meets10Income: null,
        ltvPct: 0,
        underwaterRisk: 'low',
      },
    };
  }

  const monthlyPayment = computeMonthlyPayment(otd.loanPrincipal, interestRate, termMonths);
  const biweeklyPayment = monthlyPayment / 2;
  const totalBasePayments = monthlyPayment * termMonths;
  const totalBaseInterest = Math.max(0, totalBasePayments - otd.loanPrincipal);

  // Total cost paid by buyer across the whole purchase (cash down + net positive trade-in equity + upfront taxes/fees + all loan payments)
  const positiveTradeContribution = Math.max(0, otd.netTradeInEquity);
  const totalCostOfOwnership = otd.upfrontCashDue + positiveTradeContribution + totalBasePayments;

  // Build exact month-by-month amortization schedule (incorporating extraMonthly)
  const r = interestRate / 100 / 12;
  const monthlySchedule: AmortizationMonthRow[] = [];
  let balance = otd.loanPrincipal;
  let cumInterest = 0;
  let cumPrincipal = 0;
  let month = 0;

  while (balance > 0.005 && month < termMonths) {
    month++;
    const interest = balance * r;
    let scheduledPrincipal = Math.max(0, monthlyPayment - interest);
    let actualExtra = extraMonthly;

    if (scheduledPrincipal >= balance) {
      scheduledPrincipal = balance;
      actualExtra = 0;
    } else if (scheduledPrincipal + actualExtra >= balance) {
      actualExtra = balance - scheduledPrincipal;
    }

    const totalPrincipalThisMonth = scheduledPrincipal + actualExtra;
    const totalPaymentThisMonth = interest + totalPrincipalThisMonth;
    balance = Math.max(0, balance - totalPrincipalThisMonth);
    cumInterest += interest;
    cumPrincipal += totalPrincipalThisMonth;

    monthlySchedule.push({
      month,
      year: Math.ceil(month / 12),
      dateLabel: formatMonthYear(startDate, month),
      payment: totalPaymentThisMonth,
      principal: scheduledPrincipal,
      interest,
      extraPayment: actualExtra,
      endingBalance: balance,
      cumulativeInterest: cumInterest,
      cumulativePrincipal: cumPrincipal,
    });
  }

  // Roll up yearly amortization schedule
  const yearlyMap = new Map<number, AmortizationYearRow>();
  for (const row of monthlySchedule) {
    const existing = yearlyMap.get(row.year);
    if (!existing) {
      yearlyMap.set(row.year, {
        year: row.year,
        payment: row.payment,
        principal: row.principal,
        interest: row.interest,
        extraPayment: row.extraPayment,
        endingBalance: row.endingBalance,
        cumulativeInterest: row.cumulativeInterest,
      });
    } else {
      existing.payment += row.payment;
      existing.principal += row.principal;
      existing.interest += row.interest;
      existing.extraPayment += row.extraPayment;
      existing.endingBalance = row.endingBalance;
      existing.cumulativeInterest = row.cumulativeInterest;
    }
  }
  const yearlySchedule = Array.from(yearlyMap.values());

  const actualMonths = monthlySchedule.length;
  const monthsSaved = Math.max(0, termMonths - actualMonths);
  const interestWithExtra = cumInterest;
  const interestSavedWithExtra = Math.max(0, totalBaseInterest - interestWithExtra);
  const totalCostWithExtra = totalCostOfOwnership - interestSavedWithExtra;

  const { biweeklyMonthsSaved, biweeklyInterestSaved } = simulateBiweeklySavings(
    otd.loanPrincipal,
    interestRate,
    termMonths,
    monthlyPayment,
    totalBaseInterest
  );

  // Side-by-side 36/48/60/72/84 month comparison (or extended RV/Boat terms if term > 84)
  const baseTerms = termMonths > 84 ? [60, 84, 120, 144, 180] : [36, 48, 60, 72, 84];
  const termSet = Array.from(new Set([...baseTerms, termMonths])).sort((a, b) => a - b);
  const shortestInterest = Math.max(
    0,
    computeMonthlyPayment(otd.loanPrincipal, interestRate, termSet[0]) * termSet[0] - otd.loanPrincipal
  );

  const termComparison: TermComparisonRow[] = termSet.map((m) => {
    const pmt = computeMonthlyPayment(otd.loanPrincipal, interestRate, m);
    const tPaid = pmt * m;
    const tInt = Math.max(0, tPaid - otd.loanPrincipal);
    const tCost = otd.upfrontCashDue + positiveTradeContribution + tPaid;
    return {
      termMonths: m,
      monthlyPayment: pmt,
      totalInterest: tInt,
      totalCost: tCost,
      interestSharePct: otd.loanPrincipal > 0 ? (tInt / otd.loanPrincipal) * 100 : 0,
      deltaInterestVsShortest: Math.max(0, tInt - shortestInterest),
      isCurrent: m === termMonths,
    };
  });

  // 20/4/10 Financial Health & LTV Underwater Risk Check
  const downAndTradePct =
    otd.vehiclePrice > 0 ? ((input.downPayment + otd.netTradeInEquity) / otd.vehiclePrice) * 100 : 0;
  const ltvPct = otd.vehiclePrice > 0 ? (otd.loanPrincipal / otd.vehiclePrice) * 100 : 0;
  const incomePaymentPct =
    input.grossMonthlyIncome && input.grossMonthlyIncome > 0
      ? (monthlyPayment / input.grossMonthlyIncome) * 100
      : null;

  let underwaterRisk: 'low' | 'moderate' | 'high' = 'low';
  if (ltvPct >= 95 || (ltvPct >= 85 && termMonths >= 72) || otd.negativeEquityRolled > 0) {
    underwaterRisk = 'high';
  } else if (ltvPct >= 82 || termMonths >= 66) {
    underwaterRisk = 'moderate';
  }

  return {
    valid: true,
    ...otd,
    monthlyPayment,
    biweeklyPayment,
    totalBasePayments,
    totalBaseInterest,
    totalCostOfOwnership,
    extraMonthlyPayment: extraMonthly,
    actualMonths,
    monthsSaved,
    interestWithExtra,
    interestSavedWithExtra,
    totalCostWithExtra,
    biweeklyMonthsSaved,
    biweeklyInterestSaved,
    payoffDateLabel: actualMonths > 0 ? formatMonthYear(startDate, actualMonths) : 'Paid in full',
    basePayoffDateLabel: formatMonthYear(startDate, termMonths),
    monthlySchedule,
    yearlySchedule,
    termComparison,
    health: {
      downAndTradePct,
      meets20Down: downAndTradePct >= 20,
      meets48Term: termMonths <= 48,
      incomePaymentPct,
      meets10Income: incomePaymentPct !== null ? incomePaymentPct <= 10 : null,
      ltvPct,
      underwaterRisk,
    },
  };
}

/**
 * Mode 2: Reverse Affordability ("How Much Car Can I Afford?" by Target Monthly Payment).
 * Algebraically inverts OTD tax + trade-in + roll-into-loan equations so feeding maxVehiclePrice
 * back into calculateAutoLoan() reproduces targetMonthlyPayment exactly (to the cent!).
 */
export function calculateAffordability(input: AffordabilityInput): AffordabilityResult {
  const targetM = clampFinite(input.targetMonthlyPayment, 0, 500_000);
  const termMonths = Math.round(clampFinite(input.loanTermMonths, 0, 360));
  const interestRate = clampFinite(input.interestRate, 0, 45);
  const downPayment = clampFinite(input.downPayment, 0, 10_000_000);
  const tradeInValue = clampFinite(input.tradeInValue, 0, 10_000_000);
  const tradeInOwed = clampFinite(input.tradeInOwed, 0, 10_000_000);
  const taxRate = clampFinite(input.salesTaxRate, 0, 35) / 100;
  const fees = clampFinite(input.titleAndFees, 0, 500_000);

  if (targetM <= 0 || termMonths < 1) {
    return {
      valid: false,
      maxVehiclePrice: 0,
      maxLoanAmount: 0,
      estimatedSalesTax: 0,
      outTheDoorTotal: 0,
      upfrontCashDue: downPayment,
      totalInterest: 0,
      totalPayments: 0,
    };
  }

  const maxLoanAmount = computeMaxPrincipalFromPayment(targetM, interestRate, termMonths);
  const netTradeEquity = tradeInValue - tradeInOwed;

  let maxVehiclePrice = 0;
  if (!input.includeTaxesFeesInLoan) {
    // Loan = V - down - netTradeEquity  =>  V = Loan + down + netTradeEquity
    maxVehiclePrice = Math.max(0, maxLoanAmount + downPayment + netTradeEquity);
  } else {
    // If taxes & fees are rolled into loan:
    // Case A (tradeInReducesTax && V >= tradeInValue):
    //   Loan = V + (V - tradeInValue)*taxRate + fees - down - netTradeEquity
    //   V*(1 + taxRate) = Loan + down + netTradeEquity - fees + tradeInValue*taxRate
    if (input.tradeInReducesTax) {
      const vCandidate =
        (maxLoanAmount + downPayment + netTradeEquity - fees + tradeInValue * taxRate) / (1 + taxRate);
      if (vCandidate >= tradeInValue) {
        maxVehiclePrice = Math.max(0, vCandidate);
      } else {
        // Tax is $0 because tradeInValue >= V
        maxVehiclePrice = Math.max(0, maxLoanAmount + downPayment + netTradeEquity - fees);
      }
    } else {
      // Loan = V*(1 + taxRate) + fees - down - netTradeEquity
      maxVehiclePrice = Math.max(
        0,
        (maxLoanAmount + downPayment + netTradeEquity - fees) / (1 + taxRate)
      );
    }
  }

  const taxablePrice = input.tradeInReducesTax
    ? Math.max(0, maxVehiclePrice - tradeInValue)
    : maxVehiclePrice;
  const estimatedSalesTax = taxablePrice * taxRate;
  const outTheDoorTotal = maxVehiclePrice + estimatedSalesTax + fees;
  const upfrontCashDue = input.includeTaxesFeesInLoan
    ? downPayment
    : downPayment + estimatedSalesTax + fees;
  const totalPayments = targetM * termMonths;
  const totalInterest = Math.max(0, totalPayments - maxLoanAmount);

  return {
    valid: true,
    maxVehiclePrice,
    maxLoanAmount,
    estimatedSalesTax,
    outTheDoorTotal,
    upfrontCashDue,
    totalInterest,
    totalPayments,
  };
}

/**
 * Mode 3: Cash Rebate + Bank APR vs Dealer Promotional Low/0% APR Duel.
 */
export function calculateRebateVsApr(input: RebateVsAprInput): RebateVsAprResult {
  const termMonths = Math.round(clampFinite(input.loanTermMonths, 0, 360));
  const vehiclePrice = clampFinite(input.vehiclePrice, 0, 10_000_000);
  if (termMonths < 1 || vehiclePrice <= 0) {
    return {
      valid: false,
      rebateOption: { loanPrincipal: 0, monthlyPayment: 0, totalInterest: 0, totalCost: 0 },
      promoOption: { loanPrincipal: 0, monthlyPayment: 0, totalInterest: 0, totalCost: 0 },
      winner: 'tie',
      netSavings: 0,
      monthlyDifference: 0,
      breakEvenStandardApr: 0,
    };
  }

  const standardApr = clampFinite(input.standardApr, 0, 45);
  const promoApr = clampFinite(input.promoApr, 0, 45);
  const cashRebate = clampFinite(input.cashRebate, 0, vehiclePrice);

  const rebateOtd = computeOtdBreakdown({
    ...input,
    cashRebate,
    rebateTaxed: input.rebateTaxed ?? true,
  });
  const promoOtd = computeOtdBreakdown({
    ...input,
    cashRebate: 0,
    rebateTaxed: true,
  });

  const rebateMonthly = computeMonthlyPayment(rebateOtd.loanPrincipal, standardApr, termMonths);
  const rebatePaid = rebateMonthly * termMonths;
  const rebateInterest = Math.max(0, rebatePaid - rebateOtd.loanPrincipal);
  const rebateTotalCost =
    rebateOtd.upfrontCashDue + Math.max(0, rebateOtd.netTradeInEquity) + rebatePaid;

  const promoMonthly = computeMonthlyPayment(promoOtd.loanPrincipal, promoApr, termMonths);
  const promoPaid = promoMonthly * termMonths;
  const promoInterest = Math.max(0, promoPaid - promoOtd.loanPrincipal);
  const promoTotalCost =
    promoOtd.upfrontCashDue + Math.max(0, promoOtd.netTradeInEquity) + promoPaid;

  const diff = promoTotalCost - rebateTotalCost; // positive => rebate saves money
  const winner: 'rebate' | 'promo' | 'tie' =
    Math.abs(diff) < 1 ? 'tie' : diff > 0 ? 'rebate' : 'promo';

  // Binary search break-even standard APR where rebateTotalCost == promoTotalCost
  let lo = 0;
  let hi = 45;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const midPaid = computeMonthlyPayment(rebateOtd.loanPrincipal, mid, termMonths) * termMonths;
    const midCost = rebateOtd.upfrontCashDue + Math.max(0, rebateOtd.netTradeInEquity) + midPaid;
    if (midCost < promoTotalCost) lo = mid;
    else hi = mid;
  }

  return {
    valid: true,
    rebateOption: {
      loanPrincipal: rebateOtd.loanPrincipal,
      monthlyPayment: rebateMonthly,
      totalInterest: rebateInterest,
      totalCost: rebateTotalCost,
    },
    promoOption: {
      loanPrincipal: promoOtd.loanPrincipal,
      monthlyPayment: promoMonthly,
      totalInterest: promoInterest,
      totalCost: promoTotalCost,
    },
    winner,
    netSavings: Math.abs(diff),
    monthlyDifference: promoMonthly - rebateMonthly,
    breakEvenStandardApr: (lo + hi) / 2,
  };
}

/**
 * Generates an RFC 4180 CSV string for the full monthly amortization schedule.
 */
export function buildAmortizationCsv(
  schedule: AmortizationMonthRow[],
  currencySymbol: string
): string {
  const header = [
    'Month',
    'Date',
    `Total Payment (${currencySymbol})`,
    `Principal (${currencySymbol})`,
    `Interest (${currencySymbol})`,
    `Extra Payment (${currencySymbol})`,
    `Ending Balance (${currencySymbol})`,
    `Cumulative Interest (${currencySymbol})`,
  ].join(',');

  const rows = schedule.map((r) =>
    [
      r.month,
      `"${r.dateLabel}"`,
      r.payment.toFixed(2),
      r.principal.toFixed(2),
      r.interest.toFixed(2),
      r.extraPayment.toFixed(2),
      r.endingBalance.toFixed(2),
      r.cumulativeInterest.toFixed(2),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}
