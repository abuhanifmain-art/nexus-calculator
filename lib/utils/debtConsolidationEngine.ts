export type FeeMode = 'financed' | 'upfront';

export interface DebtItemInput {
  id: string;
  name: string;
  balance: number;
  aprPct: number;
  monthlyPayment: number;
}

export interface DebtConsolidationInput {
  debts: DebtItemInput[];
  newAprPct: number;
  newTermMonths: number;
  originationFeePct: number;
  flatFeeAmount?: number;
  feeMode: FeeMode;
}

export interface SingleDebtAnalysis {
  id: string;
  name: string;
  balance: number;
  aprPct: number;
  monthlyPayment: number;
  month1Interest: number;
  isNegativeAmortization: boolean;
  minAmortizingPayment: number;
  monthsExact: number; // Infinity if negative amortization
  monthsCeil: number;
  totalPaid: number; // Infinity if negative amortization
  totalInterest: number; // Infinity if negative amortization
  shouldExcludeLowerApr: boolean;
}

export interface TermScenarioRow {
  termMonths: number;
  monthlyPayment: number;
  monthlySavings: number;
  totalRepayment: number;
  totalFinancingCost: number;
  netSavings: number;
  trueAprPct: number;
  effectiveTaegPct: number;
  isViable: boolean;
  isStretchTrap: boolean;
}

export interface BalanceCurvePoint {
  month: number;
  currentRemaining: number;
  consolidatedRemaining: number;
  consolidatedPayment: number;
  consolidatedInterest: number;
  consolidatedPrincipal: number;
}

export interface DebtConsolidationResult {
  debtAnalyses: SingleDebtAnalysis[];
  activeDebtCount: number;
  totalCurrentBalance: number;
  weightedAvgAprPct: number;
  currentTotalMonthly: number;
  currentMonth1Interest: number;
  currentLongestMonths: number; // Infinity if any debt has negative amortization
  currentTotalInterest: number; // Finite sum across amortizing debts
  currentTotalCost: number;
  hasNegativeAmortization: boolean;
  negativeAmortizationIds: string[];
  lowerAprDebtIds: string[];

  originationFeeAmount: number;
  flatFeeAmount: number;
  totalFees: number;
  newLoanPrincipal: number;
  newTermMonths: number;
  newAprPct: number;
  newMonthlyPayment: number;
  newMonth1Interest: number;
  newTotalRepayment: number; // Payments + upfront cash fees
  newTotalInterestOnly: number;
  newTotalFinancingCost: number; // Total cost above original debt principal (interest + all fees)
  trueAprPct: number; // US nominal APR including fees
  effectiveTaegPct: number; // EU effective compounded TAEG including fees

  monthlySavings: number;
  netTotalSavings: number;
  monthsSaved: number; // Positive = debt-free sooner
  breakEvenMonths: number | null;
  isViable: boolean;
  isStretchTrap: boolean;

  accelerated: {
    enabled: boolean;
    monthlyBudget: number;
    monthsToPayoff: number;
    totalInterestOnly: number;
    totalFinancingCost: number;
    extraInterestSavedVsStandard: number;
    monthsSavedVsStandard: number;
    totalNetSavingsVsCurrent: number;
  };

  termMatrix: TermScenarioRow[];
  balanceCurve: BalanceCurvePoint[];
}

export const STRETCH_MATRIX_TERMS: ReadonlyArray<number> = [24, 36, 48, 60, 72, 84];

export interface ConsolidationPreset {
  id: 'usCards' | 'esReunificacion' | 'frRachat' | 'deUmschuldung';
  currency: 'USD' | 'EUR';
  debts: DebtItemInput[];
  newAprPct: number;
  newTermMonths: number;
  originationFeePct: number;
  flatFeeAmount: number;
  feeMode: FeeMode;
}

