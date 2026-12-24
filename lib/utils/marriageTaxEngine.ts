/**
 * 2026 Multi-Country Marriage Tax Penalty & Bonus Engine (Pure TypeScript, Zero Dependencies)
 *
 * Statutory 2026 Regimes (aligned with incomeTaxEngine.ts):
 *  - US: IRS 2026 Rev. Proc. 2025-32 (Single / MFJ / MFS) + Standard vs. Itemized + SALT Cap Penalty
 *        ($10k or $40k) + 0.9% Add'l Medicare ($200k vs $250k) + 3.8% NIIT + Child Tax Credit + State Tax
 *  - ES: Spain 2026 IRPF (Declaración Individual vs. Conjunta) + €3,400 Reducción Conjunta + €5,550 Mínimo
 *        Personal + €2,000 Gastos Deducibles + Mínimo por Descendientes + Seguridad Social (6.48%)
 *  - FR: France 2026 Barème Progressif (0%-45%) + 10% Abattement + Quotient Familial (2 parts + children w/
 *        €1,791 plafonnement) + Exact 2026 Décote (€889 single vs €1,470 couple) + Taux PAS Individualisé
 *  - DE: Germany 2026 § 32a EStG Ehegattensplitting (5-Zone Formula, Grundfreibetrag €12,348) + Soli
 *        (€20,350 vs €40,700) + Kirchensteuer (0/8/9%) + Steuerklassen Simulator (IV/IV, III/V, IV+Faktor)
 *
 * Modes:
 *  1. Penalty vs. Bonus Comparator (Two Singles vs. Married Jointly vs. Married Separately/Individual) + CSV
 *  2. Income Split Sensitivity Curve (100%/0% -> 50%/50% at constant household income)
 *  3. Filing Strategy & Tax-Class Optimizer (US MFJ/MFS/401k, ES Individual/Conjunta, FR PAS, DE Steuerklassen)
 */

export type MarriageTaxCountry = 'US' | 'ES' | 'FR' | 'DE';
export type MarriageTaxCurrency = 'USD' | 'EUR';
export type MarriageTaxTab = 'compare' | 'split' | 'optimize';
export type MarriageDeductionMode = 'standard' | 'itemized';

export interface MarriageTaxInputs {
  country: MarriageTaxCountry;
  partner1Income: number;
  partner2Income: number;
  partner1PreTax: number;
  partner2PreTax: number;
  dependentChildren: number;
  deductionMode: MarriageDeductionMode;
  partner1ItemizedOther: number;
  partner2ItemizedOther: number;
  partner1Salt: number;
  partner2Salt: number;
  usSaltCap: 10000 | 40000;
  investmentIncomeTotal: number;
  stateLocalRatePct: number; // US flat state tax % OR DE Kirchensteuer (0 / 8 / 9%)
  includeSocialDeductions: boolean; // ES/FR/DE: deduct statutory social contributions from gross salary
}

export interface MarriageTaxDrivers {
  bracketAndDeductionDiff: number; // Joint - Single core income tax difference
  surtaxOrDecoteDiff: number; // US Add'l Medicare + NIIT, FR Décote effect, DE Soli difference
  stateOrChurchDiff: number; // US state tax or DE Kirchensteuer difference
}

export interface MarriageTaxResult {
  country: MarriageTaxCountry;
  currency: MarriageTaxCurrency;
  combinedGrossIncome: number;
  partner1SingleTax: number;
  partner2SingleTax: number;
  combinedSingleTax: number;
  marriedJointTax: number;
  marriedSeparateTax: number;
  marriageDifference: number; // joint - combinedSingle (< 0 bonus, > 0 penalty)
  status: 'bonus' | 'penalty' | 'neutral';
  absoluteDifference: number;
  monthlyDifference: number;
  singleEffectiveRatePct: number;
  jointEffectiveRatePct: number;
  separateEffectiveRatePct: number;
  partner1MarginalRatePct: number;
  partner2MarginalRatePct: number;
  jointMarginalRatePct: number;
  jointTaxableIncome: number;
  partner1TaxableIncome: number;
  partner2TaxableIncome: number;
  recommendedFiling: 'joint' | 'separate';
  separateVsJointSavings: number; // positive when separate beats joint
  drivers: MarriageTaxDrivers;
}

export interface SplitSweepPoint {
  partner1SharePct: number; // 100, 90, ..., 50
  partner1Income: number;
  partner2Income: number;
  combinedSingleTax: number;
  marriedJointTax: number;
  difference: number; // < 0 bonus, > 0 penalty
}

export interface GermanTaxClassOption {
  code: 'IV/IV' | 'III/V' | 'IV+Faktor';
  annualWithheld: number;
  monthlyWithheld: number;
  trueAnnualTax: number;
  yearEndBalance: number; // > 0 refund (Erstattung), < 0 payment due (Nachzahlung)
  factorValue?: number;
}

export interface FrenchPasBreakdown {
  householdCommonRatePct: number;
  partner1IndividualRatePct: number;
  partner2IndividualRatePct: number;
  monthlyHouseholdTax: number;
  partner1MonthlyIndividualTax: number;
  partner2MonthlyIndividualTax: number;
}

