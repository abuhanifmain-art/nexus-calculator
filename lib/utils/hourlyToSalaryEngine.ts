import {
  computeUs2026FederalTax,
  IRS_2026_401K_CAP,
  IRS_2026_ADDL_MEDICARE_RATE,
  IRS_2026_ADDL_MEDICARE_THRESHOLD,
  IRS_2026_MEDICARE_RATE,
  IRS_2026_SS_RATE,
  IRS_2026_SS_WAGE_BASE,
  IRS_2026_STD_DEDUCTION,
  type UsFilingStatus,
} from './biweeklyPaycheckEngine';

export type HourlyTaxMode = 'us2026' | 'custom';
export type HourlyCurrency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';

export interface HourlyToSalaryInput {
  hourlyWage: number;
  hoursPerWeek: number;
  daysPerWeek: number;
  unpaidWeeks: number; // 0..51 (safely clamped, never 52 -> Infinity)

  // Overtime & Uplifts
  overtimeHoursPerWeek: number;
  overtimeMultiplier: number; // 1.25 (FR), 1.5 (FLSA), 2.0
  annualBonus: number;
  upliftPct: number; // e.g. 21% for FR Intérim IFM+ICP, 4%/6% for CA vacation pay

  // 2026 Tax & Pre-Tax Retirement
  taxMode: HourlyTaxMode;
  filingStatus: UsFilingStatus;
  stateTaxRatePct: number;
  customIncomeTaxRatePct: number;
  customSocialTaxRatePct: number;
  preTax401kPct: number;

  // Job Offer Comparator & 1099 / Freelance Equivalency
  competingAnnualSalary: number;
  employerHealthAnnual: number;
  employer401kMatchPct: number;
  freelanceUnpaidWeeks: number; // default 4
  freelanceNonBillablePct: number; // default 20% admin/sales
  freelanceOverheadAnnual: number; // default 6000 health/tools/accounting
}

export interface PeriodBreakdownRow {
  id: 'annual' | 'monthly12' | 'monthly13' | 'monthly14' | 'semimonthly24' | 'biweekly26' | 'weekly' | 'daily' | 'hourly';
  gross: number;
  net: number;
  periodsPerYear: number;
}

export interface WageMatrixRow {
  hourlyWage: number;
  weekly40h: number;
  monthly12: number;
  annual52Weeks: number;
  annual48Weeks: number;
  annual35h52Weeks: number;
  isCurrent: boolean;
}

export interface OfferComparisonResult {
  hourlyTotalCompGross: number; // hourly annual gross + employer health + employer 401k match
  salariedTotalCompGross: number; // competing salary + same employer health + 401k match
  annualDiffGross: number; // positive = hourly wins
  hourlyEquivalentOfSalaried: number;
  hourlyWins: boolean;
}

export interface FreelanceEquivalencyResult {
  requiredBillableHourlyRate: number;
  multiplierVsW2Hourly: number;
  billableHoursPerYear: number;
  employerFicaAndBenefitsValue: number;
  targetAnnualGrossRevenue: number;
}

export interface HourlyToSalaryResult {
  // Hours & Calendar
  paidWeeksPerYear: number;
  regularHoursPerYear: number;
  overtimeHoursPerYear: number;
  totalPaidHoursPerYear: number;
  paidHoursPerMonthAvg: number; // hoursPerWeek * 52 / 12 (e.g. 151.67 @ 35h, 173.33 @ 40h)

  // Effective Hourly Rates
  effectiveHourlyWithUplift: number;
  effective52WeekHourlyRate: number; // annualGross / (hoursPerWeek * 52)
  overtimeHourlyRate: number;

  // Gross Compensation Components
  baseAnnualGross: number;
  overtimeAnnualGross: number;
  upliftAnnualGross: number;
  bonusAnnualGross: number;
  annualGross: number;
  annualGrossFull52Weeks: number;
  unpaidLeaveLossAnnual: number;
  unpaidLeaveLossPct: number;

  // Core Pay Period Gross Figures
  weeklyGross: number;
  dailyGross: number;
  biweeklyGross: number;
  semimonthlyGross: number;
  monthlyGross12: number;
  monthlyGross13: number;
  monthlyGross14: number;

