/**
 * Pure TypeScript APR / TAE / TAEG / PAngV Effektivzins Engine (2026)
 * Zero external dependencies — NaN-proof 64-step bracketed bisection IRR solver (0% rate safe!),
 * computes both US Nominal APR (CFPB Reg Z: r_m * 12) and EU/DACH Compounded Effective Rate
 * (TAE / TAEG / § 16 PAngV: (1 + r_m)^12 - 1), supports upfront vs rolled-in fees, recurring
 * insurance/fees, early-payoff horizon APR decay, Offer A vs Offer B comparator, APR <-> APY
 * converter, and RFC-4180 CSV export.
 */

export type AprMode = "loanApr" | "compare" | "convert";
export type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD";
export type FeeHandling = "upfront" | "rolledIn";
export type TermUnit = "years" | "months";
export type CompoundingFreq = "daily" | "monthly" | "quarterly" | "semiannual" | "annual" | "continuous";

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

export interface AprLoanInput {
  loanAmount: number;
  statedRatePct: number;
  termValue: number;
  termUnit: TermUnit;
  upfrontFees: number;
  discountPointsPct: number;
  feeHandling: FeeHandling;
  monthlyFee: number;
  holdingHorizonYears: number;
}

export interface HorizonRatePoint {
  years: number;
  months: number;
  usNominalAprPct: number;
  euEffectiveRatePct: number;
  remainingBalance: number;
  totalInterestToHorizon: number;
}

export interface AprLoanResult {
  loanAmount: number;
  financedPrincipal: number;
  totalUpfrontFees: number;
  discountPointsCost: number;
  netProceedsReceived: number;
  totalMonths: number;
  contractualMonthlyPI: number;
  monthlyFee: number;
  totalMonthlyOutflow: number;
  totalInterest: number;
  totalRecurringFees: number;
  totalAllInFees: number;
  totalCostOfCredit: number;
  totalPaymentsPlusUpfront: number;
  monthlyIrrPct: number;
  usNominalAprPct: number;
  euEffectiveRatePct: number;
  aprSpreadBps: number;
  euSpreadBps: number;
  horizonMonths: number;
  horizonUsAprPct: number;
  horizonEuRatePct: number;
  horizonTotalCost: number;
  horizonCurve: HorizonRatePoint[];
}

export interface OfferCompareResult {
  offerA: AprLoanResult;
  offerB: AprLoanResult;
  monthlyDiffAminusB: number;
  fullTermCostDiffAminusB: number;
  horizonCostDiffAminusB: number;
  breakEvenMonth: number | null;
  fullTermWinner: "A" | "B" | "tie";
  horizonWinner: "A" | "B" | "tie";
}

export interface CompoundingRow {
  freq: CompoundingFreq;
  periodsPerYear: number | null;
  nominalAprPct: number;
  effectiveApyPct: number;
  oneYearInterest: number;
}

export interface AprApyConversionResult {
  direction: "aprToApy" | "apyToApr";
  inputRatePct: number;
  selectedFreq: CompoundingFreq;
  convertedRatePct: number;
  referenceBalance: number;
  selectedOneYearInterest: number;
  rows: CompoundingRow[];
}

export interface AprPreset {
  id: string;
  currency: CurrencyCode;
  offerA: AprLoanInput;
  offerB: AprLoanInput;
}

export const APR_PRESETS: AprPreset[] = [
  {
    id: "us_mortgage",
    currency: "USD",
    offerA: {
      loanAmount: 300000,
      statedRatePct: 6.25,
      termValue: 30,
      termUnit: "years",
      upfrontFees: 6500,
      discountPointsPct: 0,
      feeHandling: "upfront",
      monthlyFee: 0,
      holdingHorizonYears: 7,
    },
    offerB: {
      loanAmount: 300000,
      statedRatePct: 6.625,
      termValue: 30,
      termUnit: "years",
      upfrontFees: 0,
      discountPointsPct: 0,
      feeHandling: "upfront",
      monthlyFee: 0,
      holdingHorizonYears: 7,
    },
  },
  {
    id: "es_hipoteca",
    currency: "EUR",
    offerA: {
      loanAmount: 200000,
      statedRatePct: 3.5,
      termValue: 20,
      termUnit: "years",
      upfrontFees: 4000,
      discountPointsPct: 0,
      feeHandling: "upfront",
      monthlyFee: 35,
      holdingHorizonYears: 7,
    },
    offerB: {
      loanAmount: 200000,
      statedRatePct: 3.85,
      termValue: 20,
      termUnit: "years",
      upfrontFees: 0,
      discountPointsPct: 0,
      feeHandling: "upfront",
      monthlyFee: 0,
      holdingHorizonYears: 7,
    },
  },
  {
    id: "fr_credit",
    currency: "EUR",
    offerA: {
      loanAmount: 220000,
      statedRatePct: 3.6,
      termValue: 20,
      termUnit: "years",
      upfrontFees: 3200,
      discountPointsPct: 0,
      feeHandling: "upfront",
      monthlyFee: 55,
      holdingHorizonYears: 7,
    },
    offerB: {
      loanAmount: 220000,
      statedRatePct: 3.95,
      termValue: 20,
      termUnit: "years",
      upfrontFees: 1000,
      discountPointsPct: 0,
      feeHandling: "upfront",
      monthlyFee: 35,
      holdingHorizonYears: 7,
    },
  },
  {
    id: "de_darlehen",
    currency: "EUR",
    offerA: {
      loanAmount: 100000,
      statedRatePct: 5.0,
      termValue: 10,
      termUnit: "years",
      upfrontFees: 2500,
      discountPointsPct: 0,
      feeHandling: "upfront",
      monthlyFee: 0,
      holdingHorizonYears: 5,
    },
    offerB: {
      loanAmount: 100000,
      statedRatePct: 5.4,
      termValue: 10,
      termUnit: "years",
      upfrontFees: 0,
      discountPointsPct: 0,
      feeHandling: "upfront",
      monthlyFee: 0,
      holdingHorizonYears: 5,
    },
  },
];

