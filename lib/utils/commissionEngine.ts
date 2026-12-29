/**
 * Pure TypeScript 2026 Sales Commission, Quota Accelerators, OTE, Draw Reconciliation,
 * Post-NAR Real Estate Splits & Gross-Margin Commission Engine.
 * Zero DOM / zero React dependencies.
 */

export type CommCurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';
export type CommissionTab = 'tiered' | 'realestate' | 'margin' | 'table';
export type CommPresetId = 'saas_ote' | 'us_realestate' | 'eu_b2b' | 'draw_audit';
export type TierModel = 'progressive' | 'cliff';
export type DrawType = 'recoverable' | 'non_recoverable';
export type RealEstateSide = 'listing' | 'buyer' | 'dual';

export const COMM_CURRENCIES: Record<
  CommCurrencyCode,
  { code: CommCurrencyCode; symbol: string }
> = {
  USD: { code: 'USD', symbol: '$' },
  EUR: { code: 'EUR', symbol: '€' },
  GBP: { code: 'GBP', symbol: '£' },
  CAD: { code: 'CAD', symbol: 'C$' },
  CHF: { code: 'CHF', symbol: 'CHF ' },
};

export interface CommissionInput {
  currency: CommCurrencyCode;
  // Tab 1: OTE, Tiers & Draw
  baseSalary: number;
  annualQuota: number;
  closedRevenue: number;
  tierModel: TierModel;
  tier1RatePct: number; // 0% - 50% quota
  tier2RatePct: number; // 50% - 100% quota
  tier3RatePct: number; // 100% - 125% quota (accelerator)
  tier4RatePct: number; // 125%+ quota (super-accelerator)
  drawAmount: number;
  drawType: DrawType;
  useIrsSupplemental: boolean;
  customTaxRatePct: number;
  targetCommissionGoal: number;
  // Tab 2: Real Estate Split
  propertyPrice: number;
  listingSidePct: number;
  buyerSidePct: number;
  representingSide: RealEstateSide;
  franchiseFeePct: number;
  agentSplitPct: number;
  deskTransactionFee: number;
  // Tab 3: Margin vs Revenue Commission & Partner Split
  dealListPrice: number;
  dealDiscountPct: number;
  dealCogsPct: number;
  revCommRatePct: number;
  marginCommRatePct: number;
  partnerSplitPct: number;
}

export const COMMISSION_PRESETS: Record<
  CommPresetId,
  { id: CommPresetId; input: CommissionInput }
