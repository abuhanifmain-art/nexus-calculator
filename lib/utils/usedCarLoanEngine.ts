/**
 * Pure TypeScript 3-Mode Used Car Loan, LTV/Equity & Deal Comparator Engine (Track B #34)
 * Supports:
 *  - Mode 1: Used Car Financing with Out-the-Door Sales Tax, Trade-In Equity / Negative Equity Roll-In,
 *            Optional Balloon Final Payment (DACH Ballonfinanzierung / Schlussrate), Extra Prepayment,
 *            Monthly/Biweekly frequency, 36/48/60/72m Term Matrix & Exact PAngV/TAEG Effective Yield
 *  - Mode 2: Book-Value LTV Ceiling (<=120%), Vehicle Age/Mileage Lender Caps, 20/4/10 Rule Scorecard &
 *            Month-by-Month Depreciated Value vs. Remaining Loan Balance (Underwater Risk Tracker)
 *  - Mode 3: Deal Comparator (CPO Markup vs. Credit Union Pre-Approval OR Balloon vs. Standard Loan)
 *  - RFC-4180 Formula-Safe CSV Schedule Exporter
 */

export type UsedCarFrequency = "monthly" | "biweekly";

export interface UsedCarLoanInputs {
  vehiclePrice: number;
  salesTaxPct: number;
  tradeInValue: number;
  tradeInPayoff: number;
  applyTradeInTaxCredit: boolean;
  titleDocFees: number;
  downPayment: number;
  aprPct: number;
  termMonths: number;
  balloonAmount: number;
  extraMonthlyPayment: number;
  paymentFrequency: UsedCarFrequency;
}

export interface UsedCarMonthRow {
  month: number;
  year: number;
  payment: number;
  principal: number;
  extraPrincipal: number;
  balloonPaid: number;
  interest: number;
  cumulativeInterest: number;
  balance: number;
}

export interface UsedCarYearRow {
  year: number;
  payment: number;
  principal: number;
  interest: number;
  cumulativeInterest: number;
  endingBalance: number;
}

export interface UsedCarTermRow {
  termMonths: number;
  monthlyPayment: number;
  totalInterest: number;
  totalLoanPayments: number;
  balanceAtMonth24: number;
}

export interface UsedCarLoanResult {
  vehiclePrice: number;
  salesTaxAmount: number;
  titleDocFees: number;
  outTheDoorPrice: number;
  netTradeInEquity: number;
  negativeEquityRolled: number;
  downPayment: number;
  financedPrincipal: number;
  effectiveBalloon: number;
  monthlyPayment: number;
  biweeklyPayment: number;
  effectiveAnnualRatePct: number;
  totalInterest: number;
  totalLoanPayments: number;
  totalVehicleCost: number;
  actualMonthsPaid: number;
  interestSavedByExtra: number;
  monthsSavedByExtra: number;
  termMatrix: UsedCarTermRow[];
  monthlySchedule: UsedCarMonthRow[];
  yearlySchedule: UsedCarYearRow[];
}

export interface UsedCarLtvInputs {
  vehiclePrice: number;
  downPayment: number;
  netTradeInEquity: number;
  financedPrincipal: number;
  bookRetailValue: number;
  vehicleAgeYears: number;
  vehicleMileage: number;
  termMonths: number;
  monthlyPayment: number;
  monthlyGrossIncome: number;
  monthlyInsuranceFuel: number;
  annualDepreciationPct: number;
  monthlySchedule: UsedCarMonthRow[];
}

export interface EquityCurvePoint {
  year: number;
  remainingBalance: number;
  estimatedCarValue: number;
  netEquity: number;
}

export interface UsedCarLtvResult {
  ltvPct: number;
  isLtvBankable: boolean;
  ageAtPayoffYears: number;
  isAgeEligible: boolean;
  isMileageEligible: boolean;
  downPaymentSharePct: number;
  rule20Pass: boolean;
  rule4Pass: boolean;
  totalMonthlyAutoCost: number;
  incomeSharePct: number;
  rule10Pass: boolean;
  underwaterMonthsCount: number;
  month24Balance: number;
  month24CarValue: number;
  month24Equity: number;
  equityCurve: EquityCurvePoint[];
}

