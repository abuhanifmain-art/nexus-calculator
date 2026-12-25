/**
 * Pure TypeScript Mortgage Refinance Engine (2026)
 * Zero external dependencies — deterministic amortization, Cash-Flow vs True Net-Worth Break-Even,
 * Rolled-In vs Paid-Upfront Closing Costs, PMI Removal, Term-Reset Trap detection,
 * 4-Way Structure Comparison, Cash-Out / Debt Consolidation, Regional Fee Rules (US/ES/FR/DE),
 * and RFC-4180 CSV export.
 */

export type RefiMode = "rateTerm" | "compare" | "cashOut";
export type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD";
export type ClosingCostHandling = "upfront" | "rolledIn";
export type RegionFeeRule = "us" | "es" | "fr" | "de";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  intlLocale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: "USD", symbol: "$", intlLocale: "en-US" },
  EUR: { code: "EUR", symbol: "€", intlLocale: "de-DE" },
  GBP: { code: "GBP", symbol: "£", intlLocale: "en-GB" },
  CAD: { code: "CAD", symbol: "C$", intlLocale: "en-CA" },
};

export interface RefiPreset {
  id: string;
  regionRule: RegionFeeRule;
  currency: CurrencyCode;
  currentBalance: number;
  homeValue: number;
  oldRatePct: number;
  remainingYears: number;
  remainingExtraMonths: number;
  currentMonthlyPmi: number;
  dropPmiOnRefi: boolean;
  newRatePct: number;
  newTermYears: number;
  closingCosts: number;
  discountPointsPct: number;
  closingCostHandling: ClosingCostHandling;
  holdingHorizonYears: number;
  cashOutAmount: number;
  debtBalance: number;
  debtAprPct: number;
  debtMonthlyPayment: number;
}

export const REFI_PRESETS: RefiPreset[] = [
  {
    id: "us_rate_drop",
    regionRule: "us",
    currency: "USD",
    currentBalance: 350000,
    homeValue: 480000,
    oldRatePct: 7.0,
    remainingYears: 25,
    remainingExtraMonths: 0,
    currentMonthlyPmi: 0,
    dropPmiOnRefi: true,
    newRatePct: 5.75,
    newTermYears: 25,
    closingCosts: 7500,
    discountPointsPct: 0,
    closingCostHandling: "upfront",
    holdingHorizonYears: 7,
    cashOutAmount: 35000,
    debtBalance: 35000,
    debtAprPct: 21.99,
    debtMonthlyPayment: 950,
  },
  {
    id: "es_subrogacion",
    regionRule: "es",
    currency: "EUR",
    currentBalance: 180000,
    homeValue: 260000,
    oldRatePct: 4.5,
    remainingYears: 20,
    remainingExtraMonths: 0,
    currentMonthlyPmi: 0,
    dropPmiOnRefi: true,
    newRatePct: 2.85,
    newTermYears: 20,
    closingCosts: 2150,
    discountPointsPct: 0,
    closingCostHandling: "upfront",
    holdingHorizonYears: 7,
    cashOutAmount: 25000,
    debtBalance: 25000,
    debtAprPct: 14.5,
    debtMonthlyPayment: 620,
  },
  {
    id: "fr_rachat",
    regionRule: "fr",
    currency: "EUR",
    currentBalance: 240000,
    homeValue: 340000,
    oldRatePct: 4.2,
    remainingYears: 18,
    remainingExtraMonths: 0,
    currentMonthlyPmi: 0,
    dropPmiOnRefi: true,
    newRatePct: 3.1,
    newTermYears: 18,
    closingCosts: 6400,
    discountPointsPct: 0,
    closingCostHandling: "upfront",
    holdingHorizonYears: 7,
    cashOutAmount: 30000,
    debtBalance: 30000,
    debtAprPct: 12.5,
    debtMonthlyPayment: 680,
  },
  {
    id: "de_umschuldung",
    regionRule: "de",
    currency: "EUR",
    currentBalance: 240000,
    homeValue: 360000,
    oldRatePct: 4.5,
    remainingYears: 15,
    remainingExtraMonths: 0,
    currentMonthlyPmi: 0,
    dropPmiOnRefi: true,
    newRatePct: 3.2,
    newTermYears: 15,
    closingCosts: 3100,
    discountPointsPct: 0,
    closingCostHandling: "upfront",
    holdingHorizonYears: 7,
    cashOutAmount: 30000,
    debtBalance: 30000,
    debtAprPct: 9.9,
    debtMonthlyPayment: 640,
  },
];

