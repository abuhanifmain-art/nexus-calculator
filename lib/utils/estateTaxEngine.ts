/**
 * Pure TypeScript 2026 Estate & Inheritance Tax Engine (US IRS Rev. Proc. 2025-32 + DE/FR/ES)
 * Zero external dependencies — implements:
 *  - Mode 1: 2026 US Federal Estate Tax ($15,000,000 single / $30,000,000 married portability,
 *    40% top rate) + State Estate Tax (OR, MA, WA, IL, NY) with exact 100% partition
 *  - Mode 2: European Inheritance Tax — Germany (§ 16/19 ErbStG + § 19(3) Härteausgleich),
 *    France (Art. 777/779 CGI + Loi TEPA 0% spouse), Spain (Ley 29/1987 ISD + regional bonificación)
 *  - Mode 3: Lifetime Annual Gifting Tax Shield ($19,000 / $38,000 2026 US exclusion & EU renewals)
 *  - RFC-4180 CSV Exporter
 */

export type EstateMode = "us" | "eu" | "gifting";
export type UsStateTaxCode = "none" | "OR" | "MA" | "WA" | "IL" | "NY";
export type EuCountryCode = "DE" | "FR" | "ES";
export type HeirRelationship = "spouse" | "child" | "grandchild" | "sibling" | "unrelated";

/** Official 2026 Statutory Constants (IRS Rev. Proc. 2025-32 & EU Codes) */
export const ESTATE_2026_CONSTANTS = {
  usFederalExemptionSingle: 15000000,
  usFederalExemptionMarried: 30000000,
  usFederalTopRatePct: 40,
  usAnnualGiftExclusionSingle: 19000,
  usAnnualGiftExclusionMarried: 38000,
  deExemptions: { spouse: 500000, child: 400000, grandchild: 200000, sibling: 20000, unrelated: 20000 },
  frExemptions: { spouse: Infinity, child: 100000, grandchild: 1594, sibling: 15932, unrelated: 1594 },
  esStateReductions: { spouse: 15956.87, child: 15956.87, grandchild: 15956.87, sibling: 7993.46, unrelated: 0 },
} as const;

export interface UsEstateInput {
  realEstateValue: number;
  investmentsValue: number;
  cashAndRetirementValue: number;
  businessAndOtherValue: number;
  debtsAndMortgages: number;
  funeralAndProbateCosts: number;
  charitableBequests: number;
  priorTaxableGifts: number;
  maritalStatus: "single" | "married";
  stateCode: UsStateTaxCode;
}

export interface UsEstateResult {
  grossEstate: number;
  totalDeductions: number;
  debtsAndExpenses: number;
  charitableBequests: number;
  netTaxableEstate: number;
  effectiveFederalExemption: number;
  remainingFederalExemption: number;
  federalTaxableExcess: number;
  federalEstateTax: number;
  stateExemption: number;
  stateEstateTax: number;
  totalEstateTax: number;
  effectiveTaxRatePct: number;
  netToHeirs: number;
}

export interface EuInheritanceInput {
  country: EuCountryCode;
  grossInheritedShare: number;
  deductibleDebtsAndCosts: number;
  relationship: HeirRelationship;
  spainRegionalBonificacionPct: number;
}

export interface EuInheritanceResult {
  country: EuCountryCode;
  netInheritedShare: number;
  taxClassCode: string;
  statutoryExemption: number;
  taxableBase: number;
  grossTaxBeforeRelief: number;
  regionalReliefAmount: number;
  finalInheritanceTax: number;
  effectiveRatePct: number;
  marginalRatePct: number;
  netReceivedByHeir: number;
}

export interface GiftingPlanInput {
  currentTaxableEstate: number;
  effectiveExemption: number;
  marginalEstateTaxPct: number;
  numberOfRecipients: number;
  yearsOfGifting: number;
  annualGiftPerRecipient: number;
}

export interface GiftingPlanResult {
  annualTaxFreeTransfer: number;
  totalGiftedTaxFree: number;
  baselineTax: number;
  reducedTaxableEstate: number;
  newEstimatedTax: number;
  estateTaxSaved: number;
}

