export type MotorcycleClass = 'cruiser' | 'naked' | 'adventure' | 'supersport' | 'scooter';
export type MotorcycleCurrency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';

export interface MotorcycleLoanInput {
  bikePrice: number;
  downPayment: number;
  tradeInValue: number;
  freightAndDocFees: number;
  financedGear: number;
  salesTaxPct: number;
  tradeInReducesSalesTax: boolean;
  originationFeePct: number;
  financeOriginationFee: boolean;

  aprPct: number;
  termMonths: number;
  balloonAmount: number; // Schlussrate / Cuota Balón / VFG (0 = standard linear loan)
  extraMonthlyPayment: number;

  bikeClass: MotorcycleClass;
  monthlyFullInsurance: number;
  monthlyLiabilityInsurance: number;
  monthlyMaintenanceAndTires: number;
  cashRebatePct: number; // for 0% promo vs. cash discount + bank loan comparison

  // 2025–2028 U.S. Federal Vehicle Loan Interest Deduction eligibility check
  isNewUsAssembledStreetBike: boolean;
  marginalTaxBracketPct: number;
}

export interface MotorcycleAmortizationRow {
  month: number;
  payment: number;
  principalPaid: number;
  interestPaid: number;
  extraPrincipalPaid: number;
  balloonPaid: number;
  remainingBalance: number;
  cumulativeInterest: number;
  estimatedResaleValue: number;
  equity: number;
}

export interface MotorcycleAnnualRow {
  year: number;
  endingBalance: number;
  principalPaidYear: number;
  interestPaidYear: number;
  cumulativeInterest: number;
  estimatedResaleValue: number;
  equity: number;
}

export interface MotorcycleTermComparisonRow {
  id: string;
  termMonths: number;
  aprPct: number;
  balloonAmount: number;
  monthlyPayment: number;
  totalInterest: number;
  totalRepaid: number;
  balanceAtMonth24: number;
}

export interface MotorcycleChannelComparisonRow {
  id: 'creditUnion' | 'oemCaptive' | 'unsecuredPersonal';
  aprPct: number;
  requiresFullCoverage: boolean;
  monthlyLoanPayment: number;
  monthlyInsurance: number;
  totalMonthlyOutflow: number;
  totalInterest: number;
  totalOwnershipCashflowTerm: number;
}

export interface ZeroAprVsRebateResult {
  zeroAprMonthly: number;
  zeroAprTotalCost: number;
  rebateDiscountAmount: number;
  rebateBankMonthly: number;
  rebateBankTotalCost: number;
  netSavingsWithRebate: number; // positive = cash discount + bank loan beats 0% APR
  breakEvenRebatePct: number; // exact % discount where cash+bank equals 0% dealer promo
}

export interface MotorcycleLoanResult {
  // Out-the-door & Principal
  taxablePrice: number;
  salesTaxAmount: number;
  originationFeeAmount: number;
  financedFeesAndGear: number;
  financedPrincipal: number;
  upfrontCashRequired: number;
  loanToValuePct: number;

  // Core Payment & Interest
  monthlyPayment: number;
  effectiveAprPct: number; // True APR / TAE / TAEG including origination fee
  balloonAmountApplied: number;
  totalInterest: number;
  totalFinanceCharge: number; // Total Interest + Origination Fee
  totalRepaidToLender: number;
  totalBikeCost: number; // Upfront Cash + Total Repaid
  month1Interest: number;
  month1Principal: number;

  // Extra Payment Acceleration
  actualPayoffMonths: number;
  monthsSaved: number;
  interestSavedWithExtra: number;

  // Dealer Fee & Gear Padding Isolation
  feeAndGearPrincipalAdded: number;
  feeAndGearExtraInterest: number;
  cleanMonthlyPaymentNoFeesGear: number;

  // Equity & Depreciation Metrics
  balanceAtMonth24: number; // CRD_24 / 2-Year Restschuld
  resaleAtMonth24: number;
  equityAtMonth24: number;
  maxUnderwaterDepth: number;
  positiveEquityMonth: number | null; // null if always underwater until final payoff

  // Rider Monthly Ownership TCO
  monthlyTcoTotal: number;
  monthlyTcoLoanSharePct: number;
  yearlyInsuranceCost: number;
  yearlyMaintenanceCost: number;

  // 2025–2028 U.S. Federal Vehicle Loan Interest Deduction
  year1InterestPaid: number;
  eligibleFederalDeductionYear1: number;
  estimatedFederalTaxSavingsYear1: number;

