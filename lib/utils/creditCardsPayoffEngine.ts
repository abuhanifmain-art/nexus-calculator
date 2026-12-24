/**
 * Pure TypeScript 3-Mode Credit Cards Payoff Engine (Track B #30)
 * Supports:
 *  - Mode 1: Single-Card Payoff & Target-Date Solver (fixed monthly payment OR target months,
 *            exact 0%-APR / $0-payment / negative-amortization guards, extra payment boost matrix,
 *            EAR/TAE & Day-1 daily interest, full monthly schedule & RFC-4180 CSV export)
 *  - Mode 2: Multi-Card Avalanche vs. Snowball Planner (up to 8 cards, automatic minimum rollover,
 *            per-card debt-free milestones, interest & time delta comparison)
 *  - Mode 3: 0% Balance Transfer & Personal Loan Refinance Breakeven Analyzer
 */

export type SingleCardMode = "fixedPayment" | "targetMonths";
export type PayoffStatus = "ok" | "payment_too_low" | "exceeds_cap";
export type MultiCardStrategy = "avalanche" | "snowball";

export interface SingleCardInputs {
  balance: number;
  aprPct: number;
  mode: SingleCardMode;
  monthlyPayment: number;
  targetMonths: number;
  extraMonthly?: number;
}

export interface PayoffMonthRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  cumulativeInterest: number;
  remainingBalance: number;
}

export interface PaymentBoostRow {
  extraMonthly: number;
  totalMonthlyPayment: number;
  months: number;
  totalInterest: number;
  interestSaved: number;
  monthsSaved: number;
}

export interface SingleCardResult {
  status: PayoffStatus;
  balance: number;
  aprPct: number;
  earPct: number;
  monthlyRatePct: number;
  dailyInterestDay1: number;
  firstMonthInterest: number;
  firstMonthPrincipal: number;
  monthlyPaymentUsed: number;
  finalMonthPayment: number;
  months: number;
  yearsWhole: number;
  monthsRemainder: number;
  totalInterest: number;
  totalPaid: number;
  interestToPrincipalPct: number;
  principalSharePct: number;
  interestSharePct: number;
  remainingBalanceAtCap: number;
  schedule: PayoffMonthRow[];
  boostComparisons: PaymentBoostRow[];
}

export interface CreditCardItem {
  id: string;
  name: string;
  balance: number;
  aprPct: number;
  minPayment: number;
}

export interface CardPayoffMilestone {
  id: string;
  name: string;
  startingBalance: number;
  aprPct: number;
  payoffMonth: number;
  interestPaid: number;
}

export interface MultiCardTimelinePoint {
  month: number;
  totalBalance: number;
  cumulativeInterest: number;
}

export interface StrategySimulationResult {
  strategy: MultiCardStrategy;
  isPossible: boolean;
  exceedsCap: boolean;
  totalMonths: number;
  yearsWhole: number;
  monthsRemainder: number;
  totalInterest: number;
  totalPaid: number;
  milestones: CardPayoffMilestone[];
  timeline: MultiCardTimelinePoint[];
}

export interface MultiCardComparisonResult {
  totalStartingBalance: number;
  weightedAvgAprPct: number;
  totalMinimumPayments: number;
  totalMonthlyBudget: number;
  initialMonthlyInterest: number;
  avalanche: StrategySimulationResult;
  snowball: StrategySimulationResult;
  interestSavedByAvalanche: number;
  monthsSavedByAvalanche: number;
}

export interface BalanceTransferInputs {
  balance: number;
  currentAprPct: number;
  monthlyPayment: number;
  transferFeePct: number;
  promoMonths: number;
  promoAprPct: number;
  postPromoAprPct: number;
  refiAprPct: number;
  refiFeePct: number;
}

export interface BalanceTransferResult {
  currentCard: SingleCardResult;
  transferOption: {
    isPossible: boolean;
    exceedsCap: boolean;
    transferFeeCost: number;
    startingBalanceWithFee: number;
    balanceAtPromoEnd: number;
    paidOffWithinPromo: boolean;
    months: number;
    totalInterest: number;
    totalCost: number; // transferFee + totalInterest
    totalPaid: number;
    netSavingsVsCurrent: number;
    monthsSavedVsCurrent: number;
    breakevenMonth: number | null;
  };
  refiOption: {
    isPossible: boolean;
    exceedsCap: boolean;
    originationFeeCost: number;
    months: number;
    totalInterest: number;
    totalCost: number;
    totalPaid: number;
    netSavingsVsCurrent: number;
    monthsSavedVsCurrent: number;
  };
}

