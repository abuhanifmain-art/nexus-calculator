/**
 * Pure TypeScript Down Payment, Cash-to-Close & PMI Engine (2026)
 * Zero external dependencies — models 2026 FHFA ($832,750) & FHA ($541,287–$1,249,125) limits,
 * Conventional PMI drop-off at 78% LTV, FHA 1.75% UFMIP + 0.55% annual MIP, regional closing
 * costs (US / DE Kaufnebenkosten / ES ITP / FR Frais de Notaire / Auto Tax & Title),
 * 4-tier down-payment comparator, Reverse Buying-Power & Target Payment solver,
 * HYSA savings timeline, and RFC-4180 CSV exporter.
 */

export type DownPaymentMode = "cash" | "reverse" | "savings";
export type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD";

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

/** Official 2026 FHFA & HUD/FHA 1-Unit Statutory Limits */
export const HOMEBUYING_2026_LIMITS = {
  fhfaConforming1Unit: 832750,
  fhfaHighCostCeiling1Unit: 1249125,
  fhaFloor1Unit: 541287,
  fhaHighCostCeiling1Unit: 1249125,
  fhaMinDownPct: 3.5,
  fhaUfmipPct: 1.75,
  fhaAnnualMipPct: 0.55,
  conventionalMinDownPct: 3.0,
  pmiAutoDropLtvPct: 78.0,
} as const;

export interface DownPaymentInput {
  purchasePrice: number;
  downPaymentPct: number;
  closingCostsPct: number;
  interestRatePct: number;
  loanTermYears: number;
  includePmi: boolean;
  pmiAnnualRatePct: number;
  isFhaLoan: boolean;
}

export interface TierSummary {
  id: "tier35" | "tier5" | "tier10" | "tier20";
  downPct: number;
  isFha: boolean;
  downAmount: number;
  closingCosts: number;
  cashToClose: number;
  loanAmount: number;
  monthlyPI: number;
  monthlyPmi: number;
  initialMonthlyTotal: number;
  pmiDropOffMonth: number | null;
  totalPmiPaid: number;
  totalInterest: number;
  totalLifetimeOutflow: number;
}

export interface DownPaymentResult {
  purchasePrice: number;
  downPaymentPct: number;
  downPaymentAmount: number;
  closingCostsAmount: number;
  cashToClose: number;
  baseLoanAmount: number;
  upfrontMipAmount: number;
  totalFinancedLoan: number;
  ltvPct: number;
  monthlyPI: number;
  monthlyPmiOrMip: number;
  initialMonthlyTotal: number;
  pmiDropOffMonth: number | null;
  pmiIsLifeOfLoan: boolean;
  totalPmiPaid: number;
  totalLoanInterest: number;
  totalLifetimeOutflow: number;
  exceedsFhfaBaseline: boolean;
  exceedsFhaFloor: boolean;
  tiers: TierSummary[];
}

export interface ReverseSolverInput {
  availableCash: number;
  targetDownPct: number;
  closingCostsPct: number;
  interestRatePct: number;
  loanTermYears: number;
  includePmi: boolean;
  pmiAnnualRatePct: number;
  purchasePriceForTargetPmt: number;
  desiredMonthlyPI: number;
}

export interface ReverseSolverResult {
  maxPurchasePrice: number;
  allocatedDownPayment: number;
  allocatedClosingCosts: number;
  resultingLoanAmount: number;
  resultingMonthlyPI: number;
  resultingMonthlyPmi: number;
  resultingMonthlyTotal: number;
  maxLoanForTargetPI: number;
  requiredDownPayment: number;
  requiredDownPct: number;
  requiredCashToClose: number;
  zeroDownAlreadyBelowTarget: boolean;
}

export interface SavingsGoalInput {
  targetCashToClose: number;
  currentSavings: number;
  monthlyDeposit: number;
  savingsApyPct: number;
}

export interface SavingsPoint {
  month: number;
  balance: number;
  principalSaved: number;
  interestEarned: number;
}

export interface SavingsGoalResult {
  shortfall: number;
  alreadyFunded: boolean;
  unreachable: boolean;
  monthsToGoal: number;
  yearsToGoal: number;
  totalPrincipalAdded: number;
  totalInterestEarned: number;
  endingBalance: number;
  series: SavingsPoint[];
}