export interface RateTermRefiInput {
  currentBalance: number;
  oldRatePct: number;
  remainingYears: number;
  remainingExtraMonths?: number;
  currentMonthlyPmi?: number;
  dropPmiOnRefi?: boolean;
  newRatePct: number;
  newTermYears: number;
  closingCosts: number;
  discountPointsPct?: number;
  closingCostHandling: ClosingCostHandling;
  holdingHorizonYears: number;
}

export interface MonthlyComparisonPoint {
  month: number;
  oldBalance: number;
  newBalance: number;
  oldCumOutlay: number;
  newCumOutlay: number;
  cumCashFlowSavings: number;
  equityAdvantage: number;
  cumNetWorthSavings: number;
}

export interface YearlyComparisonPoint {
  year: number;
  month: number;
  oldBalance: number;
  newBalance: number;
  oldCumOutlay: number;
  newCumOutlay: number;
  cumCashFlowSavings: number;
  equityAdvantage: number;
  cumNetWorthSavings: number;
}

export type RefiVerdict = "strong" | "caution" | "trap" | "unfavorable";

export interface RateTermRefiResult {
  currentBalance: number;
  remainingMonths: number;
  newMonths: number;
  discountPointsCost: number;
  totalClosingFees: number;
  newPrincipal: number;
  upfrontCashRequired: number;
  oldMonthlyPI: number;
  newMonthlyPI: number;
  oldMonthlyPmi: number;
  newMonthlyPmi: number;
  oldMonthlyTotal: number;
  newMonthlyTotal: number;
  monthlySavings: number;
  oldRemainingInterest: number;
  newTotalInterest: number;
  oldTotalRemainingCost: number;
  newTotalLifetimeCost: number;
  netLifetimeSavings: number;
  effectiveNewAprPct: number;
  cashFlowBreakEvenMonth: number | null;
  netWorthBreakEvenMonth: number | null;
  horizonMonths: number;
  horizonCashFlowSavings: number;
  horizonEquityAdvantage: number;
  horizonNetWorthSavings: number;
  horizonOldBalance: number;
  horizonNewBalance: number;
  isTermReset: boolean;
  isTermResetTrap: boolean;
  termResetExtraInterest: number;
  rolledInExtraInterest: number;
  verdict: RefiVerdict;
  yearlySeries: YearlyComparisonPoint[];
}

export interface StructureScenario {
  id: "matched" | "reset30" | "accel15" | "noCost";
  newRatePct: number;
  newMonths: number;
  totalClosingFees: number;
  newMonthlyTotal: number;
  monthlySavings: number;
  cashFlowBreakEvenMonth: number | null;
  netWorthBreakEvenMonth: number | null;
  horizonNetWorthSavings: number;
  horizonNewBalance: number;
  netLifetimeSavings: number;
  isTermResetTrap: boolean;
}

export interface RefiStructureComparison {
  scenarios: StructureScenario[];
  bestForHorizonId: StructureScenario["id"];
  bestForLifetimeId: StructureScenario["id"];
}

export interface CashOutRefiInput {
  currentBalance: number;
  homeValue: number;
  oldRatePct: number;
  remainingYears: number;
  newRatePct: number;
  newTermYears: number;
  cashOutAmount: number;
  closingCosts: number;
  closingCostHandling: ClosingCostHandling;
  consolidatingDebt: boolean;
  debtBalance: number;
  debtAprPct: number;
  debtMonthlyPayment: number;
}