> = {
  saas_ote: {
    id: 'saas_ote',
    input: {
      currency: 'USD',
      baseSalary: 80000,
      annualQuota: 800000,
      closedRevenue: 960000,
      tierModel: 'progressive',
      tier1RatePct: 6,
      tier2RatePct: 10,
      tier3RatePct: 15,
      tier4RatePct: 20,
      drawAmount: 0,
      drawType: 'recoverable',
      useIrsSupplemental: true,
      customTaxRatePct: 25,
      targetCommissionGoal: 100000,
      propertyPrice: 550000,
      listingSidePct: 3.0,
      buyerSidePct: 2.5,
      representingSide: 'listing',
      franchiseFeePct: 6,
      agentSplitPct: 80,
      deskTransactionFee: 495,
      dealListPrice: 100000,
      dealDiscountPct: 15,
      dealCogsPct: 55,
      revCommRatePct: 8,
      marginCommRatePct: 20,
      partnerSplitPct: 30,
    },
  },
  us_realestate: {
    id: 'us_realestate',
    input: {
      currency: 'USD',
      baseSalary: 0,
      annualQuota: 6000000,
      closedRevenue: 6600000,
      tierModel: 'progressive',
      tier1RatePct: 2.0,
      tier2RatePct: 2.5,
      tier3RatePct: 3.0,
      tier4RatePct: 3.5,
      drawAmount: 0,
      drawType: 'recoverable',
      useIrsSupplemental: false,
      customTaxRatePct: 28,
      targetCommissionGoal: 150000,
      propertyPrice: 550000,
      listingSidePct: 3.0,
      buyerSidePct: 2.5,
      representingSide: 'listing',
      franchiseFeePct: 6,
      agentSplitPct: 80,
      deskTransactionFee: 495,
      dealListPrice: 550000,
      dealDiscountPct: 5,
      dealCogsPct: 60,
      revCommRatePct: 2.5,
      marginCommRatePct: 10,
      partnerSplitPct: 25,
    },
  },
  eu_b2b: {
    id: 'eu_b2b',
    input: {
      currency: 'EUR',
      baseSalary: 65000,
      annualQuota: 600000,
      closedRevenue: 690000,
      tierModel: 'progressive',
      tier1RatePct: 5,
      tier2RatePct: 8,
      tier3RatePct: 12,
      tier4RatePct: 16,
      drawAmount: 0,
      drawType: 'non_recoverable',
      useIrsSupplemental: false,
      customTaxRatePct: 35,
      targetCommissionGoal: 60000,
      propertyPrice: 420000,
      listingSidePct: 3.57,
      buyerSidePct: 3.57,
      representingSide: 'listing',
      franchiseFeePct: 5,
      agentSplitPct: 75,
      deskTransactionFee: 350,
      dealListPrice: 80000,
      dealDiscountPct: 12,
      dealCogsPct: 50,
      revCommRatePct: 7,
      marginCommRatePct: 18,
      partnerSplitPct: 20,
    },
  },
  draw_audit: {
    id: 'draw_audit',
    input: {
      currency: 'USD',
      baseSalary: 60000,
      annualQuota: 500000,
      closedRevenue: 180000,
      tierModel: 'progressive',
      tier1RatePct: 6,
      tier2RatePct: 10,
      tier3RatePct: 15,
      tier4RatePct: 20,
      drawAmount: 15000,
      drawType: 'recoverable',
      useIrsSupplemental: true,
      customTaxRatePct: 24,
      targetCommissionGoal: 50000,
      propertyPrice: 450000,
      listingSidePct: 2.5,
      buyerSidePct: 2.5,
      representingSide: 'buyer',
      franchiseFeePct: 6,
      agentSplitPct: 75,
      deskTransactionFee: 450,
      dealListPrice: 100000,
      dealDiscountPct: 20,
      dealCogsPct: 55,
      revCommRatePct: 8,
      marginCommRatePct: 20,
      partnerSplitPct: 30,
    },
  },
};

export interface TierSliceResult {
  tierIndex: 1 | 2 | 3 | 4;
  minRev: number;
  maxRev: number | null;
  ratePct: number;
  revenueInTier: number;
  commissionInTier: number;
}

export interface AttainmentCurvePoint {
  attainmentPct: number;
  revenue: number;
  progressiveCommission: number;
  linearCommission: number;
  cliffCommission: number;
  totalGrossComp: number;
  netCommission: number;
}

export interface CommissionResult {
  // Core OTE & Tiered Sales
  quotaAttainmentPct: number;
  grossCommission: number;
  progressiveCommission: number;
  cliffCommission: number;
  effectiveCommRatePct: number;
  targetCommissionAt100: number;
  targetOte: number;
  actualTotalComp: number;
  tierSlices: TierSliceResult[];

  // Draw & Withholding
  additionalCheckAfterDraw: number;
  totalCommissionPaidOut: number;
  drawDeficitCarryForward: number;
  effectiveTaxRatePct: number;
  taxWithheld: number;
  netCommissionTakeHome: number;
  requiredRevenueForTarget: number;

  // Attainment table & SVG #1
  attainmentCurve: AttainmentCurvePoint[];

  // Tab 2: Real Estate
  totalPropertyCommissionPct: number;
  sellerTotalCommissionPaid: number;
  sellerNetBeforeMortgage: number;
  sideGrossGci: number;
  franchiseFeeAmount: number;
  postFranchiseGci: number;
  brokerageCutAmount: number;
  agentPreTaxNet: number;
  agentAfterTaxNet: number;

  // Tab 3: Margin vs Revenue Commission
  discountedSalePrice: number;
  cogsAmount: number;
  grossProfitDollars: number;
  grossMarginPct: number;
  revCommissionAmount: number;
  marginCommissionAmount: number;
  commissionDeltaMarginVsRev: number;
  revCommShareOfProfitPct: number;
  leadRepPayout: number;
  partnerPayout: number;
}

