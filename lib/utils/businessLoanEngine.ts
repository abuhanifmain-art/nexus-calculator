/**
 * Pure TypeScript 3-Mode Business Loan, DSCR & MCA Factor-Rate Engine (Track B #33)
 * Supports:
 *  - Mode 1: Commercial & SBA Term Loan Amortization (Annuity vs. Linear Principal,
 *            Origination/Flat Fees deducted vs. financed, Interest-Only Grace Period,
 *            Extra Monthly Prepayment, Corporate Tax Shield, exact True APR & EU TAE/TAEG)
 *  - Mode 2: DSCR / RCSD Cash-Flow Bankability Stress Test & Max Bankable Loan Solver
 *  - Mode 3: Lender Offer Comparator & MCA / Factor-Rate-to-APR Reality Check
 *  - RFC-4180 Formula-Safe CSV Schedule Exporter
 */

export type TermUnit = "years" | "months";
export type AmortizationType = "annuity" | "linear";
export type FeeHandling = "deducted" | "financed";
export type DscrTier = "strong" | "bankable" | "borderline" | "underwater";
export type OfferBMode = "factor_rate" | "term_loan";
export type McaFrequency = "monthly" | "weekly" | "daily_business";

export interface BusinessLoanInputs {
  loanAmount: number;
  nominalAprPct: number;
  termValue: number;
  termUnit: TermUnit;
  amortizationType: AmortizationType;
  originationFeePct: number;
  flatFeeAmount: number;
  feeHandling: FeeHandling;
  interestOnlyMonths: number;
  extraMonthlyPayment: number;
  corporateTaxRatePct: number;
}

export interface BusinessLoanMonthRow {
  month: number;
  year: number;
  isInterestOnly: boolean;
  payment: number;
  principal: number;
  extraPrincipal: number;
  interest: number;
  cumulativeInterest: number;
  balance: number;
}

export interface BusinessLoanYearRow {
  year: number;
  payment: number;
  principal: number;
  interest: number;
  cumulativeInterest: number;
  endingBalance: number;
}

export interface BusinessLoanResult {
  loanAmount: number;
  totalFees: number;
  financedPrincipal: number;
  netDisbursedProceeds: number;
  totalScheduledMonths: number;
  actualMonthsPaid: number;
  interestOnlyMonths: number;
  firstMonthPayment: number;
  standardMonthlyPayment: number;
  finalMonthPayment: number;
  averageMonthlyPayment: number;
  year1DebtService: number;
  stabilizedAnnualDebtService: number;
  totalInterest: number;
  totalRepaid: number;
  totalFinancingCost: number;
  trueAprPct: number;
  effectiveAnnualRatePct: number;
  taxShieldSavings: number;
  afterTaxFinancingCost: number;
  afterTaxNominalRatePct: number;
  afterTaxEffectiveRatePct: number;
  interestSavedByExtra: number;
  monthsSavedByExtra: number;
  counterpartAmortInterest: number;
  monthlySchedule: BusinessLoanMonthRow[];
  yearlySchedule: BusinessLoanYearRow[];
}

export interface DscrInputs {
  annualEbitdaOrCashFlow: number;
  annualTaxAndCapex: number;
  existingAnnualDebtService: number;
  proposedAnnualDebtService: number;
  targetDscr: number;
  loanInterestRatePct: number;
  loanTermMonths: number;
}

export interface DscrResult {
  cfads: number;
  existingAnnualDebtService: number;
  proposedAnnualDebtService: number;
  totalAnnualDebtService: number;
  dscr: number;
  targetDscr: number;
  isBankable: boolean;
  dscrTier: DscrTier;
  debtServiceRatioPct: number;
  cashFlowCushionAmount: number;
  maxAdditionalAnnualDebtService: number;
  maxBankableLoanAmount: number;
}

export interface OfferCompareInputs {
  offerALoanAmount: number;
  offerAAprPct: number;
  offerATermMonths: number;
  offerAFeePct: number;
  offerBMode: OfferBMode;
  offerBAmount: number;
  offerBFactorRate: number;
  offerBAprPct: number;
  offerBTermMonths: number;
  offerBFeePct: number;
  offerBMcaFrequency: McaFrequency;
}