export interface CashOutRefiResult {
  currentLtvPct: number;
  newLoanPrincipal: number;
  newLtvPct: number;
  exceeds80Ltv: boolean;
  max80LtvCashOut: number;
  remainingEquity: number;
  oldMortgagePI: number;
  newMortgagePI: number;
  combinedOldMonthly: number;
  monthlyCashFlowSavings: number;
  blendedOldAprPct: number;
  oldMortgageInterest: number;
  debtPayoffMonths: number | null;
  debtTotalInterest: number;
  debtPaymentTooLow: boolean;
  newMortgageInterest: number;
  netInterestDifference: number;
  netCashProceedsToBorrower: number;
}

export interface RegionalFeeEstimate {
  region: RegionFeeRule;
  estimatedTotal: number;
  prepaymentCap: number;
  lenderAndThirdPartyFees: number;
}

/**
 * Standard fixed-rate amortizing monthly Principal & Interest payment.
 */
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
 * Solves effective Annual Percentage Rate (CFPB Regulation Z / TAEG / Effektiver Jahreszins)
 * via bracketed bisection on net proceeds = principal - closingFees against scheduled monthly P&I.
 */
export function solveEffectiveAprPct(
  netProceeds: number,
  monthlyPayment: number,
  months: number,
  nominalRatePct: number
): number {
  const n = Math.max(1, Math.round(months));
  if (netProceeds <= 0 || monthlyPayment <= 0) return Math.max(0, nominalRatePct);
  if (monthlyPayment * n <= netProceeds) return 0;

  let lo = 0;
  let hi = Math.max(0.5, nominalRatePct / 100 / 12 + 0.05);
  // Expand upper bracket if needed
  const pv = (r: number) =>
    r === 0 ? monthlyPayment * n : monthlyPayment * ((1 - Math.pow(1 + r, -n)) / r);

  let guard = 0;
  while (pv(hi) > netProceeds && guard < 40) {
    hi *= 2;
    guard++;
  }

  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (pv(mid) > netProceeds) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return ((lo + hi) / 2) * 12 * 100;
}

/**
 * Regional statutory closing-cost estimator for US, ES (Ley 5/2019), FR (IRA cap), and DE (§ 489 BGB).
 */
export function estimateRegionalClosingCosts(
  currentBalance: number,
  oldRatePct: number,
  region: RegionFeeRule
): RegionalFeeEstimate {
  const bal = Math.max(0, currentBalance);
  const rate = Math.max(0, oldRatePct);

  if (region === "fr") {
    // Code de la consommation Art. R313-25: IRA <= min(6 months' interest, 3% of CRD)
    const sixMoInterest = bal * (rate / 100) * 0.5;
    const threePctCap = bal * 0.03;
    const prepaymentCap = Math.round(Math.min(sixMoInterest, threePctCap));
    const lenderAndThirdPartyFees = Math.round(bal * 0.01 + 800); // garantie ~1% + frais dossier 800 €
    return {
      region,
      prepaymentCap,
      lenderAndThirdPartyFees,
      estimatedTotal: prepaymentCap + lenderAndThirdPartyFees,
    };
  }

  if (region === "de") {
    // § 489 Abs. 1 Nr. 2 BGB penalty-free after 10 yrs; Grundschuldabtretung ~0.35% + appraisal 400 €
    const prepaymentCap = 0;
    const lenderAndThirdPartyFees = Math.round(bal * 0.0035 + 400);
    return {
      region,
      prepaymentCap,
      lenderAndThirdPartyFees,
      estimatedTotal: lenderAndThirdPartyFees,
    };
  }

  if (region === "es") {
    // Ley 5/2019: tasación ~350 €, subrogación commission 0.25%, gestoría ~400 € (bank pays notary/registry)
    const prepaymentCap = Math.round(bal * 0.0025);
    const lenderAndThirdPartyFees = 750;
    return {
      region,
      prepaymentCap,
      lenderAndThirdPartyFees,
      estimatedTotal: prepaymentCap + lenderAndThirdPartyFees,
    };
  }

  // US default: CFPB Loan Estimate ~2.15% (1% origination + title/appraisal/recording), 0 prepayment penalty
  const lenderAndThirdPartyFees = Math.round(bal * 0.0215);
  return {
    region: "us",
    prepaymentCap: 0,
    lenderAndThirdPartyFees,
    estimatedTotal: lenderAndThirdPartyFees,
  };
}