/**
 * Standard fixed-rate amortizing monthly payment (0% rate safe).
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
 * Exact remaining balance after `paidMonths` payments on an amortizing loan.
 */
export function remainingBalanceAfterMonths(
  principal: number,
  annualRatePct: number,
  totalMonths: number,
  paidMonths: number
): number {
  const n = Math.max(1, Math.round(totalMonths));
  const k = Math.max(0, Math.min(n, Math.round(paidMonths)));
  if (k === 0) return Math.max(0, principal);
  if (k >= n) return 0;
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return Math.max(0, principal * (1 - k / n));
  const pmt = calculateMonthlyPI(principal, annualRatePct, n);
  const factor = Math.pow(1 + r, k);
  return Math.max(0, principal * factor - pmt * ((factor - 1) / r));
}

/**
 * Guaranteed-convergence 64-step bracketed bisection monthly IRR solver.
 * Handles 0% stated rate + fees, high fees, recurring fees, and early-payoff balloons with ZERO NaN risk.
 */
export function solveMonthlyIrr(
  netProceeds: number,
  monthlyOutflow: number,
  months: number,
  balloonAtEnd = 0
): number {
  const n = Math.max(1, Math.round(months));
  if (netProceeds <= 0 || monthlyOutflow < 0) return 0;
  const totalOut = monthlyOutflow * n + Math.max(0, balloonAtEnd);
  if (totalOut <= netProceeds + 1e-9) return 0;

  const pv = (r: number) => {
    const annuity =
      r === 0 ? monthlyOutflow * n : monthlyOutflow * ((1 - Math.pow(1 + r, -n)) / r);
    const balPv = balloonAtEnd > 0 ? balloonAtEnd * Math.pow(1 + r, -n) : 0;
    return annuity + balPv;
  };

  let lo = 0;
  let hi = 0.05; // 60% annual nominal initial upper bound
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
  return (lo + hi) / 2;
}

/**
 * Mode 1: Full Loan APR (US Reg Z) + Compounded EU Effective Rate (TAE / TAEG / § 16 PAngV)
 * with early-payoff horizon effective rate decay curve.
 */
