export type OvertimeCurrency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';
export type OvertimeMode = 'standard' | 'daily' | 'blended' | 'toil';
export type FilingStatus = 'single' | 'married';
export type DailyJurisdiction = 'us_flsa' | 'us_ca' | 'fr' | 'de' | 'es';
export type ToilTaxRegime = 'none' | 'us_code_tt' | 'fr_tepa' | 'de_sfn';

export const OVERTIME_CURRENCIES: Record<
  OvertimeCurrency,
  { symbol: string; code: OvertimeCurrency; locale: string }
> = {
  USD: { symbol: '$', code: 'USD', locale: 'en-US' },
  EUR: { symbol: '€', code: 'EUR', locale: 'de-DE' },
  GBP: { symbol: '£', code: 'GBP', locale: 'en-GB' },
  CAD: { symbol: 'CA$', code: 'CAD', locale: 'en-CA' },
  CHF: { symbol: 'CHF ', code: 'CHF', locale: 'de-CH' },
};

export interface StandardOvertimeInput {
  hourlyRate: number;
  regularHours: number;
  tier1Hours: number;
  tier1Multiplier: number;
  tier2Hours: number;
  tier2Multiplier: number;
  nonDiscretionaryBonus: number;
  weeksPerYear: number;
  marginalIncomeTaxPct: number;
  payrollFicaTaxPct: number;
  filingStatus: FilingStatus;
  annualMagi: number;
  flsaWeeklyThreshold: number;
  isUsFlsaEligible: boolean;
}

export interface HoursProgressionPoint {
  totalHours: number;
  grossWeekly: number;
  blendedGrossRate: number;
  netMarginalOtRate: number;
  baseRate: number;
}

export interface StandardOvertimeResult {
  totalHours: number;
  regularHours: number;
  tier1Hours: number;
  tier2Hours: number;
  effectiveRegularRate: number;
  bonusPerHour: number;
  regularPay: number;
  tier1Pay: number;
  tier2Pay: number;
  bonusPay: number;
  totalGrossWeekly: number;
  totalGrossBiweekly: number;
  totalGrossMonthly: number;
  totalGrossAnnual: number;
  blendedHourlyRate: number;
  effectiveUpliftPct: number;
  // 2026 IRS W-2 Box 12 Code TT (OBBBA qualified 0.5x FLSA Section 7 weekly half-time)
  flsaWeeklyOtHours: number;
  totalWeeklyOtPremium: number;
  qualifiedWeeklyCodeTT: number;
  excludedWeeklyPremium: number;
  rawAnnualCodeTT: number;
  effectiveAnnualCapCodeTT: number;
  deductibleAnnualCodeTT: number;
  annualFederalTaxSavedCodeTT: number;
  weeklyCodeTTTaxSavings: number;
  // Net overtime pay estimate
  weeklyOtGrossTotal: number;
  weeklyOtNetTakeHome: number;
  weeklyTotalNetTakeHome: number;
  otEffectiveKeepRatePct: number;
  netMarginalOtHourRate: number;
  progression: HoursProgressionPoint[];
}

export interface DailyShiftInput {
  jurisdiction: DailyJurisdiction;
  hourlyRate: number;
  dailyHours: [number, number, number, number, number, number, number];
  contractualOtMultiplier: number;
  sundayHolidayMultiplier: number;
  marginalTaxPct: number;
}

export interface DailyShiftRow {
  dayIndex: number; // 0 = Mon .. 6 = Sun
  totalHours: number;
  regularHours: number;
  tier1Hours: number;
  tier2Hours: number;
  tier1Multiplier: number;
  tier2Multiplier: number;
  grossPay: number;
  exceedsDailyCap: boolean;
}

export interface DailyShiftResult {
  jurisdiction: DailyJurisdiction;
  rows: DailyShiftRow[];
  totalHours: number;
  regularHours: number;
  tier1Hours: number;
  tier2Hours: number;
  regularPay: number;
  tier1Pay: number;
  tier2Pay: number;
  totalGrossWeekly: number;
  blendedHourlyRate: number;
  isSevenConsecutiveDays: boolean;
  exceedsEu48hCap: boolean;
  exceedsDailyLimitCount: number;
  // Jurisdiction-specific tax / statutory insight
  codeTTQualifiedWeekly: number;
  codeTTExcludedWeekly: number;
  taxAdvantagedWeeklyAmount: number;
  spainWeeksTo80hCap: number | null;
  franceAnnualTepaProjection: number;
}

