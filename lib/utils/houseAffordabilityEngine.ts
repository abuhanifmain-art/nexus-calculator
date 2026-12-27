// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 House Affordability & Underwriting Engine
// Zero DOM / Zero React — supports US (28/36 Conv, FHA 31/43, VA),
// DE (Nettoeinkommen + 10.5% Kaufnebenkosten), FR (HCSF 35% + 25y +
// 0.34% assurance emprunteur), and ES (35% net + strict 80% LTV / 30% cash).
// ═══════════════════════════════════════════════════════════════════════

export type AffordRegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type AffordMode = 'budget' | 'tiers' | 'programs' | 'stress';
export type LoanProgram = 'conventional' | 'fha' | 'va' | 'eu_standard';
export type BindingConstraint = 'front_dti' | 'back_dti' | 'cash';

export interface HouseAffordabilityInput {
  region: AffordRegionCode;
  currency: 'USD' | 'EUR';
  incomeBasis: 'gross' | 'net';
  annualIncome: number;
  monthlyDebts: number;
  availableCash: number;
  interestRatePct: number;
  loanTermYears: number;
  frontEndDtiPct: number;
  backEndDtiPct: number;
  propertyTaxRatePct: number;
  annualInsurance: number;
  monthlyHoa: number;
  closingCostPct: number;
  minDownPaymentPct: number;
  pmiRatePct: number;
  alwaysApplyInsurance: boolean;
  loanProgram: LoanProgram;
}

export interface AffordabilityTierResult {
  id: 'conservative' | 'balanced' | 'stretch';
  frontDtiCapPct: number;
  backDtiCapPct: number;
  maxHomePrice: number;
  loanAmount: number;
  downPayment: number;
  closingCosts: number;
  ltvPct: number;
  monthlyPrincipalInterest: number;
  monthlyPropertyTax: number;
  monthlyHomeInsurance: number;
  monthlyPmiOrBorrowerIns: number;
  monthlyHoa: number;
  monthlyBankPayment: number;
  totalMonthlyHousing: number;
  frontEndDtiPct: number;
  backEndDtiPct: number;
  monthlyLeftover: number;
  bindingConstraint: BindingConstraint;
}

export interface ProgramComparisonRow {
  id: string;
  ratePct: number;
  termYears: number;
  minDownPct: number;
  maxHomePrice: number;
  loanAmount: number;
  downPayment: number;
  closingCosts: number;
  monthlyPmiOrMip: number;
  totalMonthlyHousing: number;
  totalInterestLifetime: number;
  bindingConstraint: BindingConstraint;
}

export interface RateStressRow {
  deltaPct: number;
  ratePct: number;
  maxHomePrice: number;
  priceDiffVsBase: number;
  loanAmount: number;
  monthlyHousing: number;
  totalInterestLifetime: number;
}

export interface HouseAffordabilityResult {
  primary: AffordabilityTierResult;
  incomeCapPrice: number;
  cashCapPrice: number;
  upfrontFeeFinanced: number;
  isJumboLoan: boolean; // US FHFA 2026 baseline $832,750
  usConformingLimit: number;
  totalInterestLifetime: number;
  tiers: AffordabilityTierResult[];
  programs: ProgramComparisonRow[];
  stressRows: RateStressRow[];
}

export const US_2026_CONFORMING_LIMIT = 832750;

export const REGIONAL_AFFORD_PRESETS: Record<
  AffordRegionCode,
  { label: string; input: HouseAffordabilityInput }
