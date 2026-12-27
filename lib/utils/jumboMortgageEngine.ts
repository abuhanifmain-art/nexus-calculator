// ═══════════════════════════════════════════════════════
// JUMBO MORTGAGE ENGINE — 2026 MULTI-REGION
// ═══════════════════════════════════════════════════════
// Pure TypeScript financial math module — zero React/DOM deps.
// Covers:
//   1. Official 2026 FHFA Conforming vs. High-Cost vs. Jumbo classifier
//      ($832,750 1-unit baseline / $1,249,125 high-cost ceiling)
//   2. Post-closing PITI liquid cash reserve hurdle (6 / 12 / 18 months)
//      + total Day-1 liquidity check (Down Payment + Closing + Reserves)
//   3. LTV Equity Tier Matrix (60% / 70% / 80% / 90% LTV) + DACH BelWertV
//      luxury appraisal haircut (-10%) & Realkredit spread savings
//   4. US 80-10-10 Conforming + Piggyback HELOC bypass comparator,
//      IRS $750,000 acquisition debt interest proration & 2026 OBBBA
//      $40,400 SALT cap; FR 2026 HCSF 35% effort rate & reste à vivre;
//      ES Cataluña progressive luxury ITP (10% -> 13%)
//   5. Structure Comparator (30-Yr Fixed, 15-Yr Fixed, 7/6 ARM,
//      Private Bank −0.375% Relationship Discount) + RFC-4180 CSV
// ═══════════════════════════════════════════════════════

export type RegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type JumboMode = 'piti_reserves' | 'ltv_tiers' | 'piggyback_tax' | 'structures';
export type CountyTier = 'baseline' | 'high_cost';

export interface JumboMortgageInput {
  region: RegionCode;
  currency: 'USD' | 'EUR';
  homePrice: number;
  downPaymentPct: number;
  interestRatePct: number;
  loanTermYears: number;
  propertyTaxRatePct: number;
  annualInsurance: number;
  monthlyHoa: number;
  closingCostsPct: number;
  annualGrossIncome: number;
  monthlyOtherDebts: number;
  reserveMonthsTarget: number; // 6, 12, or 18
  countyTier: CountyTier;
  helocPiggybackRatePct: number;
  borrowerInsuranceRatePct: number; // FR assurance emprunteur
  belWertVHaircutPct: number; // DE BelWertV appraisal discount (0%–20%)
  marginalTaxRatePct: number; // US itemization proration
}

export interface RegionalJumboPreset {
  region: RegionCode;
  label: string;
  currency: 'USD' | 'EUR';
  input: JumboMortgageInput;
}

// Official 2026 FHFA Conforming Loan Limits (fhfa.gov verified)
export const FHFA_2026_LIMITS = {
  baseline: { 1: 832750, 2: 1066250, 3: 1288800, 4: 1601750 },
  high_cost: { 1: 1249125, 2: 1599375, 3: 1933200, 4: 2402625 },
} as const;

export const US_2026_MORTGAGE_DEBT_CAP = 750000;
export const US_2026_SALT_CAP = 40400;
export const US_2026_MFJ_STD_DED = 32200;
export const FR_2026_HCSF_MAX_DTI_PCT = 35.0;
export const FR_2026_HCSF_MAX_YEARS = 25;