interface LoanSimState {
  balance: number;
  cumOutlay: number;
  cumInterest: number;
  cumPmi: number;
}

function stepLoanMonth(
  state: LoanSimState,
  monthlyRate: number,
  scheduledPI: number,
  monthlyPmi: number,
  active: boolean
): void {
  if (!active || state.balance <= 1e-6) return;
  const interest = state.balance * monthlyRate;
  let principalPaid = scheduledPI - interest;
  let actualPI = scheduledPI;
  if (principalPaid >= state.balance) {
    principalPaid = state.balance;
    actualPI = principalPaid + interest;
    state.balance = 0;
  } else if (principalPaid < 0) {
    // Guard against negative amortization
    principalPaid = 0;
    actualPI = interest;
  } else {
    state.balance -= principalPaid;
  }
  state.cumInterest += interest;
  state.cumPmi += monthlyPmi;
  state.cumOutlay += actualPI + monthlyPmi;
}

/**
 * Mode 1: Full Rate-and-Term Refinance Analyzer with Paid-Upfront vs Rolled-In Closing Costs,
 * PMI elimination, Cash-Flow vs True Net-Worth Break-Even, Horizon Wealth Gain, and Term-Reset Trap detection.
 */
export function calculateRateTermRefinance(input: RateTermRefiInput): RateTermRefiResult {
  const currentBalance = Math.max(1000, input.currentBalance);
  const oldRatePct = Math.max(0, Math.min(30, input.oldRatePct));
  const remainingMonths = Math.max(
    1,
    Math.min(600, Math.round(Math.max(0, input.remainingYears) * 12 + Math.max(0, input.remainingExtraMonths ?? 0)))
  );
  const newRatePct = Math.max(0, Math.min(30, input.newRatePct));
  const newMonths = Math.max(12, Math.min(600, Math.round(Math.max(1, input.newTermYears) * 12)));

  const oldMonthlyPmi = Math.max(0, input.currentMonthlyPmi ?? 0);
  const dropPmiOnRefi = input.dropPmiOnRefi ?? true;
  const newMonthlyPmi = dropPmiOnRefi ? 0 : oldMonthlyPmi;

  const baseClosingCosts = Math.max(0, input.closingCosts);
  const discountPointsPct = Math.max(0, Math.min(10, input.discountPointsPct ?? 0));
  const discountPointsCost = (currentBalance * discountPointsPct) / 100;
  const totalClosingFees = baseClosingCosts + discountPointsCost;

  const isRolledIn = input.closingCostHandling === "rolledIn";
  const newPrincipal = isRolledIn ? currentBalance + totalClosingFees : currentBalance;
  const upfrontCashRequired = isRolledIn ? 0 : totalClosingFees;

  const oldMonthlyPI = calculateMonthlyPI(currentBalance, oldRatePct, remainingMonths);
  const newMonthlyPI = calculateMonthlyPI(newPrincipal, newRatePct, newMonths);

  const oldMonthlyTotal = oldMonthlyPI + oldMonthlyPmi;
  const newMonthlyTotal = newMonthlyPI + newMonthlyPmi;
  const monthlySavings = oldMonthlyTotal - newMonthlyTotal;

  const maxMonths = Math.max(remainingMonths, newMonths);
  const horizonYears = Math.max(1, Math.min(Math.ceil(maxMonths / 12), Math.round(input.holdingHorizonYears)));
  const horizonMonths = Math.min(maxMonths, horizonYears * 12);

  const oldState: LoanSimState = { balance: currentBalance, cumOutlay: 0, cumInterest: 0, cumPmi: 0 };
  const newState: LoanSimState = { balance: newPrincipal, cumOutlay: 0, cumInterest: 0, cumPmi: 0 };

  const oldMonthlyRate = oldRatePct / 100 / 12;
  const newMonthlyRate = newRatePct / 100 / 12;

  let cashFlowBreakEvenMonth: number | null = null;
  let netWorthBreakEvenMonth: number | null = null;

  let horizonCashFlowSavings = -upfrontCashRequired;
  let horizonEquityAdvantage = currentBalance - newPrincipal;
  let horizonNetWorthSavings = -totalClosingFees;
  let horizonOldBalance = currentBalance;
  let horizonNewBalance = newPrincipal;

  const yearlySeries: YearlyComparisonPoint[] = [
    {
      year: 0,
      month: 0,
      oldBalance: currentBalance,
      newBalance: newPrincipal,
      oldCumOutlay: 0,
      newCumOutlay: upfrontCashRequired,
      cumCashFlowSavings: -upfrontCashRequired,
      equityAdvantage: currentBalance - newPrincipal,
      cumNetWorthSavings: -totalClosingFees,
    },
  ];

  // Edge case: zero closing fees
  if (totalClosingFees === 0 && monthlySavings > 0) {
    cashFlowBreakEvenMonth = 1;
  }

  for (let m = 1; m <= maxMonths; m++) {
    stepLoanMonth(oldState, oldMonthlyRate, oldMonthlyPI, oldMonthlyPmi, m <= remainingMonths);
    stepLoanMonth(newState, newMonthlyRate, newMonthlyPI, newMonthlyPmi, m <= newMonths);

    const cumCashFlowSavings = oldState.cumOutlay - newState.cumOutlay - upfrontCashRequired;
    const equityAdvantage = oldState.balance - newState.balance;
    const cumNetWorthSavings = cumCashFlowSavings + equityAdvantage;

    if (cashFlowBreakEvenMonth === null && cumCashFlowSavings >= 0 && m <= remainingMonths) {
      cashFlowBreakEvenMonth = m;
    }
    if (netWorthBreakEvenMonth === null && cumNetWorthSavings >= 0) {
      netWorthBreakEvenMonth = m;
    }

    if (m === horizonMonths) {
      horizonCashFlowSavings = cumCashFlowSavings;
      horizonEquityAdvantage = equityAdvantage;
      horizonNetWorthSavings = cumNetWorthSavings;
      horizonOldBalance = oldState.balance;
      horizonNewBalance = newState.balance;
    }

    if (m % 12 === 0 || m === maxMonths) {
      yearlySeries.push({
        year: Number((m / 12).toFixed(1)),
        month: m,
        oldBalance: oldState.balance,
        newBalance: newState.balance,
        oldCumOutlay: oldState.cumOutlay,
        newCumOutlay: newState.cumOutlay + upfrontCashRequired,
        cumCashFlowSavings,
        equityAdvantage,
        cumNetWorthSavings,
      });
    }
  }

  const oldRemainingInterest = oldState.cumInterest;
  const newTotalInterest = newState.cumInterest;
  const oldTotalRemainingCost = oldState.cumOutlay;
  const newTotalLifetimeCost = newState.cumOutlay + upfrontCashRequired;
  const netLifetimeSavings = oldTotalRemainingCost - newTotalLifetimeCost;

  // Effective APR (net credit advanced = currentBalance - upfrontCashRequired; if rolled in, borrower gets currentBalance net proceeds while repaying newPrincipal!)
  const netCreditProceeds = isRolledIn
    ? currentBalance
    : Math.max(1, currentBalance - totalClosingFees);
  const effectiveNewAprPct = solveEffectiveAprPct(
    netCreditProceeds,
    newMonthlyPI,
    newMonths,
    newRatePct
  );

  // Compute Term-Reset extra interest vs keeping the exact remainingMonths at the same newRatePct
  const isTermReset = newMonths > remainingMonths;
  const matchedPI = calculateMonthlyPI(newPrincipal, newRatePct, remainingMonths);
  const matchedInterest = matchedPI * remainingMonths - newPrincipal;
  const termResetExtraInterest = isTermReset ? Math.max(0, newTotalInterest - matchedInterest) : 0;
  const isTermResetTrap = isTermReset && (netLifetimeSavings < 0 || newTotalInterest > oldRemainingInterest);

  // Compute extra interest paid solely because closing costs were rolled in vs paid upfront
  const upfrontNewPI = calculateMonthlyPI(currentBalance, newRatePct, newMonths);
  const upfrontNewInterest = upfrontNewPI * newMonths - currentBalance;
  const rolledInExtraInterest = isRolledIn ? Math.max(0, newTotalInterest - upfrontNewInterest) : 0;

  // Determine clear verdict
  let verdict: RefiVerdict = "unfavorable";
  if (isTermResetTrap && netLifetimeSavings < 0) {
    verdict = "trap";
  } else if (netLifetimeSavings > 0 && horizonNetWorthSavings > 0) {
    verdict = "strong";
  } else if (netLifetimeSavings > 0 && horizonNetWorthSavings <= 0) {
    verdict = "caution";
  } else if (horizonNetWorthSavings > 0 && netLifetimeSavings <= 0) {
    verdict = "caution";
  }

  return {
    currentBalance,
    remainingMonths,
    newMonths,
    discountPointsCost,
    totalClosingFees,
    newPrincipal,
    upfrontCashRequired,
    oldMonthlyPI,
    newMonthlyPI,
    oldMonthlyPmi,
    newMonthlyPmi,
    oldMonthlyTotal,
    newMonthlyTotal,
    monthlySavings,
    oldRemainingInterest,
    newTotalInterest,
    oldTotalRemainingCost,
    newTotalLifetimeCost,
    netLifetimeSavings,
    effectiveNewAprPct,
    cashFlowBreakEvenMonth,
    netWorthBreakEvenMonth,
    horizonMonths,
    horizonCashFlowSavings,
    horizonEquityAdvantage,
    horizonNetWorthSavings,
    horizonOldBalance,
    horizonNewBalance,
    isTermReset,
    isTermResetTrap,
    termResetExtraInterest,
    rolledInExtraInterest,
    verdict,
    yearlySeries,
  };
}

