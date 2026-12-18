export type RvClassId = 'travelTrailer' | 'classB' | 'classC' | 'classA';

export interface RvLoanInput {
  rvPrice: number;
  downPayment: number;
  tradeInValue?: number;
  tradeInPayoff?: number;
  tradeInReducesTax?: boolean;
  salesTaxPct?: number;
  dealerFees?: number;
  includeTaxFeesInLoan?: boolean;
  aprPct: number;
  termMonths: number;
  extraMonthlyPayment?: number;
  rvClass?: RvClassId;
  resaleExitYear?: number;
  monthlyStorage?: number;
  monthlyInsurance?: number;
  monthlyMaintenance?: number;
  qualifiesSecondHome?: boolean;
  marginalTaxBracketPct?: number;
}

export interface RvScheduleYearRow {
  year: number;
  monthEnd: number;
  annualPayment: number;
  annualPrincipal: number;
  annualInterest: number;
  endingBalance: number;
  extraEndingBalance: number;
  estimatedRvValue: number;
  netEquity: number;
  cumulativeInterest: number;
  isUnderwater: boolean;
}

export interface RvTermComparisonRow {
  termMonths: number;
  years: number;
  monthlyPayment: number;
  month1InterestSharePct: number;
  balanceAtYear5: number;
  totalInterest: number;
  totalPayments: number;
  deltaInterestVs120: number;
}

export interface RvResaleSnapshot {
  exitYear: number;
  exitMonth: number;
  loanBalanceAtExit: number;
  estimatedValueAtExit: number;
  netEquityAtExit: number;
  interestPaidByExit: number;
  principalPaidByExit: number;
  isUnderwaterAtExit: boolean;
}

export interface RvLoanResult {
  rvPrice: number;
  salesTaxAmount: number;
  dealerFees: number;
  totalOutTheDoorPrice: number;
  netTradeInEquity: number;
  loanPrincipal: number;
  upfrontCashRequired: number;
  downPaymentPct: number;
  ltvPct: number;
  termMonths: number;
  aprPct: number;

  monthlyPayment: number;
  month1Interest: number;
  month1Principal: number;
  month1InterestSharePct: number;
  totalPayments: number;
  totalInterest: number;
  totalOwnershipPurchaseCost: number;
  balanceAtYear5: number;

  extraPayoff: {
    enabled: boolean;
    extraMonthly: number;
    effectiveMonthlyPayment: number;
    payoffMonths: number;
    monthsSaved: number;
    totalInterest: number;
    interestSaved: number;
  };

  ownershipBudget: {
    loanPayment: number;
    storage: number;
    insurance: number;
    maintenance: number;
    totalMonthlyBudget: number;
    annualNonLoanCosts: number;
  };

  taxDeduction: {
    qualifies: boolean;
    marginalBracketPct: number;
    year1Interest: number;
    year1TaxSavings: number;
    lifetimeTaxSavings: number;
    effectiveAfterTaxAprPct: number;
  };

  resaleSnapshot: RvResaleSnapshot;
  firstPositiveEquityMonth: number | null;
  everUnderwater: boolean;
  termMatrix: RvTermComparisonRow[];
  yearlySchedule: RvScheduleYearRow[];
}

export const RV_TERM_OPTIONS: ReadonlyArray<number> = [60, 84, 120, 144, 180, 240];

export const RV_DEPRECIATION_PROFILES: Record<
  RvClassId,
  { year1Drop: number; annualDecay: number; floorPct: number }
> = {
  travelTrailer: { year1Drop: 0.22, annualDecay: 0.075, floorPct: 0.15 },
  classB: { year1Drop: 0.16, annualDecay: 0.055, floorPct: 0.25 },
  classC: { year1Drop: 0.20, annualDecay: 0.065, floorPct: 0.20 },
  classA: { year1Drop: 0.25, annualDecay: 0.075, floorPct: 0.18 },
};

export interface RvPresetConfig {
  id: 'usClassC' | 'travelTrailer' | 'classBVan' | 'classADiesel' | 'frCampingCar' | 'deWohnmobil' | 'esAutocaravana';
  currency: 'USD' | 'EUR';
  input: RvLoanInput;
}

