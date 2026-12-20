/**
 * Car Lease, Money Factor, German Leasingfaktor & Lease-vs-Buy Engine
 * Pure TypeScript, zero external dependencies.
 *
 * 3 Complete Automotive Leasing Modes:
 * 1. Car Lease Payment Calculator:
 *    - Separates original MSRP (Bruttolistenpreis) from Negotiated Price so Residual Value
 *      is ALWAYS computed strictly as % of MSRP (never negotiated price).
 *    - Bidirectional APR % <-> Money Factor (x 2,400) input toggle.
 *    - Acquisition Fee (rolled or upfront), Disposition Fee, Due-at-Signing cash breakdown,
 *      Sales Tax / VAT modes (US Monthly, US Upfront Full-Price, EU Brutto VAT-Included),
 *      Excess Mileage Penalty calculator, and true German/EU Leasingfaktor (LF & Effective LF).
 * 2. Lease vs. Buy (Auto Loan) Net Wealth Comparison:
 *    - Exact month-by-month amortization over the lease term comparing monthly cash flow,
 *      total cash spent, remaining loan balance, vehicle equity owned, and Net Wealth Cost,
 *      plus RFC-4180 CSV export.
 * 3. Money Factor <-> APR & Standalone German Leasingfaktor Quick Evaluator:
 *    - Instant MF <-> APR converter + standalone Bruttolistenpreis Leasingfaktor scorer.
 */

export type LeaseRateInputMode = 'apr' | 'money_factor';
export type LeaseResidualMode = 'percent' | 'amount';
export type LeaseTaxMethod = 'monthly_payment' | 'upfront_full_price' | 'included_in_rate';
export type LeaseDealRating = 'bargain' | 'good' | 'average' | 'expensive';

export interface CarLeaseInput {
  msrp: number;
  negotiatedPrice: number;
  downPayment: number;
  tradeInValue: number;
  acquisitionFee: number;
  rollAcquisitionFee: boolean;
  dispositionFee: number;
  termMonths: number;
  rateInputMode: LeaseRateInputMode;
  aprPct: number;
  moneyFactorInput: number;
  residualMode: LeaseResidualMode;
  residualPct: number;
  residualAmountInput: number;
  taxRatePct: number;
  taxMethod: LeaseTaxMethod;
  annualMileageAllowance: number;
  expectedAnnualMileage: number;
  excessMileageRate: number;
}

export interface LeaseTermCompareRow {
  termMonths: number;
  assumedResidualPct: number;
  residualValue: number;
  monthlyPayment: number;
  totalLeaseCost: number;
  effectiveLeasingFactor: number;
  isCurrent: boolean;
}

export interface CarLeaseResult {
  status: 'ok' | 'invalid';
  msrp: number;
  negotiatedPrice: number;
  grossCapCost: number;
  netCapCost: number;
  residualValue: number;
  residualPctOfMsrp: number;
  termMonths: number;

  moneyFactor: number;
  equivalentAprPct: number;

  totalDepreciation: number;
  monthlyDepreciation: number;
  monthlyFinanceCharge: number;
  totalFinanceCharge: number;
  baseMonthlyPayment: number;
  monthlyTax: number;
  totalMonthlyPayment: number;
  upfrontTax: number;
  upfrontFees: number;
  dueAtSigning: number;

  excessMileageUnits: number;
  excessMileagePenalty: number;

  totalLeaseCost: number;
  effectiveMonthlyCost: number;
  buyoutPrice: number;
  buyoutTax: number;
  totalCostIfPurchasedAtEnd: number;

  // German / European Leasingfaktor metrics
  leasingFactor: number;
  effectiveLeasingFactor: number;
  dealRating: LeaseDealRating;

  termComparison: LeaseTermCompareRow[];
}

export interface LeaseVsBuyInput {
  lease: CarLeaseInput;
  loanAprPct: number;
  loanTermMonths: number;
  loanDownPayment: number;
  loanSalesTaxRatePct: number;
}

export interface LeaseVsBuyMonthPoint {
  month: number;
  leaseCumulativeCost: number;
  buyNetCost: number;
  buyLoanBalance: number;
}

export interface LeaseVsBuyResult {
  status: 'ok' | 'invalid';
  horizonMonths: number;
  leaseMonthlyPayment: number;
  buyMonthlyPayment: number;
  monthlyCashFlowSavingsLease: number;

  leaseTotalCashOutlay: number;
  buyTotalCashOutlay: number;
  buyLoanPrincipal: number;
  buyLoanBalanceAtHorizon: number;
  buyVehicleValueAtHorizon: number;
  buyNetEquityAtHorizon: number;

