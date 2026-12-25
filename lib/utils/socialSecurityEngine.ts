/**
 * Pure TypeScript 2026 Social Security Benefit, Break-Even, Earnings Test & IRS Taxation Engine
 * Zero external dependencies — implements official 2026 SSA.gov statutory parameters:
 * 2.8% COLA, $184,500 OASDI taxable wage base, $1,286 / $7,749 PIA bend points (90%/32%/15%),
 * birth-year FRA schedule (66–67), 35-year AIME career weighting, Age 62–70 early reduction
 * (5/9% & 5/12%) and delayed credits (+2/3%/mo = +8%/yr), 2026 earnings test ($24,480 / $65,160),
 * IRS Pub 915 provisional income taxation (0% / 50% / 85%), and RFC-4180 CSV export.
 */

export type SocialSecurityMode = "benefit" | "breakeven" | "tax";
export type FilingStatus = "single" | "married";
export type EarningsTestStage = "under_fra" | "year_of_fra" | "at_or_above_fra";

/** Official 2026 Social Security Administration (SSA.gov) Statutory Constants */
export const SSA_2026_CONSTANTS = {
  colaPct: 2.8,
  taxableMaxWageBase: 184500,
  bendPoint1: 1286,
  bendPoint2: 7749,
  earningsTestUnderFra: 24480,
  earningsTestFraYear: 65160,
  maxMonthlyAtFra: 4152,
  maxMonthlyAt70: 5181,
  provisionalSingle50: 25000,
  provisionalSingle85: 34000,
  provisionalMfj50: 32000,
  provisionalMfj85: 44000,
} as const;

export interface SocialSecurityInput {
  birthYear: number;
  avgAnnualEarnings: number;
  yearsWorked: number;
  claimAge: number;
  colaPct: number;
  applyColaInBreakeven: boolean;
  includeSpousal: boolean;
  longevityAge: number;
}

export interface ClaimAgeRow {
  age: number;
  factorPct: number;
  monthlyBenefit: number;
  annualBenefit: number;
  lifetimeToLongevity: number;
}

export interface CumulativeAgePoint {
  age: number;
  cum62: number;
  cumFra: number;
  cum70: number;
}

export interface SocialSecurityResult {
  birthYear: number;
  currentAge2026: number;
  fraYears: number;
  fraExtraMonths: number;
  fraDecimal: number;
  cappedAnnualEarnings: number;
  aime: number;
  piaAtFra: number;
  selectedClaimAge: number;
  selectedFactorPct: number;
  selectedMonthlyBenefit: number;
  selectedAnnualBenefit: number;
  benefitAt62: number;
  benefitAtFra: number;
  benefitAt70: number;
  spousalMonthlyAtFra: number;
  combinedHouseholdMonthly: number;
  lifetimeAt62: number;
  lifetimeAtFra: number;
  lifetimeAt70: number;
  lifetimeAtSelected: number;
  breakEvenFraVs62Age: number | null;
  breakEven70Vs62Age: number | null;
  breakEven70VsFraAge: number | null;
  claimAgeTable: ClaimAgeRow[];
  cumulativeSeries: CumulativeAgePoint[];
}

export interface EarningsAndTaxInput {
  annualSocialSecurity: number;
  otherTaxableIncome: number;
  taxExemptInterest: number;
  filingStatus: FilingStatus;
  currentWorkWages: number;
  earningsTestStage: EarningsTestStage;
  marginalTaxRatePct: number;
}

export interface EarningsAndTaxResult {
  earningsTestLimit: number | null;
  earningsTestWithheldAnnual: number;
  earningsTestWithheldMonthly: number;
  provisionalIncome: number;
  taxableSocialSecurity: number;
  taxablePctOfBenefit: number;
  taxTier: "0%" | "up_to_50%" | "up_to_85%";
  estimatedFederalTaxOnSS: number;
  netAnnualAfterTaxSS: number;
  netMonthlyAfterTaxSS: number;
}

