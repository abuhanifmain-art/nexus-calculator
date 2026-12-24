/**
 * Global Salary Converter (12/13/14 Paychecks, Gross & Net Take-Home),
 * Job Offer & Commute True Hourly Comparator, and Employee vs. Freelance Equivalency Engine.
 * Pure TypeScript, zero external dependencies.
 */

export type SalaryPeriod =
  | "hourly"
  | "daily"
  | "weekly"
  | "biweekly"
  | "semimonthly"
  | "monthly"
  | "monthly13"
  | "monthly14"
  | "annually";

export interface SalaryInput {
  amount: number;
  period: SalaryPeriod;
  hoursPerWeek: number;
  daysPerWeek: number;
  unpaidWeeks: number;
  effectiveTaxSocialPct: number;
  annualPreTaxDeductions: number;
}

export interface PayPeriodBreakdown {
  hourly: number;
  daily: number;
  weekly: number;
  biweekly: number;
  semimonthly: number;
  monthly: number;
  monthly13: number;
  monthly14: number;
  annually: number;
}

export interface WorkweekComparisonRow {
  regionKey: "fr35" | "be38" | "de385" | "us40" | "ch42";
  hoursPerWeek: number;
  monthlyHoursAvg: number;
  hourlyGross: number;
  dailyGross: number;
  isCurrent: boolean;
}

export interface SalaryResult {
  status: "ok" | "invalid";
  paidWeeksPerYear: number;
  unpaidWeeks: number;
  hoursPerWeek: number;
  daysPerWeek: number;
  hoursPerDay: number;
  annualWorkingHours: number;
  monthlyHoursAvg: number;
  tvoedMonthlyHours: number;

  gross: PayPeriodBreakdown;
  net: PayPeriodBreakdown;

  unadjustedAnnualGross: number;
  unpaidTimeOffCost: number;
  annualTaxAndSocial: number;
  annualPreTaxDeductions: number;
  effectiveTakeHomePct: number;

  workweekComparison: WorkweekComparisonRow[];
}

export interface JobOfferInput {
  baseAnnual: number;
  annualBonus: number;
  hoursPerWeek: number;
  paidVacationWeeks: number;
  commuteMinutesPerDay: number;
  commuteDaysPerWeek: number;
  annualCommuteCost: number;
}

export interface JobOfferMetrics {
  totalComp: number;
  workingWeeks: number;
  annualWorkHours: number;
  annualCommuteHours: number;
  totalCommittedHours: number;
  nominalHourly: number;
  trueEffectiveHourly: number;
  netAfterCommuteComp: number;
  annualCommuteTimeValue: number;
}

export interface OfferComparisonResult {
  status: "ok" | "invalid";
  offerA: JobOfferMetrics;
  offerB: JobOfferMetrics;
  winnerByTrueHourly: "A" | "B" | "tie";
  trueHourlyDiff: number;
  netCompDiff: number;
}

export interface FreelanceEquivalencyInput {
  targetAnnualGross: number;
  hoursPerWeek: number;
  daysPerWeek: number;
  unbillableWeeks: number;
  employerPayrollTaxPct: number;
  annualBenefitsAndInsurance: number;
  annualOverheadExpenses: number;
  billableUtilizationPct: number;
}

export interface FreelanceEquivalencyResult {
  status: "ok" | "invalid";
  salariedHourlyEquivalent: number;
  employerPayrollCost: number;
  requiredGrossRevenue: number;
  billableWeeks: number;
  billableHoursPerYear: number;
  billableDaysPerYear: number;
  requiredFreelanceHourly: number;
  requiredFreelanceDaily: number;
  markupPctOverEmployee: number;
}

export const DEFAULT_SALARY_INPUT: SalaryInput = {
  amount: 50000,
  period: "annually",
  hoursPerWeek: 40,
  daysPerWeek: 5,
  unpaidWeeks: 0,
  effectiveTaxSocialPct: 25,
  annualPreTaxDeductions: 0,
};

export const DEFAULT_OFFER_A: JobOfferInput = {
  baseAnnual: 80000,
  annualBonus: 0,
  hoursPerWeek: 40,
  paidVacationWeeks: 3,
  commuteMinutesPerDay: 0,
  commuteDaysPerWeek: 0,
  annualCommuteCost: 0,
};

export const DEFAULT_OFFER_B: JobOfferInput = {
  baseAnnual: 90000,
  annualBonus: 0,
  hoursPerWeek: 40,
  paidVacationWeeks: 2,
  commuteMinutesPerDay: 120,
  commuteDaysPerWeek: 5,
  annualCommuteCost: 3600,
};