const ATTAINMENT_BENCHMARKS = [25, 50, 75, 100, 115, 125, 150, 175, 200];

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

function calcProgressive(
  rev: number,
  quota: number,
  r1: number,
  r2: number,
  r3: number,
  r4: number
): { total: number; slices: TierSliceResult[] } {
  const b1 = quota * 0.5;
  const b2 = quota * 1.0;
  const b3 = quota * 1.25;

  const s1Rev = Math.min(rev, b1);
  const s2Rev = Math.max(0, Math.min(rev, b2) - b1);
  const s3Rev = Math.max(0, Math.min(rev, b3) - b2);
  const s4Rev = Math.max(0, rev - b3);

  const slices: TierSliceResult[] = [
    { tierIndex: 1, minRev: 0, maxRev: b1, ratePct: r1, revenueInTier: s1Rev, commissionInTier: s1Rev * (r1 / 100) },
    { tierIndex: 2, minRev: b1, maxRev: b2, ratePct: r2, revenueInTier: s2Rev, commissionInTier: s2Rev * (r2 / 100) },
    { tierIndex: 3, minRev: b2, maxRev: b3, ratePct: r3, revenueInTier: s3Rev, commissionInTier: s3Rev * (r3 / 100) },
    { tierIndex: 4, minRev: b3, maxRev: null, ratePct: r4, revenueInTier: s4Rev, commissionInTier: s4Rev * (r4 / 100) },
  ];
  const total = slices.reduce((sum, s) => sum + s.commissionInTier, 0);
  return { total, slices };
}

function calcCliff(
  rev: number,
  quota: number,
  r1: number,
  r2: number,
  r3: number,
  r4: number
): number {
  const att = quota > 0 ? rev / quota : 0;
  const activeRate = att >= 1.25 ? r4 : att >= 1.0 ? r3 : att >= 0.5 ? r2 : r1;
  return rev * (activeRate / 100);
}

function calcTax(grossComm: number, useIrs: boolean, customPct: number): number {
  if (grossComm <= 0) return 0;
  if (!useIrs) return grossComm * (customPct / 100);
  // 2026 IRS Pub. 15 flat supplemental wage withholding: 22% up to $1M, 37% above $1M
  const under1M = Math.min(grossComm, 1_000_000);
  const over1M = Math.max(0, grossComm - 1_000_000);
  return under1M * 0.22 + over1M * 0.37;
}

function solveRevenueForProgressiveTarget(
  targetComm: number,
  quota: number,
  r1: number,
  r2: number,
  r3: number,
  r4: number
): number {
  if (targetComm <= 0) return 0;
  const b1 = quota * 0.5;
  const b2 = quota * 1.0;
  const b3 = quota * 1.25;
  let rem = targetComm;

  const cap1 = b1 * (r1 / 100);
  if (r1 > 0 && rem <= cap1) return rem / (r1 / 100);
  rem -= cap1;

  const cap2 = (b2 - b1) * (r2 / 100);
  if (r2 > 0 && rem <= cap2) return b1 + rem / (r2 / 100);
  rem -= cap2;

  const cap3 = (b3 - b2) * (r3 / 100);
  if (r3 > 0 && rem <= cap3) return b2 + rem / (r3 / 100);
  rem -= cap3;

  return r4 > 0 ? b3 + rem / (r4 / 100) : b3;
}

