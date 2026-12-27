// ═══════════════════════════════════════════════════════
// RENT VS. BUY ENGINE — 2026 MULTI-REGION
// ═══════════════════════════════════════════════════════
// Pure TypeScript financial engine — zero React/DOM deps.
// Fixes legacy /105 compounding bug, adds PMI auto-drop at 78% LTV,
// tracks exact after-tax brokerage liquidation (basis vs gain),
// models 2026 US OBBBA ($40,400 SALT cap, $32,200/$16,100 std ded,
// deductible PMI), DE Grunderwerbsteuer (3.5%–6.5%) & Kaufnebenkosten,
// FR 2026 DMTO 5% vs primo-accédant vs neuf, ES 2026 ITP 6%–10%,
// NYT-style Equivalent Break-Even Monthly Rent binary solver,
// 5% Rule / Kaufpreisfaktor breakdown, 4 stress tests & RFC-4180 CSV.
// ═══════════════════════════════════════════════════════

export type RegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type RvbMode = 'trajectory' | 'unrecoverable' | 'regional' | 'stress';
export type UsFilingStatus = 'married' | 'single' | 'hoh';

export interface RentVsBuyInput {
  region: RegionCode;
  currency: 'USD' | 'EUR';
  homePrice: number;
  downPaymentPct: number;
  mortgageRatePct: number;
  loanTermYears: number;
  buyingClosingCostPct: number;
  sellingClosingCostPct: number;
  propertyTaxRatePct: number;
  annualMaintenancePct: number;
  monthlyHoaAndInsurance: number;
  homeAppreciationPct: number;
  monthlyRent: number;
  rentGrowthPct: number;
  investmentReturnPct: number;
  investmentTaxRatePct: number;
  inflationRatePct: number;
  holdingPeriodYears: number;
  marginalTaxRatePct: number;
  usFilingStatus: UsFilingStatus;
  pmiRatePct: number;
  otherStateIncomeTax: number;
}

export interface RegionalRvbPreset {
  region: RegionCode;
  label: string;
  currency: 'USD' | 'EUR';
  input: RentVsBuyInput;
}

// Verified 2026 Regulatory Constants
export const US_2026_STD_DEDUCTION: Record<UsFilingStatus, number> = {
  married: 32200,
  single: 16100,
  hoh: 24150,
};
export const US_2026_SALT_CAP = 40400;
export const US_2026_MORTGAGE_DEBT_CAP = 750000;
export const US_2026_SEC121_EXCLUSION: Record<UsFilingStatus, number> = {
  married: 500000,
  single: 250000,
  hoh: 250000,
};

export const DE_2026_STATES = [
  { id: 'bayern', label: 'Bayern (3,5% GrESt)', transferTaxPct: 3.5, totalClosingPct: 9.07 },
  { id: 'bw_nds', label: 'BW / NDS / RP (5,0% GrESt)', transferTaxPct: 5.0, totalClosingPct: 10.57 },
  { id: 'hh_sn', label: 'HH / SN / HB (5,5% GrESt)', transferTaxPct: 5.5, totalClosingPct: 11.07 },
  { id: 'be_he', label: 'Berlin / Hessen (6,0% GrESt)', transferTaxPct: 6.0, totalClosingPct: 11.57 },
  { id: 'nrw_bb', label: 'NRW / BB / SH / SL (6,5% GrESt)', transferTaxPct: 6.5, totalClosingPct: 12.07 },
] as const;

export const FR_2026_NOTAIRE_PROFILES = [
  { id: 'ancien_std', label: 'Ancien 2026 (DMTO 5,0%)', totalClosingPct: 8.2 },
  { id: 'primo', label: 'Ancien Primo-Accédant (DMTO 4,5%)', totalClosingPct: 7.5 },
  { id: 'neuf', label: 'Neuf / VEFA', totalClosingPct: 2.5 },
] as const;

export const ES_2026_ITP_PROFILES = [
  { id: 'madrid', label: 'Madrid (ITP 6% + 1,5%)', totalClosingPct: 7.5 },
  { id: 'media', label: 'Media España (ITP 8% + 1,5%)', totalClosingPct: 9.5 },
  { id: 'cataluna', label: 'Cataluña (ITP 10% + 1,5%)', totalClosingPct: 11.5 },
] as const;