  // Comparison Matrices & Schedules
  termMatrix: MotorcycleTermComparisonRow[];
  channelComparison: MotorcycleChannelComparisonRow[];
  zeroAprVsRebate: ZeroAprVsRebateResult;
  annualSchedule: MotorcycleAnnualRow[];
  monthlySchedule: MotorcycleAmortizationRow[];
}

// Residual value retention fractions at End of Years 0..6 by motorcycle class
export const BIKE_DEPRECIATION_CURVES: Record<MotorcycleClass, number[]> = {
  cruiser: [1.0, 0.84, 0.74, 0.66, 0.59, 0.53, 0.48],
  naked: [1.0, 0.81, 0.70, 0.61, 0.54, 0.47, 0.42],
  adventure: [1.0, 0.83, 0.73, 0.65, 0.58, 0.52, 0.46],
  supersport: [1.0, 0.78, 0.65, 0.55, 0.47, 0.40, 0.34],
  scooter: [1.0, 0.80, 0.69, 0.60, 0.52, 0.45, 0.39],
};

export const BIKE_CLASS_DEFAULT_INSURANCE: Record<
  MotorcycleClass,
  { fullMonthly: number; liabilityMonthly: number; maintMonthly: number }
> = {
  cruiser: { fullMonthly: 55, liabilityMonthly: 22, maintMonthly: 55 },
  naked: { fullMonthly: 85, liabilityMonthly: 30, maintMonthly: 65 },
  adventure: { fullMonthly: 75, liabilityMonthly: 28, maintMonthly: 70 },
  supersport: { fullMonthly: 220, liabilityMonthly: 55, maintMonthly: 95 },
  scooter: { fullMonthly: 35, liabilityMonthly: 15, maintMonthly: 30 },
};

export interface MotorcyclePresetConfig {
  id: 'usCruiser12k' | 'usFeePadded60m' | 'usSupersport' | 'esTrail11500' | 'frTrail14500' | 'deNaked14500' | 'deBalloon36m';
  currency: MotorcycleCurrency;
  input: MotorcycleLoanInput;
}