export interface BlendedOvertimeInput {
  job1Hours: number;
  job1Rate: number;
  job2Hours: number;
  job2Rate: number;
  nonDiscretionaryBonus: number;
  flsaThreshold: number;
}

export interface BlendedOvertimeResult {
  totalHours: number;
  regularHours: number;
  otHours: number;
  job1StraightPay: number;
  job2StraightPay: number;
  totalStraightPay: number;
  nonDiscretionaryBonus: number;
  totalEligibleComp: number;
  blendedRegularRate: number;
  halfTimePremiumRate: number;
  flsaOtPremium: number;
  totalGrossWeekly: number;
  effectiveHourlyRate: number;
  // Compliance comparison vs illegal lowest-rate method
  lowestRate: number;
  illegalLowestRatePremium: number;
  underpaymentRiskWeekly: number;
  underpaymentRiskAnnual: number;
}

export interface ToilComparisonInput {
  hourlyRate: number;
  otHours: number;
  otMultiplier: number;
  toilFactor: number;
  marginalIncomeTaxPct: number;
  payrollTaxPct: number;
  taxRegime: ToilTaxRegime;
}

export interface ToilComparisonResult {
  grossOtPay: number;
  taxExemptPortion: number;
  incomeTaxPaid: number;
  payrollTaxPaid: number;
  totalTaxPaid: number;
  netCashOtPay: number;
  effectiveKeepRatePct: number;
  netCashPerOtHour: number;
  toilHoursBanked: number;
  toilDaysBanked: number;
  toilBaseGrossValue: number;
  impliedCashForegonePerFreeHour: number;
  effectiveTaxPctOnOt: number;
}

export interface OvertimeScenarioPreset {
  id: string;
  mode: OvertimeMode;
  currency: OvertimeCurrency;
  standard?: Partial<StandardOvertimeInput>;
  daily?: Partial<DailyShiftInput>;
  blended?: Partial<BlendedOvertimeInput>;
  toil?: Partial<ToilComparisonInput>;
}

const r2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;
const clamp = (n: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));

export const OVERTIME_SCENARIOS: OvertimeScenarioPreset[] = [
  {
    id: 'us_flsa_48',
    mode: 'standard',
    currency: 'USD',
    standard: {
      hourlyRate: 28,
      regularHours: 40,
      tier1Hours: 8,
      tier1Multiplier: 1.5,
      tier2Hours: 0,
      tier2Multiplier: 2.0,
      nonDiscretionaryBonus: 0,
      weeksPerYear: 52,
      marginalIncomeTaxPct: 22,
      payrollFicaTaxPct: 7.65,
      filingStatus: 'single',
      annualMagi: 85000,
      flsaWeeklyThreshold: 40,
      isUsFlsaEligible: true,
    },
  },
  {
    id: 'ca_54_double',
    mode: 'daily',
    currency: 'USD',
    daily: {
      jurisdiction: 'us_ca',
      hourlyRate: 28,
      dailyHours: [8, 10, 14, 8, 8, 6, 0],
      contractualOtMultiplier: 1.5,
      sundayHolidayMultiplier: 2.0,
      marginalTaxPct: 22,
    },
  },
  {
    id: 'flsa_blended_bonus',
    mode: 'blended',
    currency: 'USD',
    blended: {
      job1Hours: 30,
      job1Rate: 24,
      job2Hours: 18,
      job2Rate: 30,
      nonDiscretionaryBonus: 96,
      flsaThreshold: 40,
    },
  },
  {
    id: 'fr_46_35h',
    mode: 'daily',
    currency: 'EUR',
    daily: {
      jurisdiction: 'fr',
      hourlyRate: 20,
      dailyHours: [9, 9, 10, 9, 9, 0, 0],
      contractualOtMultiplier: 1.25,
      sundayHolidayMultiplier: 1.5,
      marginalTaxPct: 30,
    },
  },
  {
    id: 'de_50_sfn',
    mode: 'daily',
    currency: 'EUR',
    daily: {
      jurisdiction: 'de',
      hourlyRate: 26,
      dailyHours: [9, 9, 10, 9, 9, 0, 4],
      contractualOtMultiplier: 1.5,
      sundayHolidayMultiplier: 2.0,
      marginalTaxPct: 32,
    },
  },
  {
    id: 'es_48_cap',
    mode: 'daily',
    currency: 'EUR',
    daily: {
      jurisdiction: 'es',
      hourlyRate: 18,
      dailyHours: [9, 9, 10, 9, 9, 2, 0],
      contractualOtMultiplier: 1.5,
      sundayHolidayMultiplier: 2.0,
      marginalTaxPct: 30,
    },
  },
];