export interface DownPaymentPreset {
  id: string;
  currency: CurrencyCode;
  input: DownPaymentInput;
  availableCash: number;
  desiredMonthlyPI: number;
  currentSavings: number;
  monthlyDeposit: number;
  savingsApyPct: number;
}

export const DOWN_PAYMENT_PRESETS: DownPaymentPreset[] = [
  {
    id: "us_home_2026",
    currency: "USD",
    input: {
      purchasePrice: 425000,
      downPaymentPct: 10,
      closingCostsPct: 3.0,
      interestRatePct: 6.5,
      loanTermYears: 30,
      includePmi: true,
      pmiAnnualRatePct: 0.65,
      isFhaLoan: false,
    },
    availableCash: 80000,
    desiredMonthlyPI: 2000,
    currentSavings: 18000,
    monthlyDeposit: 1200,
    savingsApyPct: 4.0,
  },
  {
    id: "de_haus_2026",
    currency: "EUR",
    input: {
      purchasePrice: 400000,
      downPaymentPct: 20,
      closingCostsPct: 10.5,
      interestRatePct: 3.6,
      loanTermYears: 25,
      includePmi: false,
      pmiAnnualRatePct: 0,
      isFhaLoan: false,
    },
    availableCash: 100000,
    desiredMonthlyPI: 1500,
    currentSavings: 45000,
    monthlyDeposit: 1500,
    savingsApyPct: 2.5,
  },
  {
    id: "es_vivienda_2026",
    currency: "EUR",
    input: {
      purchasePrice: 300000,
      downPaymentPct: 20,
      closingCostsPct: 10.0,
      interestRatePct: 3.2,
      loanTermYears: 25,
      includePmi: false,
      pmiAnnualRatePct: 0,
      isFhaLoan: false,
    },
    availableCash: 75000,
    desiredMonthlyPI: 1000,
    currentSavings: 30000,
    monthlyDeposit: 1100,
    savingsApyPct: 2.5,
  },
  {
    id: "fr_immo_2026",
    currency: "EUR",
    input: {
      purchasePrice: 320000,
      downPaymentPct: 15,
      closingCostsPct: 7.8,
      interestRatePct: 3.4,
      loanTermYears: 20,
      includePmi: false,
      pmiAnnualRatePct: 0,
      isFhaLoan: false,
    },
    availableCash: 70000,
    desiredMonthlyPI: 1400,
    currentSavings: 25000,
    monthlyDeposit: 1000,
    savingsApyPct: 2.4,
  },
  {
    id: "auto_2026",
    currency: "USD",
    input: {
      purchasePrice: 38000,
      downPaymentPct: 20,
      closingCostsPct: 8.0,
      interestRatePct: 6.5,
      loanTermYears: 4,
      includePmi: false,
      pmiAnnualRatePct: 0,
      isFhaLoan: false,
    },
    availableCash: 10000,
    desiredMonthlyPI: 600,
    currentSavings: 4000,
    monthlyDeposit: 550,
    savingsApyPct: 4.0,
  },
];

export function calcMonthlyPI(principal: number, annualRatePct: number, months: number): number {
  const P = Math.max(0, principal);
  const n = Math.max(1, Math.round(months));
  if (P <= 0) return 0;
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return P / n;
  const f = Math.pow(1 + r, n);
  return (P * r * f) / (f - 1);
}

