/**
 * Pure TypeScript Student Loan Engine (2026–2027)
 * Zero external dependencies — deterministic amortization with In-School/Grace/Karenzzeit/Différé
 * capitalization (Subsidized vs Interest-Only vs Full Capitalization), Extra Monthly & Annual
 * Prepayments (Sondertilgung), Multi-Loan Avalanche vs Snowball simulator, Refinance & Salary
 * Affordability / 10%-Discretionary IDR estimator, and RFC-4180 CSV export.
 */

export type StudentMode = "payoff" | "multi" | "refi";
export type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD";
export type DefermentType = "subsidized" | "interestOnly" | "capitalized";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: "USD", symbol: "$" },
  EUR: { code: "EUR", symbol: "€" },
  GBP: { code: "GBP", symbol: "£" },
  CAD: { code: "CAD", symbol: "C$" },
};

/** Official StudentAid.gov Federal Direct Loan Fixed Rates (July 1, 2026 – June 30, 2027) */
export const FEDERAL_2026_RATES = {
  undergradDirect: { ratePct: 6.52, originationFeePct: 1.057 },
  gradUnsubsidized: { ratePct: 8.07, originationFeePct: 1.057 },
  directPlus: { ratePct: 9.07, originationFeePct: 4.228 },
} as const;

export interface StudentLoanInput {
  principal: number;
  annualRatePct: number;
  repaymentYears: number;
  originationFeePct: number;
  defermentMonths: number;
  defermentType: DefermentType;
  extraMonthlyPayment: number;
  annualLumpSum: number;
}

export interface StudentYearlyPoint {
  year: number;
  baselineBalance: number;
  acceleratedBalance: number;
  baselineCumInterest: number;
  acceleratedCumInterest: number;
}

export interface StudentLoanResult {
  principal: number;
  originationFeeAmount: number;
  netDisbursedAmount: number;
  defermentMonths: number;
  defermentMonthlyPayment: number;
  defermentInterestPaid: number;
  capitalizedInterest: number;
  balanceAtRepaymentStart: number;
  standardMonthlyPayment: number;
  standardTotalMonths: number;
  standardRepaymentInterest: number;
  standardTotalInterest: number;
  standardTotalPaid: number;
  acceleratedMonthlyTotal: number;
  acceleratedMonths: number;
  acceleratedRepaymentInterest: number;
  acceleratedTotalInterest: number;
  acceleratedTotalPaid: number;
  monthsSaved: number;
  interestSaved: number;
  capitalizationPenaltyCost: number;
  yearlySeries: StudentYearlyPoint[];
}

export interface PortfolioLoanItem {
  id: string;
  label: string;
  balance: number;
  ratePct: number;
  minPayment: number;
}

export interface MultiLoanStrategyResult {
  months: number;
  totalInterest: number;
  totalPaid: number;
  monthsSavedVsMin: number;
  interestSavedVsMin: number;
}

export interface MultiLoanComparisonResult {
  totalPrincipal: number;
  weightedAvgAprPct: number;
  minimums: MultiLoanStrategyResult;
  avalanche: MultiLoanStrategyResult;
  snowball: MultiLoanStrategyResult;
  avalancheAdvantageOverSnowball: number;
}

export interface RefiAffordabilityInput {
  balance: number;
  currentRatePct: number;
  currentRemainingYears: number;
  refiRatePct: number;
  refiTermYears: number;
  expectedGrossAnnualSalary: number;
  familySize: number;
}

export interface RefiAffordabilityResult {
  currentMonthlyPayment: number;
  currentTotalInterest: number;
  refiMonthlyPayment: number;
  refiTotalInterest: number;
  monthlyPaymentChange: number;
  lifetimeInterestSaved: number;
  paymentToGrossIncomePct: number;
  burdenLevel: "comfortable" | "moderate" | "high";
  estimatedIdrMonthlyPayment: number;
}

export interface StudentPreset {
  id: string;
  currency: CurrencyCode;
  loan: StudentLoanInput;
  refiRatePct: number;
  refiTermYears: number;
  expectedSalary: number;
}