export interface MarriageStrategyReport {
  country: MarriageTaxCountry;
  recommendedFiling: 'joint' | 'separate';
  annualSavingsVsAlternative: number;
  extraPreTax10kSavings: number; // tax saved by adding 10,000 (or 5,000 EU) extra pre-tax shield
  extraPreTaxTestAmount: number;
  saltPenaltyAmount: number; // US-specific SALT cap penalty (0 for non-US)
  germanTaxClasses?: GermanTaxClassOption[];
  frenchPas?: FrenchPasBreakdown;
}

export interface MarriageTaxPreset {
  id: 'usHighDual' | 'usSingleEarner' | 'esDualIrpf' | 'frAsymmetric' | 'frModestDecote' | 'deSplitting';
  country: MarriageTaxCountry;
  partner1Income: number;
  partner2Income: number;
  partner1PreTax: number;
  partner2PreTax: number;
  dependentChildren: number;
  deductionMode: MarriageDeductionMode;
  partner1ItemizedOther: number;
  partner2ItemizedOther: number;
  partner1Salt: number;
  partner2Salt: number;
  usSaltCap: 10000 | 40000;
  investmentIncomeTotal: number;
  stateLocalRatePct: number;
  includeSocialDeductions: boolean;
}

export const MARRIAGE_TAX_PRESETS: readonly MarriageTaxPreset[] = [
  {
    id: 'usHighDual',
    country: 'US',
    partner1Income: 420000,
    partner2Income: 420000,
    partner1PreTax: 24500,
    partner2PreTax: 24500,
    dependentChildren: 0,
    deductionMode: 'itemized',
    partner1ItemizedOther: 12000,
    partner2ItemizedOther: 12000,
    partner1Salt: 10000,
    partner2Salt: 10000,
    usSaltCap: 10000,
    investmentIncomeTotal: 40000,
    stateLocalRatePct: 5.0,
    includeSocialDeductions: true,
  },
  {
    id: 'usSingleEarner',
    country: 'US',
    partner1Income: 180000,
    partner2Income: 20000,
    partner1PreTax: 12000,
    partner2PreTax: 0,
    dependentChildren: 1,
    deductionMode: 'standard',
    partner1ItemizedOther: 0,
    partner2ItemizedOther: 0,
    partner1Salt: 0,
    partner2Salt: 0,
    usSaltCap: 10000,
    investmentIncomeTotal: 0,
    stateLocalRatePct: 4.5,
    includeSocialDeductions: true,
  },
  {
    id: 'esDualIrpf',
    country: 'ES',
    partner1Income: 45000,
    partner2Income: 35000,
    partner1PreTax: 1500,
    partner2PreTax: 1500,
    dependentChildren: 1,
    deductionMode: 'standard',
    partner1ItemizedOther: 0,
    partner2ItemizedOther: 0,
    partner1Salt: 0,
    partner2Salt: 0,
    usSaltCap: 10000,
    investmentIncomeTotal: 0,
    stateLocalRatePct: 0,
    includeSocialDeductions: true,
  },
  {
    id: 'frAsymmetric',
    country: 'FR',
    partner1Income: 65000,
    partner2Income: 18000,
    partner1PreTax: 0,
    partner2PreTax: 0,
    dependentChildren: 0,
    deductionMode: 'standard',
    partner1ItemizedOther: 0,
    partner2ItemizedOther: 0,
    partner1Salt: 0,
    partner2Salt: 0,
    usSaltCap: 10000,
    investmentIncomeTotal: 0,
    stateLocalRatePct: 0,
    includeSocialDeductions: false, // Net imposable before 10% abattement (standard French tax-return input)
  },
  {
    id: 'frModestDecote',
    country: 'FR',
    partner1Income: 20556,
    partner2Income: 20556,
    partner1PreTax: 0,
    partner2PreTax: 0,
    dependentChildren: 0,
    deductionMode: 'standard',
    partner1ItemizedOther: 0,
    partner2ItemizedOther: 0,
    partner1Salt: 0,
    partner2Salt: 0,
    usSaltCap: 10000,
    investmentIncomeTotal: 0,
    stateLocalRatePct: 0,
    includeSocialDeductions: false,
  },
  {
    id: 'deSplitting',
    country: 'DE',
    partner1Income: 95000,
    partner2Income: 25000,
    partner1PreTax: 0,
    partner2PreTax: 0,
    dependentChildren: 0,
    deductionMode: 'standard',
    partner1ItemizedOther: 0,
    partner2ItemizedOther: 0,
    partner1Salt: 0,
    partner2Salt: 0,
    usSaltCap: 10000,
    investmentIncomeTotal: 0,
    stateLocalRatePct: 0,
    includeSocialDeductions: true,
  },
] as const;

export const COUNTRY_CURRENCY: Record<MarriageTaxCountry, { currency: MarriageTaxCurrency; symbol: string }> = {
  US: { currency: 'USD', symbol: '$' },
  ES: { currency: 'EUR', symbol: '€' },
  FR: { currency: 'EUR', symbol: '€' },
  DE: { currency: 'EUR', symbol: '€' },
};

interface BracketDef {
  lower: number;
  upper: number | null;
  rate: number;
}