export function calculateLoanApr(input: AprLoanInput): AprLoanResult {
  const loanAmount = Math.max(100, input.loanAmount);
  const statedRatePct = Math.max(0, Math.min(60, input.statedRatePct));
  const totalMonths = Math.max(
    1,
    Math.min(
      600,
      Math.round(input.termUnit === "years" ? Math.max(0.5, input.termValue) * 12 : Math.max(1, input.termValue))
    )
  );
  const baseUpfront = Math.max(0, input.upfrontFees);
  const discountPointsCost = (loanAmount * Math.max(0, Math.min(10, input.discountPointsPct))) / 100;
  const totalUpfrontFees = baseUpfront + discountPointsCost;
  const monthlyFee = Math.max(0, input.monthlyFee);

  const isRolledIn = input.feeHandling === "rolledIn";
  const financedPrincipal = isRolledIn ? loanAmount + totalUpfrontFees : loanAmount;
  const netProceedsReceived = isRolledIn
    ? loanAmount
    : Math.max(1, loanAmount - totalUpfrontFees);

  const contractualMonthlyPI = calculateMonthlyPI(financedPrincipal, statedRatePct, totalMonths);
  const totalMonthlyOutflow = contractualMonthlyPI + monthlyFee;

  const totalInterest = Math.max(0, contractualMonthlyPI * totalMonths - financedPrincipal);
  const totalRecurringFees = monthlyFee * totalMonths;
  const totalAllInFees = totalUpfrontFees + totalRecurringFees;
  const totalCostOfCredit = totalInterest + totalAllInFees;
  const totalPaymentsPlusUpfront = loanAmount + totalCostOfCredit;

  // Full-term monthly IRR -> US Nominal APR & EU Compounded TAE/TAEG/PAngV
  const fullMonthlyIrr = solveMonthlyIrr(netProceedsReceived, totalMonthlyOutflow, totalMonths, 0);
  const usNominalAprPct = fullMonthlyIrr * 12 * 100;
  const euEffectiveRatePct = (Math.pow(1 + fullMonthlyIrr, 12) - 1) * 100;

  const aprSpreadBps = Math.round((usNominalAprPct - statedRatePct) * 100);
  const euSpreadBps = Math.round((euEffectiveRatePct - statedRatePct) * 100);

  // Horizon evaluation
  const requestedHorizonMonths = Math.max(1, Math.round(Math.max(0.5, input.holdingHorizonYears) * 12));
  const horizonMonths = Math.min(totalMonths, requestedHorizonMonths);
  const horizonBal = remainingBalanceAfterMonths(
    financedPrincipal,
    statedRatePct,
    totalMonths,
    horizonMonths
  );
  const horizonIrr = solveMonthlyIrr(netProceedsReceived, totalMonthlyOutflow, horizonMonths, horizonBal);
  const horizonUsAprPct = horizonIrr * 12 * 100;
  const horizonEuRatePct = (Math.pow(1 + horizonIrr, 12) - 1) * 100;
  const horizonCashPaid = totalMonthlyOutflow * horizonMonths + (isRolledIn ? 0 : totalUpfrontFees);
  const horizonTotalCost = Math.max(0, horizonCashPaid + horizonBal - loanAmount);

  // Build Early-Payoff Decay Curve
  const fullYears = totalMonths / 12;
  const rawYearMarks = [1, 2, 3, 5, 7, 10, 15, 20, 25, 30].filter((y) => y < fullYears - 0.1);
  const monthMarks = Array.from(
    new Set([...rawYearMarks.map((y) => Math.round(y * 12)), totalMonths])
  ).sort((a, b) => a - b);

  const horizonCurve: HorizonRatePoint[] = monthMarks.map((m) => {
    const rem = remainingBalanceAfterMonths(financedPrincipal, statedRatePct, totalMonths, m);
    const irr = solveMonthlyIrr(netProceedsReceived, totalMonthlyOutflow, m, rem);
    const paidPI = contractualMonthlyPI * m;
    const prinReduced = financedPrincipal - rem;
    const intPaid = Math.max(0, paidPI - prinReduced);
    return {
      years: Number((m / 12).toFixed(1)),
      months: m,
      usNominalAprPct: irr * 12 * 100,
      euEffectiveRatePct: (Math.pow(1 + irr, 12) - 1) * 100,
      remainingBalance: rem,
      totalInterestToHorizon: intPaid,
    };
  });

  return {
    loanAmount,
    financedPrincipal,
    totalUpfrontFees,
    discountPointsCost,
    netProceedsReceived,
    totalMonths,
    contractualMonthlyPI,
    monthlyFee,
    totalMonthlyOutflow,
    totalInterest,
    totalRecurringFees,
    totalAllInFees,
    totalCostOfCredit,
    totalPaymentsPlusUpfront,
    monthlyIrrPct: fullMonthlyIrr * 100,
    usNominalAprPct,
    euEffectiveRatePct,
    aprSpreadBps,
    euSpreadBps,
    horizonMonths,
    horizonUsAprPct,
    horizonEuRatePct,
    horizonTotalCost,
    horizonCurve,
  };
}

/**
 * Mode 2: Offer A vs Offer B Head-to-Head Comparator with exact true-cost Break-Even Month.
 */