export const STUDENT_PRESETS: StudentPreset[] = [
  {
    id: "us_direct_2026",
    currency: "USD",
    loan: {
      principal: 35000,
      annualRatePct: 6.52,
      repaymentYears: 10,
      originationFeePct: 1.057,
      defermentMonths: 6,
      defermentType: "capitalized",
      extraMonthlyPayment: 100,
      annualLumpSum: 0,
    },
    refiRatePct: 5.25,
    refiTermYears: 10,
    expectedSalary: 65000,
  },
  {
    id: "es_carencia",
    currency: "EUR",
    loan: {
      principal: 30000,
      annualRatePct: 5.5,
      repaymentYears: 10,
      originationFeePct: 0,
      defermentMonths: 6,
      defermentType: "capitalized",
      extraMonthlyPayment: 100,
      annualLumpSum: 0,
    },
    refiRatePct: 4.25,
    refiTermYears: 10,
    expectedSalary: 34000,
  },
  {
    id: "fr_differe",
    currency: "EUR",
    loan: {
      principal: 25000,
      annualRatePct: 2.4,
      repaymentYears: 5,
      originationFeePct: 0,
      defermentMonths: 36,
      defermentType: "capitalized",
      extraMonthlyPayment: 75,
      annualLumpSum: 0,
    },
    refiRatePct: 1.9,
    refiTermYears: 5,
    expectedSalary: 38000,
  },
  {
    id: "de_kfw",
    currency: "EUR",
    loan: {
      principal: 18000,
      annualRatePct: 6.5,
      repaymentYears: 10,
      originationFeePct: 0,
      defermentMonths: 18,
      defermentType: "capitalized",
      extraMonthlyPayment: 0,
      annualLumpSum: 1000,
    },
    refiRatePct: 4.8,
    refiTermYears: 10,
    expectedSalary: 48000,
  },
];

export const DEFAULT_PORTFOLIO: PortfolioLoanItem[] = [
  { id: "l1", label: "Direct Subsidized (6.52%)", balance: 8000, ratePct: 6.52, minPayment: 91 },
  { id: "l2", label: "Direct Grad Unsub (8.07%)", balance: 14000, ratePct: 8.07, minPayment: 170 },
  { id: "l3", label: "Private / PLUS (9.07%)", balance: 16000, ratePct: 9.07, minPayment: 203 },
];

export function calculateMonthlyPI(
  principal: number,
  annualRatePct: number,
  months: number
): number {
  const P = Math.max(0, principal);
  const n = Math.max(1, Math.round(months));
  if (P <= 0) return 0;
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return P / n;
  const factor = Math.pow(1 + r, n);
  return (P * (r * factor)) / (factor - 1);
}

/**
 * Mode 1: Student Loan Repayment Simulator with Deferment/Grace Capitalization & Extra Prepayments.
 */
export function calculateStudentLoan(input: StudentLoanInput): StudentLoanResult {
  const principal = Math.max(100, input.principal);
  const annualRatePct = Math.max(0, Math.min(25, input.annualRatePct));
  const r = annualRatePct / 100 / 12;
  const standardTotalMonths = Math.max(12, Math.min(360, Math.round(Math.max(1, input.repaymentYears) * 12)));
  const originationFeePct = Math.max(0, Math.min(10, input.originationFeePct));
  const originationFeeAmount = (principal * originationFeePct) / 100;
  const netDisbursedAmount = Math.max(0, principal - originationFeeAmount);

  const defermentMonths = Math.max(0, Math.min(72, Math.round(input.defermentMonths)));
  const extraMonthly = Math.max(0, input.extraMonthlyPayment);
  const annualLump = Math.max(0, input.annualLumpSum);

  let defermentMonthlyPayment = 0;
  let defermentInterestPaid = 0;
  let capitalizedInterest = 0;

  if (defermentMonths > 0 && r > 0) {
    if (input.defermentType === "interestOnly") {
      defermentMonthlyPayment = principal * r;
      defermentInterestPaid = defermentMonthlyPayment * defermentMonths;
    } else if (input.defermentType === "capitalized") {
      capitalizedInterest = principal * (Math.pow(1 + r, defermentMonths) - 1);
    }
  }

  const balanceAtRepaymentStart = principal + capitalizedInterest;
  const standardMonthlyPayment = calculateMonthlyPI(
    balanceAtRepaymentStart,
    annualRatePct,
    standardTotalMonths
  );

  // Baseline vs Accelerated month-by-month simulation
  let baseBal = balanceAtRepaymentStart;
  let accBal = balanceAtRepaymentStart;
  let baseRepayInt = 0;
  let accRepayInt = 0;
  let accMonths = 0;

  const yearlySeries: StudentYearlyPoint[] = [
    {
      year: 0,
      baselineBalance: balanceAtRepaymentStart,
      acceleratedBalance: balanceAtRepaymentStart,
      baselineCumInterest: defermentInterestPaid + capitalizedInterest,
      acceleratedCumInterest: defermentInterestPaid + capitalizedInterest,
    },
  ];

  for (let m = 1; m <= standardTotalMonths; m++) {
    if (baseBal > 0.005) {
      const bi = baseBal * r;
      const bp = Math.min(baseBal, Math.max(0, standardMonthlyPayment - bi));
      baseBal = Math.max(0, baseBal - bp);
      baseRepayInt += bi;
    }

    if (accBal > 0.005) {
      accMonths = m;
      const ai = accBal * r;
      const lump = m % 12 === 0 ? annualLump : 0;
      const targetPay = standardMonthlyPayment + extraMonthly + lump;
      const ap = Math.min(accBal, Math.max(0, targetPay - ai));
      accBal = Math.max(0, accBal - ap);
      accRepayInt += ai;
    }

    if (m % 12 === 0 || m === standardTotalMonths) {
      yearlySeries.push({
        year: Number((m / 12).toFixed(1)),
        baselineBalance: baseBal,
        acceleratedBalance: accBal,
        baselineCumInterest: defermentInterestPaid + capitalizedInterest + baseRepayInt,
        acceleratedCumInterest: defermentInterestPaid + capitalizedInterest + accRepayInt,
      });
    }
  }

  const standardTotalInterest = defermentInterestPaid + capitalizedInterest + baseRepayInt;
  const standardTotalPaid = principal + standardTotalInterest;
  const acceleratedTotalInterest = defermentInterestPaid + capitalizedInterest + accRepayInt;
  const acceleratedTotalPaid = principal + acceleratedTotalInterest;

  // Capitalization penalty vs paying interest-only during deferment
  const ioPmt = calculateMonthlyPI(principal, annualRatePct, standardTotalMonths);
  const ioTotalInterest = principal * r * defermentMonths + (ioPmt * standardTotalMonths - principal);
  const capitalizationPenaltyCost =
    input.defermentType === "capitalized" && defermentMonths > 0
      ? Math.max(0, standardTotalInterest - ioTotalInterest)
      : 0;

  return {
    principal,
    originationFeeAmount,
    netDisbursedAmount,
    defermentMonths,
    defermentMonthlyPayment,
    defermentInterestPaid,
    capitalizedInterest,
    balanceAtRepaymentStart,
    standardMonthlyPayment,
    standardTotalMonths,
    standardRepaymentInterest: baseRepayInt,
    standardTotalInterest,
    standardTotalPaid,
    acceleratedMonthlyTotal: standardMonthlyPayment + extraMonthly,
    acceleratedMonths: accMonths || standardTotalMonths,
    acceleratedRepaymentInterest: accRepayInt,
    acceleratedTotalInterest,
    acceleratedTotalPaid,
    monthsSaved: Math.max(0, standardTotalMonths - (accMonths || standardTotalMonths)),
    interestSaved: Math.max(0, standardTotalInterest - acceleratedTotalInterest),
    capitalizationPenaltyCost,
    yearlySeries,
  };
}

