/**
 * 2026 Multi-Country Progressive Income Tax Engine (Pure TypeScript, Zero Dependencies)
 *
 * Statutory 2026 Regimes:
 *  - US: IRS 2026 Federal Brackets (Single/MFJ/HOH) + Standard/Itemized + State/Local + FICA (SS $184,500 cap + Medicare/Addl)
 *  - ES: Spain 2026 Combined IRPF Progressive Scale (19%-47%) + Mínimo Personal + Gastos Deducibles + Seguridad Social (6.48%)
 *  - FR: France 2026 Barème Progressif (0%-45%) + 10% Abattement + Quotient Familial (Parts) + Cotisations Sociales (22%)
 *  - DE: Germany 2026 § 32a EStG 5-Zone Formula + Ehegattensplitting + Soli (Milderungszone) + Kirchensteuer + Sozialversicherung
 *  - UK: HMRC 2026/27 Bands (20%/40%/45%) + Personal Allowance £100k Taper (60% Trap) + Class 1 National Insurance (8%/2%)
 *
 * Modes:
 *  1. 2026 Progressive Income Tax & Take-Home Pay (Annual / Monthly / Biweekly / Weekly + Bracket Waterfall + RFC-4180 CSV)
 *  2. Bonus / Raise Marginal Tax Impact & Pre-Tax Shield (401(k)/HSA/PER/bAV) Optimizer
 *  3. Side-by-Side Scenario Comparator (State / Filing Status / Country Relocation)
 */

export type TaxCountryCode = 'US' | 'ES' | 'FR' | 'DE' | 'UK';
export type TaxCurrencyCode = 'USD' | 'EUR' | 'GBP';
export type FilingStatus = 'single' | 'married' | 'hoh';
export type DeductionMode = 'standard' | 'custom';
export type IncomeTaxTab = 'calculator' | 'raiseShield' | 'compare';

export interface IncomeTaxInputs {
  country: TaxCountryCode;
  grossIncome: number;
  filingStatus: FilingStatus;
  deductionMode: DeductionMode;
  customDeduction: number;
  preTaxContributions: number;
  stateLocalRatePct: number; // US State/Local %, DE Kirchensteuer % (0/8/9), ES/FR/UK regional adjustment %
  includeSocialSecurity: boolean;
  familyParts?: number; // FR Quotient Familial override (default derived from filingStatus)
}

export interface TaxBracketSlice {
  label: string;
  ratePct: number;
  lower: number;
  upper: number | null;
  taxableInBracket: number;
  taxInBracket: number;
}

export interface IncomeTaxResult {
  country: TaxCountryCode;
  currency: TaxCurrencyCode;
  grossIncome: number;
  preTaxContributions: number;
  appliedDeduction: number;
  taxableIncome: number;
  nationalIncomeTax: number;
  stateLocalTax: number;
  surtax: number; // DE Solidaritätszuschlag
  socialSecurityTax: number;
  totalIncomeTaxOnly: number;
  totalTaxAndSocial: number;
  netAnnual: number;
  netMonthly: number;
  netBiweekly: number;
  netWeekly: number;
  effectiveIncomeTaxRatePct: number;
  totalBurdenRatePct: number;
  marginalIncomeTaxRatePct: number;
  marginalCombinedRatePct: number;
  brackets: TaxBracketSlice[];
}

export interface RaiseShieldInputs {
  base: IncomeTaxInputs;
  bonusOrRaiseAmount: number;
  extraPreTaxAmount: number;
}

export interface RaiseShieldResult {
  baseResult: IncomeTaxResult;
  afterRaiseResult: IncomeTaxResult;
  raiseGross: number;
  raiseExtraTax: number;
  raiseNetKeep: number;
  raiseEffectiveTaxPct: number;
  bracketIncreased: boolean;
  afterShieldResult: IncomeTaxResult;
  shieldContribution: number;
  shieldTaxSaved: number;
  shieldNetPaycheckCost: number;
  shieldInstantReturnPct: number;
}

export interface TaxCompareResult {
  scenarioA: IncomeTaxResult;
  scenarioB: IncomeTaxResult;
  netAnnualDiffBMinusA: number;
  netMonthlyDiffBMinusA: number;
  totalTaxDiffBMinusA: number;
  burdenRateDiffBMinusA: number;
}

export interface CountryTaxMeta {
  code: TaxCountryCode;
  currency: TaxCurrencyCode;
  symbol: string;
  defaultGross: number;
  defaultStateRate: number;
  defaultPreTax: number;
  standardDeductionSingle: number;
  standardDeductionMarried: number;
}