export const DEFAULT_FREELANCE_INPUT: FreelanceEquivalencyInput = {
  targetAnnualGross: 80000,
  hoursPerWeek: 40,
  daysPerWeek: 5,
  unbillableWeeks: 6,
  employerPayrollTaxPct: 7.65,
  annualBenefitsAndInsurance: 9600,
  annualOverheadExpenses: 4000,
  billableUtilizationPct: 85,
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

function emptyBreakdown(): PayPeriodBreakdown {
  return {
    hourly: 0,
    daily: 0,
    weekly: 0,
    biweekly: 0,
    semimonthly: 0,
    monthly: 0,
    monthly13: 0,
    monthly14: 0,
    annually: 0,
  };
}

function buildBreakdown(
  annually: number,
  paidWeeks: number,
  hoursPerWeek: number,
  daysPerWeek: number,
): PayPeriodBreakdown {
  const weekly = annually / paidWeeks;
  const hourly = weekly / hoursPerWeek;
  const daily = weekly / daysPerWeek;
  const biweekly = annually / 26;
  const semimonthly = annually / 24;
  const monthly = annually / 12;
  const monthly13 = annually / 13;
  const monthly14 = annually / 14;
  return {
    hourly,
    daily,
    weekly,
    biweekly,
    semimonthly,
    monthly,
    monthly13,
    monthly14,
    annually,
  };
}

/**
 * Mode 1: Global Salary Conversion across 9 frequencies (Gross + Estimated Net Take-Home)
 */
export function solveSalaryConversion(raw: SalaryInput): SalaryResult {
  const amount = clamp(raw.amount, 0, 1e9);
  const hoursPerWeek = clamp(raw.hoursPerWeek, 0, 168);
  const daysPerWeek = clamp(raw.daysPerWeek, 0, 7);
  // Prevent division-by-zero crash (52 - 52 = 0)
  const unpaidWeeks = clamp(raw.unpaidWeeks, 0, 51);
  const effectiveTaxSocialPct = clamp(raw.effectiveTaxSocialPct, 0, 75);
  const annualPreTaxDeductions = clamp(raw.annualPreTaxDeductions, 0, 1e8);

  if (amount <= 0 || hoursPerWeek <= 0 || daysPerWeek <= 0) {
    return {
      status: "invalid",
      paidWeeksPerYear: 52,
      unpaidWeeks,
      hoursPerWeek,
      daysPerWeek,
      hoursPerDay: 0,
      annualWorkingHours: 0,
      monthlyHoursAvg: 0,
      tvoedMonthlyHours: 0,
      gross: emptyBreakdown(),
      net: emptyBreakdown(),
      unadjustedAnnualGross: 0,
      unpaidTimeOffCost: 0,
      annualTaxAndSocial: 0,
      annualPreTaxDeductions: 0,
      effectiveTakeHomePct: 0,
      workweekComparison: [],
    };
  }

  const paidWeeksPerYear = 52 - unpaidWeeks;
  const hoursPerDay = hoursPerWeek / daysPerWeek;
  const annualWorkingHours = hoursPerWeek * paidWeeksPerYear;
  const monthlyHoursAvg = (hoursPerWeek * 52) / 12;
  const tvoedMonthlyHours = hoursPerWeek * 4.348;

  let annually = 0;
  switch (raw.period) {
    case "hourly":
      annually = amount * hoursPerWeek * paidWeeksPerYear;
      break;
    case "daily":
      annually = amount * daysPerWeek * paidWeeksPerYear;
      break;
    case "weekly":
      annually = amount * paidWeeksPerYear;
      break;
    case "biweekly":
      annually = amount * 26;
      break;
    case "semimonthly":
      annually = amount * 24;
      break;
    case "monthly":
      annually = amount * 12;
      break;
    case "monthly13":
      annually = amount * 13;
      break;
    case "monthly14":
      annually = amount * 14;
      break;
    case "annually":
    default:
      annually = amount;
      break;
  }

  const gross = buildBreakdown(annually, paidWeeksPerYear, hoursPerWeek, daysPerWeek);

  // Unadjusted (52-week full year) vs Adjusted comparison
  const unadjustedAnnualGross = gross.weekly * 52;
  const unpaidTimeOffCost = Math.max(0, unadjustedAnnualGross - annually);

  // Estimated Net Take-Home
  const cappedPreTax = Math.min(annually, annualPreTaxDeductions);
  const taxableBase = Math.max(0, annually - cappedPreTax);
  const annualTaxAndSocial = taxableBase * (effectiveTaxSocialPct / 100);
  const annualNet = Math.max(0, annually - cappedPreTax - annualTaxAndSocial);
  const effectiveTakeHomePct = annually > 0 ? (annualNet / annually) * 100 : 0;

  const net = buildBreakdown(annualNet, paidWeeksPerYear, hoursPerWeek, daysPerWeek);

  // Multi-country workweek comparison at same annual salary
  const workweekDefs: Array<{ regionKey: WorkweekComparisonRow["regionKey"]; h: number }> = [
    { regionKey: "fr35", h: 35 },
    { regionKey: "be38", h: 38 },
    { regionKey: "de385", h: 38.5 },
    { regionKey: "us40", h: 40 },
    { regionKey: "ch42", h: 42 },
  ];
  const workweekComparison: WorkweekComparisonRow[] = workweekDefs.map((w) => ({
    regionKey: w.regionKey,
    hoursPerWeek: w.h,
    monthlyHoursAvg: (w.h * 52) / 12,
    hourlyGross: annually / (w.h * paidWeeksPerYear),
    dailyGross: annually / (daysPerWeek * paidWeeksPerYear),
    isCurrent: Math.abs(hoursPerWeek - w.h) < 0.05,
  }));

  return {
    status: "ok",
    paidWeeksPerYear,
    unpaidWeeks,
    hoursPerWeek,
    daysPerWeek,
    hoursPerDay,
    annualWorkingHours,
    monthlyHoursAvg,
    tvoedMonthlyHours,
    gross,
    net,
    unadjustedAnnualGross,
    unpaidTimeOffCost,
    annualTaxAndSocial,
    annualPreTaxDeductions: cappedPreTax,
    effectiveTakeHomePct,
    workweekComparison,
  };
}

function evalOffer(raw: JobOfferInput): JobOfferMetrics {
  const baseAnnual = clamp(raw.baseAnnual, 0, 1e9);
  const annualBonus = clamp(raw.annualBonus, 0, 1e9);
  const hoursPerWeek = clamp(raw.hoursPerWeek, 1, 120);
  const paidVacationWeeks = clamp(raw.paidVacationWeeks, 0, 26);
  const commuteMinutesPerDay = clamp(raw.commuteMinutesPerDay, 0, 480);
  const commuteDaysPerWeek = clamp(raw.commuteDaysPerWeek, 0, 7);
  const annualCommuteCost = clamp(raw.annualCommuteCost, 0, 1e7);

  const totalComp = baseAnnual + annualBonus;
  const workingWeeks = Math.max(1, 52 - paidVacationWeeks);
  const annualWorkHours = hoursPerWeek * workingWeeks;
  const annualCommuteHours = (commuteMinutesPerDay / 60) * commuteDaysPerWeek * workingWeeks;
  const totalCommittedHours = annualWorkHours + annualCommuteHours;
  const nominalHourly = annualWorkHours > 0 ? totalComp / annualWorkHours : 0;
  const netAfterCommuteComp = totalComp - annualCommuteCost;
  const trueEffectiveHourly =
    totalCommittedHours > 0 ? netAfterCommuteComp / totalCommittedHours : 0;
  const annualCommuteTimeValue = annualCommuteHours * nominalHourly;

  return {
    totalComp,
    workingWeeks,
    annualWorkHours,
    annualCommuteHours,
    totalCommittedHours,
    nominalHourly,
    trueEffectiveHourly,
    netAfterCommuteComp,
    annualCommuteTimeValue,
  };
}

/**
 * Mode 2: Side-by-Side Job Offer & Commute True Effective Hourly Comparator
 */
export function solveOfferComparison(
  rawA: JobOfferInput,
  rawB: JobOfferInput,
): OfferComparisonResult {
  const offerA = evalOffer(rawA);
  const offerB = evalOffer(rawB);
  if (offerA.totalComp <= 0 && offerB.totalComp <= 0) {
    return {
      status: "invalid",
      offerA,
      offerB,
      winnerByTrueHourly: "tie",
      trueHourlyDiff: 0,
      netCompDiff: 0,
    };
  }
  const diff = offerA.trueEffectiveHourly - offerB.trueEffectiveHourly;
  const winnerByTrueHourly: "A" | "B" | "tie" =
    Math.abs(diff) < 0.01 ? "tie" : diff > 0 ? "A" : "B";
  return {
    status: "ok",
    offerA,
    offerB,
    winnerByTrueHourly,
    trueHourlyDiff: Math.abs(diff),
    netCompDiff: offerA.netAfterCommuteComp - offerB.netAfterCommuteComp,
  };
}

/**
 * Mode 3: Employee (W-2 / Angestellter) vs. Freelance / 1099 Rate Equivalency Solver
 */
export function solveFreelanceEquivalency(
  raw: FreelanceEquivalencyInput,
): FreelanceEquivalencyResult {
  const targetAnnualGross = clamp(raw.targetAnnualGross, 0, 1e9);
  const hoursPerWeek = clamp(raw.hoursPerWeek, 1, 120);
  const daysPerWeek = clamp(raw.daysPerWeek, 1, 7);
  const unbillableWeeks = clamp(raw.unbillableWeeks, 0, 40);
  const employerPayrollTaxPct = clamp(raw.employerPayrollTaxPct, 0, 50);
  const annualBenefitsAndInsurance = clamp(raw.annualBenefitsAndInsurance, 0, 1e7);
  const annualOverheadExpenses = clamp(raw.annualOverheadExpenses, 0, 1e7);
  const billableUtilizationPct = clamp(raw.billableUtilizationPct, 20, 100);

  if (targetAnnualGross <= 0) {
    return {
      status: "invalid",
      salariedHourlyEquivalent: 0,
      employerPayrollCost: 0,
      requiredGrossRevenue: 0,
      billableWeeks: 0,
      billableHoursPerYear: 0,
      billableDaysPerYear: 0,
      requiredFreelanceHourly: 0,
      requiredFreelanceDaily: 0,
      markupPctOverEmployee: 0,
    };
  }

  const salariedHourlyEquivalent = targetAnnualGross / (hoursPerWeek * 52);
  const employerPayrollCost = targetAnnualGross * (employerPayrollTaxPct / 100);
  const requiredGrossRevenue =
    targetAnnualGross +
    employerPayrollCost +
    annualBenefitsAndInsurance +
    annualOverheadExpenses;

  const billableWeeks = Math.max(1, 52 - unbillableWeeks);
  const utilization = billableUtilizationPct / 100;
  const billableHoursPerYear = billableWeeks * hoursPerWeek * utilization;
  const billableDaysPerYear = billableWeeks * daysPerWeek * utilization;

  const requiredFreelanceHourly = requiredGrossRevenue / billableHoursPerYear;
  const requiredFreelanceDaily = requiredGrossRevenue / billableDaysPerYear;
  const markupPctOverEmployee =
    salariedHourlyEquivalent > 0
      ? ((requiredFreelanceHourly - salariedHourlyEquivalent) / salariedHourlyEquivalent) * 100
      : 0;

  return {
    status: "ok",
    salariedHourlyEquivalent,
    employerPayrollCost,
    requiredGrossRevenue,
    billableWeeks,
    billableHoursPerYear,
    billableDaysPerYear,
    requiredFreelanceHourly,
    requiredFreelanceDaily,
    markupPctOverEmployee,
  };
}

/**
 * RFC-4180 CSV Export for All 9 Salary Pay Frequencies (Gross vs. Net)
 */
export function buildSalaryBreakdownCsv(res: SalaryResult): string {
  const f = (n: number) => n.toFixed(2);
  const header = "Pay Frequency,Gross Pay,Est. Tax & Deductions,Est. Net Take-Home";
  const rows: Array<[string, number, number]> = [
    ["Hourly", res.gross.hourly, res.net.hourly],
    ["Daily", res.gross.daily, res.net.daily],
    ["Weekly", res.gross.weekly, res.net.weekly],
    ["Biweekly (26/yr)", res.gross.biweekly, res.net.biweekly],
    ["Semi-Monthly (24/yr)", res.gross.semimonthly, res.net.semimonthly],
    ["Monthly (12x)", res.gross.monthly, res.net.monthly],
    ["Monthly (13x DE/FR/CH)", res.gross.monthly13, res.net.monthly13],
    ["Monthly (14x ES/AT)", res.gross.monthly14, res.net.monthly14],
    ["Annual", res.gross.annually, res.net.annually],
  ];
  return [
    header,
    ...rows.map(([label, g, n]) => `"${label}",${f(g)},${f(Math.max(0, g - n))},${f(n)}`),
  ].join("\n");
}
