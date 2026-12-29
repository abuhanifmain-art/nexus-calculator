export type NewCarTab = 'otd' | 'gap' | 'lease' | 'credit';
export type NewCarCurrency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';
export type FilingStatus = 'single' | 'married';

export const NEW_CAR_CURRENCIES: Record<
  NewCarCurrency,
  { symbol: string; code: NewCarCurrency }
> = {
  USD: { symbol: '$', code: 'USD' },
  EUR: { symbol: '€', code: 'EUR' },
  GBP: { symbol: '£', code: 'GBP' },
  CAD: { symbol: 'CA$', code: 'CAD' },
  CHF: { symbol: 'CHF ', code: 'CHF' },
};

export interface NewCarLoanInput {
  msrp: number;
  dealerDiscount: number;
  factoryRebate: number;
  destinationAndDocFees: number;
  salesTaxPct: number;
  downPayment: number;
  tradeInValue: number;
  tradeInReducesTax: boolean;
  aprPct: number;
  termMonths: number;
  // 2026 OBBBA US-Assembled New Car Loan Interest Tax Deduction (2025-2028)
  isUsAssembledEligible: boolean;
  filingStatus: FilingStatus;
  annualMagi: number;
  marginalTaxPct: number;
  // Buy vs Lease (36-month lease repeated or compared over 6 years)
  leaseTermMonths: number;
  leaseResidualPct: number;
  leaseMoneyFactor: number; // e.g. 0.0025 => 6.0% APR equivalent
  leaseAcquisitionFee: number;
  leaseDownPayment: number;
  // Monthly income for 20/4/10 audit
  grossMonthlyIncome: number;
}

export interface DepreciationGapPoint {
  month: number;
  year: number;
  loanBalance: number;
  vehicleValue: number;
  equity: number; // vehicleValue - loanBalance (< 0 = underwater / GAP exposure)
}

export interface CreditTierRow {
  id: 'superPrime' | 'prime' | 'nearPrime' | 'subprime';
  scoreRange: string;
  aprPct: number;
  monthlyPayment: number;
  totalInterest: number;
  deltaInterestVsSuper: number;
}

export interface NewCarLoanResult {
  negotiatedPrice: number;
  taxableAmount: number;
  salesTaxAmount: number;
  outTheDoorPrice: number;
  loanAmount: number;
  monthlyPayment: number;
  totalInterest: number;
  totalPayments: number;
  firstYearInterest: number;
  // 2026 OBBBA Auto Loan Interest Deduction (up to $10,000/yr, phaseout $200 per $1k over $100k/$200k MAGI)
  obbbaEffectiveAnnualCap: number;
  obbbaYear1DeductibleInterest: number;
  obbbaYear1TaxSavings: number;
  obbbaLifetimeTaxSavings: number;
  effectiveAfterTaxAprPct: number;
  // Depreciation & GAP Risk
  peakUnderwaterGap: number;
  monthsUnderwater: number;
  needsGapInsurance: boolean;
  yr3ResaleValue: number;
  yr6ResaleValue: number;
  gapTimeline: DepreciationGapPoint[];
  // Buy vs. Lease (36-mo & 6-yr horizon)
  leaseMonthlyPreTax: number;
  leaseMonthlyWithTax: number;
  leaseAprEquivalentPct: number;
  lease3YrTotalCashOut: number;
  buy3YrNetCostAfterEquity: number;
  lease6YrTotalCashOut: number;
  buy6YrNetCostAfterEquity: number;
  buy6YrWealthAdvantage: number;
  // 20/4/10 Rule & Credit Tiers
  downAndTradePct: number;
  paymentToIncomePct: number;
  passes20Down: boolean;
  passes48Term: boolean;
  passes10Income: boolean;
  creditTiers: CreditTierRow[];
}

export interface NewCarPreset {
  id: string;
  tab: NewCarTab;
  currency: NewCarCurrency;
  input: Partial<NewCarLoanInput>;
}

const r2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;
const clamp = (n: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));

function calcPmt(principal: number, aprPct: number, months: number): number {
  const n = Math.max(1, Math.round(months));
  const r = aprPct / 100 / 12;
  if (principal <= 0) return 0;
  if (r <= 0) return principal / n;
  const f = Math.pow(1 + r, n);
  return (principal * (r * f)) / (f - 1);
}