/**
 * Mode 2: 4-Way Structure Matrix (Matched Term vs Reset 30-Yr vs Accelerated 15-Yr vs No-Closing-Cost Refi).
 */
export function compareRefinanceStructures(
  baseInput: RateTermRefiInput,
  noCostRateBumpPct = 0.375,
  accel15RateDiscountPct = 0.5
): RefiStructureComparison {
  const remainingMonths = Math.max(
    12,
    Math.round(Math.max(1, baseInput.remainingYears) * 12 + Math.max(0, baseInput.remainingExtraMonths ?? 0))
  );
  const remainingYearsExact = remainingMonths / 12;
  const accelYears = remainingYearsExact <= 15 ? Math.max(5, Math.floor(remainingYearsExact - 5)) : 15;

  const configs: Array<{
    id: StructureScenario["id"];
    override: Partial<RateTermRefiInput>;
  }> = [
    {
      id: "matched",
      override: {
        newTermYears: remainingYearsExact,
      },
    },
    {
      id: "reset30",
      override: {
        newTermYears: 30,
      },
    },
    {
      id: "accel15",
      override: {
        newTermYears: accelYears,
        newRatePct: Math.max(0.25, baseInput.newRatePct - Math.max(0, accel15RateDiscountPct)),
      },
    },
    {
      id: "noCost",
      override: {
        newTermYears: remainingYearsExact,
        newRatePct: baseInput.newRatePct + Math.max(0, noCostRateBumpPct),
        closingCosts: 0,
        discountPointsPct: 0,
        closingCostHandling: "upfront",
      },
    },
  ];

  const scenarios: StructureScenario[] = configs.map(({ id, override }) => {
    const res = calculateRateTermRefinance({
      ...baseInput,
      ...override,
    });
    return {
      id,
      newRatePct: override.newRatePct ?? baseInput.newRatePct,
      newMonths: res.newMonths,
      totalClosingFees: res.totalClosingFees,
      newMonthlyTotal: res.newMonthlyTotal,
      monthlySavings: res.monthlySavings,
      cashFlowBreakEvenMonth: res.cashFlowBreakEvenMonth,
      netWorthBreakEvenMonth: res.netWorthBreakEvenMonth,
      horizonNetWorthSavings: res.horizonNetWorthSavings,
      horizonNewBalance: res.horizonNewBalance,
      netLifetimeSavings: res.netLifetimeSavings,
      isTermResetTrap: res.isTermResetTrap,
    };
  });

  const bestForHorizon = scenarios.reduce((best, cur) =>
    cur.horizonNetWorthSavings > best.horizonNetWorthSavings ? cur : best
  );
  const bestForLifetime = scenarios.reduce((best, cur) =>
    cur.netLifetimeSavings > best.netLifetimeSavings ? cur : best
  );

  return {
    scenarios,
    bestForHorizonId: bestForHorizon.id,
    bestForLifetimeId: bestForLifetime.id,
  };
}