export function calculateStandardOvertime(
  raw: StandardOvertimeInput
): StandardOvertimeResult {
  const hourlyRate = clamp(raw.hourlyRate, 0, 10000);
  const regularHours = clamp(raw.regularHours, 0, 168);
  const tier1Hours = clamp(raw.tier1Hours, 0, 168);
  const tier1Multiplier = clamp(raw.tier1Multiplier, 1, 5);
  const tier2Hours = clamp(raw.tier2Hours, 0, 168);
  const tier2Multiplier = clamp(raw.tier2Multiplier, 1, 5);
  const nonDiscretionaryBonus = clamp(raw.nonDiscretionaryBonus, 0, 100000);
  const weeksPerYear = clamp(raw.weeksPerYear, 1, 52);
  const marginalIncomeTaxPct = clamp(raw.marginalIncomeTaxPct, 0, 60);
  const payrollFicaTaxPct = clamp(raw.payrollFicaTaxPct, 0, 35);
  const flsaWeeklyThreshold = clamp(raw.flsaWeeklyThreshold, 1, 80);
  const annualMagi = clamp(raw.annualMagi, 0, 2000000);

  const totalHours = r2(regularHours + tier1Hours + tier2Hours);
  const bonusPerHour = totalHours > 0 ? nonDiscretionaryBonus / totalHours : 0;
  const effectiveRegularRate = hourlyRate + bonusPerHour;

  // 29 CFR § 778.209 compliant breakdown
  const regularPay = regularHours * hourlyRate;
  const tier1Pay =
    tier1Hours * hourlyRate * tier1Multiplier +
    tier1Hours * bonusPerHour * Math.max(0, tier1Multiplier - 1);
  const tier2Pay =
    tier2Hours * hourlyRate * tier2Multiplier +
    tier2Hours * bonusPerHour * Math.max(0, tier2Multiplier - 1);

  const totalGrossWeekly = regularPay + tier1Pay + tier2Pay + nonDiscretionaryBonus;
  const blendedHourlyRate = totalHours > 0 ? totalGrossWeekly / totalHours : 0;
  const effectiveUpliftPct =
    hourlyRate > 0 ? ((blendedHourlyRate - hourlyRate) / hourlyRate) * 100 : 0;

  // 2026 IRS W-2 Box 12 Code TT (OBBBA): strictly 0.5x FLSA Section 7 weekly OT premium
  const rawOtHours = tier1Hours + tier2Hours;
  const flsaWeeklyOtHours = Math.min(
    rawOtHours,
    Math.max(0, totalHours - flsaWeeklyThreshold)
  );
  const totalWeeklyOtPremium =
    tier1Hours * effectiveRegularRate * Math.max(0, tier1Multiplier - 1) +
    tier2Hours * effectiveRegularRate * Math.max(0, tier2Multiplier - 1);

  const qualifiedWeeklyCodeTT = raw.isUsFlsaEligible
    ? Math.min(totalWeeklyOtPremium, flsaWeeklyOtHours * effectiveRegularRate * 0.5)
    : 0;
  const excludedWeeklyPremium = Math.max(0, totalWeeklyOtPremium - qualifiedWeeklyCodeTT);

  const rawAnnualCodeTT = qualifiedWeeklyCodeTT * weeksPerYear;
  const baseCap = raw.filingStatus === 'married' ? 25000 : 12500;
  const magiThreshold = raw.filingStatus === 'married' ? 300000 : 150000;
  const excessMagi = Math.max(0, annualMagi - magiThreshold);
  const phaseoutReduction = excessMagi > 0 ? Math.ceil(excessMagi / 1000) * 100 : 0;
  const effectiveAnnualCapCodeTT = Math.max(0, baseCap - phaseoutReduction);
  const deductibleAnnualCodeTT = Math.min(rawAnnualCodeTT, effectiveAnnualCapCodeTT);
  const annualFederalTaxSavedCodeTT =
    deductibleAnnualCodeTT * (marginalIncomeTaxPct / 100);
  const weeklyCodeTTTaxSavings = annualFederalTaxSavedCodeTT / weeksPerYear;

  const combinedTaxRate = (marginalIncomeTaxPct + payrollFicaTaxPct) / 100;
  const weeklyOtGrossTotal = tier1Pay + tier2Pay;
  const weeklyOtNetTakeHome = Math.max(
    0,
    weeklyOtGrossTotal * (1 - combinedTaxRate) + weeklyCodeTTTaxSavings
  );
  const weeklyTotalNetTakeHome = Math.max(
    0,
    totalGrossWeekly * (1 - combinedTaxRate) + weeklyCodeTTTaxSavings
  );
  const otEffectiveKeepRatePct =
    weeklyOtGrossTotal > 0 ? (weeklyOtNetTakeHome / weeklyOtGrossTotal) * 100 : 0;
  const netMarginalOtHourRate =
    rawOtHours > 0 ? weeklyOtNetTakeHome / rawOtHours : 0;

  // Build weekly hours progression (baseThreshold to baseThreshold + 20h)
  const startH = regularHours > 0 && regularHours <= 40 ? Math.round(regularHours) : 40;
  const progression: HoursProgressionPoint[] = [];
  for (let delta = 0; delta <= 20; delta += 2) {
    const h = startH + delta;
    const t1 = Math.min(delta, 12);
    const t2 = Math.max(0, delta - 12);
    const bph = h > 0 ? nonDiscretionaryBonus / h : 0;
    const effR = hourlyRate + bph;
    const gross =
      startH * hourlyRate +
      nonDiscretionaryBonus +
      t1 * hourlyRate * tier1Multiplier +
      t1 * bph * Math.max(0, tier1Multiplier - 1) +
      t2 * hourlyRate * tier2Multiplier +
      t2 * bph * Math.max(0, tier2Multiplier - 1);
    const blended = h > 0 ? gross / h : 0;
    const marginalMult = delta > 12 ? tier2Multiplier : tier1Multiplier;
    const marginalCodeTTSave =
      raw.isUsFlsaEligible && h > flsaWeeklyThreshold
        ? effR * 0.5 * (marginalIncomeTaxPct / 100)
        : 0;
    const netMarg =
      delta === 0
        ? hourlyRate * (1 - combinedTaxRate)
        : effR * marginalMult * (1 - combinedTaxRate) + marginalCodeTTSave;

    progression.push({
      totalHours: h,
      grossWeekly: r2(gross),
      blendedGrossRate: r2(blended),
      netMarginalOtRate: r2(netMarg),
      baseRate: r2(hourlyRate),
    });
  }

  return {
    totalHours,
    regularHours: r2(regularHours),
    tier1Hours: r2(tier1Hours),
    tier2Hours: r2(tier2Hours),
    effectiveRegularRate: r2(effectiveRegularRate),
    bonusPerHour: r2(bonusPerHour),
    regularPay: r2(regularPay),
    tier1Pay: r2(tier1Pay),
    tier2Pay: r2(tier2Pay),
    bonusPay: r2(nonDiscretionaryBonus),
    totalGrossWeekly: r2(totalGrossWeekly),
    totalGrossBiweekly: r2(totalGrossWeekly * 2),
    totalGrossMonthly: r2((totalGrossWeekly * weeksPerYear) / 12),
    totalGrossAnnual: r2(totalGrossWeekly * weeksPerYear),
    blendedHourlyRate: r2(blendedHourlyRate),
    effectiveUpliftPct: r2(effectiveUpliftPct),
    flsaWeeklyOtHours: r2(flsaWeeklyOtHours),
    totalWeeklyOtPremium: r2(totalWeeklyOtPremium),
    qualifiedWeeklyCodeTT: r2(qualifiedWeeklyCodeTT),
    excludedWeeklyPremium: r2(excludedWeeklyPremium),
    rawAnnualCodeTT: r2(rawAnnualCodeTT),
    effectiveAnnualCapCodeTT: r2(effectiveAnnualCapCodeTT),
    deductibleAnnualCodeTT: r2(deductibleAnnualCodeTT),
    annualFederalTaxSavedCodeTT: r2(annualFederalTaxSavedCodeTT),
    weeklyCodeTTTaxSavings: r2(weeklyCodeTTTaxSavings),
    weeklyOtGrossTotal: r2(weeklyOtGrossTotal),
    weeklyOtNetTakeHome: r2(weeklyOtNetTakeHome),
    weeklyTotalNetTakeHome: r2(weeklyTotalNetTakeHome),
    otEffectiveKeepRatePct: r2(otEffectiveKeepRatePct),
    netMarginalOtHourRate: r2(netMarginalOtHourRate),
    progression,
  };
}