export const REGIONAL_RVB_PRESETS: Record<RegionCode, RegionalRvbPreset> = {
  US: {
    region: 'US',
    label: 'US (USD)',
    currency: 'USD',
    input: {
      region: 'US',
      currency: 'USD',
      homePrice: 450000,
      downPaymentPct: 20,
      mortgageRatePct: 6.25,
      loanTermYears: 30,
      buyingClosingCostPct: 3.0,
      sellingClosingCostPct: 6.0,
      propertyTaxRatePct: 1.15,
      annualMaintenancePct: 1.0,
      monthlyHoaAndInsurance: 320,
      homeAppreciationPct: 3.5,
      monthlyRent: 2650,
      rentGrowthPct: 3.0,
      investmentReturnPct: 7.5,
      investmentTaxRatePct: 15.0,
      inflationRatePct: 2.5,
      holdingPeriodYears: 10,
      marginalTaxRatePct: 24.0,
      usFilingStatus: 'married',
      pmiRatePct: 0.7,
      otherStateIncomeTax: 8500,
    },
  },
  DE: {
    region: 'DE',
    label: 'Deutschland (EUR)',
    currency: 'EUR',
    input: {
      region: 'DE',
      currency: 'EUR',
      homePrice: 420000,
      downPaymentPct: 20,
      mortgageRatePct: 3.6,
      loanTermYears: 25,
      buyingClosingCostPct: 11.57, // 6.0% GrESt + 2.0% Notar/Grundbuch + 3.57% Makler
      sellingClosingCostPct: 3.57,
      propertyTaxRatePct: 0.25,
      annualMaintenancePct: 1.0,
      monthlyHoaAndInsurance: 240,
      homeAppreciationPct: 2.5,
      monthlyRent: 1900,
      rentGrowthPct: 2.5,
      investmentReturnPct: 7.0,
      investmentTaxRatePct: 18.46, // 30% Teilfreistellung equity ETF
      inflationRatePct: 2.0,
      holdingPeriodYears: 10,
      marginalTaxRatePct: 0,
      usFilingStatus: 'married',
      pmiRatePct: 0,
      otherStateIncomeTax: 0,
    },
  },
  FR: {
    region: 'FR',
    label: 'France (EUR)',
    currency: 'EUR',
    input: {
      region: 'FR',
      currency: 'EUR',
      homePrice: 360000,
      downPaymentPct: 20,
      mortgageRatePct: 3.4,
      loanTermYears: 25,
      buyingClosingCostPct: 8.2, // 2026 DMTO 5.0% ancien
      sellingClosingCostPct: 4.0,
      propertyTaxRatePct: 0.5,
      annualMaintenancePct: 1.0,
      monthlyHoaAndInsurance: 180,
      homeAppreciationPct: 2.5,
      monthlyRent: 1600,
      rentGrowthPct: 2.5,
      investmentReturnPct: 7.0,
      investmentTaxRatePct: 17.2, // PEA 5+ yrs social levies
      inflationRatePct: 2.0,
      holdingPeriodYears: 10,
      marginalTaxRatePct: 0,
      usFilingStatus: 'married',
      pmiRatePct: 0,
      otherStateIncomeTax: 0,
    },
  },
  ES: {
    region: 'ES',
    label: 'España (EUR)',
    currency: 'EUR',
    input: {
      region: 'ES',
      currency: 'EUR',
      homePrice: 320000,
      downPaymentPct: 20,
      mortgageRatePct: 3.1,
      loanTermYears: 25,
      buyingClosingCostPct: 9.5, // ITP 8% + 1.5% notaría/registro/tasación
      sellingClosingCostPct: 3.0,
      propertyTaxRatePct: 0.4,
      annualMaintenancePct: 1.0,
      monthlyHoaAndInsurance: 110,
      homeAppreciationPct: 3.0,
      monthlyRent: 1250,
      rentGrowthPct: 3.0,
      investmentReturnPct: 7.0,
      investmentTaxRatePct: 21.0, // Base del ahorro 6k-50k bracket
      inflationRatePct: 2.0,
      holdingPeriodYears: 10,
      marginalTaxRatePct: 0,
      usFilingStatus: 'married',
      pmiRatePct: 0,
      otherStateIncomeTax: 0,
    },
  },
};

export function localeToRvbRegion(locale: string): RegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