export interface OfferCompareResult {
  offerANetProceeds: number;
  offerAMonthlyPayment: number;
  offerATotalPayback: number;
  offerATotalCost: number;
  offerATrueAprPct: number;
  offerAEffectiveAnnualPct: number;
  offerBNetProceeds: number;
  offerBPaymentPerPeriod: number;
  offerBPeriodsCount: number;
  offerBMonthlyEquivalent: number;
  offerBTotalPayback: number;
  offerBTotalCost: number;
  offerBEquivalentAprPct: number;
  offerBEffectiveAnnualPct: number;
  totalCostDeltaBMinusA: number;
  monthlyCashFlowDeltaBMinusA: number;
  cheaperOffer: "A" | "B" | "tie";
}

export interface BusinessLoanCsvLabels {
  month: string;
  year: string;
  payment: string;
  principal: string;
  extraPrincipal: string;
  interest: string;
  cumulativeInterest: string;
  balance: string;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function computeAnnuityPayment(principal: number, monthlyRate: number, months: number): number {
  if (months <= 0 || principal <= 0) return 0;
  if (monthlyRate <= 1e-12) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * (monthlyRate * factor)) / (factor - 1);
}

/**
 * Solves exact periodic IRR `r` such that sum(cf[i] / (1 + r)^(i+1)) = netProceeds
 * Uses 84-step monotonic bisection for guaranteed convergence without divergence.
 */
