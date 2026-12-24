/**
 * Universal Fixed-Term Payment, Inverse Fixed-Payment Term Solver,
 * Biweekly Accelerator & Canadian Semi-Annual Compounding Engine.
 * Pure TypeScript, zero external dependencies.
 */

export type CompoundingMode = "monthly" | "canadian_semiannual";

export interface PaymentInput {
  loanAmount: number;
  downPayment: number;
  annualRatePct: number;
  termMonths: number;
  compoundingMode: CompoundingMode;
  extraMonthlyPayment: number;
  oneTimePrepayment: number;
  oneTimePrepaymentMonth: number;
}

export interface PaymentMonthRow {
  month: number;
  payment: number;
  scheduledPrincipal: number;
  extraPrincipal: number;
  interest: number;
  cumulativeInterest: number;
  endingBalance: number;
  baselineBalance: number;
}

export interface PaymentYearRow {
  year: number;
  annualPayment: number;
  annualPrincipal: number;
  annualInterest: number;
  cumulativeInterest: number;
  endingBalance: number;
  baselineBalance: number;
}

export interface PaymentTermRow {
  termMonths: number;
  monthlyPayment: number;
  totalInterest: number;
  totalPaid: number;
  interestPctOfPrincipal: number;
  isCurrent: boolean;
}

export interface FixedTermPaymentResult {
  status: "ok" | "invalid";
  grossAmount: number;
  downPayment: number;
  principal: number;
  annualRatePct: number;
  monthlyRatePct: number;
  effectiveAnnualRatePct: number;
  compoundingMode: CompoundingMode;
  termMonths: number;

  scheduledMonthlyPayment: number;
  baseTotalInterest: number;
  acceleratedTotalInterest: number;
  interestSaved: number;
  baseTotalPaid: number;
  acceleratedTotalPaid: number;
  basePayoffMonths: number;
  acceleratedPayoffMonths: number;
  monthsSaved: number;
  hasPrepayment: boolean;

  month1Interest: number;
  month1Principal: number;
  interestShareOfTotalPct: number;

  termComparison: PaymentTermRow[];
  monthlySchedule: PaymentMonthRow[];
  yearlySchedule: PaymentYearRow[];
}

export interface FixedPaymentTermInput {
  principal: number;
  annualRatePct: number;
  targetMonthlyPayment: number;
  compoundingMode: CompoundingMode;
}

export interface BudgetBoostScenario {
  boostPct: number;
  monthlyPayment: number;
  payoffMonths: number;
  monthsSaved: number;
  totalInterest: number;
  interestSaved: number;
}

export interface FixedPaymentTermResult {
  status: "ok" | "negative_amortization" | "invalid";
  principal: number;
  targetMonthlyPayment: number;
  minPaymentToCoverInterest: number;
  exactMonths: number;
  payoffMonths: number;
  payoffYears: number;
  payoffRemMonths: number;
  finalPayment: number;
  totalInterest: number;
  totalPaid: number;
  scenarios: BudgetBoostScenario[];
}

export interface BiweeklyComparisonInput {
  principal: number;
  annualRatePct: number;
  termMonths: number;
  compoundingMode: CompoundingMode;
}

export interface BiweeklyComparisonResult {
  status: "ok" | "invalid";
  principal: number;
  monthlyPayment: number;
  biweeklyPayment: number;
  monthlyPayoffMonths: number;
  biweeklyPayoffPeriods: number;
  biweeklyPayoffMonthsEq: number;
  monthsSaved: number;
  monthlyTotalInterest: number;
  biweeklyTotalInterest: number;
  interestSaved: number;
  monthlyTotalPaid: number;
  biweeklyTotalPaid: number;
  annualExtraEquivalent: number;
}

