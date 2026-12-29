/**
 * Pure TypeScript 2026 Salary-to-Hourly, PTO Adjustment, Unpaid Overtime Erosion & Total Comp Engine.
 * Zero DOM / zero React dependencies.
 */

export type SalaryCurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';
export type SalaryToHourlyTab = 'breakdown' | 'overtime' | 'totalcomp' | 'table';
export type SalaryToHourlyPresetId =
  | 'us_salaried'
  | 'us_exempt_ot'
  | 'fr_cadre_35h'
  | 'de_tarif_385h';

export const SALARY_CURRENCIES: Record<
  SalaryCurrencyCode,
  { code: SalaryCurrencyCode; symbol: string }
> = {
  USD: { code: 'USD', symbol: '$' },
  EUR: { code: 'EUR', symbol: '€' },
  GBP: { code: 'GBP', symbol: '£' },
  CAD: { code: 'CAD', symbol: 'C$' },
  CHF: { code: 'CHF', symbol: 'CHF ' },
};

export interface SalaryToHourlyInput {
  currency: SalaryCurrencyCode;
  annualSalary: number;
  contractHoursPerWeek: number;
  actualHoursPerWeek: number;
  daysPerWeek: number;
  paidVacationDays: number;
  paidHolidays: number;
  unpaidWeeksOff: number;
  dailyCommuteMinutes: number;
  effectiveTaxRatePct: number;
  annualBonus: number;
  employerMatchPct: number;
  employerBenefitsAnnual: number;
}

export interface SalaryPresetConfig {
  id: SalaryToHourlyPresetId;
  input: SalaryToHourlyInput;
}

export const SALARY_TO_HOURLY_PRESETS: Record<
  SalaryToHourlyPresetId,
  SalaryPresetConfig
> = {
  us_salaried: {
    id: 'us_salaried',
    input: {
      currency: 'USD',
      annualSalary: 65000,
      contractHoursPerWeek: 40,
      actualHoursPerWeek: 40,
      daysPerWeek: 5,
      paidVacationDays: 15,
      paidHolidays: 10,
      unpaidWeeksOff: 0,
      dailyCommuteMinutes: 40,
      effectiveTaxRatePct: 24,
      annualBonus: 4000,
      employerMatchPct: 4,
      employerBenefitsAnnual: 6500,
    },
  },
  us_exempt_ot: {
    id: 'us_exempt_ot',
    input: {
      currency: 'USD',
      annualSalary: 95000,
      contractHoursPerWeek: 40,
      actualHoursPerWeek: 50,
      daysPerWeek: 5,
      paidVacationDays: 15,
      paidHolidays: 10,
      unpaidWeeksOff: 0,
      dailyCommuteMinutes: 60,
      effectiveTaxRatePct: 28,
      annualBonus: 8000,
      employerMatchPct: 5,
      employerBenefitsAnnual: 7200,
    },
  },
  fr_cadre_35h: {
    id: 'fr_cadre_35h',
    input: {
      currency: 'EUR',
      annualSalary: 52000,
      contractHoursPerWeek: 35,
      actualHoursPerWeek: 41,
      daysPerWeek: 5,
      paidVacationDays: 35, // 25 CP + 10 RTT
      paidHolidays: 11,
      unpaidWeeksOff: 0,
      dailyCommuteMinutes: 50,
      effectiveTaxRatePct: 30,
      annualBonus: 3000,
      employerMatchPct: 0,
      employerBenefitsAnnual: 2400,
    },
  },
  de_tarif_385h: {
    id: 'de_tarif_385h',
    input: {
      currency: 'EUR',
      annualSalary: 62000,
      contractHoursPerWeek: 38.5,
      actualHoursPerWeek: 40,
      daysPerWeek: 5,
      paidVacationDays: 30,
      paidHolidays: 10,
      unpaidWeeksOff: 0,
      dailyCommuteMinutes: 45,
      effectiveTaxRatePct: 38,
      annualBonus: 5000,
      employerMatchPct: 0,
      employerBenefitsAnnual: 1800,
    },
  },
};

export interface WorkweekCurvePoint {
  hoursPerWeek: number;
  annualWorkedHours: number;
  hourly52Week: number;
  hourlyWorked: number;
  netWorkedHourly: number;
  pctVsNominal: number;
}