export const MOTORCYCLE_PRESETS: Record<MotorcyclePresetConfig['id'], MotorcyclePresetConfig> = {
  usCruiser12k: {
    id: 'usCruiser12k',
    currency: 'USD',
    input: {
      bikePrice: 12000,
      downPayment: 2000,
      tradeInValue: 0,
      freightAndDocFees: 0,
      financedGear: 0,
      salesTaxPct: 0,
      tradeInReducesSalesTax: true,
      originationFeePct: 0,
      financeOriginationFee: true,
      aprPct: 8.25,
      termMonths: 36,
      balloonAmount: 0,
      extraMonthlyPayment: 0,
      bikeClass: 'cruiser',
      monthlyFullInsurance: 55,
      monthlyLiabilityInsurance: 22,
      monthlyMaintenanceAndTires: 55,
      cashRebatePct: 8,
      isNewUsAssembledStreetBike: true,
      marginalTaxBracketPct: 22,
    },
  },
  usFeePadded60m: {
    id: 'usFeePadded60m',
    currency: 'USD',
    input: {
      bikePrice: 12000,
      downPayment: 2000,
      tradeInValue: 0,
      freightAndDocFees: 1400,
      financedGear: 1100,
      salesTaxPct: 0,
      tradeInReducesSalesTax: true,
      originationFeePct: 0,
      financeOriginationFee: true,
      aprPct: 8.99,
      termMonths: 60,
      balloonAmount: 0,
      extraMonthlyPayment: 0,
      bikeClass: 'naked',
      monthlyFullInsurance: 85,
      monthlyLiabilityInsurance: 30,
      monthlyMaintenanceAndTires: 65,
      cashRebatePct: 8,
      isNewUsAssembledStreetBike: false,
      marginalTaxBracketPct: 22,
    },
  },
  usSupersport: {
    id: 'usSupersport',
    currency: 'USD',
    input: {
      bikePrice: 12500,
      downPayment: 2500,
      tradeInValue: 0,
      freightAndDocFees: 0,
      financedGear: 0,
      salesTaxPct: 0,
      tradeInReducesSalesTax: true,
      originationFeePct: 0,
      financeOriginationFee: true,
      aprPct: 8.25,
      termMonths: 36,
      balloonAmount: 0,
      extraMonthlyPayment: 0,
      bikeClass: 'supersport',
      monthlyFullInsurance: 220,
      monthlyLiabilityInsurance: 55,
      monthlyMaintenanceAndTires: 95,
      cashRebatePct: 8,
      isNewUsAssembledStreetBike: false,
      marginalTaxBracketPct: 22,
    },
  },
  esTrail11500: {
    id: 'esTrail11500',
    currency: 'EUR',
    input: {
      bikePrice: 11500,
      downPayment: 2500,
      tradeInValue: 0,
      freightAndDocFees: 0,
      financedGear: 0,
      salesTaxPct: 0,
      tradeInReducesSalesTax: true,
      originationFeePct: 2.0,
      financeOriginationFee: true,
      aprPct: 7.5,
      termMonths: 48,
      balloonAmount: 0,
      extraMonthlyPayment: 0,
      bikeClass: 'adventure',
      monthlyFullInsurance: 60,
      monthlyLiabilityInsurance: 25,
      monthlyMaintenanceAndTires: 55,
      cashRebatePct: 8,
      isNewUsAssembledStreetBike: false,
      marginalTaxBracketPct: 24,
    },
  },
  frTrail14500: {
    id: 'frTrail14500',
    currency: 'EUR',
    input: {
      bikePrice: 13800,
      downPayment: 2500,
      tradeInValue: 2000,
      freightAndDocFees: 0,
      financedGear: 700,
      salesTaxPct: 0,
      tradeInReducesSalesTax: true,
      originationFeePct: 0,
      financeOriginationFee: true,
      aprPct: 5.4,
      termMonths: 48,
      balloonAmount: 0,
      extraMonthlyPayment: 0,
      bikeClass: 'adventure',
      monthlyFullInsurance: 65,
      monthlyLiabilityInsurance: 28,
      monthlyMaintenanceAndTires: 60,
      cashRebatePct: 8,
      isNewUsAssembledStreetBike: false,
      marginalTaxBracketPct: 30,
    },
  },
  deNaked14500: {
    id: 'deNaked14500',
    currency: 'EUR',
    input: {
      bikePrice: 14500,
      downPayment: 3000,
      tradeInValue: 0,
      freightAndDocFees: 0,
      financedGear: 0,
      salesTaxPct: 0,
      tradeInReducesSalesTax: true,
      originationFeePct: 0,
      financeOriginationFee: true,
      aprPct: 6.49,
      termMonths: 48,
      balloonAmount: 0,
      extraMonthlyPayment: 0,
      bikeClass: 'naked',
      monthlyFullInsurance: 55,
      monthlyLiabilityInsurance: 20,
      monthlyMaintenanceAndTires: 55,
      cashRebatePct: 10,
      isNewUsAssembledStreetBike: false,
      marginalTaxBracketPct: 30,
    },
  },
  deBalloon36m: {
    id: 'deBalloon36m',
    currency: 'EUR',
    input: {
      bikePrice: 14500,
      downPayment: 3000,
      tradeInValue: 0,
      freightAndDocFees: 0,
      financedGear: 0,
      salesTaxPct: 0,
      tradeInReducesSalesTax: true,
      originationFeePct: 0,
      financeOriginationFee: true,
      aprPct: 6.49,
      termMonths: 36,
      balloonAmount: 4500,
      extraMonthlyPayment: 0,
      bikeClass: 'naked',
      monthlyFullInsurance: 55,
      monthlyLiabilityInsurance: 20,
      monthlyMaintenanceAndTires: 55,
      cashRebatePct: 10,
      isNewUsAssembledStreetBike: false,
      marginalTaxBracketPct: 30,
    },
  },
};

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(Math.max(v, min), max);
}

export function computeMonthlyPayment(
  principal: number,
  aprPct: number,
  termMonths: number,
  balloonAmount = 0
): number {
  const P = Math.max(0, principal);
  const n = Math.max(1, Math.round(termMonths));
  const B = clamp(balloonAmount, 0, P);
  if (P <= 0) return 0;

  const r = Math.max(0, aprPct) / 100 / 12;
  if (r === 0) {
    return (P - B) / n;
  }
  const factor = Math.pow(1 + r, n);
  const pvBalloon = B / factor;
  const amortizable = Math.max(0, P - pvBalloon);
  return amortizable * ((r * factor) / (factor - 1));
}