export interface PayoffCsvLabels {
  month: string;
  payment: string;
  principal: string;
  interest: string;
  cumulativeInterest: string;
  remainingBalance: string;
}

const MAX_MONTHS = 600; // 50-year cap

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function simulateFixedPaymentCore(
  balance: number,
  aprPct: number,
  monthlyPayment: number
): {
  status: PayoffStatus;
  months: number;
  totalInterest: number;
  totalPaid: number;
  finalMonthPayment: number;
  remainingBalanceAtCap: number;
  schedule: PayoffMonthRow[];
} {
  const r = aprPct / 100 / 12;
  if (balance <= 0) {
    return {
      status: "ok",
      months: 0,
      totalInterest: 0,
      totalPaid: 0,
      finalMonthPayment: 0,
      remainingBalanceAtCap: 0,
      schedule: [],
    };
  }

  const firstMonthInterest = balance * r;
  // Exact zero-payment and negative-amortization guard (prevents 0% APR Infinity/NaN crash)
  if (monthlyPayment <= 0 || (r > 0 && monthlyPayment <= firstMonthInterest + 1e-9)) {
    return {
      status: "payment_too_low",
      months: 0,
      totalInterest: 0,
      totalPaid: 0,
      finalMonthPayment: 0,
      remainingBalanceAtCap: balance,
      schedule: [],
    };
  }

  let curBal = balance;
  let cumInterest = 0;
  let cumPrincipal = 0;
  let lastPayment = 0;
  const schedule: PayoffMonthRow[] = [];

  for (let m = 1; m <= MAX_MONTHS; m++) {
    const interest = curBal * r;
    let principal = monthlyPayment - interest;
    if (principal >= curBal - 1e-6) {
      principal = curBal;
    }
    const payment = principal + interest;
    curBal = Math.max(0, curBal - principal);
    if (curBal < 0.005) curBal = 0;

    cumInterest += interest;
    cumPrincipal += principal;
    lastPayment = payment;

    schedule.push({
      month: m,
      payment,
      principal,
      interest,
      cumulativeInterest: cumInterest,
      remainingBalance: curBal,
    });

    if (curBal <= 0) {
      return {
        status: "ok",
        months: m,
        totalInterest: cumInterest,
        totalPaid: cumPrincipal + cumInterest,
        finalMonthPayment: lastPayment,
        remainingBalanceAtCap: 0,
        schedule,
      };
    }
  }

  return {
    status: "exceeds_cap",
    months: MAX_MONTHS,
    totalInterest: cumInterest,
    totalPaid: cumPrincipal + cumInterest,
    finalMonthPayment: lastPayment,
    remainingBalanceAtCap: curBal,
    schedule,
  };
}

/**
 * Mode 1: Single-Card Payoff & Target-Date Solver
 */