export interface EstatePreset {
  id: string;
  defaultMode: EstateMode;
  us: UsEstateInput;
  eu: EuInheritanceInput;
  giftingRecipients: number;
  giftingYears: number;
}

export const ESTATE_PRESETS: EstatePreset[] = [
  {
    id: "us_2026_18m",
    defaultMode: "us",
    us: {
      realEstateValue: 4500000,
      investmentsValue: 8500000,
      cashAndRetirementValue: 2000000,
      businessAndOtherValue: 3000000,
      debtsAndMortgages: 400000,
      funeralAndProbateCosts: 100000,
      charitableBequests: 500000,
      priorTaxableGifts: 0,
      maritalStatus: "single",
      stateCode: "none",
    },
    eu: {
      country: "DE",
      grossInheritedShare: 900000,
      deductibleDebtsAndCosts: 20000,
      relationship: "child",
      spainRegionalBonificacionPct: 99,
    },
    giftingRecipients: 4,
    giftingYears: 10,
  },
  {
    id: "es_isd_500k",
    defaultMode: "eu",
    us: {
      realEstateValue: 4500000,
      investmentsValue: 8500000,
      cashAndRetirementValue: 2000000,
      businessAndOtherValue: 3000000,
      debtsAndMortgages: 400000,
      funeralAndProbateCosts: 100000,
      charitableBequests: 500000,
      priorTaxableGifts: 0,
      maritalStatus: "single",
      stateCode: "none",
    },
    eu: {
      country: "ES",
      grossInheritedShare: 500000,
      deductibleDebtsAndCosts: 15000,
      relationship: "child",
      spainRegionalBonificacionPct: 0,
    },
    giftingRecipients: 2,
    giftingYears: 10,
  },
  {
    id: "fr_succ_450k",
    defaultMode: "eu",
    us: {
      realEstateValue: 4500000,
      investmentsValue: 8500000,
      cashAndRetirementValue: 2000000,
      businessAndOtherValue: 3000000,
      debtsAndMortgages: 400000,
      funeralAndProbateCosts: 100000,
      charitableBequests: 500000,
      priorTaxableGifts: 0,
      maritalStatus: "single",
      stateCode: "none",
    },
    eu: {
      country: "FR",
      grossInheritedShare: 450000,
      deductibleDebtsAndCosts: 10000,
      relationship: "child",
      spainRegionalBonificacionPct: 0,
    },
    giftingRecipients: 2,
    giftingYears: 15,
  },
  {
    id: "de_erbst_900k",
    defaultMode: "eu",
    us: {
      realEstateValue: 4500000,
      investmentsValue: 8500000,
      cashAndRetirementValue: 2000000,
      businessAndOtherValue: 3000000,
      debtsAndMortgages: 400000,
      funeralAndProbateCosts: 100000,
      charitableBequests: 500000,
      priorTaxableGifts: 0,
      maritalStatus: "single",
      stateCode: "none",
    },
    eu: {
      country: "DE",
      grossInheritedShare: 900000,
      deductibleDebtsAndCosts: 20000,
      relationship: "child",
      spainRegionalBonificacionPct: 0,
    },
    giftingRecipients: 2,
    giftingYears: 10,
  },
];

function computeProgressiveBrackets(
  taxable: number,
  brackets: Array<{ upTo: number; rate: number }>
): { tax: number; marginalRatePct: number } {
  let rem = Math.max(0, taxable);
  let prev = 0;
  let tax = 0;
  let marginal = 0;
  for (const b of brackets) {
    if (rem <= 0) break;
    const width = b.upTo === Infinity ? rem : Math.max(0, b.upTo - prev);
    const slice = Math.min(rem, width);
    tax += slice * b.rate;
    marginal = b.rate * 100;
    rem -= slice;
    prev = b.upTo;
  }
  return { tax, marginalRatePct: marginal };
}