  // 2026 Tax & Net Take-Home
  preTax401kAnnual: number;
  federalOrIncomeTaxAnnual: number;
  socialSecurityAnnual: number;
  medicareAnnual: number;
  stateTaxAnnual: number;
  totalTaxAnnual: number;
  annualNet: number;
  monthlyNet12: number;
  biweeklyNet: number;
  weeklyNet: number;
  hourlyNet: number;
  effectiveTaxRatePct: number;
  takeHomePct: number;

  // 2026 Germany Minijob 603 EUR Tracker
  minijobCapEur: number;
  minijobMaxMonthlyHours: number;
  minijobMaxWeeklyHours: number;

  // Decision Modules
  periodBreakdown: PeriodBreakdownRow[];
  offerComparison: OfferComparisonResult;
  freelanceEquivalency: FreelanceEquivalencyResult;
  wageMatrix: WageMatrixRow[];
}

export const DE_2026_MINIJOB_CAP_EUR = 603;

export interface HourlyPresetConfig {
  id: 'us30FullTime' | 'us30UnpaidPto' | 'us30OtVsOffer' | 'es1850Full' | 'fr2250_39h' | 'de24Full' | 'deMinWage2026';
  currency: HourlyCurrency;
  input: HourlyToSalaryInput;
}

export const HOURLY_PRESETS: Record<HourlyPresetConfig['id'], HourlyPresetConfig> = {
  us30FullTime: {
    id: 'us30FullTime',
    currency: 'USD',
    input: {
      hourlyWage: 30,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      overtimeHoursPerWeek: 0,
      overtimeMultiplier: 1.5,
      annualBonus: 0,
      upliftPct: 0,
      taxMode: 'us2026',
      filingStatus: 'single',
      stateTaxRatePct: 4.5,
      customIncomeTaxRatePct: 16,
      customSocialTaxRatePct: 7.65,
      preTax401kPct: 6,
      competingAnnualSalary: 65000,
      employerHealthAnnual: 6500,
      employer401kMatchPct: 4,
      freelanceUnpaidWeeks: 4,
      freelanceNonBillablePct: 20,
      freelanceOverheadAnnual: 7500,
    },
  },
  us30UnpaidPto: {
    id: 'us30UnpaidPto',
    currency: 'USD',
    input: {
      hourlyWage: 30,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 4,
      overtimeHoursPerWeek: 0,
      overtimeMultiplier: 1.5,
      annualBonus: 0,
      upliftPct: 0,
      taxMode: 'us2026',
      filingStatus: 'single',
      stateTaxRatePct: 4.5,
      customIncomeTaxRatePct: 16,
      customSocialTaxRatePct: 7.65,
      preTax401kPct: 5,
      competingAnnualSalary: 62000,
      employerHealthAnnual: 6500,
      employer401kMatchPct: 3,
      freelanceUnpaidWeeks: 4,
      freelanceNonBillablePct: 20,
      freelanceOverheadAnnual: 7500,
    },
  },
  us30OtVsOffer: {
    id: 'us30OtVsOffer',
    currency: 'USD',
    input: {
      hourlyWage: 30,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      overtimeHoursPerWeek: 5,
      overtimeMultiplier: 1.5,
      annualBonus: 0,
      upliftPct: 0,
      taxMode: 'us2026',
      filingStatus: 'single',
      stateTaxRatePct: 4.5,
      customIncomeTaxRatePct: 16,
      customSocialTaxRatePct: 7.65,
      preTax401kPct: 6,
      competingAnnualSalary: 68000,
      employerHealthAnnual: 6500,
      employer401kMatchPct: 4,
      freelanceUnpaidWeeks: 4,
      freelanceNonBillablePct: 20,
      freelanceOverheadAnnual: 7500,
    },
  },
  es1850Full: {
    id: 'es1850Full',
    currency: 'EUR',
    input: {
      hourlyWage: 18.5,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      overtimeHoursPerWeek: 0,
      overtimeMultiplier: 1.5,
      annualBonus: 0,
      upliftPct: 0,
      taxMode: 'custom',
      filingStatus: 'single',
      stateTaxRatePct: 0,
      customIncomeTaxRatePct: 16.5,
      customSocialTaxRatePct: 6.47,
      preTax401kPct: 0,
      competingAnnualSalary: 40000,
      employerHealthAnnual: 1200,
      employer401kMatchPct: 0,
      freelanceUnpaidWeeks: 4,
      freelanceNonBillablePct: 20,
      freelanceOverheadAnnual: 4800,
    },
  },
  fr2250_39h: {
    id: 'fr2250_39h',
    currency: 'EUR',
    input: {
      hourlyWage: 22.5,
      hoursPerWeek: 35,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      overtimeHoursPerWeek: 4,
      overtimeMultiplier: 1.25,
      annualBonus: 0,
      upliftPct: 0,
      taxMode: 'custom',
      filingStatus: 'single',
      stateTaxRatePct: 0,
      customIncomeTaxRatePct: 8,
      customSocialTaxRatePct: 22,
      preTax401kPct: 0,
      competingAnnualSalary: 45000,
      employerHealthAnnual: 1500,
      employer401kMatchPct: 0,
      freelanceUnpaidWeeks: 6,
      freelanceNonBillablePct: 22,
      freelanceOverheadAnnual: 5500,
    },
  },
  de24Full: {
    id: 'de24Full',
    currency: 'EUR',
    input: {
      hourlyWage: 24,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      overtimeHoursPerWeek: 0,
      overtimeMultiplier: 1.25,
      annualBonus: 0,
      upliftPct: 0,
      taxMode: 'custom',
      filingStatus: 'single',
      stateTaxRatePct: 0,
      customIncomeTaxRatePct: 18,
      customSocialTaxRatePct: 20.5,
      preTax401kPct: 0,
      competingAnnualSalary: 52000,
      employerHealthAnnual: 4500,
      employer401kMatchPct: 0,
      freelanceUnpaidWeeks: 5,
      freelanceNonBillablePct: 25,
      freelanceOverheadAnnual: 9500,
    },
  },
  deMinWage2026: {
    id: 'deMinWage2026',
    currency: 'EUR',
    input: {
      hourlyWage: 13.9,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      overtimeHoursPerWeek: 0,
      overtimeMultiplier: 1.25,
      annualBonus: 0,
      upliftPct: 0,
      taxMode: 'custom',
      filingStatus: 'single',
      stateTaxRatePct: 0,
      customIncomeTaxRatePct: 10.5,
      customSocialTaxRatePct: 20.5,
      preTax401kPct: 0,
      competingAnnualSalary: 30000,
      employerHealthAnnual: 3000,
      employer401kMatchPct: 0,
      freelanceUnpaidWeeks: 4,
      freelanceNonBillablePct: 20,
      freelanceOverheadAnnual: 6000,
    },
  },
};

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(Math.max(v, min), max);
}