export const REGIONAL_JUMBO_PRESETS: Record<RegionCode, RegionalJumboPreset> = {
  US: {
    region: 'US',
    label: 'US (USD)',
    currency: 'USD',
    input: {
      region: 'US',
      currency: 'USD',
      homePrice: 1250000,
      downPaymentPct: 20,
      interestRatePct: 6.5,
      loanTermYears: 30,
      propertyTaxRatePct: 1.15,
      annualInsurance: 3600,
      monthlyHoa: 250,
      closingCostsPct: 3.0,
      annualGrossIncome: 320000,
      monthlyOtherDebts: 800,
      reserveMonthsTarget: 12,
      countyTier: 'baseline',
      helocPiggybackRatePct: 8.25,
      borrowerInsuranceRatePct: 0,
      belWertVHaircutPct: 0,
      marginalTaxRatePct: 32,
    },
  },
  DE: {
    region: 'DE',
    label: 'Deutschland (EUR)',
    currency: 'EUR',
    input: {
      region: 'DE',
      currency: 'EUR',
      homePrice: 1150000,
      downPaymentPct: 20,
      interestRatePct: 3.95,
      loanTermYears: 30,
      propertyTaxRatePct: 0.25,
      annualInsurance: 1800,
      monthlyHoa: 250,
      closingCostsPct: 11.57, // 6.0% GrESt + 2.0% Notar + 3.57% Makler
      annualGrossIncome: 220000,
      monthlyOtherDebts: 500,
      reserveMonthsTarget: 6,
      countyTier: 'baseline',
      helocPiggybackRatePct: 6.5,
      borrowerInsuranceRatePct: 0,
      belWertVHaircutPct: 10, // Typical BelWertV luxury appraisal discount
      marginalTaxRatePct: 0,
    },
  },
  FR: {
    region: 'FR',
    label: 'France (EUR)',
    currency: 'EUR',
    input: {
      region: 'FR',
      currency: 'EUR',
      homePrice: 1100000,
      downPaymentPct: 20,
      interestRatePct: 3.5,
      loanTermYears: 25,
      propertyTaxRatePct: 0.55,
      annualInsurance: 1600,
      monthlyHoa: 220,
      closingCostsPct: 8.2, // 2026 DMTO 5.0% ancien
      annualGrossIncome: 210000, // Net household reference for HCSF
      monthlyOtherDebts: 400,
      reserveMonthsTarget: 6,
      countyTier: 'baseline',
      helocPiggybackRatePct: 6.0,
      borrowerInsuranceRatePct: 0.34,
      belWertVHaircutPct: 0,
      marginalTaxRatePct: 0,
    },
  },
  ES: {
    region: 'ES',
    label: 'España (EUR)',
    currency: 'EUR',
    input: {
      region: 'ES',
      currency: 'EUR',
      homePrice: 1100000,
      downPaymentPct: 20,
      interestRatePct: 3.25,
      loanTermYears: 25,
      propertyTaxRatePct: 0.4,
      annualInsurance: 1500,
      monthlyHoa: 180,
      closingCostsPct: 11.5, // Cataluña luxury progressive ITP + notary/reg
      annualGrossIncome: 195000,
      monthlyOtherDebts: 400,
      reserveMonthsTarget: 6,
      countyTier: 'baseline',
      helocPiggybackRatePct: 6.0,
      borrowerInsuranceRatePct: 0,
      belWertVHaircutPct: 0,
      marginalTaxRatePct: 0,
    },
  },
};

export function localeToJumboRegion(locale: string): RegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

export interface LtvTierRow {
  ltvPct: number;
  downPaymentPct: number;
  downPaymentAmount: number;
  loanAmount: number;
  effectiveRatePct: number;
  monthlyPI: number;
  balanceYear10: number;
  totalInterest: number;
  interestSavedVs80: number;
  bankBelWertVLtvPct: number;
}

export interface StructureVariantRow {
  id: 'fixed_30' | 'fixed_15' | 'arm_7_6' | 'private_bank';
  ratePct: number;
  termYears: number;
  monthlyPI: number;
  monthlyPiti: number;
  totalInterest: number;
  interestDiffVsBase: number;
  balanceYear7: number;
}

export interface PiggybackComparison {
  applicable: boolean;
  conformingLimit: number;
  firstLienAmount: number;
  secondLienHelocAmount: number;
  firstLienRatePct: number;
  helocRatePct: number;
  piggybackMonthlyPI: number;
  singleJumboMonthlyPI: number;
  monthlyDiffPiggybackVsJumbo: number;
  estimatedReserveSavings: number;
}

export interface YearlyJumboRow {
  year: number;
  paymentAnnual: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
  cumulativeInterest: number;
  equityBuilt: number;
}