function solvePeriodicIrr(netProceeds: number, cashFlows: number[], maxRate = 2.0): number {
  if (netProceeds <= 0 || cashFlows.length === 0) return 0;
  const totalCf = cashFlows.reduce((acc, v) => acc + v, 0);
  if (totalCf <= netProceeds + 1e-9) return 0;

  const npv = (r: number) => {
    let pv = 0;
    const base = 1 + r;
    let discount = base;
    for (let i = 0; i < cashFlows.length; i++) {
      pv += cashFlows[i] / discount;
      discount *= base;
      if (!Number.isFinite(discount)) break;
    }
    return pv - netProceeds;
  };

  let lo = 0;
  let hi = maxRate;
  while (npv(hi) > 0 && hi < 100) {
    hi *= 2;
  }
  if (npv(hi) > 0) return hi;

  for (let iter = 0; iter < 84; iter++) {
    const mid = (lo + hi) / 2;
    if (npv(mid) > 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function runSchedule(
  financedPrincipal: number,
  monthlyRate: number,
  totalMonths: number,
  ioMonths: number,
  amortType: AmortizationType,
  extraMonthlyPayment: number
): {
  rows: BusinessLoanMonthRow[];
  totalInterest: number;
  totalRepaid: number;
  firstMonthPayment: number;
  standardMonthlyPayment: number;
  finalMonthPayment: number;
} {
  const rows: BusinessLoanMonthRow[] = [];
  if (financedPrincipal <= 0 || totalMonths <= 0) {
    return {
      rows,
      totalInterest: 0,
      totalRepaid: 0,
      firstMonthPayment: 0,
      standardMonthlyPayment: 0,
      finalMonthPayment: 0,
    };
  }

  const amortMonths = Math.max(1, totalMonths - ioMonths);
  const fixedAnnuityPmt = computeAnnuityPayment(financedPrincipal, monthlyRate, amortMonths);
  const fixedLinearPrincipal = financedPrincipal / amortMonths;

  let balance = financedPrincipal;
  let cumulativeInterest = 0;
  let totalRepaid = 0;
  let standardMonthlyPayment = 0;

  for (let m = 1; m <= totalMonths && balance > 1e-6; m++) {
    const isIo = m <= ioMonths;
    const interest = balance * monthlyRate;

    let scheduledPrincipal = 0;
    let extraApplied = 0;

    if (isIo) {
      scheduledPrincipal = 0;
    } else if (amortType === "annuity") {
      scheduledPrincipal = Math.min(balance, Math.max(0, fixedAnnuityPmt - interest));
      if (m === totalMonths) scheduledPrincipal = balance;
      const remainingAfterScheduled = Math.max(0, balance - scheduledPrincipal);
      extraApplied = Math.min(remainingAfterScheduled, extraMonthlyPayment);
    } else {
      scheduledPrincipal = Math.min(balance, fixedLinearPrincipal);
      if (m === totalMonths) scheduledPrincipal = balance;
      const remainingAfterScheduled = Math.max(0, balance - scheduledPrincipal);
      extraApplied = Math.min(remainingAfterScheduled, extraMonthlyPayment);
    }

    const totalPrincipal = scheduledPrincipal + extraApplied;
    const payment = interest + totalPrincipal;
    balance = Math.max(0, balance - totalPrincipal);
    if (balance < 0.005) balance = 0;

    cumulativeInterest += interest;
    totalRepaid += payment;

    if (m === ioMonths + 1) {
      standardMonthlyPayment = interest + scheduledPrincipal;
    }

    rows.push({
      month: m,
      year: Math.ceil(m / 12),
      isInterestOnly: isIo,
      payment,
      principal: scheduledPrincipal,
      extraPrincipal: extraApplied,
      interest,
      cumulativeInterest,
      balance,
    });
  }

  const firstMonthPayment = rows.length > 0 ? rows[0].payment : 0;
  const finalMonthPayment = rows.length > 0 ? rows[rows.length - 1].payment : 0;
  if (standardMonthlyPayment === 0) standardMonthlyPayment = firstMonthPayment;

  return {
    rows,
    totalInterest: cumulativeInterest,
    totalRepaid,
    firstMonthPayment,
    standardMonthlyPayment,
    finalMonthPayment,
  };
}

/**
 * Mode 1: Commercial & SBA Term Loan Amortization Engine
 */
export function calculateBusinessLoan(inputs: BusinessLoanInputs): BusinessLoanResult {
  const loanAmount = clamp(inputs.loanAmount, 1, 500_000_000);
  const nominalAprPct = clamp(inputs.nominalAprPct, 0, 100);
  const rawMonths =
    inputs.termUnit === "years"
      ? Math.round(clamp(inputs.termValue, 1, 30) * 12)
      : Math.round(clamp(inputs.termValue, 1, 360));
  const totalScheduledMonths = Math.max(1, Math.min(360, rawMonths));

  const originationFeePct = clamp(inputs.originationFeePct, 0, 25);
  const flatFeeAmount = clamp(inputs.flatFeeAmount, 0, loanAmount * 0.4);
  const pctFeeAmount = loanAmount * (originationFeePct / 100);
  const totalFees = Math.min(loanAmount * 0.49, pctFeeAmount + flatFeeAmount);

  const financedPrincipal =
    inputs.feeHandling === "financed" ? loanAmount + totalFees : loanAmount;
  const netDisbursedProceeds =
    inputs.feeHandling === "deducted"
      ? Math.max(1, loanAmount - totalFees)
      : loanAmount;

  const interestOnlyMonths = Math.round(
    clamp(inputs.interestOnlyMonths, 0, Math.min(36, totalScheduledMonths - 1))
  );
  const extraMonthlyPayment = clamp(inputs.extraMonthlyPayment, 0, 10_000_000);
  const corporateTaxRatePct = clamp(inputs.corporateTaxRatePct, 0, 60);

  const monthlyRate = nominalAprPct / 100 / 12;

  const actual = runSchedule(
    financedPrincipal,
    monthlyRate,
    totalScheduledMonths,
    interestOnlyMonths,
    inputs.amortizationType,
    extraMonthlyPayment
  );

  const baseline =
    extraMonthlyPayment > 0
      ? runSchedule(
          financedPrincipal,
          monthlyRate,
          totalScheduledMonths,
          interestOnlyMonths,
          inputs.amortizationType,
          0
        )
      : actual;

  const counterpartType: AmortizationType =
    inputs.amortizationType === "annuity" ? "linear" : "annuity";
  const counterpart = runSchedule(
    financedPrincipal,
    monthlyRate,
    totalScheduledMonths,
    interestOnlyMonths,
    counterpartType,
    extraMonthlyPayment
  );

  // True APR & Effective Annual Rate (EU TAE/TAEG) computed on scheduled contract cash flows vs. net proceeds
  const contractCashFlows = baseline.rows.map((r) => r.payment);
  const monthlyIrr = solvePeriodicIrr(netDisbursedProceeds, contractCashFlows, 2.0);
  const trueAprPct = monthlyIrr * 12 * 100;
  const effectiveAnnualRatePct = (Math.pow(1 + monthlyIrr, 12) - 1) * 100;

  const totalFinancingCost = actual.totalInterest + totalFees;
  const taxRateDec = corporateTaxRatePct / 100;
  const taxShieldSavings = totalFinancingCost * taxRateDec;
  const afterTaxFinancingCost = totalFinancingCost - taxShieldSavings;
  const afterTaxNominalRatePct = nominalAprPct * (1 - taxRateDec);
  const afterTaxEffectiveRatePct = effectiveAnnualRatePct * (1 - taxRateDec);

  const interestSavedByExtra = Math.max(0, baseline.totalInterest - actual.totalInterest);
  const monthsSavedByExtra = Math.max(0, baseline.rows.length - actual.rows.length);

  // Yearly summary aggregation
  const yearlyMap = new Map<number, BusinessLoanYearRow>();
  for (const row of actual.rows) {
    const existing = yearlyMap.get(row.year);
    if (!existing) {
      yearlyMap.set(row.year, {
        year: row.year,
        payment: row.payment,
        principal: row.principal + row.extraPrincipal,
        interest: row.interest,
        cumulativeInterest: row.cumulativeInterest,
        endingBalance: row.balance,
      });
    } else {
      existing.payment += row.payment;
      existing.principal += row.principal + row.extraPrincipal;
      existing.interest += row.interest;
      existing.cumulativeInterest = row.cumulativeInterest;
      existing.endingBalance = row.balance;
    }
  }
  const yearlySchedule = Array.from(yearlyMap.values());

  const year1DebtService = yearlySchedule.length > 0 ? yearlySchedule[0].payment : 0;
  // Stabilized annual debt service: first full 12 amortizing months (protects DSCR from IO illusion)
  const amortRows = baseline.rows.filter((r) => !r.isInterestOnly);
  const first12Amort = amortRows.slice(0, 12);
  const stabilizedAnnualDebtService =
    first12Amort.length > 0
      ? (first12Amort.reduce((acc, r) => acc + r.payment, 0) / first12Amort.length) * 12
      : year1DebtService;

  const actualMonthsPaid = actual.rows.length;
  const averageMonthlyPayment =
    actualMonthsPaid > 0 ? actual.totalRepaid / actualMonthsPaid : 0;

  return {
    loanAmount,
    totalFees,
    financedPrincipal,
    netDisbursedProceeds,
    totalScheduledMonths,
    actualMonthsPaid,
    interestOnlyMonths,
    firstMonthPayment: actual.firstMonthPayment,
    standardMonthlyPayment: actual.standardMonthlyPayment,
    finalMonthPayment: actual.finalMonthPayment,
    averageMonthlyPayment,
    year1DebtService,
    stabilizedAnnualDebtService,
    totalInterest: actual.totalInterest,
    totalRepaid: actual.totalRepaid,
    totalFinancingCost,
    trueAprPct,
    effectiveAnnualRatePct,
    taxShieldSavings,
    afterTaxFinancingCost,
    afterTaxNominalRatePct,
    afterTaxEffectiveRatePct,
    interestSavedByExtra,
    monthsSavedByExtra,
    counterpartAmortInterest: counterpart.totalInterest,
    monthlySchedule: actual.rows,
    yearlySchedule,
  };
}

/**
 * Mode 2: Commercial DSCR & Cash-Flow Bankability Analyzer
 */
export function analyzeBusinessDscr(inputs: DscrInputs): DscrResult {
  const ebitda = clamp(inputs.annualEbitdaOrCashFlow, 0, 5_000_000_000);
  const taxAndCapex = clamp(inputs.annualTaxAndCapex, 0, ebitda);
  const existingDebt = clamp(inputs.existingAnnualDebtService, 0, 5_000_000_000);
  const proposedDebt = clamp(inputs.proposedAnnualDebtService, 0, 5_000_000_000);
  const targetDscr = clamp(inputs.targetDscr, 1.0, 3.0);
  const aprPct = clamp(inputs.loanInterestRatePct, 0, 100);
  const termMonths = Math.round(clamp(inputs.loanTermMonths, 1, 360));

  const cfads = Math.max(0, ebitda - taxAndCapex);
  const totalAnnualDebtService = existingDebt + proposedDebt;
  const dscr = totalAnnualDebtService > 0 ? cfads / totalAnnualDebtService : 0;
  const isBankable = totalAnnualDebtService === 0 || dscr >= targetDscr;

  let dscrTier: DscrTier = "underwater";
  if (dscr >= 1.5) dscrTier = "strong";
  else if (dscr >= targetDscr) dscrTier = "bankable";
  else if (dscr >= 1.1) dscrTier = "borderline";

  const debtServiceRatioPct = cfads > 0 ? (totalAnnualDebtService / cfads) * 100 : 0;
  const cashFlowCushionAmount = cfads - totalAnnualDebtService;

  const maxTotalAnnualDebt = cfads / targetDscr;
  const maxAdditionalAnnualDebtService = Math.max(0, maxTotalAnnualDebt - existingDebt);

  // Solve max bankable loan principal from maxAdditionalAnnualDebtService / 12
  const maxMonthlyPmt = maxAdditionalAnnualDebtService / 12;
  const r = aprPct / 100 / 12;
  let maxBankableLoanAmount = 0;
  if (maxMonthlyPmt > 0) {
    if (r <= 1e-12) {
      maxBankableLoanAmount = maxMonthlyPmt * termMonths;
    } else {
      const factor = Math.pow(1 + r, termMonths);
      maxBankableLoanAmount = (maxMonthlyPmt * (factor - 1)) / (r * factor);
    }
  }

  return {
    cfads,
    existingAnnualDebtService: existingDebt,
    proposedAnnualDebtService: proposedDebt,
    totalAnnualDebtService,
    dscr,
    targetDscr,
    isBankable,
    dscrTier,
    debtServiceRatioPct,
    cashFlowCushionAmount,
    maxAdditionalAnnualDebtService,
    maxBankableLoanAmount,
  };
}

/**
 * Mode 3: Lender Offer Comparator & MCA Factor-Rate-to-APR Reality Check
 */
export function compareOffersAndMca(inputs: OfferCompareInputs): OfferCompareResult {
  // Offer A: standard bank / SBA term loan (deducted fee)
  const offerAAmount = clamp(inputs.offerALoanAmount, 1, 500_000_000);
  const offerAApr = clamp(inputs.offerAAprPct, 0, 100);
  const offerAMonths = Math.round(clamp(inputs.offerATermMonths, 1, 360));
  const offerAFeePct = clamp(inputs.offerAFeePct, 0, 25);

  const offerAFees = offerAAmount * (offerAFeePct / 100);
  const offerANetProceeds = Math.max(1, offerAAmount - offerAFees);
  const offerAMonthlyPayment = computeAnnuityPayment(
    offerAAmount,
    offerAApr / 100 / 12,
    offerAMonths
  );
  const offerATotalPayback = offerAMonthlyPayment * offerAMonths;
  const offerATotalCost = offerATotalPayback - offerANetProceeds;
  const offerAIrr = solvePeriodicIrr(
    offerANetProceeds,
    Array(offerAMonths).fill(offerAMonthlyPayment),
    2.0
  );
  const offerATrueAprPct = offerAIrr * 12 * 100;
  const offerAEffectiveAnnualPct = (Math.pow(1 + offerAIrr, 12) - 1) * 100;

  // Offer B: either Factor-Rate MCA / Short-Term Revenue Financing or Alternative Term Loan
  const offerBAmount = clamp(inputs.offerBAmount, 1, 500_000_000);
  const offerBMonths = Math.round(clamp(inputs.offerBTermMonths, 1, 360));
  const offerBFeePct = clamp(inputs.offerBFeePct, 0, 25);
  const offerBFees = offerBAmount * (offerBFeePct / 100);
  const offerBNetProceeds = Math.max(1, offerBAmount - offerBFees);

  let offerBTotalPayback = 0;
  let offerBPaymentPerPeriod = 0;
  let offerBPeriodsCount = offerBMonths;
  let offerBPeriodsPerYear = 12;

  if (inputs.offerBMode === "factor_rate") {
    const factor = clamp(inputs.offerBFactorRate, 1.0, 2.5);
    offerBTotalPayback = offerBAmount * factor;

    if (inputs.offerBMcaFrequency === "daily_business") {
      offerBPeriodsPerYear = 252;
      offerBPeriodsCount = Math.max(1, Math.round((offerBMonths / 12) * 252));
    } else if (inputs.offerBMcaFrequency === "weekly") {
      offerBPeriodsPerYear = 52;
      offerBPeriodsCount = Math.max(1, Math.round((offerBMonths / 12) * 52));
    } else {
      offerBPeriodsPerYear = 12;
      offerBPeriodsCount = offerBMonths;
    }
    offerBPaymentPerPeriod = offerBTotalPayback / offerBPeriodsCount;
  } else {
    const offerBApr = clamp(inputs.offerBAprPct, 0, 200);
    offerBPeriodsPerYear = 12;
    offerBPeriodsCount = offerBMonths;
    offerBPaymentPerPeriod = computeAnnuityPayment(
      offerBAmount,
      offerBApr / 100 / 12,
      offerBMonths
    );
    offerBTotalPayback = offerBPaymentPerPeriod * offerBMonths;
  }

  const offerBTotalCost = offerBTotalPayback - offerBNetProceeds;
  const offerBMonthlyEquivalent = offerBTotalPayback / offerBMonths;
  const offerBPeriodicIrr = solvePeriodicIrr(
    offerBNetProceeds,
    Array(offerBPeriodsCount).fill(offerBPaymentPerPeriod),
    5.0
  );
  const offerBEquivalentAprPct = offerBPeriodicIrr * offerBPeriodsPerYear * 100;
  const offerBEffectiveAnnualPct =
    (Math.pow(1 + offerBPeriodicIrr, offerBPeriodsPerYear) - 1) * 100;

  const totalCostDeltaBMinusA = offerBTotalCost - offerATotalCost;
  const monthlyCashFlowDeltaBMinusA = offerBMonthlyEquivalent - offerAMonthlyPayment;
  let cheaperOffer: "A" | "B" | "tie" = "tie";
  if (totalCostDeltaBMinusA > 0.5) cheaperOffer = "A";
  else if (totalCostDeltaBMinusA < -0.5) cheaperOffer = "B";

  return {
    offerANetProceeds,
    offerAMonthlyPayment,
    offerATotalPayback,
    offerATotalCost,
    offerATrueAprPct,
    offerAEffectiveAnnualPct,
    offerBNetProceeds,
    offerBPaymentPerPeriod,
    offerBPeriodsCount,
    offerBMonthlyEquivalent,
    offerBTotalPayback,
    offerBTotalCost,
    offerBEquivalentAprPct,
    offerBEffectiveAnnualPct,
    totalCostDeltaBMinusA,
    monthlyCashFlowDeltaBMinusA,
    cheaperOffer,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  const isNumeric = /^-?\d+(?:\.\d+)?$/.test(s);
  const safe = !isNumeric && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * RFC-4180 Formula-Safe CSV Amortization Schedule Exporter
 */
export function buildBusinessLoanCsv(
  schedule: BusinessLoanMonthRow[],
  labels: BusinessLoanCsvLabels
): string {
  const header = [
    csvEscape(labels.month),
    csvEscape(labels.year),
    csvEscape(labels.payment),
    csvEscape(labels.principal),
    csvEscape(labels.extraPrincipal),
    csvEscape(labels.interest),
    csvEscape(labels.cumulativeInterest),
    csvEscape(labels.balance),
  ].join(",");

  const body = schedule.map((r) =>
    [
      csvEscape(r.month),
      csvEscape(r.year),
      csvEscape(r.payment.toFixed(2)),
      csvEscape(r.principal.toFixed(2)),
      csvEscape(r.extraPrincipal.toFixed(2)),
      csvEscape(r.interest.toFixed(2)),
      csvEscape(r.cumulativeInterest.toFixed(2)),
      csvEscape(r.balance.toFixed(2)),
    ].join(",")
  );

  return [header, ...body].join("\r\n");
}