/** Realistic new-car market value curve: -10% drive-off, -20% Yr 1, -15%/yr Yrs 2-5, -10%/yr Yr 6+ */
function estimateNewCarValue(msrp: number, month: number): number {
  if (month === 0) return msrp * 0.92;
  const yr = month / 12;
  if (yr <= 1) return msrp * (0.92 - 0.12 * yr); // hits 80% at month 12
  const yr1Val = msrp * 0.8;
  if (yr <= 5) return yr1Val * Math.pow(0.85, yr - 1);
  return yr1Val * Math.pow(0.85, 4) * Math.pow(0.9, yr - 5);
}

export const NEW_CAR_PRESETS: NewCarPreset[] = [
  {
    id: 'us_suv_60m',
    tab: 'otd',
    currency: 'USD',
    input: {
      msrp: 44000,
      dealerDiscount: 2000,
      factoryRebate: 1500,
      destinationAndDocFees: 1650,
      salesTaxPct: 7.0,
      downPayment: 6000,
      tradeInValue: 4000,
      aprPct: 5.99,
      termMonths: 60,
      isUsAssembledEligible: true,
      filingStatus: 'single',
      annualMagi: 88000,
      marginalTaxPct: 22,
    },
  },
  {
    id: 'zero_down_84m_gap',
    tab: 'gap',
    currency: 'USD',
    input: {
      msrp: 48000,
      dealerDiscount: 1000,
      factoryRebate: 0,
      destinationAndDocFees: 1850,
      salesTaxPct: 7.5,
      downPayment: 2000,
      tradeInValue: 0,
      aprPct: 7.49,
      termMonths: 84,
      isUsAssembledEligible: true,
    },
  },
  {
    id: 'buy_vs_lease_36m',
    tab: 'lease',
    currency: 'USD',
    input: {
      msrp: 45000,
      dealerDiscount: 1500,
      factoryRebate: 1000,
      destinationAndDocFees: 1495,
      salesTaxPct: 7.0,
      downPayment: 5000,
      tradeInValue: 0,
      aprPct: 5.75,
      termMonths: 60,
      leaseTermMonths: 36,
      leaseResidualPct: 58,
      leaseMoneyFactor: 0.0024,
      leaseAcquisitionFee: 695,
      leaseDownPayment: 3000,
    },
  },
  {
    id: 'eu_compact_eur',
    tab: 'otd',
    currency: 'EUR',
    input: {
      msrp: 34000,
      dealerDiscount: 2200,
      factoryRebate: 1000,
      destinationAndDocFees: 990,
      salesTaxPct: 0,
      downPayment: 6500,
      tradeInValue: 3500,
      aprPct: 4.99,
      termMonths: 48,
      isUsAssembledEligible: false,
    },
  },
];