export const CONSOLIDATION_PRESETS: Record<ConsolidationPreset['id'], ConsolidationPreset> = {
  usCards: {
    id: 'usCards',
    currency: 'USD',
    debts: [
      { id: 'd1', name: 'Credit Card A', balance: 5000, aprPct: 24.0, monthlyPayment: 150 },
      { id: 'd2', name: 'Credit Card B', balance: 3000, aprPct: 21.0, monthlyPayment: 100 },
      { id: 'd3', name: 'Store Card C', balance: 2000, aprPct: 26.0, monthlyPayment: 80 },
    ],
    newAprPct: 10.0,
    newTermMonths: 36,
    originationFeePct: 0,
    flatFeeAmount: 0,
    feeMode: 'financed',
  },
  esReunificacion: {
    id: 'esReunificacion',
    currency: 'EUR',
    debts: [
      { id: 'd1', name: 'Tarjeta Bancaria', balance: 7500, aprPct: 24.0, monthlyPayment: 244.51375 },
      { id: 'd2', name: 'Tarjeta Departamental', balance: 4500, aprPct: 28.8, monthlyPayment: 158.9 },
      { id: 'd3', name: 'Préstamo Personal', balance: 8000, aprPct: 18.0, monthlyPayment: 235.0 },
    ],
    newAprPct: 10.8,
    newTermMonths: 48,
    originationFeePct: 1.5,
    flatFeeAmount: 0,
    feeMode: 'upfront',
  },
  frRachat: {
    id: 'frRachat',
    currency: 'EUR',
    debts: [
      { id: 'd1', name: 'Crédit renouvelable', balance: 6000, aprPct: 19.8, monthlyPayment: 190 },
      { id: 'd2', name: 'Prêt personnel', balance: 11000, aprPct: 11.4, monthlyPayment: 320 },
      { id: 'd3', name: 'Crédit auto résiduel', balance: 7000, aprPct: 8.4, monthlyPayment: 240 },
    ],
    newAprPct: 6.9,
    newTermMonths: 48,
    originationFeePct: 1.5,
    flatFeeAmount: 0,
    feeMode: 'financed',
  },
  deUmschuldung: {
    id: 'deUmschuldung',
    currency: 'EUR',
    debts: [
      { id: 'd1', name: 'Kreditkarte', balance: 5500, aprPct: 18.9, monthlyPayment: 200 },
      { id: 'd2', name: 'Dispokredit', balance: 4000, aprPct: 11.8, monthlyPayment: 160 },
      { id: 'd3', name: 'Ratenkredit', balance: 13000, aprPct: 8.4, monthlyPayment: 409.7758 },
    ],
    newAprPct: 5.95,
    newTermMonths: 36,
    originationFeePct: 0,
    flatFeeAmount: 130,
    feeMode: 'financed',
  },
};

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(Math.max(v, min), max);
}

/**
 * Standard fixed-rate amortizing monthly payment.
 */
export function computeMonthlyPayment(principal: number, aprPct: number, termMonths: number): number {
  const P = Math.max(0, principal);
  const N = Math.max(1, Math.round(termMonths));
  const r = Math.max(0, aprPct) / 100 / 12;
  if (P <= 0) return 0;
  if (r === 0) return P / N;
  return (P * r) / (1 - Math.pow(1 + r, -N));
}

/**
 * Solves for exact monthly effective IRR via 60-iteration bisection given net proceeds
 * received today and fixed monthly payment over N months.
 */