export const RV_PRESETS: Record<RvPresetConfig['id'], RvPresetConfig> = {
  usClassC: {
    id: 'usClassC',
    currency: 'USD',
    input: {
      rvPrice: 75000,
      downPayment: 15000,
      tradeInValue: 0,
      tradeInPayoff: 0,
      salesTaxPct: 0,
      dealerFees: 0,
      includeTaxFeesInLoan: true,
      aprPct: 7.99,
      termMonths: 120,
      extraMonthlyPayment: 0,
      rvClass: 'classC',
      resaleExitYear: 5,
      monthlyStorage: 180,
      monthlyInsurance: 125,
      monthlyMaintenance: 95,
      qualifiesSecondHome: true,
      marginalTaxBracketPct: 22,
    },
  },
  travelTrailer: {
    id: 'travelTrailer',
    currency: 'USD',
    input: {
      rvPrice: 38000,
      downPayment: 7600,
      tradeInValue: 0,
      tradeInPayoff: 0,
      salesTaxPct: 0,
      dealerFees: 0,
      includeTaxFeesInLoan: true,
      aprPct: 7.49,
      termMonths: 120,
      extraMonthlyPayment: 0,
      rvClass: 'travelTrailer',
      resaleExitYear: 5,
      monthlyStorage: 120,
      monthlyInsurance: 75,
      monthlyMaintenance: 55,
      qualifiesSecondHome: true,
      marginalTaxBracketPct: 22,
    },
  },
  classBVan: {
    id: 'classBVan',
    currency: 'USD',
    input: {
      rvPrice: 115000,
      downPayment: 23000,
      tradeInValue: 0,
      tradeInPayoff: 0,
      salesTaxPct: 0,
      dealerFees: 0,
      includeTaxFeesInLoan: true,
      aprPct: 7.75,
      termMonths: 144,
      extraMonthlyPayment: 0,
      rvClass: 'classB',
      resaleExitYear: 5,
      monthlyStorage: 150,
      monthlyInsurance: 145,
      monthlyMaintenance: 110,
      qualifiesSecondHome: true,
      marginalTaxBracketPct: 24,
    },
  },
  classADiesel: {
    id: 'classADiesel',
    currency: 'USD',
    input: {
      rvPrice: 210000,
      downPayment: 42000,
      tradeInValue: 0,
      tradeInPayoff: 0,
      salesTaxPct: 0,
      dealerFees: 0,
      includeTaxFeesInLoan: true,
      aprPct: 8.25,
      termMonths: 240,
      extraMonthlyPayment: 0,
      rvClass: 'classA',
      resaleExitYear: 5,
      monthlyStorage: 280,
      monthlyInsurance: 220,
      monthlyMaintenance: 240,
      qualifiesSecondHome: true,
      marginalTaxBracketPct: 24,
    },
  },
  esAutocaravana: {
    id: 'esAutocaravana',
    currency: 'EUR',
    input: {
      rvPrice: 75000,
      downPayment: 15000,
      tradeInValue: 0,
      tradeInPayoff: 0,
      salesTaxPct: 0,
      dealerFees: 0,
      includeTaxFeesInLoan: true,
      aprPct: 6.9,
      termMonths: 120,
      extraMonthlyPayment: 0,
      rvClass: 'classC',
      resaleExitYear: 5,
      monthlyStorage: 100,
      monthlyInsurance: 85,
      monthlyMaintenance: 80,
      qualifiesSecondHome: false,
      marginalTaxBracketPct: 0,
    },
  },
  frCampingCar: {
    id: 'frCampingCar',
    currency: 'EUR',
    input: {
      rvPrice: 72000,
      downPayment: 5000,
      tradeInValue: 12000,
      tradeInPayoff: 0,
      salesTaxPct: 0,
      dealerFees: 0,
      includeTaxFeesInLoan: true,
      aprPct: 5.76,
      termMonths: 120,
      extraMonthlyPayment: 0,
      rvClass: 'classC',
      resaleExitYear: 5,
      monthlyStorage: 95,
      monthlyInsurance: 80,
      monthlyMaintenance: 75,
      qualifiesSecondHome: false,
      marginalTaxBracketPct: 0,
    },
  },
  deWohnmobil: {
    id: 'deWohnmobil',
    currency: 'EUR',
    input: {
      rvPrice: 78000,
      downPayment: 18000,
      tradeInValue: 0,
      tradeInPayoff: 0,
      salesTaxPct: 0,
      dealerFees: 0,
      includeTaxFeesInLoan: true,
      aprPct: 5.89,
      termMonths: 120,
      extraMonthlyPayment: 0,
      rvClass: 'classC',
      resaleExitYear: 5,
      monthlyStorage: 120,
      monthlyInsurance: 95,
      monthlyMaintenance: 90,
      qualifiesSecondHome: false,
      marginalTaxBracketPct: 0,
    },
  },
};

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(Math.max(v, min), max);
}

