// ═══════════════════════════════════════════════════════════════════════════
// lib/utils/boatLoanEngine.ts
// Institutional Marine Financing, Amortization & True Cost of Ownership Engine.
// Features:
//  - Full marine underwriting: Boat Price, Down Payment, Trade-In Value +
//    Trade-In Sales Tax Credit, Sales Tax / VAT (Roll-in vs Upfront toggle),
//    Marine Survey & Documentation Fees, APR (0%-safe), Term (6–360 mo)
//  - Extra Monthly Principal Payoff Simulator (exact interest & months saved)
//  - Full Monthly & Yearly Amortization Schedules + Baseline vs Accelerated curves
//  - Automatic 5 / 10 / 12 / 15 / 20-Year Side-by-Side Term Comparison Matrix
//  - Year-3 Negative-Equity ("Underwater") Risk Analyzer (30% marine depreciation)
//  - True Monthly Cost of Boat Ownership (Loan P&I + Slip + Insurance + Maint + Fuel)
//  - Excel-friendly UTF-8 BOM RFC-4180 CSV Exporter
// ═══════════════════════════════════════════════════════════════════════════

export interface BoatLoanInput {
  boatPrice: number;
  downPayment: number;
  tradeInValue: number;
  tradeInTaxCredit: boolean;
  salesTaxPct: number;
  rollTaxAndFeesIntoLoan: boolean;
  closingFees: number; // marine survey, USCG doc, registration/origination
  interestRatePct: number;
  termMonths: number;
  extraMonthlyPayment: number;
  // Annual Ownership Cost Estimates
  annualSlipStorage: number;
  annualInsurance: number;
  annualMaintenance: number;
  annualFuel: number;
}

export interface BoatAmortizationMonth {
  month: number;
  year: number;
  payment: number;
  principal: number;
  interest: number;
  extraPrincipal: number;
  endingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface BoatAmortizationYear {
  year: number;
  totalPayment: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
  baselineEndingBalance: number;
  cumulativeInterest: number;
}

export interface TermComparisonRow {
  termMonths: number;
  termYears: number;
  monthlyPayment: number;
  totalInterest: number;
  totalLoanPaid: number;
  interestPctOfPrincipal: number;
  isSelected: boolean;
}

export type UnderwaterRisk = 'low' | 'moderate' | 'high';

export interface BoatLoanResult {
  // Underwriting & Principal Breakdown
  boatPrice: number;
  downPayment: number;
  tradeInValue: number;
  taxableAmount: number;
  salesTaxAmount: number;
  closingFees: number;
  loanAmount: number;
  cashDueAtClosing: number;
  effectiveDownPct: number;
  ltvPct: number;

  // Core Payment & Interest KPIs
  monthlyPayment: number; // scheduled P&I (excludes extra)
  monthlyPaymentWithExtra: number;
  baselineMonths: number;
  actualMonths: number;
  monthsSaved: number;
  baselineTotalInterest: number;
  totalInterest: number;
  interestSaved: number;
  totalLoanPayments: number; // loanAmount + totalInterest
  totalOutOfPocketCost: number; // cashDueAtClosing + totalLoanPayments

  // True Cost of Ownership
  annualOwnershipExtras: number;
  monthlyOwnershipExtras: number;
  totalMonthlyWithOwnership: number; // P&I + extra + monthly ownership extras
  annualTotalBudget: number;

  // Year-3 Underwater / Negative Equity Check
  estimatedYear3Value: number;
  year3Balance: number;
  year3Equity: number;
  underwaterRisk: UnderwaterRisk;

  // Tables & Chart Series
  termComparison: TermComparisonRow[];
  monthlySchedule: BoatAmortizationMonth[];
  yearlySchedule: BoatAmortizationYear[];
}

function cleanNonNeg(val: number | undefined): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, val);
}

export function calcStandardMonthlyPayment(
  principal: number,
  annualRatePct: number,
  termMonths: number
): number {
  const p = cleanNonNeg(principal);
  const n = Math.max(0, Math.round(cleanNonNeg(termMonths)));
  if (p <= 0 || n <= 0) return 0;
  const r = cleanNonNeg(annualRatePct) / 100 / 12;
  if (r < 1e-10) return p / n;
  const factor = Math.pow(1 + r, n);
  return (p * (r * factor)) / (factor - 1);
}