> = {
  US: {
    label: 'US 2026 (28/36 Conv)',
    input: {
      region: 'US',
      currency: 'USD',
      incomeBasis: 'gross',
      annualIncome: 120000,
      monthlyDebts: 500,
      availableCash: 75000,
      interestRatePct: 6.35,
      loanTermYears: 30,
      frontEndDtiPct: 28,
      backEndDtiPct: 36,
      propertyTaxRatePct: 1.15,
      annualInsurance: 1800,
      monthlyHoa: 100,
      closingCostPct: 3.0,
      minDownPaymentPct: 5.0,
      pmiRatePct: 0.7,
      alwaysApplyInsurance: false,
      loanProgram: 'conventional',
    },
  },
  DE: {
    label: 'DE 2026 (Netto 35%)',
    input: {
      region: 'DE',
      currency: 'EUR',
      incomeBasis: 'net',
      annualIncome: 72000,
      monthlyDebts: 300,
      availableCash: 100000,
      interestRatePct: 3.6,
      loanTermYears: 30,
      frontEndDtiPct: 35,
      backEndDtiPct: 40,
      propertyTaxRatePct: 0.25,
      annualInsurance: 600,
      monthlyHoa: 250,
      closingCostPct: 10.5,
      minDownPaymentPct: 10.0,
      pmiRatePct: 0,
      alwaysApplyInsurance: false,
      loanProgram: 'eu_standard',
    },
  },
  FR: {
    label: 'FR 2026 (HCSF 35%)',
    input: {
      region: 'FR',
      currency: 'EUR',
      incomeBasis: 'net',
      annualIncome: 66000,
      monthlyDebts: 250,
      availableCash: 80000,
      interestRatePct: 3.45,
      loanTermYears: 25,
      frontEndDtiPct: 35,
      backEndDtiPct: 35,
      propertyTaxRatePct: 0.45,
      annualInsurance: 540,
      monthlyHoa: 180,
      closingCostPct: 8.0,
      minDownPaymentPct: 10.0,
      pmiRatePct: 0.34,
      alwaysApplyInsurance: true,
      loanProgram: 'eu_standard',
    },
  },
  ES: {
    label: 'ES 2026 (80% LTV / 35%)',
    input: {
      region: 'ES',
      currency: 'EUR',
      incomeBasis: 'net',
      annualIncome: 54000,
      monthlyDebts: 250,
      availableCash: 90000,
      interestRatePct: 3.15,
      loanTermYears: 30,
      frontEndDtiPct: 35,
      backEndDtiPct: 35,
      propertyTaxRatePct: 0.35,
      annualInsurance: 480,
      monthlyHoa: 100,
      closingCostPct: 10.0,
      minDownPaymentPct: 20.0,
      pmiRatePct: 0,
      alwaysApplyInsurance: false,
      loanProgram: 'eu_standard',
    },
  },
};

export function localeToAffordRegion(locale: string): AffordRegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

function getMortgageFactor(annualRatePct: number, years: number): number {
  const n = Math.max(1, Math.round(years * 12));
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return 1 / n;
  const pow = Math.pow(1 + r, n);
  return (r * pow) / (pow - 1);
}

interface EvaluatedPrice {
  price: number;
  closingCosts: number;
  downPayment: number;
  baseLoan: number;
  upfrontFee: number;
  financedLoan: number;
  ltvPct: number;
  pi: number;
  monthlyTax: number;
  monthlyIns: number;
  monthlyPmi: number;
  monthlyHoa: number;
  bankPayment: number;
  totalHousing: number;
  totalInterestLifetime: number;
}

function evaluateAtPrice(
  price: number,
  input: HouseAffordabilityInput,
  factor: number
): EvaluatedPrice {
  const safePrice = Math.max(0, price);
  const closingCosts = safePrice * (Math.max(0, input.closingCostPct) / 100);
  const availableForDown = Math.max(0, input.availableCash - closingCosts);
  const downPayment = Math.min(safePrice, availableForDown);
  const baseLoan = Math.max(0, safePrice - downPayment);
  const upfrontFee =
    input.loanProgram === 'fha'
      ? baseLoan * 0.0175
      : input.loanProgram === 'va'
      ? baseLoan * 0.0215
      : 0;
  const financedLoan = baseLoan + upfrontFee;
  const ltvPct = safePrice > 0 ? (baseLoan / safePrice) * 100 : 0;

  const pi = financedLoan * factor;
  const monthlyTax = (safePrice * (Math.max(0, input.propertyTaxRatePct) / 100)) / 12;
  const monthlyIns = Math.max(0, input.annualInsurance) / 12;
  const monthlyHoa = Math.max(0, input.monthlyHoa);

  let monthlyPmi = 0;
  if (input.alwaysApplyInsurance) {
    // e.g., French mandatory assurance emprunteur on financed loan
    monthlyPmi = (financedLoan * (Math.max(0, input.pmiRatePct) / 100)) / 12;
  } else if (input.loanProgram === 'fha') {
    // FHA 2026 standard 0.55% annual MIP
    monthlyPmi = (baseLoan * 0.0055) / 12;
  } else if (input.loanProgram === 'va') {
    monthlyPmi = 0;
  } else if (ltvPct > 80.01 && input.pmiRatePct > 0) {
    monthlyPmi = (baseLoan * (input.pmiRatePct / 100)) / 12;
  }

  // US DTI counts PITI + PMI + HOA; EU bank underwriting (DE/FR/ES) caps Debt Service (P&I + borrower ins)
  const bankPayment =
    input.region === 'US'
      ? pi + monthlyTax + monthlyIns + monthlyPmi + monthlyHoa
      : pi + monthlyPmi;
  const totalHousing = pi + monthlyTax + monthlyIns + monthlyPmi + monthlyHoa;
  const totalPayments = pi * Math.max(1, Math.round(input.loanTermYears * 12));
  const totalInterestLifetime = Math.max(0, totalPayments - financedLoan);

  return {
    price: safePrice,
    closingCosts,
    downPayment,
    baseLoan,
    upfrontFee,
    financedLoan,
    ltvPct,
    pi,
    monthlyTax,
    monthlyIns,
    monthlyPmi,
    monthlyHoa,
    bankPayment,
    totalHousing,
    totalInterestLifetime,
  };
}