export interface SocialSecurityPreset {
  id: string;
  input: SocialSecurityInput;
  otherTaxableIncome: number;
  filingStatus: FilingStatus;
  currentWorkWages: number;
  earningsTestStage: EarningsTestStage;
  marginalTaxRatePct: number;
}

export const SS_PRESETS: SocialSecurityPreset[] = [
  {
    id: "us_avg_75k",
    input: {
      birthYear: 1966,
      avgAnnualEarnings: 75000,
      yearsWorked: 35,
      claimAge: 67,
      colaPct: 2.8,
      applyColaInBreakeven: false,
      includeSpousal: false,
      longevityAge: 88,
    },
    otherTaxableIncome: 45000,
    filingStatus: "married",
    currentWorkWages: 0,
    earningsTestStage: "at_or_above_fra",
    marginalTaxRatePct: 12,
  },
  {
    id: "us_high_140k",
    input: {
      birthYear: 1964,
      avgAnnualEarnings: 140000,
      yearsWorked: 35,
      claimAge: 70,
      colaPct: 2.8,
      applyColaInBreakeven: false,
      includeSpousal: true,
      longevityAge: 90,
    },
    otherTaxableIncome: 65000,
    filingStatus: "married",
    currentWorkWages: 0,
    earningsTestStage: "at_or_above_fra",
    marginalTaxRatePct: 22,
  },
  {
    id: "us_max_184500",
    input: {
      birthYear: 1961,
      avgAnnualEarnings: 184500,
      yearsWorked: 35,
      claimAge: 70,
      colaPct: 2.8,
      applyColaInBreakeven: false,
      includeSpousal: false,
      longevityAge: 90,
    },
    otherTaxableIncome: 50000,
    filingStatus: "single",
    currentWorkWages: 0,
    earningsTestStage: "at_or_above_fra",
    marginalTaxRatePct: 22,
  },
  {
    id: "early_worker_62",
    input: {
      birthYear: 1964,
      avgAnnualEarnings: 80000,
      yearsWorked: 30,
      claimAge: 62,
      colaPct: 2.8,
      applyColaInBreakeven: false,
      includeSpousal: false,
      longevityAge: 85,
    },
    otherTaxableIncome: 38000,
    filingStatus: "single",
    currentWorkWages: 38000,
    earningsTestStage: "under_fra",
    marginalTaxRatePct: 12,
  },
];

export function resolveFullRetirementAge(birthYear: number): {
  years: number;
  extraMonths: number;
  totalMonths: number;
} {
  const y = Math.round(birthYear);
  if (y <= 1954) return { years: 66, extraMonths: 0, totalMonths: 792 };
  if (y === 1955) return { years: 66, extraMonths: 2, totalMonths: 794 };
  if (y === 1956) return { years: 66, extraMonths: 4, totalMonths: 796 };
  if (y === 1957) return { years: 66, extraMonths: 6, totalMonths: 798 };
  if (y === 1958) return { years: 66, extraMonths: 8, totalMonths: 800 };
  if (y === 1959) return { years: 66, extraMonths: 10, totalMonths: 802 };
  return { years: 67, extraMonths: 0, totalMonths: 804 };
}

export function compute2026PiaFromAime(aime: number): number {
  const a = Math.max(0, aime);
  const b1 = SSA_2026_CONSTANTS.bendPoint1;
  const b2 = SSA_2026_CONSTANTS.bendPoint2;
  if (a <= b1) return a * 0.9;
  if (a <= b2) return b1 * 0.9 + (a - b1) * 0.32;
  return b1 * 0.9 + (b2 - b1) * 0.32 + (a - b2) * 0.15;
}