export function solveSingleCardPayoff(inputs: SingleCardInputs): SingleCardResult {
  const balance = clamp(inputs.balance, 0, 10_000_000);
  const aprPct = clamp(inputs.aprPct, 0, 100);
  const r = aprPct / 100 / 12;
  const earPct = (Math.pow(1 + r, 12) - 1) * 100;
  const dailyInterestDay1 = (balance * (aprPct / 100)) / 365;
  const firstMonthInterest = balance * r;

  if (balance <= 0) {
    return {
      status: "ok",
      balance: 0,
      aprPct,
      earPct,
      monthlyRatePct: r * 100,
      dailyInterestDay1: 0,
      firstMonthInterest: 0,
      firstMonthPrincipal: 0,
      monthlyPaymentUsed: 0,
      finalMonthPayment: 0,
      months: 0,
      yearsWhole: 0,
      monthsRemainder: 0,
      totalInterest: 0,
      totalPaid: 0,
      interestToPrincipalPct: 0,
      principalSharePct: 100,
      interestSharePct: 0,
      remainingBalanceAtCap: 0,
      schedule: [],
      boostComparisons: [],
    };
  }

  if (inputs.mode === "targetMonths") {
    const n = Math.round(clamp(inputs.targetMonths, 1, MAX_MONTHS));
    const reqPayment =
      r <= 1e-12
        ? balance / n
        : (balance * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);

    let curBal = balance;
    let cumInterest = 0;
    let cumPrincipal = 0;
    let lastPayment = reqPayment;
    const schedule: PayoffMonthRow[] = [];

    for (let m = 1; m <= n; m++) {
      const interest = curBal * r;
      let principal = reqPayment - interest;
      if (m === n || principal >= curBal - 1e-6) {
        principal = curBal;
      }
      const payment = principal + interest;
      curBal = Math.max(0, curBal - principal);
      if (curBal < 0.005) curBal = 0;

      cumInterest += interest;
      cumPrincipal += principal;
      lastPayment = payment;

      schedule.push({
        month: m,
        payment,
        principal,
        interest,
        cumulativeInterest: cumInterest,
        remainingBalance: curBal,
      });
    }

    const totalPaid = cumPrincipal + cumInterest;
    const principalSharePct = totalPaid > 0 ? (balance / totalPaid) * 100 : 100;
    const interestSharePct = totalPaid > 0 ? (cumInterest / totalPaid) * 100 : 0;

    return {
      status: "ok",
      balance,
      aprPct,
      earPct,
      monthlyRatePct: r * 100,
      dailyInterestDay1,
      firstMonthInterest,
      firstMonthPrincipal: Math.max(0, reqPayment - firstMonthInterest),
      monthlyPaymentUsed: reqPayment,
      finalMonthPayment: lastPayment,
      months: n,
      yearsWhole: Math.floor(n / 12),
      monthsRemainder: n % 12,
      totalInterest: cumInterest,
      totalPaid,
      interestToPrincipalPct: balance > 0 ? (cumInterest / balance) * 100 : 0,
      principalSharePct,
      interestSharePct,
      remainingBalanceAtCap: 0,
      schedule,
      boostComparisons: [],
    };
  }

  // Fixed monthly payment mode
  const basePay = clamp(inputs.monthlyPayment, 0, 10_000_000);
  const extra = clamp(inputs.extraMonthly ?? 0, 0, 10_000_000);
  const totalPay = basePay + extra;
  const sim = simulateFixedPaymentCore(balance, aprPct, totalPay);

  const principalSharePct =
    sim.totalPaid > 0 ? (balance / sim.totalPaid) * 100 : 100;
  const interestSharePct =
    sim.totalPaid > 0 ? (sim.totalInterest / sim.totalPaid) * 100 : 0;

  // Extra payment boost sensitivity (+25, +50, +100, +200) when baseline succeeds
  const boostComparisons: PaymentBoostRow[] = [];
  if (sim.status === "ok" && sim.months > 1) {
    for (const add of [25, 50, 100, 200]) {
      const boosted = simulateFixedPaymentCore(balance, aprPct, totalPay + add);
      if (boosted.status === "ok") {
        boostComparisons.push({
          extraMonthly: add,
          totalMonthlyPayment: totalPay + add,
          months: boosted.months,
          totalInterest: boosted.totalInterest,
          interestSaved: Math.max(0, sim.totalInterest - boosted.totalInterest),
          monthsSaved: Math.max(0, sim.months - boosted.months),
        });
      }
    }
  }

  return {
    status: sim.status,
    balance,
    aprPct,
    earPct,
    monthlyRatePct: r * 100,
    dailyInterestDay1,
    firstMonthInterest,
    firstMonthPrincipal: Math.max(0, totalPay - firstMonthInterest),
    monthlyPaymentUsed: totalPay,
    finalMonthPayment: sim.finalMonthPayment,
    months: sim.months,
    yearsWhole: Math.floor(sim.months / 12),
    monthsRemainder: sim.months % 12,
    totalInterest: sim.totalInterest,
    totalPaid: sim.totalPaid,
    interestToPrincipalPct: balance > 0 ? (sim.totalInterest / balance) * 100 : 0,
    principalSharePct,
    interestSharePct,
    remainingBalanceAtCap: sim.remainingBalanceAtCap,
    schedule: sim.schedule,
    boostComparisons,
  };
}