/**
 * Mode 3: Cash-Out Refinance & High-APR Debt Consolidation Analyzer.
 */
export function calculateCashOutRefinance(input: CashOutRefiInput): CashOutRefiResult {
  const currentBalance = Math.max(1000, input.currentBalance);
  const homeValue = Math.max(currentBalance, input.homeValue);
  const oldRatePct = Math.max(0, Math.min(30, input.oldRatePct));
  const remainingMonths = Math.max(12, Math.min(600, Math.round(Math.max(1, input.remainingYears) * 12)));
  const newRatePct = Math.max(0, Math.min(30, input.newRatePct));
  const newMonths = Math.max(12, Math.min(600, Math.round(Math.max(1, input.newTermYears) * 12)));
  const closingCosts = Math.max(0, input.closingCosts);

  const debtBalance = input.consolidatingDebt ? Math.max(0, input.debtBalance) : 0;
  const cashOutAmount = input.consolidatingDebt
    ? debtBalance
    : Math.max(0, input.cashOutAmount);

  const isRolledIn = input.closingCostHandling === "rolledIn";
  const newLoanPrincipal = currentBalance + cashOutAmount + (isRolledIn ? closingCosts : 0);
  const netCashProceedsToBorrower = isRolledIn ? cashOutAmount : Math.max(0, cashOutAmount - closingCosts);

  const currentLtvPct = (currentBalance / homeValue) * 100;
  const newLtvPct = (newLoanPrincipal / homeValue) * 100;
  const exceeds80Ltv = newLtvPct > 80.0001;
  const max80LtvCashOut = Math.max(
    0,
    homeValue * 0.8 - currentBalance - (isRolledIn ? closingCosts : 0)
  );
  const remainingEquity = Math.max(0, homeValue - newLoanPrincipal);

  const oldMortgagePI = calculateMonthlyPI(currentBalance, oldRatePct, remainingMonths);
  const newMortgagePI = calculateMonthlyPI(newLoanPrincipal, newRatePct, newMonths);

  const oldMortgageInterest = oldMortgagePI * remainingMonths - currentBalance;
  const newMortgageInterest = newMortgagePI * newMonths - newLoanPrincipal;

  // Simulate separate high-APR debt payoff if consolidating debt
  let debtPayoffMonths: number | null = null;
  let debtTotalInterest = 0;
  let debtPaymentTooLow = false;
  const debtAprPct = Math.max(0, Math.min(60, input.debtAprPct));
  const debtMonthlyPayment = input.consolidatingDebt ? Math.max(0, input.debtMonthlyPayment) : 0;

  if (input.consolidatingDebt && debtBalance > 0) {
    const r = debtAprPct / 100 / 12;
    const minInterest = debtBalance * r;
    if (debtMonthlyPayment <= minInterest + 0.01) {
      debtPaymentTooLow = true;
      // Estimate 60-month fallback interest for warning display
      const fallbackPmt = calculateMonthlyPI(debtBalance, debtAprPct, 60);
      debtTotalInterest = fallbackPmt * 60 - debtBalance;
      debtPayoffMonths = null;
    } else {
      let rem = debtBalance;
      let m = 0;
      while (rem > 0.01 && m < 600) {
        const interest = rem * r;
        const prin = Math.min(rem, debtMonthlyPayment - interest);
        rem -= prin;
        debtTotalInterest += interest;
        m++;
      }
      debtPayoffMonths = m;
    }
  }

  const combinedOldMonthly = oldMortgagePI + debtMonthlyPayment;
  const monthlyCashFlowSavings = combinedOldMonthly - newMortgagePI;

  const totalOldDebt = currentBalance + debtBalance;
  const blendedOldAprPct =
    totalOldDebt > 0
      ? (currentBalance * oldRatePct + debtBalance * debtAprPct) / totalOldDebt
      : oldRatePct;

  const oldCombinedTotalInterest = oldMortgageInterest + debtTotalInterest;
  const netInterestDifference = oldCombinedTotalInterest - newMortgageInterest - closingCosts;

  return {
    currentLtvPct,
    newLoanPrincipal,
    newLtvPct,
    exceeds80Ltv,
    max80LtvCashOut,
    remainingEquity,
    oldMortgagePI,
    newMortgagePI,
    combinedOldMonthly,
    monthlyCashFlowSavings,
    blendedOldAprPct,
    oldMortgageInterest,
    debtPayoffMonths,
    debtTotalInterest,
    debtPaymentTooLow,
    newMortgageInterest,
    netInterestDifference,
    netCashProceedsToBorrower,
  };
}

