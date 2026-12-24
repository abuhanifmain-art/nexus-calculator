/**
 * Pure TypeScript Savings & Compound Growth Engine (Track B #29)
 * Supports:
 *  - Mode 1: Compound Savings Growth (6 deposit frequencies, 4 compounding periods,
 *            beginning/end timing, inflation-adjusted real purchasing power,
 *            after-tax interest drag with annual tax-free allowance, annual contribution
 *            escalation, variable rate step, one-time lump-sum deposits, yearly schedule & CSV)
 *  - Mode 2: Reverse Savings Goal Planner (Required Contribution & Time-to-Goal with
 *            exact 0%-rate and 0-target guards — eliminating NaN/Infinity crashes)
 *  - Mode 3: Side-by-Side Scenario A vs. B Comparator & Benchmark Rate Matrix
 */

export type ContributionFrequency =
  | "weekly"
  | "biweekly"
  | "semi-monthly"
  | "monthly"
  | "quarterly"
  | "annually";

export type CompoundFrequency = 365 | 12 | 4 | 1;
export type ContributionTiming = "end" | "beginning";
export type GoalPlannerMode = "requiredContribution" | "timeToGoal";

export interface OneTimeDeposit {
  id: string;
  year: number;
  amount: number;
}

export interface SavingsInputs {
  initialDeposit: number;
  contributionAmount: number;
  contributionFrequency: ContributionFrequency;
  contributionTiming: ContributionTiming;
  annualInterestRatePct: number;
  compoundFrequency: CompoundFrequency;
  years: number;
  inflationRatePct: number;
  taxRatePct?: number;
  annualTaxFreeAllowance?: number;
  annualContributionIncreasePct?: number;
  variableRateEnabled?: boolean;
  variableRateAfterYears?: number;
  variableRatePct?: number;
  oneTimeDeposits?: OneTimeDeposit[];
}

export interface SavingsYearRow {
  year: number;
  beginningBalance: number;
  contributionsThisYear: number;
  extraDepositsThisYear: number;
  grossInterestThisYear: number;
  taxPaidThisYear: number;
  netInterestThisYear: number;
  cumulativeContributions: number;
  cumulativeExtraDeposits: number;
  cumulativeGrossInterest: number;
  cumulativeTaxPaid: number;
  cumulativeNetInterest: number;
  endingBalance: number;
  realEndingBalance: number;
}

export interface SavingsProjectionResult {
  finalBalance: number;
  finalRealBalance: number;
  totalInitialDeposit: number;
  totalRecurringContributions: number;
  totalOneTimeDeposits: number;
  totalPrincipalContributed: number;
  totalGrossInterest: number;
  totalTaxPaid: number;
  totalNetInterest: number;
  effectiveAnnualRatePct: number;
  realEffectiveAnnualRatePct: number;
  interestSharePct: number;
  purchasingPowerLoss: number;
  yearlySchedule: SavingsYearRow[];
}

export interface SavingsGoalInputs {
  goalMode: GoalPlannerMode;
  targetGoalAmount: number;
  initialDeposit: number;
  goalTimeframeYears: number;
  recurringContribution: number;
  contributionFrequency: ContributionFrequency;
  contributionTiming: ContributionTiming;
  annualInterestRatePct: number;
  compoundFrequency: CompoundFrequency;
  inflationRatePct: number;
}

export interface SavingsGoalResult {
  goalMode: GoalPlannerMode;
  targetGoalAmount: number;
  initialDeposit: number;
  progressPercent: number;
  alreadyFunded: boolean;
  isImpossible: boolean;
  requiredContribution: number;
  requiredMonthlyContribution: number;
  monthsNeeded: number;
  yearsWhole: number;
  monthsRemainder: number;
  yearsDecimal: number;
  projectedTotalContributions: number;
  projectedInterest: number;
  realTargetPurchasingPower: number;
  effectiveAnnualRatePct: number;
}

export interface ScenarioComparisonTimelinePoint {
  year: number;
  balanceA: number | null;
  balanceB: number | null;
  realA: number | null;
  realB: number | null;
}