export function compareLoanOffers(
  inputA: AprLoanInput,
  inputB: AprLoanInput
): OfferCompareResult {
  const offerA = calculateLoanApr(inputA);
  const offerB = calculateLoanApr(inputB);

  const monthlyDiffAminusB = offerA.totalMonthlyOutflow - offerB.totalMonthlyOutflow;
  const fullTermCostDiffAminusB = offerA.totalCostOfCredit - offerB.totalCostOfCredit;
  const horizonCostDiffAminusB = offerA.horizonTotalCost - offerB.horizonTotalCost;

  // Compute exact month when the initially more expensive upfront offer crosses over to lower total cost
  const maxMonths = Math.max(offerA.totalMonths, offerB.totalMonths);
  const costAtMonth = (res: AprLoanResult, inp: AprLoanInput, m: number) => {
    const k = Math.min(m, res.totalMonths);
    const rem = remainingBalanceAfterMonths(res.financedPrincipal, inp.statedRatePct, res.totalMonths, k);
    const upfrontCash = inp.feeHandling === "rolledIn" ? 0 : res.totalUpfrontFees;
    return res.totalMonthlyOutflow * k + upfrontCash + rem - res.loanAmount;
  };

  let breakEvenMonth: number | null = null;
  const initDiff = costAtMonth(offerA, inputA, 0) - costAtMonth(offerB, inputB, 0);
  if (Math.abs(initDiff) > 1) {
    for (let m = 1; m <= maxMonths; m++) {
      const diff = costAtMonth(offerA, inputA, m) - costAtMonth(offerB, inputB, m);
      if ((initDiff > 0 && diff <= 0) || (initDiff < 0 && diff >= 0)) {
        breakEvenMonth = m;
        break;
      }
    }
  }

  const fullTermWinner: "A" | "B" | "tie" =
    Math.abs(fullTermCostDiffAminusB) < 25 ? "tie" : fullTermCostDiffAminusB < 0 ? "A" : "B";
  const horizonWinner: "A" | "B" | "tie" =
    Math.abs(horizonCostDiffAminusB) < 25 ? "tie" : horizonCostDiffAminusB < 0 ? "A" : "B";

  return {
    offerA,
    offerB,
    monthlyDiffAminusB,
    fullTermCostDiffAminusB,
    horizonCostDiffAminusB,
    breakEvenMonth,
    fullTermWinner,
    horizonWinner,
  };
}

const FREQ_PERIODS: Record<CompoundingFreq, number | null> = {
  daily: 365,
  monthly: 12,
  quarterly: 4,
  semiannual: 2,
  annual: 1,
  continuous: null,
};

/**
 * Mode 3: APR <-> APY / EAR / TAE Compounding Converter across all 6 standard compounding frequencies.
 */
export function convertAprApy(
  direction: "aprToApy" | "apyToApr",
  inputRatePct: number,
  selectedFreq: CompoundingFreq,
  referenceBalance = 10000
): AprApyConversionResult {
  const rate = Math.max(0, Math.min(100, inputRatePct)) / 100;
  const bal = Math.max(0, referenceBalance);

  const calcRow = (freq: CompoundingFreq): CompoundingRow => {
    const m = FREQ_PERIODS[freq];
    if (direction === "aprToApy") {
      const eff = m === null ? Math.exp(rate) - 1 : Math.pow(1 + rate / m, m) - 1;
      return {
        freq,
        periodsPerYear: m,
        nominalAprPct: rate * 100,
        effectiveApyPct: eff * 100,
        oneYearInterest: bal * eff,
      };
    }
    const nom = m === null ? Math.log(1 + rate) : m * (Math.pow(1 + rate, 1 / m) - 1);
    return {
      freq,
      periodsPerYear: m,
      nominalAprPct: nom * 100,
      effectiveApyPct: rate * 100,
      oneYearInterest: bal * rate,
    };
  };

  const order: CompoundingFreq[] = ["daily", "monthly", "quarterly", "semiannual", "annual", "continuous"];
  const rows = order.map(calcRow);
  const selectedRow = rows.find((r) => r.freq === selectedFreq) || rows[1];

  return {
    direction,
    inputRatePct: rate * 100,
    selectedFreq,
    convertedRatePct:
      direction === "aprToApy" ? selectedRow.effectiveApyPct : selectedRow.nominalAprPct,
    referenceBalance: bal,
    selectedOneYearInterest: selectedRow.oneYearInterest,
    rows,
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
 * RFC-4180 CSV exporter for Early-Payoff Effective APR / TAE Sensitivity Schedule.
 */
export function generateAprCsv(
  result: AprLoanResult,
  headers: {
    years: string;
    months: string;
    usApr: string;
    euEffective: string;
    remainingBalance: string;
    cumInterest: string;
  }
): string {
  const rows: string[] = [
    [
      headers.years,
      headers.months,
      headers.usApr,
      headers.euEffective,
      headers.remainingBalance,
      headers.cumInterest,
    ]
      .map(csvEscape)
      .join(","),
  ];

  for (const pt of result.horizonCurve) {
    rows.push(
      [
        pt.years,
        pt.months,
        pt.usNominalAprPct.toFixed(3),
        pt.euEffectiveRatePct.toFixed(3),
        pt.remainingBalance.toFixed(2),
        pt.totalInterestToHorizon.toFixed(2),
      ]
        .map(csvEscape)
        .join(",")
    );
  }

  return rows.join("\r\n");
}
