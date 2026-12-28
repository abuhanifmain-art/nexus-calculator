// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 Cash Back vs. Low-Interest Auto Financing Engine
// Zero DOM / Zero React — models pre- vs. post-rebate sales tax laws
// (CA/FL vs. TX/NY), trade-in tax credit, dealer fees, Cash Back vs.
// Low-APR vs. Cash-Back + Month-3 Credit Union Refinance hybrid, early
// payoff crossover month, breakeven rebate & breakeven APR solvers,
// 36/48/60/72-month sensitivity matrix, and RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type AutoCurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD';
export type CashBackPresetId = 'us_taxed' | 'us_deducted' | 'short_term' | 'eu_eur';
export type CashBackTab = 'verdict' | 'crossover' | 'matrix' | 'schedule';

export const AUTO_CURRENCIES: Record<AutoCurrencyCode, { code: AutoCurrencyCode; symbol: string }> = {
  USD: { code: 'USD', symbol: '$' },
  EUR: { code: 'EUR', symbol: '€' },
  GBP: { code: 'GBP', symbol: '£' },
  CAD: { code: 'CAD', symbol: 'CA$' },
};

export interface CashBackVsLowInterestInput {
  currency: AutoCurrencyCode;
  vehiclePrice: number;
  cashBackAmount: number;
  standardAprPct: number;
  lowAprPct: number;
  loanTermMonths: number;
  downPayment: number;
  tradeInValue: number;
  tradeInPayoff: number;
  salesTaxPct: number;
  taxRebateBeforeDeduction: boolean;
  tradeInReducesTax: boolean;
  dealerFees: number;
  rollTaxAndFeesInLoan: boolean;
  refiAprPct: number;
  refiAfterMonths: number;
}

export const CASHBACK_PRESETS: Record<CashBackPresetId, { id: CashBackPresetId; input: CashBackVsLowInterestInput }> = {
  us_taxed: {
    id: 'us_taxed',
    input: {
      currency: 'USD',
      vehiclePrice: 42000,
      cashBackAmount: 3500,
      standardAprPct: 6.49,
      lowAprPct: 1.9,
      loanTermMonths: 60,
      downPayment: 4000,
      tradeInValue: 6000,
      tradeInPayoff: 0,
      salesTaxPct: 7.5,
      taxRebateBeforeDeduction: true,
      tradeInReducesTax: false,
      dealerFees: 650,
      rollTaxAndFeesInLoan: true,
      refiAprPct: 5.25,
      refiAfterMonths: 3,
    },
  },
  us_deducted: {
    id: 'us_deducted',
    input: {
      currency: 'USD',
      vehiclePrice: 42000,
      cashBackAmount: 3500,
      standardAprPct: 6.49,
      lowAprPct: 1.9,
      loanTermMonths: 60,
      downPayment: 4000,
      tradeInValue: 6000,
      tradeInPayoff: 0,
      salesTaxPct: 6.25,
      taxRebateBeforeDeduction: false,
      tradeInReducesTax: true,
      dealerFees: 650,
      rollTaxAndFeesInLoan: true,
      refiAprPct: 5.25,
      refiAfterMonths: 3,
    },
  },
  short_term: {
    id: 'short_term',
    input: {
      currency: 'USD',
      vehiclePrice: 38000,
      cashBackAmount: 3000,
      standardAprPct: 6.25,
      lowAprPct: 0.9,
      loanTermMonths: 36,
      downPayment: 8000,
      tradeInValue: 5000,
      tradeInPayoff: 0,
      salesTaxPct: 6.5,
      taxRebateBeforeDeduction: false,
      tradeInReducesTax: true,
      dealerFees: 500,
      rollTaxAndFeesInLoan: true,
      refiAprPct: 5.25,
      refiAfterMonths: 3,
    },
  },
  eu_eur: {
    id: 'eu_eur',
    input: {
      currency: 'EUR',
      vehiclePrice: 36000,
      cashBackAmount: 3000,
      standardAprPct: 5.9,
      lowAprPct: 0.9,
      loanTermMonths: 48,
      downPayment: 5000,
      tradeInValue: 4000,
      tradeInPayoff: 0,
      salesTaxPct: 0,
      taxRebateBeforeDeduction: false,
      tradeInReducesTax: true,
      dealerFees: 450,
      rollTaxAndFeesInLoan: true,
      refiAprPct: 4.75,
      refiAfterMonths: 3,
    },
  },
};