export function estimateResaleValueAtMonth(
  baseBikePrice: number,
  bikeClass: MotorcycleClass,
  month: number
): number {
  const curve = BIKE_DEPRECIATION_CURVES[bikeClass] ?? BIKE_DEPRECIATION_CURVES.naked;
  const years = Math.max(0, month / 12);
  const idx = Math.floor(years);
  if (idx >= curve.length - 1) {
    const extraYears = years - (curve.length - 1);
    const tailFactor = curve[curve.length - 1] * Math.pow(0.92, extraYears);
    return Math.max(0, baseBikePrice * tailFactor);
  }
  const frac = years - idx;
  const ret = curve[idx] + (curve[idx + 1] - curve[idx]) * frac;
  return Math.max(0, baseBikePrice * ret);
}

/**
 * Solves True Effective Annual Rate (APR / TAE / TAEG) via bisection for a net cash inflow
 * (`netProceeds`) repaid via `n` monthly payments of `pmt` plus optional `balloon` at month `n`.
 */
export function solveEffectiveAprPct(
  netProceeds: number,
  monthlyPayment: number,
  termMonths: number,
  balloonAmount: number,
  nominalAprPct: number
): number {
  if (netProceeds <= 0 || monthlyPayment <= 0 || termMonths <= 0) return 0;
  const totalOut = monthlyPayment * termMonths + balloonAmount;
  if (totalOut <= netProceeds + 0.01) return 0;

  let lo = 0;
  let hi = Math.max(1.5, nominalAprPct / 100 + 0.5);
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const r = mid / 12;
    let pv = 0;
    if (r === 0) {
      pv = totalOut;
    } else {
      const f = Math.pow(1 + r, termMonths);
      pv = monthlyPayment * ((1 - 1 / f) / r) + balloonAmount / f;
    }
    if (pv > netProceeds) lo = mid;
    else hi = mid;
  }
  return ((lo + hi) / 2) * 100;
}

function simulateSchedule(params: {
  principal: number;
  aprPct: number;
  termMonths: number;
  balloonAmount: number;
  extraMonthlyPayment: number;
  baseBikePrice: number;
  bikeClass: MotorcycleClass;
}): {
  monthlyPayment: number;
  monthlySchedule: MotorcycleAmortizationRow[];
  totalInterest: number;
  totalRepaid: number;
  actualMonths: number;
  balanceAtMonth24: number;
} {
  const P = Math.max(0, params.principal);
  const n = clamp(Math.round(params.termMonths), 1, 120);
  const B = clamp(params.balloonAmount, 0, P);
  const extra = Math.max(0, params.extraMonthlyPayment);
  const r = Math.max(0, params.aprPct) / 100 / 12;

  const basePmt = computeMonthlyPayment(P, params.aprPct, n, B);
  const rows: MotorcycleAmortizationRow[] = [];

  let balance = P;
  let cumInterest = 0;
  let totalRepaid = 0;
  let balanceAtMonth24 = 0;

  for (let m = 1; m <= n; m++) {
    if (balance <= 0.005) break;

    const interest = balance * r;
    let principalFromRegular = Math.max(0, basePmt - interest);
    let extraPaid = extra;
    let balloonPaid = 0;

    if (m === n) {
      // Final month clears remaining balance (includes balloon if present)
      const totalClearPrincipal = balance;
      const regularPart = Math.min(totalClearPrincipal, Math.max(0, basePmt - interest));
      const remainingAfterReg = Math.max(0, totalClearPrincipal - regularPart);
      principalFromRegular = regularPart;
      if (B > 0) {
        balloonPaid = remainingAfterReg;
        extraPaid = 0;
      } else {
        extraPaid = remainingAfterReg;
      }
      balance = 0;
    } else {
      if (principalFromRegular + extraPaid >= balance) {
        principalFromRegular = Math.min(principalFromRegular, balance);
        extraPaid = Math.max(0, balance - principalFromRegular);
        balance = 0;
      } else {
        balance = Math.max(0, balance - principalFromRegular - extraPaid);
      }
    }

    const totalMonthPmt = interest + principalFromRegular + extraPaid + balloonPaid;
    cumInterest += interest;
    totalRepaid += totalMonthPmt;

    if (m === 24) balanceAtMonth24 = balance;

    const resale = estimateResaleValueAtMonth(params.baseBikePrice, params.bikeClass, m);
    rows.push({
      month: m,
      payment: totalMonthPmt,
      principalPaid: principalFromRegular,
      interestPaid: interest,
      extraPrincipalPaid: extraPaid,
      balloonPaid,
      remainingBalance: balance,
      cumulativeInterest: cumInterest,
      estimatedResaleValue: resale,
      equity: resale - balance,
    });
  }

  return {
    monthlyPayment: basePmt,
    monthlySchedule: rows,
    totalInterest: cumInterest,
    totalRepaid,
    actualMonths: rows.length,
    balanceAtMonth24,
  };
}