function simulateAmortization(
  principal: number,
  annualRatePct: number,
  termMonths: number,
  extraMonthly: number
): {
  scheduledPayment: number;
  monthlySchedule: BoatAmortizationMonth[];
  totalInterest: number;
  actualMonths: number;
} {
  const p = cleanNonNeg(principal);
  const n = Math.max(1, Math.min(360, Math.round(cleanNonNeg(termMonths) || 1)));
  const extra = cleanNonNeg(extraMonthly);
  const r = cleanNonNeg(annualRatePct) / 100 / 12;

  if (p <= 0) {
    return { scheduledPayment: 0, monthlySchedule: [], totalInterest: 0, actualMonths: 0 };
  }

  const scheduledPayment = calcStandardMonthlyPayment(p, annualRatePct, n);
  const schedule: BoatAmortizationMonth[] = [];

  let balance = p;
  let cumInterest = 0;
  let cumPrincipal = 0;

  for (let m = 1; m <= n && balance > 0.005; m++) {
    const interest = r > 0 ? balance * r : 0;
    let basePrincipal = scheduledPayment - interest;
    if (basePrincipal < 0) basePrincipal = 0;

    let appliedBasePrincipal = Math.min(balance, basePrincipal);
    let remainingAfterBase = balance - appliedBasePrincipal;
    let appliedExtra = Math.min(remainingAfterBase, extra);

    // Final month rounding sweep (when extra = 0 and m === n)
    if (m === n && remainingAfterBase - appliedExtra > 0 && remainingAfterBase - appliedExtra < 1) {
      appliedBasePrincipal += remainingAfterBase - appliedExtra;
    }

    const totalPrincipalThisMonth = appliedBasePrincipal + appliedExtra;
    balance = Math.max(0, balance - totalPrincipalThisMonth);
    if (balance < 0.005) balance = 0;

    cumInterest += interest;
    cumPrincipal += totalPrincipalThisMonth;

    schedule.push({
      month: m,
      year: Math.ceil(m / 12),
      payment: interest + totalPrincipalThisMonth,
      principal: totalPrincipalThisMonth,
      interest,
      extraPrincipal: appliedExtra,
      endingBalance: balance,
      cumulativeInterest: cumInterest,
      cumulativePrincipal: cumPrincipal,
    });
  }

  return {
    scheduledPayment,
    monthlySchedule: schedule,
    totalInterest: cumInterest,
    actualMonths: schedule.length,
  };
}

