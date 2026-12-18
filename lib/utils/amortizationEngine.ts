// ═══════════════════════════════════════════════════════════════════════════
// lib/utils/amortizationEngine.ts
// Pure, zero-dependency, institutional-grade Loan Amortization Engine.
// Supports:
//  - Fixed-Payment (French / Annuity) & Fixed-Principal (German / Constant Amortization)
//  - Monthly Compounding (US/EU) & Semi-Annual Compounding (Canadian Fixed Mortgages)
//  - 0% APR edge-case safety (zero NaN/Infinity)
//  - 3-Layer Extra Payments: Extra Monthly, Annual (Sondertilgung), One-Time Lump Sum
//  - Accelerated Biweekly (26 half-payments/year) exact simulation
//  - Exact Baseline vs Accelerated Comparison (Interest Saved, Time Saved, Payoff Dates)
//  - Tipping Point (Principal > Interest) & 50% Principal Paid Milestones
//  - Clean Chart Series (year: 0 initialized — zero "Yr undefined") & RFC-4180 CSV Builder
// ═══════════════════════════════════════════════════════════════════════════

export type AmortizationMethod = 'fixedPayment' | 'fixedPrincipal';
export type CompoundingMode = 'monthly' | 'semiAnnual';
export type PaymentFrequency = 'monthly' | 'biweekly';

export interface AmortizationInput {
  loanAmount: number;
  interestRate: number; // annual nominal APR %, supports 0%
  termYears: number;
  termMonths: number;
  startYear: number;
  startMonth: number; // 1..12
  method: AmortizationMethod;
  compounding: CompoundingMode;
  extraMonthly?: number;
  extraMonthlyStartMonth?: number; // 1-based month index
  extraYearly?: number;
  extraYearlyMonth?: number; // 1..12 (e.g. 12 = every December / year-end)
  extraOneTime?: number;
  extraOneTimeMonth?: number; // 1-based month index
}

export interface AmortizationMonthRow {
  month: number;
  year: number;
  calendarYear: number;
  dateLabel: string;
  startingBalance: number;
  scheduledPayment: number;
  principal: number;
  interest: number;
  extraPayment: number;
  totalPayment: number;
  endingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface AmortizationYearRow {
  year: number;
  calendarYear: number;
  startingBalance: number;
  totalPayment: number;
  principal: number;
  interest: number;
  extraPayment: number;
  endingBalance: number;
  cumulativeInterest: number;
}

export interface AmortizationChartPoint {
  index: number;
  year: number;
  month: number;
  label: string;
  baselineBalance: number;
  balance: number;
  cumulativeInterest: number;
  principalPaid: number;
}

export interface AmortizationResult {
  valid: boolean;
  loanAmount: number;
  totalTermMonths: number;
  effectiveMonthlyRate: number;
  effectiveAnnualAprPct: number;

  // Baseline (no extra payments)
  firstMonthlyPayment: number;
  lastMonthlyPayment: number; // equals firstMonthlyPayment for fixedPayment; lower for fixedPrincipal
  biweeklyPayment: number;
  baselineTotalInterest: number;
  baselineTotalPaid: number;
  baselinePayoffDateLabel: string;

  // With Extra Payments (equals baseline when all extras are 0)
  hasExtraPayments: boolean;
  actualMonths: number;
  monthsSaved: number;
  totalExtraPaid: number;
  totalInterest: number;
  totalPaid: number;
  interestSaved: number;
  payoffDateLabel: string;

  // Biweekly accelerated comparison (on fixed-payment loans)
  biweeklyMonthsSaved: number;
  biweeklyInterestSaved: number;
  biweeklyPayoffDateLabel: string;

  // Key financial milestones
  principalPercent: number;
  interestPercent: number;
  tippingPointMonth: number | null; // first month where scheduled principal > interest
  tippingPointDateLabel: string | null;
  halfwayMonth: number | null; // first month where balance <= 50% of loanAmount
  halfwayDateLabel: string | null;