function runMultiStrategy(
  loans: PortfolioLoanItem[],
  extraMonthly: number,
  strategy: "minimums" | "avalanche" | "snowball"
): { months: number; totalInterest: number; totalPaid: number } {
  const active = loans
    .filter((l) => l.balance > 0)
    .map((l) => {
      const r = Math.max(0, l.ratePct) / 100 / 12;
      const safeMin = Math.max(l.minPayment, calculateMonthlyPI(l.balance, l.ratePct, 120));
      return { balance: l.balance, r, ratePct: l.ratePct, minPayment: safeMin };
    });

  if (active.length === 0) return { months: 0, totalInterest: 0, totalPaid: 0 };

  const baseMonthlyPool = active.reduce((s, l) => s + l.minPayment, 0);
  let months = 0;
  let totalInterest = 0;
  let totalPaid = 0;

  while (active.some((l) => l.balance > 0.01) && months < 600) {
    months++;
    // Accrue interest and apply minimums
    let freedPool = strategy === "minimums" ? 0 : Math.max(0, extraMonthly);
    let spentMin = 0;

    for (const loan of active) {
      if (loan.balance <= 0.01) continue;
      const interest = loan.balance * loan.r;
      totalInterest += interest;
      const due = loan.balance + interest;
      const pay = Math.min(due, loan.minPayment);
      loan.balance = Math.max(0, due - pay);
      totalPaid += pay;
      spentMin += pay;
    }

    if (strategy !== "minimums") {
      // Roll over freed minimums from already paid-off loans
      freedPool += Math.max(0, baseMonthlyPool - spentMin);
      const remaining = active.filter((l) => l.balance > 0.01);
      if (strategy === "avalanche") {
        remaining.sort((a, b) => b.ratePct - a.ratePct || a.balance - b.balance);
      } else {
        remaining.sort((a, b) => a.balance - b.balance || b.ratePct - a.ratePct);
      }
      for (const loan of remaining) {
        if (freedPool <= 0.01) break;
        const pay = Math.min(loan.balance, freedPool);
        loan.balance = Math.max(0, loan.balance - pay);
        totalPaid += pay;
        freedPool -= pay;
      }
    }
  }

  return { months, totalInterest, totalPaid };
}

/**
 * Mode 2: Multi-Loan Student Portfolio — Minimums vs Debt Avalanche vs Debt Snowball.
 */