export function claimingFactorForMonths(claimTotalMonths: number, fraTotalMonths: number): number {
  const cm = Math.max(744, Math.min(840, Math.round(claimTotalMonths))); // 62 to 70
  if (cm < fraTotalMonths) {
    const early = fraTotalMonths - cm;
    const first36 = Math.min(36, early);
    const over36 = Math.max(0, early - 36);
    const reduction = first36 * (5 / 900) + over36 * (5 / 1200);
    return Math.max(0.5, 1 - reduction);
  }
  if (cm > fraTotalMonths) {
    const late = cm - fraTotalMonths;
    return 1 + late * (2 / 300);
  }
  return 1;
}

function cumulativeBenefitToAge(
  monthlyBase: number,
  claimAgeMonths: number,
  endAgeMonths: number,
  colaAnnualRate: number,
  applyCola: boolean
): number {
  if (endAgeMonths <= claimAgeMonths) return 0;
  let total = 0;
  for (let m = claimAgeMonths; m < endAgeMonths; m++) {
    const yearsSince62 = Math.floor((m - 744) / 12);
    const mult = applyCola ? Math.pow(1 + colaAnnualRate, yearsSince62) : 1;
    total += monthlyBase * mult;
  }
  return total;
}

function findCrossoverAge(
  monthlyEarly: number,
  startEarlyMonths: number,
  monthlyLate: number,
  startLateMonths: number,
  colaAnnualRate: number,
  applyCola: boolean
): number | null {
  let cEarly = 0;
  let cLate = 0;
  for (let m = 744; m <= 1200; m++) {
    const yearsSince62 = Math.floor((m - 744) / 12);
    const mult = applyCola ? Math.pow(1 + colaAnnualRate, yearsSince62) : 1;
    if (m >= startEarlyMonths) cEarly += monthlyEarly * mult;
    if (m >= startLateMonths) cLate += monthlyLate * mult;
    if (m > startLateMonths && cLate >= cEarly) {
      return Number((m / 12).toFixed(1));
    }
  }
  return null;
}

/**
 * Modes 1 & 2: Official 2026 SSA PIA Benefit Estimator, Spousal Add-On & 62/FRA/70 Break-Even.
 */