export function calculateDailyShiftOvertime(
  raw: DailyShiftInput
): DailyShiftResult {
  const hourlyRate = clamp(raw.hourlyRate, 0, 10000);
  const days = raw.dailyHours.map((h) => clamp(h, 0, 24)) as [
    number,
    number,
    number,
    number,
    number,
    number,
    number
  ];
  const isSevenConsecutiveDays = days.every((h) => h > 0);
  const rows: DailyShiftRow[] = [];

  let cumReg = 0;
  let cumHours = 0;
  let totalReg = 0;
  let totalT1 = 0;
  let totalT2 = 0;
  let regPay = 0;
  let t1Pay = 0;
  let t2Pay = 0;
  let taxAdvantagedWeekly = 0;
  let exceedsDailyLimitCount = 0;

  for (let i = 0; i < 7; i++) {
    const h = days[i];
    let reg = 0;
    let t1 = 0;
    let t2 = 0;
    let m1 = 1.5;
    let m2 = 2.0;
    let dailyCapExceeded = false;

    if (raw.jurisdiction === 'us_flsa') {
      m1 = 1.5;
      m2 = 2.0;
      const availReg = Math.max(0, 40 - cumReg);
      reg = Math.min(h, availReg);
      t1 = Math.max(0, h - reg);
      cumReg += reg;
    } else if (raw.jurisdiction === 'us_ca') {
      m1 = 1.5;
      m2 = 2.0;
      if (i === 6 && isSevenConsecutiveDays) {
        // CA 7th consecutive workday: first 8h @ 1.5x, >8h @ 2.0x
        t1 = Math.min(h, 8);
        t2 = Math.max(0, h - 8);
      } else {
        const dailyStraightCandidate = Math.min(h, 8);
        const dailyT1 = Math.min(Math.max(0, h - 8), 4);
        const dailyT2 = Math.max(0, h - 12);
        const availWeeklyReg = Math.max(0, 40 - cumReg);
        reg = Math.min(dailyStraightCandidate, availWeeklyReg);
        const weeklySpillT1 = Math.max(0, dailyStraightCandidate - reg);
        t1 = dailyT1 + weeklySpillT1;
        t2 = dailyT2;
        cumReg += reg;
      }
    } else if (raw.jurisdiction === 'fr') {
      // France Code du Travail: 35h base, 36-43 @ 1.25x, 44+ @ 1.50x
      m1 = 1.25;
      m2 = 1.5;
      dailyCapExceeded = h > 10;
      const availReg = Math.max(0, 35 - cumHours);
      reg = Math.min(h, availReg);
      const remAfterReg = h - reg;
      const usedT1SoFar = Math.max(0, Math.min(8, cumHours - 35));
      const availT1 = Math.max(0, 8 - usedT1SoFar);
      t1 = Math.min(remAfterReg, availT1);
      t2 = Math.max(0, remAfterReg - t1);
      taxAdvantagedWeekly += (t1 * m1 + t2 * m2) * hourlyRate;
    } else if (raw.jurisdiction === 'de') {
      // Germany ArbZG: 40h regular; weekday OT @ contractualOtMultiplier; Sunday (day 6) @ sundayHolidayMultiplier (SFN § 3b EStG)
      m1 = clamp(raw.contractualOtMultiplier, 1, 3);
      m2 = clamp(raw.sundayHolidayMultiplier, 1, 3);
      dailyCapExceeded = h > 10;
      if (i === 6 && h > 0) {
        t2 = h;
        // § 3b EStG: Sunday bonus up to 50% (0.5x) or holiday up to 125% tax-free on premium above 1.0x
        taxAdvantagedWeekly += t2 * hourlyRate * Math.min(Math.max(0, m2 - 1), 1.25);
      } else {
        const availReg = Math.max(0, 40 - cumReg);
        reg = Math.min(h, availReg);
        t1 = Math.max(0, h - reg);
        cumReg += reg;
      }
    } else {
      // Spain Estatuto: 40h base, Mon-Sat OT @ contractualOtMultiplier, Sun/Holiday @ sundayHolidayMultiplier
      m1 = clamp(raw.contractualOtMultiplier, 1, 3);
      m2 = clamp(raw.sundayHolidayMultiplier, 1, 3);
      dailyCapExceeded = h > 9;
      if (i === 6 && h > 0) {
        t2 = h;
      } else {
        const availReg = Math.max(0, 40 - cumReg);
        reg = Math.min(h, availReg);
        t1 = Math.max(0, h - reg);
        cumReg += reg;
      }
    }

    if (dailyCapExceeded) exceedsDailyLimitCount++;
    cumHours += h;

    const dRegPay = reg * hourlyRate;
    const dT1Pay = t1 * hourlyRate * m1;
    const dT2Pay = t2 * hourlyRate * m2;
    const dGross = dRegPay + dT1Pay + dT2Pay;

    totalReg += reg;
    totalT1 += t1;
    totalT2 += t2;
    regPay += dRegPay;
    t1Pay += dT1Pay;
    t2Pay += dT2Pay;

    rows.push({
      dayIndex: i,
      totalHours: r2(h),
      regularHours: r2(reg),
      tier1Hours: r2(t1),
      tier2Hours: r2(t2),
      tier1Multiplier: m1,
      tier2Multiplier: m2,
      grossPay: r2(dGross),
      exceedsDailyCap: dailyCapExceeded,
    });
  }

  const totalHours = r2(cumHours);
  const totalGrossWeekly = regPay + t1Pay + t2Pay;
  const blendedHourlyRate = totalHours > 0 ? totalGrossWeekly / totalHours : 0;

  // US FLSA Code TT isolation for US/CA rulebooks
  const isUs = raw.jurisdiction === 'us_flsa' || raw.jurisdiction === 'us_ca';
  const totalOtPremium =
    rows.reduce(
      (s, row) =>
        s +
        row.tier1Hours * hourlyRate * Math.max(0, row.tier1Multiplier - 1) +
        row.tier2Hours * hourlyRate * Math.max(0, row.tier2Multiplier - 1),
      0
    );
  const flsaWeeklyOtHours = Math.max(0, totalHours - 40);
  const codeTTQualifiedWeekly = isUs
    ? Math.min(totalOtPremium, flsaWeeklyOtHours * hourlyRate * 0.5)
    : 0;
  const codeTTExcludedWeekly = isUs
    ? Math.max(0, totalOtPremium - codeTTQualifiedWeekly)
    : 0;

  const weeklyOtTotal = totalT1 + totalT2;
  const spainWeeksTo80hCap =
    raw.jurisdiction === 'es' && weeklyOtTotal > 0 ? r2(80 / weeklyOtTotal) : null;
  const franceAnnualTepaProjection =
    raw.jurisdiction === 'fr' ? r2(Math.min(7500, taxAdvantagedWeekly * 52 * 0.78)) : 0;

  return {
    jurisdiction: raw.jurisdiction,
    rows,
    totalHours,
    regularHours: r2(totalReg),
    tier1Hours: r2(totalT1),
    tier2Hours: r2(totalT2),
    regularPay: r2(regPay),
    tier1Pay: r2(t1Pay),
    tier2Pay: r2(t2Pay),
    totalGrossWeekly: r2(totalGrossWeekly),
    blendedHourlyRate: r2(blendedHourlyRate),
    isSevenConsecutiveDays,
    exceedsEu48hCap: totalHours > 48,
    exceedsDailyLimitCount,
    codeTTQualifiedWeekly: r2(codeTTQualifiedWeekly),
    codeTTExcludedWeekly: r2(codeTTExcludedWeekly),
    taxAdvantagedWeeklyAmount: r2(isUs ? codeTTQualifiedWeekly : taxAdvantagedWeekly),
    spainWeeksTo80hCap,
    franceAnnualTepaProjection,
  };
}