export const DEFAULT_PAYMENT_INPUT: PaymentInput = {
  loanAmount: 20000,
  downPayment: 0,
  annualRatePct: 6.5,
  termMonths: 60,
  compoundingMode: "monthly",
  extraMonthlyPayment: 0,
  oneTimePrepayment: 0,
  oneTimePrepaymentMonth: 12,
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

export function getPeriodicMonthlyRate(
  annualRatePct: number,
  compoundingMode: CompoundingMode = "monthly",
): number {
  const rAnn = Math.max(0, annualRatePct) / 100;
  if (rAnn <= 1e-13) return 0;
  if (compoundingMode === "canadian_semiannual") {
    return Math.pow(1 + rAnn / 2, 1 / 6) - 1;
  }
  return rAnn / 12;
}

export function calcAnnuityPayment(
  principal: number,
  monthlyRateDec: number,
  nMonths: number,
): number {
  if (principal <= 0 || nMonths <= 0) return 0;
  if (monthlyRateDec <= 1e-13) return principal / nMonths;
  const f = Math.pow(1 + monthlyRateDec, nMonths);
  return (principal * monthlyRateDec * f) / (f - 1);
}

/**
 * Mode 1: Fixed-Term Payment, Amortization, Prepayment (Sondertilgung) & Term Matrix
 */
export function solveFixedTermPayment(raw: PaymentInput): FixedTermPaymentResult {
  const grossAmount = clamp(raw.loanAmount, 0, 1e9);
  const downPayment = clamp(raw.downPayment, 0, grossAmount);
  const principal = Math.max(0, grossAmount - downPayment);
  const annualRatePct = clamp(raw.annualRatePct, 0, 60);
  const termMonths = Math.round(clamp(raw.termMonths, 0, 480));
  const compoundingMode: CompoundingMode =
    raw.compoundingMode === "canadian_semiannual" ? "canadian_semiannual" : "monthly";
  const extraMonthlyPayment = clamp(raw.extraMonthlyPayment, 0, 1e8);
  const oneTimePrepayment = clamp(raw.oneTimePrepayment, 0, 1e9);
  const oneTimePrepaymentMonth = Math.round(
    clamp(raw.oneTimePrepaymentMonth, 1, Math.max(1, termMonths)),
  );

  if (principal <= 0 || termMonths <= 0) {
    return {
      status: "invalid",
      grossAmount,
      downPayment,
      principal,
      annualRatePct,
      monthlyRatePct: 0,
      effectiveAnnualRatePct: 0,
      compoundingMode,
      termMonths,
      scheduledMonthlyPayment: 0,
      baseTotalInterest: 0,
      acceleratedTotalInterest: 0,
      interestSaved: 0,
      baseTotalPaid: 0,
      acceleratedTotalPaid: 0,
      basePayoffMonths: 0,
      acceleratedPayoffMonths: 0,
      monthsSaved: 0,
      hasPrepayment: false,
      month1Interest: 0,
      month1Principal: 0,
      interestShareOfTotalPct: 0,
      termComparison: [],
      monthlySchedule: [],
      yearlySchedule: [],
    };
  }

  const rMonthly = getPeriodicMonthlyRate(annualRatePct, compoundingMode);
  const effectiveAnnualRatePct = (Math.pow(1 + rMonthly, 12) - 1) * 100;
  const scheduledMonthlyPayment = calcAnnuityPayment(principal, rMonthly, termMonths);

  // Baseline schedule
  const baseBalances: number[] = [];
  let baseBal = principal;
  let baseTotalInterest = 0;
  for (let m = 1; m <= termMonths; m++) {
    const interest = baseBal * rMonthly;
    let prin = scheduledMonthlyPayment - interest;
    if (m === termMonths || prin >= baseBal) prin = baseBal;
    baseBal = Math.max(0, baseBal - prin);
    baseTotalInterest += interest;
    baseBalances.push(baseBal);
  }
  const baseTotalPaid = principal + baseTotalInterest;

  // Accelerated schedule
  const hasPrepayment = extraMonthlyPayment > 0 || oneTimePrepayment > 0;
  const monthlySchedule: PaymentMonthRow[] = [];
  const yearlySchedule: PaymentYearRow[] = [];

  let bal = principal;
  let cumInt = 0;
  let month1Interest = 0;
  let month1Principal = 0;
  let yrPay = 0;
  let yrPrin = 0;
  let yrInt = 0;

  for (let m = 1; m <= termMonths && bal > 1e-6; m++) {
    const interest = bal * rMonthly;
    let schedPrin = scheduledMonthlyPayment - interest;
    if (m === termMonths || schedPrin >= bal) {
      schedPrin = bal;
    }
    const afterSched = Math.max(0, bal - schedPrin);

    let extraPrin = extraMonthlyPayment + (m === oneTimePrepaymentMonth ? oneTimePrepayment : 0);
    if (extraPrin > afterSched) extraPrin = afterSched;

    const totalPrin = schedPrin + extraPrin;
    const actualPayment = totalPrin + interest;
    bal = Math.max(0, bal - totalPrin);
    cumInt += interest;

    if (m === 1) {
      month1Interest = interest;
      month1Principal = schedPrin;
    }

    const baseBalanceAtM = baseBalances[m - 1] ?? 0;
    monthlySchedule.push({
      month: m,
      payment: actualPayment,
      scheduledPrincipal: schedPrin,
      extraPrincipal: extraPrin,
      interest,
      cumulativeInterest: cumInt,
      endingBalance: bal,
      baselineBalance: baseBalanceAtM,
    });

    yrPay += actualPayment;
    yrPrin += totalPrin;
    yrInt += interest;

    if (m % 12 === 0 || bal <= 1e-6 || m === termMonths) {
      yearlySchedule.push({
        year: Math.ceil(m / 12),
        annualPayment: yrPay,
        annualPrincipal: yrPrin,
        annualInterest: yrInt,
        cumulativeInterest: cumInt,
        endingBalance: bal,
        baselineBalance: baseBalanceAtM,
      });
      yrPay = 0;
      yrPrin = 0;
      yrInt = 0;
    }
  }

  const acceleratedPayoffMonths = monthlySchedule.length;
  const monthsSaved = Math.max(0, termMonths - acceleratedPayoffMonths);
  const acceleratedTotalInterest = cumInt;
  const interestSaved = Math.max(0, baseTotalInterest - acceleratedTotalInterest);
  const acceleratedTotalPaid = principal + acceleratedTotalInterest;
  const interestShareOfTotalPct =
    acceleratedTotalPaid > 0 ? (acceleratedTotalInterest / acceleratedTotalPaid) * 100 : 0;

  // Live Term Comparison Matrix (24..120m + current term)
  const candidates = Array.from(new Set([24, 36, 48, 60, 72, 84, 120, termMonths])).sort(
    (a, b) => a - b,
  );
  const termComparison: PaymentTermRow[] = candidates.map((t) => {
    const pmt = calcAnnuityPayment(principal, rMonthly, t);
    const tPaid = pmt * t;
    const tInt = Math.max(0, tPaid - principal);
    return {
      termMonths: t,
      monthlyPayment: pmt,
      totalInterest: tInt,
      totalPaid: tPaid,
      interestPctOfPrincipal: principal > 0 ? (tInt / principal) * 100 : 0,
      isCurrent: t === termMonths,
    };
  });

  return {
    status: "ok",
    grossAmount,
    downPayment,
    principal,
    annualRatePct,
    monthlyRatePct: rMonthly * 100,
    effectiveAnnualRatePct,
    compoundingMode,
    termMonths,
    scheduledMonthlyPayment,
    baseTotalInterest,
    acceleratedTotalInterest,
    interestSaved,
    baseTotalPaid,
    acceleratedTotalPaid,
    basePayoffMonths: termMonths,
    acceleratedPayoffMonths,
    monthsSaved,
    hasPrepayment,
    month1Interest,
    month1Principal,
    interestShareOfTotalPct,
    termComparison,
    monthlySchedule,
    yearlySchedule,
  };
}

/**
 * Helper to simulate paying a fixed monthly payment C until principal reaches 0.
 */
function simulateFixedPayment(
  principal: number,
  rMonthly: number,
  monthlyPayment: number,
): { months: number; totalInterest: number; finalPayment: number } {
  let bal = principal;
  let totInt = 0;
  let months = 0;
  let lastPay = 0;
  while (bal > 1e-4 && months < 1200) {
    months += 1;
    const interest = bal * rMonthly;
    const prin = Math.min(bal, monthlyPayment - interest);
    lastPay = prin + interest;
    bal = Math.max(0, bal - prin);
    totInt += interest;
  }
  return { months, totalInterest: totInt, finalPayment: lastPay };
}

/**
 * Mode 2: Fixed-Payment Term & Payoff Solver (Inverse n = ln(C / (C - P*r)) / ln(1 + r))
 */
export function solveFixedPaymentTerm(raw: FixedPaymentTermInput): FixedPaymentTermResult {
  const principal = clamp(raw.principal, 0, 1e9);
  const annualRatePct = clamp(raw.annualRatePct, 0, 60);
  const targetMonthlyPayment = clamp(raw.targetMonthlyPayment, 0, 1e8);
  const compoundingMode: CompoundingMode =
    raw.compoundingMode === "canadian_semiannual" ? "canadian_semiannual" : "monthly";

  if (principal <= 0 || targetMonthlyPayment <= 0) {
    return {
      status: "invalid",
      principal,
      targetMonthlyPayment,
      minPaymentToCoverInterest: 0,
      exactMonths: 0,
      payoffMonths: 0,
      payoffYears: 0,
      payoffRemMonths: 0,
      finalPayment: 0,
      totalInterest: 0,
      totalPaid: 0,
      scenarios: [],
    };
  }

  const rMonthly = getPeriodicMonthlyRate(annualRatePct, compoundingMode);
  const minPaymentToCoverInterest = principal * rMonthly;

  if (targetMonthlyPayment <= minPaymentToCoverInterest + 0.01) {
    return {
      status: "negative_amortization",
      principal,
      targetMonthlyPayment,
      minPaymentToCoverInterest,
      exactMonths: 0,
      payoffMonths: 0,
      payoffYears: 0,
      payoffRemMonths: 0,
      finalPayment: 0,
      totalInterest: 0,
      totalPaid: 0,
      scenarios: [],
    };
  }

  const exactMonths =
    rMonthly > 1e-13
      ? Math.log(targetMonthlyPayment / (targetMonthlyPayment - minPaymentToCoverInterest)) /
        Math.log(1 + rMonthly)
      : principal / targetMonthlyPayment;

  const base = simulateFixedPayment(principal, rMonthly, targetMonthlyPayment);
  const payoffYears = Math.floor(base.months / 12);
  const payoffRemMonths = base.months % 12;

  const scenarios: BudgetBoostScenario[] = [10, 25, 50].map((boostPct) => {
    const pmt = targetMonthlyPayment * (1 + boostPct / 100);
    const sim = simulateFixedPayment(principal, rMonthly, pmt);
    return {
      boostPct,
      monthlyPayment: pmt,
      payoffMonths: sim.months,
      monthsSaved: Math.max(0, base.months - sim.months),
      totalInterest: sim.totalInterest,
      interestSaved: Math.max(0, base.totalInterest - sim.totalInterest),
    };
  });

  return {
    status: "ok",
    principal,
    targetMonthlyPayment,
    minPaymentToCoverInterest,
    exactMonths,
    payoffMonths: base.months,
    payoffYears,
    payoffRemMonths,
    finalPayment: base.finalPayment,
    totalInterest: base.totalInterest,
    totalPaid: principal + base.totalInterest,
    scenarios,
  };
}

/**
 * Mode 3: Accelerated Biweekly (26 half-payments/yr = 13 monthly/yr) vs. Standard Monthly
 */
export function solveBiweeklyComparison(raw: BiweeklyComparisonInput): BiweeklyComparisonResult {
  const principal = clamp(raw.principal, 0, 1e9);
  const annualRatePct = clamp(raw.annualRatePct, 0, 60);
  const termMonths = Math.round(clamp(raw.termMonths, 0, 480));
  const compoundingMode: CompoundingMode =
    raw.compoundingMode === "canadian_semiannual" ? "canadian_semiannual" : "monthly";

  if (principal <= 0 || termMonths <= 0) {
    return {
      status: "invalid",
      principal,
      monthlyPayment: 0,
      biweeklyPayment: 0,
      monthlyPayoffMonths: 0,
      biweeklyPayoffPeriods: 0,
      biweeklyPayoffMonthsEq: 0,
      monthsSaved: 0,
      monthlyTotalInterest: 0,
      biweeklyTotalInterest: 0,
      interestSaved: 0,
      monthlyTotalPaid: 0,
      biweeklyTotalPaid: 0,
      annualExtraEquivalent: 0,
    };
  }

  const rMonthly = getPeriodicMonthlyRate(annualRatePct, compoundingMode);
  const monthlyPayment = calcAnnuityPayment(principal, rMonthly, termMonths);
  const monthlyTotalPaid = monthlyPayment * termMonths;
  const monthlyTotalInterest = Math.max(0, monthlyTotalPaid - principal);

  const biweeklyPayment = monthlyPayment / 2;
  const rAnn = annualRatePct / 100;
  const rBiweekly =
    rAnn <= 1e-13
      ? 0
      : compoundingMode === "canadian_semiannual"
        ? Math.pow(1 + rAnn / 2, 1 / 13) - 1
        : rAnn / 26;

  let bal = principal;
  let bwInt = 0;
  let periods = 0;
  while (bal > 1e-4 && periods < 2600) {
    periods += 1;
    const interest = bal * rBiweekly;
    const prin = Math.min(bal, biweeklyPayment - interest);
    if (prin <= 0) break;
    bal = Math.max(0, bal - prin);
    bwInt += interest;
  }

  const biweeklyPayoffMonthsEq = (periods * 12) / 26;
  const monthsSaved = Math.max(0, termMonths - biweeklyPayoffMonthsEq);
  const interestSaved = Math.max(0, monthlyTotalInterest - bwInt);

  return {
    status: "ok",
    principal,
    monthlyPayment,
    biweeklyPayment,
    monthlyPayoffMonths: termMonths,
    biweeklyPayoffPeriods: periods,
    biweeklyPayoffMonthsEq,
    monthsSaved,
    monthlyTotalInterest,
    biweeklyTotalInterest: bwInt,
    interestSaved,
    monthlyTotalPaid,
    biweeklyTotalPaid: principal + bwInt,
    annualExtraEquivalent: monthlyPayment,
  };
}

/**
 * RFC-4180 CSV export for Monthly or Yearly Payment Schedule
 */
export function buildPaymentScheduleCsv(
  res: FixedTermPaymentResult,
  mode: "monthly" | "yearly" = "monthly",
): string {
  const f = (n: number) => n.toFixed(2);
  if (mode === "yearly") {
    const header = [
      "Year",
      "Annual Payment",
      "Annual Principal",
      "Annual Interest",
      "Cumulative Interest",
      "Ending Balance",
    ].join(",");
    const rows = res.yearlySchedule.map((r) =>
      [
        r.year,
        f(r.annualPayment),
        f(r.annualPrincipal),
        f(r.annualInterest),
        f(r.cumulativeInterest),
        f(r.endingBalance),
      ].join(","),
    );
    return [header, ...rows].join("\n");
  }

  const header = [
    "Month",
    "Total Payment",
    "Scheduled Principal",
    "Extra Principal",
    "Interest",
    "Cumulative Interest",
    "Ending Balance",
  ].join(",");
  const rows = res.monthlySchedule.map((r) =>
    [
      r.month,
      f(r.payment),
      f(r.scheduledPrincipal),
      f(r.extraPrincipal),
      f(r.interest),
      f(r.cumulativeInterest),
      f(r.endingBalance),
    ].join(","),
  );
  return [header, ...rows].join("\n");
}