export function calculateCommission(raw: CommissionInput): CommissionResult {
  const baseSalary = clamp(raw.baseSalary, 0, 50_000_000);
  const annualQuota = clamp(raw.annualQuota, 1000, 500_000_000);
  const closedRevenue = clamp(raw.closedRevenue, 0, 500_000_000);
  const r1 = clamp(raw.tier1RatePct, 0, 50);
  const r2 = clamp(raw.tier2RatePct, 0, 60);
  const r3 = clamp(raw.tier3RatePct, 0, 75);
  const r4 = clamp(raw.tier4RatePct, 0, 90);
  const drawAmount = clamp(raw.drawAmount, 0, 10_000_000);
  const customTaxRatePct = clamp(raw.customTaxRatePct, 0, 65);
  const targetCommissionGoal = clamp(raw.targetCommissionGoal, 0, 50_000_000);

  const prog = calcProgressive(closedRevenue, annualQuota, r1, r2, r3, r4);
  const cliffCommission = calcCliff(closedRevenue, annualQuota, r1, r2, r3, r4);
  const grossCommission =
    raw.tierModel === 'cliff' ? cliffCommission : prog.total;

  const quotaAttainmentPct = (closedRevenue / annualQuota) * 100;
  const effectiveCommRatePct =
    closedRevenue > 0 ? (grossCommission / closedRevenue) * 100 : 0;

  const at100Prog = calcProgressive(annualQuota, annualQuota, r1, r2, r3, r4).total;
  const targetCommissionAt100 =
    raw.tierModel === 'cliff'
      ? calcCliff(annualQuota, annualQuota, r1, r2, r3, r4)
      : at100Prog;
  const targetOte = baseSalary + targetCommissionAt100;

  // Draw reconciliation
  let additionalCheckAfterDraw = grossCommission;
  let totalCommissionPaidOut = grossCommission;
  let drawDeficitCarryForward = 0;

  if (drawAmount > 0) {
    if (raw.drawType === 'recoverable') {
      if (grossCommission >= drawAmount) {
        additionalCheckAfterDraw = grossCommission - drawAmount;
        totalCommissionPaidOut = grossCommission;
      } else {
        additionalCheckAfterDraw = 0;
        totalCommissionPaidOut = drawAmount;
        drawDeficitCarryForward = drawAmount - grossCommission;
      }
    } else {
      additionalCheckAfterDraw = Math.max(0, grossCommission - drawAmount);
      totalCommissionPaidOut = Math.max(grossCommission, drawAmount);
    }
  }

  const actualTotalComp = baseSalary + totalCommissionPaidOut;
  const taxWithheld = calcTax(
    totalCommissionPaidOut,
    raw.useIrsSupplemental,
    customTaxRatePct
  );
  const effectiveTaxRatePct =
    totalCommissionPaidOut > 0 ? (taxWithheld / totalCommissionPaidOut) * 100 : 0;
  const netCommissionTakeHome = totalCommissionPaidOut - taxWithheld;

  // Reverse target solver
  const requiredRevenueForTarget =
    raw.tierModel === 'cliff'
      ? r2 > 0
        ? targetCommissionGoal / (r2 / 100)
        : 0
      : solveRevenueForProgressiveTarget(targetCommissionGoal, annualQuota, r1, r2, r3, r4);

  // Linear benchmark rate = blended rate at 100% quota
  const linearRate = at100Prog / annualQuota;
  const attainmentCurve: AttainmentCurvePoint[] = ATTAINMENT_BENCHMARKS.map((pct) => {
    const rev = annualQuota * (pct / 100);
    const pComm = calcProgressive(rev, annualQuota, r1, r2, r3, r4).total;
    const cComm = calcCliff(rev, annualQuota, r1, r2, r3, r4);
    const lComm = rev * linearRate;
    const activeC = raw.tierModel === 'cliff' ? cComm : pComm;
    const tax = calcTax(activeC, raw.useIrsSupplemental, customTaxRatePct);
    return {
      attainmentPct: pct,
      revenue: rev,
      progressiveCommission: pComm,
      linearCommission: lComm,
      cliffCommission: cComm,
      totalGrossComp: baseSalary + activeC,
      netCommission: activeC - tax,
    };
  });

  // Tab 2: Real Estate Splits
  const propertyPrice = clamp(raw.propertyPrice, 1000, 100_000_000);
  const listingSidePct = clamp(raw.listingSidePct, 0, 15);
  const buyerSidePct = clamp(raw.buyerSidePct, 0, 15);
  const franchiseFeePct = clamp(raw.franchiseFeePct, 0, 30);
  const agentSplitPct = clamp(raw.agentSplitPct, 0, 100);
  const deskTransactionFee = clamp(raw.deskTransactionFee, 0, 25_000);

  const totalPropertyCommissionPct = listingSidePct + buyerSidePct;
  const sellerTotalCommissionPaid = propertyPrice * (totalPropertyCommissionPct / 100);
  const sellerNetBeforeMortgage = propertyPrice - sellerTotalCommissionPaid;

  const sidePct =
    raw.representingSide === 'dual'
      ? totalPropertyCommissionPct
      : raw.representingSide === 'buyer'
      ? buyerSidePct
      : listingSidePct;
  const sideGrossGci = propertyPrice * (sidePct / 100);
  const franchiseFeeAmount = sideGrossGci * (franchiseFeePct / 100);
  const postFranchiseGci = sideGrossGci - franchiseFeeAmount;
  const brokerageCutAmount = postFranchiseGci * ((100 - agentSplitPct) / 100);
  const agentPreTaxNet = Math.max(
    0,
    postFranchiseGci - brokerageCutAmount - deskTransactionFee
  );
  const agentTax = calcTax(agentPreTaxNet, raw.useIrsSupplemental, customTaxRatePct);
  const agentAfterTaxNet = agentPreTaxNet - agentTax;

  // Tab 3: Gross-Margin vs Revenue Commission & Partner Split
  const dealListPrice = clamp(raw.dealListPrice, 100, 100_000_000);
  const dealDiscountPct = clamp(raw.dealDiscountPct, 0, 80);
  const dealCogsPct = clamp(raw.dealCogsPct, 0, 95);
  const revCommRatePct = clamp(raw.revCommRatePct, 0, 50);
  const marginCommRatePct = clamp(raw.marginCommRatePct, 0, 80);
  const partnerSplitPct = clamp(raw.partnerSplitPct, 0, 100);

  const discountedSalePrice = dealListPrice * (1 - dealDiscountPct / 100);
  const cogsAmount = dealListPrice * (dealCogsPct / 100);
  const grossProfitDollars = Math.max(0, discountedSalePrice - cogsAmount);
  const grossMarginPct =
    discountedSalePrice > 0 ? (grossProfitDollars / discountedSalePrice) * 100 : 0;

  const revCommissionAmount = discountedSalePrice * (revCommRatePct / 100);
  const marginCommissionAmount = grossProfitDollars * (marginCommRatePct / 100);
  const commissionDeltaMarginVsRev = marginCommissionAmount - revCommissionAmount;
  const revCommShareOfProfitPct =
    grossProfitDollars > 0 ? (revCommissionAmount / grossProfitDollars) * 100 : 100;

  const partnerPayout = revCommissionAmount * (partnerSplitPct / 100);
  const leadRepPayout = revCommissionAmount - partnerPayout;

  return {
    quotaAttainmentPct,
    grossCommission,
    progressiveCommission: prog.total,
    cliffCommission,
    effectiveCommRatePct,
    targetCommissionAt100,
    targetOte,
    actualTotalComp,
    tierSlices: prog.slices,
    additionalCheckAfterDraw,
    totalCommissionPaidOut,
    drawDeficitCarryForward,
    effectiveTaxRatePct,
    taxWithheld,
    netCommissionTakeHome,
    requiredRevenueForTarget,
    attainmentCurve,
    totalPropertyCommissionPct,
    sellerTotalCommissionPaid,
    sellerNetBeforeMortgage,
    sideGrossGci,
    franchiseFeeAmount,
    postFranchiseGci,
    brokerageCutAmount,
    agentPreTaxNet,
    agentAfterTaxNet,
    discountedSalePrice,
    cogsAmount,
    grossProfitDollars,
    grossMarginPct,
    revCommissionAmount,
    marginCommissionAmount,
    commissionDeltaMarginVsRev,
    revCommShareOfProfitPct,
    leadRepPayout,
    partnerPayout,
  };
}

function csvEscape(cell: string | number): string {
  const s = String(cell);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportCommissionCsv(
  input: CommissionInput,
  result: CommissionResult,
  headers: [string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(csvEscape).join(',')];
  for (const pt of result.attainmentCurve) {
    lines.push(
      [
        `${pt.attainmentPct}%`,
        `${input.currency} ${pt.revenue.toFixed(0)}`,
        pt.progressiveCommission.toFixed(2),
        pt.linearCommission.toFixed(2),
        pt.totalGrossComp.toFixed(2),
        pt.netCommission.toFixed(2),
      ]
        .map(csvEscape)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