  leaseNetWealthCost: number;
  buyNetWealthCost: number;
  netWealthAdvantageBuying: number; // > 0 => Buying cheaper net; < 0 => Leasing cheaper net
  winner: 'buy' | 'lease' | 'tie';
  monthlyCurve: LeaseVsBuyMonthPoint[];
}

export interface QuickFactorInput {
  mfDirection: 'apr_to_mf' | 'mf_to_apr';
  mfInputVal: number;
  lfListPrice: number;
  lfMonthlyRate: number;
  lfSonderzahlung: number;
  lfUeberfuehrung: number;
  lfTermMonths: number;
}

export interface QuickFactorResult {
  aprPct: number;
  moneyFactor: number;
  rawLeasingFactor: number;
  effectiveMonthlyRate: number;
  effectiveLeasingFactor: number;
  totalOutlay: number;
  dealRating: LeaseDealRating;
}

export const DEFAULT_CAR_LEASE_INPUT: CarLeaseInput = {
  msrp: 40000,
  negotiatedPrice: 38000,
  downPayment: 2000,
  tradeInValue: 0,
  acquisitionFee: 0,
  rollAcquisitionFee: true,
  dispositionFee: 0,
  termMonths: 36,
  rateInputMode: 'apr',
  aprPct: 4.8,
  moneyFactorInput: 0.002,
  residualMode: 'percent',
  residualPct: 58,
  residualAmountInput: 23200,
  taxRatePct: 7.0,
  taxMethod: 'monthly_payment',
  annualMileageAllowance: 12000,
  expectedAnnualMileage: 12000,
  excessMileageRate: 0.25,
};