function evaluateSingleScenario(
  purchasePrice: number,
  downPct: number,
  closingCostsPct: number,
  interestRatePct: number,
  loanTermYears: number,
  includePmi: boolean,
  pmiAnnualRatePct: number,
  isFhaLoan: boolean
) {
  const price = Math.max(100, purchasePrice);
  const dpPct = Math.max(0, Math.min(100, downPct));
  const ccPct = Math.max(0, Math.min(30, closingCostsPct));
  const rate = Math.max(0, Math.min(25, interestRatePct));
  const n = Math.max(12, Math.min(480, Math.round(Math.max(1, loanTermYears) * 12)));

  const downAmount = price * (dpPct / 100);
  const closingCosts = price * (ccPct / 100);
  const cashToClose = downAmount + closingCosts;
  const baseLoan = Math.max(0, price - downAmount);
  const ltvPct = price > 0 ? (baseLoan / price) * 100 : 0;

  const applyFha = includePmi && isFhaLoan && baseLoan > 0;
  const upfrontMip = applyFha ? baseLoan * (HOMEBUYING_2026_LIMITS.fhaUfmipPct / 100) : 0;
  const totalFinanced = baseLoan + upfrontMip;

  const monthlyPI = calcMonthlyPI(totalFinanced, rate, n);
  const totalLoanInterest = Math.max(0, monthlyPI * n - totalFinanced);

  let monthlyPmi = 0;
  let pmiDropOffMonth: number | null = null;
  let pmiIsLifeOfLoan = false;
  let totalPmiPaid = 0;

  if (applyFha) {
    monthlyPmi = (baseLoan * (HOMEBUYING_2026_LIMITS.fhaAnnualMipPct / 100)) / 12;
    if (dpPct < 10) {
      pmiIsLifeOfLoan = true;
      pmiDropOffMonth = null;
      totalPmiPaid = monthlyPmi * n;
    } else {
      const mipMonths = Math.min(n, 132); // 11 years for >= 10% down FHA
      pmiDropOffMonth = mipMonths;
      totalPmiPaid = monthlyPmi * mipMonths;
    }
  } else if (includePmi && dpPct < 20 && baseLoan > 0 && pmiAnnualRatePct > 0) {
    monthlyPmi = (baseLoan * (Math.max(0, pmiAnnualRatePct) / 100)) / 12;
    const dropThreshold = price * (HOMEBUYING_2026_LIMITS.pmiAutoDropLtvPct / 100);
    const r = rate / 100 / 12;
    let bal = baseLoan;
    let monthsWithPmi = 0;
    for (let m = 1; m <= n; m++) {
      monthsWithPmi++;
      const interest = bal * r;
      const princ = Math.min(bal, Math.max(0, monthlyPI - interest));
      bal = Math.max(0, bal - princ);
      if (bal <= dropThreshold + 0.01) {
        pmiDropOffMonth = m;
        break;
      }
    }
    totalPmiPaid = monthlyPmi * monthsWithPmi;
  }

  const initialMonthlyTotal = monthlyPI + monthlyPmi;
  const totalLifetimeOutflow = cashToClose + monthlyPI * n + totalPmiPaid;

  return {
    downAmount,
    closingCosts,
    cashToClose,
    baseLoan,
    upfrontMip,
    totalFinanced,
    ltvPct,
    monthlyPI,
    monthlyPmi,
    initialMonthlyTotal,
    pmiDropOffMonth,
    pmiIsLifeOfLoan,
    totalPmiPaid,
    totalLoanInterest,
    totalLifetimeOutflow,
  };
}

/**
 * Mode 1: Cash-to-Close, PMI/FHA MIP Drop-Off & 4-Tier Side-by-Side Comparison.
 */