function simulateMultiCardStrategy(
  cards: CreditCardItem[],
  extraMonthlyBudget: number,
  strategy: MultiCardStrategy
): StrategySimulationResult {
  const activeInit = cards
    .filter((c) => c.balance > 0)
    .map((c) => ({
      id: c.id,
      name: c.name,
      startingBalance: clamp(c.balance, 0, 10_000_000),
      balance: clamp(c.balance, 0, 10_000_000),
      aprPct: clamp(c.aprPct, 0, 100),
      monthlyRate: clamp(c.aprPct, 0, 100) / 100 / 12,
      minPayment: clamp(c.minPayment, 0, 10_000_000),
      payoffMonth: 0,
      interestPaid: 0,
    }));

  if (activeInit.length === 0) {
    return {
      strategy,
      isPossible: true,
      exceedsCap: false,
      totalMonths: 0,
      yearsWhole: 0,
      monthsRemainder: 0,
      totalInterest: 0,
      totalPaid: 0,
      milestones: [],
      timeline: [],
    };
  }

  const ordered = [...activeInit].sort((a, b) => {
    if (strategy === "avalanche") {
      if (Math.abs(b.aprPct - a.aprPct) > 1e-6) return b.aprPct - a.aprPct;
      return a.startingBalance - b.startingBalance;
    }
    if (Math.abs(a.startingBalance - b.startingBalance) > 1e-6) {
      return a.startingBalance - b.startingBalance;
    }
    return b.aprPct - a.aprPct;
  });

  const totalBudget =
    ordered.reduce((s, c) => s + c.minPayment, 0) +
    clamp(extraMonthlyBudget, 0, 10_000_000);
  const initialInterest = ordered.reduce(
    (s, c) => s + c.balance * c.monthlyRate,
    0
  );

  if (totalBudget <= 0 || totalBudget <= initialInterest + 1e-9) {
    return {
      strategy,
      isPossible: false,
      exceedsCap: false,
      totalMonths: 0,
      yearsWhole: 0,
      monthsRemainder: 0,
      totalInterest: 0,
      totalPaid: 0,
      milestones: [],
      timeline: [],
    };
  }

  let cumInterest = 0;
  let cumPaid = 0;
  const timeline: MultiCardTimelinePoint[] = [
    {
      month: 0,
      totalBalance: ordered.reduce((s, c) => s + c.balance, 0),
      cumulativeInterest: 0,
    },
  ];

  for (let m = 1; m <= MAX_MONTHS; m++) {
    let budgetLeft = totalBudget;

    // 1. Accrue monthly interest on all active cards
    for (const c of ordered) {
      if (c.balance <= 0) continue;
      const intM = c.balance * c.monthlyRate;
      c.balance += intM;
      c.interestPaid += intM;
      cumInterest += intM;
    }

    // 2. Pay required minimum on every active card
    for (const c of ordered) {
      if (c.balance <= 0 || budgetLeft <= 0) continue;
      const pay = Math.min(c.balance, c.minPayment, budgetLeft);
      c.balance = Math.max(0, c.balance - pay);
      if (c.balance < 0.005) c.balance = 0;
      budgetLeft -= pay;
      cumPaid += pay;
      if (c.balance === 0 && c.payoffMonth === 0) {
        c.payoffMonth = m;
      }
    }

    // 3. Roll all remaining budget onto priority-ordered active cards
    for (const c of ordered) {
      if (c.balance <= 0 || budgetLeft <= 0.005) continue;
      const extraPay = Math.min(c.balance, budgetLeft);
      c.balance = Math.max(0, c.balance - extraPay);
      if (c.balance < 0.005) c.balance = 0;
      budgetLeft -= extraPay;
      cumPaid += extraPay;
      if (c.balance === 0 && c.payoffMonth === 0) {
        c.payoffMonth = m;
      }
    }

    const totalBal = ordered.reduce((s, c) => s + c.balance, 0);
    timeline.push({
      month: m,
      totalBalance: totalBal,
      cumulativeInterest: cumInterest,
    });

    if (totalBal <= 0.005) {
      return {
        strategy,
        isPossible: true,
        exceedsCap: false,
        totalMonths: m,
        yearsWhole: Math.floor(m / 12),
        monthsRemainder: m % 12,
        totalInterest: cumInterest,
        totalPaid: cumPaid,
        milestones: ordered.map((c) => ({
          id: c.id,
          name: c.name,
          startingBalance: c.startingBalance,
          aprPct: c.aprPct,
          payoffMonth: c.payoffMonth || m,
          interestPaid: c.interestPaid,
        })),
        timeline,
      };
    }
  }

  return {
    strategy,
    isPossible: true,
    exceedsCap: true,
    totalMonths: MAX_MONTHS,
    yearsWhole: Math.floor(MAX_MONTHS / 12),
    monthsRemainder: 0,
    totalInterest: cumInterest,
    totalPaid: cumPaid,
    milestones: ordered.map((c) => ({
      id: c.id,
      name: c.name,
      startingBalance: c.startingBalance,
      aprPct: c.aprPct,
      payoffMonth: c.payoffMonth || MAX_MONTHS,
      interestPaid: c.interestPaid,
    })),
    timeline,
  };
}