export interface DealOfferInputs {
  price: number;
  downPayment: number;
  salesTaxPct: number;
  fees: number;
  aprPct: number;
  termMonths: number;
  balloonAmount: number;
}

export interface DealOfferSummary {
  outTheDoorPrice: number;
  financedPrincipal: number;
  effectiveBalloon: number;
  monthlyPayment: number;
  totalInterest: number;
  totalOutOfPocket: number;
}

export interface DealComparisonResult {
  dealA: DealOfferSummary;
  dealB: DealOfferSummary;
  monthlyDeltaBMinusA: number;
  interestDeltaBMinusA: number;
  totalCostDeltaBMinusA: number;
  winner: "A" | "B" | "tie";
}

export interface UsedCarCsvLabels {
  month: string;
  year: string;
  payment: string;
  principal: string;
  extraPrincipal: string;
  balloon: string;
  interest: string;
  cumulativeInterest: string;
  balance: string;
}

export const USED_CAR_CREDIT_TIERS = [
  { id: "superPrime", score: "781–850", usedApr: 6.29, newApr: 4.41 },
  { id: "prime", score: "661–780", usedApr: 8.81, newApr: 6.15 },
  { id: "nearPrime", score: "601–660", usedApr: 13.93, newApr: 9.71 },
  { id: "subprime", score: "501–600", usedApr: 19.1, newApr: 13.52 },
  { id: "deepSubprime", score: "300–500", usedApr: 21.62, newApr: 16.11 },
] as const;

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function computeMonthlyPaymentWithBalloon(
  principal: number,
  monthlyRate: number,
  months: number,
  balloon: number
): number {
  if (principal <= 0 || months <= 0) return 0;
  const effBalloon = Math.min(principal, Math.max(0, balloon));
  const amortPart = principal - effBalloon;
  if (monthlyRate <= 1e-12) {
    return amortPart / months;
  }
  const factor = Math.pow(1 + monthlyRate, months);
  const amortPmt = amortPart > 0 ? (amortPart * (monthlyRate * factor)) / (factor - 1) : 0;
  const balloonInterest = effBalloon * monthlyRate;
  return amortPmt + balloonInterest;
}

function simulateSchedule(
  principal: number,
  monthlyRate: number,
  months: number,
  balloon: number,
  extraMonthly: number
): {
  monthlyPayment: number;
  rows: UsedCarMonthRow[];
  totalInterest: number;
  totalLoanPayments: number;
} {
  if (principal <= 0 || months <= 0) {
    return { monthlyPayment: 0, rows: [], totalInterest: 0, totalLoanPayments: 0 };
  }
  const effBalloon = Math.min(principal * 0.75, Math.max(0, balloon));
  const scheduledPmt = computeMonthlyPaymentWithBalloon(principal, monthlyRate, months, effBalloon);

  const rows: UsedCarMonthRow[] = [];
  let balance = principal;
  let cumulativeInterest = 0;
  let totalLoanPayments = 0;

  for (let m = 1; m <= months && balance > 0.005; m++) {
    const interest = balance * monthlyRate;
    let scheduledPrincipal = Math.min(balance, Math.max(0, scheduledPmt - interest));
    let extraApplied = 0;
    let balloonPaid = 0;

    if (m === months) {
      // Final month clears remaining principal (amortizing slice + balloon)
      const remAfterScheduled = Math.max(0, balance - scheduledPrincipal);
      if (effBalloon > 0 && remAfterScheduled > 0.01) {
        balloonPaid = remAfterScheduled;
      } else {
        scheduledPrincipal = balance;
      }
    } else {
      const remAfterScheduled = Math.max(0, balance - scheduledPrincipal);
      extraApplied = Math.min(remAfterScheduled, extraMonthly);
    }

    const totalPrincipalReduction = scheduledPrincipal + extraApplied + balloonPaid;
    const payment = interest + totalPrincipalReduction;
    balance = Math.max(0, balance - totalPrincipalReduction);
    if (balance < 0.005) balance = 0;

    cumulativeInterest += interest;
    totalLoanPayments += payment;

    rows.push({
      month: m,
      year: Math.ceil(m / 12),
      payment,
      principal: scheduledPrincipal,
      extraPrincipal: extraApplied,
      balloonPaid,
      interest,
      cumulativeInterest,
      balance,
    });
  }

  return {
    monthlyPayment: scheduledPmt,
    rows,
    totalInterest: cumulativeInterest,
    totalLoanPayments,
  };
}