export const DEFAULT_QUICK_FACTOR_INPUT: QuickFactorInput = {
  mfDirection: 'apr_to_mf',
  mfInputVal: 4.8,
  lfListPrice: 45000,
  lfMonthlyRate: 349,
  lfSonderzahlung: 2000,
  lfUeberfuehrung: 990,
  lfTermMonths: 36,
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

export function classifyLeasingFactor(lf: number): LeaseDealRating {
  if (lf < 0.75) return 'bargain';
  if (lf <= 1.0) return 'good';
  if (lf <= 1.3) return 'average';
  return 'expensive';
}

function loanMonthlyPayment(principal: number, aprPct: number, termMonths: number): number {
  if (principal <= 0 || termMonths <= 0) return 0;
  const r = aprPct / 100 / 12;
  if (r <= 1e-12) return principal / termMonths;
  const factor = Math.pow(1 + r, termMonths);
  return (principal * r * factor) / (factor - 1);
}

/**
 * Mode 1: Car Lease Payment, Money Factor & German Leasingfaktor Solver
 */
export function solveCarLease(raw: CarLeaseInput): CarLeaseResult {
  const msrp = clamp(raw.msrp, 0, 1e8);
  const negotiatedPrice = clamp(raw.negotiatedPrice, 0, 1e8);
  const downPayment = clamp(raw.downPayment, 0, 1e8);
  const tradeInValue = clamp(raw.tradeInValue, 0, 1e8);
  const acquisitionFee = clamp(raw.acquisitionFee, 0, 1e6);
  const rollAcquisitionFee = Boolean(raw.rollAcquisitionFee);
  const dispositionFee = clamp(raw.dispositionFee, 0, 1e6);
  const termMonths = Math.round(clamp(raw.termMonths, 0, 120));
  const rateInputMode: LeaseRateInputMode =
    raw.rateInputMode === 'money_factor' ? 'money_factor' : 'apr';
  const aprPct = clamp(raw.aprPct, 0, 50);
  const moneyFactorInput = clamp(raw.moneyFactorInput, 0, 0.05);
  const residualMode: LeaseResidualMode = raw.residualMode === 'amount' ? 'amount' : 'percent';
  const residualPct = clamp(raw.residualPct, 5, 95);
  const residualAmountInput = clamp(raw.residualAmountInput, 0, 1e8);
  const taxRatePct = clamp(raw.taxRatePct, 0, 40);
  const taxMethod: LeaseTaxMethod =
    raw.taxMethod === 'upfront_full_price' || raw.taxMethod === 'included_in_rate'
      ? raw.taxMethod
      : 'monthly_payment';
  const annualMileageAllowance = clamp(raw.annualMileageAllowance, 0, 200000);
  const expectedAnnualMileage = clamp(raw.expectedAnnualMileage, 0, 200000);
  const excessMileageRate = clamp(raw.excessMileageRate, 0, 10);

  const moneyFactor = rateInputMode === 'money_factor' ? moneyFactorInput : aprPct / 2400;
  const equivalentAprPct = moneyFactor * 2400;

  const grossCapCost = negotiatedPrice + (rollAcquisitionFee ? acquisitionFee : 0);
  const netCapCost = grossCapCost - downPayment - tradeInValue;

  if (msrp <= 0 || negotiatedPrice <= 0 || termMonths <= 0 || netCapCost <= 0) {
    return {
      status: 'invalid',
      msrp,
      negotiatedPrice,
      grossCapCost,
      netCapCost: Math.max(0, netCapCost),
      residualValue: 0,
      residualPctOfMsrp: 0,
      termMonths,
      moneyFactor,
      equivalentAprPct,
      totalDepreciation: 0,
      monthlyDepreciation: 0,
      monthlyFinanceCharge: 0,
      totalFinanceCharge: 0,
      baseMonthlyPayment: 0,
      monthlyTax: 0,
      totalMonthlyPayment: 0,
      upfrontTax: 0,
      upfrontFees: 0,
      dueAtSigning: 0,
      excessMileageUnits: 0,
      excessMileagePenalty: 0,
      totalLeaseCost: 0,
      effectiveMonthlyCost: 0,
      buyoutPrice: 0,
      buyoutTax: 0,
      totalCostIfPurchasedAtEnd: 0,
      leasingFactor: 0,
      effectiveLeasingFactor: 0,
      dealRating: 'average',
      termComparison: [],
    };
  }

  // Residual Value is strictly % of MSRP (or explicit fixed amount)
  const residualValue =
    residualMode === 'amount'
      ? Math.min(residualAmountInput, msrp)
      : msrp * (residualPct / 100);
  const residualPctOfMsrp = (residualValue / msrp) * 100;

  const totalDepreciation = Math.max(0, netCapCost - residualValue);
  const monthlyDepreciation = totalDepreciation / termMonths;
  const monthlyFinanceCharge = (netCapCost + residualValue) * moneyFactor;
  const totalFinanceCharge = monthlyFinanceCharge * termMonths;
  const baseMonthlyPayment = monthlyDepreciation + monthlyFinanceCharge;

  const taxDec = taxRatePct / 100;
  let monthlyTax = 0;
  let totalMonthlyPayment = baseMonthlyPayment;
  let upfrontTax = 0;

  if (taxMethod === 'monthly_payment') {
    monthlyTax = baseMonthlyPayment * taxDec;
    totalMonthlyPayment = baseMonthlyPayment + monthlyTax;
  } else if (taxMethod === 'upfront_full_price') {
    upfrontTax = negotiatedPrice * taxDec;
    monthlyTax = 0;
    totalMonthlyPayment = baseMonthlyPayment;
  } else {
    // EU Brutto-Leasing (MwSt / TVA / IVA already included in quoted price & payment)
    totalMonthlyPayment = baseMonthlyPayment;
    monthlyTax = taxDec > 0 ? totalMonthlyPayment - totalMonthlyPayment / (1 + taxDec) : 0;
  }

  const upfrontFees = rollAcquisitionFee ? 0 : acquisitionFee;
  const dueAtSigning = downPayment + upfrontFees + upfrontTax + totalMonthlyPayment;

  const excessMileageUnits = Math.max(
    0,
    (expectedAnnualMileage - annualMileageAllowance) * (termMonths / 12),
  );
  const excessMileagePenalty = excessMileageUnits * excessMileageRate;

  const totalLeaseCost =
    totalMonthlyPayment * termMonths +
    downPayment +
    tradeInValue +
    upfrontFees +
    upfrontTax +
    dispositionFee +
    excessMileagePenalty;
  const effectiveMonthlyCost = totalLeaseCost / termMonths;

  const buyoutPrice = residualValue;
  const buyoutTax = taxMethod === 'monthly_payment' ? buyoutPrice * taxDec : 0;
  const totalCostIfPurchasedAtEnd =
    totalLeaseCost - dispositionFee - excessMileagePenalty + buyoutPrice + buyoutTax;

  // German / European Leasingfaktor: (Monthly Rate / MSRP) * 100
  const leasingFactor = (totalMonthlyPayment / msrp) * 100;
  const effectiveLeasingFactor = (effectiveMonthlyCost / msrp) * 100;
  const dealRating = classifyLeasingFactor(effectiveLeasingFactor);

  // Live 24 / 36 / 48 / 60 month comparison (adjusting residual -6% per +12 months)
  const candidateTerms = Array.from(new Set([24, 36, 48, 60, termMonths])).sort((a, b) => a - b);
  const termComparison: LeaseTermCompareRow[] = candidateTerms.map((t) => {
    const yearDiff = (t - termMonths) / 12;
    const adjResPct =
      t === termMonths ? residualPctOfMsrp : clamp(residualPctOfMsrp - yearDiff * 6, 25, 80);
    const resVal = msrp * (adjResPct / 100);
    const dep = Math.max(0, netCapCost - resVal) / t;
    const fin = (netCapCost + resVal) * moneyFactor;
    const base = dep + fin;
    const moPmt = taxMethod === 'monthly_payment' ? base * (1 + taxDec) : base;
    const totCost =
      moPmt * t + downPayment + tradeInValue + upfrontFees + upfrontTax + dispositionFee;
    const effLf = ((totCost / t) / msrp) * 100;
    return {
      termMonths: t,
      assumedResidualPct: adjResPct,
      residualValue: resVal,
      monthlyPayment: moPmt,
      totalLeaseCost: totCost,
      effectiveLeasingFactor: effLf,
      isCurrent: t === termMonths,
    };
  });

  return {
    status: 'ok',
    msrp,
    negotiatedPrice,
    grossCapCost,
    netCapCost,
    residualValue,
    residualPctOfMsrp,
    termMonths,
    moneyFactor,
    equivalentAprPct,
    totalDepreciation,
    monthlyDepreciation,
    monthlyFinanceCharge,
    totalFinanceCharge,
    baseMonthlyPayment,
    monthlyTax,
    totalMonthlyPayment,
    upfrontTax,
    upfrontFees,
    dueAtSigning,
    excessMileageUnits,
    excessMileagePenalty,
    totalLeaseCost,
    effectiveMonthlyCost,
    buyoutPrice,
    buyoutTax,
    totalCostIfPurchasedAtEnd,
    leasingFactor,
    effectiveLeasingFactor,
    dealRating,
    termComparison,
  };
}

/**
 * Mode 2: Lease vs. Buy (Auto Loan) Net Wealth Comparison over Lease Horizon
 */
export function solveLeaseVsBuy(raw: LeaseVsBuyInput): LeaseVsBuyResult {
  const leaseRes = solveCarLease(raw.lease);
  const loanAprPct = clamp(raw.loanAprPct, 0, 50);
  const loanTermMonths = Math.round(clamp(raw.loanTermMonths, 12, 96));
  const loanDownPayment = clamp(raw.loanDownPayment, 0, 1e8);
  const loanSalesTaxRatePct = clamp(raw.loanSalesTaxRatePct, 0, 40);

  if (leaseRes.status !== 'ok') {
    return {
      status: 'invalid',
      horizonMonths: 0,
      leaseMonthlyPayment: 0,
      buyMonthlyPayment: 0,
      monthlyCashFlowSavingsLease: 0,
      leaseTotalCashOutlay: 0,
      buyTotalCashOutlay: 0,
      buyLoanPrincipal: 0,
      buyLoanBalanceAtHorizon: 0,
      buyVehicleValueAtHorizon: 0,
      buyNetEquityAtHorizon: 0,
      leaseNetWealthCost: 0,
      buyNetWealthCost: 0,
      netWealthAdvantageBuying: 0,
      winner: 'tie',
      monthlyCurve: [],
    };
  }

  const H = leaseRes.termMonths;
  const loanTax =
    raw.lease.taxMethod === 'included_in_rate'
      ? 0
      : leaseRes.negotiatedPrice * (loanSalesTaxRatePct / 100);
  const buyLoanPrincipal = Math.max(
    0,
    leaseRes.negotiatedPrice + loanTax - loanDownPayment - Math.max(0, raw.lease.tradeInValue),
  );
  const buyMonthlyPayment = loanMonthlyPayment(buyLoanPrincipal, loanAprPct, loanTermMonths);
  const rLoan = loanAprPct / 100 / 12;

  let balance = buyLoanPrincipal;
  let buyCashSpent = loanDownPayment + Math.max(0, raw.lease.tradeInValue);
  let leaseCashSpent =
    Math.max(0, raw.lease.downPayment) +
    Math.max(0, raw.lease.tradeInValue) +
    leaseRes.upfrontFees +
    leaseRes.upfrontTax;

  const monthlyCurve: LeaseVsBuyMonthPoint[] = [];

  for (let m = 1; m <= H; m++) {
    leaseCashSpent += leaseRes.totalMonthlyPayment;
    if (m <= loanTermMonths && balance > 0) {
      const interest = balance * rLoan;
      const prin = Math.min(balance, buyMonthlyPayment - interest);
      const pmt = prin + interest;
      balance = Math.max(0, balance - prin);
      buyCashSpent += pmt;
    }
    // Linear vehicle value interpolation from negotiatedPrice -> residualValue over H months
    const carValAtM =
      leaseRes.negotiatedPrice -
      ((leaseRes.negotiatedPrice - leaseRes.residualValue) * m) / H;
    const equityAtM = carValAtM - balance;
    const leaseExtraEnd =
      m === H ? Math.max(0, raw.lease.dispositionFee) + leaseRes.excessMileagePenalty : 0;

    monthlyCurve.push({
      month: m,
      leaseCumulativeCost: leaseCashSpent + leaseExtraEnd,
      buyNetCost: buyCashSpent - equityAtM,
      buyLoanBalance: balance,
    });
  }

  const leaseTotalCashOutlay = leaseRes.totalLeaseCost;
  const buyTotalCashOutlay = buyCashSpent;
  const buyLoanBalanceAtHorizon = balance;
  const buyVehicleValueAtHorizon = leaseRes.residualValue;
  const buyNetEquityAtHorizon = buyVehicleValueAtHorizon - buyLoanBalanceAtHorizon;
  const buyNetWealthCost = buyTotalCashOutlay - buyNetEquityAtHorizon;
  const leaseNetWealthCost = leaseTotalCashOutlay;
  const netWealthAdvantageBuying = leaseNetWealthCost - buyNetWealthCost;

  let winner: 'buy' | 'lease' | 'tie' = 'tie';
  if (netWealthAdvantageBuying > 50) winner = 'buy';
  else if (netWealthAdvantageBuying < -50) winner = 'lease';

  return {
    status: 'ok',
    horizonMonths: H,
    leaseMonthlyPayment: leaseRes.totalMonthlyPayment,
    buyMonthlyPayment,
    monthlyCashFlowSavingsLease: buyMonthlyPayment - leaseRes.totalMonthlyPayment,
    leaseTotalCashOutlay,
    buyTotalCashOutlay,
    buyLoanPrincipal,
    buyLoanBalanceAtHorizon,
    buyVehicleValueAtHorizon,
    buyNetEquityAtHorizon,
    leaseNetWealthCost,
    buyNetWealthCost,
    netWealthAdvantageBuying,
    winner,
    monthlyCurve,
  };
}

/**
 * Mode 3: Money Factor <-> APR & Standalone German Leasingfaktor Quick Evaluator
 */
export function solveQuickFactors(raw: QuickFactorInput): QuickFactorResult {
  const mfDirection = raw.mfDirection === 'mf_to_apr' ? 'mf_to_apr' : 'apr_to_mf';
  const mfInputVal = clamp(raw.mfInputVal, 0, 50);
  const aprPct = mfDirection === 'apr_to_mf' ? mfInputVal : mfInputVal * 2400;
  const moneyFactor = mfDirection === 'apr_to_mf' ? mfInputVal / 2400 : mfInputVal;

  const lfListPrice = clamp(raw.lfListPrice, 1, 1e8);
  const lfMonthlyRate = clamp(raw.lfMonthlyRate, 0, 1e6);
  const lfSonderzahlung = clamp(raw.lfSonderzahlung, 0, 1e7);
  const lfUeberfuehrung = clamp(raw.lfUeberfuehrung, 0, 1e6);
  const lfTermMonths = Math.round(clamp(raw.lfTermMonths, 1, 120));

  const totalOutlay = lfMonthlyRate * lfTermMonths + lfSonderzahlung + lfUeberfuehrung;
  const effectiveMonthlyRate = totalOutlay / lfTermMonths;
  const rawLeasingFactor = (lfMonthlyRate / lfListPrice) * 100;
  const effectiveLeasingFactor = (effectiveMonthlyRate / lfListPrice) * 100;
  const dealRating = classifyLeasingFactor(effectiveLeasingFactor);

  return {
    aprPct,
    moneyFactor,
    rawLeasingFactor,
    effectiveMonthlyRate,
    effectiveLeasingFactor,
    totalOutlay,
    dealRating,
  };
}

/**
 * RFC-4180 CSV export for Mode 2 (Monthly Lease vs. Buy Cashflow & Net Cost)
 */
export function buildLeaseVsBuyCsv(res: LeaseVsBuyResult): string {
  const f = (n: number) => n.toFixed(2);
  const header = [
    'Month',
    'Lease Cumulative Cost',
    'Buy Net Wealth Cost (Cash - Equity)',
    'Remaining Auto Loan Balance',
  ].join(',');
  const rows = res.monthlyCurve.map((r) =>
    [
      r.month,
      f(r.leaseCumulativeCost),
      f(r.buyNetCost),
      f(r.buyLoanBalance),
    ].join(','),
  );
  return [header, ...rows].join('\n');
}