/**
 * Mode 2: Multi-Card Avalanche vs. Snowball Comparator
 */
export function solveMultiCardPayoff(
  cards: CreditCardItem[],
  extraMonthlyBudget: number
): MultiCardComparisonResult {
  const valid = cards.filter((c) => c.balance > 0);
  const totalStartingBalance = valid.reduce((s, c) => s + c.balance, 0);
  const weightedAvgAprPct =
    totalStartingBalance > 0
      ? valid.reduce((s, c) => s + c.balance * c.aprPct, 0) / totalStartingBalance
      : 0;
  const totalMinimumPayments = valid.reduce((s, c) => s + Math.max(0, c.minPayment), 0);
  const safeExtra = Math.max(0, Number.isFinite(extraMonthlyBudget) ? extraMonthlyBudget : 0);
  const totalMonthlyBudget = totalMinimumPayments + safeExtra;
  const initialMonthlyInterest = valid.reduce(
    (s, c) => s + c.balance * (c.aprPct / 100 / 12),
    0
  );

  const avalanche = simulateMultiCardStrategy(valid, safeExtra, "avalanche");
  const snowball = simulateMultiCardStrategy(valid, safeExtra, "snowball");

  return {
    totalStartingBalance,
    weightedAvgAprPct,
    totalMinimumPayments,
    totalMonthlyBudget,
    initialMonthlyInterest,
    avalanche,
    snowball,
    interestSavedByAvalanche:
      avalanche.isPossible && snowball.isPossible
        ? snowball.totalInterest - avalanche.totalInterest
        : 0,
    monthsSavedByAvalanche:
      avalanche.isPossible && snowball.isPossible
        ? snowball.totalMonths - avalanche.totalMonths
        : 0,
  };
}

/**
 * Mode 3: 0% Balance Transfer & Personal Loan Refinance Breakeven Analyzer
 */