export function calculateSocialSecurity(input: SocialSecurityInput): SocialSecurityResult {
  const birthYear = Math.max(1940, Math.min(2008, Math.round(input.birthYear)));
  const currentAge2026 = Math.max(18, 2026 - birthYear);
  const fra = resolveFullRetirementAge(birthYear);
  const fraDecimal = fra.years + fra.extraMonths / 12;

  const cappedAnnualEarnings = Math.min(
    Math.max(0, input.avgAnnualEarnings),
    SSA_2026_CONSTANTS.taxableMaxWageBase
  );
  const yearsWorked = Math.max(10, Math.min(35, Math.round(input.yearsWorked)));
  // SSA AIME averages the highest 35 indexed years (420 months)
  const aime = (cappedAnnualEarnings * yearsWorked) / 420;
  const piaAtFra = compute2026PiaFromAime(aime);

  const selectedClaimAge = Math.max(62, Math.min(70, Math.round(input.claimAge)));
  const longevityAge = Math.max(70, Math.min(100, Math.round(input.longevityAge)));
  const colaRate = Math.max(0, Math.min(10, input.colaPct)) / 100;

  const f62 = claimingFactorForMonths(62 * 12, fra.totalMonths);
  const fFra = 1;
  const f70 = claimingFactorForMonths(70 * 12, fra.totalMonths);
  const fSel = claimingFactorForMonths(selectedClaimAge * 12, fra.totalMonths);

  const benefitAt62 = piaAtFra * f62;
  const benefitAtFra = piaAtFra * fFra;
  const benefitAt70 = piaAtFra * f70;
  const selectedMonthlyBenefit = piaAtFra * fSel;

  const spousalMonthlyAtFra = input.includeSpousal ? piaAtFra * 0.5 : 0;
  const combinedHouseholdMonthly = selectedMonthlyBenefit + spousalMonthlyAtFra;

  const endMonths = longevityAge * 12;
  const lifetimeAt62 = cumulativeBenefitToAge(
    benefitAt62,
    62 * 12,
    endMonths,
    colaRate,
    input.applyColaInBreakeven
  );
  const lifetimeAtFra = cumulativeBenefitToAge(
    benefitAtFra,
    fra.totalMonths,
    endMonths,
    colaRate,
    input.applyColaInBreakeven
  );
  const lifetimeAt70 = cumulativeBenefitToAge(
    benefitAt70,
    70 * 12,
    endMonths,
    colaRate,
    input.applyColaInBreakeven
  );
  const lifetimeAtSelected = cumulativeBenefitToAge(
    selectedMonthlyBenefit,
    selectedClaimAge * 12,
    endMonths,
    colaRate,
    input.applyColaInBreakeven
  );

  const breakEvenFraVs62Age = findCrossoverAge(
    benefitAt62,
    62 * 12,
    benefitAtFra,
    fra.totalMonths,
    colaRate,
    input.applyColaInBreakeven
  );
  const breakEven70Vs62Age = findCrossoverAge(
    benefitAt62,
    62 * 12,
    benefitAt70,
    70 * 12,
    colaRate,
    input.applyColaInBreakeven
  );
  const breakEven70VsFraAge = findCrossoverAge(
    benefitAtFra,
    fra.totalMonths,
    benefitAt70,
    70 * 12,
    colaRate,
    input.applyColaInBreakeven
  );

  const claimAgeTable: ClaimAgeRow[] = [];
  for (let age = 62; age <= 70; age++) {
    const fac = claimingFactorForMonths(age * 12, fra.totalMonths);
    const mo = piaAtFra * fac;
    claimAgeTable.push({
      age,
      factorPct: fac * 100,
      monthlyBenefit: mo,
      annualBenefit: mo * 12,
      lifetimeToLongevity: cumulativeBenefitToAge(
        mo,
        age * 12,
        endMonths,
        colaRate,
        input.applyColaInBreakeven
      ),
    });
  }

  const cumulativeSeries: CumulativeAgePoint[] = [];
  for (let age = 62; age <= 95; age++) {
    const m = age * 12;
    cumulativeSeries.push({
      age,
      cum62: cumulativeBenefitToAge(benefitAt62, 62 * 12, m, colaRate, input.applyColaInBreakeven),
      cumFra: cumulativeBenefitToAge(
        benefitAtFra,
        fra.totalMonths,
        m,
        colaRate,
        input.applyColaInBreakeven
      ),
      cum70: cumulativeBenefitToAge(benefitAt70, 70 * 12, m, colaRate, input.applyColaInBreakeven),
    });
  }

  return {
    birthYear,
    currentAge2026,
    fraYears: fra.years,
    fraExtraMonths: fra.extraMonths,
    fraDecimal,
    cappedAnnualEarnings,
    aime,
    piaAtFra,
    selectedClaimAge,
    selectedFactorPct: fSel * 100,
    selectedMonthlyBenefit,
    selectedAnnualBenefit: selectedMonthlyBenefit * 12,
    benefitAt62,
    benefitAtFra,
    benefitAt70,
    spousalMonthlyAtFra,
    combinedHouseholdMonthly,
    lifetimeAt62,
    lifetimeAtFra,
    lifetimeAt70,
    lifetimeAtSelected,
    breakEvenFraVs62Age,
    breakEven70Vs62Age,
    breakEven70VsFraAge,
    claimAgeTable,
    cumulativeSeries,
  };
}

/**
 * Mode 3: 2026 Retirement Earnings Test ($24,480 / $65,160) & IRS Pub 915 Provisional Income Taxation.
 */
