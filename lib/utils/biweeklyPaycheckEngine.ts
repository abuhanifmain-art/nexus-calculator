export type BiweeklyInputMode = 'salaried' | 'hourlyOvertime';
export type PayInputPeriod = 'annually' | 'biweekly' | 'semimonthly' | 'monthly' | 'weekly' | 'hourly';
export type TaxModelMode = 'us2026' | 'custom';
export type UsFilingStatus = 'single' | 'marriedJoint' | 'headOfHousehold';
export type BiweeklyCurrency = 'USD' | 'EUR' | 'CAD' | 'GBP' | 'CHF';

export interface BiweeklyPaycheckInput {
  inputMode: BiweeklyInputMode;
  amount: number;
  inputPeriod: PayInputPeriod;
  payPeriodsPerYear: 26 | 27;
  hoursPerWeek: number;
  daysPerWeek: number;
  unpaidWeeks: number;

  // Hourly FLSA Week 1 / Week 2 split-week overtime mode
  hourlyRate: number;
  week1Hours: number;
  week2Hours: number;
  overtimeThreshold: number;
  overtimeMultiplier: number;

  // Tax & Deductions
  taxMode: TaxModelMode;
  filingStatus: UsFilingStatus;
  stateTaxRatePct: number;
  customIncomeTaxRatePct: number;
  customSocialTaxRatePct: number;

  // Pre-tax & Post-tax deductions
  preTax401kPct: number;
  age50Plus: boolean;
  preTaxHealthPerCheck: number;
  benefitsDeducted24Times: boolean;
  postTaxPerCheck: number;

  // 2026 3-Paycheck Calendar Finder
  firstPaydayIso: string; // e.g. '2026-01-02'
}

export interface FrequencyComparisonRow {
  id: 'weekly' | 'biweekly' | 'biweekly27' | 'semimonthly' | 'austria14' | 'monthly';
  periodsPerYear: number;
  grossPerCheck: number;
  netPerCheck: number;
  typicalMonthlyGross: number;
  typicalMonthlyNet: number;
  extraCheckMonths: number;
  diffVsBiweeklyPct: number;
}

export interface MonthlyCalendarRow {
  monthIndex: number; // 0..11
  paydays: string[]; // 'YYYY-MM-DD'
  paycheckCount: number;
  isThreePaycheckMonth: boolean;
  grossTotal: number;
  netTotal: number;
  deltaVsAverageNet: number;
}

export interface FlsaOvertimeBreakdown {
  week1RegularHours: number;
  week1OvertimeHours: number;
  week1Gross: number;
  week2RegularHours: number;
  week2OvertimeHours: number;
  week2Gross: number;
  totalHours: number;
  correctBiweeklyGross: number;
  improperAveragedGross: number;
  flsaProtectionDelta: number;
  hasAveragingDiscrepancy: boolean;
}

export interface RetirementCapTracker {
  annualCap: number;
  annualContribution: number;
  perCheckContribution: number;
  remainingRoom: number;
  exceedsCap: boolean;
  perCheckToMax26: number;
  perCheckToMax27: number;
  utilizationPct: number;
}

export interface BiweeklyPaycheckResult {
  // Core Paycheck Figures (per biweekly period)
  grossBiweekly: number;
  netBiweekly: number;
  thirdCheckNetBiweekly: number; // higher when benefitsDeducted24Times is ON
  effectiveTotalTaxRatePct: number;
  takeHomePct: number;

  // Per-Check Deduction Breakdown
  preTax401kPerCheck: number;
  preTaxHealthPerCheck: number;
  federalOrIncomeTaxPerCheck: number;
  socialSecurityOrSocialPerCheck: number;
  medicarePerCheck: number;
  stateTaxPerCheck: number;
  postTaxPerCheck: number;
  totalDeductionsPerCheck: number;

  // Annualized & Period Equivalents
  grossAnnual: number;
  netAnnual: number;
  grossMonthlyAverage: number;
  netMonthlyAverage: number;
  grossTwoCheckMonth: number;
  netTwoCheckMonth: number;
  grossThreeCheckMonth: number;
  netThreeCheckMonth: number;
  monthlyGapGross: number;
  monthlyGapNet: number;
  annualThirdCheckBonusNet: number;
  grossWeekly: number;
  grossDaily: number;
  effectiveHourlyRate: number;
  marginalFederalRatePct: number;
  standardDeductionUsed: number;

  // Specialized Modules
  flsaOvertime: FlsaOvertimeBreakdown | null;
  retirement401k: RetirementCapTracker;
  frequencyComparison: FrequencyComparisonRow[];