function calculateStateEstateTax(netEstate: number, state: UsStateTaxCode): { exemption: number; tax: number } {
  if (state === "none" || netEstate <= 0) return { exemption: 0, tax: 0 };
  if (state === "OR") {
    const ex = 1000000;
    if (netEstate <= ex) return { exemption: ex, tax: 0 };
    const { tax } = computeProgressiveBrackets(netEstate - ex, [
      { upTo: 500000, rate: 0.1 },
      { upTo: 1500000, rate: 0.1025 },
      { upTo: 2500000, rate: 0.105 },
      { upTo: 3500000, rate: 0.11 },
      { upTo: 4500000, rate: 0.115 },
      { upTo: 5500000, rate: 0.12 },
      { upTo: 6500000, rate: 0.13 },
      { upTo: 7500000, rate: 0.14 },
      { upTo: 8500000, rate: 0.15 },
      { upTo: Infinity, rate: 0.16 },
    ]);
    return { exemption: ex, tax };
  }
  if (state === "MA") {
    const ex = 2000000;
    if (netEstate <= ex) return { exemption: ex, tax: 0 };
    const { tax } = computeProgressiveBrackets(netEstate - ex, [
      { upTo: 1000000, rate: 0.08 },
      { upTo: 3000000, rate: 0.104 },
      { upTo: 7000000, rate: 0.136 },
      { upTo: Infinity, rate: 0.16 },
    ]);
    return { exemption: ex, tax };
  }
  if (state === "WA") {
    const ex = 3000000;
    if (netEstate <= ex) return { exemption: ex, tax: 0 };
    const { tax } = computeProgressiveBrackets(netEstate - ex, [
      { upTo: 1000000, rate: 0.1 },
      { upTo: 2000000, rate: 0.14 },
      { upTo: 3000000, rate: 0.15 },
      { upTo: 4000000, rate: 0.16 },
      { upTo: 6000000, rate: 0.18 },
      { upTo: 9000000, rate: 0.19 },
      { upTo: Infinity, rate: 0.2 },
    ]);
    return { exemption: ex, tax };
  }
  if (state === "IL") {
    const ex = 4000000;
    if (netEstate <= ex) return { exemption: ex, tax: 0 };
    const { tax } = computeProgressiveBrackets(netEstate - ex, [
      { upTo: 2000000, rate: 0.112 },
      { upTo: 6000000, rate: 0.144 },
      { upTo: Infinity, rate: 0.16 },
    ]);
    return { exemption: ex, tax };
  }
  // NY $7,160,000 exemption with classic >105% cliff
  const ex = 7160000;
  if (netEstate <= ex) return { exemption: ex, tax: 0 };
  const baseForNy = netEstate > ex * 1.05 ? netEstate : netEstate - ex;
  const { tax } = computeProgressiveBrackets(baseForNy, [
    { upTo: 1000000, rate: 0.056 },
    { upTo: 3100000, rate: 0.088 },
    { upTo: 6100000, rate: 0.12 },
    { upTo: 10100000, rate: 0.144 },
    { upTo: Infinity, rate: 0.16 },
  ]);
  return { exemption: ex, tax };
}

/**
 * Mode 1: 2026 US Federal Estate Tax (IRS Rev. Proc. 2025-32) + Optional State Estate Tax.
 */