/**
 * Mode 1: Used Car Financing, Out-the-Door Tax/Fees, Negative Equity & Balloon Calculator
 */
export function calculateUsedCarLoan(inputs: UsedCarLoanInputs): UsedCarLoanResult {
  const vehiclePrice = clamp(inputs.vehiclePrice, 0, 500_000);
  const salesTaxPct = clamp(inputs.salesTaxPct, 0, 35);
  const tradeInValue = clamp(inputs.tradeInValue, 0, 500_000);
  const tradeInPayoff = clamp(inputs.tradeInPayoff, 0, 500_000);
  const titleDocFees = clamp(inputs.titleDocFees, 0, 25_000);
  const downPayment = clamp(inputs.downPayment, 0, 500_000);
  const aprPct = clamp(inputs.aprPct, 0, 50);
  const termMonths = Math.round(clamp(inputs.termMonths, 12, 84));
  const extraMonthly = clamp(inputs.extraMonthlyPayment, 0, 25_000);

  const taxableBase = inputs.applyTradeInTaxCredit
    ? Math.max(0, vehiclePrice - tradeInValue)
    : vehiclePrice;
  const salesTaxAmount = taxableBase * (salesTaxPct / 100);
  const outTheDoorPrice = vehiclePrice + salesTaxAmount + titleDocFees;

  const netTradeInEquity = tradeInValue - tradeInPayoff;
  const negativeEquityRolled = Math.max(0, -netTradeInEquity);
  const financedPrincipal = Math.max(0, outTheDoorPrice - downPayment - netTradeInEquity);
  const effectiveBalloon = Math.min(financedPrincipal * 0.75, clamp(inputs.balloonAmount, 0, 250_000));

  const monthlyRate = aprPct / 100 / 12;
  const effectiveAnnualRatePct = (Math.pow(1 + monthlyRate, 12) - 1) * 100;

  const actual = simulateSchedule(
    financedPrincipal,
    monthlyRate,
    termMonths,
    effectiveBalloon,
    extraMonthly
  );
  const baseline =
    extraMonthly > 0
      ? simulateSchedule(financedPrincipal, monthlyRate, termMonths, effectiveBalloon, 0)
      : actual;

  const interestSavedByExtra = Math.max(0, baseline.totalInterest - actual.totalInterest);
  const monthsSavedByExtra = Math.max(0, baseline.rows.length - actual.rows.length);

  const totalVehicleCost = outTheDoorPrice + negativeEquityRolled + actual.totalInterest;

  // Yearly summary aggregation
  const yearlyMap = new Map<number, UsedCarYearRow>();
  for (const r of actual.rows) {
    const existing = yearlyMap.get(r.year);
    const prinSlice = r.principal + r.extraPrincipal + r.balloonPaid;
    if (!existing) {
      yearlyMap.set(r.year, {
        year: r.year,
        payment: r.payment,
        principal: prinSlice,
        interest: r.interest,
        cumulativeInterest: r.cumulativeInterest,
        endingBalance: r.balance,
      });
    } else {
      existing.payment += r.payment;
      existing.principal += prinSlice;
      existing.interest += r.interest;
      existing.cumulativeInterest = r.cumulativeInterest;
      existing.endingBalance = r.balance;
    }
  }

  // Standard 36/48/60/72-month comparison matrix at current APR (standard full-amortizing loan)
  const termMatrix: UsedCarTermRow[] = [36, 48, 60, 72].map((mTerm) => {
    const sim = simulateSchedule(financedPrincipal, monthlyRate, mTerm, 0, 0);
    const row24 = sim.rows.find((r) => r.month === 24);
    return {
      termMonths: mTerm,
      monthlyPayment: sim.monthlyPayment,
      totalInterest: sim.totalInterest,
      totalLoanPayments: sim.totalLoanPayments,
      balanceAtMonth24: row24 ? row24.balance : 0,
    };
  });

  return {
    vehiclePrice,
    salesTaxAmount,
    titleDocFees,
    outTheDoorPrice,
    netTradeInEquity,
    negativeEquityRolled,
    downPayment,
    financedPrincipal,
    effectiveBalloon,
    monthlyPayment: actual.monthlyPayment,
    biweeklyPayment: actual.monthlyPayment / 2,
    effectiveAnnualRatePct,
    totalInterest: actual.totalInterest,
    totalLoanPayments: actual.totalLoanPayments,
    totalVehicleCost,
    actualMonthsPaid: actual.rows.length,
    interestSavedByExtra,
    monthsSavedByExtra,
    termMatrix,
    monthlySchedule: actual.rows,
    yearlySchedule: Array.from(yearlyMap.values()),
  };
}