export function calculateBlendedOvertime(
  raw: BlendedOvertimeInput
): BlendedOvertimeResult {
  const job1Hours = clamp(raw.job1Hours, 0, 120);
  const job1Rate = clamp(raw.job1Rate, 0, 10000);
  const job2Hours = clamp(raw.job2Hours, 0, 120);
  const job2Rate = clamp(raw.job2Rate, 0, 10000);
  const nonDiscretionaryBonus = clamp(raw.nonDiscretionaryBonus, 0, 100000);
  const flsaThreshold = clamp(raw.flsaThreshold, 1, 80);

  const totalHours = r2(job1Hours + job2Hours);
  const otHours = r2(Math.max(0, totalHours - flsaThreshold));
  const regularHours = r2(Math.min(totalHours, flsaThreshold));

  const job1StraightPay = job1Hours * job1Rate;
  const job2StraightPay = job2Hours * job2Rate;
  const totalStraightPay = job1StraightPay + job2StraightPay;
  const totalEligibleComp = totalStraightPay + nonDiscretionaryBonus;

  const blendedRegularRate = totalHours > 0 ? totalEligibleComp / totalHours : 0;
  const halfTimePremiumRate = blendedRegularRate * 0.5;
  const flsaOtPremium = otHours * halfTimePremiumRate;
  const totalGrossWeekly = totalEligibleComp + flsaOtPremium;
  const effectiveHourlyRate = totalHours > 0 ? totalGrossWeekly / totalHours : 0;

  const activeRates = [
    ...(job1Hours > 0 ? [job1Rate] : []),
    ...(job2Hours > 0 ? [job2Rate] : []),
  ];
  const lowestRate = activeRates.length > 0 ? Math.min(...activeRates) : 0;
  const illegalLowestRatePremium = otHours * lowestRate * 0.5;
  const underpaymentRiskWeekly = Math.max(0, flsaOtPremium - illegalLowestRatePremium);
  const underpaymentRiskAnnual = underpaymentRiskWeekly * 52;

  return {
    totalHours,
    regularHours,
    otHours,
    job1StraightPay: r2(job1StraightPay),
    job2StraightPay: r2(job2StraightPay),
    totalStraightPay: r2(totalStraightPay),
    nonDiscretionaryBonus: r2(nonDiscretionaryBonus),
    totalEligibleComp: r2(totalEligibleComp),
    blendedRegularRate: r2(blendedRegularRate),
    halfTimePremiumRate: r2(halfTimePremiumRate),
    flsaOtPremium: r2(flsaOtPremium),
    totalGrossWeekly: r2(totalGrossWeekly),
    effectiveHourlyRate: r2(effectiveHourlyRate),
    lowestRate: r2(lowestRate),
    illegalLowestRatePremium: r2(illegalLowestRatePremium),
    underpaymentRiskWeekly: r2(underpaymentRiskWeekly),
    underpaymentRiskAnnual: r2(underpaymentRiskAnnual),
  };
}