export function calculateBoatLoan(input: BoatLoanInput): BoatLoanResult {
  const boatPrice = cleanNonNeg(input.boatPrice);
  const downPayment = cleanNonNeg(input.downPayment);
  const tradeInValue = cleanNonNeg(input.tradeInValue);
  const salesTaxPct = Math.min(35, cleanNonNeg(input.salesTaxPct));
  const closingFees = cleanNonNeg(input.closingFees);
  const interestRatePct = Math.min(40, cleanNonNeg(input.interestRatePct));
  const termMonths = Math.max(6, Math.min(360, Math.round(cleanNonNeg(input.termMonths) || 180)));
  const extraMonthlyPayment = cleanNonNeg(input.extraMonthlyPayment);

  const taxableAmount = input.tradeInTaxCredit
    ? Math.max(0, boatPrice - tradeInValue)
    : boatPrice;
  const salesTaxAmount = taxableAmount * (salesTaxPct / 100);
  const netPriceAfterTrade = Math.max(0, boatPrice - tradeInValue);

  const loanAmount = input.rollTaxAndFeesIntoLoan
    ? Math.max(0, netPriceAfterTrade + salesTaxAmount + closingFees - downPayment)
    : Math.max(0, netPriceAfterTrade - downPayment);

  const cashDueAtClosing = input.rollTaxAndFeesIntoLoan
    ? downPayment
    : downPayment + salesTaxAmount + closingFees;

  const effectiveDownPct =
    boatPrice > 0 ? Math.min(100, ((downPayment + tradeInValue) / boatPrice) * 100) : 0;
  const ltvPct = boatPrice > 0 ? (loanAmount / boatPrice) * 100 : 0;

  // Baseline (no extra payments) vs Active (with extra monthly payment)
  const baseline = simulateAmortization(loanAmount, interestRatePct, termMonths, 0);
  const active =
    extraMonthlyPayment > 0
      ? simulateAmortization(loanAmount, interestRatePct, termMonths, extraMonthlyPayment)
      : baseline;

  const monthlyPayment = active.scheduledPayment;
  const monthlyPaymentWithExtra =
    loanAmount > 0 ? monthlyPayment + extraMonthlyPayment : 0;
  const baselineMonths = baseline.actualMonths;
  const actualMonths = active.actualMonths;
  const monthsSaved = Math.max(0, baselineMonths - actualMonths);
  const baselineTotalInterest = baseline.totalInterest;
  const totalInterest = active.totalInterest;
  const interestSaved = Math.max(0, baselineTotalInterest - totalInterest);
  const totalLoanPayments = loanAmount + totalInterest;
  const totalOutOfPocketCost = cashDueAtClosing + totalLoanPayments;

  // Aggregate Yearly Schedule with Baseline Balance Overlay
  const totalYears = Math.ceil(Math.max(baselineMonths, actualMonths) / 12);
  const yearlySchedule: BoatAmortizationYear[] = [];
  for (let y = 1; y <= totalYears; y++) {
    const activeMonthsInYear = active.monthlySchedule.filter((m) => m.year === y);
    const baselineMonthsInYear = baseline.monthlySchedule.filter((m) => m.year === y);
    const lastActive = activeMonthsInYear[activeMonthsInYear.length - 1];
    const lastBaseline = baselineMonthsInYear[baselineMonthsInYear.length - 1];

    yearlySchedule.push({
      year: y,
      totalPayment: activeMonthsInYear.reduce((s, m) => s + m.payment, 0),
      principalPaid: activeMonthsInYear.reduce((s, m) => s + m.principal, 0),
      interestPaid: activeMonthsInYear.reduce((s, m) => s + m.interest, 0),
      endingBalance: lastActive ? lastActive.endingBalance : 0,
      baselineEndingBalance: lastBaseline ? lastBaseline.endingBalance : 0,
      cumulativeInterest: lastActive
        ? lastActive.cumulativeInterest
        : active.totalInterest,
    });
  }

  // Side-by-Side Marine Term Comparison Matrix (5, 10, 12, 15, 20 years)
  const standardTerms = [60, 120, 144, 180, 240];
  const termComparison: TermComparisonRow[] = standardTerms.map((m) => {
    const pmt = calcStandardMonthlyPayment(loanAmount, interestRatePct, m);
    const totalPaid = pmt * m;
    const totInt = Math.max(0, totalPaid - loanAmount);
    return {
      termMonths: m,
      termYears: m / 12,
      monthlyPayment: pmt,
      totalInterest: totInt,
      totalLoanPaid: totalPaid,
      interestPctOfPrincipal: loanAmount > 0 ? (totInt / loanAmount) * 100 : 0,
      isSelected: m === termMonths,
    };
  });

  // Year-3 Negative Equity ("Underwater") Risk Analyzer (30% marine depreciation benchmark)
  const estimatedYear3Value = boatPrice * 0.7;
  const year3Row =
    active.monthlySchedule.length >= 36
      ? active.monthlySchedule[35]
      : null;
  const year3Balance = year3Row ? year3Row.endingBalance : 0;
  const year3Equity = estimatedYear3Value - year3Balance;

  let underwaterRisk: UnderwaterRisk = 'low';
  if (loanAmount > 0 && (year3Balance > estimatedYear3Value + 1 || ltvPct > 90)) {
    underwaterRisk = 'high';
  } else if (loanAmount > 0 && (effectiveDownPct < 15 || (termMonths >= 180 && effectiveDownPct < 20))) {
    underwaterRisk = 'moderate';
  }

  // True Cost of Ownership (Annual & Monthly)
  const annualOwnershipExtras =
    cleanNonNeg(input.annualSlipStorage) +
    cleanNonNeg(input.annualInsurance) +
    cleanNonNeg(input.annualMaintenance) +
    cleanNonNeg(input.annualFuel);
  const monthlyOwnershipExtras = annualOwnershipExtras / 12;
  const totalMonthlyWithOwnership = monthlyPaymentWithExtra + monthlyOwnershipExtras;
  const annualTotalBudget = totalMonthlyWithOwnership * 12;

  return {
    boatPrice,
    downPayment,
    tradeInValue,
    taxableAmount,
    salesTaxAmount,
    closingFees,
    loanAmount,
    cashDueAtClosing,
    effectiveDownPct,
    ltvPct,
    monthlyPayment,
    monthlyPaymentWithExtra,
    baselineMonths,
    actualMonths,
    monthsSaved,
    baselineTotalInterest,
    totalInterest,
    interestSaved,
    totalLoanPayments,
    totalOutOfPocketCost,
    annualOwnershipExtras,
    monthlyOwnershipExtras,
    totalMonthlyWithOwnership,
    annualTotalBudget,
    estimatedYear3Value,
    year3Balance,
    year3Equity,
    underwaterRisk,
    termComparison,
    monthlySchedule: active.monthlySchedule,
    yearlySchedule,
  };
}