export interface JumboMortgageResult {
  // Core loan & classification
  loanAmount: number;
  downPaymentAmount: number;
  ltvPct: number;
  closingCostsAmount: number;
  fhfaApplicableLimit: number;
  loanClassification: 'conforming' | 'high_cost_conforming' | 'jumbo';
  amountOverConforming: number;
  // Monthly PITI breakdown
  monthlyPI: number;
  monthlyPropertyTax: number;
  monthlyInsurance: number;
  monthlyHoa: number;
  monthlyBorrowerInsurance: number;
  totalMonthlyPiti: number;
  // Lifetime totals
  totalInterest: number;
  totalLoanPayments: number;
  month1Interest: number;
  month1Principal: number;
  // Reserves & Day-1 Liquidity
  reserveMonthsTarget: number;
  requiredLiquidReserves: number;
  reservesIfInRetirementAccount: number; // Gross 401k/IRA needed at 65% lender credit
  totalCashToClose: number;
  totalDay1LiquidityNeeded: number;
  // DTI & Regional Underwriting
  frontEndDtiPct: number;
  backEndDtiPct: number;
  usPassesStrict43Dti: boolean;
  // US IRS $750k Proration & 2026 OBBBA
  usDeductibleRatioPct: number;
  usYear1TotalInterest: number;
  usYear1DeductibleInterest: number;
  usYear1ItemizedTotal: number;
  usYear1EstimatedTaxSavings: number;
  // DE BelWertV Appraisal Haircut
  deBelWertVValuation: number;
  deEffectiveBankLtvPct: number;
  // FR HCSF 35% & Reste à Vivre
  frHcsfEffortRatePct: number;
  frPassesHcsf35: boolean;
  frMonthlyResteAVivre: number;
  // ES Cataluña Luxury Progressive ITP vs Madrid
  esCatalunaItpAmount: number;
  esMadridItpAmount: number;
  esItpSpreadAmount: number;
  // Tables & Variants
  ltvTiers: LtvTierRow[];
  piggyback: PiggybackComparison;
  structures: StructureVariantRow[];
  schedule: YearlyJumboRow[];
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

export function calcMonthlyPI(principal: number, annualRatePct: number, termYears: number): number {
  if (principal <= 0 || termYears <= 0) return 0;
  const n = Math.round(termYears * 12);
  const r = annualRatePct / 100 / 12;
  if (r <= 0) return principal / n;
  const f = Math.pow(1 + r, n);
  return (principal * r * f) / (f - 1);
}

export function calcCatalunaProgressiveItp(price: number): number {
  const p = Math.max(0, price);
  let tax = 0;
  let rem = p;
  const tiers: Array<[number, number]> = [
    [600000, 0.10],
    [300000, 0.11], // 600k -> 900k
    [600000, 0.12], // 900k -> 1.5M
    [Infinity, 0.13], // > 1.5M
  ];
  for (const [w, rate] of tiers) {
    if (rem <= 0) break;
    const slice = Math.min(rem, w);
    tax += slice * rate;
    rem -= slice;
  }
  return tax;
}

function simulateAmortization(
  principal: number,
  annualRatePct: number,
  termYears: number,
  homePrice: number
): {
  monthlyPI: number;
  totalInterest: number;
  balanceYear7: number;
  balanceYear10: number;
  year1Interest: number;
  schedule: YearlyJumboRow[];
} {
  const nYears = clamp(Math.round(termYears), 5, 40);
  const monthlyPI = calcMonthlyPI(principal, annualRatePct, nYears);
  const r = Math.max(0, annualRatePct) / 100 / 12;
  let bal = Math.max(0, principal);
  let cumInt = 0;
  let balanceYear7 = 0;
  let balanceYear10 = 0;
  let year1Interest = 0;
  const schedule: YearlyJumboRow[] = [];

  for (let y = 1; y <= nYears; y++) {
    let pPaid = 0;
    let iPaid = 0;
    for (let m = 1; m <= 12; m++) {
      if (bal <= 0) break;
      const intr = bal * r;
      const prin = Math.min(bal, Math.max(0, monthlyPI - intr));
      bal = Math.max(0, bal - prin);
      pPaid += prin;
      iPaid += intr;
    }
    cumInt += iPaid;
    if (y === 1) year1Interest = iPaid;
    if (y === 7) balanceYear7 = bal;
    if (y === 10) balanceYear10 = bal;
    schedule.push({
      year: y,
      paymentAnnual: pPaid + iPaid,
      principalPaid: pPaid,
      interestPaid: iPaid,
      endingBalance: bal,
      cumulativeInterest: cumInt,
      equityBuilt: Math.max(0, homePrice - bal),
    });
  }

  return {
    monthlyPI,
    totalInterest: cumInt,
    balanceYear7,
    balanceYear10,
    year1Interest,
    schedule,
  };
}

export function calculateJumboMortgage(raw: JumboMortgageInput): JumboMortgageResult {
  const homePrice = Math.max(100000, Number.isFinite(raw.homePrice) ? raw.homePrice : 1250000);
  const downPaymentPct = clamp(raw.downPaymentPct, 5, 80);
  const interestRatePct = clamp(raw.interestRatePct, 0, 18);
  const loanTermYears = clamp(Math.round(raw.loanTermYears), 10, 40);
  const propertyTaxRatePct = clamp(raw.propertyTaxRatePct, 0, 5);
  const annualInsurance = Math.max(0, Number.isFinite(raw.annualInsurance) ? raw.annualInsurance : 0);
  const monthlyHoa = Math.max(0, Number.isFinite(raw.monthlyHoa) ? raw.monthlyHoa : 0);
  const closingCostsPct = clamp(raw.closingCostsPct, 0, 20);
  const annualGrossIncome = Math.max(12000, Number.isFinite(raw.annualGrossIncome) ? raw.annualGrossIncome : 250000);
  const monthlyOtherDebts = Math.max(0, Number.isFinite(raw.monthlyOtherDebts) ? raw.monthlyOtherDebts : 0);
  const reserveMonthsTarget = clamp(Math.round(raw.reserveMonthsTarget), 0, 36);
  const helocRatePct = clamp(raw.helocPiggybackRatePct, 1, 18);
  const borrowerInsRatePct = clamp(raw.borrowerInsuranceRatePct, 0, 2);
  const belWertVHaircutPct = clamp(raw.belWertVHaircutPct, 0, 30);
  const marginalTaxRatePct = clamp(raw.marginalTaxRatePct, 0, 50);

  const downPaymentAmount = homePrice * (downPaymentPct / 100);
  const loanAmount = Math.max(0, homePrice - downPaymentAmount);
  const ltvPct = 100 - downPaymentPct;
  const closingCostsAmount = homePrice * (closingCostsPct / 100);

  const fhfaApplicableLimit =
    raw.countyTier === 'high_cost'
      ? FHFA_2026_LIMITS.high_cost[1]
      : FHFA_2026_LIMITS.baseline[1];

  let loanClassification: JumboMortgageResult['loanClassification'] = 'jumbo';
  if (raw.region === 'US') {
    if (loanAmount <= FHFA_2026_LIMITS.baseline[1]) {
      loanClassification = 'conforming';
    } else if (loanAmount <= fhfaApplicableLimit) {
      loanClassification = 'high_cost_conforming';
    } else {
      loanClassification = 'jumbo';
    }
  } else {
    loanClassification = loanAmount >= 750000 ? 'jumbo' : 'conforming';
  }
  const amountOverConforming = Math.max(0, loanAmount - fhfaApplicableLimit);

  const mainAmort = simulateAmortization(loanAmount, interestRatePct, loanTermYears, homePrice);
  const monthlyPI = mainAmort.monthlyPI;
  const monthlyPropertyTax = (homePrice * (propertyTaxRatePct / 100)) / 12;
  const monthlyInsurance = annualInsurance / 12;
  const monthlyBorrowerInsurance = (loanAmount * (borrowerInsRatePct / 100)) / 12;
  const totalMonthlyPiti =
    monthlyPI + monthlyPropertyTax + monthlyInsurance + monthlyHoa + monthlyBorrowerInsurance;

  const month1Interest = loanAmount * (interestRatePct / 100 / 12);
  const month1Principal = Math.max(0, monthlyPI - month1Interest);

  // Post-closing liquid cash reserves & Day-1 liquidity hurdle
  const requiredLiquidReserves = totalMonthlyPiti * reserveMonthsTarget;
  const reservesIfInRetirementAccount = requiredLiquidReserves / 0.65; // 35% retirement haircut
  const totalCashToClose = downPaymentAmount + closingCostsAmount;
  const totalDay1LiquidityNeeded = totalCashToClose + requiredLiquidReserves;

  // DTI & FR HCSF
  const monthlyIncome = annualGrossIncome / 12;
  const frontEndDtiPct = (totalMonthlyPiti / monthlyIncome) * 100;
  const backEndDtiPct = ((totalMonthlyPiti + monthlyOtherDebts) / monthlyIncome) * 100;
  const usPassesStrict43Dti = backEndDtiPct <= 43.0;

  // US IRS $750k Interest Proration & 2026 OBBBA SALT
  const usDeductibleRatioPct =
    loanAmount > 0 ? Math.min(1, US_2026_MORTGAGE_DEBT_CAP / loanAmount) * 100 : 100;
  const usYear1TotalInterest = mainAmort.year1Interest;
  const usYear1DeductibleInterest = usYear1TotalInterest * (usDeductibleRatioPct / 100);
  const annualPropTax = homePrice * (propertyTaxRatePct / 100);
  // Conservative SALT cap check (assumes other state taxes push toward $40,400 cap, or phases to $10k if MAGI > $605k)
  const effectiveSaltCap = annualGrossIncome > 505000 ? Math.max(10000, US_2026_SALT_CAP - (annualGrossIncome - 505000) * 0.3) : US_2026_SALT_CAP;
  const deductibleSalt = Math.min(effectiveSaltCap, annualPropTax + annualGrossIncome * 0.04);
  const usYear1ItemizedTotal = usYear1DeductibleInterest + deductibleSalt;
  const usYear1EstimatedTaxSavings =
    Math.max(0, usYear1ItemizedTotal - US_2026_MFJ_STD_DED) * (marginalTaxRatePct / 100);

  // DE BelWertV Valuation Haircut
  const deBelWertVValuation = homePrice * (1 - belWertVHaircutPct / 100);
  const deEffectiveBankLtvPct =
    deBelWertVValuation > 0 ? (loanAmount / deBelWertVValuation) * 100 : ltvPct;

  // FR HCSF 35% effort rate (P&I + assurance emprunteur + other debts) & Reste à vivre
  const frMonthlyDebtService = monthlyPI + monthlyBorrowerInsurance + monthlyOtherDebts;
  const frHcsfEffortRatePct = (frMonthlyDebtService / monthlyIncome) * 100;
  const frPassesHcsf35 = frHcsfEffortRatePct <= FR_2026_HCSF_MAX_DTI_PCT && loanTermYears <= FR_2026_HCSF_MAX_YEARS;
  const frMonthlyResteAVivre = Math.max(0, monthlyIncome - frMonthlyDebtService);

  // ES Cataluña Progressive Luxury ITP vs Madrid 6%
  const esCatalunaItpAmount = calcCatalunaProgressiveItp(homePrice);
  const esMadridItpAmount = homePrice * 0.06;
  const esItpSpreadAmount = Math.max(0, esCatalunaItpAmount - esMadridItpAmount);

  // Mode 2: LTV Equity Tier Matrix (60%, 70%, 80%, 90% LTV with realistic bank LTV rate pricing)
  const tierDefs = [
    { ltv: 60, spreadDelta: raw.region === 'DE' ? -0.45 : -0.25 },
    { ltv: 70, spreadDelta: raw.region === 'DE' ? -0.25 : -0.125 },
    { ltv: 80, spreadDelta: 0 },
    { ltv: 90, spreadDelta: raw.region === 'DE' ? 0.55 : 0.375 },
  ];
  // Anchor 80% LTV at user's base rate (adjusted if user picked another LTV)
  const base80Amort = simulateAmortization(homePrice * 0.8, interestRatePct, loanTermYears, homePrice);
  const ltvTiers: LtvTierRow[] = tierDefs.map((td) => {
    const dpPct = 100 - td.ltv;
    const dpAmt = homePrice * (dpPct / 100);
    const lnAmt = homePrice - dpAmt;
    const effRate = Math.max(0.5, interestRatePct + td.spreadDelta);
    const am = simulateAmortization(lnAmt, effRate, loanTermYears, homePrice);
    const bankVal = homePrice * (1 - belWertVHaircutPct / 100);
    return {
      ltvPct: td.ltv,
      downPaymentPct: dpPct,
      downPaymentAmount: dpAmt,
      loanAmount: lnAmt,
      effectiveRatePct: effRate,
      monthlyPI: am.monthlyPI,
      balanceYear10: am.balanceYear10,
      totalInterest: am.totalInterest,
      interestSavedVs80: base80Amort.totalInterest - am.totalInterest,
      bankBelWertVLtvPct: bankVal > 0 ? (lnAmt / bankVal) * 100 : td.ltv,
    };
  });

  // Mode 3: US Conforming + Piggyback HELOC (80-10-10) Comparator
  const piggybackApplicable = loanAmount > fhfaApplicableLimit;
  const firstLienAmount = Math.min(loanAmount, fhfaApplicableLimit);
  const secondLienHelocAmount = Math.max(0, loanAmount - fhfaApplicableLimit);
  const firstLienRatePct = Math.max(0.5, interestRatePct - 0.125); // Slight conforming advantage
  const firstLienPI = calcMonthlyPI(firstLienAmount, firstLienRatePct, loanTermYears);
  const helocPI = calcMonthlyPI(secondLienHelocAmount, helocRatePct, 20);
  const piggybackMonthlyPI = firstLienPI + helocPI;
  const piggyback: PiggybackComparison = {
    applicable: piggybackApplicable,
    conformingLimit: fhfaApplicableLimit,
    firstLienAmount,
    secondLienHelocAmount,
    firstLienRatePct,
    helocRatePct,
    piggybackMonthlyPI,
    singleJumboMonthlyPI: monthlyPI,
    monthlyDiffPiggybackVsJumbo: piggybackMonthlyPI - monthlyPI,
    estimatedReserveSavings: piggybackApplicable ? totalMonthlyPiti * Math.max(0, reserveMonthsTarget - 2) : 0,
  };

  // Mode 4: Structure Comparator (Base Fixed, 15-Yr Fixed, 7/6 ARM −0.50%, Private Bank −0.375%)
  const structDefs: Array<{
    id: StructureVariantRow['id'];
    rate: number;
    term: number;
  }> = [
    { id: 'fixed_30', rate: interestRatePct, term: loanTermYears },
    { id: 'fixed_15', rate: Math.max(0.5, interestRatePct - 0.55), term: 15 },
    { id: 'arm_7_6', rate: Math.max(0.5, interestRatePct - 0.5), term: loanTermYears },
    { id: 'private_bank', rate: Math.max(0.5, interestRatePct - 0.375), term: loanTermYears },
  ];

  const structures: StructureVariantRow[] = structDefs.map((sd) => {
    const am =
      sd.id === 'fixed_30'
        ? mainAmort
        : simulateAmortization(loanAmount, sd.rate, sd.term, homePrice);
    return {
      id: sd.id,
      ratePct: sd.rate,
      termYears: sd.term,
      monthlyPI: am.monthlyPI,
      monthlyPiti:
        am.monthlyPI + monthlyPropertyTax + monthlyInsurance + monthlyHoa + monthlyBorrowerInsurance,
      totalInterest: am.totalInterest,
      interestDiffVsBase: am.totalInterest - mainAmort.totalInterest,
      balanceYear7: am.balanceYear7,
    };
  });

  return {
    loanAmount,
    downPaymentAmount,
    ltvPct,
    closingCostsAmount,
    fhfaApplicableLimit,
    loanClassification,
    amountOverConforming,
    monthlyPI,
    monthlyPropertyTax,
    monthlyInsurance,
    monthlyHoa,
    monthlyBorrowerInsurance,
    totalMonthlyPiti,
    totalInterest: mainAmort.totalInterest,
    totalLoanPayments: loanAmount + mainAmort.totalInterest,
    month1Interest,
    month1Principal,
    reserveMonthsTarget,
    requiredLiquidReserves,
    reservesIfInRetirementAccount,
    totalCashToClose,
    totalDay1LiquidityNeeded,
    frontEndDtiPct,
    backEndDtiPct,
    usPassesStrict43Dti,
    usDeductibleRatioPct,
    usYear1TotalInterest,
    usYear1DeductibleInterest,
    usYear1ItemizedTotal,
    usYear1EstimatedTaxSavings,
    deBelWertVValuation,
    deEffectiveBankLtvPct,
    frHcsfEffortRatePct,
    frPassesHcsf35,
    frMonthlyResteAVivre,
    esCatalunaItpAmount,
    esMadridItpAmount,
    esItpSpreadAmount,
    ltvTiers,
    piggyback,
    structures,
    schedule: mainAmort.schedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportJumboScheduleCsv(rows: YearlyJumboRow[], headers: string[]): string {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.year,
        r.paymentAnnual.toFixed(2),
        r.principalPaid.toFixed(2),
        r.interestPaid.toFixed(2),
        r.endingBalance.toFixed(2),
        r.cumulativeInterest.toFixed(2),
        r.equityBuilt.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