export function calculateMotorcycleLoan(input: MotorcycleLoanInput): MotorcycleLoanResult {
  const bikePrice = Math.max(0, Number.isFinite(input.bikePrice) ? input.bikePrice : 0);
  const downPayment = Math.max(0, Number.isFinite(input.downPayment) ? input.downPayment : 0);
  const tradeInValue = Math.max(0, Number.isFinite(input.tradeInValue) ? input.tradeInValue : 0);
  const freightAndDocFees = Math.max(0, Number.isFinite(input.freightAndDocFees) ? input.freightAndDocFees : 0);
  const financedGear = Math.max(0, Number.isFinite(input.financedGear) ? input.financedGear : 0);
  const salesTaxPct = clamp(input.salesTaxPct, 0, 30);
  const originationFeePct = clamp(input.originationFeePct, 0, 15);
  const aprPct = clamp(input.aprPct, 0, 45);
  const termMonths = clamp(Math.round(input.termMonths), 6, 96);
  const extraMonthly = Math.max(0, Number.isFinite(input.extraMonthlyPayment) ? input.extraMonthlyPayment : 0);

  const taxablePrice = Math.max(
    0,
    bikePrice + freightAndDocFees + financedGear - (input.tradeInReducesSalesTax ? tradeInValue : 0)
  );
  const salesTaxAmount = taxablePrice * (salesTaxPct / 100);

  const baseLoanBeforeOrig = Math.max(
    0,
    bikePrice + freightAndDocFees + financedGear + salesTaxAmount - downPayment - tradeInValue
  );
  const originationFeeAmount = baseLoanBeforeOrig * (originationFeePct / 100);
  const financedPrincipal = input.financeOriginationFee
    ? baseLoanBeforeOrig + originationFeeAmount
    : baseLoanBeforeOrig;

  const upfrontCashRequired =
    downPayment + tradeInValue + (input.financeOriginationFee ? 0 : originationFeeAmount);

  const balloonAmountApplied = clamp(input.balloonAmount, 0, financedPrincipal * 0.75);

  const baseline = simulateSchedule({
    principal: financedPrincipal,
    aprPct,
    termMonths,
    balloonAmount: balloonAmountApplied,
    extraMonthlyPayment: 0,
    baseBikePrice: bikePrice,
    bikeClass: input.bikeClass,
  });

  const active =
    extraMonthly > 0
      ? simulateSchedule({
          principal: financedPrincipal,
          aprPct,
          termMonths,
          balloonAmount: balloonAmountApplied,
          extraMonthlyPayment: extraMonthly,
          baseBikePrice: bikePrice,
          bikeClass: input.bikeClass,
        })
      : baseline;

  const effectiveAprPct =
    originationFeeAmount > 0 && baseLoanBeforeOrig > 0
      ? solveEffectiveAprPct(
          baseLoanBeforeOrig,
          baseline.monthlyPayment,
          termMonths,
          balloonAmountApplied,
          aprPct
        )
      : aprPct;

  // Isolate pure extra cost of rolling dealer freight/doc fees + gear into the loan
  const cleanTaxable = Math.max(0, bikePrice - (input.tradeInReducesSalesTax ? tradeInValue : 0));
  const cleanTax = cleanTaxable * (salesTaxPct / 100);
  const cleanBase = Math.max(0, bikePrice + cleanTax - downPayment - tradeInValue);
  const cleanOrig = cleanBase * (originationFeePct / 100);
  const cleanPrincipal = input.financeOriginationFee ? cleanBase + cleanOrig : cleanBase;
  const cleanSim = simulateSchedule({
    principal: cleanPrincipal,
    aprPct,
    termMonths,
    balloonAmount: Math.min(balloonAmountApplied, cleanPrincipal * 0.75),
    extraMonthlyPayment: 0,
    baseBikePrice: bikePrice,
    bikeClass: input.bikeClass,
  });

  const feeAndGearPrincipalAdded = Math.max(0, financedPrincipal - cleanPrincipal);
  const feeAndGearExtraInterest = Math.max(0, baseline.totalInterest - cleanSim.totalInterest);

  // Annual summary & Underwater Equity diagnostics
  const annualSchedule: MotorcycleAnnualRow[] = [];
  const totalYears = Math.ceil(active.monthlySchedule.length / 12);
  for (let yr = 1; yr <= totalYears; yr++) {
    const startIdx = (yr - 1) * 12;
    const slice = active.monthlySchedule.slice(startIdx, startIdx + 12);
    if (slice.length === 0) break;
    const last = slice[slice.length - 1];
    annualSchedule.push({
      year: yr,
      endingBalance: last.remainingBalance,
      principalPaidYear: slice.reduce((s, r) => s + r.principalPaid + r.extraPrincipalPaid + r.balloonPaid, 0),
      interestPaidYear: slice.reduce((s, r) => s + r.interestPaid, 0),
      cumulativeInterest: last.cumulativeInterest,
      estimatedResaleValue: last.estimatedResaleValue,
      equity: last.equity,
    });
  }

  let maxUnderwaterDepth = 0;
  let positiveEquityMonth: number | null = null;
  for (const row of active.monthlySchedule) {
    if (row.equity < 0) {
      maxUnderwaterDepth = Math.max(maxUnderwaterDepth, -row.equity);
    } else if (positiveEquityMonth === null) {
      positiveEquityMonth = row.month;
    }
  }

  const resaleAtMonth24 = estimateResaleValueAtMonth(bikePrice, input.bikeClass, 24);
  const equityAtMonth24 = resaleAtMonth24 - active.balanceAtMonth24;

  // Rider Monthly TCO Budget
  const monthlyFullIns = Math.max(0, input.monthlyFullInsurance);
  const monthlyLiabIns = Math.max(0, input.monthlyLiabilityInsurance);
  const monthlyMaint = Math.max(0, input.monthlyMaintenanceAndTires);
  const monthlyTcoTotal = active.monthlyPayment + monthlyFullIns + monthlyMaint;
  const monthlyTcoLoanSharePct = monthlyTcoTotal > 0 ? (active.monthlyPayment / monthlyTcoTotal) * 100 : 0;

  // 2025–2028 U.S. Federal Street-Motorcycle Loan Interest Deduction (up to $10,000/yr)
  const year1InterestPaid = active.monthlySchedule
    .slice(0, 12)
    .reduce((sum, r) => sum + r.interestPaid, 0);
  const eligibleFederalDeductionYear1 = input.isNewUsAssembledStreetBike
    ? Math.min(10000, year1InterestPaid)
    : 0;
  const estimatedFederalTaxSavingsYear1 =
    eligibleFederalDeductionYear1 * (clamp(input.marginalTaxBracketPct, 0, 37) / 100);

  // Term & Balloon Comparison Matrix (24, 36, 48, 60, 72 mo + 36m Balloon @ 35% of bikePrice)
  const balloonBench = Math.round(Math.min(financedPrincipal * 0.45, bikePrice * 0.35));
  const termConfigs: Array<{ id: string; term: number; apr: number; balloon: number }> = [
    { id: 't24', term: 24, apr: Math.max(0, aprPct - 0.75), balloon: 0 },
    { id: 't36', term: 36, apr: Math.max(0, aprPct - 0.25), balloon: 0 },
    { id: 't48', term: 48, apr: aprPct, balloon: 0 },
    { id: 't60', term: 60, apr: aprPct + 0.5, balloon: 0 },
    { id: 't72', term: 72, apr: aprPct + 1.0, balloon: 0 },
    { id: 'balloon36', term: 36, apr: aprPct, balloon: balloonAmountApplied > 0 ? balloonAmountApplied : balloonBench },
  ];

  const termMatrix: MotorcycleTermComparisonRow[] = termConfigs.map((cfg) => {
    const sim = simulateSchedule({
      principal: financedPrincipal,
      aprPct: cfg.apr,
      termMonths: cfg.term,
      balloonAmount: cfg.balloon,
      extraMonthlyPayment: 0,
      baseBikePrice: bikePrice,
      bikeClass: input.bikeClass,
    });
    return {
      id: cfg.id,
      termMonths: cfg.term,
      aprPct: cfg.apr,
      balloonAmount: cfg.balloon,
      monthlyPayment: sim.monthlyPayment,
      totalInterest: sim.totalInterest,
      totalRepaid: sim.totalRepaid,
      balanceAtMonth24: sim.balanceAtMonth24,
    };
  });

  // Financing Channel Comparison (Credit Union vs. OEM Captive vs. Unsecured Personal w/ Insurance Delta)
  const channelDefs: Array<{
    id: MotorcycleChannelComparisonRow['id'];
    apr: number;
    fullCov: boolean;
  }> = [
    { id: 'creditUnion', apr: Math.max(3.99, aprPct - 1.5), fullCov: true },
    { id: 'oemCaptive', apr: aprPct, fullCov: true },
    { id: 'unsecuredPersonal', apr: aprPct + 4.5, fullCov: false },
  ];

  const channelComparison: MotorcycleChannelComparisonRow[] = channelDefs.map((ch) => {
    const sim = simulateSchedule({
      principal: financedPrincipal,
      aprPct: ch.apr,
      termMonths,
      balloonAmount: 0,
      extraMonthlyPayment: 0,
      baseBikePrice: bikePrice,
      bikeClass: input.bikeClass,
    });
    const ins = ch.fullCov ? monthlyFullIns : monthlyLiabIns;
    return {
      id: ch.id,
      aprPct: ch.apr,
      requiresFullCoverage: ch.fullCov,
      monthlyLoanPayment: sim.monthlyPayment,
      monthlyInsurance: ins,
      totalMonthlyOutflow: sim.monthlyPayment + ins,
      totalInterest: sim.totalInterest,
      totalOwnershipCashflowTerm: sim.totalRepaid + ins * termMonths,
    };
  });

  // 0% Dealer Promo vs. Cash Discount + Bank Loan Break-Even
  const rebatePct = clamp(input.cashRebatePct, 0, 35);
  const rebateDiscountAmount = bikePrice * (rebatePct / 100);
  const zeroAprPrincipal = Math.max(0, bikePrice + freightAndDocFees + financedGear + salesTaxAmount - downPayment - tradeInValue);
  const zeroAprMonthly = termMonths > 0 ? zeroAprPrincipal / termMonths : 0;
  const zeroAprTotalCost = downPayment + tradeInValue + zeroAprPrincipal;

  const discountedPrice = Math.max(0, bikePrice - rebateDiscountAmount);
  const discountedTax = Math.max(0, discountedPrice + freightAndDocFees + financedGear - (input.tradeInReducesSalesTax ? tradeInValue : 0)) * (salesTaxPct / 100);
  const rebateBankPrincipal = Math.max(0, discountedPrice + freightAndDocFees + financedGear + discountedTax - downPayment - tradeInValue);
  const rebateBankMonthly = computeMonthlyPayment(rebateBankPrincipal, aprPct, termMonths, 0);
  const rebateBankTotalCost = downPayment + tradeInValue + rebateBankMonthly * termMonths;
  const netSavingsWithRebate = zeroAprTotalCost - rebateBankTotalCost;

  // Solve exact break-even cash discount % where bank-loan total cost === 0% total cost
  const unitPmt = computeMonthlyPayment(1, aprPct, termMonths, 0);
  const kFactor = unitPmt * termMonths; // >= 1
  let breakEvenRebatePct = 0;
  if (bikePrice > 0 && kFactor > 1 && zeroAprPrincipal > 0) {
    // Rebate reduces principal by d * bikePrice * (1 + taxRate)
    const taxMult = 1 + salesTaxPct / 100;
    const neededPrincipalCut = zeroAprPrincipal - zeroAprPrincipal / kFactor;
    breakEvenRebatePct = clamp((neededPrincipalCut / (bikePrice * taxMult)) * 100, 0, 50);
  }

  const totalFinanceCharge = active.totalInterest + originationFeeAmount;

  return {
    taxablePrice,
    salesTaxAmount,
    originationFeeAmount,
    financedFeesAndGear: freightAndDocFees + financedGear,
    financedPrincipal,
    upfrontCashRequired,
    loanToValuePct: bikePrice > 0 ? (financedPrincipal / bikePrice) * 100 : 0,

    monthlyPayment: active.monthlyPayment,
    effectiveAprPct,
    balloonAmountApplied,
    totalInterest: active.totalInterest,
    totalFinanceCharge,
    totalRepaidToLender: active.totalRepaid,
    totalBikeCost: upfrontCashRequired + active.totalRepaid,
    month1Interest: active.monthlySchedule[0]?.interestPaid ?? 0,
    month1Principal: active.monthlySchedule[0]?.principalPaid ?? 0,

    actualPayoffMonths: active.actualMonths,
    monthsSaved: Math.max(0, baseline.actualMonths - active.actualMonths),
    interestSavedWithExtra: Math.max(0, baseline.totalInterest - active.totalInterest),

    feeAndGearPrincipalAdded,
    feeAndGearExtraInterest,
    cleanMonthlyPaymentNoFeesGear: cleanSim.monthlyPayment,

    balanceAtMonth24: active.balanceAtMonth24,
    resaleAtMonth24,
    equityAtMonth24,
    maxUnderwaterDepth,
    positiveEquityMonth,

    monthlyTcoTotal,
    monthlyTcoLoanSharePct,
    yearlyInsuranceCost: monthlyFullIns * 12,
    yearlyMaintenanceCost: monthlyMaint * 12,

    year1InterestPaid,
    eligibleFederalDeductionYear1,
    estimatedFederalTaxSavingsYear1,

    termMatrix,
    channelComparison,
    zeroAprVsRebate: {
      zeroAprMonthly,
      zeroAprTotalCost,
      rebateDiscountAmount,
      rebateBankMonthly,
      rebateBankTotalCost,
      netSavingsWithRebate,
      breakEvenRebatePct,
    },
    annualSchedule,
    monthlySchedule: active.monthlySchedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Generates a UTF-8 BOM Excel-compatible CSV report covering motorcycle loan summary,
 * dealer fee/gear padding audit, term & balloon matrix, and full monthly amortization schedule.
 */
export function buildMotorcycleLoanCsv(
  input: MotorcycleLoanInput,
  result: MotorcycleLoanResult,
  currencyCode: string
): string {
  const lines: string[] = [];
  const pushRow = (cols: Array<string | number>) => lines.push(cols.map(escapeCsvCell).join(','));

  pushRow(['NexusCalculator Motorcycle Loan Report', currencyCode, `${input.termMonths} Months`, `${input.aprPct}% APR`]);
  pushRow([]);
  pushRow(['Metric', 'Value']);
  pushRow(['Motorcycle Price', input.bikePrice.toFixed(2)]);
  pushRow(['Down Payment & Trade-In', (input.downPayment + input.tradeInValue).toFixed(2)]);
  pushRow(['Freight / Doc Fees + Gear Financed', result.financedFeesAndGear.toFixed(2)]);
  pushRow(['Financed Principal', result.financedPrincipal.toFixed(2)]);
  pushRow(['Monthly Payment', result.monthlyPayment.toFixed(2)]);
  pushRow(['Balloon / Residual Final Payment', result.balloonAmountApplied.toFixed(2)]);
  pushRow(['True Effective APR / TAEG (%)', result.effectiveAprPct.toFixed(2)]);
  pushRow(['Total Interest', result.totalInterest.toFixed(2)]);
  pushRow(['Total Bike Cost (Incl. Down & Fees)', result.totalBikeCost.toFixed(2)]);
  pushRow(['Month 24 Residual Balance (CRD 24)', result.balanceAtMonth24.toFixed(2)]);
  pushRow(['Monthly Rider TCO (Loan + Ins + Maint)', result.monthlyTcoTotal.toFixed(2)]);
  pushRow(['0% Promo vs. Cash Rebate Break-Even (%)', result.zeroAprVsRebate.breakEvenRebatePct.toFixed(2)]);

  pushRow([]);
  pushRow(['Term Option', 'Months', 'APR (%)', 'Balloon', 'Monthly Payment', 'Total Interest', 'Month 24 Balance']);
  for (const t of result.termMatrix) {
    pushRow([
      t.id,
      t.termMonths,
      t.aprPct.toFixed(2),
      t.balloonAmount.toFixed(2),
      t.monthlyPayment.toFixed(2),
      t.totalInterest.toFixed(2),
      t.balanceAtMonth24.toFixed(2),
    ]);
  }

  pushRow([]);
  pushRow(['Month', 'Payment', 'Principal', 'Interest', 'Extra Principal', 'Balloon', 'Ending Balance', 'Est. Resale Value', 'Equity']);
  for (const row of result.monthlySchedule) {
    pushRow([
      row.month,
      row.payment.toFixed(2),
      row.principalPaid.toFixed(2),
      row.interestPaid.toFixed(2),
      row.extraPrincipalPaid.toFixed(2),
      row.balloonPaid.toFixed(2),
      row.remainingBalance.toFixed(2),
      row.estimatedResaleValue.toFixed(2),
      row.equity.toFixed(2),
    ]);
  }

  return '\uFEFF' + lines.join('\r\n');
}