export function calculateToilComparison(
  raw: ToilComparisonInput
): ToilComparisonResult {
  const hourlyRate = clamp(raw.hourlyRate, 0, 10000);
  const otHours = clamp(raw.otHours, 0, 80);
  const otMultiplier = clamp(raw.otMultiplier, 1, 5);
  const toilFactor = clamp(raw.toilFactor, 0.5, 3);
  const marginalIncomeTaxPct = clamp(raw.marginalIncomeTaxPct, 0, 60);
  const payrollTaxPct = clamp(raw.payrollTaxPct, 0, 35);

  const grossOtPay = otHours * hourlyRate * otMultiplier;
  let taxExemptPortion = 0;
  let incomeTaxPaid = grossOtPay * (marginalIncomeTaxPct / 100);
  let payrollTaxPaid = grossOtPay * (payrollTaxPct / 100);

  if (raw.taxRegime === 'us_code_tt') {
    // Only 0.5x FLSA half-time premium is federal-income-tax deductible; FICA still applies to 100%
    taxExemptPortion = Math.min(grossOtPay, otHours * hourlyRate * 0.5);
    incomeTaxPaid = Math.max(0, grossOtPay - taxExemptPortion) * (marginalIncomeTaxPct / 100);
    payrollTaxPaid = grossOtPay * (payrollTaxPct / 100);
  } else if (raw.taxRegime === 'fr_tepa') {
    // France TEPA: income tax exempt (up to €7,500/yr) + 11.31% social reduction
    taxExemptPortion = grossOtPay;
    incomeTaxPaid = 0;
    const reducedPayrollPct = Math.max(0, payrollTaxPct - 11.31);
    payrollTaxPaid = grossOtPay * (reducedPayrollPct / 100);
  } else if (raw.taxRegime === 'de_sfn') {
    // Germany § 3b EStG: premium above 1.0x exempt from income & social tax for SFN shifts
    taxExemptPortion = otHours * hourlyRate * Math.max(0, otMultiplier - 1);
    const taxablePortion = Math.max(0, grossOtPay - taxExemptPortion);
    incomeTaxPaid = taxablePortion * (marginalIncomeTaxPct / 100);
    payrollTaxPaid = taxablePortion * (payrollTaxPct / 100);
  }

  const totalTaxPaid = incomeTaxPaid + payrollTaxPaid;
  const netCashOtPay = Math.max(0, grossOtPay - totalTaxPaid);
  const effectiveKeepRatePct = grossOtPay > 0 ? (netCashOtPay / grossOtPay) * 100 : 0;
  const effectiveTaxPctOnOt = grossOtPay > 0 ? (totalTaxPaid / grossOtPay) * 100 : 0;
  const netCashPerOtHour = otHours > 0 ? netCashOtPay / otHours : 0;

  const toilHoursBanked = otHours * toilFactor;
  const toilDaysBanked = toilHoursBanked / 8;
  const toilBaseGrossValue = toilHoursBanked * hourlyRate;
  const impliedCashForegonePerFreeHour =
    toilHoursBanked > 0 ? netCashOtPay / toilHoursBanked : 0;

  return {
    grossOtPay: r2(grossOtPay),
    taxExemptPortion: r2(taxExemptPortion),
    incomeTaxPaid: r2(incomeTaxPaid),
    payrollTaxPaid: r2(payrollTaxPaid),
    totalTaxPaid: r2(totalTaxPaid),
    netCashOtPay: r2(netCashOtPay),
    effectiveKeepRatePct: r2(effectiveKeepRatePct),
    netCashPerOtHour: r2(netCashPerOtHour),
    toilHoursBanked: r2(toilHoursBanked),
    toilDaysBanked: r2(toilDaysBanked),
    toilBaseGrossValue: r2(toilBaseGrossValue),
    impliedCashForegonePerFreeHour: r2(impliedCashForegonePerFreeHour),
    effectiveTaxPctOnOt: r2(effectiveTaxPctOnOt),
  };
}

function escapeCsvCell(val: string | number): string {
  const str = String(val);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateOvertimeCsv(
  mode: OvertimeMode,
  currency: OvertimeCurrency,
  headers: string[],
  rows: Array<Array<string | number>>
): string {
  const metaHeader = [
    ['Mode', mode, 'Currency', currency],
    headers,
    ...rows,
  ];
  return metaHeader
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}