export interface SalaryReferenceRow {
  annualSalary: number;
  hourly40h: number;
  hourly385h: number;
  hourly35h: number;
  hourlyAtActualSchedule: number;
  biweeklyGross: number;
  monthlyGross: number;
  netNominalHourly: number;
}

export interface PeriodPayRow {
  id: 'hourly_nominal' | 'hourly_worked' | 'daily' | 'weekly' | 'biweekly' | 'semimonthly' | 'monthly' | 'annual';
  gross: number;
  net: number;
}

export interface SalaryToHourlyResult {
  // Core hourly figures
  nominalHourly: number;
  ptoAdjustedHourly: number;
  actualWorkedHourly: number;
  commuteDilutedHourly: number;
  netNominalHourly: number;
  netWorkedHourly: number;
  netEffectiveHourly: number; // After-tax per work+commute hour

  // Hours & time audit
  nominalAnnualHours: number;
  paidWeeks: number;
  paidOffDays: number;
  paidOffHours: number;
  workingWeeks: number;
  workingDays: number;
  contractWorkedHours: number;
  actualWorkedAnnualHours: number;
  annualCommuteHours: number;
  totalCommittedAnnualHours: number;

  // Pay adjustments & overtime erosion
  unpaidLeaveReduction: number;
  actualAnnualBasePay: number;
  ptoBoostPct: number;
  unpaidOvertimeHoursPerWeek: number;
  unpaidOvertimeAnnualHours: number;
  unpaidOvertimeValueAt1x: number;
  unpaidOvertimeValueAt15x: number;
  overtimeDilutionPct: number;
  commuteDilutionPct: number;

  // Total compensation
  employerMatchAnnual: number;
  totalAnnualCompensation: number;
  totalCompNominalHourly: number;
  totalCompWorkedHourly: number;
  benefitsUpliftPct: number;
  annualTaxEstimate: number;
  annualNetBasePay: number;

  // 2026 Federal FLSA benchmark ($684/wk = $35,568/yr)
  flsaWeeklyPay: number;
  flsaFederalThresholdAnnual: number;
  flsaFederalThresholdWeekly: number;
  meetsFederalFlsaThreshold: boolean;

  // Structured breakdowns & tables
  periodRows: PeriodPayRow[];
  workweekCurve: WorkweekCurvePoint[];
  referenceTable: SalaryReferenceRow[];
}

export const FLSA_2026_FEDERAL_ANNUAL = 35568;
export const FLSA_2026_FEDERAL_WEEKLY = 684;

const REFERENCE_SALARIES = [
  30000, 40000, 50000, 60000, 65000, 75000, 85000, 100000, 120000, 150000, 200000, 250000,
];