  monthlySchedule: AmortizationMonthRow[];
  yearlySchedule: AmortizationYearRow[];
  chartSeries: AmortizationChartPoint[];
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function clampFinite(v: number, min = 0, max = 1e11): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function getDateForOffset(startYear: number, startMonth1Based: number, addMonths: number): { year: number; month1: number; label: string } {
  const zeroBased = (startMonth1Based - 1) + addMonths;
  const d = new Date(startYear, zeroBased, 1);
  return {
    year: d.getFullYear(),
    month1: d.getMonth() + 1,
    label: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`,
  };
}

/**
 * Computes effective monthly interest rate based on compounding convention.
 * - monthly (US/EU): r = APR / 12
 * - semiAnnual (Canada fixed mortgages): r = (1 + APR / 2)^(1/6) - 1
 */
export function getEffectiveMonthlyRate(annualAprPct: number, compounding: CompoundingMode): number {
  const apr = Math.max(0, annualAprPct) / 100;
  if (apr === 0) return 0;
  if (compounding === 'semiAnnual') {
    return Math.pow(1 + apr / 2, 1 / 6) - 1;
  }
  return apr / 12;
}

/**
 * Computes standard fixed monthly payment (0% APR safe).
 */
export function computeFixedMonthlyPayment(
  principal: number,
  monthlyRate: number,
  totalMonths: number
): number {
  if (principal <= 0 || totalMonths <= 0) return 0;
  if (monthlyRate <= 0) return principal / totalMonths;
  const factor = Math.pow(1 + monthlyRate, totalMonths);
  return (principal * monthlyRate * factor) / (factor - 1);
}

interface SimRun {
  rows: AmortizationMonthRow[];
  totalInterest: number;
  totalPaid: number;
  totalExtra: number;
  firstPayment: number;
  lastPayment: number;
}

function runMonthlySimulation(params: {
  principal: number;
  monthlyRate: number;
  totalMonths: number;
  method: AmortizationMethod;
  startYear: number;
  startMonth: number;
  extraMonthly: number;
  extraMonthlyStartMonth: number;
  extraYearly: number;
  extraYearlyMonth: number;
  extraOneTime: number;
  extraOneTimeMonth: number;
}): SimRun {
  const {
    principal,
    monthlyRate,
    totalMonths,
    method,
    startYear,
    startMonth,
    extraMonthly,
    extraMonthlyStartMonth,
    extraYearly,
    extraYearlyMonth,
    extraOneTime,
    extraOneTimeMonth,
  } = params;

  const fixedMonthlyPmt =
    method === 'fixedPayment'
      ? computeFixedMonthlyPayment(principal, monthlyRate, totalMonths)
      : 0;
  const fixedPrincipalSlice = method === 'fixedPrincipal' ? principal / totalMonths : 0;

  let balance = principal;
  let cumInterest = 0;
  let cumPrincipal = 0;
  let totalPaid = 0;
  let totalExtra = 0;
  const rows: AmortizationMonthRow[] = [];

  for (let m = 1; m <= totalMonths && balance > 0.005; m++) {
    const dt = getDateForOffset(startYear, startMonth, m - 1);
    const startingBalance = balance;
    const interest = startingBalance * monthlyRate;

    let scheduledPrincipal: number;
    if (method === 'fixedPayment') {
      scheduledPrincipal = Math.max(0, fixedMonthlyPmt - interest);
    } else {
      scheduledPrincipal = fixedPrincipalSlice;
    }

    // Final scheduled month rounding cleanup
    if (m === totalMonths || scheduledPrincipal >= balance) {
      scheduledPrincipal = balance;
    }

    // Extra payments applied directly to remaining balance after scheduled principal
    let requestedExtra = 0;
    if (extraMonthly > 0 && m >= extraMonthlyStartMonth) {
      requestedExtra += extraMonthly;
    }
    if (extraYearly > 0 && dt.month1 === extraYearlyMonth) {
      requestedExtra += extraYearly;
    }
    if (extraOneTime > 0 && m === extraOneTimeMonth) {
      requestedExtra += extraOneTime;
    }

    const remainingAfterScheduled = Math.max(0, balance - scheduledPrincipal);
    const actualExtra = Math.min(remainingAfterScheduled, requestedExtra);

    const totalPrincipalThisMonth = scheduledPrincipal + actualExtra;
    const scheduledPayment = interest + scheduledPrincipal;
    const totalPayment = scheduledPayment + actualExtra;

    balance = Math.max(0, startingBalance - totalPrincipalThisMonth);
    if (balance < 0.005) balance = 0;

    cumInterest += interest;
    cumPrincipal += totalPrincipalThisMonth;
    totalPaid += totalPayment;
    totalExtra += actualExtra;

    rows.push({
      month: m,
      year: Math.ceil(m / 12),
      calendarYear: dt.year,
      dateLabel: dt.label,
      startingBalance,
      scheduledPayment,
      principal: scheduledPrincipal,
      interest,
      extraPayment: actualExtra,
      totalPayment,
      endingBalance: balance,
      cumulativeInterest: cumInterest,
      cumulativePrincipal: cumPrincipal,
    });
  }

  const firstPayment = rows.length > 0 ? rows[0].scheduledPayment : 0;
  const lastPayment = rows.length > 0 ? rows[rows.length - 1].scheduledPayment : 0;

  return {
    rows,
    totalInterest: cumInterest,
    totalPaid,
    totalExtra,
    firstPayment,
    lastPayment,
  };
}

function simulateBiweekly(params: {
  principal: number;
  annualAprPct: number;
  compounding: CompoundingMode;
  totalMonths: number;
  monthlyPayment: number;
  baselineTotalInterest: number;
  startYear: number;
  startMonth: number;
}): {
  biweeklyMonthsSaved: number;
  biweeklyInterestSaved: number;
  biweeklyPayoffDateLabel: string;
} {
  const {
    principal,
    annualAprPct,
    compounding,
    totalMonths,
    monthlyPayment,
    baselineTotalInterest,
    startYear,
    startMonth,
  } = params;

  if (principal <= 0 || totalMonths <= 0 || monthlyPayment <= 0) {
    return { biweeklyMonthsSaved: 0, biweeklyInterestSaved: 0, biweeklyPayoffDateLabel: '—' };
  }

  const apr = Math.max(0, annualAprPct) / 100;
  const biweeklyRate =
    apr === 0
      ? 0
      : compounding === 'semiAnnual'
      ? Math.pow(1 + apr / 2, 1 / 13) - 1
      : apr / 26;

  const biweeklyPmt = monthlyPayment / 2;
  let balance = principal;
  let totalInt = 0;
  let periods = 0;
  const maxPeriods = totalMonths * 3 + 52;

  while (balance > 0.005 && periods < maxPeriods) {
    periods++;
    const interest = balance * biweeklyRate;
    const principalPaid = Math.min(balance, Math.max(0, biweeklyPmt - interest));
    if (principalPaid <= 0 && biweeklyRate > 0) break;
    totalInt += interest;
    balance = Math.max(0, balance - principalPaid);
  }

  const equivMonths = Math.max(1, Math.round((periods * 12) / 26));
  const payoffDt = getDateForOffset(startYear, startMonth, equivMonths - 1);

  return {
    biweeklyMonthsSaved: Math.max(0, totalMonths - equivMonths),
    biweeklyInterestSaved: Math.max(0, baselineTotalInterest - totalInt),
    biweeklyPayoffDateLabel: payoffDt.label,
  };
}

export function calculateAmortization(input: AmortizationInput): AmortizationResult {
  const loanAmount = clampFinite(input.loanAmount, 0, 100_000_000);
  const interestRate = clampFinite(input.interestRate, 0, 50);
  const termYears = Math.round(clampFinite(input.termYears, 0, 50));
  const termMonths = Math.round(clampFinite(input.termMonths, 0, 600));
  const totalTermMonths = Math.min(600, termYears * 12 + termMonths);
  const startYear = Math.round(clampFinite(input.startYear || 2026, 1990, 2100));
  const startMonth = Math.round(clampFinite(input.startMonth || 1, 1, 12));

  const extraMonthly = clampFinite(input.extraMonthly ?? 0, 0, 10_000_000);
  const extraMonthlyStartMonth = Math.max(1, Math.round(input.extraMonthlyStartMonth ?? 1));
  const extraYearly = clampFinite(input.extraYearly ?? 0, 0, 10_000_000);
  const extraYearlyMonth = Math.max(1, Math.min(12, Math.round(input.extraYearlyMonth ?? 12)));
  const extraOneTime = clampFinite(input.extraOneTime ?? 0, 0, 100_000_000);
  const extraOneTimeMonth = Math.max(1, Math.round(input.extraOneTimeMonth ?? 12));

  if (loanAmount <= 0 || totalTermMonths < 1) {
    return {
      valid: false,
      loanAmount,
      totalTermMonths,
      effectiveMonthlyRate: 0,
      effectiveAnnualAprPct: 0,
      firstMonthlyPayment: 0,
      lastMonthlyPayment: 0,
      biweeklyPayment: 0,
      baselineTotalInterest: 0,
      baselineTotalPaid: 0,
      baselinePayoffDateLabel: '—',
      hasExtraPayments: false,
      actualMonths: 0,
      monthsSaved: 0,
      totalExtraPaid: 0,
      totalInterest: 0,
      totalPaid: 0,
      interestSaved: 0,
      payoffDateLabel: '—',
      biweeklyMonthsSaved: 0,
      biweeklyInterestSaved: 0,
      biweeklyPayoffDateLabel: '—',
      principalPercent: 100,
      interestPercent: 0,
      tippingPointMonth: null,
      tippingPointDateLabel: null,
      halfwayMonth: null,
      halfwayDateLabel: null,
      monthlySchedule: [],
      yearlySchedule: [],
      chartSeries: [],
    };
  }

  const effectiveMonthlyRate = getEffectiveMonthlyRate(interestRate, input.compounding);
  const effectiveAnnualAprPct = (Math.pow(1 + effectiveMonthlyRate, 12) - 1) * 100;

  // 1. Run baseline simulation (zero extras)
  const baseline = runMonthlySimulation({
    principal: loanAmount,
    monthlyRate: effectiveMonthlyRate,
    totalMonths: totalTermMonths,
    method: input.method,
    startYear,
    startMonth,
    extraMonthly: 0,
    extraMonthlyStartMonth: 1,
    extraYearly: 0,
    extraYearlyMonth: 12,
    extraOneTime: 0,
    extraOneTimeMonth: 12,
  });

  const hasExtraPayments = extraMonthly > 0 || extraYearly > 0 || extraOneTime > 0;

  // 2. Run accelerated simulation (if extras exist)
  const active = hasExtraPayments
    ? runMonthlySimulation({
        principal: loanAmount,
        monthlyRate: effectiveMonthlyRate,
        totalMonths: totalTermMonths,
        method: input.method,
        startYear,
        startMonth,
        extraMonthly,
        extraMonthlyStartMonth,
        extraYearly,
        extraYearlyMonth,
        extraOneTime,
        extraOneTimeMonth,
      })
    : baseline;

  // 3. Roll up annual schedule
  const yearlyMap = new Map<number, AmortizationYearRow>();
  for (const row of active.rows) {
    const existing = yearlyMap.get(row.year);
    if (!existing) {
      yearlyMap.set(row.year, {
        year: row.year,
        calendarYear: row.calendarYear,
        startingBalance: row.startingBalance,
        totalPayment: row.totalPayment,
        principal: row.principal,
        interest: row.interest,
        extraPayment: row.extraPayment,
        endingBalance: row.endingBalance,
        cumulativeInterest: row.cumulativeInterest,
      });
    } else {
      existing.totalPayment += row.totalPayment;
      existing.principal += row.principal;
      existing.interest += row.interest;
      existing.extraPayment += row.extraPayment;
      existing.endingBalance = row.endingBalance;
      existing.cumulativeInterest = row.cumulativeInterest;
    }
  }
  const yearlySchedule = Array.from(yearlyMap.values());

  // 4. Build unified dual-curve chart series (ALWAYS includes year: 0 & month: 0 — zero "Yr undefined"!)
  const chartSeries: AmortizationChartPoint[] = [
    {
      index: 0,
      year: 0,
      month: 0,
      label: '0',
      baselineBalance: Math.round(loanAmount),
      balance: Math.round(loanAmount),
      cumulativeInterest: 0,
      principalPaid: 0,
    },
  ];

  const isShortTerm = totalTermMonths <= 36;
  const step = totalTermMonths <= 18 ? 1 : isShortTerm ? 3 : 12;

  for (let m = step; m <= totalTermMonths; m += step) {
    const bRow = baseline.rows[Math.min(m, baseline.rows.length) - 1];
    const aRow = active.rows[m - 1];
    const baselineBal = m > baseline.rows.length ? 0 : Math.round(bRow?.endingBalance ?? 0);
    const activeBal = aRow ? Math.round(aRow.endingBalance) : 0;
    const activeCumInt = aRow
      ? Math.round(aRow.cumulativeInterest)
      : Math.round(active.totalInterest);

    chartSeries.push({
      index: chartSeries.length,
      year: Number((m / 12).toFixed(1)),
      month: m,
      label: isShortTerm ? `${m}m` : `${Math.round(m / 12)}y`,
      baselineBalance: baselineBal,
      balance: activeBal,
      cumulativeInterest: activeCumInt,
      principalPaid: Math.round(loanAmount - activeBal),
    });
  }

  // Ensure exact final month point is included if totalTermMonths isn't a multiple of step
  const lastChart = chartSeries[chartSeries.length - 1];
  if (lastChart.month < totalTermMonths) {
    chartSeries.push({
      index: chartSeries.length,
      year: Number((totalTermMonths / 12).toFixed(1)),
      month: totalTermMonths,
      label: isShortTerm ? `${totalTermMonths}m` : `${(totalTermMonths / 12).toFixed(1)}y`,
      baselineBalance: 0,
      balance: 0,
      cumulativeInterest: Math.round(active.totalInterest),
      principalPaid: Math.round(loanAmount),
    });
  }

  // 5. Milestones: Tipping Point (principal > interest) & Halfway Paid (balance <= 50%)
  const tippingRow = active.rows.find((r) => r.principal + r.extraPayment > r.interest) || null;
  const halfwayRow = active.rows.find((r) => r.endingBalance <= loanAmount * 0.5) || null;

  // 6. Biweekly simulation (for fixedPayment)
  const biweeklyPayment = baseline.firstPayment / 2;
  const biweeklyStats =
    input.method === 'fixedPayment'
      ? simulateBiweekly({
          principal: loanAmount,
          annualAprPct: interestRate,
          compounding: input.compounding,
          totalMonths: totalTermMonths,
          monthlyPayment: baseline.firstPayment,
          baselineTotalInterest: baseline.totalInterest,
          startYear,
          startMonth,
        })
      : {
          biweeklyMonthsSaved: 0,
          biweeklyInterestSaved: 0,
          biweeklyPayoffDateLabel: baseline.rows[baseline.rows.length - 1]?.dateLabel || '—',
        };

  const baselinePayoffDateLabel =
    baseline.rows[baseline.rows.length - 1]?.dateLabel || '—';
  const payoffDateLabel = active.rows[active.rows.length - 1]?.dateLabel || '—';
  const totalPaid = active.totalPaid;

  return {
    valid: true,
    loanAmount,
    totalTermMonths,
    effectiveMonthlyRate,
    effectiveAnnualAprPct,
    firstMonthlyPayment: baseline.firstPayment,
    lastMonthlyPayment: baseline.lastPayment,
    biweeklyPayment,
    baselineTotalInterest: baseline.totalInterest,
    baselineTotalPaid: baseline.totalPaid,
    baselinePayoffDateLabel,
    hasExtraPayments,
    actualMonths: active.rows.length,
    monthsSaved: Math.max(0, baseline.rows.length - active.rows.length),
    totalExtraPaid: active.totalExtra,
    totalInterest: active.totalInterest,
    totalPaid,
    interestSaved: Math.max(0, baseline.totalInterest - active.totalInterest),
    payoffDateLabel,
    biweeklyMonthsSaved: biweeklyStats.biweeklyMonthsSaved,
    biweeklyInterestSaved: biweeklyStats.biweeklyInterestSaved,
    biweeklyPayoffDateLabel: biweeklyStats.biweeklyPayoffDateLabel,
    principalPercent: totalPaid > 0 ? (loanAmount / totalPaid) * 100 : 100,
    interestPercent: totalPaid > 0 ? (active.totalInterest / totalPaid) * 100 : 0,
    tippingPointMonth: tippingRow ? tippingRow.month : null,
    tippingPointDateLabel: tippingRow ? tippingRow.dateLabel : null,
    halfwayMonth: halfwayRow ? halfwayRow.month : null,
    halfwayDateLabel: halfwayRow ? halfwayRow.dateLabel : null,
    monthlySchedule: active.rows,
    yearlySchedule,
    chartSeries,
  };
}

/**
 * Generates an RFC 4180 CSV export of the full monthly amortization schedule.
 */
export function buildAmortizationScheduleCsv(
  schedule: AmortizationMonthRow[],
  currencySymbol: string
): string {
  const sym = currencySymbol.trim();
  const header = [
    'Month',
    'Date',
    `Starting Balance (${sym})`,
    `Scheduled Payment (${sym})`,
    `Principal (${sym})`,
    `Interest (${sym})`,
    `Extra Payment (${sym})`,
    `Ending Balance (${sym})`,
    `Cumulative Interest (${sym})`,
  ].join(',');

  const lines = schedule.map((r) =>
    [
      r.month,
      `"${r.dateLabel}"`,
      r.startingBalance.toFixed(2),
      r.scheduledPayment.toFixed(2),
      r.principal.toFixed(2),
      r.interest.toFixed(2),
      r.extraPayment.toFixed(2),
      r.endingBalance.toFixed(2),
      r.cumulativeInterest.toFixed(2),
    ].join(',')
  );

  return [header, ...lines].join('\n');
}