export function computeRvMonthlyPayment(principal: number, aprPct: number, termMonths: number): number {
  const P = Math.max(0, principal);
  const N = Math.max(1, Math.round(termMonths));
  const r = Math.max(0, aprPct) / 100 / 12;
  if (P <= 0) return 0;
  if (r === 0) return P / N;
  return (P * r) / (1 - Math.pow(1 + r, -N));
}

/**
 * Exact closed-form remaining loan balance after k monthly payments (CRD_k / Restschuld).
 */
export function computeRemainingBalanceAtMonth(
  principal: number,
  aprPct: number,
  termMonths: number,
  elapsedMonths: number
): number {
  const P = Math.max(0, principal);
  const N = Math.max(1, Math.round(termMonths));
  const k = clamp(Math.round(elapsedMonths), 0, N);
  if (P <= 0 || k >= N) return 0;
  if (k === 0) return P;
  const r = Math.max(0, aprPct) / 100 / 12;
  if (r === 0) return P * (1 - k / N);
  const powN = Math.pow(1 + r, N);
  const powK = Math.pow(1 + r, k);
  return Math.max(0, P * ((powN - powK) / (powN - 1)));
}

/**
 * Estimates RV market resale value at month m based on RV class depreciation curve.
 */
export function estimateRvMarketValue(
  initialPrice: number,
  month: number,
  rvClass: RvClassId = 'classC'
): number {
  if (initialPrice <= 0) return 0;
  if (month <= 0) return initialPrice;
  const profile = RV_DEPRECIATION_PROFILES[rvClass] ?? RV_DEPRECIATION_PROFILES.classC;
  const floorVal = initialPrice * profile.floorPct;

  if (month <= 12) {
    const val = initialPrice * (1 - profile.year1Drop * (month / 12));
    return Math.max(floorVal, val);
  }
  const yearsAfter1 = (month - 12) / 12;
  const val = initialPrice * (1 - profile.year1Drop) * Math.pow(1 - profile.annualDecay, yearsAfter1);
  return Math.max(floorVal, val);
}

/**
 * Core RV & Motorhome Loan, Negative-Equity Resale, Ownership Budget & Tax Deduction Engine.
 */