  // 2026 Calendar & 3-Paycheck Months
  calendarYear: number;
  calendarTotalPaychecks: number;
  is27PaycheckCalendarYear: boolean;
  threePaycheckMonthIndices: number[];
  monthlyCalendar: MonthlyCalendarRow[];
}

// ── Official 2026 IRS Federal Income Tax Parameters (Rev. Proc. 2025-32) ────
export const IRS_2026_401K_CAP = 24500;
export const IRS_2026_401K_CATCHUP_50 = 8000; // Total $32,500 age 50+
export const IRS_2026_SS_WAGE_BASE = 184500;
export const IRS_2026_SS_RATE = 0.062;
export const IRS_2026_MEDICARE_RATE = 0.0145;
export const IRS_2026_ADDL_MEDICARE_RATE = 0.009;

export const IRS_2026_STD_DEDUCTION: Record<UsFilingStatus, number> = {
  single: 16100,
  marriedJoint: 32200,
  headOfHousehold: 24150,
};

export const IRS_2026_ADDL_MEDICARE_THRESHOLD: Record<UsFilingStatus, number> = {
  single: 200000,
  marriedJoint: 250000,
  headOfHousehold: 200000,
};

interface TaxBracket {
  upTo: number;
  rate: number;
}

export const IRS_2026_BRACKETS: Record<UsFilingStatus, TaxBracket[]> = {
  single: [
    { upTo: 12400, rate: 0.10 },
    { upTo: 50400, rate: 0.12 },
    { upTo: 105700, rate: 0.22 },
    { upTo: 201775, rate: 0.24 },
    { upTo: 256225, rate: 0.32 },
    { upTo: 640600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  marriedJoint: [
    { upTo: 24800, rate: 0.10 },
    { upTo: 100800, rate: 0.12 },
    { upTo: 211400, rate: 0.22 },
    { upTo: 403550, rate: 0.24 },
    { upTo: 512450, rate: 0.32 },
    { upTo: 768700, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  headOfHousehold: [
    { upTo: 17700, rate: 0.10 },
    { upTo: 67450, rate: 0.12 },
    { upTo: 105700, rate: 0.22 },
    { upTo: 201750, rate: 0.24 },
    { upTo: 256200, rate: 0.32 },
    { upTo: 640600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
};

export interface BiweeklyPresetConfig {
  id: 'us72kSingle' | 'usHourlyOt' | 'us110kFamily' | 'es58500' | 'fr65kQuebec' | 'de65kEur';
  currency: BiweeklyCurrency;
  input: BiweeklyPaycheckInput;
}

export const BIWEEKLY_PRESETS: Record<BiweeklyPresetConfig['id'], BiweeklyPresetConfig> = {
  us72kSingle: {
    id: 'us72kSingle',
    currency: 'USD',
    input: {
      inputMode: 'salaried',
      amount: 72000,
      inputPeriod: 'annually',
      payPeriodsPerYear: 26,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      hourlyRate: 28,
      week1Hours: 44,
      week2Hours: 38,
      overtimeThreshold: 40,
      overtimeMultiplier: 1.5,
      taxMode: 'us2026',
      filingStatus: 'single',
      stateTaxRatePct: 0,
      customIncomeTaxRatePct: 12,
      customSocialTaxRatePct: 7.65,
      preTax401kPct: 6,
      age50Plus: false,
      preTaxHealthPerCheck: 0,
      benefitsDeducted24Times: false,
      postTaxPerCheck: 0,
      firstPaydayIso: '2026-01-02',
    },
  },
  usHourlyOt: {
    id: 'usHourlyOt',
    currency: 'USD',
    input: {
      inputMode: 'hourlyOvertime',
      amount: 58240,
      inputPeriod: 'hourly',
      payPeriodsPerYear: 26,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      hourlyRate: 28,
      week1Hours: 44,
      week2Hours: 38,
      overtimeThreshold: 40,
      overtimeMultiplier: 1.5,
      taxMode: 'us2026',
      filingStatus: 'single',
      stateTaxRatePct: 4.5,
      customIncomeTaxRatePct: 12,
      customSocialTaxRatePct: 7.65,
      preTax401kPct: 5,
      age50Plus: false,
      preTaxHealthPerCheck: 75,
      benefitsDeducted24Times: true,
      postTaxPerCheck: 0,
      firstPaydayIso: '2026-01-09',
    },
  },
  us110kFamily: {
    id: 'us110kFamily',
    currency: 'USD',
    input: {
      inputMode: 'salaried',
      amount: 110000,
      inputPeriod: 'annually',
      payPeriodsPerYear: 26,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      hourlyRate: 52.88,
      week1Hours: 40,
      week2Hours: 40,
      overtimeThreshold: 40,
      overtimeMultiplier: 1.5,
      taxMode: 'us2026',
      filingStatus: 'marriedJoint',
      stateTaxRatePct: 5,
      customIncomeTaxRatePct: 14,
      customSocialTaxRatePct: 7.65,
      preTax401kPct: 10,
      age50Plus: false,
      preTaxHealthPerCheck: 210,
      benefitsDeducted24Times: true,
      postTaxPerCheck: 0,
      firstPaydayIso: '2026-01-02',
    },
  },
  es58500: {
    id: 'es58500',
    currency: 'USD',
    input: {
      inputMode: 'salaried',
      amount: 58500,
      inputPeriod: 'annually',
      payPeriodsPerYear: 26,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      hourlyRate: 28.125,
      week1Hours: 40,
      week2Hours: 40,
      overtimeThreshold: 40,
      overtimeMultiplier: 1.5,
      taxMode: 'custom',
      filingStatus: 'single',
      stateTaxRatePct: 0,
      customIncomeTaxRatePct: 12,
      customSocialTaxRatePct: 7.65,
      preTax401kPct: 6,
      age50Plus: false,
      preTaxHealthPerCheck: 85,
      benefitsDeducted24Times: false,
      postTaxPerCheck: 0,
      firstPaydayIso: '2026-01-02',
    },
  },
  fr65kQuebec: {
    id: 'fr65kQuebec',
    currency: 'CAD',
    input: {
      inputMode: 'salaried',
      amount: 65000,
      inputPeriod: 'annually',
      payPeriodsPerYear: 26,
      hoursPerWeek: 37.5,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      hourlyRate: 33.33,
      week1Hours: 37.5,
      week2Hours: 37.5,
      overtimeThreshold: 40,
      overtimeMultiplier: 1.5,
      taxMode: 'custom',
      filingStatus: 'single',
      stateTaxRatePct: 0,
      customIncomeTaxRatePct: 18.5,
      customSocialTaxRatePct: 7.4,
      preTax401kPct: 4,
      age50Plus: false,
      preTaxHealthPerCheck: 45,
      benefitsDeducted24Times: false,
      postTaxPerCheck: 0,
      firstPaydayIso: '2026-01-02',
    },
  },
  de65kEur: {
    id: 'de65kEur',
    currency: 'EUR',
    input: {
      inputMode: 'salaried',
      amount: 65000,
      inputPeriod: 'annually',
      payPeriodsPerYear: 26,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      unpaidWeeks: 0,
      hourlyRate: 25,
      week1Hours: 44,
      week2Hours: 36,
      overtimeThreshold: 40,
      overtimeMultiplier: 1.5,
      taxMode: 'custom',
      filingStatus: 'single',
      stateTaxRatePct: 0,
      customIncomeTaxRatePct: 19,
      customSocialTaxRatePct: 20.5,
      preTax401kPct: 0,
      age50Plus: false,
      preTaxHealthPerCheck: 0,
      benefitsDeducted24Times: false,
      postTaxPerCheck: 0,
      firstPaydayIso: '2026-01-02',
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

export function computeUs2026FederalTax(
  taxableAnnualIncome: number,
  filingStatus: UsFilingStatus
): { annualTax: number; marginalRatePct: number } {
  const taxable = Math.max(0, taxableAnnualIncome);
  const brackets = IRS_2026_BRACKETS[filingStatus] ?? IRS_2026_BRACKETS.single;
  let prev = 0;
  let tax = 0;
  let marginal = brackets[0].rate * 100;

  for (const b of brackets) {
    if (taxable > prev) {
      const slice = Math.min(taxable, b.upTo) - prev;
      tax += slice * b.rate;
      marginal = b.rate * 100;
      prev = b.upTo;
    } else {
      break;
    }
  }
  return { annualTax: tax, marginalRatePct: taxable <= 0 ? 0 : marginal };
}

function parseIsoUtc(iso: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return { year: 2026, month: 1, day: 2 };
  const year = clamp(Number(match[1]), 2020, 2035);
  const month = clamp(Number(match[2]), 1, 12);
  const day = clamp(Number(match[3]), 1, 31);
  return { year, month, day };
}

function formatIsoUtc(ms: number): string {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildBiweeklyPaydayCalendar(firstPaydayIso: string): {
  year: number;
  totalPaychecks: number;
  paydaysByMonth: string[][];
} {
  const { year, month, day } = parseIsoUtc(firstPaydayIso);
  const DAY_MS = 86400000;
  const STEP_MS = 14 * DAY_MS;

  const yearStartMs = Date.UTC(year, 0, 1);
  const yearEndMs = Date.UTC(year, 11, 31);
  let anchorMs = Date.UTC(year, month - 1, day);

  // Rewind to the earliest payday inside the target calendar year
  while (anchorMs - STEP_MS >= yearStartMs) {
    anchorMs -= STEP_MS;
  }
  while (anchorMs < yearStartMs) {
    anchorMs += STEP_MS;
  }

  const paydaysByMonth: string[][] = Array.from({ length: 12 }, () => []);
  let totalPaychecks = 0;

  for (let cur = anchorMs; cur <= yearEndMs; cur += STEP_MS) {
    const d = new Date(cur);
    if (d.getUTCFullYear() === year) {
      paydaysByMonth[d.getUTCMonth()].push(formatIsoUtc(cur));
      totalPaychecks++;
    }
  }

  return { year, totalPaychecks, paydaysByMonth };
}

interface PaycheckTaxOutput {
  preTax401k: number;
  preTaxHealth: number;
  federalOrIncomeTax: number;
  socialTax: number;
  medicareTax: number;
  stateTax: number;
  postTax: number;
  totalDeductions: number;
  netPay: number;
  marginalFederalRatePct: number;
  standardDeductionUsed: number;
}

function computeSingleCheckTaxes(params: {
  grossPerCheck: number;
  periodsPerYear: number;
  taxMode: TaxModelMode;
  filingStatus: UsFilingStatus;
  stateTaxRatePct: number;
  customIncomeTaxRatePct: number;
  customSocialTaxRatePct: number;
  preTax401kPct: number;
  annual401kCap: number;
  preTaxHealthPerCheck: number;
  benefitDeductionPeriodsPerYear: number;
  postTaxPerCheck: number;
  skipHealthOnThisCheck?: boolean;
}): PaycheckTaxOutput {
  const gross = Math.max(0, params.grossPerCheck);
  const periods = Math.max(1, params.periodsPerYear);

  const raw401kPerCheck = gross * (clamp(params.preTax401kPct, 0, 100) / 100);
  const max401kPerCheck = params.annual401kCap / periods;
  const preTax401k = roundCents(Math.min(raw401kPerCheck, max401kPerCheck, gross));

  const healthPerCheck = params.skipHealthOnThisCheck
    ? 0
    : roundCents(Math.min(Math.max(0, params.preTaxHealthPerCheck), Math.max(0, gross - preTax401k)));

  const postTax = roundCents(Math.max(0, params.postTaxPerCheck));

  // Annualized figures for progressive U.S. 2026 brackets
  const annualGross = gross * periods;
  const annual401k = Math.min(raw401kPerCheck * periods, params.annual401kCap, annualGross);
  const annualHealth = Math.min(
    Math.max(0, params.preTaxHealthPerCheck) * params.benefitDeductionPeriodsPerYear,
    Math.max(0, annualGross - annual401k)
  );

  let federalOrIncomeTax = 0;
  let socialTax = 0;
  let medicareTax = 0;
  let stateTax = 0;
  let marginalFederalRatePct = 0;
  let standardDeductionUsed = 0;

  if (params.taxMode === 'us2026') {
    standardDeductionUsed = IRS_2026_STD_DEDUCTION[params.filingStatus] ?? IRS_2026_STD_DEDUCTION.single;
    const annualFedTaxable = Math.max(0, annualGross - annual401k - annualHealth - standardDeductionUsed);
    const fedRes = computeUs2026FederalTax(annualFedTaxable, params.filingStatus);
    federalOrIncomeTax = roundCents(fedRes.annualTax / periods);
    marginalFederalRatePct = fedRes.marginalRatePct;

    // FICA applies to gross minus Sec. 125 pre-tax health/HSA (traditional 401(k) is still FICA-taxable)
    const annualFicaWages = Math.max(0, annualGross - annualHealth);
    const annualSsTax = Math.min(annualFicaWages, IRS_2026_SS_WAGE_BASE) * IRS_2026_SS_RATE;
    const addlMedThreshold =
      IRS_2026_ADDL_MEDICARE_THRESHOLD[params.filingStatus] ?? IRS_2026_ADDL_MEDICARE_THRESHOLD.single;
    const annualMedicareTax =
      annualFicaWages * IRS_2026_MEDICARE_RATE +
      Math.max(0, annualFicaWages - addlMedThreshold) * IRS_2026_ADDL_MEDICARE_RATE;

    socialTax = roundCents(annualSsTax / periods);
    medicareTax = roundCents(annualMedicareTax / periods);

    const checkIncomeTaxBase = Math.max(0, gross - preTax401k - healthPerCheck);
    stateTax = roundCents(checkIncomeTaxBase * (clamp(params.stateTaxRatePct, 0, 25) / 100));
  } else {
    // Custom / International effective payroll tax mode
    const checkIncomeTaxBase = Math.max(0, gross - preTax401k - healthPerCheck);
    const checkSocialBase = Math.max(0, gross - healthPerCheck);
    const incRate = clamp(params.customIncomeTaxRatePct, 0, 65);
    const socRate = clamp(params.customSocialTaxRatePct, 0, 45);
    federalOrIncomeTax = roundCents(checkIncomeTaxBase * (incRate / 100));
    socialTax = roundCents(checkSocialBase * (socRate / 100));
    medicareTax = 0;
    stateTax = roundCents(checkIncomeTaxBase * (clamp(params.stateTaxRatePct, 0, 25) / 100));
    marginalFederalRatePct = incRate;
  }

  const totalDeductions = roundCents(
    preTax401k + healthPerCheck + federalOrIncomeTax + socialTax + medicareTax + stateTax + postTax
  );
  const netPay = roundCents(Math.max(0, gross - totalDeductions));

  return {
    preTax401k,
    preTaxHealth: healthPerCheck,
    federalOrIncomeTax,
    socialTax,
    medicareTax,
    stateTax,
    postTax,
    totalDeductions,
    netPay,
    marginalFederalRatePct,
    standardDeductionUsed,
  };
}

export function calculateBiweeklyPaycheck(input: BiweeklyPaycheckInput): BiweeklyPaycheckResult {
  const periodsPerYear: 26 | 27 = input.payPeriodsPerYear === 27 ? 27 : 26;
  const hoursPerWeek = clamp(input.hoursPerWeek, 1, 100);
  const daysPerWeek = clamp(input.daysPerWeek, 1, 7);
  const unpaidWeeks = clamp(input.unpaidWeeks, 0, 51);
  const paidWeeksFactor = (52 - unpaidWeeks) / 52;

  let grossBiweekly = 0;
  let grossAnnual = 0;
  let effectiveHourlyRate = 0;
  let flsaOvertime: FlsaOvertimeBreakdown | null = null;

  if (input.inputMode === 'hourlyOvertime') {
    const rate = Math.max(0, Number.isFinite(input.hourlyRate) ? input.hourlyRate : 0);
    const w1 = clamp(input.week1Hours, 0, 120);
    const w2 = clamp(input.week2Hours, 0, 120);
    const otThreshold = clamp(input.overtimeThreshold, 1, 80);
    const otMult = clamp(input.overtimeMultiplier, 1, 3);

    const w1Reg = Math.min(w1, otThreshold);
    const w1Ot = Math.max(0, w1 - otThreshold);
    const w1Gross = roundCents(w1Reg * rate + w1Ot * rate * otMult);

    const w2Reg = Math.min(w2, otThreshold);
    const w2Ot = Math.max(0, w2 - otThreshold);
    const w2Gross = roundCents(w2Reg * rate + w2Ot * rate * otMult);

    const totalHours = w1 + w2;
    const correctBiweeklyGross = roundCents(w1Gross + w2Gross);

    // Improper 2-week averaged calculation (illegal under U.S. FLSA for non-exempt hourly workers)
    const twoWeekThreshold = otThreshold * 2;
    const avgReg = Math.min(totalHours, twoWeekThreshold);
    const avgOt = Math.max(0, totalHours - twoWeekThreshold);
    const improperAveragedGross = roundCents(avgReg * rate + avgOt * rate * otMult);
    const flsaProtectionDelta = roundCents(Math.max(0, correctBiweeklyGross - improperAveragedGross));

    flsaOvertime = {
      week1RegularHours: w1Reg,
      week1OvertimeHours: w1Ot,
      week1Gross: w1Gross,
      week2RegularHours: w2Reg,
      week2OvertimeHours: w2Ot,
      week2Gross: w2Gross,
      totalHours,
      correctBiweeklyGross,
      improperAveragedGross,
      flsaProtectionDelta,
      hasAveragingDiscrepancy: flsaProtectionDelta > 0.005,
    };

    grossBiweekly = correctBiweeklyGross;
    grossAnnual = roundCents(grossBiweekly * periodsPerYear * paidWeeksFactor);
    effectiveHourlyRate = rate;
  } else {
    const amt = Math.max(0, Number.isFinite(input.amount) ? input.amount : 0);
    const fullYearWorkingWeeks = 52;
    let baselineAnnual = 0;

    switch (input.inputPeriod) {
      case 'hourly':
        baselineAnnual = amt * hoursPerWeek * fullYearWorkingWeeks;
        break;
      case 'weekly':
        baselineAnnual = amt * fullYearWorkingWeeks;
        break;
      case 'biweekly':
        baselineAnnual = amt * periodsPerYear;
        break;
      case 'semimonthly':
        baselineAnnual = amt * 24;
        break;
      case 'monthly':
        baselineAnnual = amt * 12;
        break;
      case 'annually':
      default:
        baselineAnnual = amt;
        break;
    }

    // Properly reduce annual earnings when unpaid leave is taken (never inflate per-check pay!)
    grossAnnual = roundCents(baselineAnnual * paidWeeksFactor);
    grossBiweekly = roundCents(baselineAnnual / periodsPerYear);
    effectiveHourlyRate = hoursPerWeek > 0 ? roundCents(baselineAnnual / (fullYearWorkingWeeks * hoursPerWeek)) : 0;
  }

  const annual401kCap = IRS_2026_401K_CAP + (input.age50Plus ? IRS_2026_401K_CATCHUP_50 : 0);
  const benefitPeriods = input.benefitsDeducted24Times ? 24 : periodsPerYear;

  const normalStub = computeSingleCheckTaxes({
    grossPerCheck: grossBiweekly,
    periodsPerYear,
    taxMode: input.taxMode,
    filingStatus: input.filingStatus,
    stateTaxRatePct: input.stateTaxRatePct,
    customIncomeTaxRatePct: input.customIncomeTaxRatePct,
    customSocialTaxRatePct: input.customSocialTaxRatePct,
    preTax401kPct: input.preTax401kPct,
    annual401kCap,
    preTaxHealthPerCheck: input.preTaxHealthPerCheck,
    benefitDeductionPeriodsPerYear: benefitPeriods,
    postTaxPerCheck: input.postTaxPerCheck,
    skipHealthOnThisCheck: false,
  });

  const thirdCheckStub = input.benefitsDeducted24Times
    ? computeSingleCheckTaxes({
        grossPerCheck: grossBiweekly,
        periodsPerYear,
        taxMode: input.taxMode,
        filingStatus: input.filingStatus,
        stateTaxRatePct: input.stateTaxRatePct,
        customIncomeTaxRatePct: input.customIncomeTaxRatePct,
        customSocialTaxRatePct: input.customSocialTaxRatePct,
        preTax401kPct: input.preTax401kPct,
        annual401kCap,
        preTaxHealthPerCheck: input.preTaxHealthPerCheck,
        benefitDeductionPeriodsPerYear: benefitPeriods,
        postTaxPerCheck: input.postTaxPerCheck,
        skipHealthOnThisCheck: true,
      })
    : normalStub;

  // Build 2026 12-month calendar & 3-paycheck month detector
  const cal = buildBiweeklyPaydayCalendar(input.firstPaydayIso);
  const threePaycheckMonthIndices: number[] = [];

  // Annual net accounting for paid weeks + 24-deduction benefit-free third checks
  const extraBenefitFreeChecks = input.benefitsDeducted24Times ? Math.max(0, periodsPerYear - 24) : 0;
  const standardNetChecks = Math.max(0, periodsPerYear - extraBenefitFreeChecks);
  const fullYearNetBeforeUnpaid =
    standardNetChecks * normalStub.netPay + extraBenefitFreeChecks * thirdCheckStub.netPay;
  const netAnnual = roundCents(fullYearNetBeforeUnpaid * paidWeeksFactor);

  const grossMonthlyAverage = roundCents(grossAnnual / 12);
  const netMonthlyAverage = roundCents(netAnnual / 12);

  const grossTwoCheckMonth = roundCents(grossBiweekly * 2);
  const netTwoCheckMonth = roundCents(normalStub.netPay * 2);
  const grossThreeCheckMonth = roundCents(grossBiweekly * 3);
  const netThreeCheckMonth = roundCents(normalStub.netPay * 2 + thirdCheckStub.netPay);

  const monthlyGapGross = roundCents(grossMonthlyAverage - grossTwoCheckMonth);
  const monthlyGapNet = roundCents(netMonthlyAverage - netTwoCheckMonth);

  const monthlyCalendar: MonthlyCalendarRow[] = cal.paydaysByMonth.map((paydays, monthIndex) => {
    const count = paydays.length;
    const isThree = count >= 3;
    if (isThree) threePaycheckMonthIndices.push(monthIndex);

    const grossTotal = roundCents(grossBiweekly * count);
    const netTotal = isThree
      ? roundCents(normalStub.netPay * 2 + thirdCheckStub.netPay * (count - 2))
      : roundCents(normalStub.netPay * count);

    return {
      monthIndex,
      paydays,
      paycheckCount: count,
      isThreePaycheckMonth: isThree,
      grossTotal,
      netTotal,
      deltaVsAverageNet: roundCents(netTotal - netMonthlyAverage),
    };
  });

  const annualThirdCheckBonusNet = roundCents(
    threePaycheckMonthIndices.length * thirdCheckStub.netPay
  );

  // 401(k) 2026 Cap Tracker
  const rawAnnual401k = grossBiweekly * (clamp(input.preTax401kPct, 0, 100) / 100) * periodsPerYear;
  const cappedAnnual401k = roundCents(Math.min(rawAnnual401k, annual401kCap));
  const retirement401k: RetirementCapTracker = {
    annualCap: annual401kCap,
    annualContribution: cappedAnnual401k,
    perCheckContribution: normalStub.preTax401k,
    remainingRoom: roundCents(Math.max(0, annual401kCap - cappedAnnual401k)),
    exceedsCap: rawAnnual401k > annual401kCap + 0.01,
    perCheckToMax26: roundCents(annual401kCap / 26),
    perCheckToMax27: roundCents(annual401kCap / 27),
    utilizationPct: annual401kCap > 0 ? Math.min(100, (cappedAnnual401k / annual401kCap) * 100) : 0,
  };

  // Multi-frequency comparison matrix (Weekly 52, Biweekly 26, Biweekly 27, Semimonthly 24, Austria 14, Monthly 12)
  const freqDefs: Array<{
    id: FrequencyComparisonRow['id'];
    periods: number;
    typicalChecksPerMonth: number;
    extraMonths: number;
  }> = [
    { id: 'weekly', periods: 52, typicalChecksPerMonth: 4, extraMonths: 4 },
    { id: 'biweekly', periods: 26, typicalChecksPerMonth: 2, extraMonths: 2 },
    { id: 'biweekly27', periods: 27, typicalChecksPerMonth: 2, extraMonths: 3 },
    { id: 'semimonthly', periods: 24, typicalChecksPerMonth: 2, extraMonths: 0 },
    { id: 'austria14', periods: 14, typicalChecksPerMonth: 1, extraMonths: 2 },
    { id: 'monthly', periods: 12, typicalChecksPerMonth: 1, extraMonths: 0 },
  ];

  const baseBiweekly26Gross = grossAnnual > 0 ? grossAnnual / 26 : 0;
  const frequencyComparison: FrequencyComparisonRow[] = freqDefs.map((f) => {
    const gCheck = roundCents(grossAnnual / f.periods);
    const nCheck = roundCents(netAnnual / f.periods);
    const diffPct = baseBiweekly26Gross > 0 ? ((gCheck - baseBiweekly26Gross) / baseBiweekly26Gross) * 100 : 0;
    return {
      id: f.id,
      periodsPerYear: f.periods,
      grossPerCheck: gCheck,
      netPerCheck: nCheck,
      typicalMonthlyGross: roundCents(gCheck * f.typicalChecksPerMonth),
      typicalMonthlyNet: roundCents(nCheck * f.typicalChecksPerMonth),
      extraCheckMonths: f.extraMonths,
      diffVsBiweeklyPct: diffPct,
    };
  });

  const taxSumPerCheck =
    normalStub.federalOrIncomeTax +
    normalStub.socialTax +
    normalStub.medicareTax +
    normalStub.stateTax;
  const effectiveTotalTaxRatePct = grossBiweekly > 0 ? (taxSumPerCheck / grossBiweekly) * 100 : 0;
  const takeHomePct = grossBiweekly > 0 ? (normalStub.netPay / grossBiweekly) * 100 : 0;

  return {
    grossBiweekly,
    netBiweekly: normalStub.netPay,
    thirdCheckNetBiweekly: thirdCheckStub.netPay,
    effectiveTotalTaxRatePct,
    takeHomePct,

    preTax401kPerCheck: normalStub.preTax401k,
    preTaxHealthPerCheck: normalStub.preTaxHealth,
    federalOrIncomeTaxPerCheck: normalStub.federalOrIncomeTax,
    socialSecurityOrSocialPerCheck: normalStub.socialTax,
    medicarePerCheck: normalStub.medicareTax,
    stateTaxPerCheck: normalStub.stateTax,
    postTaxPerCheck: normalStub.postTax,
    totalDeductionsPerCheck: normalStub.totalDeductions,

    grossAnnual,
    netAnnual,
    grossMonthlyAverage,
    netMonthlyAverage,
    grossTwoCheckMonth,
    netTwoCheckMonth,
    grossThreeCheckMonth,
    netThreeCheckMonth,
    monthlyGapGross,
    monthlyGapNet,
    annualThirdCheckBonusNet,
    grossWeekly: roundCents(grossBiweekly / 2),
    grossDaily: roundCents(grossBiweekly / (2 * daysPerWeek)),
    effectiveHourlyRate,
    marginalFederalRatePct: normalStub.marginalFederalRatePct,
    standardDeductionUsed: normalStub.standardDeductionUsed,

    flsaOvertime,
    retirement401k,
    frequencyComparison,

    calendarYear: cal.year,
    calendarTotalPaychecks: cal.totalPaychecks,
    is27PaycheckCalendarYear: cal.totalPaychecks >= 27,
    threePaycheckMonthIndices,
    monthlyCalendar,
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
 * Generates a UTF-8 BOM Excel-compatible CSV export of the biweekly paystub breakdown,
 * 6-frequency comparison matrix, 2026 401(k) cap tracker, and 12-month payday calendar.
 */
export function buildBiweeklyCsv(
  input: BiweeklyPaycheckInput,
  result: BiweeklyPaycheckResult,
  currencyCode: string,
  monthNames: string[]
): string {
  const lines: string[] = [];
  const pushRow = (cols: Array<string | number>) => lines.push(cols.map(escapeCsvCell).join(','));

  pushRow([
    'NexusCalculator Biweekly Paycheck Report',
    currencyCode,
    `${input.payPeriodsPerYear} Pay Periods/Year`,
    `Calendar ${result.calendarYear}`,
  ]);
  pushRow([]);
  pushRow(['Paystub Line Item', 'Per Biweekly Check', 'Annualized']);
  pushRow(['Gross Pay', result.grossBiweekly.toFixed(2), result.grossAnnual.toFixed(2)]);
  pushRow([
    'Pre-Tax 401(k) / Retirement',
    (-result.preTax401kPerCheck).toFixed(2),
    (-result.retirement401k.annualContribution).toFixed(2),
  ]);
  pushRow([
    'Pre-Tax Health / HSA',
    (-result.preTaxHealthPerCheck).toFixed(2),
    (-(result.preTaxHealthPerCheck * (input.benefitsDeducted24Times ? 24 : input.payPeriodsPerYear))).toFixed(2),
  ]);
  pushRow([
    'Federal / Income Tax',
    (-result.federalOrIncomeTaxPerCheck).toFixed(2),
    (-(result.federalOrIncomeTaxPerCheck * input.payPeriodsPerYear)).toFixed(2),
  ]);
  pushRow([
    'Social Security / Social Contrib.',
    (-result.socialSecurityOrSocialPerCheck).toFixed(2),
    (-(result.socialSecurityOrSocialPerCheck * input.payPeriodsPerYear)).toFixed(2),
  ]);
  pushRow([
    'Medicare Tax',
    (-result.medicarePerCheck).toFixed(2),
    (-(result.medicarePerCheck * input.payPeriodsPerYear)).toFixed(2),
  ]);
  pushRow([
    'State / Local Tax',
    (-result.stateTaxPerCheck).toFixed(2),
    (-(result.stateTaxPerCheck * input.payPeriodsPerYear)).toFixed(2),
  ]);
  pushRow([
    'Post-Tax Deductions',
    (-result.postTaxPerCheck).toFixed(2),
    (-(result.postTaxPerCheck * input.payPeriodsPerYear)).toFixed(2),
  ]);
  pushRow(['Net Take-Home Pay', result.netBiweekly.toFixed(2), result.netAnnual.toFixed(2)]);
  pushRow(['3rd-Paycheck Net (Bonus Month)', result.thirdCheckNetBiweekly.toFixed(2), result.annualThirdCheckBonusNet.toFixed(2)]);

  pushRow([]);
  pushRow(['Pay Frequency', 'Checks/Year', 'Gross/Check', 'Net/Check', 'Typical Monthly Net', 'Extra-Check Months']);
  for (const row of result.frequencyComparison) {
    pushRow([
      row.id,
      row.periodsPerYear,
      row.grossPerCheck.toFixed(2),
      row.netPerCheck.toFixed(2),
      row.typicalMonthlyNet.toFixed(2),
      row.extraCheckMonths,
    ]);
  }

  pushRow([]);
  pushRow(['Month', 'Paychecks', 'Payday Dates', 'Monthly Gross', 'Monthly Net', 'Bonus 3-Check Month']);
  for (const m of result.monthlyCalendar) {
    pushRow([
      monthNames[m.monthIndex] ?? `Month ${m.monthIndex + 1}`,
      m.paycheckCount,
      m.paydays.join(' | '),
      m.grossTotal.toFixed(2),
      m.netTotal.toFixed(2),
      m.isThreePaycheckMonth ? 'YES (3 Checks)' : 'No',
    ]);
  }

  return '\uFEFF' + lines.join('\r\n');
}