export interface YearlyRvbRow {
  year: number;
  homeValue: number;
  mortgageBalance: number;
  homeEquityGross: number;
  buyerNetWorthAfterTax: number;
  renterPortfolioGross: number;
  renterNetWorthAfterTax: number;
  buyAdvantage: number; // > 0 Buying wins, < 0 Renting wins
  annualBuyOutflow: number;
  annualRentOutflow: number;
  annualTaxShield: number;
  cumBuyerUnrecoverable: number;
  cumRenterUnrecoverable: number;
  monthlyRentEnd: number;
}

export interface UnrecoverableBreakdown {
  year1MortgageInterest: number;
  year1Pmi: number;
  year1PropertyTax: number;
  year1Maintenance: number;
  year1HoaAndInsurance: number;
  amortizedClosingPerYear: number;
  opportunityCostDownPaymentYr1: number;
  expectedHomeAppreciationYr1: number;
  year1TaxShield: number;
  netUnrecoverableBuyAnnual: number;
  effectiveRulePctOfHomePrice: number; // Comparable to Ben Felix 5% Rule
  year1RentAnnual: number;
  priceToRentRatio: number; // Kaufpreisfaktor
}

export interface RegionalClosingVariantRow {
  id: string;
  label: string;
  closingCostPct: number;
  upfrontCashNeeded: number;
  breakevenYear: number | null;
  advantageAtHorizon: number;
}

export interface StressScenarioRow {
  id: 'base' | 'rate_plus_15' | 'flat_home_1pct' | 'stocks_plus_2';
  breakevenYear: number | null;
  advantageAtHorizon: number;
  buyerNetWorthAtHorizon: number;
  renterNetWorthAtHorizon: number;
  winner: 'buy' | 'rent' | 'tie';
}

export interface HorizonRow {
  years: number;
  buyerNetWorth: number;
  renterNetWorth: number;
  buyAdvantage: number;
  winner: 'buy' | 'rent';
}