export function calculateNewCarLoan(raw: NewCarLoanInput): NewCarLoanResult {
  const msrp = clamp(raw.msrp, 5000, 500000);
  const dealerDiscount = clamp(raw.dealerDiscount, 0, msrp * 0.4);
  const factoryRebate = clamp(raw.factoryRebate, 0, msrp * 0.3);
  const fees = clamp(raw.destinationAndDocFees, 0, 20000);
  const salesTaxPct = clamp(raw.salesTaxPct, 0, 25);
  const downPayment = clamp(raw.downPayment, 0, msrp);
  const tradeInValue = clamp(raw.tradeInValue, 0, msrp);
  const aprPct = clamp(raw.aprPct, 0, 30);
  const termMonths = clamp(Math.round(raw.termMonths), 12, 84);
  const annualMagi = clamp(raw.annualMagi, 0, 1000000);
  const marginalTaxPct = clamp(raw.marginalTaxPct, 0, 50);
  const grossMonthlyIncome = clamp(raw.grossMonthlyIncome, 500, 100000);

  const negotiatedPrice = Math.max(0, msrp - dealerDiscount - factoryRebate);
  const taxableAmount = Math.max(
    0,
    negotiatedPrice - (raw.tradeInReducesTax ? tradeInValue : 0)
  );
  const salesTaxAmount = taxableAmount * (salesTaxPct / 100);
  const outTheDoorPrice = negotiatedPrice + fees + salesTaxAmount;
  const loanAmount = Math.max(0, outTheDoorPrice - downPayment - tradeInValue);

  const monthlyPayment = calcPmt(loanAmount, aprPct, termMonths);
  const totalPayments = monthlyPayment * termMonths;
  const totalInterest = Math.max(0, totalPayments - loanAmount);

  // Month-by-month simulation for exact annual interest & GAP depreciation timeline
  const r = aprPct / 100 / 12;
  let bal = loanAmount;
  let firstYearInterest = 0;
  let annualInterestBucket = 0;
  let peakUnderwaterGap = 0;
  let monthsUnderwater = 0;
  let obbbaLifetimeDeductible = 0;

  // 2026 OBBBA cap ($10,000 reduced by $200 per $1,000 over $100k single / $200k married)
  const magiFloor = raw.filingStatus === 'married' ? 200000 : 100000;
  const excessMagi = Math.max(0, annualMagi - magiFloor);
  const capReduction = excessMagi > 0 ? Math.ceil(excessMagi / 1000) * 200 : 0;
  const obbbaEffectiveAnnualCap = raw.isUsAssembledEligible
    ? Math.max(0, 10000 - capReduction)
    : 0;

  const gapTimeline: DepreciationGapPoint[] = [
    {
      month: 0,
      year: 0,
      loanBalance: r2(loanAmount),
      vehicleValue: r2(estimateNewCarValue(msrp, 0)),
      equity: r2(estimateNewCarValue(msrp, 0) - loanAmount),
    },
  ];

  let balAtMonth36 = 0;
  for (let m = 1; m <= termMonths; m++) {
    const interestM = bal * r;
    const principalM = Math.min(bal, Math.max(0, monthlyPayment - interestM));
    bal = Math.max(0, bal - principalM);
    annualInterestBucket += interestM;
    if (m <= 12) firstYearInterest += interestM;
    if (m === 36) balAtMonth36 = bal;

    if (m % 12 === 0 || m === termMonths) {
      // OBBBA applies 2025-2028 (up to first 4 loan years for 2026 loans -> 2026, 2027, 2028 = 3 full years)
      const loanYr = Math.ceil(m / 12);
      if (loanYr <= 3) {
        obbbaLifetimeDeductible += Math.min(annualInterestBucket, obbbaEffectiveAnnualCap);
      }
      annualInterestBucket = 0;
    }

    const mv = estimateNewCarValue(msrp, m);
    const eq = mv - bal;
    if (eq < 0) {
      monthsUnderwater++;
      if (-eq > peakUnderwaterGap) peakUnderwaterGap = -eq;
    }

    if (m % 6 === 0 || m === termMonths) {
      gapTimeline.push({
        month: m,
        year: r2(m / 12),
        loanBalance: r2(bal),
        vehicleValue: r2(mv),
        equity: r2(eq),
      });
    }
  }

  const obbbaYear1DeductibleInterest = Math.min(firstYearInterest, obbbaEffectiveAnnualCap);
  const obbbaYear1TaxSavings = obbbaYear1DeductibleInterest * (marginalTaxPct / 100);
  const obbbaLifetimeTaxSavings = obbbaLifetimeDeductible * (marginalTaxPct / 100);
  const netInterestAfterTax = Math.max(0, totalInterest - obbbaLifetimeTaxSavings);
  const effectiveAfterTaxAprPct =
    totalInterest > 0 ? aprPct * (netInterestAfterTax / totalInterest) : 0;

  // Buy vs. Lease comparison (3-yr & 6-yr horizon)
  const leaseMonths = clamp(Math.round(raw.leaseTermMonths), 24, 48);
  const residualVal = msrp * (clamp(raw.leaseResidualPct, 30, 80) / 100);
  const leaseMf = clamp(raw.leaseMoneyFactor, 0.0001, 0.01);
  const leaseAcq = clamp(raw.leaseAcquisitionFee, 0, 2500);
  const leaseDown = clamp(raw.leaseDownPayment, 0, msrp * 0.4);
  const adjCapCost = Math.max(residualVal, negotiatedPrice + leaseAcq - leaseDown);
  const leaseDepreciation = (adjCapCost - residualVal) / leaseMonths;
  const leaseRentCharge = (adjCapCost + residualVal) * leaseMf;
  const leaseMonthlyPreTax = leaseDepreciation + leaseRentCharge;
  const leaseMonthlyWithTax = leaseMonthlyPreTax * (1 + salesTaxPct / 100);
  const leaseAprEquivalentPct = leaseMf * 2400;

  const lease3YrTotalCashOut = leaseDown + leaseMonthlyWithTax * 36 + 395; // incl. $395 disposition
  const yr3ResaleValue = estimateNewCarValue(msrp, 36);
  const buy3YrCashOut = downPayment + tradeInValue + monthlyPayment * Math.min(36, termMonths);
  const buy3YrEquity = yr3ResaleValue - (termMonths > 36 ? balAtMonth36 : 0);
  const buy3YrNetCostAfterEquity = buy3YrCashOut - buy3YrEquity - obbbaLifetimeTaxSavings;

  const lease6YrTotalCashOut = lease3YrTotalCashOut * 2;
  const yr6ResaleValue = estimateNewCarValue(msrp, 72);
  const buy6YrCashOut = downPayment + tradeInValue + totalPayments;
  const buy6YrNetCostAfterEquity = buy6YrCashOut - yr6ResaleValue - obbbaLifetimeTaxSavings;
  const buy6YrWealthAdvantage = lease6YrTotalCashOut - buy6YrNetCostAfterEquity;

  // 20/4/10 Rule & Credit Tiers
  const downAndTradePct =
    outTheDoorPrice > 0 ? ((downPayment + tradeInValue) / outTheDoorPrice) * 100 : 0;
  const paymentToIncomePct =
    grossMonthlyIncome > 0 ? (monthlyPayment / grossMonthlyIncome) * 100 : 0;

  const tiersBase: Array<{ id: CreditTierRow['id']; scoreRange: string; aprPct: number }> = [
    { id: 'superPrime', scoreRange: '781–850', aprPct: 5.18 },
    { id: 'prime', scoreRange: '661–780', aprPct: 6.64 },
    { id: 'nearPrime', scoreRange: '601–660', aprPct: 9.85 },
    { id: 'subprime', scoreRange: '501–600', aprPct: 13.22 },
  ];
  const superInt = calcPmt(loanAmount, 5.18, termMonths) * termMonths - loanAmount;
  const creditTiers: CreditTierRow[] = tiersBase.map((tier) => {
    const pmt = calcPmt(loanAmount, tier.aprPct, termMonths);
    const totInt = Math.max(0, pmt * termMonths - loanAmount);
    return {
      ...tier,
      monthlyPayment: r2(pmt),
      totalInterest: r2(totInt),
      deltaInterestVsSuper: r2(Math.max(0, totInt - superInt)),
    };
  });

  return {
    negotiatedPrice: r2(negotiatedPrice),
    taxableAmount: r2(taxableAmount),
    salesTaxAmount: r2(salesTaxAmount),
    outTheDoorPrice: r2(outTheDoorPrice),
    loanAmount: r2(loanAmount),
    monthlyPayment: r2(monthlyPayment),
    totalInterest: r2(totalInterest),
    totalPayments: r2(totalPayments),
    firstYearInterest: r2(firstYearInterest),
    obbbaEffectiveAnnualCap: r2(obbbaEffectiveAnnualCap),
    obbbaYear1DeductibleInterest: r2(obbbaYear1DeductibleInterest),
    obbbaYear1TaxSavings: r2(obbbaYear1TaxSavings),
    obbbaLifetimeTaxSavings: r2(obbbaLifetimeTaxSavings),
    effectiveAfterTaxAprPct: r2(effectiveAfterTaxAprPct),
    peakUnderwaterGap: r2(peakUnderwaterGap),
    monthsUnderwater,
    needsGapInsurance: peakUnderwaterGap > 1000,
    yr3ResaleValue: r2(yr3ResaleValue),
    yr6ResaleValue: r2(yr6ResaleValue),
    gapTimeline,
    leaseMonthlyPreTax: r2(leaseMonthlyPreTax),
    leaseMonthlyWithTax: r2(leaseMonthlyWithTax),
    leaseAprEquivalentPct: r2(leaseAprEquivalentPct),
    lease3YrTotalCashOut: r2(lease3YrTotalCashOut),
    buy3YrNetCostAfterEquity: r2(buy3YrNetCostAfterEquity),
    lease6YrTotalCashOut: r2(lease6YrTotalCashOut),
    buy6YrNetCostAfterEquity: r2(buy6YrNetCostAfterEquity),
    buy6YrWealthAdvantage: r2(buy6YrWealthAdvantage),
    downAndTradePct: r2(downAndTradePct),
    paymentToIncomePct: r2(paymentToIncomePct),
    passes20Down: downAndTradePct >= 20,
    passes48Term: termMonths <= 48,
    passes10Income: paymentToIncomePct <= 10,
    creditTiers,
  };
}

function escapeCsv(v: string | number): string {
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function generateNewCarCsv(
  res: NewCarLoanResult,
  currency: NewCarCurrency
): string {
  const rows: Array<Array<string | number>> = [
    ['Month', 'Year', `Loan Balance (${currency})`, `Est. Vehicle Value (${currency})`, `Net Equity / GAP (${currency})`],
    ...res.gapTimeline.map((pt) => [
      pt.month,
      pt.year,
      pt.loanBalance,
      pt.vehicleValue,
      pt.equity,
    ]),
  ];
  return rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
}