export const COUNTRY_TAX_META: Record<TaxCountryCode, CountryTaxMeta> = {
  US: {
    code: 'US',
    currency: 'USD',
    symbol: '$',
    defaultGross: 85000,
    defaultStateRate: 5.0,
    defaultPreTax: 6000,
    standardDeductionSingle: 16100,
    standardDeductionMarried: 32200,
  },
  ES: {
    code: 'ES',
    currency: 'EUR',
    symbol: '€',
    defaultGross: 45000,
    defaultStateRate: 0,
    defaultPreTax: 1500,
    standardDeductionSingle: 2000,
    standardDeductionMarried: 5400,
  },
  FR: {
    code: 'FR',
    currency: 'EUR',
    symbol: '€',
    defaultGross: 50000,
    defaultStateRate: 0,
    defaultPreTax: 0,
    standardDeductionSingle: 3900,
    standardDeductionMarried: 3900,
  },
  DE: {
    code: 'DE',
    currency: 'EUR',
    symbol: '€',
    defaultGross: 60000,
    defaultStateRate: 0,
    defaultPreTax: 0,
    standardDeductionSingle: 1230,
    standardDeductionMarried: 2460,
  },
  UK: {
    code: 'UK',
    currency: 'GBP',
    symbol: '£',
    defaultGross: 55000,
    defaultStateRate: 0,
    defaultPreTax: 3000,
    standardDeductionSingle: 12570,
    standardDeductionMarried: 12570,
  },
};

interface BracketDef {
  lower: number;
  upper: number | null;
  rate: number; // decimal e.g. 0.22
}

const US_2026_STD_DED: Record<FilingStatus, number> = {
  single: 16100,
  married: 32200,
  hoh: 24150,
};

const US_2026_BRACKETS: Record<FilingStatus, BracketDef[]> = {
  single: [
    { lower: 0, upper: 12400, rate: 0.1 },
    { lower: 12400, upper: 50400, rate: 0.12 },
    { lower: 50400, upper: 105700, rate: 0.22 },
    { lower: 105700, upper: 201775, rate: 0.24 },
    { lower: 201775, upper: 256225, rate: 0.32 },
    { lower: 256225, upper: 640600, rate: 0.35 },
    { lower: 640600, upper: null, rate: 0.37 },
  ],
  married: [
    { lower: 0, upper: 24800, rate: 0.1 },
    { lower: 24800, upper: 100800, rate: 0.12 },
    { lower: 100800, upper: 211400, rate: 0.22 },
    { lower: 211400, upper: 403550, rate: 0.24 },
    { lower: 403550, upper: 512450, rate: 0.32 },
    { lower: 512450, upper: 768700, rate: 0.35 },
    { lower: 768700, upper: null, rate: 0.37 },
  ],
  hoh: [
    { lower: 0, upper: 17700, rate: 0.1 },
    { lower: 17700, upper: 67450, rate: 0.12 },
    { lower: 67450, upper: 105700, rate: 0.22 },
    { lower: 105700, upper: 201750, rate: 0.24 },
    { lower: 201750, upper: 256200, rate: 0.32 },
    { lower: 256200, upper: 640600, rate: 0.35 },
    { lower: 640600, upper: null, rate: 0.37 },
  ],
};

const ES_2026_IRPF_BRACKETS: BracketDef[] = [
  { lower: 0, upper: 12450, rate: 0.19 },
  { lower: 12450, upper: 20200, rate: 0.24 },
  { lower: 20200, upper: 35200, rate: 0.3 },
  { lower: 35200, upper: 60000, rate: 0.37 },
  { lower: 60000, upper: 300000, rate: 0.45 },
  { lower: 300000, upper: null, rate: 0.47 },
];

const FR_2026_BAREME_PER_PART: BracketDef[] = [
  { lower: 0, upper: 11497, rate: 0 },
  { lower: 11497, upper: 29315, rate: 0.11 },
  { lower: 29315, upper: 83823, rate: 0.3 },
  { lower: 83823, upper: 180294, rate: 0.41 },
  { lower: 180294, upper: null, rate: 0.45 },
];