const US_2026_STD_SINGLE = 16100;
const US_2026_STD_MFJ = 32200;

const US_2026_SINGLE_BRACKETS: BracketDef[] = [
  { lower: 0, upper: 12400, rate: 0.1 },
  { lower: 12400, upper: 50400, rate: 0.12 },
  { lower: 50400, upper: 105700, rate: 0.22 },
  { lower: 105700, upper: 201775, rate: 0.24 },
  { lower: 201775, upper: 256225, rate: 0.32 },
  { lower: 256225, upper: 640600, rate: 0.35 },
  { lower: 640600, upper: null, rate: 0.37 },
];

const US_2026_MFJ_BRACKETS: BracketDef[] = [
  { lower: 0, upper: 24800, rate: 0.1 },
  { lower: 24800, upper: 100800, rate: 0.12 },
  { lower: 100800, upper: 211400, rate: 0.22 },
  { lower: 211400, upper: 403550, rate: 0.24 },
  { lower: 403550, upper: 512450, rate: 0.32 },
  { lower: 512450, upper: 768700, rate: 0.35 },
  { lower: 768700, upper: null, rate: 0.37 },
];

const US_2026_MFS_BRACKETS: BracketDef[] = [
  { lower: 0, upper: 12400, rate: 0.1 },
  { lower: 12400, upper: 50400, rate: 0.12 },
  { lower: 50400, upper: 105700, rate: 0.22 },
  { lower: 105700, upper: 201775, rate: 0.24 },
  { lower: 201775, upper: 256225, rate: 0.32 },
  { lower: 256225, upper: 384350, rate: 0.35 },
  { lower: 384350, upper: null, rate: 0.37 },
];

const ES_2026_IRPF_BRACKETS: BracketDef[] = [
  { lower: 0, upper: 12450, rate: 0.19 },
  { lower: 12450, upper: 20200, rate: 0.24 },
  { lower: 20200, upper: 35200, rate: 0.3 },
  { lower: 35200, upper: 60000, rate: 0.37 },
  { lower: 60000, upper: 300000, rate: 0.45 },
  { lower: 300000, upper: null, rate: 0.47 },
];