// ── Curated Realistic Marine Financing Presets ──────────────────────────────
export const BOAT_PRESETS: Record<'pontoon' | 'centerConsole' | 'cruiser' | 'usedSkiff', BoatLoanInput> = {
  pontoon: {
    boatPrice: 50000,
    downPayment: 10000,
    tradeInValue: 0,
    tradeInTaxCredit: true,
    salesTaxPct: 7,
    rollTaxAndFeesIntoLoan: true,
    closingFees: 1000,
    interestRatePct: 6.99,
    termMonths: 180,
    extraMonthlyPayment: 0,
    annualSlipStorage: 2400,
    annualInsurance: 750,
    annualMaintenance: 2500,
    annualFuel: 1550,
  },
  centerConsole: {
    boatPrice: 125000,
    downPayment: 25000,
    tradeInValue: 15000,
    tradeInTaxCredit: true,
    salesTaxPct: 7,
    rollTaxAndFeesIntoLoan: true,
    closingFees: 1500,
    interestRatePct: 7.25,
    termMonths: 180,
    extraMonthlyPayment: 150,
    annualSlipStorage: 4800,
    annualInsurance: 1900,
    annualMaintenance: 6000,
    annualFuel: 3500,
  },
  cruiser: {
    boatPrice: 250000,
    downPayment: 50000,
    tradeInValue: 0,
    tradeInTaxCredit: true,
    salesTaxPct: 6,
    rollTaxAndFeesIntoLoan: true,
    closingFees: 2500,
    interestRatePct: 6.75,
    termMonths: 240,
    extraMonthlyPayment: 0,
    annualSlipStorage: 8400,
    annualInsurance: 3750,
    annualMaintenance: 12000,
    annualFuel: 5850,
  },
  usedSkiff: {
    boatPrice: 22000,
    downPayment: 4400,
    tradeInValue: 0,
    tradeInTaxCredit: true,
    salesTaxPct: 6,
    rollTaxAndFeesIntoLoan: true,
    closingFees: 500,
    interestRatePct: 7.99,
    termMonths: 84,
    extraMonthlyPayment: 50,
    annualSlipStorage: 1200,
    annualInsurance: 400,
    annualMaintenance: 1200,
    annualFuel: 800,
  },
};

/**
 * Generates an Excel-friendly UTF-8 BOM RFC-4180 CSV export of the boat loan amortization schedule.
 */
export function buildBoatLoanCsv(
  result: BoatLoanResult,
  currencyCode: string,
  granularity: 'yearly' | 'monthly' = 'yearly'
): string {
  const cur = currencyCode.toUpperCase();
  const header =
    granularity === 'yearly'
      ? [
          'Year',
          `Total Payment (${cur})`,
          `Principal Paid (${cur})`,
          `Interest Paid (${cur})`,
          `Ending Balance (${cur})`,
          `Cumulative Interest (${cur})`,
        ].join(',')
      : [
          'Month',
          'Year',
          `Payment (${cur})`,
          `Principal (${cur})`,
          `Interest (${cur})`,
          `Extra Principal (${cur})`,
          `Ending Balance (${cur})`,
        ].join(',');

  const rows =
    granularity === 'yearly'
      ? result.yearlySchedule.map((r) =>
          [
            r.year,
            r.totalPayment.toFixed(2),
            r.principalPaid.toFixed(2),
            r.interestPaid.toFixed(2),
            r.endingBalance.toFixed(2),
            r.cumulativeInterest.toFixed(2),
          ].join(',')
        )
      : result.monthlySchedule.map((r) =>
          [
            r.month,
            r.year,
            r.payment.toFixed(2),
            r.principal.toFixed(2),
            r.interest.toFixed(2),
            r.extraPrincipal.toFixed(2),
            r.endingBalance.toFixed(2),
          ].join(',')
        );

  const summary = [
    '',
    'Summary KPI,Value',
    `Boat Price (${cur}),${result.boatPrice.toFixed(2)}`,
    `Down Payment (${cur}),${result.downPayment.toFixed(2)}`,
    `Trade-In Value (${cur}),${result.tradeInValue.toFixed(2)}`,
    `Sales Tax / VAT (${cur}),${result.salesTaxAmount.toFixed(2)}`,
    `Closing / Survey Fees (${cur}),${result.closingFees.toFixed(2)}`,
    `Loan Principal (${cur}),${result.loanAmount.toFixed(2)}`,
    `Monthly Loan P&I (${cur}),${result.monthlyPayment.toFixed(2)}`,
    `Total Interest (${cur}),${result.totalInterest.toFixed(2)}`,
    `Interest Saved by Extra Payments (${cur}),${result.interestSaved.toFixed(2)}`,
    `Payoff Duration (Months),${result.actualMonths}`,
    `True Monthly Ownership Cost (${cur}),${result.totalMonthlyWithOwnership.toFixed(2)}`,
  ];

  return '\uFEFF' + [header, ...rows, ...summary].join('\n');
}