function roundCents(v: number): number {
  return Math.round((v + Number.EPSILON) * 100) / 100;
}

export function calculateHourlyToSalary(input: HourlyToSalaryInput): HourlyToSalaryResult {
  const hourlyWage = Math.max(0, Number.isFinite(input.hourlyWage) ? input.hourlyWage : 0);
  const hoursPerWeek = clamp(input.hoursPerWeek, 1, 100);
  const daysPerWeek = clamp(input.daysPerWeek, 1, 7);
  const unpaidWeeks = clamp(input.unpaidWeeks, 0, 51);
  const paidWeeksPerYear = 52 - unpaidWeeks;

  const overtimeHoursPerWeek = clamp(input.overtimeHoursPerWeek, 0, 60);
  const overtimeMultiplier = clamp(input.overtimeMultiplier, 1, 3);
  const annualBonus = Math.max(0, Number.isFinite(input.annualBonus) ? input.annualBonus : 0);
  const upliftPct = clamp(input.upliftPct, 0, 50);

  const regularHoursPerYear = hoursPerWeek * paidWeeksPerYear;
  const overtimeHoursPerYear = overtimeHoursPerWeek * paidWeeksPerYear;
  const totalPaidHoursPerYear = regularHoursPerYear + overtimeHoursPerYear;
  const paidHoursPerMonthAvg = (hoursPerWeek * 52) / 12;

  const overtimeHourlyRate = hourlyWage * overtimeMultiplier;
  const weeklyBaseGross = hourlyWage * hoursPerWeek;
  const weeklyOtGross = overtimeHourlyRate * overtimeHoursPerWeek;
  const weeklyPreUplift = weeklyBaseGross + weeklyOtGross;
  const weeklyUplift = weeklyPreUplift * (upliftPct / 100);
  const weeklyGross = weeklyPreUplift + weeklyUplift;

  const baseAnnualGross = weeklyBaseGross * paidWeeksPerYear;
  const overtimeAnnualGross = weeklyOtGross * paidWeeksPerYear;
  const upliftAnnualGross = weeklyUplift * paidWeeksPerYear;
  const annualGross = baseAnnualGross + overtimeAnnualGross + upliftAnnualGross + annualBonus;

  const annualGrossFull52Weeks = weeklyGross * 52 + annualBonus;
  const unpaidLeaveLossAnnual = Math.max(0, annualGrossFull52Weeks - annualGross);
  const unpaidLeaveLossPct =
    annualGrossFull52Weeks > 0 ? (unpaidLeaveLossAnnual / annualGrossFull52Weeks) * 100 : 0;

  const dailyGross = weeklyGross / daysPerWeek;
  const biweeklyGross = weeklyGross * 2;
  const semimonthlyGross = annualGross / 24;
  const monthlyGross12 = annualGross / 12;
  const monthlyGross13 = annualGross / 13;
  const monthlyGross14 = annualGross / 14;

  const effectiveHourlyWithUplift = hourlyWage * (1 + upliftPct / 100);
  const effective52WeekHourlyRate =
    hoursPerWeek > 0 ? annualGross / (hoursPerWeek * 52) : 0;

  // ── 2026 Gross-to-Net Tax Engine ──────────────────────────────────────────
  const preTax401kAnnual = Math.min(
    annualGross * (clamp(input.preTax401kPct, 0, 100) / 100),
    IRS_2026_401K_CAP,
    annualGross
  );

  let federalOrIncomeTaxAnnual = 0;
  let socialSecurityAnnual = 0;
  let medicareAnnual = 0;
  let stateTaxAnnual = 0;

  if (input.taxMode === 'us2026') {
    const stdDed = IRS_2026_STD_DEDUCTION[input.filingStatus] ?? IRS_2026_STD_DEDUCTION.single;
    const taxable = Math.max(0, annualGross - preTax401kAnnual - stdDed);
    federalOrIncomeTaxAnnual = computeUs2026FederalTax(taxable, input.filingStatus).annualTax;
    socialSecurityAnnual = Math.min(annualGross, IRS_2026_SS_WAGE_BASE) * IRS_2026_SS_RATE;
    const addlMedThreshold =
      IRS_2026_ADDL_MEDICARE_THRESHOLD[input.filingStatus] ?? IRS_2026_ADDL_MEDICARE_THRESHOLD.single;
    medicareAnnual =
      annualGross * IRS_2026_MEDICARE_RATE +
      Math.max(0, annualGross - addlMedThreshold) * IRS_2026_ADDL_MEDICARE_RATE;
    stateTaxAnnual = Math.max(0, annualGross - preTax401kAnnual) * (clamp(input.stateTaxRatePct, 0, 25) / 100);
  } else {
    const taxable = Math.max(0, annualGross - preTax401kAnnual);
    federalOrIncomeTaxAnnual = taxable * (clamp(input.customIncomeTaxRatePct, 0, 65) / 100);
    socialSecurityAnnual = annualGross * (clamp(input.customSocialTaxRatePct, 0, 45) / 100);
    medicareAnnual = 0;
    stateTaxAnnual = taxable * (clamp(input.stateTaxRatePct, 0, 25) / 100);
  }

  const totalTaxAnnual =
    federalOrIncomeTaxAnnual + socialSecurityAnnual + medicareAnnual + stateTaxAnnual;
  const annualNet = Math.max(0, annualGross - preTax401kAnnual - totalTaxAnnual);
  const netRatio = annualGross > 0 ? annualNet / annualGross : 0;

  const monthlyNet12 = annualNet / 12;
  const biweeklyNet = biweeklyGross * netRatio;
  const weeklyNet = weeklyGross * netRatio;
  const hourlyNet = totalPaidHoursPerYear > 0 ? annualNet / totalPaidHoursPerYear : 0;

  const effectiveTaxRatePct = annualGross > 0 ? (totalTaxAnnual / annualGross) * 100 : 0;
  const takeHomePct = annualGross > 0 ? (annualNet / annualGross) * 100 : 0;

  const periodBreakdown: PeriodBreakdownRow[] = [
    { id: 'annual', gross: roundCents(annualGross), net: roundCents(annualNet), periodsPerYear: 1 },
    { id: 'monthly12', gross: roundCents(monthlyGross12), net: roundCents(monthlyNet12), periodsPerYear: 12 },
    { id: 'monthly13', gross: roundCents(monthlyGross13), net: roundCents(annualNet / 13), periodsPerYear: 13 },
    { id: 'monthly14', gross: roundCents(monthlyGross14), net: roundCents(annualNet / 14), periodsPerYear: 14 },
    { id: 'semimonthly24', gross: roundCents(semimonthlyGross), net: roundCents(annualNet / 24), periodsPerYear: 24 },
    { id: 'biweekly26', gross: roundCents(biweeklyGross), net: roundCents(biweeklyNet), periodsPerYear: 26 },
    { id: 'weekly', gross: roundCents(weeklyGross), net: roundCents(weeklyNet), periodsPerYear: paidWeeksPerYear },
    { id: 'daily', gross: roundCents(dailyGross), net: roundCents(dailyGross * netRatio), periodsPerYear: paidWeeksPerYear * daysPerWeek },
    { id: 'hourly', gross: roundCents(effectiveHourlyWithUplift), net: roundCents(hourlyNet), periodsPerYear: totalPaidHoursPerYear },
  ];

  // ── Competing Job Offer Comparison (Hourly vs. Salaried) ──────────────────
  const empHealth = Math.max(0, input.employerHealthAnnual);
  const empMatchRate = clamp(input.employer401kMatchPct, 0, 20) / 100;
  const competingSal = Math.max(0, input.competingAnnualSalary);

  const hourlyTotalCompGross = annualGross + empHealth + annualGross * empMatchRate;
  const salariedTotalCompGross = competingSal + empHealth + competingSal * empMatchRate;
  const annualDiffGross = hourlyTotalCompGross - salariedTotalCompGross;
  const hourlyEquivalentOfSalaried =
    hoursPerWeek > 0 ? competingSal / (hoursPerWeek * 52) : 0;

  // ── 1099 / Freelance Equivalent Billable Hourly Rate ──────────────────────
  const employerHalfFica =
    input.taxMode === 'us2026'
      ? Math.min(annualGross, IRS_2026_SS_WAGE_BASE) * IRS_2026_SS_RATE + annualGross * IRS_2026_MEDICARE_RATE
      : annualGross * (clamp(input.customSocialTaxRatePct, 0, 45) / 100);
  const employerBenefitsValue = empHealth + annualGross * empMatchRate;
  const freelanceOverhead = Math.max(0, input.freelanceOverheadAnnual);
  const targetAnnualGrossRevenue =
    annualGross + employerHalfFica + employerBenefitsValue + freelanceOverhead;

  const flWorkWeeks = 52 - clamp(input.freelanceUnpaidWeeks, 0, 26);
  const billableRatio = 1 - clamp(input.freelanceNonBillablePct, 0, 60) / 100;
  const billableHoursPerYear = Math.max(1, hoursPerWeek * flWorkWeeks * billableRatio);
  const requiredBillableHourlyRate = targetAnnualGrossRevenue / billableHoursPerYear;
  const multiplierVsW2Hourly = hourlyWage > 0 ? requiredBillableHourlyRate / hourlyWage : 0;

  // ── 2026 Germany Minijob 603 EUR Cap Tracker ──────────────────────────────
  const minijobMaxMonthlyHours = hourlyWage > 0 ? DE_2026_MINIJOB_CAP_EUR / hourlyWage : 0;
  const minijobMaxWeeklyHours = minijobMaxMonthlyHours / (52 / 12);

  // ── Multi-Wage Reference Table ────────────────────────────────────────────
  const anchors = [13.9, 15, 20, 25, 30, 40, 50, 75];
  const uniqueWages = Array.from(
    new Set([...anchors, roundCents(hourlyWage)].filter((w) => w > 0))
  ).sort((a, b) => a - b);

  const wageMatrix: WageMatrixRow[] = uniqueWages.map((w) => ({
    hourlyWage: w,
    weekly40h: roundCents(w * 40),
    monthly12: roundCents((w * 40 * 52) / 12),
    annual52Weeks: roundCents(w * 40 * 52),
    annual48Weeks: roundCents(w * 40 * 48),
    annual35h52Weeks: roundCents(w * 35 * 52),
    isCurrent: Math.abs(w - hourlyWage) < 0.01,
  }));

  return {
    paidWeeksPerYear,
    regularHoursPerYear,
    overtimeHoursPerYear,
    totalPaidHoursPerYear,
    paidHoursPerMonthAvg,

    effectiveHourlyWithUplift,
    effective52WeekHourlyRate,
    overtimeHourlyRate,

    baseAnnualGross,
    overtimeAnnualGross,
    upliftAnnualGross,
    bonusAnnualGross: annualBonus,
    annualGross,
    annualGrossFull52Weeks,
    unpaidLeaveLossAnnual,
    unpaidLeaveLossPct,

    weeklyGross,
    dailyGross,
    biweeklyGross,
    semimonthlyGross,
    monthlyGross12,
    monthlyGross13,
    monthlyGross14,

    preTax401kAnnual,
    federalOrIncomeTaxAnnual,
    socialSecurityAnnual,
    medicareAnnual,
    stateTaxAnnual,
    totalTaxAnnual,
    annualNet,
    monthlyNet12,
    biweeklyNet,
    weeklyNet,
    hourlyNet,
    effectiveTaxRatePct,
    takeHomePct,

    minijobCapEur: DE_2026_MINIJOB_CAP_EUR,
    minijobMaxMonthlyHours,
    minijobMaxWeeklyHours,

    periodBreakdown,
    offerComparison: {
      hourlyTotalCompGross,
      salariedTotalCompGross,
      annualDiffGross,
      hourlyEquivalentOfSalaried,
      hourlyWins: annualDiffGross >= 0,
    },
    freelanceEquivalency: {
      requiredBillableHourlyRate,
      multiplierVsW2Hourly,
      billableHoursPerYear,
      employerFicaAndBenefitsValue: employerHalfFica + employerBenefitsValue,
      targetAnnualGrossRevenue,
    },
    wageMatrix,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Generates a UTF-8 BOM Excel-compatible CSV report covering hourly-to-salary
 * gross/net breakdown across all 9 cadences, W-2 vs. salaried offer & 1099 freelance rate,
 * and multi-wage reference table.
 */
export function buildHourlyToSalaryCsv(
  input: HourlyToSalaryInput,
  result: HourlyToSalaryResult,
  currencyCode: string
): string {
  const lines: string[] = [];
  const pushRow = (cols: Array<string | number>) => lines.push(cols.map(escapeCsvCell).join(','));

  pushRow([
    'NexusCalculator Hourly to Salary Report',
    currencyCode,
    `${input.hourlyWage}/hr`,
    `${input.hoursPerWeek} hrs/wk`,
    `${result.paidWeeksPerYear} paid wks/yr`,
  ]);
  pushRow([]);
  pushRow(['Pay Period', 'Gross Pay', 'Est. Net Pay', 'Periods / Year']);
  for (const row of result.periodBreakdown) {
    pushRow([row.id, row.gross.toFixed(2), row.net.toFixed(2), row.periodsPerYear.toFixed(0)]);
  }

  pushRow([]);
  pushRow(['Compensation & Tax Audit', 'Annual Amount']);
  pushRow(['Base Hourly Gross', result.baseAnnualGross.toFixed(2)]);
  pushRow(['Overtime Gross', result.overtimeAnnualGross.toFixed(2)]);
  pushRow(['Annual Bonus', result.bonusAnnualGross.toFixed(2)]);
  pushRow(['Unpaid Leave Impact', (-result.unpaidLeaveLossAnnual).toFixed(2)]);
  pushRow(['Pre-Tax 401(k)', (-result.preTax401kAnnual).toFixed(2)]);
  pushRow(['Total Taxes & Social Contrib.', (-result.totalTaxAnnual).toFixed(2)]);
  pushRow(['Annual Net Take-Home', result.annualNet.toFixed(2)]);
  pushRow(['Required 1099 / Freelance Hourly Rate', result.freelanceEquivalency.requiredBillableHourlyRate.toFixed(2)]);

  pushRow([]);
  pushRow(['Hourly Rate', 'Weekly (40h)', 'Monthly (12x)', 'Annual (52w)', 'Annual (48w)', 'Annual (35h/52w)']);
  for (const w of result.wageMatrix) {
    pushRow([
      w.hourlyWage.toFixed(2),
      w.weekly40h.toFixed(2),
      w.monthly12.toFixed(2),
      w.annual52Weeks.toFixed(2),
      w.annual48Weeks.toFixed(2),
      w.annual35h52Weeks.toFixed(2),
    ]);
  }

  return '\uFEFF' + lines.join('\r\n');
}