export function calculateUsEstateTax(input: UsEstateInput): UsEstateResult {
  const grossEstate =
    Math.max(0, input.realEstateValue) +
    Math.max(0, input.investmentsValue) +
    Math.max(0, input.cashAndRetirementValue) +
    Math.max(0, input.businessAndOtherValue);

  const debtsAndExpenses =
    Math.max(0, input.debtsAndMortgages) + Math.max(0, input.funeralAndProbateCosts);
  const charitableBequests = Math.max(0, input.charitableBequests);
  const totalDeductions = Math.min(grossEstate, debtsAndExpenses + charitableBequests);
  const netTaxableEstate = Math.max(0, grossEstate - totalDeductions);

  const effectiveFederalExemption =
    input.maritalStatus === "married"
      ? ESTATE_2026_CONSTANTS.usFederalExemptionMarried
      : ESTATE_2026_CONSTANTS.usFederalExemptionSingle;

  const priorGifts = Math.max(0, input.priorTaxableGifts);
  const remainingFederalExemption = Math.max(0, effectiveFederalExemption - priorGifts);

  const stateRes = calculateStateEstateTax(netTaxableEstate, input.stateCode);
  // State estate tax is deductible under IRC § 2058 before federal estate tax!
  const federalBaseAfterStateDed = Math.max(0, netTaxableEstate - stateRes.tax);
  const federalTaxableExcess = Math.max(0, federalBaseAfterStateDed - remainingFederalExemption);
  const federalEstateTax = federalTaxableExcess * (ESTATE_2026_CONSTANTS.usFederalTopRatePct / 100);

  const totalEstateTax = federalEstateTax + stateRes.tax;
  const netToHeirs = Math.max(0, grossEstate - totalDeductions - totalEstateTax);
  const effectiveTaxRatePct = grossEstate > 0 ? (totalEstateTax / grossEstate) * 100 : 0;

  return {
    grossEstate,
    totalDeductions,
    debtsAndExpenses: Math.min(grossEstate, debtsAndExpenses),
    charitableBequests: Math.max(0, totalDeductions - Math.min(grossEstate, debtsAndExpenses)),
    netTaxableEstate,
    effectiveFederalExemption,
    remainingFederalExemption,
    federalTaxableExcess,
    federalEstateTax,
    stateExemption: stateRes.exemption,
    stateEstateTax: stateRes.tax,
    totalEstateTax,
    effectiveTaxRatePct,
    netToHeirs,
  };
}

function calculateGermanyErbSt(taxable: number, cls: 1 | 2 | 3): { tax: number; ratePct: number } {
  if (taxable <= 0) return { tax: 0, ratePct: 0 };
  const tiers = [
    { max: 75000, r1: 0.07, r2: 0.15, r3: 0.3 },
    { max: 300000, r1: 0.11, r2: 0.2, r3: 0.3 },
    { max: 600000, r1: 0.15, r2: 0.25, r3: 0.3 },
    { max: 6000000, r1: 0.19, r2: 0.3, r3: 0.3 },
    { max: 13000000, r1: 0.23, r2: 0.35, r3: 0.5 },
    { max: 26000000, r1: 0.27, r2: 0.4, r3: 0.5 },
    { max: Infinity, r1: 0.3, r2: 0.43, r3: 0.5 },
  ];
  const getR = (t: (typeof tiers)[number]) => (cls === 1 ? t.r1 : cls === 2 ? t.r2 : t.r3);

  let idx = tiers.findIndex((t) => taxable <= t.max);
  if (idx === -1) idx = tiers.length - 1;
  const rate = getR(tiers[idx]);
  let tax = taxable * rate;

  // § 19(3) ErbStG Härteausgleich smoothing across bracket jump
  if (idx > 0) {
    const prevMax = tiers[idx - 1].max;
    const prevRate = getR(tiers[idx - 1]);
    const capFactor = rate <= 0.3 ? 0.5 : 0.75;
    const smoothed = prevMax * prevRate + (taxable - prevMax) * capFactor;
    if (smoothed < tax) tax = smoothed;
  }

  return { tax, ratePct: rate * 100 };
}

/**
 * Mode 2: Multi-Country European Inheritance Tax (DE § 16/19 ErbStG, FR Art. 777/779 CGI, ES ISD).
 */