export function solveTrueApr(
  netProceeds: number,
  monthlyPayment: number,
  termMonths: number
): { nominalAprPct: number; effectiveTaegPct: number } {
  if (netProceeds <= 0 || monthlyPayment <= 0 || termMonths <= 0) {
    return { nominalAprPct: 0, effectiveTaegPct: 0 };
  }
  const totalPaid = monthlyPayment * termMonths;
  if (totalPaid <= netProceeds + 1e-9) {
    return { nominalAprPct: 0, effectiveTaegPct: 0 };
  }

  let lo = 0;
  let hi = 1.0; // 100%/mo upper bound
  for (let iter = 0; iter < 64; iter++) {
    const mid = (lo + hi) / 2;
    const pv = mid === 0 ? monthlyPayment * termMonths : monthlyPayment * ((1 - Math.pow(1 + mid, -termMonths)) / mid);
    if (pv > netProceeds) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const rMonthly = (lo + hi) / 2;
  return {
    nominalAprPct: rMonthly * 12 * 100,
    effectiveTaegPct: (Math.pow(1 + rMonthly, 12) - 1) * 100,
  };
}

/**
 * Analyzes an individual existing debt using exact closed-form payoff math,
 * explicitly detecting negative amortization rather than returning $0 interest.
 */
export function analyzeSingleDebt(debt: DebtItemInput, proposedNewAprPct: number): SingleDebtAnalysis {
  const balance = Math.max(0, Number.isFinite(debt.balance) ? debt.balance : 0);
  const aprPct = clamp(debt.aprPct, 0, 100);
  const monthlyPayment = Math.max(0, Number.isFinite(debt.monthlyPayment) ? debt.monthlyPayment : 0);
  const r = aprPct / 100 / 12;
  const month1Interest = balance * r;

  if (balance <= 0) {
    return {
      id: debt.id,
      name: debt.name,
      balance: 0,
      aprPct,
      monthlyPayment,
      month1Interest: 0,
      isNegativeAmortization: false,
      minAmortizingPayment: 0,
      monthsExact: 0,
      monthsCeil: 0,
      totalPaid: 0,
      totalInterest: 0,
      shouldExcludeLowerApr: false,
    };
  }

  const isNegAmort = monthlyPayment <= 0 || (r > 0 && monthlyPayment <= month1Interest + 1e-9);
  const minAmortizingPayment = Math.ceil(month1Interest + Math.max(1, balance * 0.005));

  if (isNegAmort) {
    return {
      id: debt.id,
      name: debt.name,
      balance,
      aprPct,
      monthlyPayment,
      month1Interest,
      isNegativeAmortization: true,
      minAmortizingPayment,
      monthsExact: Infinity,
      monthsCeil: Infinity,
      totalPaid: Infinity,
      totalInterest: Infinity,
      shouldExcludeLowerApr: aprPct < proposedNewAprPct,
    };
  }

  const monthsExact =
    r === 0 ? balance / monthlyPayment : -Math.log(1 - (balance * r) / monthlyPayment) / Math.log(1 + r);
  const totalPaid = monthlyPayment * monthsExact;
  const totalInterest = Math.max(0, totalPaid - balance);

  return {
    id: debt.id,
    name: debt.name,
    balance,
    aprPct,
    monthlyPayment,
    month1Interest,
    isNegativeAmortization: false,
    minAmortizingPayment,
    monthsExact,
    monthsCeil: Math.ceil(monthsExact),
    totalPaid,
    totalInterest,
    shouldExcludeLowerApr: aprPct < proposedNewAprPct - 1e-9,
  };
}

function evaluateLoanTerm(
  totalBalance: number,
  currentTotalMonthly: number,
  currentTotalCost: number,
  hasNegativeAmortization: boolean,
  newAprPct: number,
  termMonths: number,
  originationFeePct: number,
  flatFeeAmount: number,
  feeMode: FeeMode
): TermScenarioRow {
  const N = clamp(Math.round(termMonths), 1, 360);
  const origFee = totalBalance * (clamp(originationFeePct, 0, 25) / 100);
  const flatFee = Math.max(0, flatFeeAmount);
  const totalFees = origFee + flatFee;

  const principal = feeMode === 'financed' ? totalBalance + totalFees : totalBalance;
  const monthlyPayment = computeMonthlyPayment(principal, newAprPct, N);
  const upfrontCashFee = feeMode === 'upfront' ? totalFees : 0;
  const totalRepayment = monthlyPayment * N + upfrontCashFee;
  const totalFinancingCost = Math.max(0, totalRepayment - totalBalance);

  // Economic net cash received by borrower at t=0
  const netProceeds = Math.max(0, totalBalance - upfrontCashFee);
  const { nominalAprPct, effectiveTaegPct } = solveTrueApr(netProceeds, monthlyPayment, N);

  const monthlySavings = currentTotalMonthly - monthlyPayment;
  const netSavings = hasNegativeAmortization ? Infinity : currentTotalCost - totalRepayment;
  const isViable = totalBalance > 0 && (hasNegativeAmortization || netSavings > 0);
  const isStretchTrap = !hasNegativeAmortization && monthlySavings > 0 && netSavings < 0;

  return {
    termMonths: N,
    monthlyPayment,
    monthlySavings,
    totalRepayment,
    totalFinancingCost,
    netSavings,
    trueAprPct: nominalAprPct,
    effectiveTaegPct,
    isViable,
    isStretchTrap,
  };
}

/**
 * Core institutional Debt Consolidation comparison engine.
 */
export function calculateDebtConsolidation(input: DebtConsolidationInput): DebtConsolidationResult {
  const newAprPct = clamp(input.newAprPct, 0, 100);
  const newTermMonths = clamp(Math.round(input.newTermMonths), 1, 360);
  const originationFeePct = clamp(input.originationFeePct, 0, 25);
  const flatFeeAmount = Math.max(0, Number.isFinite(input.flatFeeAmount ?? 0) ? (input.flatFeeAmount ?? 0) : 0);
  const feeMode: FeeMode = input.feeMode === 'upfront' ? 'upfront' : 'financed';

  const debtAnalyses = input.debts.map((d) => analyzeSingleDebt(d, newAprPct));
  const activeDebts = debtAnalyses.filter((d) => d.balance > 0);

  const totalCurrentBalance = activeDebts.reduce((s, d) => s + d.balance, 0);
  const currentTotalMonthly = activeDebts.reduce((s, d) => s + d.monthlyPayment, 0);
  const currentMonth1Interest = activeDebts.reduce((s, d) => s + d.month1Interest, 0);
  const weightedAvgAprPct =
    totalCurrentBalance > 0
      ? activeDebts.reduce((s, d) => s + d.balance * d.aprPct, 0) / totalCurrentBalance
      : 0;

  const negativeAmortizationIds = activeDebts.filter((d) => d.isNegativeAmortization).map((d) => d.id);
  const hasNegativeAmortization = negativeAmortizationIds.length > 0;
  const lowerAprDebtIds = activeDebts.filter((d) => d.shouldExcludeLowerApr).map((d) => d.id);

  const currentLongestMonths = hasNegativeAmortization
    ? Infinity
    : activeDebts.reduce((max, d) => Math.max(max, d.monthsCeil), 0);

  const currentTotalInterest = hasNegativeAmortization
    ? Infinity
    : activeDebts.reduce((s, d) => s + d.totalInterest, 0);

  const currentTotalCost = hasNegativeAmortization
    ? Infinity
    : activeDebts.reduce((s, d) => s + d.totalPaid, 0);

  const originationFeeAmount = totalCurrentBalance * (originationFeePct / 100);
  const totalFees = originationFeeAmount + flatFeeAmount;
  const newLoanPrincipal = feeMode === 'financed' ? totalCurrentBalance + totalFees : totalCurrentBalance;
  const upfrontCashFee = feeMode === 'upfront' ? totalFees : 0;

  const newMonthlyPayment = computeMonthlyPayment(newLoanPrincipal, newAprPct, newTermMonths);
  const newMonth1Interest = newLoanPrincipal * (newAprPct / 100 / 12);
  const newTotalInterestOnly = Math.max(0, newMonthlyPayment * newTermMonths - newLoanPrincipal);
  const newTotalRepayment = newMonthlyPayment * newTermMonths + upfrontCashFee;
  const newTotalFinancingCost = Math.max(0, newTotalRepayment - totalCurrentBalance);

  const { nominalAprPct: trueAprPct, effectiveTaegPct } = solveTrueApr(
    Math.max(0, totalCurrentBalance - upfrontCashFee),
    newMonthlyPayment,
    newTermMonths
  );

  const monthlySavings = currentTotalMonthly - newMonthlyPayment;
  const netTotalSavings = hasNegativeAmortization ? Infinity : currentTotalCost - newTotalRepayment;
  const monthsSaved = hasNegativeAmortization ? Infinity : currentLongestMonths - newTermMonths;
  const isViable = totalCurrentBalance > 0 && (hasNegativeAmortization || netTotalSavings > 0);
  const isStretchTrap = !hasNegativeAmortization && monthlySavings > 0 && netTotalSavings < 0;

  // Fee Break-Even Month (exact month-by-month cumulative interest saved vs totalFees)
  let breakEvenMonths: number | null = null;
  if (totalFees <= 0) {
    breakEvenMonths = 0;
  } else if (totalCurrentBalance > 0) {
    const month1IntSavings = currentMonth1Interest - newMonth1Interest;
    if (month1IntSavings > 0) {
      breakEvenMonths = totalFees / month1IntSavings;
    }
  }

  // Accelerated Payoff Mode (keep paying currentTotalMonthly toward new loan)
  const rNew = newAprPct / 100 / 12;
  const canAccelerate =
    totalCurrentBalance > 0 &&
    currentTotalMonthly > newMonthlyPayment + 0.5 &&
    currentTotalMonthly > newLoanPrincipal * rNew + 1e-6;

  let accelMonths = newTermMonths;
  let accelInterestOnly = newTotalInterestOnly;
  let accelFinancingCost = newTotalFinancingCost;

  if (canAccelerate) {
    const nExactAccel =
      rNew === 0
        ? newLoanPrincipal / currentTotalMonthly
        : -Math.log(1 - (newLoanPrincipal * rNew) / currentTotalMonthly) / Math.log(1 + rNew);
    accelMonths = Math.ceil(nExactAccel);
    const totalPaymentsAccel = currentTotalMonthly * nExactAccel;
    accelInterestOnly = Math.max(0, totalPaymentsAccel - newLoanPrincipal);
    accelFinancingCost = Math.max(0, totalPaymentsAccel + upfrontCashFee - totalCurrentBalance);
  }

  // 6-Term Stretch-Trap Matrix (24 -> 84 months)
  const termMatrix = STRETCH_MATRIX_TERMS.map((term) =>
    evaluateLoanTerm(
      totalCurrentBalance,
      currentTotalMonthly,
      currentTotalCost,
      hasNegativeAmortization,
      newAprPct,
      term,
      originationFeePct,
      flatFeeAmount,
      feeMode
    )
  );

  // Month-by-Month Balance Curve & Consolidated Amortization Schedule
  const finiteCurrentHorizon = Number.isFinite(currentLongestMonths)
    ? Math.min(currentLongestMonths, 120)
    : Math.max(newTermMonths, 60);
  const curveHorizon = Math.max(newTermMonths, finiteCurrentHorizon);

  const curBalances = activeDebts.map((d) => ({
    bal: d.balance,
    r: d.aprPct / 100 / 12,
    pmt: d.monthlyPayment,
  }));
  let consBal = newLoanPrincipal;

  const balanceCurve: BalanceCurvePoint[] = [
    {
      month: 0,
      currentRemaining: totalCurrentBalance,
      consolidatedRemaining: newLoanPrincipal,
      consolidatedPayment: 0,
      consolidatedInterest: 0,
      consolidatedPrincipal: 0,
    },
  ];

  for (let m = 1; m <= curveHorizon; m++) {
    // Advance each existing debt 1 month
    let curTotal = 0;
    for (const d of curBalances) {
      if (d.bal > 1e-6) {
        const interest = d.bal * d.r;
        const pay = Math.min(d.bal + interest, d.pmt);
        d.bal = Math.max(0, d.bal + interest - pay);
        curTotal += d.bal;
      }
    }

    // Advance consolidated loan 1 month
    let cInt = 0;
    let cPrin = 0;
    let cPay = 0;
    if (m <= newTermMonths && consBal > 1e-6) {
      cInt = consBal * rNew;
      cPay = m === newTermMonths ? consBal + cInt : Math.min(consBal + cInt, newMonthlyPayment);
      cPrin = Math.max(0, cPay - cInt);
      consBal = Math.max(0, consBal - cPrin);
    }

    balanceCurve.push({
      month: m,
      currentRemaining: curTotal,
      consolidatedRemaining: consBal,
      consolidatedPayment: cPay,
      consolidatedInterest: cInt,
      consolidatedPrincipal: cPrin,
    });
  }

  return {
    debtAnalyses,
    activeDebtCount: activeDebts.length,
    totalCurrentBalance,
    weightedAvgAprPct,
    currentTotalMonthly,
    currentMonth1Interest,
    currentLongestMonths,
    currentTotalInterest,
    currentTotalCost,
    hasNegativeAmortization,
    negativeAmortizationIds,
    lowerAprDebtIds,
    originationFeeAmount,
    flatFeeAmount,
    totalFees,
    newLoanPrincipal,
    newTermMonths,
    newAprPct,
    newMonthlyPayment,
    newMonth1Interest,
    newTotalRepayment,
    newTotalInterestOnly,
    newTotalFinancingCost,
    trueAprPct,
    effectiveTaegPct,
    monthlySavings,
    netTotalSavings,
    monthsSaved,
    breakEvenMonths,
    isViable,
    isStretchTrap,
    accelerated: {
      enabled: canAccelerate,
      monthlyBudget: currentTotalMonthly,
      monthsToPayoff: accelMonths,
      totalInterestOnly: accelInterestOnly,
      totalFinancingCost: accelFinancingCost,
      extraInterestSavedVsStandard: Math.max(0, newTotalFinancingCost - accelFinancingCost),
      monthsSavedVsStandard: Math.max(0, newTermMonths - accelMonths),
      totalNetSavingsVsCurrent: hasNegativeAmortization
        ? Infinity
        : currentTotalCost - (totalCurrentBalance + accelFinancingCost),
    },
    termMatrix,
    balanceCurve,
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
 * Generates a UTF-8 BOM Excel-compatible CSV export of the debt audit,
 * 6-term stretch-trap matrix, and consolidated amortization schedule.
 */
export function buildDebtConsolidationCsv(
  result: DebtConsolidationResult,
  currencyCode: string
): string {
  const lines: string[] = [];
  const pushRow = (cols: Array<string | number>) => lines.push(cols.map(escapeCsvCell).join(','));

  pushRow(['NexusCalculator Debt Consolidation Report', currencyCode, `${result.newTermMonths} Months`]);
  pushRow([]);
  pushRow(['Metric', 'Current Debts', 'Consolidated Loan', 'Difference']);
  pushRow([
    'Principal / Loan Amount',
    result.totalCurrentBalance.toFixed(2),
    result.newLoanPrincipal.toFixed(2),
    (result.newLoanPrincipal - result.totalCurrentBalance).toFixed(2),
  ]);
  pushRow([
    'APR / Weighted APR (%)',
    result.weightedAvgAprPct.toFixed(2),
    `${result.newAprPct.toFixed(2)} (True APR ${result.trueAprPct.toFixed(2)}%)`,
    (result.weightedAvgAprPct - result.trueAprPct).toFixed(2),
  ]);
  pushRow([
    'Monthly Payment',
    result.currentTotalMonthly.toFixed(2),
    result.newMonthlyPayment.toFixed(2),
    result.monthlySavings.toFixed(2),
  ]);
  pushRow([
    'Total Financing Cost (Interest + Fees)',
    Number.isFinite(result.currentTotalInterest) ? result.currentTotalInterest.toFixed(2) : 'Never Pays Off',
    result.newTotalFinancingCost.toFixed(2),
    Number.isFinite(result.netTotalSavings) ? result.netTotalSavings.toFixed(2) : 'Stops Negative Amortization',
  ]);

  pushRow([]);
  pushRow(['Individual Debts Audit', 'Balance', 'APR (%)', 'Monthly Payment', 'Months Left', 'Remaining Interest', 'Lower Than New APR']);
  for (const d of result.debtAnalyses) {
    pushRow([
      d.name,
      d.balance.toFixed(2),
      d.aprPct.toFixed(2),
      d.monthlyPayment.toFixed(2),
      Number.isFinite(d.monthsCeil) ? d.monthsCeil : 'Never',
      Number.isFinite(d.totalInterest) ? d.totalInterest.toFixed(2) : 'Infinite',
      d.shouldExcludeLowerApr ? 'Yes (Keep Separate)' : 'No',
    ]);
  }

  pushRow([]);
  pushRow(['Term Comparison (Months)', 'Monthly Payment', 'Monthly Savings', 'Total Cost', 'Net Savings', 'True APR (%)', 'Status']);
  for (const row of result.termMatrix) {
    pushRow([
      row.termMonths,
      row.monthlyPayment.toFixed(2),
      row.monthlySavings.toFixed(2),
      row.totalFinancingCost.toFixed(2),
      Number.isFinite(row.netSavings) ? row.netSavings.toFixed(2) : 'Viable',
      row.trueAprPct.toFixed(2),
      row.isStretchTrap ? 'Stretch Trap' : row.isViable ? 'Saves Money' : 'Costs More',
    ]);
  }

  pushRow([]);
  pushRow(['Month', 'Current Debts Remaining', 'Consolidated Remaining', 'Payment', 'Principal', 'Interest']);
  for (const pt of result.balanceCurve) {
    pushRow([
      pt.month,
      pt.currentRemaining.toFixed(2),
      pt.consolidatedRemaining.toFixed(2),
      pt.consolidatedPayment.toFixed(2),
      pt.consolidatedPrincipal.toFixed(2),
      pt.consolidatedInterest.toFixed(2),
    ]);
  }

  return '\uFEFF' + lines.join('\r\n');
}