const WORKWEEK_HOURS_BENCHMARKS = [35, 38.5, 40, 45, 50, 55, 60];

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function calculateSalaryToHourly(raw: SalaryToHourlyInput): SalaryToHourlyResult {
  const annualSalary = clamp(raw.annualSalary, 0, 50_000_000);
  const contractHoursPerWeek = clamp(raw.contractHoursPerWeek, 1, 100);
  const actualHoursPerWeek = clamp(raw.actualHoursPerWeek, 1, 120);
  const daysPerWeek = clamp(raw.daysPerWeek, 1, 7);
  const unpaidWeeksOff = clamp(raw.unpaidWeeksOff, 0, 50);
  const dailyCommuteMinutes = clamp(raw.dailyCommuteMinutes, 0, 360);
  const effectiveTaxRatePct = clamp(raw.effectiveTaxRatePct, 0, 75);
  const annualBonus = clamp(raw.annualBonus, 0, 50_000_000);
  const employerMatchPct = clamp(raw.employerMatchPct, 0, 30);
  const employerBenefitsAnnual = clamp(raw.employerBenefitsAnnual, 0, 500_000);

  const paidWeeks = Math.max(1, 52 - unpaidWeeksOff);
  const maxPaidOffDays = Math.max(0, Math.floor(paidWeeks * daysPerWeek) - daysPerWeek);
  const paidVacationDays = clamp(raw.paidVacationDays, 0, maxPaidOffDays);
  const paidHolidays = clamp(raw.paidHolidays, 0, Math.max(0, maxPaidOffDays - paidVacationDays));
  const paidOffDays = paidVacationDays + paidHolidays;

  const hoursPerWorkday = contractHoursPerWeek / daysPerWeek;
  const nominalAnnualHours = contractHoursPerWeek * 52;
  const paidAnnualHours = contractHoursPerWeek * paidWeeks;
  const paidOffHours = paidOffDays * hoursPerWorkday;

  const workingDays = Math.max(1, paidWeeks * daysPerWeek - paidOffDays);
  const workingWeeks = workingDays / daysPerWeek;
  const contractWorkedHours = Math.max(1, paidAnnualHours - paidOffHours);
  const actualWorkedAnnualHours = Math.max(1, actualHoursPerWeek * workingWeeks);
  const annualCommuteHours = (dailyCommuteMinutes / 60) * workingDays;
  const totalCommittedAnnualHours = actualWorkedAnnualHours + annualCommuteHours;

  // Base cash pay after unpaid leave
  const unpaidLeaveReduction = annualSalary * (unpaidWeeksOff / 52);
  const actualAnnualBasePay = Math.max(0, annualSalary - unpaidLeaveReduction);

  // Hourly progression
  const nominalHourly = annualSalary / nominalAnnualHours;
  const ptoAdjustedHourly = actualAnnualBasePay / contractWorkedHours;
  const actualWorkedHourly = actualAnnualBasePay / actualWorkedAnnualHours;
  const commuteDilutedHourly = actualAnnualBasePay / totalCommittedAnnualHours;

  const netMultiplier = 1 - effectiveTaxRatePct / 100;
  const annualTaxEstimate = actualAnnualBasePay * (effectiveTaxRatePct / 100);
  const annualNetBasePay = actualAnnualBasePay * netMultiplier;

  const netNominalHourly = nominalHourly * netMultiplier;
  const netWorkedHourly = actualWorkedHourly * netMultiplier;
  const netEffectiveHourly = commuteDilutedHourly * netMultiplier;

  // Percentages & unpaid overtime
  const ptoBoostPct =
    nominalHourly > 0 ? ((ptoAdjustedHourly - nominalHourly) / nominalHourly) * 100 : 0;

  const unpaidOvertimeHoursPerWeek = Math.max(0, actualHoursPerWeek - contractHoursPerWeek);
  const unpaidOvertimeAnnualHours = unpaidOvertimeHoursPerWeek * workingWeeks;
  const unpaidOvertimeValueAt1x = unpaidOvertimeAnnualHours * nominalHourly;
  const unpaidOvertimeValueAt15x = unpaidOvertimeAnnualHours * nominalHourly * 1.5;

  const overtimeDilutionPct =
    actualHoursPerWeek > contractHoursPerWeek
      ? (contractHoursPerWeek / actualHoursPerWeek - 1) * 100
      : 0;
  const commuteDilutionPct =
    actualWorkedHourly > 0
      ? ((commuteDilutedHourly - actualWorkedHourly) / actualWorkedHourly) * 100
      : 0;

  // Total compensation
  const employerMatchAnnual = actualAnnualBasePay * (employerMatchPct / 100);
  const totalAnnualCompensation =
    actualAnnualBasePay + annualBonus + employerMatchAnnual + employerBenefitsAnnual;
  const totalCompNominalHourly = totalAnnualCompensation / nominalAnnualHours;
  const totalCompWorkedHourly = totalAnnualCompensation / actualWorkedAnnualHours;
  const benefitsUpliftPct =
    actualAnnualBasePay > 0
      ? ((totalAnnualCompensation - actualAnnualBasePay) / actualAnnualBasePay) * 100
      : 0;

  // FLSA 2026 Federal Check
  const flsaWeeklyPay = annualSalary / 52;
  const meetsFederalFlsaThreshold = annualSalary >= FLSA_2026_FEDERAL_ANNUAL;

  // Pay period breakdown
  const dailyGross = actualAnnualBasePay / (paidWeeks * daysPerWeek);
  const weeklyGross = actualAnnualBasePay / paidWeeks;
  const biweeklyGross = actualAnnualBasePay / 26;
  const semiMonthlyGross = actualAnnualBasePay / 24;
  const monthlyGross = actualAnnualBasePay / 12;

  const periodRows: PeriodPayRow[] = [
    { id: 'hourly_nominal', gross: nominalHourly, net: netNominalHourly },
    { id: 'hourly_worked', gross: actualWorkedHourly, net: netWorkedHourly },
    { id: 'daily', gross: dailyGross, net: dailyGross * netMultiplier },
    { id: 'weekly', gross: weeklyGross, net: weeklyGross * netMultiplier },
    { id: 'biweekly', gross: biweeklyGross, net: biweeklyGross * netMultiplier },
    { id: 'semimonthly', gross: semiMonthlyGross, net: semiMonthlyGross * netMultiplier },
    { id: 'monthly', gross: monthlyGross, net: monthlyGross * netMultiplier },
    { id: 'annual', gross: actualAnnualBasePay, net: annualNetBasePay },
  ];

  // Workweek erosion curve
  const workweekCurve: WorkweekCurvePoint[] = WORKWEEK_HOURS_BENCHMARKS.map((hrs) => {
    const hrsYear = Math.max(1, hrs * workingWeeks);
    const hourly52Week = annualSalary / (hrs * 52);
    const hourlyWorked = actualAnnualBasePay / hrsYear;
    const netWorked = hourlyWorked * netMultiplier;
    const pctVsNominal = nominalHourly > 0 ? ((hourlyWorked / nominalHourly) - 1) * 100 : 0;
    return {
      hoursPerWeek: hrs,
      annualWorkedHours: hrsYear,
      hourly52Week,
      hourlyWorked,
      netWorkedHourly: netWorked,
      pctVsNominal,
    };
  });

  // Quick conversion table
  const referenceTable: SalaryReferenceRow[] = REFERENCE_SALARIES.map((s) => {
    const adjS = s * (paidWeeks / 52);
    return {
      annualSalary: s,
      hourly40h: s / 2080,
      hourly385h: s / 2002,
      hourly35h: s / 1820,
      hourlyAtActualSchedule: adjS / actualWorkedAnnualHours,
      biweeklyGross: adjS / 26,
      monthlyGross: adjS / 12,
      netNominalHourly: (s / nominalAnnualHours) * netMultiplier,
    };
  });

  return {
    nominalHourly,
    ptoAdjustedHourly,
    actualWorkedHourly,
    commuteDilutedHourly,
    netNominalHourly,
    netWorkedHourly,
    netEffectiveHourly,
    nominalAnnualHours,
    paidWeeks,
    paidOffDays,
    paidOffHours,
    workingWeeks,
    workingDays,
    contractWorkedHours,
    actualWorkedAnnualHours,
    annualCommuteHours,
    totalCommittedAnnualHours,
    unpaidLeaveReduction,
    actualAnnualBasePay,
    ptoBoostPct,
    unpaidOvertimeHoursPerWeek,
    unpaidOvertimeAnnualHours,
    unpaidOvertimeValueAt1x,
    unpaidOvertimeValueAt15x,
    overtimeDilutionPct,
    commuteDilutionPct,
    employerMatchAnnual,
    totalAnnualCompensation,
    totalCompNominalHourly,
    totalCompWorkedHourly,
    benefitsUpliftPct,
    annualTaxEstimate,
    annualNetBasePay,
    flsaWeeklyPay,
    flsaFederalThresholdAnnual: FLSA_2026_FEDERAL_ANNUAL,
    flsaFederalThresholdWeekly: FLSA_2026_FEDERAL_WEEKLY,
    meetsFederalFlsaThreshold,
    periodRows,
    workweekCurve,
    referenceTable,
  };
}

function csvEscape(cell: string | number): string {
  const s = String(cell);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportSalaryToHourlyCsv(
  input: SalaryToHourlyInput,
  result: SalaryToHourlyResult,
  headers: [string, string, string, string, string, string]
): string {
  const lines: string[] = [];
  lines.push(headers.map(csvEscape).join(','));
  for (const row of result.referenceTable) {
    lines.push(
      [
        `${input.currency} ${row.annualSalary.toFixed(0)}`,
        row.hourly40h.toFixed(2),
        row.hourly385h.toFixed(2),
        row.hourly35h.toFixed(2),
        row.hourlyAtActualSchedule.toFixed(2),
        row.netNominalHourly.toFixed(2),
      ]
        .map(csvEscape)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