/**
 * RFC-4180 compliant CSV exporter for year-by-year refinance comparison schedule.
 */
function csvEscape(val: string | number): string {
  const s = String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generateMortgageRefinanceCsv(
  result: RateTermRefiResult,
  headers: {
    year: string;
    month: string;
    oldBalance: string;
    newBalance: string;
    oldCumOutlay: string;
    newCumOutlay: string;
    cumCashFlowSavings: string;
    equityAdvantage: string;
    cumNetWorthSavings: string;
  }
): string {
  const rows: string[] = [
    [
      headers.year,
      headers.month,
      headers.oldBalance,
      headers.newBalance,
      headers.oldCumOutlay,
      headers.newCumOutlay,
      headers.cumCashFlowSavings,
      headers.equityAdvantage,
      headers.cumNetWorthSavings,
    ]
      .map(csvEscape)
      .join(","),
  ];

  for (const pt of result.yearlySeries) {
    rows.push(
      [
        pt.year,
        pt.month,
        pt.oldBalance.toFixed(2),
        pt.newBalance.toFixed(2),
        pt.oldCumOutlay.toFixed(2),
        pt.newCumOutlay.toFixed(2),
        pt.cumCashFlowSavings.toFixed(2),
        pt.equityAdvantage.toFixed(2),
        pt.cumNetWorthSavings.toFixed(2),
      ]
        .map(csvEscape)
        .join(",")
    );
  }

  return rows.join("\r\n");
}