export function calculateEuropeanInheritanceTax(input: EuInheritanceInput): EuInheritanceResult {
  const netShare = Math.max(0, input.grossInheritedShare - Math.max(0, input.deductibleDebtsAndCosts));

  if (input.country === "DE") {
    const exemption = ESTATE_2026_CONSTANTS.deExemptions[input.relationship];
    const cls: 1 | 2 | 3 =
      input.relationship === "spouse" ||
      input.relationship === "child" ||
      input.relationship === "grandchild"
        ? 1
        : input.relationship === "sibling"
        ? 2
        : 3;
    const taxableBase = Math.max(0, netShare - exemption);
    const { tax, ratePct } = calculateGermanyErbSt(taxableBase, cls);
    return {
      country: "DE",
      netInheritedShare: netShare,
      taxClassCode: `Steuerklasse ${cls === 1 ? "I" : cls === 2 ? "II" : "III"}`,
      statutoryExemption: exemption,
      taxableBase,
      grossTaxBeforeRelief: tax,
      regionalReliefAmount: 0,
      finalInheritanceTax: tax,
      effectiveRatePct: netShare > 0 ? (tax / netShare) * 100 : 0,
      marginalRatePct: ratePct,
      netReceivedByHeir: Math.max(0, netShare - tax),
    };
  }

  if (input.country === "FR") {
    if (input.relationship === "spouse") {
      return {
        country: "FR",
        netInheritedShare: netShare,
        taxClassCode: "Loi TEPA (Exonéré 100%)",
        statutoryExemption: netShare,
        taxableBase: 0,
        grossTaxBeforeRelief: 0,
        regionalReliefAmount: 0,
        finalInheritanceTax: 0,
        effectiveRatePct: 0,
        marginalRatePct: 0,
        netReceivedByHeir: netShare,
      };
    }
    const exemption = ESTATE_2026_CONSTANTS.frExemptions[input.relationship];
    const taxableBase = Math.max(0, netShare - exemption);
    let tax = 0;
    let marginal = 0;
    let label = "Ligne directe (Art. 777)";
    if (input.relationship === "child" || input.relationship === "grandchild") {
      const res = computeProgressiveBrackets(taxableBase, [
        { upTo: 8072, rate: 0.05 },
        { upTo: 12109, rate: 0.1 },
        { upTo: 15932, rate: 0.15 },
        { upTo: 552324, rate: 0.2 },
        { upTo: 902838, rate: 0.3 },
        { upTo: 1805677, rate: 0.4 },
        { upTo: Infinity, rate: 0.45 },
      ]);
      tax = res.tax;
      marginal = res.marginalRatePct;
    } else if (input.relationship === "sibling") {
      label = "Frère / Sœur (35%–45%)";
      const res = computeProgressiveBrackets(taxableBase, [
        { upTo: 24430, rate: 0.35 },
        { upTo: Infinity, rate: 0.45 },
      ]);
      tax = res.tax;
      marginal = res.marginalRatePct;
    } else {
      label = "Tiers / Non-parent (60%)";
      tax = taxableBase * 0.6;
      marginal = taxableBase > 0 ? 60 : 0;
    }
    return {
      country: "FR",
      netInheritedShare: netShare,
      taxClassCode: label,
      statutoryExemption: exemption,
      taxableBase,
      grossTaxBeforeRelief: tax,
      regionalReliefAmount: 0,
      finalInheritanceTax: tax,
      effectiveRatePct: netShare > 0 ? (tax / netShare) * 100 : 0,
      marginalRatePct: marginal,
      netReceivedByHeir: Math.max(0, netShare - tax),
    };
  }

  // Spain — Ley 29/1987 ISD state scale + multiplier + regional bonificación
  const exemption = ESTATE_2026_CONSTANTS.esStateReductions[input.relationship];
  const taxableBase = Math.max(0, netShare - exemption);
  const res = computeProgressiveBrackets(taxableBase, [
    { upTo: 7993.46, rate: 0.0765 },
    { upTo: 15980.91, rate: 0.085 },
    { upTo: 23968.36, rate: 0.0935 },
    { upTo: 31955.81, rate: 0.102 },
    { upTo: 39943.26, rate: 0.1105 },
    { upTo: 47930.72, rate: 0.119 },
    { upTo: 55918.17, rate: 0.1275 },
    { upTo: 63905.62, rate: 0.136 },
    { upTo: 71893.07, rate: 0.1445 },
    { upTo: 79880.52, rate: 0.153 },
    { upTo: 119757.67, rate: 0.1615 },
    { upTo: 159634.83, rate: 0.187 },
    { upTo: 239389.13, rate: 0.2125 },
    { upTo: 398777.54, rate: 0.255 },
    { upTo: 797555.08, rate: 0.2975 },
    { upTo: Infinity, rate: 0.34 },
  ]);
  const multiplier =
    input.relationship === "sibling" ? 1.5882 : input.relationship === "unrelated" ? 2.0 : 1.0;
  const grossTax = res.tax * multiplier;
  const isGroup12 =
    input.relationship === "spouse" ||
    input.relationship === "child" ||
    input.relationship === "grandchild";
  const bonPct = isGroup12 ? Math.max(0, Math.min(100, input.spainRegionalBonificacionPct)) : 0;
  const regionalReliefAmount = grossTax * (bonPct / 100);
  const finalTax = Math.max(0, grossTax - regionalReliefAmount);

  return {
    country: "ES",
    netInheritedShare: netShare,
    taxClassCode: isGroup12 ? "Grupo II (Cónyuge / Hijo)" : input.relationship === "sibling" ? "Grupo III (Hermano)" : "Grupo IV (Extraño)",
    statutoryExemption: exemption,
    taxableBase,
    grossTaxBeforeRelief: grossTax,
    regionalReliefAmount,
    finalInheritanceTax: finalTax,
    effectiveRatePct: netShare > 0 ? (finalTax / netShare) * 100 : 0,
    marginalRatePct: res.marginalRatePct * multiplier,
    netReceivedByHeir: Math.max(0, netShare - finalTax),
  };
}