export interface LoanOptionSummary {
  salesTax: number;
  upfrontCash: number;
  loanAmount: number;
  monthlyPayment: number;
  totalLoanPayments: number;
  totalInterest: number;
  totalOutOfPocket: number;
}

export interface RefiHybridSummary {
  refiMonth: number;
  balanceAtRefi: number;
  monthlyAfterRefi: number;
  totalInterest: number;
  totalOutOfPocket: number;
  savingsVsCashBack: number;
  savingsVsLowApr: number;
}

export interface MonthlyCompareRow {
  month: number;
  cbBalance: number;
  cbNetCost: number;
  liBalance: number;
  liNetCost: number;
  diffLiMinusCb: number; // positive = Cash Back cheaper if paid off at month m
}

export interface TermMatrixRow {
  termMonths: number;
  cbMonthly: number;
  liMonthly: number;
  cbTotalOutOfPocket: number;
  liTotalOutOfPocket: number;
  winner: 'cashback' | 'low_apr' | 'tie';
  savings: number;
}

export interface CashBackVsLowInterestResult {
  winner: 'cashback' | 'low_apr' | 'tie';
  savings: number;
  monthlyPaymentDiff: number; // liMonthly - cbMonthly
  taxSavingsFromRebate: number;
  cashBack: LoanOptionSummary;
  lowApr: LoanOptionSummary;
  refiHybrid: RefiHybridSummary;
  breakevenRebate: number;
  breakevenStandardAprPct: number;
  crossoverMonth: number | null; // first month where lowApr net payoff cost <= cashBack net payoff cost
  termMatrix: TermMatrixRow[];
  schedule: MonthlyCompareRow[];
}