function clampFinite(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function evaluateProgressiveBrackets(
  taxable: number,
  defs: BracketDef[],
  multiplier = 1
): { totalTax: number; slices: TaxBracketSlice[] } {
  const base = Math.max(0, taxable);
  let totalTax = 0;
  const slices: TaxBracketSlice[] = [];

  for (const b of defs) {
    const lo = b.lower * multiplier;
    const hi = b.upper === null ? null : b.upper * multiplier;
    const inBracket =
      base <= lo ? 0 : hi === null ? base - lo : Math.max(0, Math.min(base, hi) - lo);
    const tax = inBracket * b.rate;
    totalTax += tax;
    slices.push({
      label: `${(b.rate * 100).toFixed(0)}%`,
      ratePct: b.rate * 100,
      lower: lo,
      upper: hi,
      taxableInBracket: inBracket,
      taxInBracket: tax,
    });
  }
  return { totalTax, slices };
}

/**
 * Exact Germany § 32a EStG 2026 progressive income tax formula (single tariff)
 */
function calcGermanESt2026Single(zve: number): number {
  const x = Math.floor(Math.max(0, zve));
  if (x <= 12348) return 0;
  if (x <= 17799) {
    const y = (x - 12348) / 10000;
    return (914.51 * y + 1400) * y;
  }
  if (x <= 69878) {
    const z = (x - 17799) / 10000;
    return (173.1 * z + 2397) * z + 1034.87;
  }
  if (x <= 277825) {
    return 0.42 * x - 11135.63;
  }
  return 0.45 * x - 19470.38;
}

function buildGermanZoneSlices(zve: number, isMarried: boolean): TaxBracketSlice[] {
  const mult = isMarried ? 2 : 1;
  const splitZve = Math.max(0, zve) / mult;
  const zones: { label: string; ratePct: number; lo: number; hi: number | null }[] = [
    { label: '0%', ratePct: 0, lo: 0, hi: 12348 },
    { label: '14–24%', ratePct: 19, lo: 12348, hi: 17799 },
    { label: '24–42%', ratePct: 33, lo: 17799, hi: 69878 },
    { label: '42%', ratePct: 42, lo: 69878, hi: 277825 },
    { label: '45%', ratePct: 45, lo: 277825, hi: null },
  ];

  return zones.map((z) => {
    const effLo = z.lo;
    const effHi = z.hi;
    const inZoneSingle =
      splitZve <= effLo
        ? 0
        : effHi === null
        ? splitZve - effLo
        : Math.max(0, Math.min(splitZve, effHi) - effLo);
    const upperCap = effHi === null ? splitZve : Math.min(splitZve, effHi);
    const taxSingle =
      inZoneSingle > 0 ? Math.max(0, calcGermanESt2026Single(upperCap) - calcGermanESt2026Single(effLo)) : 0;

    return {
      label: z.label,
      ratePct: z.ratePct,
      lower: effLo * mult,
      upper: effHi === null ? null : effHi * mult,
      taxableInBracket: inZoneSingle * mult,
      taxInBracket: taxSingle * mult,
    };
  });
}

interface CoreTaxEval {
  currency: TaxCurrencyCode;
  appliedDeduction: number;
  taxableIncome: number;
  nationalIncomeTax: number;
  stateLocalTax: number;
  surtax: number;
  socialSecurityTax: number;
  brackets: TaxBracketSlice[];
}

function evaluateCountryTax(inputs: IncomeTaxInputs): CoreTaxEval {
  const gross = clampFinite(inputs.grossIncome, 0, 50_000_000);
  const preTax = clampFinite(inputs.preTaxContributions, 0, gross);
  const stateRate = clampFinite(inputs.stateLocalRatePct, 0, 25);
  const customDed = clampFinite(inputs.customDeduction, 0, gross);

  if (inputs.country === 'US') {
    const stdDed = US_2026_STD_DED[inputs.filingStatus];
    const appliedDeduction = inputs.deductionMode === 'standard' ? stdDed : customDed;
    const taxableIncome = Math.max(0, gross - preTax - appliedDeduction);
    const { totalTax, slices } = evaluateProgressiveBrackets(taxableIncome, US_2026_BRACKETS[inputs.filingStatus]);
    const stateLocalTax = taxableIncome * (stateRate / 100);

    let socialSecurityTax = 0;
    if (inputs.includeSocialSecurity && gross > 0) {
      const ssTax = Math.min(gross, 184500) * 0.062;
      const medThreshold = inputs.filingStatus === 'married' ? 250000 : 200000;
      const medTax = gross * 0.0145 + Math.max(0, gross - medThreshold) * 0.009;
      socialSecurityTax = ssTax + medTax;
    }

    return {
      currency: 'USD',
      appliedDeduction,
      taxableIncome,
      nationalIncomeTax: totalTax,
      stateLocalTax,
      surtax: 0,
      socialSecurityTax,
      brackets: slices,
    };
  }

  if (inputs.country === 'ES') {
    // Spain 2026 IRPF + Seguridad Social (6.48% capped at 61,214 EUR base)
    const socialSecurityTax = inputs.includeSocialSecurity ? Math.min(gross, 61214) * 0.0648 : 0;
    const workExpDeduction = Math.min(2000, Math.max(0, gross - socialSecurityTax));
    const jointReduction = inputs.filingStatus === 'married' ? 3400 : inputs.filingStatus === 'hoh' ? 2150 : 0;
    const stdDed = workExpDeduction + jointReduction;
    const appliedDeduction = inputs.deductionMode === 'standard' ? stdDed : customDed;
    const taxableIncome = Math.max(0, gross - socialSecurityTax - preTax - appliedDeduction);

    const { totalTax: grossScaleTax, slices } = evaluateProgressiveBrackets(taxableIncome, ES_2026_IRPF_BRACKETS);
    // Mínimo personal 5,550 EUR taxed at first bracket (19% = 1,054.50 EUR)
    const minPersonalCredit = Math.min(taxableIncome, 5550) * 0.19;
    const nationalIncomeTax = Math.max(0, grossScaleTax - minPersonalCredit);
    const stateLocalTax = taxableIncome * (stateRate / 100);

    return {
      currency: 'EUR',
      appliedDeduction,
      taxableIncome,
      nationalIncomeTax,
      stateLocalTax,
      surtax: 0,
      socialSecurityTax,
      brackets: slices,
    };
  }

  if (inputs.country === 'FR') {
    // France 2026 Barème progressif + 10% Abattement + Quotient Familial + Cotisations sociales (22%)
    const socialSecurityTax = inputs.includeSocialSecurity ? gross * 0.22 : 0;
    const netBeforeAbattement = Math.max(0, gross - socialSecurityTax - preTax);
    const abattement10 =
      netBeforeAbattement > 0 ? Math.min(14426, Math.max(Math.min(472, netBeforeAbattement), netBeforeAbattement * 0.1)) : 0;
    const appliedDeduction = inputs.deductionMode === 'standard' ? abattement10 : customDed;
    const taxableIncome = Math.max(0, netBeforeAbattement - appliedDeduction);

    const parts =
      inputs.familyParts && inputs.familyParts >= 1
        ? clampFinite(inputs.familyParts, 1, 6)
        : inputs.filingStatus === 'married'
        ? 2
        : inputs.filingStatus === 'hoh'
        ? 1.5
        : 1;

    const { totalTax, slices } = evaluateProgressiveBrackets(taxableIncome, FR_2026_BAREME_PER_PART, parts);
    const stateLocalTax = taxableIncome * (stateRate / 100);

    return {
      currency: 'EUR',
      appliedDeduction,
      taxableIncome,
      nationalIncomeTax: totalTax,
      stateLocalTax,
      surtax: 0,
      socialSecurityTax,
      brackets: slices,
    };
  }

  if (inputs.country === 'DE') {
    // Germany 2026 § 32a EStG + Ehegattensplitting + Soli + Kirchensteuer + Sozialversicherung
    let socialSecurityTax = 0;
    if (inputs.includeSocialSecurity && gross > 0) {
      const rvAlvBase = Math.min(gross, 101400); // 2026 RV/ALV BBG
      const kvPvBase = Math.min(gross, 69750); // 2026 KV/PV BBG
      socialSecurityTax = rvAlvBase * (0.093 + 0.013) + kvPvBase * (0.0855 + 0.018);
    }

    const pauschbetrag = inputs.filingStatus === 'married' ? 2460 : 1230;
    const deductibleSocial = inputs.includeSocialSecurity ? socialSecurityTax * 0.88 : 0;
    const stdDed = pauschbetrag + deductibleSocial;
    const appliedDeduction = inputs.deductionMode === 'standard' ? stdDed : customDed;
    const taxableIncome = Math.max(0, gross - preTax - appliedDeduction);

    const isMarried = inputs.filingStatus === 'married';
    const nationalIncomeTax = isMarried
      ? 2 * calcGermanESt2026Single(taxableIncome / 2)
      : calcGermanESt2026Single(taxableIncome);

    // Solidaritätszuschlag 2026 (Freigrenze 20,350 EUR single / 40,700 EUR married, Milderungszone 11.9%)
    const soliThreshold = isMarried ? 40700 : 20350;
    const surtax =
      nationalIncomeTax > soliThreshold
        ? Math.min(nationalIncomeTax * 0.055, (nationalIncomeTax - soliThreshold) * 0.119)
        : 0;

    // Kirchensteuer (0%, 8% BY/BW, or 9% other Bundesländer — % of ESt)
    const stateLocalTax = nationalIncomeTax * (stateRate / 100);
    const brackets = buildGermanZoneSlices(taxableIncome, isMarried);

    return {
      currency: 'EUR',
      appliedDeduction,
      taxableIncome,
      nationalIncomeTax,
      stateLocalTax,
      surtax,
      socialSecurityTax,
      brackets,
    };
  }

  // UK HMRC 2026/27 (Personal Allowance £12,570 tapered above £100,000 + Class 1 NI)
  const adjustedNetIncome = Math.max(0, gross - preTax);
  const paReduction = adjustedNetIncome > 100000 ? Math.min(12570, (adjustedNetIncome - 100000) / 2) : 0;
  const effectivePA = Math.max(0, 12570 - paReduction);
  const appliedDeduction = inputs.deductionMode === 'standard' ? effectivePA : customDed;
  const taxableIncome = Math.max(0, adjustedNetIncome - appliedDeduction);

  const ukBands: BracketDef[] = [
    { lower: 0, upper: 37700, rate: 0.2 },
    { lower: 37700, upper: 125140, rate: 0.4 },
    { lower: 125140, upper: null, rate: 0.45 },
  ];
  const { totalTax, slices } = evaluateProgressiveBrackets(taxableIncome, ukBands);
  const stateLocalTax = taxableIncome * (stateRate / 100);

  let socialSecurityTax = 0;
  if (inputs.includeSocialSecurity && gross > 12570) {
    const niMain = Math.max(0, Math.min(gross, 50270) - 12570) * 0.08;
    const niUpper = Math.max(0, gross - 50270) * 0.02;
    socialSecurityTax = niMain + niUpper;
  }

  return {
    currency: 'GBP',
    appliedDeduction,
    taxableIncome,
    nationalIncomeTax: totalTax,
    stateLocalTax,
    surtax: 0,
    socialSecurityTax,
    brackets: slices,
  };
}

/**
 * Mode 1: Full 2026 Progressive Income Tax & Take-Home Pay Calculation
 */
export function calculateIncomeTax(inputs: IncomeTaxInputs): IncomeTaxResult {
  const gross = clampFinite(inputs.grossIncome, 0, 50_000_000);
  const preTax = clampFinite(inputs.preTaxContributions, 0, gross);
  const core = evaluateCountryTax({ ...inputs, grossIncome: gross, preTaxContributions: preTax });

  const totalIncomeTaxOnly = core.nationalIncomeTax + core.stateLocalTax + core.surtax;
  const totalTaxAndSocial = totalIncomeTaxOnly + core.socialSecurityTax;
  const netAnnual = Math.max(0, gross - preTax - totalTaxAndSocial);

  const effectiveIncomeTaxRatePct = gross > 0 ? (totalIncomeTaxOnly / gross) * 100 : 0;
  const totalBurdenRatePct = gross > 0 ? (totalTaxAndSocial / gross) * 100 : 0;

  // Exact numerical marginal rate via +$100 delta (captures DE linear zones & UK 60% taper accurately!)
  let marginalIncomeTaxRatePct = 0;
  let marginalCombinedRatePct = 0;
  if (gross > 0) {
    const delta = 100;
    const bumped = evaluateCountryTax({ ...inputs, grossIncome: gross + delta, preTaxContributions: preTax });
    const dIncomeTax =
      bumped.nationalIncomeTax + bumped.stateLocalTax + bumped.surtax - totalIncomeTaxOnly;
    const dTotal = dIncomeTax + (bumped.socialSecurityTax - core.socialSecurityTax);
    marginalIncomeTaxRatePct = Math.max(0, (dIncomeTax / delta) * 100);
    marginalCombinedRatePct = Math.max(0, (dTotal / delta) * 100);
  }

  return {
    country: inputs.country,
    currency: core.currency,
    grossIncome: gross,
    preTaxContributions: preTax,
    appliedDeduction: core.appliedDeduction,
    taxableIncome: core.taxableIncome,
    nationalIncomeTax: core.nationalIncomeTax,
    stateLocalTax: core.stateLocalTax,
    surtax: core.surtax,
    socialSecurityTax: core.socialSecurityTax,
    totalIncomeTaxOnly,
    totalTaxAndSocial,
    netAnnual,
    netMonthly: netAnnual / 12,
    netBiweekly: netAnnual / 26,
    netWeekly: netAnnual / 52,
    effectiveIncomeTaxRatePct,
    totalBurdenRatePct,
    marginalIncomeTaxRatePct,
    marginalCombinedRatePct,
    brackets: core.brackets,
  };
}

/**
 * Mode 2: Bonus / Raise Marginal Impact & Pre-Tax Shield Optimizer
 */
export function analyzeRaiseAndShield(inputs: RaiseShieldInputs): RaiseShieldResult {
  const baseResult = calculateIncomeTax(inputs.base);
  const raiseGross = clampFinite(inputs.bonusOrRaiseAmount, 0, 10_000_000);
  const afterRaiseResult = calculateIncomeTax({
    ...inputs.base,
    grossIncome: baseResult.grossIncome + raiseGross,
  });

  const raiseExtraTax = Math.max(0, afterRaiseResult.totalTaxAndSocial - baseResult.totalTaxAndSocial);
  const raiseNetKeep = Math.max(0, raiseGross - raiseExtraTax);
  const raiseEffectiveTaxPct = raiseGross > 0 ? (raiseExtraTax / raiseGross) * 100 : 0;
  const bracketIncreased =
    afterRaiseResult.marginalIncomeTaxRatePct > baseResult.marginalIncomeTaxRatePct + 0.5;

  const maxExtraPreTax = Math.max(0, baseResult.grossIncome - baseResult.preTaxContributions);
  const shieldContribution = clampFinite(inputs.extraPreTaxAmount, 0, maxExtraPreTax);
  const afterShieldResult = calculateIncomeTax({
    ...inputs.base,
    preTaxContributions: baseResult.preTaxContributions + shieldContribution,
  });

  const shieldTaxSaved = Math.max(0, baseResult.totalTaxAndSocial - afterShieldResult.totalTaxAndSocial);
  const shieldNetPaycheckCost = Math.max(0, shieldContribution - shieldTaxSaved);
  const shieldInstantReturnPct =
    shieldNetPaycheckCost > 0 ? (shieldTaxSaved / shieldNetPaycheckCost) * 100 : 0;

  return {
    baseResult,
    afterRaiseResult,
    raiseGross,
    raiseExtraTax,
    raiseNetKeep,
    raiseEffectiveTaxPct,
    bracketIncreased,
    afterShieldResult,
    shieldContribution,
    shieldTaxSaved,
    shieldNetPaycheckCost,
    shieldInstantReturnPct,
  };
}

/**
 * Mode 3: Side-by-Side Scenario Comparator (State / Filing Status / Country)
 */
export function compareTaxScenarios(
  inputsA: IncomeTaxInputs,
  inputsB: IncomeTaxInputs
): TaxCompareResult {
  const scenarioA = calculateIncomeTax(inputsA);
  const scenarioB = calculateIncomeTax(inputsB);

  return {
    scenarioA,
    scenarioB,
    netAnnualDiffBMinusA: scenarioB.netAnnual - scenarioA.netAnnual,
    netMonthlyDiffBMinusA: scenarioB.netMonthly - scenarioA.netMonthly,
    totalTaxDiffBMinusA: scenarioB.totalTaxAndSocial - scenarioA.totalTaxAndSocial,
    burdenRateDiffBMinusA: scenarioB.totalBurdenRatePct - scenarioA.totalBurdenRatePct,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export interface TaxCsvHeaders {
  bracket: string;
  rate: string;
  taxableAmount: string;
  taxAmount: string;
}

export function buildIncomeTaxCsv(result: IncomeTaxResult, headers: TaxCsvHeaders): string {
  const head = [headers.bracket, headers.rate, headers.taxableAmount, headers.taxAmount]
    .map(csvEscape)
    .join(',');

  const rows = result.brackets.map((b) => {
    const rangeStr = b.upper === null ? `${Math.round(b.lower)}+` : `${Math.round(b.lower)} - ${Math.round(b.upper)}`;
    return [rangeStr, `${b.ratePct.toFixed(1)}%`, b.taxableInBracket.toFixed(2), b.taxInBracket.toFixed(2)]
      .map(csvEscape)
      .join(',');
  });

  return [head, ...rows].join('\r\n');
}