export function simulateMultiLoanPayoff(
  loans: PortfolioLoanItem[],
  extraMonthlyBudget: number
): MultiLoanComparisonResult {
  const valid = loans.filter((l) => l.balance > 0);
  const totalPrincipal = valid.reduce((s, l) => s + l.balance, 0);
  const weightedAvgAprPct =
    totalPrincipal > 0
      ? valid.reduce((s, l) => s + l.balance * l.ratePct, 0) / totalPrincipal
      : 0;

  const minRes = runMultiStrategy(valid, 0, "minimums");
  const avalRes = runMultiStrategy(valid, extraMonthlyBudget, "avalanche");
  const snowRes = runMultiStrategy(valid, extraMonthlyBudget, "snowball");

  return {
    totalPrincipal,
    weightedAvgAprPct,
    minimums: { ...minRes, monthsSavedVsMin: 0, interestSavedVsMin: 0 },
    avalanche: {
      ...avalRes,
      monthsSavedVsMin: Math.max(0, minRes.months - avalRes.months),
      interestSavedVsMin: Math.max(0, minRes.totalInterest - avalRes.totalInterest),
    },
    snowball: {
      ...snowRes,
      monthsSavedVsMin: Math.max(0, minRes.months - snowRes.months),
      interestSavedVsMin: Math.max(0, minRes.totalInterest - snowRes.totalInterest),
    },
    avalancheAdvantageOverSnowball: Math.max(0, snowRes.totalInterest - avalRes.totalInterest),
  };
}

/**
 * Mode 3: Refinance Comparator & Starting-Salary Affordability / 10%-Discretionary IDR Benchmark.
 */
export function analyzeRefiAndAffordability(
  input: RefiAffordabilityInput
): RefiAffordabilityResult {
  const bal = Math.max(100, input.balance);
  const curMonths = Math.max(12, Math.round(Math.max(1, input.currentRemainingYears) * 12));
  const refiMonths = Math.max(12, Math.round(Math.max(1, input.refiTermYears) * 12));

  const currentMonthlyPayment = calculateMonthlyPI(bal, input.currentRatePct, curMonths);
  const currentTotalInterest = Math.max(0, currentMonthlyPayment * curMonths - bal);

  const refiMonthlyPayment = calculateMonthlyPI(bal, input.refiRatePct, refiMonths);
  const refiTotalInterest = Math.max(0, refiMonthlyPayment * refiMonths - bal);

  const monthlyPaymentChange = currentMonthlyPayment - refiMonthlyPayment;
  const lifetimeInterestSaved = currentTotalInterest - refiTotalInterest;

  const grossMonthlySalary = Math.max(1, input.expectedGrossAnnualSalary) / 12;
  const paymentToGrossIncomePct = (currentMonthlyPayment / grossMonthlySalary) * 100;
  let burdenLevel: "comfortable" | "moderate" | "high" = "comfortable";
  if (paymentToGrossIncomePct > 15) burdenLevel = "high";
  else if (paymentToGrossIncomePct > 10) burdenLevel = "moderate";

  // 2026 Federal 150% Poverty Guideline IDR 10% Discretionary Estimate
  const fam = Math.max(1, Math.min(8, Math.round(input.familySize)));
  const poverty150 = (15650 + (fam - 1) * 5500) * 1.5;
  const discretionaryAnnual = Math.max(0, input.expectedGrossAnnualSalary - poverty150);
  const estimatedIdrMonthlyPayment = (discretionaryAnnual * 0.1) / 12;

  return {
    currentMonthlyPayment,
    currentTotalInterest,
    refiMonthlyPayment,
    refiTotalInterest,
    monthlyPaymentChange,
    lifetimeInterestSaved,
    paymentToGrossIncomePct,
    burdenLevel,
    estimatedIdrMonthlyPayment,
  };
}

function csvEscape(val: string | number): string {
  const s = String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * RFC-4180 CSV exporter for Year-by-Year Standard vs Accelerated Student Loan Payoff.
 */
export function generateStudentLoanCsv(
  result: StudentLoanResult,
  headers: {
    year: string;
    baselineBalance: string;
    acceleratedBalance: string;
    baselineCumInterest: string;
    acceleratedCumInterest: string;
  }
): string {
  const rows: string[] = [
    [
      headers.year,
      headers.baselineBalance,
      headers.acceleratedBalance,
      headers.baselineCumInterest,
      headers.acceleratedCumInterest,
    ]
      .map(csvEscape)
      .join(","),
  ];

  for (const pt of result.yearlySeries) {
    rows.push(
      [
        pt.year,
        pt.baselineBalance.toFixed(2),
        pt.acceleratedBalance.toFixed(2),
        pt.baselineCumInterest.toFixed(2),
        pt.acceleratedCumInterest.toFixed(2),
      ]
        .map(csvEscape)
        .join(",")
    );
  }
  return rows.join("\r\n");
}