/**
 * Mode 2: Used Car Book-Value LTV, Lender Eligibility, 20/4/10 Rule & Underwater Equity Tracker
 */
export function analyzeUsedCarLtvAndEquity(inputs: UsedCarLtvInputs): UsedCarLtvResult {
  const bookRetailValue = clamp(inputs.bookRetailValue, 1, 500_000);
  const vehiclePrice = clamp(inputs.vehiclePrice, 1, 500_000);
  const vehicleAgeYears = clamp(inputs.vehicleAgeYears, 0, 30);
  const vehicleMileage = clamp(inputs.vehicleMileage, 0, 500_000);
  const termMonths = Math.round(clamp(inputs.termMonths, 12, 84));
  const annualDep = clamp(inputs.annualDepreciationPct, 0, 35) / 100;
  const monthlyGrossIncome = clamp(inputs.monthlyGrossIncome, 0, 1_000_000);
  const monthlyInsFuel = clamp(inputs.monthlyInsuranceFuel, 0, 50_000);

  const ltvPct = (inputs.financedPrincipal / bookRetailValue) * 100;
  const isLtvBankable = ltvPct <= 120;

  const ageAtPayoffYears = vehicleAgeYears + termMonths / 12;
  const isAgeEligible = ageAtPayoffYears <= 12;
  const isMileageEligible = vehicleMileage <= 125_000;

  const upfrontEquity = inputs.downPayment + Math.max(0, inputs.netTradeInEquity);
  const downPaymentSharePct = (upfrontEquity / vehiclePrice) * 100;
  const rule20Pass = downPaymentSharePct >= 20;
  const rule4Pass = termMonths <= 48;

  const totalMonthlyAutoCost = inputs.monthlyPayment + monthlyInsFuel;
  const incomeSharePct =
    monthlyGrossIncome > 0 ? (totalMonthlyAutoCost / monthlyGrossIncome) * 100 : 0;
  const rule10Pass = monthlyGrossIncome > 0 ? incomeSharePct <= 10 : true;

  // Month-by-month underwater check
  let underwaterMonthsCount = 0;
  for (const row of inputs.monthlySchedule) {
    const carVal = bookRetailValue * Math.pow(1 - annualDep, row.month / 12);
    if (row.balance > carVal + 1) underwaterMonthsCount++;
  }

  const row24 = inputs.monthlySchedule.find((r) => r.month === 24);
  const month24Balance = row24 ? row24.balance : 0;
  const month24CarValue = bookRetailValue * Math.pow(1 - annualDep, 2);
  const month24Equity = month24CarValue - month24Balance;

  // Yearly equity curve (Year 0 .. totalYears)
  const totalYears = Math.max(1, Math.ceil(termMonths / 12));
  const equityCurve: EquityCurvePoint[] = [
    {
      year: 0,
      remainingBalance: inputs.financedPrincipal,
      estimatedCarValue: bookRetailValue,
      netEquity: bookRetailValue - inputs.financedPrincipal,
    },
  ];
  for (let yr = 1; yr <= totalYears; yr++) {
    const targetMonth = Math.min(termMonths, yr * 12);
    const matched = inputs.monthlySchedule.find((r) => r.month === targetMonth);
    const remainingBalance = matched ? matched.balance : 0;
    const estimatedCarValue = bookRetailValue * Math.pow(1 - annualDep, yr);
    equityCurve.push({
      year: yr,
      remainingBalance,
      estimatedCarValue,
      netEquity: estimatedCarValue - remainingBalance,
    });
  }

  return {
    ltvPct,
    isLtvBankable,
    ageAtPayoffYears,
    isAgeEligible,
    isMileageEligible,
    downPaymentSharePct,
    rule20Pass,
    rule4Pass,
    totalMonthlyAutoCost,
    incomeSharePct,
    rule10Pass,
    underwaterMonthsCount,
    month24Balance,
    month24CarValue,
    month24Equity,
    equityCurve,
  };
}