export function calculateDownPaymentAnalysis(input: DownPaymentInput): DownPaymentResult {
  const main = evaluateSingleScenario(
    input.purchasePrice,
    input.downPaymentPct,
    input.closingCostsPct,
    input.interestRatePct,
    input.loanTermYears,
    input.includePmi,
    input.pmiAnnualRatePct,
    input.isFhaLoan
  );

  const tierSpecs: Array<{ id: TierSummary["id"]; pct: number; isFha: boolean }> = [
    { id: "tier35", pct: 3.5, isFha: input.includePmi },
    { id: "tier5", pct: 5, isFha: false },
    { id: "tier10", pct: 10, isFha: false },
    { id: "tier20", pct: 20, isFha: false },
  ];

  const tiers: TierSummary[] = tierSpecs.map((spec) => {
    const s = evaluateSingleScenario(
      input.purchasePrice,
      spec.pct,
      input.closingCostsPct,
      input.interestRatePct,
      input.loanTermYears,
      input.includePmi,
      input.pmiAnnualRatePct > 0 ? input.pmiAnnualRatePct : 0.65,
      spec.isFha
    );
    return {
      id: spec.id,
      downPct: spec.pct,
      isFha: spec.isFha,
      downAmount: s.downAmount,
      closingCosts: s.closingCosts,
      cashToClose: s.cashToClose,
      loanAmount: s.totalFinanced,
      monthlyPI: s.monthlyPI,
      monthlyPmi: s.monthlyPmi,
      initialMonthlyTotal: s.initialMonthlyTotal,
      pmiDropOffMonth: s.pmiDropOffMonth,
      totalPmiPaid: s.totalPmiPaid,
      totalInterest: s.totalLoanInterest,
      totalLifetimeOutflow: s.totalLifetimeOutflow,
    };
  });

  return {
    purchasePrice: Math.max(100, input.purchasePrice),
    downPaymentPct: Math.max(0, Math.min(100, input.downPaymentPct)),
    downPaymentAmount: main.downAmount,
    closingCostsAmount: main.closingCosts,
    cashToClose: main.cashToClose,
    baseLoanAmount: main.baseLoan,
    upfrontMipAmount: main.upfrontMip,
    totalFinancedLoan: main.totalFinanced,
    ltvPct: main.ltvPct,
    monthlyPI: main.monthlyPI,
    monthlyPmiOrMip: main.monthlyPmi,
    initialMonthlyTotal: main.initialMonthlyTotal,
    pmiDropOffMonth: main.pmiDropOffMonth,
    pmiIsLifeOfLoan: main.pmiIsLifeOfLoan,
    totalPmiPaid: main.totalPmiPaid,
    totalLoanInterest: main.totalLoanInterest,
    totalLifetimeOutflow: main.totalLifetimeOutflow,
    exceedsFhfaBaseline: main.baseLoan > HOMEBUYING_2026_LIMITS.fhfaConforming1Unit,
    exceedsFhaFloor: main.baseLoan > HOMEBUYING_2026_LIMITS.fhaFloor1Unit,
    tiers,
  };
}

/**
 * Mode 2: Reverse Cash-to-Buying-Power & Target Monthly Payment Solver.
 */
export function solveBuyingPowerAndTargetPayment(input: ReverseSolverInput): ReverseSolverResult {
  const cash = Math.max(0, input.availableCash);
  const dpPct = Math.max(0.5, Math.min(100, input.targetDownPct));
  const ccPct = Math.max(0, Math.min(30, input.closingCostsPct));
  const totalCashRatio = (dpPct + ccPct) / 100;

  const maxPurchasePrice = totalCashRatio > 0 ? cash / totalCashRatio : 0;
  const allocatedDownPayment = maxPurchasePrice * (dpPct / 100);
  const allocatedClosingCosts = maxPurchasePrice * (ccPct / 100);
  const resultingLoanAmount = Math.max(0, maxPurchasePrice - allocatedDownPayment);

  const n = Math.max(12, Math.min(480, Math.round(Math.max(1, input.loanTermYears) * 12)));
  const r = Math.max(0, Math.min(25, input.interestRatePct)) / 100 / 12;
  const resultingMonthlyPI = calcMonthlyPI(resultingLoanAmount, input.interestRatePct, n);
  const resultingMonthlyPmi =
    input.includePmi && dpPct < 20 && input.pmiAnnualRatePct > 0
      ? (resultingLoanAmount * (input.pmiAnnualRatePct / 100)) / 12
      : 0;

  // Target Monthly P&I -> Required Down Payment
  const targetPmt = Math.max(0, input.desiredMonthlyPI);
  const price = Math.max(100, input.purchasePriceForTargetPmt);
  let maxLoanForTargetPI = 0;
  if (targetPmt > 0) {
    if (r > 0) {
      const f = Math.pow(1 + r, n);
      maxLoanForTargetPI = (targetPmt * (f - 1)) / (r * f);
    } else {
      maxLoanForTargetPI = targetPmt * n;
    }
  }
  const zeroDownAlreadyBelowTarget = targetPmt > 0 && maxLoanForTargetPI >= price;
  const requiredDownPayment = zeroDownAlreadyBelowTarget
    ? 0
    : Math.min(price, Math.max(0, price - maxLoanForTargetPI));
  const requiredDownPct = price > 0 ? (requiredDownPayment / price) * 100 : 0;
  const requiredCashToClose = requiredDownPayment + price * (ccPct / 100);

  return {
    maxPurchasePrice,
    allocatedDownPayment,
    allocatedClosingCosts,
    resultingLoanAmount,
    resultingMonthlyPI,
    resultingMonthlyPmi,
    resultingMonthlyTotal: resultingMonthlyPI + resultingMonthlyPmi,
    maxLoanForTargetPI,
    requiredDownPayment,
    requiredDownPct,
    requiredCashToClose,
    zeroDownAlreadyBelowTarget,
  };
}