const FR_2026_BAREME: BracketDef[] = [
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

function evalBrackets(taxable: number, brackets: BracketDef[], multiplier = 1): number {
  const base = Math.max(0, taxable);
  let tax = 0;
  for (const b of brackets) {
    const lo = b.lower * multiplier;
    const hi = b.upper === null ? null : b.upper * multiplier;
    if (base > lo) {
      const span = hi === null ? base - lo : Math.min(base, hi) - lo;
      tax += Math.max(0, span) * b.rate;
    }
  }
  return tax;
}

/**
 * Germany 2026 § 32a EStG single progressive tariff
 */
export function calcGermanESt2026(zve: number): number {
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

function calcGermanSoli2026(est: number, isMarried: boolean): number {
  const threshold = isMarried ? 40700 : 20350;
  if (est <= threshold) return 0;
  return Math.min(est * 0.055, (est - threshold) * 0.119);
}

function calcGermanSocial2026(gross: number): number {
  if (gross <= 0) return 0;
  const rvAlvBase = Math.min(gross, 101400);
  const kvPvBase = Math.min(gross, 69750);
  return rvAlvBase * (0.093 + 0.013) + kvPvBase * (0.0855 + 0.018);
}

function calcSpainChildMinimo(children: number): number {
  const c = Math.max(0, Math.round(children));
  let total = 0;
  for (let i = 1; i <= c; i++) {
    if (i === 1) total += 2400;
    else if (i === 2) total += 2700;
    else if (i === 3) total += 4000;
    else total += 4500;
  }
  return total;
}

function calcFrenchTaxWithDecote(
  taxableIncome: number,
  baseParts: number,
  children: number,
  isCouple: boolean
): { grossTax: number; decote: number; netTax: number } {
  const c = Math.max(0, Math.round(children));
  const extraHalfParts = c <= 2 ? c : 2 + (c - 2) * 2;
  const totalParts = baseParts + extraHalfParts * 0.5;

  const taxBase = evalBrackets(taxableIncome, FR_2026_BAREME, baseParts);
  const taxFull = evalBrackets(taxableIncome, FR_2026_BAREME, totalParts);
  const maxAdvantage = extraHalfParts * 1791; // 2026 Plafonnement du Quotient Familial
  const grossTax = Math.max(taxFull, taxBase - maxAdvantage);

  let rawDecote = 0;
  if (grossTax > 0) {
    if (isCouple && grossTax < 3248) {
      rawDecote = Math.max(0, 1470 - 0.4525 * grossTax);
    } else if (!isCouple && grossTax < 1964) {
      rawDecote = Math.max(0, 889 - 0.4525 * grossTax);
    }
  }
  const decote = Math.min(grossTax, rawDecote);
  const netTax = Math.max(0, grossTax - decote);
  return { grossTax, decote, netTax };
}

function calcUsChildTaxCredit(magi: number, children: number, isJoint: boolean, rawTax: number): number {
  const c = Math.max(0, Math.round(children));
  if (c <= 0 || rawTax <= 0) return 0;
  const threshold = isJoint ? 400000 : 200000;
  const excess = Math.max(0, magi - threshold);
  const reduction = Math.ceil(excess / 1000) * 50;
  const maxCredit = Math.max(0, c * 2000 - reduction);
  return Math.min(rawTax, maxCredit);
}

interface CoreMarriageEval {
  partner1SingleTax: number;
  partner2SingleTax: number;
  marriedJointTax: number;
  marriedSeparateTax: number;
  partner1Taxable: number;
  partner2Taxable: number;
  jointTaxable: number;
  drivers: MarriageTaxDrivers;
}

function evaluateCore(inputs: MarriageTaxInputs): CoreMarriageEval {
  const p1 = clampFinite(inputs.partner1Income, 0, 25_000_000);
  const p2 = clampFinite(inputs.partner2Income, 0, 25_000_000);
  const pre1 = clampFinite(inputs.partner1PreTax, 0, p1);
  const pre2 = clampFinite(inputs.partner2PreTax, 0, p2);
  const children = Math.round(clampFinite(inputs.dependentChildren, 0, 6));
  const stateRate = clampFinite(inputs.stateLocalRatePct, 0, 25);

  if (inputs.country === 'US') {
    const invTotal = clampFinite(inputs.investmentIncomeTotal, 0, 10_000_000);
    const inv1 = invTotal / 2;
    const inv2 = invTotal / 2;
    const saltCap = inputs.usSaltCap === 40000 ? 40000 : 10000;
    const oth1 = clampFinite(inputs.partner1ItemizedOther, 0, 2_000_000);
    const oth2 = clampFinite(inputs.partner2ItemizedOther, 0, 2_000_000);
    const salt1 = clampFinite(inputs.partner1Salt, 0, 500_000);
    const salt2 = clampFinite(inputs.partner2Salt, 0, 500_000);

    const agi1 = Math.max(0, p1 - pre1) + inv1;
    const agi2 = Math.max(0, p2 - pre2) + inv2;
    const agiJoint = agi1 + agi2;

    const dedSingle1 =
      inputs.deductionMode === 'itemized'
        ? Math.max(US_2026_STD_SINGLE, oth1 + Math.min(salt1, saltCap))
        : US_2026_STD_SINGLE;
    const dedSingle2 =
      inputs.deductionMode === 'itemized'
        ? Math.max(US_2026_STD_SINGLE, oth2 + Math.min(salt2, saltCap))
        : US_2026_STD_SINGLE;
    const dedJoint =
      inputs.deductionMode === 'itemized'
        ? Math.max(US_2026_STD_MFJ, oth1 + oth2 + Math.min(salt1 + salt2, saltCap))
        : US_2026_STD_MFJ;

    // MFS: forced itemization rule + halved SALT cap
    const dedMfs1 =
      inputs.deductionMode === 'itemized' ? oth1 + Math.min(salt1, saltCap / 2) : US_2026_STD_SINGLE;
    const dedMfs2 =
      inputs.deductionMode === 'itemized' ? oth2 + Math.min(salt2, saltCap / 2) : US_2026_STD_SINGLE;

    const taxInc1 = Math.max(0, agi1 - dedSingle1);
    const taxInc2 = Math.max(0, agi2 - dedSingle2);
    const taxIncJoint = Math.max(0, agiJoint - dedJoint);
    const taxIncMfs1 = Math.max(0, agi1 - dedMfs1);
    const taxIncMfs2 = Math.max(0, agi2 - dedMfs2);

    const rawFed1 = evalBrackets(taxInc1, US_2026_SINGLE_BRACKETS);
    const rawFed2 = evalBrackets(taxInc2, US_2026_SINGLE_BRACKETS);
    const rawFedJoint = evalBrackets(taxIncJoint, US_2026_MFJ_BRACKETS);
    const rawFedMfs1 = evalBrackets(taxIncMfs1, US_2026_MFS_BRACKETS);
    const rawFedMfs2 = evalBrackets(taxIncMfs2, US_2026_MFS_BRACKETS);

    // Assign CTC on Single/MFS to whichever spouse yields greater tax reduction
    const ctc1IfP1 = calcUsChildTaxCredit(agi1, children, false, rawFed1);
    const ctc2IfP2 = calcUsChildTaxCredit(agi2, children, false, rawFed2);
    const fed1 = ctc1IfP1 >= ctc2IfP2 ? rawFed1 - ctc1IfP1 : rawFed1;
    const fed2 = ctc1IfP1 >= ctc2IfP2 ? rawFed2 : rawFed2 - ctc2IfP2;
    const fedJoint = rawFedJoint - calcUsChildTaxCredit(agiJoint, children, true, rawFedJoint);

    const ctcMfs1 = calcUsChildTaxCredit(agi1, children, false, rawFedMfs1);
    const ctcMfs2 = calcUsChildTaxCredit(agi2, children, false, rawFedMfs2);
    const fedMfs1 = ctcMfs1 >= ctcMfs2 ? rawFedMfs1 - ctcMfs1 : rawFedMfs1;
    const fedMfs2 = ctcMfs1 >= ctcMfs2 ? rawFedMfs2 : rawFedMfs2 - ctcMfs2;

    // 0.9% Additional Medicare Tax + 3.8% NIIT
    const addMed1 = Math.max(0, p1 - 200000) * 0.009;
    const addMed2 = Math.max(0, p2 - 200000) * 0.009;
    const addMedJoint = Math.max(0, p1 + p2 - 250000) * 0.009;
    const addMedMfs1 = Math.max(0, p1 - 125000) * 0.009;
    const addMedMfs2 = Math.max(0, p2 - 125000) * 0.009;

    const niit1 = 0.038 * Math.min(inv1, Math.max(0, agi1 - 200000));
    const niit2 = 0.038 * Math.min(inv2, Math.max(0, agi2 - 200000));
    const niitJoint = 0.038 * Math.min(invTotal, Math.max(0, agiJoint - 250000));
    const niitMfs1 = 0.038 * Math.min(inv1, Math.max(0, agi1 - 125000));
    const niitMfs2 = 0.038 * Math.min(inv2, Math.max(0, agi2 - 125000));

    const surtax1 = addMed1 + niit1;
    const surtax2 = addMed2 + niit2;
    const surtaxJoint = addMedJoint + niitJoint;
    const surtaxMfs = addMedMfs1 + addMedMfs2 + niitMfs1 + niitMfs2;

    const state1 = taxInc1 * (stateRate / 100);
    const state2 = taxInc2 * (stateRate / 100);
    const stateJoint = taxIncJoint * (stateRate / 100);
    const stateMfs = (taxIncMfs1 + taxIncMfs2) * (stateRate / 100);

    return {
      partner1SingleTax: fed1 + surtax1 + state1,
      partner2SingleTax: fed2 + surtax2 + state2,
      marriedJointTax: fedJoint + surtaxJoint + stateJoint,
      marriedSeparateTax: fedMfs1 + fedMfs2 + surtaxMfs + stateMfs,
      partner1Taxable: taxInc1,
      partner2Taxable: taxInc2,
      jointTaxable: taxIncJoint,
      drivers: {
        bracketAndDeductionDiff: fedJoint - (fed1 + fed2),
        surtaxOrDecoteDiff: surtaxJoint - (surtax1 + surtax2),
        stateOrChurchDiff: stateJoint - (state1 + state2),
      },
    };
  }

  if (inputs.country === 'ES') {
    const ss1 = inputs.includeSocialDeductions ? Math.min(p1, 61214) * 0.0648 : 0;
    const ss2 = inputs.includeSocialDeductions ? Math.min(p2, 61214) * 0.0648 : 0;

    const workExp1 = p1 > 0 ? Math.min(2000, Math.max(0, p1 - ss1)) : 0;
    const workExp2 = p2 > 0 ? Math.min(2000, Math.max(0, p2 - ss2)) : 0;
    const workExpJoint = p1 + p2 > 0 ? Math.min(2000, Math.max(0, p1 + p2 - ss1 - ss2)) : 0;

    const base1 = Math.max(0, p1 - ss1 - pre1 - workExp1);
    const base2 = Math.max(0, p2 - ss2 - pre2 - workExp2);
    const baseJoint = Math.max(0, p1 + p2 - ss1 - ss2 - pre1 - pre2 - workExpJoint - 3400);

    const childMinTotal = calcSpainChildMinimo(children);
    const min1 = 5550 + childMinTotal / 2;
    const min2 = 5550 + childMinTotal / 2;
    const minJoint = 5550 + childMinTotal;

    const irpf1 = Math.max(0, evalBrackets(base1, ES_2026_IRPF_BRACKETS) - evalBrackets(Math.min(base1, min1), ES_2026_IRPF_BRACKETS));
    const irpf2 = Math.max(0, evalBrackets(base2, ES_2026_IRPF_BRACKETS) - evalBrackets(Math.min(base2, min2), ES_2026_IRPF_BRACKETS));
    const irpfJoint = Math.max(
      0,
      evalBrackets(baseJoint, ES_2026_IRPF_BRACKETS) - evalBrackets(Math.min(baseJoint, minJoint), ES_2026_IRPF_BRACKETS)
    );

    // In Spain, married couples can legally file Individual (same as two singles!)
    return {
      partner1SingleTax: irpf1,
      partner2SingleTax: irpf2,
      marriedJointTax: irpfJoint,
      marriedSeparateTax: irpf1 + irpf2,
      partner1Taxable: base1,
      partner2Taxable: base2,
      jointTaxable: baseJoint,
      drivers: {
        bracketAndDeductionDiff: irpfJoint - (irpf1 + irpf2),
        surtaxOrDecoteDiff: 0,
        stateOrChurchDiff: 0,
      },
    };
  }

  if (inputs.country === 'FR') {
    const netBeforeAbat1 = Math.max(0, (inputs.includeSocialDeductions ? p1 * 0.78 : p1) - pre1);
    const netBeforeAbat2 = Math.max(0, (inputs.includeSocialDeductions ? p2 * 0.78 : p2) - pre2);

    const abat1 = netBeforeAbat1 > 0 ? Math.min(14426, Math.max(Math.min(472, netBeforeAbat1), netBeforeAbat1 * 0.1)) : 0;
    const abat2 = netBeforeAbat2 > 0 ? Math.min(14426, Math.max(Math.min(472, netBeforeAbat2), netBeforeAbat2 * 0.1)) : 0;

    const r1 = Math.max(0, netBeforeAbat1 - abat1);
    const r2 = Math.max(0, netBeforeAbat2 - abat2);
    const rJoint = r1 + r2;

    // Assign children to higher earner for single concubinage comparison
    const p1GetsKids = r1 >= r2;
    const res1 = calcFrenchTaxWithDecote(r1, 1, p1GetsKids ? children : 0, false);
    const res2 = calcFrenchTaxWithDecote(r2, 1, p1GetsKids ? 0 : children, false);
    const resJoint = calcFrenchTaxWithDecote(rJoint, 2, children, true);

    const grossDiff = resJoint.grossTax - (res1.grossTax + res2.grossTax);
    // Décote reduces tax; a smaller couple décote than combined single décotes increases net tax (positive diff)
    const decoteDiff = -(resJoint.decote - (res1.decote + res2.decote));

    return {
      partner1SingleTax: res1.netTax,
      partner2SingleTax: res2.netTax,
      marriedJointTax: resJoint.netTax,
      marriedSeparateTax: res1.netTax + res2.netTax, // Year-of-marriage Art. 6-5 CGI option
      partner1Taxable: r1,
      partner2Taxable: r2,
      jointTaxable: rJoint,
      drivers: {
        bracketAndDeductionDiff: grossDiff,
        surtaxOrDecoteDiff: decoteDiff,
        stateOrChurchDiff: 0,
      },
    };
  }

  // Germany 2026 § 32a EStG Ehegattensplitting
  const ded1 = inputs.includeSocialDeductions
    ? (p1 > 0 ? 1230 : 0) + calcGermanSocial2026(p1) * 0.88
    : 0;
  const ded2 = inputs.includeSocialDeductions
    ? (p2 > 0 ? 1230 : 0) + calcGermanSocial2026(p2) * 0.88
    : 0;

  const zve1 = Math.max(0, p1 - pre1 - ded1);
  const zve2 = Math.max(0, p2 - pre2 - ded2);
  const zveJoint = zve1 + zve2;

  const est1 = calcGermanESt2026(zve1);
  const est2 = calcGermanESt2026(zve2);
  const estJoint = 2 * calcGermanESt2026(zveJoint / 2);

  const soli1 = calcGermanSoli2026(est1, false);
  const soli2 = calcGermanSoli2026(est2, false);
  const soliJoint = calcGermanSoli2026(estJoint, true);

  const kist1 = est1 * (stateRate / 100);
  const kist2 = est2 * (stateRate / 100);
  const kistJoint = estJoint * (stateRate / 100);

  return {
    partner1SingleTax: est1 + soli1 + kist1,
    partner2SingleTax: est2 + soli2 + kist2,
    marriedJointTax: estJoint + soliJoint + kistJoint,
    marriedSeparateTax: est1 + soli1 + kist1 + est2 + soli2 + kist2,
    partner1Taxable: zve1,
    partner2Taxable: zve2,
    jointTaxable: zveJoint,
    drivers: {
      bracketAndDeductionDiff: estJoint - (est1 + est2),
      surtaxOrDecoteDiff: soliJoint - (soli1 + soli2),
      stateOrChurchDiff: kistJoint - (kist1 + kist2),
    },
  };
}

/**
 * Mode 1: Complete 2026 Marriage Penalty vs. Bonus Evaluation
 */
export function calculateMarriageTax(inputs: MarriageTaxInputs): MarriageTaxResult {
  const p1 = clampFinite(inputs.partner1Income, 0, 25_000_000);
  const p2 = clampFinite(inputs.partner2Income, 0, 25_000_000);
  const combinedGrossIncome = p1 + p2;
  const core = evaluateCore({ ...inputs, partner1Income: p1, partner2Income: p2 });

  const combinedSingleTax = core.partner1SingleTax + core.partner2SingleTax;
  const marriageDifference = core.marriedJointTax - combinedSingleTax;
  const status: 'bonus' | 'penalty' | 'neutral' =
    marriageDifference < -0.5 ? 'bonus' : marriageDifference > 0.5 ? 'penalty' : 'neutral';

  // Numerical marginal rates (+100 delta)
  const delta = 100;
  let partner1MarginalRatePct = 0;
  let partner2MarginalRatePct = 0;
  let jointMarginalRatePct = 0;
  if (combinedGrossIncome > 0) {
    const bump1 = evaluateCore({ ...inputs, partner1Income: p1 + delta, partner2Income: p2 });
    const bump2 = evaluateCore({ ...inputs, partner1Income: p1, partner2Income: p2 + delta });
    partner1MarginalRatePct = Math.max(0, ((bump1.partner1SingleTax - core.partner1SingleTax) / delta) * 100);
    partner2MarginalRatePct = Math.max(0, ((bump2.partner2SingleTax - core.partner2SingleTax) / delta) * 100);
    jointMarginalRatePct = Math.max(0, ((bump1.marriedJointTax - core.marriedJointTax) / delta) * 100);
  }

  const recommendedFiling: 'joint' | 'separate' =
    core.marriedSeparateTax < core.marriedJointTax - 0.5 ? 'separate' : 'joint';
  const separateVsJointSavings = core.marriedJointTax - core.marriedSeparateTax;

  return {
    country: inputs.country,
    currency: COUNTRY_CURRENCY[inputs.country].currency,
    combinedGrossIncome,
    partner1SingleTax: core.partner1SingleTax,
    partner2SingleTax: core.partner2SingleTax,
    combinedSingleTax,
    marriedJointTax: core.marriedJointTax,
    marriedSeparateTax: core.marriedSeparateTax,
    marriageDifference,
    status,
    absoluteDifference: Math.abs(marriageDifference),
    monthlyDifference: Math.abs(marriageDifference) / 12,
    singleEffectiveRatePct: combinedGrossIncome > 0 ? (combinedSingleTax / combinedGrossIncome) * 100 : 0,
    jointEffectiveRatePct: combinedGrossIncome > 0 ? (core.marriedJointTax / combinedGrossIncome) * 100 : 0,
    separateEffectiveRatePct: combinedGrossIncome > 0 ? (core.marriedSeparateTax / combinedGrossIncome) * 100 : 0,
    partner1MarginalRatePct,
    partner2MarginalRatePct,
    jointMarginalRatePct,
    jointTaxableIncome: core.jointTaxable,
    partner1TaxableIncome: core.partner1Taxable,
    partner2TaxableIncome: core.partner2Taxable,
    recommendedFiling,
    separateVsJointSavings,
    drivers: core.drivers,
  };
}

/**
 * Mode 2: Income Split Sensitivity Sweep (100%/0% -> 50%/50% at constant household income)
 */
export function buildIncomeSplitCurve(inputs: MarriageTaxInputs): SplitSweepPoint[] {
  const total = Math.max(0, clampFinite(inputs.partner1Income, 0, 25_000_000) + clampFinite(inputs.partner2Income, 0, 25_000_000));
  const totalPreTax = clampFinite(inputs.partner1PreTax, 0, 5_000_000) + clampFinite(inputs.partner2PreTax, 0, 5_000_000);
  const shares = [100, 90, 80, 70, 60, 50];

  return shares.map((pct) => {
    const f1 = pct / 100;
    const f2 = 1 - f1;
    const res = evaluateCore({
      ...inputs,
      partner1Income: total * f1,
      partner2Income: total * f2,
      partner1PreTax: totalPreTax * f1,
      partner2PreTax: totalPreTax * f2,
    });
    const combinedSingleTax = res.partner1SingleTax + res.partner2SingleTax;
    return {
      partner1SharePct: pct,
      partner1Income: total * f1,
      partner2Income: total * f2,
      combinedSingleTax,
      marriedJointTax: res.marriedJointTax,
      difference: res.marriedJointTax - combinedSingleTax,
    };
  });
}

/**
 * Mode 3: Country-Specific Filing Strategy & Tax-Class Optimizer
 */
export function buildMarriageStrategy(inputs: MarriageTaxInputs): MarriageStrategyReport {
  const base = calculateMarriageTax(inputs);
  const extraPreTaxTestAmount = inputs.country === 'US' ? 10000 : 5000;
  const highIsP1 = inputs.partner1Income >= inputs.partner2Income;
  const maxAdd = highIsP1
    ? Math.max(0, inputs.partner1Income - inputs.partner1PreTax)
    : Math.max(0, inputs.partner2Income - inputs.partner2PreTax);
  const actualAdd = Math.min(extraPreTaxTestAmount, maxAdd);

  const afterPreTax = calculateMarriageTax({
    ...inputs,
    partner1PreTax: highIsP1 ? inputs.partner1PreTax + actualAdd : inputs.partner1PreTax,
    partner2PreTax: highIsP1 ? inputs.partner2PreTax : inputs.partner2PreTax + actualAdd,
  });
  const extraPreTax10kSavings = Math.max(0, base.marriedJointTax - afterPreTax.marriedJointTax);

  // Measure US SALT cap marriage penalty specifically
  let saltPenaltyAmount = 0;
  if (inputs.country === 'US' && inputs.deductionMode === 'itemized') {
    const saltCap = inputs.usSaltCap === 40000 ? 40000 : 10000;
    const singleSaltDed = Math.min(inputs.partner1Salt, saltCap) + Math.min(inputs.partner2Salt, saltCap);
    const jointSaltDed = Math.min(inputs.partner1Salt + inputs.partner2Salt, saltCap);
    const lostDeduction = Math.max(0, singleSaltDed - jointSaltDed);
    saltPenaltyAmount = lostDeduction * (base.jointMarginalRatePct / 100);
  }

  let germanTaxClasses: GermanTaxClassOption[] | undefined;
  if (inputs.country === 'DE') {
    const zve1 = base.partner1TaxableIncome;
    const zve2 = base.partner2TaxableIncome;
    const stateRate = clampFinite(inputs.stateLocalRatePct, 0, 25);
    const addExtras = (est: number, marriedSoli: boolean) =>
      est + calcGermanSoli2026(est, marriedSoli) + est * (stateRate / 100);

    const estIv1 = calcGermanESt2026(zve1);
    const estIv2 = calcGermanESt2026(zve2);
    const withheldIvIv = addExtras(estIv1, false) + addExtras(estIv2, false);

    // Steuerklasse III (higher earner) / V (lower earner)
    const highZve = Math.max(zve1, zve2);
    const lowZve = Math.min(zve1, zve2);
    const estClass3 = 2 * calcGermanESt2026(highZve / 2);
    // Class V removes Grundfreibetrag (12,348 EUR) & compresses progression on the secondary earner
    const estClass5 = lowZve > 0 ? Math.max(0, calcGermanESt2026(lowZve + 12348) - calcGermanESt2026(12348)) : 0;
    const withheldIiiV = addExtras(estClass3, true) + addExtras(estClass5, false);

    const estJoint = 2 * calcGermanESt2026((zve1 + zve2) / 2);
    const factorValue = estIv1 + estIv2 > 0 ? Math.min(1, estJoint / (estIv1 + estIv2)) : 1;
    const withheldFactor = base.marriedJointTax;

    germanTaxClasses = [
      {
        code: 'IV/IV',
        annualWithheld: withheldIvIv,
        monthlyWithheld: withheldIvIv / 12,
        trueAnnualTax: base.marriedJointTax,
        yearEndBalance: withheldIvIv - base.marriedJointTax,
      },
      {
        code: 'III/V',
        annualWithheld: withheldIiiV,
        monthlyWithheld: withheldIiiV / 12,
        trueAnnualTax: base.marriedJointTax,
        yearEndBalance: withheldIiiV - base.marriedJointTax,
      },
      {
        code: 'IV+Faktor',
        annualWithheld: withheldFactor,
        monthlyWithheld: withheldFactor / 12,
        trueAnnualTax: base.marriedJointTax,
        yearEndBalance: 0,
        factorValue,
      },
    ];
  }

  let frenchPas: FrenchPasBreakdown | undefined;
  if (inputs.country === 'FR') {
    const r1 = base.partner1TaxableIncome;
    const r2 = base.partner2TaxableIncome;
    const rTot = r1 + r2;
    const commonRate = rTot > 0 ? (base.marriedJointTax / rTot) * 100 : 0;

    // Statutory Art. 204 M CGI Taux Individualisé: when equal, both match common rate; otherwise lower earner pays as single
    let p1Rate = commonRate;
    let p2Rate = commonRate;
    let p1Monthly = base.marriedJointTax / 24;
    let p2Monthly = base.marriedJointTax / 24;
    if (Math.abs(r1 - r2) >= 1) {
      const p1IsLower = r1 < r2;
      const lowR = p1IsLower ? r1 : r2;
      const highR = p1IsLower ? r2 : r1;
      const lowTaxAsSingle = calcFrenchTaxWithDecote(lowR, 1, 0, false).netTax;
      const lowTaxAssigned = Math.min(base.marriedJointTax, lowTaxAsSingle);
      const highTaxAssigned = Math.max(0, base.marriedJointTax - lowTaxAssigned);

      const lowRate = lowR > 0 ? (lowTaxAssigned / lowR) * 100 : 0;
      const highRate = highR > 0 ? (highTaxAssigned / highR) * 100 : 0;

      p1Rate = p1IsLower ? lowRate : highRate;
      p2Rate = p1IsLower ? highRate : lowRate;
      p1Monthly = (p1IsLower ? lowTaxAssigned : highTaxAssigned) / 12;
      p2Monthly = (p1IsLower ? highTaxAssigned : lowTaxAssigned) / 12;
    }

    frenchPas = {
      householdCommonRatePct: commonRate,
      partner1IndividualRatePct: p1Rate,
      partner2IndividualRatePct: p2Rate,
      monthlyHouseholdTax: base.marriedJointTax / 12,
      partner1MonthlyIndividualTax: p1Monthly,
      partner2MonthlyIndividualTax: p2Monthly,
    };
  }

  return {
    country: inputs.country,
    recommendedFiling: base.recommendedFiling,
    annualSavingsVsAlternative: Math.abs(base.separateVsJointSavings),
    extraPreTax10kSavings,
    extraPreTaxTestAmount: actualAdd,
    saltPenaltyAmount,
    germanTaxClasses,
    frenchPas,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export interface MarriageCsvHeaders {
  splitLabel: string;
  partner1Income: string;
  partner2Income: string;
  singleCombinedTax: string;
  marriedJointTax: string;
  difference: string;
}

export function buildMarriageTaxCsv(points: SplitSweepPoint[], headers: MarriageCsvHeaders): string {
  const head = [
    headers.splitLabel,
    headers.partner1Income,
    headers.partner2Income,
    headers.singleCombinedTax,
    headers.marriedJointTax,
    headers.difference,
  ]
    .map(csvEscape)
    .join(',');

  const rows = points.map((p) =>
    [
      `${p.partner1SharePct}% / ${100 - p.partner1SharePct}%`,
      p.partner1Income.toFixed(2),
      p.partner2Income.toFixed(2),
      p.combinedSingleTax.toFixed(2),
      p.marriedJointTax.toFixed(2),
      p.difference.toFixed(2),
    ]
      .map(csvEscape)
      .join(',')
  );

  return [head, ...rows].join('\r\n');
}