export function calculateRvLoan(input: RvLoanInput): RvLoanResult {
  const rvPrice = Math.max(0, Number.isFinite(input.rvPrice) ? input.rvPrice : 0);
  const downPayment = Math.max(0, Number.isFinite(input.downPayment) ? input.downPayment : 0);
  const tradeInValue = Math.max(0, Number.isFinite(input.tradeInValue ?? 0) ? (input.tradeInValue ?? 0) : 0);
  const tradeInPayoff = Math.max(0, Number.isFinite(input.tradeInPayoff ?? 0) ? (input.tradeInPayoff ?? 0) : 0);
  const tradeInReducesTax = input.tradeInReducesTax ?? true;
  const salesTaxPct = clamp(input.salesTaxPct ?? 0, 0, 25);
  const dealerFees = Math.max(0, Number.isFinite(input.dealerFees ?? 0) ? (input.dealerFees ?? 0) : 0);
  const includeTaxFeesInLoan = input.includeTaxFeesInLoan ?? true;
  const aprPct = clamp(input.aprPct, 0, 40);
  const termMonths = clamp(Math.round(input.termMonths), 12, 360);
  const extraMonthly = Math.max(0, Number.isFinite(input.extraMonthlyPayment ?? 0) ? (input.extraMonthlyPayment ?? 0) : 0);
  const rvClass: RvClassId = input.rvClass ?? 'classC';
  const totalYears = Math.ceil(termMonths / 12);
  const resaleExitYear = clamp(Math.round(input.resaleExitYear ?? 5), 1, totalYears);

  const taxableBase = tradeInReducesTax ? Math.max(0, rvPrice - tradeInValue) : rvPrice;
  const salesTaxAmount = taxableBase * (salesTaxPct / 100);
  const netTradeInEquity = tradeInValue - tradeInPayoff;
  const totalOutTheDoorPrice = rvPrice + salesTaxAmount + dealerFees;

  const baseToFinance = includeTaxFeesInLoan ? totalOutTheDoorPrice : rvPrice;
  const loanPrincipal = Math.max(0, baseToFinance - downPayment - netTradeInEquity);
  const upfrontCashRequired =
    downPayment + (includeTaxFeesInLoan ? 0 : salesTaxAmount + dealerFees);
  const downPaymentPct =
    rvPrice > 0 ? ((downPayment + Math.max(0, netTradeInEquity)) / rvPrice) * 100 : 0;
  const ltvPct = rvPrice > 0 ? (loanPrincipal / rvPrice) * 100 : 0;

  const r = aprPct / 100 / 12;
  const monthlyPayment = computeRvMonthlyPayment(loanPrincipal, aprPct, termMonths);
  const month1Interest = loanPrincipal * r;
  const month1Principal = Math.max(0, monthlyPayment - month1Interest);
  const month1InterestSharePct =
    monthlyPayment > 0 ? (month1Interest / monthlyPayment) * 100 : 0;

  const totalPayments = monthlyPayment * termMonths;
  const totalInterest = Math.max(0, totalPayments - loanPrincipal);
  const totalOwnershipPurchaseCost = totalPayments + upfrontCashRequired + Math.max(0, netTradeInEquity);
  const balanceAtYear5 = computeRemainingBalanceAtMonth(loanPrincipal, aprPct, termMonths, 60);

  // Month-by-month simulation (Standard & Extra Principal side-by-side)
  let stdBal = loanPrincipal;
  let extBal = loanPrincipal;
  let stdCumInt = 0;
  let extCumInt = 0;
  let extPayoffMonth = termMonths;
  let extPaidOff = loanPrincipal <= 0;
  let year1Interest = 0;

  const exitMonth = Math.min(termMonths, resaleExitYear * 12);
  let exitLoanBal = 0;
  let exitInterestPaid = 0;
  let exitPrincipalPaid = 0;

  let everUnderwater = false;
  let firstPositiveEquityMonth: number | null = loanPrincipal <= rvPrice ? 0 : null;
  let wasUnderwater = loanPrincipal > rvPrice;

  const yearlySchedule: RvScheduleYearRow[] = [];
  let yrPay = 0;
  let yrPrin = 0;
  let yrInt = 0;

  for (let m = 1; m <= termMonths; m++) {
    // Standard loan step
    const sInt = stdBal * r;
    const sPay = m === termMonths ? stdBal + sInt : Math.min(stdBal + sInt, monthlyPayment);
    const sPrin = Math.max(0, sPay - sInt);
    stdBal = Math.max(0, stdBal - sPrin);
    stdCumInt += sInt;

    if (m <= 12) year1Interest += sInt;

    yrPay += sPay;
    yrPrin += sPrin;
    yrInt += sInt;

    // Extra monthly principal step
    if (!extPaidOff && extBal > 1e-6) {
      const eInt = extBal * r;
      const targetPay = monthlyPayment + extraMonthly;
      const ePay = Math.min(extBal + eInt, targetPay);
      const ePrin = Math.max(0, ePay - eInt);
      extBal = Math.max(0, extBal - ePrin);
      extCumInt += eInt;
      if (extBal <= 1e-4) {
        extBal = 0;
        extPaidOff = true;
        extPayoffMonth = m;
      }
    }

    const estVal = estimateRvMarketValue(rvPrice, m, rvClass);
    const activeBal = extraMonthly > 0 ? extBal : stdBal;
    const underwaterNow = activeBal > estVal + 1;
    if (underwaterNow) {
      everUnderwater = true;
      wasUnderwater = true;
      firstPositiveEquityMonth = null;
    } else if (wasUnderwater && firstPositiveEquityMonth === null) {
      firstPositiveEquityMonth = m;
    }

    if (m === exitMonth) {
      exitLoanBal = stdBal;
      exitInterestPaid = stdCumInt;
      exitPrincipalPaid = Math.max(0, loanPrincipal - stdBal);
    }

    if (m % 12 === 0 || m === termMonths) {
      const yr = Math.ceil(m / 12);
      yearlySchedule.push({
        year: yr,
        monthEnd: m,
        annualPayment: yrPay,
        annualPrincipal: yrPrin,
        annualInterest: yrInt,
        endingBalance: stdBal,
        extraEndingBalance: extBal,
        estimatedRvValue: estVal,
        netEquity: estVal - stdBal,
        cumulativeInterest: stdCumInt,
        isUnderwater: stdBal > estVal + 1,
      });
      yrPay = 0;
      yrPrin = 0;
      yrInt = 0;
    }
  }

  const exitEstVal = estimateRvMarketValue(rvPrice, exitMonth, rvClass);
  const resaleSnapshot: RvResaleSnapshot = {
    exitYear: resaleExitYear,
    exitMonth,
    loanBalanceAtExit: exitLoanBal,
    estimatedValueAtExit: exitEstVal,
    netEquityAtExit: exitEstVal - exitLoanBal,
    interestPaidByExit: exitInterestPaid,
    principalPaidByExit: exitPrincipalPaid,
    isUnderwaterAtExit: exitLoanBal > exitEstVal + 1,
  };

  // True Monthly Ownership Budget
  const storage = Math.max(0, input.monthlyStorage ?? 0);
  const insurance = Math.max(0, input.monthlyInsurance ?? 0);
  const maintenance = Math.max(0, input.monthlyMaintenance ?? 0);
  const effectiveMonthlyLoan = monthlyPayment + extraMonthly;
  const totalMonthlyBudget = effectiveMonthlyLoan + storage + insurance + maintenance;
  const annualNonLoanCosts = (storage + insurance + maintenance) * 12;

  // IRS Pub 936 Second-Home Mortgage Interest Deduction Estimator (cap $750k principal)
  const qualifies = Boolean(input.qualifiesSecondHome) && loanPrincipal > 0;
  const marginalBracketPct = clamp(input.marginalTaxBracketPct ?? 0, 0, 50);
  const deductibleRatio = loanPrincipal > 750000 ? 750000 / loanPrincipal : 1;
  const year1TaxSavings = qualifies
    ? year1Interest * deductibleRatio * (marginalBracketPct / 100)
    : 0;
  const lifetimeTaxSavings = qualifies
    ? (extraMonthly > 0 ? extCumInt : totalInterest) * deductibleRatio * (marginalBracketPct / 100)
    : 0;
  const effectiveAfterTaxAprPct = qualifies
    ? aprPct * (1 - (marginalBracketPct / 100) * deductibleRatio)
    : aprPct;

  // 6-Term Comparison Matrix (60 -> 240 months)
  const term120Interest = Math.max(
    0,
    computeRvMonthlyPayment(loanPrincipal, aprPct, 120) * 120 - loanPrincipal
  );
  const termMatrix: RvTermComparisonRow[] = RV_TERM_OPTIONS.map((tMo) => {
    const pmt = computeRvMonthlyPayment(loanPrincipal, aprPct, tMo);
    const totPay = pmt * tMo;
    const totInt = Math.max(0, totPay - loanPrincipal);
    const m1Share = pmt > 0 ? ((loanPrincipal * r) / pmt) * 100 : 0;
    const bal5 = computeRemainingBalanceAtMonth(loanPrincipal, aprPct, tMo, 60);
    return {
      termMonths: tMo,
      years: tMo / 12,
      monthlyPayment: pmt,
      month1InterestSharePct: m1Share,
      balanceAtYear5: bal5,
      totalInterest: totInt,
      totalPayments: totPay,
      deltaInterestVs120: totInt - term120Interest,
    };
  });

  return {
    rvPrice,
    salesTaxAmount,
    dealerFees,
    totalOutTheDoorPrice,
    netTradeInEquity,
    loanPrincipal,
    upfrontCashRequired,
    downPaymentPct,
    ltvPct,
    termMonths,
    aprPct,
    monthlyPayment,
    month1Interest,
    month1Principal,
    month1InterestSharePct,
    totalPayments,
    totalInterest,
    totalOwnershipPurchaseCost,
    balanceAtYear5,
    extraPayoff: {
      enabled: extraMonthly > 0 && loanPrincipal > 0,
      extraMonthly,
      effectiveMonthlyPayment: effectiveMonthlyLoan,
      payoffMonths: extraMonthly > 0 ? extPayoffMonth : termMonths,
      monthsSaved: extraMonthly > 0 ? Math.max(0, termMonths - extPayoffMonth) : 0,
      totalInterest: extraMonthly > 0 ? extCumInt : totalInterest,
      interestSaved: extraMonthly > 0 ? Math.max(0, totalInterest - extCumInt) : 0,
    },
    ownershipBudget: {
      loanPayment: effectiveMonthlyLoan,
      storage,
      insurance,
      maintenance,
      totalMonthlyBudget,
      annualNonLoanCosts,
    },
    taxDeduction: {
      qualifies,
      marginalBracketPct,
      year1Interest,
      year1TaxSavings,
      lifetimeTaxSavings,
      effectiveAfterTaxAprPct,
    },
    resaleSnapshot,
    firstPositiveEquityMonth,
    everUnderwater,
    termMatrix,
    yearlySchedule,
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
 * UTF-8 BOM Excel-compatible CSV export of RV loan summary, 6-term comparison matrix,
 * and year-by-year amortization & resale equity schedule.
 */
export function buildRvLoanCsv(result: RvLoanResult, currencyCode: string): string {
  const lines: string[] = [];
  const pushRow = (cols: Array<string | number>) => lines.push(cols.map(escapeCsvCell).join(','));

  pushRow(['NexusCalculator RV Loan & Equity Report', currencyCode, `${result.termMonths} Months`]);
  pushRow([]);
  pushRow(['Metric', 'Value']);
  pushRow(['RV Purchase Price', result.rvPrice.toFixed(2)]);
  pushRow(['Loan Principal Financed', result.loanPrincipal.toFixed(2)]);
  pushRow(['Down Payment / Equity (%)', `${result.downPaymentPct.toFixed(1)}%`]);
  pushRow(['APR (%)', `${result.aprPct.toFixed(2)}%`]);
  pushRow(['Monthly Loan Payment (P&I)', result.monthlyPayment.toFixed(2)]);
  pushRow(['Month 1 Interest Share (%)', `${result.month1InterestSharePct.toFixed(1)}%`]);
  pushRow(['Total Interest Paid', result.totalInterest.toFixed(2)]);
  pushRow(['5-Year Remaining Balance (Month 60)', result.balanceAtYear5.toFixed(2)]);
  pushRow(['Total Monthly RV Ownership Budget', result.ownershipBudget.totalMonthlyBudget.toFixed(2)]);
  if (result.extraPayoff.enabled) {
    pushRow(['Extra Monthly Principal', result.extraPayoff.extraMonthly.toFixed(2)]);
    pushRow(['Accelerated Payoff (Months)', result.extraPayoff.payoffMonths]);
    pushRow(['Interest Saved via Extra Principal', result.extraPayoff.interestSaved.toFixed(2)]);
  }

  pushRow([]);
  pushRow(['Term Comparison (Months)', 'Years', 'Monthly Payment', 'Mo 1 Interest (%)', '5-Yr Balance', 'Total Interest', 'Total Payments']);
  for (const row of result.termMatrix) {
    pushRow([
      row.termMonths,
      row.years,
      row.monthlyPayment.toFixed(2),
      row.month1InterestSharePct.toFixed(1),
      row.balanceAtYear5.toFixed(2),
      row.totalInterest.toFixed(2),
      row.totalPayments.toFixed(2),
    ]);
  }

  pushRow([]);
  pushRow(['Year', 'Annual Payments', 'Principal Paid', 'Interest Paid', 'Ending Balance', 'Estimated RV Value', 'Net Equity', 'Status']);
  for (const row of result.yearlySchedule) {
    pushRow([
      row.year,
      row.annualPayment.toFixed(2),
      row.annualPrincipal.toFixed(2),
      row.annualInterest.toFixed(2),
      row.endingBalance.toFixed(2),
      row.estimatedRvValue.toFixed(2),
      row.netEquity.toFixed(2),
      row.isUnderwater ? 'Underwater' : 'Positive Equity',
    ]);
  }

  return '\uFEFF' + lines.join('\r\n');
}