function clamp(n: number, lo: number, hi: number): number {
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

function sanitizeInput(raw: CashBackVsLowInterestInput): CashBackVsLowInterestInput {
  return {
    currency: raw.currency || 'USD',
    vehiclePrice: clamp(raw.vehiclePrice, 1000, 1_000_000),
    cashBackAmount: clamp(raw.cashBackAmount, 0, 500_000),
    standardAprPct: clamp(raw.standardAprPct, 0, 35),
    lowAprPct: clamp(raw.lowAprPct, 0, 25),
    loanTermMonths: Math.round(clamp(raw.loanTermMonths, 12, 96)),
    downPayment: clamp(raw.downPayment, 0, 500_000),
    tradeInValue: clamp(raw.tradeInValue, 0, 500_000),
    tradeInPayoff: clamp(raw.tradeInPayoff, 0, 500_000),
    salesTaxPct: clamp(raw.salesTaxPct, 0, 25),
    taxRebateBeforeDeduction: Boolean(raw.taxRebateBeforeDeduction),
    tradeInReducesTax: Boolean(raw.tradeInReducesTax),
    dealerFees: clamp(raw.dealerFees, 0, 25_000),
    rollTaxAndFeesInLoan: Boolean(raw.rollTaxAndFeesInLoan),
    refiAprPct: clamp(raw.refiAprPct, 0, 25),
    refiAfterMonths: Math.round(clamp(raw.refiAfterMonths, 1, 24)),
  };
}

function monthlyPmt(principal: number, aprPct: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (aprPct <= 0) return principal / months;
  const r = aprPct / 100 / 12;
  const factor = Math.pow(1 + r, months);
  return (principal * r * factor) / (factor - 1);
}

function evalPair(inp: CashBackVsLowInterestInput): {
  cb: LoanOptionSummary;
  li: LoanOptionSummary;
  taxSavingsFromRebate: number;
} {
  const netTradeEquity = inp.tradeInValue - inp.tradeInPayoff;
  const tradeTaxCredit = inp.tradeInReducesTax ? inp.tradeInValue : 0;

  // Low-APR option
  const liTaxableBase = Math.max(0, inp.vehiclePrice - tradeTaxCredit);
  const liSalesTax = liTaxableBase * (inp.salesTaxPct / 100);
  const liFinancedExtras = inp.rollTaxAndFeesInLoan ? liSalesTax + inp.dealerFees : 0;
  const liUpfrontCash = inp.downPayment + (inp.rollTaxAndFeesInLoan ? 0 : liSalesTax + inp.dealerFees);
  const liLoanAmount = Math.max(0, inp.vehiclePrice - inp.downPayment - netTradeEquity + liFinancedExtras);
  const liMonthly = monthlyPmt(liLoanAmount, inp.lowAprPct, inp.loanTermMonths);
  const liTotalPayments = liMonthly * inp.loanTermMonths;
  const liTotalInterest = Math.max(0, liTotalPayments - liLoanAmount);
  const liTotalOutOfPocket = liUpfrontCash + liTotalPayments;

  // Cash-Back option
  const rebateTaxDeduction = inp.taxRebateBeforeDeduction ? 0 : inp.cashBackAmount;
  const cbTaxableBase = Math.max(0, inp.vehiclePrice - rebateTaxDeduction - tradeTaxCredit);
  const cbSalesTax = cbTaxableBase * (inp.salesTaxPct / 100);
  const cbFinancedExtras = inp.rollTaxAndFeesInLoan ? cbSalesTax + inp.dealerFees : 0;
  const cbUpfrontCash = inp.downPayment + (inp.rollTaxAndFeesInLoan ? 0 : cbSalesTax + inp.dealerFees);
  const cbLoanAmount = Math.max(
    0,
    inp.vehiclePrice - inp.cashBackAmount - inp.downPayment - netTradeEquity + cbFinancedExtras
  );
  const cbMonthly = monthlyPmt(cbLoanAmount, inp.standardAprPct, inp.loanTermMonths);
  const cbTotalPayments = cbMonthly * inp.loanTermMonths;
  const cbTotalInterest = Math.max(0, cbTotalPayments - cbLoanAmount);
  const cbTotalOutOfPocket = cbUpfrontCash + cbTotalPayments;

  return {
    cb: {
      salesTax: cbSalesTax,
      upfrontCash: cbUpfrontCash,
      loanAmount: cbLoanAmount,
      monthlyPayment: cbMonthly,
      totalLoanPayments: cbTotalPayments,
      totalInterest: cbTotalInterest,
      totalOutOfPocket: cbTotalOutOfPocket,
    },
    li: {
      salesTax: liSalesTax,
      upfrontCash: liUpfrontCash,
      loanAmount: liLoanAmount,
      monthlyPayment: liMonthly,
      totalLoanPayments: liTotalPayments,
      totalInterest: liTotalInterest,
      totalOutOfPocket: liTotalOutOfPocket,
    },
    taxSavingsFromRebate: Math.max(0, liSalesTax - cbSalesTax),
  };
}

function solveBreakevenRebate(inp: CashBackVsLowInterestInput, targetLiTotal: number): number {
  let lo = 0;
  let hi = inp.vehiclePrice;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const { cb } = evalPair({ ...inp, cashBackAmount: mid });
    if (cb.totalOutOfPocket > targetLiTotal) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

function solveBreakevenStandardApr(inp: CashBackVsLowInterestInput, targetLiTotal: number): number {
  let lo = 0;
  let hi = 35;
  // If even at 0% standard APR Cash Back is still higher (e.g., cashBack = 0 and lowApr = 0), return lowApr
  const atZero = evalPair({ ...inp, standardAprPct: 0 }).cb.totalOutOfPocket;
  if (atZero > targetLiTotal) return 0;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const { cb } = evalPair({ ...inp, standardAprPct: mid });
    if (cb.totalOutOfPocket < targetLiTotal) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

export function calculateCashBackVsLowInterest(raw: CashBackVsLowInterestInput): CashBackVsLowInterestResult {
  const inp = sanitizeInput(raw);
  const { cb, li, taxSavingsFromRebate } = evalPair(inp);

  const diff = li.totalOutOfPocket - cb.totalOutOfPocket;
  const winner: 'cashback' | 'low_apr' | 'tie' =
    Math.abs(diff) < 1 ? 'tie' : diff > 0 ? 'cashback' : 'low_apr';
  const savings = Math.abs(diff);

  // Month-by-month early payoff / crossover simulation
  const rCb = inp.standardAprPct / 100 / 12;
  const rLi = inp.lowAprPct / 100 / 12;
  let cbBal = cb.loanAmount;
  let liBal = li.loanAmount;
  let crossoverMonth: number | null = null;

  const schedule: MonthlyCompareRow[] = [
    {
      month: 0,
      cbBalance: cbBal,
      cbNetCost: cb.upfrontCash + cbBal,
      liBalance: liBal,
      liNetCost: li.upfrontCash + liBal,
      diffLiMinusCb: li.upfrontCash + liBal - (cb.upfrontCash + cbBal),
    },
  ];

  const refiMonth = Math.min(inp.refiAfterMonths, Math.max(1, inp.loanTermMonths - 1));
  let balanceAtRefi = cbBal;

  for (let m = 1; m <= inp.loanTermMonths; m++) {
    const cbInt = cbBal * rCb;
    const cbPrinc = Math.min(cbBal, Math.max(0, cb.monthlyPayment - cbInt));
    cbBal = Math.max(0, cbBal - cbPrinc);

    const liInt = liBal * rLi;
    const liPrinc = Math.min(liBal, Math.max(0, li.monthlyPayment - liInt));
    liBal = Math.max(0, liBal - liPrinc);

    if (m === refiMonth) {
      balanceAtRefi = cbBal;
    }

    const cbNetCost = cb.upfrontCash + cb.monthlyPayment * m + cbBal;
    const liNetCost = li.upfrontCash + li.monthlyPayment * m + liBal;
    const diffAtM = liNetCost - cbNetCost;

    if (crossoverMonth === null && diffAtM <= 0 && inp.cashBackAmount > 0) {
      crossoverMonth = m;
    }

    schedule.push({
      month: m,
      cbBalance: cbBal,
      cbNetCost,
      liBalance: liBal,
      liNetCost,
      diffLiMinusCb: diffAtM,
    });
  }

  // Option 3: Cash Back + Month-M Credit Union Refinance
  const remMonths = Math.max(1, inp.loanTermMonths - refiMonth);
  const monthlyAfterRefi = monthlyPmt(balanceAtRefi, inp.refiAprPct, remMonths);
  const refiTotalLoanPayments = cb.monthlyPayment * refiMonth + monthlyAfterRefi * remMonths;
  const refiTotalInterest = Math.max(0, refiTotalLoanPayments - cb.loanAmount);
  const refiTotalOutOfPocket = cb.upfrontCash + refiTotalLoanPayments;

  const refiHybrid: RefiHybridSummary = {
    refiMonth,
    balanceAtRefi,
    monthlyAfterRefi,
    totalInterest: refiTotalInterest,
    totalOutOfPocket: refiTotalOutOfPocket,
    savingsVsCashBack: cb.totalOutOfPocket - refiTotalOutOfPocket,
    savingsVsLowApr: li.totalOutOfPocket - refiTotalOutOfPocket,
  };

  // Breakeven solvers
  const breakevenRebate = solveBreakevenRebate(inp, li.totalOutOfPocket);
  const breakevenStandardAprPct = solveBreakevenStandardApr(inp, li.totalOutOfPocket);

  // Term Sensitivity Matrix (36 / 48 / 60 / 72 months)
  const termMatrix: TermMatrixRow[] = [36, 48, 60, 72].map((termMonths) => {
    const pair = evalPair({ ...inp, loanTermMonths: termMonths });
    const d = pair.li.totalOutOfPocket - pair.cb.totalOutOfPocket;
    return {
      termMonths,
      cbMonthly: pair.cb.monthlyPayment,
      liMonthly: pair.li.monthlyPayment,
      cbTotalOutOfPocket: pair.cb.totalOutOfPocket,
      liTotalOutOfPocket: pair.li.totalOutOfPocket,
      winner: Math.abs(d) < 1 ? 'tie' : d > 0 ? 'cashback' : 'low_apr',
      savings: Math.abs(d),
    };
  });

  return {
    winner,
    savings,
    monthlyPaymentDiff: li.monthlyPayment - cb.monthlyPayment,
    taxSavingsFromRebate,
    cashBack: cb,
    lowApr: li,
    refiHybrid,
    breakevenRebate,
    breakevenStandardAprPct,
    crossoverMonth,
    termMatrix,
    schedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportCashBackCsv(
  result: CashBackVsLowInterestResult,
  headers: [string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.month,
        Math.round(row.cbBalance),
        Math.round(row.cbNetCost),
        Math.round(row.liBalance),
        Math.round(row.liNetCost),
        Math.round(row.diffLiMinusCb),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