export function analyzeBalanceTransfer(
  inputs: BalanceTransferInputs
): BalanceTransferResult {
  const balance = clamp(inputs.balance, 0, 10_000_000);
  const currentAprPct = clamp(inputs.currentAprPct, 0, 100);
  const monthlyPayment = clamp(inputs.monthlyPayment, 0, 10_000_000);
  const transferFeePct = clamp(inputs.transferFeePct, 0, 20);
  const promoMonths = Math.round(clamp(inputs.promoMonths, 1, 60));
  const promoAprPct = clamp(inputs.promoAprPct, 0, 100);
  const postPromoAprPct = clamp(inputs.postPromoAprPct, 0, 100);
  const refiAprPct = clamp(inputs.refiAprPct, 0, 100);
  const refiFeePct = clamp(inputs.refiFeePct, 0, 20);

  const currentCard = solveSingleCardPayoff({
    balance,
    aprPct: currentAprPct,
    mode: "fixedPayment",
    monthlyPayment,
    targetMonths: 24,
  });

  // Simulate Balance Transfer (fee added to transferred balance)
  const transferFeeCost = balance * (transferFeePct / 100);
  const startingBalanceWithFee = balance + transferFeeCost;
  const promoRateM = promoAprPct / 100 / 12;
  const postRateM = postPromoAprPct / 100 / 12;

  let btBal = startingBalanceWithFee;
  let btInterest = 0;
  let btPaid = 0;
  let btMonths = 0;
  let balanceAtPromoEnd = 0;
  let btPossible = balance > 0 && monthlyPayment > 0;
  let btExceedsCap = false;
  let breakevenMonth: number | null = null;

  if (btPossible) {
    for (let m = 1; m <= MAX_MONTHS; m++) {
      const rateM = m <= promoMonths ? promoRateM : postRateM;
      const intM = btBal * rateM;
      if (rateM > 0 && monthlyPayment <= intM + 1e-9) {
        btPossible = false;
        break;
      }
      let principal = monthlyPayment - intM;
      if (principal >= btBal - 1e-6) principal = btBal;
      const pay = principal + intM;
      btBal = Math.max(0, btBal - principal);
      if (btBal < 0.005) btBal = 0;

      btInterest += intM;
      btPaid += pay;
      btMonths = m;

      if (m === promoMonths) {
        balanceAtPromoEnd = btBal;
      }

      // Check breakeven: month where current card cumulative interest exceeds transferFee + btInterest
      if (breakevenMonth === null && currentCard.schedule[m - 1]) {
        const currentCumInt = currentCard.schedule[m - 1].cumulativeInterest;
        if (currentCumInt >= transferFeeCost + btInterest) {
          breakevenMonth = m;
        }
      }

      if (btBal <= 0) break;
    }
    if (btBal > 0 && btPossible) btExceedsCap = true;
  }

  const btTotalCost = transferFeeCost + btInterest;
  const btNetSavings =
    currentCard.status === "ok" && btPossible && !btExceedsCap
      ? currentCard.totalInterest - btTotalCost
      : 0;
  const btMonthsSaved =
    currentCard.status === "ok" && btPossible && !btExceedsCap
      ? currentCard.months - btMonths
      : 0;

  // Simulate Fixed Personal Loan Refinance at same monthly budget
  const refiFeeCost = balance * (refiFeePct / 100);
  const refiSim = simulateFixedPaymentCore(
    balance + refiFeeCost,
    refiAprPct,
    monthlyPayment
  );
  const refiTotalCost = refiFeeCost + refiSim.totalInterest;
  const refiNetSavings =
    currentCard.status === "ok" && refiSim.status === "ok"
      ? currentCard.totalInterest - refiTotalCost
      : 0;
  const refiMonthsSaved =
    currentCard.status === "ok" && refiSim.status === "ok"
      ? currentCard.months - refiSim.months
      : 0;

  return {
    currentCard,
    transferOption: {
      isPossible: btPossible,
      exceedsCap: btExceedsCap,
      transferFeeCost,
      startingBalanceWithFee,
      balanceAtPromoEnd,
      paidOffWithinPromo: btPossible && !btExceedsCap && btMonths <= promoMonths,
      months: btMonths,
      totalInterest: btInterest,
      totalCost: btTotalCost,
      totalPaid: btPaid,
      netSavingsVsCurrent: btNetSavings,
      monthsSavedVsCurrent: btMonthsSaved,
      breakevenMonth,
    },
    refiOption: {
      isPossible: refiSim.status === "ok",
      exceedsCap: refiSim.status === "exceeds_cap",
      originationFeeCost: refiFeeCost,
      months: refiSim.months,
      totalInterest: refiSim.totalInterest,
      totalCost: refiTotalCost,
      totalPaid: refiSim.totalPaid,
      netSavingsVsCurrent: refiNetSavings,
      monthsSavedVsCurrent: refiMonthsSaved,
    },
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * RFC-4180 CSV Builder for Single-Card Payoff Schedule
 */
export function buildPayoffScheduleCsv(
  schedule: PayoffMonthRow[],
  labels: PayoffCsvLabels
): string {
  const header = [
    labels.month,
    labels.payment,
    labels.principal,
    labels.interest,
    labels.cumulativeInterest,
    labels.remainingBalance,
  ]
    .map(csvEscape)
    .join(",");

  const rows = schedule.map((r) =>
    [
      r.month,
      r.payment.toFixed(2),
      r.principal.toFixed(2),
      r.interest.toFixed(2),
      r.cumulativeInterest.toFixed(2),
      r.remainingBalance.toFixed(2),
    ]
      .map(csvEscape)
      .join(",")
  );

  return [header, ...rows].join("\r\n");
}