export interface ScenarioComparisonResult {
  resultA: SavingsProjectionResult;
  resultB: SavingsProjectionResult;
  nominalDifferenceBMinusA: number;
  realDifferenceBMinusA: number;
  interestDifferenceBMinusA: number;
  contributionDifferenceBMinusA: number;
  winner: "A" | "B" | "tie";
  timeline: ScenarioComparisonTimelinePoint[];
}

export interface BenchmarkRateRow {
  ratePct: number;
  earPct: number;
  finalBalance: number;
  realBalance: number;
  netInterest: number;
}

export interface SavingsCsvLabels {
  year: string;
  beginningBalance: string;
  contributions: string;
  oneTimeDeposits: string;
  grossInterest: string;
  taxPaid: string;
  netInterest: string;
  endingBalance: string;
  realBalance: string;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function computeEffectiveAnnualRate(
  annualNominalPct: number,
  compoundFrequency: CompoundFrequency
): number {
  const r = clamp(annualNominalPct, 0, 100) / 100;
  if (r <= 0) return 0;
  const cf = compoundFrequency || 12;
  return Math.pow(1 + r / cf, cf) - 1;
}

export function computeEquivalentMonthlyRate(
  annualNominalPct: number,
  compoundFrequency: CompoundFrequency
): number {
  const r = clamp(annualNominalPct, 0, 100) / 100;
  if (r <= 0) return 0;
  if (compoundFrequency === 12) {
    return r / 12;
  }
  const ear = computeEffectiveAnnualRate(annualNominalPct, compoundFrequency);
  return Math.pow(1 + ear, 1 / 12) - 1;
}

export function toMonthlyContribution(
  amount: number,
  frequency: ContributionFrequency
): number {
  const safe = Math.max(0, Number.isFinite(amount) ? amount : 0);
  switch (frequency) {
    case "weekly":
      return (safe * 52) / 12;
    case "biweekly":
      return (safe * 26) / 12;
    case "semi-monthly":
      return (safe * 24) / 12;
    case "quarterly":
      return safe / 3;
    case "annually":
      return safe / 12;
    case "monthly":
    default:
      return safe;
  }
}

export function fromMonthlyContribution(
  monthlyAmount: number,
  frequency: ContributionFrequency
): number {
  const safe = Math.max(0, Number.isFinite(monthlyAmount) ? monthlyAmount : 0);
  switch (frequency) {
    case "weekly":
      return (safe * 12) / 52;
    case "biweekly":
      return (safe * 12) / 26;
    case "semi-monthly":
      return (safe * 12) / 24;
    case "quarterly":
      return safe * 3;
    case "annually":
      return safe * 12;
    case "monthly":
    default:
      return safe;
  }
}

/**
 * Mode 1: Full Compound Savings Growth, Inflation & After-Tax Projection
 */
export function calculateSavingsProjection(
  inputs: SavingsInputs
): SavingsProjectionResult {
  const initialDeposit = clamp(inputs.initialDeposit, 0, 1_000_000_000);
  const contributionAmount = clamp(inputs.contributionAmount, 0, 100_000_000);
  const years = Math.round(clamp(inputs.years, 1, 80));
  const ratePct = clamp(inputs.annualInterestRatePct, 0, 100);
  const inflPct = clamp(inputs.inflationRatePct, 0, 30);
  const taxPct = clamp(inputs.taxRatePct ?? 0, 0, 60);
  const allowance = clamp(inputs.annualTaxFreeAllowance ?? 0, 0, 10_000_000);
  const annualIncreasePct = clamp(inputs.annualContributionIncreasePct ?? 0, 0, 25);
  const cf = inputs.compoundFrequency;

  const baseEar = computeEffectiveAnnualRate(ratePct, cf);
  const baseMonthlyRate = computeEquivalentMonthlyRate(ratePct, cf);
  const infl = inflPct / 100;
  const realEar = (1 + baseEar) / (1 + infl) - 1;

  const baseMonthlyContrib = toMonthlyContribution(
    contributionAmount,
    inputs.contributionFrequency
  );

  const validExtraDeposits = (inputs.oneTimeDeposits ?? []).filter(
    (d) =>
      Number.isFinite(d.amount) &&
      d.amount > 0 &&
      Number.isFinite(d.year) &&
      Math.round(d.year) >= 1 &&
      Math.round(d.year) <= years
  );

  let currentBalance = initialDeposit;
  let cumulativeRecurring = 0;
  let cumulativeExtra = 0;
  let cumulativeGrossInterest = 0;
  let cumulativeTaxPaid = 0;

  const yearlySchedule: SavingsYearRow[] = [
    {
      year: 0,
      beginningBalance: initialDeposit,
      contributionsThisYear: 0,
      extraDepositsThisYear: 0,
      grossInterestThisYear: 0,
      taxPaidThisYear: 0,
      netInterestThisYear: 0,
      cumulativeContributions: initialDeposit,
      cumulativeExtraDeposits: 0,
      cumulativeGrossInterest: 0,
      cumulativeTaxPaid: 0,
      cumulativeNetInterest: 0,
      endingBalance: initialDeposit,
      realEndingBalance: initialDeposit,
    },
  ];

  for (let yr = 1; yr <= years; yr++) {
    const beginningBalance = currentBalance;
    let yearContrib = 0;
    let yearExtra = 0;
    let yearGrossInterest = 0;

    let activeMonthlyRate = baseMonthlyRate;
    if (
      inputs.variableRateEnabled &&
      inputs.variableRateAfterYears !== undefined &&
      inputs.variableRatePct !== undefined &&
      yr > Math.round(clamp(inputs.variableRateAfterYears, 1, 80))
    ) {
      activeMonthlyRate = computeEquivalentMonthlyRate(inputs.variableRatePct, cf);
    }

    const escalationMult =
      annualIncreasePct > 0 && yr > 1
        ? Math.pow(1 + annualIncreasePct / 100, yr - 1)
        : 1;
    const currentMonthlyContrib = baseMonthlyContrib * escalationMult;

    for (let m = 1; m <= 12; m++) {
      if (m === 1) {
        let extraNow = 0;
        for (const d of validExtraDeposits) {
          if (Math.round(d.year) === yr) {
            extraNow += d.amount;
          }
        }
        if (extraNow > 0) {
          currentBalance += extraNow;
          yearExtra += extraNow;
          cumulativeExtra += extraNow;
        }
      }

      if (inputs.contributionTiming === "beginning") {
        currentBalance += currentMonthlyContrib;
        yearContrib += currentMonthlyContrib;
        cumulativeRecurring += currentMonthlyContrib;
        const intEarned = currentBalance * activeMonthlyRate;
        currentBalance += intEarned;
        yearGrossInterest += intEarned;
      } else {
        const intEarned = currentBalance * activeMonthlyRate;
        currentBalance += intEarned + currentMonthlyContrib;
        yearGrossInterest += intEarned;
        yearContrib += currentMonthlyContrib;
        cumulativeRecurring += currentMonthlyContrib;
      }
    }

    const taxableInterest = Math.max(0, yearGrossInterest - allowance);
    const yearTax = taxPct > 0 ? taxableInterest * (taxPct / 100) : 0;
    currentBalance -= yearTax;
    const yearNetInterest = yearGrossInterest - yearTax;

    cumulativeGrossInterest += yearGrossInterest;
    cumulativeTaxPaid += yearTax;
    const cumulativeNetInterest = cumulativeGrossInterest - cumulativeTaxPaid;

    const inflationFactor = Math.pow(1 + infl, yr);
    const realEndingBalance = currentBalance / inflationFactor;

    yearlySchedule.push({
      year: yr,
      beginningBalance,
      contributionsThisYear: yearContrib,
      extraDepositsThisYear: yearExtra,
      grossInterestThisYear: yearGrossInterest,
      taxPaidThisYear: yearTax,
      netInterestThisYear: yearNetInterest,
      cumulativeContributions: initialDeposit + cumulativeRecurring,
      cumulativeExtraDeposits: cumulativeExtra,
      cumulativeGrossInterest,
      cumulativeTaxPaid,
      cumulativeNetInterest,
      endingBalance: currentBalance,
      realEndingBalance,
    });
  }

  const totalPrincipalContributed =
    initialDeposit + cumulativeRecurring + cumulativeExtra;
  const totalNetInterest = cumulativeGrossInterest - cumulativeTaxPaid;
  const finalRealBalance = currentBalance / Math.pow(1 + infl, years);
  const interestSharePct =
    currentBalance > 0 ? (totalNetInterest / currentBalance) * 100 : 0;
  const purchasingPowerLoss = Math.max(0, currentBalance - finalRealBalance);

  return {
    finalBalance: currentBalance,
    finalRealBalance,
    totalInitialDeposit: initialDeposit,
    totalRecurringContributions: cumulativeRecurring,
    totalOneTimeDeposits: cumulativeExtra,
    totalPrincipalContributed,
    totalGrossInterest: cumulativeGrossInterest,
    totalTaxPaid: cumulativeTaxPaid,
    totalNetInterest,
    effectiveAnnualRatePct: baseEar * 100,
    realEffectiveAnnualRatePct: realEar * 100,
    interestSharePct,
    purchasingPowerLoss,
    yearlySchedule,
  };
}

/**
 * Mode 2: Reverse Savings Goal Planner (Required Contribution or Time-to-Goal)
 * Fully guarded against interestRate === 0, years === 0, and targetGoalAmount === 0.
 */
export function calculateSavingsGoal(inputs: SavingsGoalInputs): SavingsGoalResult {
  const safeTarget = clamp(inputs.targetGoalAmount, 0, 1_000_000_000);
  const safeInitial = clamp(inputs.initialDeposit, 0, 1_000_000_000);
  const safeYears = Math.round(clamp(inputs.goalTimeframeYears, 1, 80));
  const ratePct = clamp(inputs.annualInterestRatePct, 0, 100);
  const inflPct = clamp(inputs.inflationRatePct, 0, 30);
  const ear = computeEffectiveAnnualRate(ratePct, inputs.compoundFrequency);
  const monthlyRate = computeEquivalentMonthlyRate(
    ratePct,
    inputs.compoundFrequency
  );

  const progressPercent =
    safeTarget <= 0 ? 100 : Math.min(100, (safeInitial / safeTarget) * 100);

  if (inputs.goalMode === "requiredContribution") {
    const totalMonths = safeYears * 12;
    const principalFutureValue =
      safeInitial * Math.pow(1 + monthlyRate, totalMonths);
    const remainingGoal = safeTarget - principalFutureValue;
    const realTargetPurchasingPower =
      safeTarget / Math.pow(1 + inflPct / 100, safeYears);

    if (remainingGoal <= 0) {
      return {
        goalMode: "requiredContribution",
        targetGoalAmount: safeTarget,
        initialDeposit: safeInitial,
        progressPercent,
        alreadyFunded: true,
        isImpossible: false,
        requiredContribution: 0,
        requiredMonthlyContribution: 0,
        monthsNeeded: totalMonths,
        yearsWhole: safeYears,
        monthsRemainder: 0,
        yearsDecimal: safeYears,
        projectedTotalContributions: safeInitial,
        projectedInterest: Math.max(0, principalFutureValue - safeInitial),
        realTargetPurchasingPower,
        effectiveAnnualRatePct: ear * 100,
      };
    }

    let requiredMonthly: number;
    if (monthlyRate <= 1e-12) {
      // Exact 0% interest fallback (prevents 0/0 NaN crash)
      requiredMonthly = remainingGoal / totalMonths;
    } else {
      requiredMonthly =
        (remainingGoal * monthlyRate) /
        (Math.pow(1 + monthlyRate, totalMonths) - 1);
      if (inputs.contributionTiming === "beginning") {
        requiredMonthly = requiredMonthly / (1 + monthlyRate);
      }
    }

    const requiredContribution = fromMonthlyContribution(
      requiredMonthly,
      inputs.contributionFrequency
    );
    const projectedTotalContributions = safeInitial + requiredMonthly * totalMonths;
    const projectedInterest = Math.max(0, safeTarget - projectedTotalContributions);

    return {
      goalMode: "requiredContribution",
      targetGoalAmount: safeTarget,
      initialDeposit: safeInitial,
      progressPercent,
      alreadyFunded: false,
      isImpossible: false,
      requiredContribution,
      requiredMonthlyContribution: requiredMonthly,
      monthsNeeded: totalMonths,
      yearsWhole: safeYears,
      monthsRemainder: 0,
      yearsDecimal: safeYears,
      projectedTotalContributions,
      projectedInterest,
      realTargetPurchasingPower,
      effectiveAnnualRatePct: ear * 100,
    };
  }

  // Time-to-Goal simulation
  if (safeInitial >= safeTarget) {
    return {
      goalMode: "timeToGoal",
      targetGoalAmount: safeTarget,
      initialDeposit: safeInitial,
      progressPercent: 100,
      alreadyFunded: true,
      isImpossible: false,
      requiredContribution: inputs.recurringContribution,
      requiredMonthlyContribution: toMonthlyContribution(
        inputs.recurringContribution,
        inputs.contributionFrequency
      ),
      monthsNeeded: 0,
      yearsWhole: 0,
      monthsRemainder: 0,
      yearsDecimal: 0,
      projectedTotalContributions: safeInitial,
      projectedInterest: 0,
      realTargetPurchasingPower: safeTarget,
      effectiveAnnualRatePct: ear * 100,
    };
  }

  const monthlyContrib = toMonthlyContribution(
    inputs.recurringContribution,
    inputs.contributionFrequency
  );

  if (monthlyContrib <= 0 && (monthlyRate <= 1e-12 || safeInitial <= 0)) {
    return {
      goalMode: "timeToGoal",
      targetGoalAmount: safeTarget,
      initialDeposit: safeInitial,
      progressPercent,
      alreadyFunded: false,
      isImpossible: true,
      requiredContribution: inputs.recurringContribution,
      requiredMonthlyContribution: 0,
      monthsNeeded: 0,
      yearsWhole: 0,
      monthsRemainder: 0,
      yearsDecimal: 0,
      projectedTotalContributions: safeInitial,
      projectedInterest: 0,
      realTargetPurchasingPower: safeTarget,
      effectiveAnnualRatePct: ear * 100,
    };
  }

  let currentBalance = safeInitial;
  let months = 0;
  let reached = false;
  const maxMonths = 1200; // 100-year cap

  while (months < maxMonths) {
    if (currentBalance >= safeTarget) {
      reached = true;
      break;
    }
    if (inputs.contributionTiming === "beginning") {
      currentBalance += monthlyContrib;
      currentBalance += currentBalance * monthlyRate;
    } else {
      currentBalance += currentBalance * monthlyRate + monthlyContrib;
    }
    months++;
  }
  if (!reached && currentBalance >= safeTarget) {
    reached = true;
  }

  const yearsDecimal = months / 12;
  const yearsWhole = Math.floor(months / 12);
  const monthsRemainder = months % 12;
  const projectedTotalContributions = safeInitial + monthlyContrib * months;
  const projectedInterest = Math.max(
    0,
    currentBalance - projectedTotalContributions
  );
  const realTargetPurchasingPower =
    safeTarget / Math.pow(1 + inflPct / 100, yearsDecimal);

  return {
    goalMode: "timeToGoal",
    targetGoalAmount: safeTarget,
    initialDeposit: safeInitial,
    progressPercent,
    alreadyFunded: false,
    isImpossible: !reached,
    requiredContribution: inputs.recurringContribution,
    requiredMonthlyContribution: monthlyContrib,
    monthsNeeded: months,
    yearsWhole,
    monthsRemainder,
    yearsDecimal: Number(yearsDecimal.toFixed(1)),
    projectedTotalContributions,
    projectedInterest,
    realTargetPurchasingPower,
    effectiveAnnualRatePct: ear * 100,
  };
}

/**
 * Mode 3: Side-by-Side Scenario A vs. Scenario B Comparator
 */
export function compareSavingsScenarios(
  scenarioA: SavingsInputs,
  scenarioB: SavingsInputs
): ScenarioComparisonResult {
  const resultA = calculateSavingsProjection(scenarioA);
  const resultB = calculateSavingsProjection(scenarioB);

  const maxYears = Math.max(
    resultA.yearlySchedule.length - 1,
    resultB.yearlySchedule.length - 1
  );

  const timeline: ScenarioComparisonTimelinePoint[] = [];
  for (let yr = 0; yr <= maxYears; yr++) {
    const rowA = resultA.yearlySchedule[yr];
    const rowB = resultB.yearlySchedule[yr];
    timeline.push({
      year: yr,
      balanceA: rowA ? rowA.endingBalance : null,
      balanceB: rowB ? rowB.endingBalance : null,
      realA: rowA ? rowA.realEndingBalance : null,
      realB: rowB ? rowB.realEndingBalance : null,
    });
  }

  const nominalDifferenceBMinusA = resultB.finalBalance - resultA.finalBalance;
  const realDifferenceBMinusA =
    resultB.finalRealBalance - resultA.finalRealBalance;
  const interestDifferenceBMinusA =
    resultB.totalNetInterest - resultA.totalNetInterest;
  const contributionDifferenceBMinusA =
    resultB.totalPrincipalContributed - resultA.totalPrincipalContributed;

  let winner: "A" | "B" | "tie" = "tie";
  if (Math.abs(nominalDifferenceBMinusA) >= 0.01) {
    winner = nominalDifferenceBMinusA > 0 ? "B" : "A";
  }

  return {
    resultA,
    resultB,
    nominalDifferenceBMinusA,
    realDifferenceBMinusA,
    interestDifferenceBMinusA,
    contributionDifferenceBMinusA,
    winner,
    timeline,
  };
}

/**
 * Benchmark Return Comparison (2.5% HYSA / 4.0% Conservative / 7.0% Moderate / 10.0% Growth)
 */
export function calculateRateBenchmarks(
  baseInputs: SavingsInputs,
  rates: number[] = [2.5, 4.0, 7.0, 10.0]
): BenchmarkRateRow[] {
  return rates.map((ratePct) => {
    const res = calculateSavingsProjection({
      ...baseInputs,
      annualInterestRatePct: ratePct,
      variableRateEnabled: false,
    });
    return {
      ratePct,
      earPct: res.effectiveAnnualRatePct,
      finalBalance: res.finalBalance,
      realBalance: res.finalRealBalance,
      netInterest: res.totalNetInterest,
    };
  });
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
 * RFC-4180 CSV Builder for Yearly Savings Schedule
 */
export function buildSavingsCsv(
  result: SavingsProjectionResult,
  labels: SavingsCsvLabels
): string {
  const header = [
    labels.year,
    labels.beginningBalance,
    labels.contributions,
    labels.oneTimeDeposits,
    labels.grossInterest,
    labels.taxPaid,
    labels.netInterest,
    labels.endingBalance,
    labels.realBalance,
  ]
    .map(csvEscape)
    .join(",");

  const rows = result.yearlySchedule
    .filter((r) => r.year > 0)
    .map((r) =>
      [
        r.year,
        r.beginningBalance.toFixed(2),
        r.contributionsThisYear.toFixed(2),
        r.extraDepositsThisYear.toFixed(2),
        r.grossInterestThisYear.toFixed(2),
        r.taxPaidThisYear.toFixed(2),
        r.netInterestThisYear.toFixed(2),
        r.endingBalance.toFixed(2),
        r.realEndingBalance.toFixed(2),
      ]
        .map(csvEscape)
        .join(",")
    );

  return [header, ...rows].join("\r\n");
}