export function evaluateEarningsTestAndTaxes(input: EarningsAndTaxInput): EarningsAndTaxResult {
  const annualSS = Math.max(0, input.annualSocialSecurity);
  const otherInc = Math.max(0, input.otherTaxableIncome);
  const exemptInt = Math.max(0, input.taxExemptInterest);
  const wages = Math.max(0, input.currentWorkWages);
  const taxRate = Math.max(0, Math.min(50, input.marginalTaxRatePct)) / 100;

  let earningsTestLimit: number | null = null;
  let withheldAnnual = 0;
  if (input.earningsTestStage === "under_fra") {
    earningsTestLimit = SSA_2026_CONSTANTS.earningsTestUnderFra;
    withheldAnnual = Math.min(annualSS, Math.max(0, wages - earningsTestLimit) / 2);
  } else if (input.earningsTestStage === "year_of_fra") {
    earningsTestLimit = SSA_2026_CONSTANTS.earningsTestFraYear;
    withheldAnnual = Math.min(annualSS, Math.max(0, wages - earningsTestLimit) / 3);
  }

  // IRS Pub 915 Provisional Income = Other AGI + Tax-Exempt Interest + 50% of SS
  const provisionalIncome = otherInc + exemptInt + 0.5 * annualSS;
  const t1 =
    input.filingStatus === "married"
      ? SSA_2026_CONSTANTS.provisionalMfj50
      : SSA_2026_CONSTANTS.provisionalSingle50;
  const t2 =
    input.filingStatus === "married"
      ? SSA_2026_CONSTANTS.provisionalMfj85
      : SSA_2026_CONSTANTS.provisionalSingle85;

  let taxableSS = 0;
  let taxTier: EarningsAndTaxResult["taxTier"] = "0%";
  if (provisionalIncome > t2) {
    taxTier = "up_to_85%";
    const baseCap = Math.min(0.5 * annualSS, 0.5 * (t2 - t1));
    taxableSS = Math.min(0.85 * annualSS, 0.85 * (provisionalIncome - t2) + baseCap);
  } else if (provisionalIncome > t1) {
    taxTier = "up_to_50%";
    taxableSS = Math.min(0.5 * annualSS, 0.5 * (provisionalIncome - t1));
  }

  const taxablePctOfBenefit = annualSS > 0 ? (taxableSS / annualSS) * 100 : 0;
  const estimatedFederalTaxOnSS = taxableSS * taxRate;
  const netAnnualAfterTaxSS = Math.max(0, annualSS - estimatedFederalTaxOnSS);

  return {
    earningsTestLimit,
    earningsTestWithheldAnnual: withheldAnnual,
    earningsTestWithheldMonthly: withheldAnnual / 12,
    provisionalIncome,
    taxableSocialSecurity: taxableSS,
    taxablePctOfBenefit,
    taxTier,
    estimatedFederalTaxOnSS,
    netAnnualAfterTaxSS,
    netMonthlyAfterTaxSS: netAnnualAfterTaxSS / 12,
  };
}

export interface SocialSecurityCsvHeaders {
  claimAge: string;
  pctOfPia: string;
  monthlyBenefit: string;
  annualBenefit: string;
  lifetimeTotal: string;
}

function escapeCsv(v: string | number): string {
  const s = String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generateSocialSecurityCsv(
  result: SocialSecurityResult,
  headers: SocialSecurityCsvHeaders
): string {
  const rows: string[] = [
    [
      headers.claimAge,
      headers.pctOfPia,
      headers.monthlyBenefit,
      headers.annualBenefit,
      headers.lifetimeTotal,
    ]
      .map(escapeCsv)
      .join(","),
  ];

  for (const row of result.claimAgeTable) {
    rows.push(
      [
        row.age,
        `${row.factorPct.toFixed(1)}%`,
        row.monthlyBenefit.toFixed(2),
        row.annualBenefit.toFixed(2),
        row.lifetimeToLongevity.toFixed(2),
      ]
        .map(escapeCsv)
        .join(",")
    );
  }
  return rows.join("\r\n");
}