/**
 * Mode 3: Multi-Year Annual Tax-Free Gifting Shield ($19k / $38k 2026 US Exclusion).
 */
export function simulateLifetimeGiftingShield(input: GiftingPlanInput): GiftingPlanResult {
  const estate = Math.max(0, input.currentTaxableEstate);
  const ex = Math.max(0, input.effectiveExemption);
  const rate = Math.max(0, Math.min(60, input.marginalEstateTaxPct)) / 100;
  const recipients = Math.max(1, Math.min(50, Math.round(input.numberOfRecipients)));
  const years = Math.max(1, Math.min(30, Math.round(input.yearsOfGifting)));
  const giftPer = Math.max(0, input.annualGiftPerRecipient);

  const annualTaxFreeTransfer = recipients * giftPer;
  const totalGiftedTaxFree = Math.min(estate, annualTaxFreeTransfer * years);
  const baselineTax = Math.max(0, estate - ex) * rate;
  const reducedTaxableEstate = Math.max(0, estate - totalGiftedTaxFree);
  const newEstimatedTax = Math.max(0, reducedTaxableEstate - ex) * rate;
  const estateTaxSaved = Math.max(0, baselineTax - newEstimatedTax);

  return {
    annualTaxFreeTransfer,
    totalGiftedTaxFree,
    baselineTax,
    reducedTaxableEstate,
    newEstimatedTax,
    estateTaxSaved,
  };
}

export interface EstateCsvHeaders {
  lineItem: string;
  amount: string;
  grossEstate: string;
  debtsAndExpenses: string;
  charitableBequests: string;
  netTaxableEstate: string;
  federalExemption: string;
  federalTax: string;
  stateTax: string;
  totalTax: string;
  netToHeirs: string;
}

function escapeCsv(v: string | number): string {
  const s = String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generateEstateCsv(us: UsEstateResult, h: EstateCsvHeaders): string {
  const rows: Array<[string, string]> = [
    [h.lineItem, h.amount],
    [h.grossEstate, us.grossEstate.toFixed(2)],
    [h.debtsAndExpenses, us.debtsAndExpenses.toFixed(2)],
    [h.charitableBequests, us.charitableBequests.toFixed(2)],
    [h.netTaxableEstate, us.netTaxableEstate.toFixed(2)],
    [h.federalExemption, us.remainingFederalExemption.toFixed(2)],
    [h.federalTax, us.federalEstateTax.toFixed(2)],
    [h.stateTax, us.stateEstateTax.toFixed(2)],
    [h.totalTax, us.totalEstateTax.toFixed(2)],
    [h.netToHeirs, us.netToHeirs.toFixed(2)],
  ];
  return rows.map((r) => r.map(escapeCsv).join(",")).join("\r\n");
}