/**
 * Mode 3: Down Payment Savings Timeline (HYSA Monthly Compounding).
 */
export function simulateDownPaymentSavings(input: SavingsGoalInput): SavingsGoalResult {
  const goal = Math.max(0, input.targetCashToClose);
  const start = Math.max(0, input.currentSavings);
  const deposit = Math.max(0, input.monthlyDeposit);
  const rm = Math.max(0, Math.min(20, input.savingsApyPct)) / 100 / 12;

  const shortfall = Math.max(0, goal - start);
  if (shortfall <= 0.01) {
    return {
      shortfall: 0,
      alreadyFunded: true,
      unreachable: false,
      monthsToGoal: 0,
      yearsToGoal: 0,
      totalPrincipalAdded: 0,
      totalInterestEarned: 0,
      endingBalance: start,
      series: [{ month: 0, balance: start, principalSaved: start, interestEarned: 0 }],
    };
  }

  if (deposit <= 0 && (start <= 0 || rm <= 0)) {
    return {
      shortfall,
      alreadyFunded: false,
      unreachable: true,
      monthsToGoal: 360,
      yearsToGoal: 30,
      totalPrincipalAdded: 0,
      totalInterestEarned: 0,
      endingBalance: start,
      series: [{ month: 0, balance: start, principalSaved: start, interestEarned: 0 }],
    };
  }

  let bal = start;
  let principalAdded = 0;
  let interestEarned = 0;
  let monthsToGoal = 0;
  const series: SavingsPoint[] = [{ month: 0, balance: start, principalSaved: start, interestEarned: 0 }];

  for (let m = 1; m <= 360; m++) {
    const int = bal * rm;
    bal += int + deposit;
    principalAdded += deposit;
    interestEarned += int;
    monthsToGoal = m;
    if (m % 6 === 0 || bal >= goal || m === 1) {
      series.push({
        month: m,
        balance: bal,
        principalSaved: start + principalAdded,
        interestEarned,
      });
    }
    if (bal >= goal) break;
  }

  return {
    shortfall,
    alreadyFunded: false,
    unreachable: bal < goal,
    monthsToGoal,
    yearsToGoal: monthsToGoal / 12,
    totalPrincipalAdded: principalAdded,
    totalInterestEarned: interestEarned,
    endingBalance: bal,
    series,
  };
}

export interface DownPaymentCsvHeaders {
  tier: string;
  downPayment: string;
  closingCosts: string;
  cashToClose: string;
  loanAmount: string;
  monthlyPI: string;
  monthlyPmi: string;
  totalMonthly: string;
  totalPmi: string;
  totalInterest: string;
  lifetimeCost: string;
}

function escapeCsv(v: string | number): string {
  const s = String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generateDownPaymentCsv(
  result: DownPaymentResult,
  headers: DownPaymentCsvHeaders
): string {
  const rows: string[] = [
    [
      headers.tier,
      headers.downPayment,
      headers.closingCosts,
      headers.cashToClose,
      headers.loanAmount,
      headers.monthlyPI,
      headers.monthlyPmi,
      headers.totalMonthly,
      headers.totalPmi,
      headers.totalInterest,
      headers.lifetimeCost,
    ]
      .map(escapeCsv)
      .join(","),
  ];

  for (const tier of result.tiers) {
    rows.push(
      [
        `${tier.downPct}%${tier.isFha ? " (FHA)" : ""}`,
        tier.downAmount.toFixed(2),
        tier.closingCosts.toFixed(2),
        tier.cashToClose.toFixed(2),
        tier.loanAmount.toFixed(2),
        tier.monthlyPI.toFixed(2),
        tier.monthlyPmi.toFixed(2),
        tier.initialMonthlyTotal.toFixed(2),
        tier.totalPmiPaid.toFixed(2),
        tier.totalInterest.toFixed(2),
        tier.totalLifetimeOutflow.toFixed(2),
      ]
        .map(escapeCsv)
        .join(",")
    );
  }
  return rows.join("\r\n");
}