function solveScenario(
  input: HouseAffordabilityInput,
  tierId: 'conservative' | 'balanced' | 'stretch',
  frontCapPct: number,
  backCapPct: number
): {
  tier: AffordabilityTierResult;
  incomeCapPrice: number;
  cashCapPrice: number;
  upfrontFee: number;
  totalInterestLifetime: number;
} {
  const monthlyIncome = Math.max(0, input.annualIncome) / 12;
  const monthlyDebts = Math.max(0, input.monthlyDebts);
  const factor = getMortgageFactor(input.interestRatePct, input.loanTermYears);

  const maxHousingFront = monthlyIncome * (frontCapPct / 100);
  const maxHousingBack = Math.max(0, monthlyIncome * (backCapPct / 100) - monthlyDebts);
  const maxAllowedBankPayment = Math.max(0, Math.min(maxHousingFront, maxHousingBack));
  const dtiDriver: 'front_dti' | 'back_dti' =
    maxHousingBack < maxHousingFront - 0.01 ? 'back_dti' : 'front_dti';

  // Cash-capped maximum home price: cash >= price * (minDown% + closing%)
  const minCashPct = Math.max(0, input.minDownPaymentPct) + Math.max(0, input.closingCostPct);
  const cashCapPrice =
    minCashPct > 0 ? Math.max(0, input.availableCash) / (minCashPct / 100) : 50_000_000;

  // Binary search for exact income-capped price where bankPayment <= maxAllowedBankPayment
  let incomeCapPrice = 0;
  if (monthlyIncome > 0 && maxAllowedBankPayment > 0) {
    // Check if even price = 0 violates (e.g. US fixed insurance + HOA > maxAllowedBankPayment)
    const atZero = evaluateAtPrice(0, input, factor);
    if (atZero.bankPayment <= maxAllowedBankPayment) {
      let lo = 0;
      let hi = 50_000_000;
      for (let i = 0; i < 64; i++) {
        const mid = (lo + hi) / 2;
        const ev = evaluateAtPrice(mid, input, factor);
        if (ev.bankPayment <= maxAllowedBankPayment) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      incomeCapPrice = lo;
    }
  }

  const finalPrice = Math.min(incomeCapPrice, cashCapPrice);
  const bindingConstraint: BindingConstraint =
    cashCapPrice < incomeCapPrice - 1 ? 'cash' : dtiDriver;

  const ev = evaluateAtPrice(finalPrice, input, factor);
  const frontEndDtiPct = monthlyIncome > 0 ? (ev.bankPayment / monthlyIncome) * 100 : 0;
  const backEndDtiPct =
    monthlyIncome > 0 ? ((ev.bankPayment + monthlyDebts) / monthlyIncome) * 100 : 0;
  const monthlyLeftover = monthlyIncome - ev.totalHousing - monthlyDebts;

  return {
    tier: {
      id: tierId,
      frontDtiCapPct: frontCapPct,
      backDtiCapPct: backCapPct,
      maxHomePrice: ev.price,
      loanAmount: ev.financedLoan,
      downPayment: ev.downPayment,
      closingCosts: ev.closingCosts,
      ltvPct: ev.ltvPct,
      monthlyPrincipalInterest: ev.pi,
      monthlyPropertyTax: ev.monthlyTax,
      monthlyHomeInsurance: ev.monthlyIns,
      monthlyPmiOrBorrowerIns: ev.monthlyPmi,
      monthlyHoa: ev.monthlyHoa,
      monthlyBankPayment: ev.bankPayment,
      totalMonthlyHousing: ev.totalHousing,
      frontEndDtiPct,
      backEndDtiPct,
      monthlyLeftover,
      bindingConstraint,
    },
    incomeCapPrice,
    cashCapPrice,
    upfrontFee: ev.upfrontFee,
    totalInterestLifetime: ev.totalInterestLifetime,
  };
}

export function calculateHouseAffordability(
  raw: HouseAffordabilityInput
): HouseAffordabilityResult {
  const input: HouseAffordabilityInput = {
    ...raw,
    annualIncome: Math.max(0, raw.annualIncome),
    monthlyDebts: Math.max(0, raw.monthlyDebts),
    availableCash: Math.max(0, raw.availableCash),
    interestRatePct: Math.max(0, Math.min(20, raw.interestRatePct)),
    loanTermYears: Math.max(5, Math.min(40, raw.loanTermYears)),
    frontEndDtiPct: Math.max(10, Math.min(60, raw.frontEndDtiPct)),
    backEndDtiPct: Math.max(15, Math.min(65, raw.backEndDtiPct)),
  };

  // Primary solved scenario
  const primarySolved = solveScenario(
    input,
    'balanced',
    input.frontEndDtiPct,
    input.backEndDtiPct
  );

  // 3-Tier Comfort Matrix
  const tierDefs: Array<{
    id: 'conservative' | 'balanced' | 'stretch';
    front: number;
    back: number;
  }> =
    input.region === 'US'
      ? [
          { id: 'conservative', front: 25, back: 33 },
          { id: 'balanced', front: input.frontEndDtiPct, back: input.backEndDtiPct },
          { id: 'stretch', front: 31, back: 43 },
        ]
      : [
          { id: 'conservative', front: 30, back: 30 },
          { id: 'balanced', front: input.frontEndDtiPct, back: input.backEndDtiPct },
          { id: 'stretch', front: 40, back: 42 },
        ];

  const tiers = tierDefs.map((td) =>
    td.id === 'balanced'
      ? primarySolved.tier
      : solveScenario(input, td.id, td.front, td.back).tier
  );

  // Program / Term Comparison Matrix
  const programs: ProgramComparisonRow[] = [];
  if (input.region === 'US') {
    const usConfigs: Array<{ id: string; override: Partial<HouseAffordabilityInput> }> = [
      {
        id: 'conv20',
        override: {
          loanProgram: 'conventional',
          minDownPaymentPct: 20,
          frontEndDtiPct: 28,
          backEndDtiPct: 36,
          pmiRatePct: 0.7,
        },
      },
      {
        id: 'conv5',
        override: {
          loanProgram: 'conventional',
          minDownPaymentPct: 5,
          frontEndDtiPct: 28,
          backEndDtiPct: 36,
          pmiRatePct: 0.7,
        },
      },
      {
        id: 'fha',
        override: {
          loanProgram: 'fha',
          minDownPaymentPct: 3.5,
          frontEndDtiPct: 31,
          backEndDtiPct: 43,
          interestRatePct: Math.max(0.5, input.interestRatePct - 0.25),
        },
      },
      {
        id: 'va',
        override: {
          loanProgram: 'va',
          minDownPaymentPct: 0,
          frontEndDtiPct: 41,
          backEndDtiPct: 41,
          interestRatePct: Math.max(0.5, input.interestRatePct - 0.35),
        },
      },
    ];
    for (const cfg of usConfigs) {
      const merged = { ...input, ...cfg.override };
      const solved = solveScenario(merged, 'balanced', merged.frontEndDtiPct, merged.backEndDtiPct);
      programs.push({
        id: cfg.id,
        ratePct: merged.interestRatePct,
        termYears: merged.loanTermYears,
        minDownPct: merged.minDownPaymentPct,
        maxHomePrice: solved.tier.maxHomePrice,
        loanAmount: solved.tier.loanAmount,
        downPayment: solved.tier.downPayment,
        closingCosts: solved.tier.closingCosts,
        monthlyPmiOrMip: solved.tier.monthlyPmiOrBorrowerIns,
        totalMonthlyHousing: solved.tier.totalMonthlyHousing,
        totalInterestLifetime: solved.totalInterestLifetime,
        bindingConstraint: solved.tier.bindingConstraint,
      });
    }
  } else {
    const euTerms: Array<{ id: string; termYears: number; rateAdj: number }> = [
      { id: 'eu15', termYears: 15, rateAdj: -0.25 },
      { id: 'eu20', termYears: 20, rateAdj: -0.1 },
      { id: 'eu25', termYears: 25, rateAdj: 0 },
      { id: 'eu30', termYears: 30, rateAdj: 0.15 },
    ];
    for (const et of euTerms) {
      const merged: HouseAffordabilityInput = {
        ...input,
        loanTermYears: et.termYears,
        interestRatePct: Math.max(0.5, input.interestRatePct + et.rateAdj),
      };
      const solved = solveScenario(merged, 'balanced', merged.frontEndDtiPct, merged.backEndDtiPct);
      programs.push({
        id: et.id,
        ratePct: merged.interestRatePct,
        termYears: et.termYears,
        minDownPct: merged.minDownPaymentPct,
        maxHomePrice: solved.tier.maxHomePrice,
        loanAmount: solved.tier.loanAmount,
        downPayment: solved.tier.downPayment,
        closingCosts: solved.tier.closingCosts,
        monthlyPmiOrMip: solved.tier.monthlyPmiOrBorrowerIns,
        totalMonthlyHousing: solved.tier.totalMonthlyHousing,
        totalInterestLifetime: solved.totalInterestLifetime,
        bindingConstraint: solved.tier.bindingConstraint,
      });
    }
  }

  // Interest Rate Stress Test (-1.0% to +2.0% in 0.5% steps)
  const deltas = [-1.0, -0.5, 0, 0.5, 1.0, 1.5, 2.0];
  const basePrice = primarySolved.tier.maxHomePrice;
  const stressRows: RateStressRow[] = deltas.map((delta) => {
    const ratePct = Math.max(0.5, Number((input.interestRatePct + delta).toFixed(2)));
    const solved =
      delta === 0
        ? primarySolved
        : solveScenario(
            { ...input, interestRatePct: ratePct },
            'balanced',
            input.frontEndDtiPct,
            input.backEndDtiPct
          );
    return {
      deltaPct: delta,
      ratePct,
      maxHomePrice: solved.tier.maxHomePrice,
      priceDiffVsBase: solved.tier.maxHomePrice - basePrice,
      loanAmount: solved.tier.loanAmount,
      monthlyHousing: solved.tier.totalMonthlyHousing,
      totalInterestLifetime: solved.totalInterestLifetime,
    };
  });

  return {
    primary: primarySolved.tier,
    incomeCapPrice: primarySolved.incomeCapPrice,
    cashCapPrice: primarySolved.cashCapPrice,
    upfrontFeeFinanced: primarySolved.upfrontFee,
    isJumboLoan: input.region === 'US' && primarySolved.tier.loanAmount > US_2026_CONFORMING_LIMIT,
    usConformingLimit: US_2026_CONFORMING_LIMIT,
    totalInterestLifetime: primarySolved.totalInterestLifetime,
    tiers,
    programs,
    stressRows,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportAffordabilityCsv(
  stressRows: RateStressRow[],
  headers: [string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const r of stressRows) {
    lines.push(
      [
        `${r.ratePct.toFixed(2)}%`,
        `${r.deltaPct >= 0 ? '+' : ''}${r.deltaPct.toFixed(1)}%`,
        Math.round(r.maxHomePrice),
        Math.round(r.priceDiffVsBase),
        Math.round(r.monthlyHousing),
        Math.round(r.totalInterestLifetime),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