/**
 * Mode 3: Deal Comparator (CPO Markup vs. Credit Union Pre-Approval OR Balloon vs. Standard Loan)
 */
export function compareUsedCarDeals(
  offerA: DealOfferInputs,
  offerB: DealOfferInputs
): DealComparisonResult {
  const evalOffer = (o: DealOfferInputs): DealOfferSummary => {
    const res = calculateUsedCarLoan({
      vehiclePrice: o.price,
      salesTaxPct: o.salesTaxPct,
      tradeInValue: 0,
      tradeInPayoff: 0,
      applyTradeInTaxCredit: true,
      titleDocFees: o.fees,
      downPayment: o.downPayment,
      aprPct: o.aprPct,
      termMonths: o.termMonths,
      balloonAmount: o.balloonAmount,
      extraMonthlyPayment: 0,
      paymentFrequency: "monthly",
    });
    return {
      outTheDoorPrice: res.outTheDoorPrice,
      financedPrincipal: res.financedPrincipal,
      effectiveBalloon: res.effectiveBalloon,
      monthlyPayment: res.monthlyPayment,
      totalInterest: res.totalInterest,
      totalOutOfPocket: res.totalVehicleCost,
    };
  };

  const dealA = evalOffer(offerA);
  const dealB = evalOffer(offerB);
  const monthlyDeltaBMinusA = dealB.monthlyPayment - dealA.monthlyPayment;
  const interestDeltaBMinusA = dealB.totalInterest - dealA.totalInterest;
  const totalCostDeltaBMinusA = dealB.totalOutOfPocket - dealA.totalOutOfPocket;

  let winner: "A" | "B" | "tie" = "tie";
  if (totalCostDeltaBMinusA > 1) winner = "A";
  else if (totalCostDeltaBMinusA < -1) winner = "B";

  return {
    dealA,
    dealB,
    monthlyDeltaBMinusA,
    interestDeltaBMinusA,
    totalCostDeltaBMinusA,
    winner,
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
export function buildUsedCarLoanCsv(
  schedule: UsedCarMonthRow[],
  labels: UsedCarCsvLabels
): string {
  const header = [
    csvEscape(labels.month),
    csvEscape(labels.year),
    csvEscape(labels.payment),
    csvEscape(labels.principal),
    csvEscape(labels.extraPrincipal),
    csvEscape(labels.balloon),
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
      csvEscape(r.balloonPaid.toFixed(2)),
      csvEscape(r.interest.toFixed(2)),
      csvEscape(r.cumulativeInterest.toFixed(2)),
      csvEscape(r.balance.toFixed(2)),
    ].join(",")
  );

  return [header, ...body].join("\r\n");
}