export interface RentVsBuyResult {
  // Core upfront & monthly
  downPaymentAmount: number;
  buyingClosingAmount: number;
  upfrontBuyCash: number;
  loanAmount: number;
  monthlyPrincipalAndInterest: number;
  year1MonthlyPmi: number;
  pmiDropMonth: number | null;
  year1MonthlyBuyAllIn: number;
  year1MonthlyRentAllIn: number;
  // Headline verdict at holdingPeriodYears
  holdingPeriodYears: number;
  buyerNetWorthAtHorizon: number;
  renterNetWorthAtHorizon: number;
  buyAdvantageAtHorizon: number;
  winnerAtHorizon: 'buy' | 'rent' | 'tie';
  breakevenYear: number | null; // null if buying never beats renting in 30 yrs
  equivalentBreakevenMonthlyRent: number; // NYT-style threshold rent at holdingPeriodYears
  // US 2026 OBBBA itemization telemetry
  usYear1ItemizedTotal: number;
  usYear1StdDeduction: number;
  usItemizesYear1: boolean;
  usYear1TaxShield: number;
  // Detailed breakdowns
  unrecoverable: UnrecoverableBreakdown;
  regionalVariants: RegionalClosingVariantRow[];
  stressScenarios: StressScenarioRow[];
  horizonMatrix: HorizonRow[];
  schedule: YearlyRvbRow[];
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

function simulateCore(raw: RentVsBuyInput): {
  downPaymentAmount: number;
  buyingClosingAmount: number;
  upfrontBuyCash: number;
  loanAmount: number;
  monthlyPI: number;
  year1MonthlyPmi: number;
  pmiDropMonth: number | null;
  year1MonthlyBuyAllIn: number;
  year1MonthlyRentAllIn: number;
  usYear1ItemizedTotal: number;
  usYear1StdDeduction: number;
  usYear1TaxShield: number;
  breakevenYear: number | null;
  unrecoverable: UnrecoverableBreakdown;
  schedule: YearlyRvbRow[];
} {
  const homePrice = Math.max(25000, Number.isFinite(raw.homePrice) ? raw.homePrice : 350000);
  const dpPct = clamp(raw.downPaymentPct, 0, 100);
  const downPaymentAmount = homePrice * (dpPct / 100);
  const loanAmount = Math.max(0, homePrice - downPaymentAmount);
  const mortgageRate = clamp(raw.mortgageRatePct, 0, 20) / 100;
  const termYears = clamp(Math.round(raw.loanTermYears), 5, 40);
  const totalLoanMonths = termYears * 12;
  const monthlyLoanRate = mortgageRate / 12;

  let monthlyPI = 0;
  if (loanAmount > 0) {
    if (monthlyLoanRate > 0) {
      const f = Math.pow(1 + monthlyLoanRate, totalLoanMonths);
      monthlyPI = (loanAmount * monthlyLoanRate * f) / (f - 1);
    } else {
      monthlyPI = loanAmount / totalLoanMonths;
    }
  }

  const buyClosePct = clamp(raw.buyingClosingCostPct, 0, 25) / 100;
  const sellClosePct = clamp(raw.sellingClosingCostPct, 0, 15) / 100;
  const propTaxRate = clamp(raw.propertyTaxRatePct, 0, 6) / 100;
  const maintRate = clamp(raw.annualMaintenancePct, 0, 6) / 100;
  const hoaInsMonthlyBase = Math.max(0, Number.isFinite(raw.monthlyHoaAndInsurance) ? raw.monthlyHoaAndInsurance : 0);
  const appRate = clamp(raw.homeAppreciationPct, -5, 15) / 100;
  const rentMonthlyBase = Math.max(100, Number.isFinite(raw.monthlyRent) ? raw.monthlyRent : 1500);
  const rentGrowth = clamp(raw.rentGrowthPct, -5, 15) / 100;
  const invReturn = clamp(raw.investmentReturnPct, 0, 20) / 100;
  const invTaxRate = clamp(raw.investmentTaxRatePct, 0, 45) / 100;
  const infRate = clamp(raw.inflationRatePct, 0, 12) / 100;
  const horizon = clamp(Math.round(raw.holdingPeriodYears), 1, 30);
  const marginalTax = clamp(raw.marginalTaxRatePct, 0, 50) / 100;
  const pmiRate = clamp(raw.pmiRatePct, 0, 3) / 100;
  const otherSalt = Math.max(0, Number.isFinite(raw.otherStateIncomeTax) ? raw.otherStateIncomeTax : 0);

  const buyingClosingAmount = homePrice * buyClosePct;
  const upfrontBuyCash = downPaymentAmount + buyingClosingAmount;
  const securityDeposit = rentMonthlyBase * (raw.region === 'DE' ? 3 : 1);
  const rentersInsAnnualBase = raw.region === 'US' ? 240 : 140;

  // Exact monthly compounding rates (fixes legacy / 105 bug!)
  const monthlyInvRate = Math.pow(1 + invReturn, 1 / 12) - 1;
  const monthlyAppRate = Math.pow(1 + appRate, 1 / 12) - 1;

  let curHomeVal = homePrice;
  let mortgageBal = loanAmount;
  let renterPort = Math.max(0, upfrontBuyCash - securityDeposit);
  let renterBasis = renterPort;
  let buyerPort = Math.max(0, securityDeposit - upfrontBuyCash);
  let buyerBasis = buyerPort;

  const initialLtv = homePrice > 0 ? loanAmount / homePrice : 0;
  const pmiActiveInitially = raw.region === 'US' && initialLtv > 0.8 && pmiRate > 0;
  const monthlyPmiAmount = pmiActiveInitially ? (loanAmount * pmiRate) / 12 : 0;
  let pmiDropMonth: number | null = pmiActiveInitially ? null : 0;

  let cumBuyerUnrec = buyingClosingAmount;
  let cumRenterUnrec = 0;

  let usYear1ItemizedTotal = 0;
  const usYear1StdDeduction = US_2026_STD_DEDUCTION[raw.usFilingStatus] ?? 32200;
  let usYear1TaxShield = 0;

  let yr1Interest = 0;
  let yr1Pmi = 0;
  let yr1PropTax = 0;
  let yr1Maint = 0;
  let yr1HoaIns = 0;
  let yr1Rent = 0;
  let yr1BuyOutflowTotal = 0;
  let yr1RentOutflowTotal = 0;

  const schedule: YearlyRvbRow[] = [];

  for (let y = 1; y <= 30; y++) {
    const rentGrowthFactor = Math.pow(1 + rentGrowth, y - 1);
    const infFactor = Math.pow(1 + infRate, y - 1);
    const curMonthlyRent = rentMonthlyBase * rentGrowthFactor;
    const curMonthlyRentersIns = (rentersInsAnnualBase * infFactor) / 12;
    const curMonthlyHoaIns = hoaInsMonthlyBase * infFactor;

    let annualInterest = 0;
    let annualPmi = 0;
    let annualPropTax = 0;
    let annualMaint = 0;
    let annualHoaIns = 0;
    let annualBuyGross = 0;
    let annualRentOut = 0;

    // Pre-estimate Year's US OBBBA tax shield cleanly from start-of-year balance
    // (applied monthly so opportunity cost matches reality)
    let estAnnualInterest = 0;
    let estAnnualPmi = 0;
    let tmpBal = mortgageBal;
    for (let m = 1; m <= 12; m++) {
      if (tmpBal > 0) {
        const intr = tmpBal * monthlyLoanRate;
        const prin = Math.min(tmpBal, monthlyPI - intr);
        estAnnualInterest += intr;
        if (pmiActiveInitially && tmpBal > 0.78 * homePrice) {
          estAnnualPmi += monthlyPmiAmount;
        }
        tmpBal = Math.max(0, tmpBal - prin);
      }
    }
    const estAnnualPropTax = curHomeVal * propTaxRate;
    let annualTaxShield = 0;
    let itemizedTotal = 0;
    if (raw.region === 'US' && marginalTax > 0) {
      const debtCapRatio = loanAmount > 0 ? Math.min(1, US_2026_MORTGAGE_DEBT_CAP / loanAmount) : 1;
      // 2026 OBBBA: mortgage interest up to $750k debt + PMI are deductible, SALT capped at $40,400
      const deductibleInterestAndPmi = estAnnualInterest * debtCapRatio + estAnnualPmi;
      const deductibleSalt = Math.min(US_2026_SALT_CAP, estAnnualPropTax + otherSalt);
      itemizedTotal = deductibleInterestAndPmi + deductibleSalt;
      annualTaxShield = Math.max(0, itemizedTotal - usYear1StdDeduction) * marginalTax;
    }
    if (y === 1) {
      usYear1ItemizedTotal = itemizedTotal;
      usYear1TaxShield = annualTaxShield;
    }
    const monthlyTaxShield = annualTaxShield / 12;

    for (let m = 1; m <= 12; m++) {
      const globalMonth = (y - 1) * 12 + m;

      let mInterest = 0;
      let mPrincipal = 0;
      let mPmi = 0;

      if (mortgageBal > 0) {
        mInterest = mortgageBal * monthlyLoanRate;
        mPrincipal = Math.min(mortgageBal, monthlyPI - mInterest);
        if (pmiActiveInitially && mortgageBal > 0.78 * homePrice) {
          mPmi = monthlyPmiAmount;
        } else if (pmiActiveInitially && pmiDropMonth === null) {
          pmiDropMonth = globalMonth;
        }
        mortgageBal = Math.max(0, mortgageBal - mPrincipal);
      } else if (pmiActiveInitially && pmiDropMonth === null) {
        pmiDropMonth = globalMonth;
      }

      const mPropTax = (curHomeVal * propTaxRate) / 12;
      const mMaint = (curHomeVal * maintRate) / 12;

      const buyMonthlyNet =
        mPrincipal + mInterest + mPmi + mPropTax + mMaint + curMonthlyHoaIns - monthlyTaxShield;
      const rentMonthlyNet = curMonthlyRent + curMonthlyRentersIns;

      // Exact monthly portfolio compounding
      renterPort *= 1 + monthlyInvRate;
      buyerPort *= 1 + monthlyInvRate;

      const diff = buyMonthlyNet - rentMonthlyNet;
      if (diff > 0) {
        renterPort += diff;
        renterBasis += diff;
      } else if (diff < 0) {
        buyerPort += -diff;
        buyerBasis += -diff;
      }

      curHomeVal *= 1 + monthlyAppRate;

      annualInterest += mInterest;
      annualPmi += mPmi;
      annualPropTax += mPropTax;
      annualMaint += mMaint;
      annualHoaIns += curMonthlyHoaIns;
      annualBuyGross += buyMonthlyNet;
      annualRentOut += rentMonthlyNet;

      cumBuyerUnrec += mInterest + mPmi + mPropTax + mMaint + curMonthlyHoaIns - monthlyTaxShield;
      cumRenterUnrec += rentMonthlyNet;
    }

    if (y === 1) {
      yr1Interest = annualInterest;
      yr1Pmi = annualPmi;
      yr1PropTax = annualPropTax;
      yr1Maint = annualMaint;
      yr1HoaIns = annualHoaIns;
      yr1Rent = annualRentOut;
      yr1BuyOutflowTotal = annualBuyGross;
      yr1RentOutflowTotal = annualRentOut;
    }

    // After-tax liquidation valuation at end of Year y
    const sellingCosts = curHomeVal * sellClosePct;
    const homeEquityGross = Math.max(0, curHomeVal - mortgageBal);

    let homeSaleTax = 0;
    if (raw.region === 'US') {
      const capGain = Math.max(0, curHomeVal - homePrice - buyingClosingAmount - sellingCosts);
      const excl = y >= 2 ? US_2026_SEC121_EXCLUSION[raw.usFilingStatus] ?? 500000 : 0;
      homeSaleTax = Math.max(0, capGain - excl) * invTaxRate;
    }

    const buyerSideTax = Math.max(0, buyerPort - buyerBasis) * invTaxRate;
    const buyerNetWorthAfterTax =
      homeEquityGross - sellingCosts - homeSaleTax + (buyerPort - buyerSideTax);

    const renterCapGainsTax = Math.max(0, renterPort - renterBasis) * invTaxRate;
    const renterNetWorthAfterTax = renterPort - renterCapGainsTax + securityDeposit;

    schedule.push({
      year: y,
      homeValue: curHomeVal,
      mortgageBalance: mortgageBal,
      homeEquityGross,
      buyerNetWorthAfterTax,
      renterPortfolioGross: renterPort,
      renterNetWorthAfterTax,
      buyAdvantage: buyerNetWorthAfterTax - renterNetWorthAfterTax,
      annualBuyOutflow: annualBuyGross,
      annualRentOutflow: annualRentOut,
      annualTaxShield,
      cumBuyerUnrecoverable: cumBuyerUnrec + sellingCosts,
      cumRenterUnrecoverable: cumRenterUnrec,
      monthlyRentEnd: curMonthlyRent,
    });
  }

  // Exact interpolated break-even year (first year buying >= renting)
  let breakevenYear: number | null = null;
  for (let i = 0; i < schedule.length; i++) {
    if (schedule[i].buyAdvantage >= 0) {
      if (i === 0) {
        breakevenYear = 1.0;
      } else {
        const prev = schedule[i - 1].buyAdvantage;
        const curr = schedule[i].buyAdvantage;
        const frac = curr - prev > 0 ? clamp((0 - prev) / (curr - prev), 0, 1) : 0;
        breakevenYear = Math.round((schedule[i - 1].year + frac) * 10) / 10;
      }
      break;
    }
  }

  // Exact Poterba User Cost of Housing / Modernized 5% Rule (Year 1)
  const amortizedClosingPerYear =
    (buyingClosingAmount + homePrice * sellClosePct) / Math.max(1, horizon);
  // Full after-tax ETF opportunity cost of upfront cash, offset by 100%-home appreciation credit
  const afterTaxInvRate = invReturn * (1 - invTaxRate * 0.5);
  const opportunityCostDownPaymentYr1 = upfrontBuyCash * afterTaxInvRate;
  const expectedHomeAppreciationYr1 = homePrice * appRate;

  const netUnrecoverableBuyAnnual =
    yr1Interest +
    yr1Pmi +
    yr1PropTax +
    yr1Maint +
    yr1HoaIns +
    amortizedClosingPerYear +
    opportunityCostDownPaymentYr1 -
    expectedHomeAppreciationYr1 -
    usYear1TaxShield;

  const effectiveRulePctOfHomePrice = (netUnrecoverableBuyAnnual / homePrice) * 100;
  const priceToRentRatio = rentMonthlyBase > 0 ? homePrice / (rentMonthlyBase * 12) : 0;

  return {
    downPaymentAmount,
    buyingClosingAmount,
    upfrontBuyCash,
    loanAmount,
    monthlyPI,
    year1MonthlyPmi: monthlyPmiAmount,
    pmiDropMonth,
    year1MonthlyBuyAllIn: yr1BuyOutflowTotal / 12,
    year1MonthlyRentAllIn: yr1RentOutflowTotal / 12,
    usYear1ItemizedTotal,
    usYear1StdDeduction,
    usYear1TaxShield,
    breakevenYear,
    unrecoverable: {
      year1MortgageInterest: yr1Interest,
      year1Pmi: yr1Pmi,
      year1PropertyTax: yr1PropTax,
      year1Maintenance: yr1Maint,
      year1HoaAndInsurance: yr1HoaIns,
      amortizedClosingPerYear,
      opportunityCostDownPaymentYr1,
      expectedHomeAppreciationYr1,
      year1TaxShield: usYear1TaxShield,
      netUnrecoverableBuyAnnual,
      effectiveRulePctOfHomePrice,
      year1RentAnnual: yr1Rent,
      priceToRentRatio,
    },
    schedule,
  };
}

function solveEquivalentBreakevenRent(input: RentVsBuyInput): number {
  const horizonIdx = clamp(Math.round(input.holdingPeriodYears), 1, 30) - 1;
  let lo = 100;
  let hi = Math.max(input.monthlyRent * 4, input.homePrice * 0.025);
  for (let iter = 0; iter < 28; iter++) {
    const mid = (lo + hi) / 2;
    const sim = simulateCore({ ...input, monthlyRent: mid });
    const adv = sim.schedule[horizonIdx].buyAdvantage;
    // Higher rent favors buying (adv > 0), lower rent favors renting (adv < 0)
    if (adv > 0) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return Math.round((lo + hi) / 2);
}

export function calculateRentVsBuy(rawInput: RentVsBuyInput): RentVsBuyResult {
  const horizon = clamp(Math.round(rawInput.holdingPeriodYears), 1, 30);
  const core = simulateCore(rawInput);
  const hRow = core.schedule[horizon - 1];
  const eqRent = solveEquivalentBreakevenRent(rawInput);

  const winnerAtHorizon: 'buy' | 'rent' | 'tie' =
    Math.abs(hRow.buyAdvantage) < 500 ? 'tie' : hRow.buyAdvantage > 0 ? 'buy' : 'rent';

  // Mode 3: Regional Closing-Cost Variants
  const regionalVariants: RegionalClosingVariantRow[] = [];
  if (rawInput.region === 'DE') {
    for (const st of DE_2026_STATES) {
      const sim = simulateCore({ ...rawInput, buyingClosingCostPct: st.totalClosingPct });
      regionalVariants.push({
        id: st.id,
        label: st.label,
        closingCostPct: st.totalClosingPct,
        upfrontCashNeeded: sim.upfrontBuyCash,
        breakevenYear: sim.breakevenYear,
        advantageAtHorizon: sim.schedule[horizon - 1].buyAdvantage,
      });
    }
  } else if (rawInput.region === 'FR') {
    for (const prof of FR_2026_NOTAIRE_PROFILES) {
      const sim = simulateCore({ ...rawInput, buyingClosingCostPct: prof.totalClosingPct });
      regionalVariants.push({
        id: prof.id,
        label: prof.label,
        closingCostPct: prof.totalClosingPct,
        upfrontCashNeeded: sim.upfrontBuyCash,
        breakevenYear: sim.breakevenYear,
        advantageAtHorizon: sim.schedule[horizon - 1].buyAdvantage,
      });
    }
  } else if (rawInput.region === 'ES') {
    for (const prof of ES_2026_ITP_PROFILES) {
      const sim = simulateCore({ ...rawInput, buyingClosingCostPct: prof.totalClosingPct });
      regionalVariants.push({
        id: prof.id,
        label: prof.label,
        closingCostPct: prof.totalClosingPct,
        upfrontCashNeeded: sim.upfrontBuyCash,
        breakevenYear: sim.breakevenYear,
        advantageAtHorizon: sim.schedule[horizon - 1].buyAdvantage,
      });
    }
  } else {
    // US: compare 20% down vs 10% down (PMI) vs 3.5% FHA-style low down
    const usTiers = [
      { id: 'us_20', label: '20% Down (No PMI)', dpPct: 20 },
      { id: 'us_10', label: '10% Down (2026 Deductible PMI)', dpPct: 10 },
      { id: 'us_5', label: '5% Down (High Leverage + PMI)', dpPct: 5 },
    ];
    for (const tier of usTiers) {
      const sim = simulateCore({ ...rawInput, downPaymentPct: tier.dpPct });
      regionalVariants.push({
        id: tier.id,
        label: tier.label,
        closingCostPct: rawInput.buyingClosingCostPct,
        upfrontCashNeeded: sim.upfrontBuyCash,
        breakevenYear: sim.breakevenYear,
        advantageAtHorizon: sim.schedule[horizon - 1].buyAdvantage,
      });
    }
  }

  // Mode 4: 4 Stress Tests at Horizon
  const stressDefs: Array<{
    id: StressScenarioRow['id'];
    mod: Partial<RentVsBuyInput>;
  }> = [
    { id: 'base', mod: {} },
    { id: 'rate_plus_15', mod: { mortgageRatePct: rawInput.mortgageRatePct + 1.5 } },
    { id: 'flat_home_1pct', mod: { homeAppreciationPct: 1.0 } },
    { id: 'stocks_plus_2', mod: { investmentReturnPct: rawInput.investmentReturnPct + 2.0 } },
  ];

  const stressScenarios: StressScenarioRow[] = stressDefs.map((d) => {
    const sim = Object.keys(d.mod).length === 0 ? core : simulateCore({ ...rawInput, ...d.mod });
    const hr = sim.schedule[horizon - 1];
    return {
      id: d.id,
      breakevenYear: sim.breakevenYear,
      advantageAtHorizon: hr.buyAdvantage,
      buyerNetWorthAtHorizon: hr.buyerNetWorthAfterTax,
      renterNetWorthAtHorizon: hr.renterNetWorthAfterTax,
      winner: Math.abs(hr.buyAdvantage) < 500 ? 'tie' : hr.buyAdvantage > 0 ? 'buy' : 'rent',
    };
  });

  // Horizon Matrix
  const horizonTicks = [3, 5, 7, 10, 15, 20, 30];
  const horizonMatrix: HorizonRow[] = horizonTicks.map((yr) => {
    const row = core.schedule[yr - 1];
    return {
      years: yr,
      buyerNetWorth: row.buyerNetWorthAfterTax,
      renterNetWorth: row.renterNetWorthAfterTax,
      buyAdvantage: row.buyAdvantage,
      winner: row.buyAdvantage >= 0 ? 'buy' : 'rent',
    };
  });

  return {
    downPaymentAmount: core.downPaymentAmount,
    buyingClosingAmount: core.buyingClosingAmount,
    upfrontBuyCash: core.upfrontBuyCash,
    loanAmount: core.loanAmount,
    monthlyPrincipalAndInterest: core.monthlyPI,
    year1MonthlyPmi: core.year1MonthlyPmi,
    pmiDropMonth: core.pmiDropMonth,
    year1MonthlyBuyAllIn: core.year1MonthlyBuyAllIn,
    year1MonthlyRentAllIn: core.year1MonthlyRentAllIn,
    holdingPeriodYears: horizon,
    buyerNetWorthAtHorizon: hRow.buyerNetWorthAfterTax,
    renterNetWorthAtHorizon: hRow.renterNetWorthAfterTax,
    buyAdvantageAtHorizon: hRow.buyAdvantage,
    winnerAtHorizon,
    breakevenYear: core.breakevenYear,
    equivalentBreakevenMonthlyRent: eqRent,
    usYear1ItemizedTotal: core.usYear1ItemizedTotal,
    usYear1StdDeduction: core.usYear1StdDeduction,
    usItemizesYear1: core.usYear1ItemizedTotal > core.usYear1StdDeduction,
    usYear1TaxShield: core.usYear1TaxShield,
    unrecoverable: core.unrecoverable,
    regionalVariants,
    stressScenarios,
    horizonMatrix,
    schedule: core.schedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportRentVsBuyCsv(rows: YearlyRvbRow[], headers: string[]): string {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.year,
        r.homeValue.toFixed(2),
        r.mortgageBalance.toFixed(2),
        r.buyerNetWorthAfterTax.toFixed(2),
        r.renterNetWorthAfterTax.toFixed(2),
        r.buyAdvantage.toFixed(2),
        r.annualBuyOutflow.toFixed(2),
        r.annualRentOutflow.toFixed(2),
        r.cumBuyerUnrecoverable.toFixed(2),
        r.cumRenterUnrecoverable.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
