/**
 * Pure TypeScript S&P 500 Historical Backtest (1975-2025), Forward ETF/DCA Simulator & Target Goal Engine
 * Zero React/DOM/Chart dependencies. Audited S&P 500 annual total returns, price returns, and BLS US CPI-U.
 */

export type Sp500Mode = 'forward' | 'historical' | 'goal';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CHF' | 'CAD';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$' },
  EUR: { code: 'EUR', symbol: '€' },
  GBP: { code: 'GBP', symbol: '£' },
  CHF: { code: 'CHF', symbol: 'CHF ' },
  CAD: { code: 'CAD', symbol: 'CA$' },
};

export function getDefaultCurrencyForLocale(locale: string): CurrencyCode {
  const norm = locale.toLowerCase();
  if (norm.startsWith('es') || norm.startsWith('fr') || norm.startsWith('de')) {
    return 'EUR';
  }
  return 'USD';
}

export interface Sp500AnnualRecord {
  year: number;
  totalReturnPct: number; // Dividends reinvested
  priceReturnPct: number; // Price change only
  cpiPct: number;         // US CPI-U Dec-to-Dec %
}

/**
 * 51 Audited Calendar Years (1975-2025): S&P 500 Total Return, Price Return, and BLS US CPI-U.
 */
export const SP500_HISTORY: Sp500AnnualRecord[] = [
  { year: 1975, totalReturnPct: 37.20, priceReturnPct: 31.55, cpiPct: 6.94 },
  { year: 1976, totalReturnPct: 23.84, priceReturnPct: 19.15, cpiPct: 4.86 },
  { year: 1977, totalReturnPct: -7.18, priceReturnPct: -11.50, cpiPct: 6.70 },
  { year: 1978, totalReturnPct: 6.56, priceReturnPct: 1.06, cpiPct: 9.02 },
  { year: 1979, totalReturnPct: 18.44, priceReturnPct: 12.31, cpiPct: 13.29 },
  { year: 1980, totalReturnPct: 32.42, priceReturnPct: 25.77, cpiPct: 12.52 },
  { year: 1981, totalReturnPct: -4.91, priceReturnPct: -9.73, cpiPct: 8.92 },
  { year: 1982, totalReturnPct: 21.55, priceReturnPct: 14.76, cpiPct: 3.83 },
  { year: 1983, totalReturnPct: 22.56, priceReturnPct: 17.27, cpiPct: 3.79 },
  { year: 1984, totalReturnPct: 6.27, priceReturnPct: 1.40, cpiPct: 3.95 },
  { year: 1985, totalReturnPct: 31.73, priceReturnPct: 26.33, cpiPct: 3.80 },
  { year: 1986, totalReturnPct: 18.67, priceReturnPct: 14.62, cpiPct: 1.10 },
  { year: 1987, totalReturnPct: 5.25, priceReturnPct: 2.03, cpiPct: 4.43 },
  { year: 1988, totalReturnPct: 16.61, priceReturnPct: 12.40, cpiPct: 4.42 },
  { year: 1989, totalReturnPct: 31.69, priceReturnPct: 27.25, cpiPct: 4.65 },
  { year: 1990, totalReturnPct: -3.10, priceReturnPct: -6.56, cpiPct: 6.11 },
  { year: 1991, totalReturnPct: 30.47, priceReturnPct: 26.31, cpiPct: 3.06 },
  { year: 1992, totalReturnPct: 7.62, priceReturnPct: 4.46, cpiPct: 2.90 },
  { year: 1993, totalReturnPct: 10.08, priceReturnPct: 7.06, cpiPct: 2.75 },
  { year: 1994, totalReturnPct: 1.32, priceReturnPct: -1.54, cpiPct: 2.67 },
  { year: 1995, totalReturnPct: 37.58, priceReturnPct: 34.11, cpiPct: 2.54 },
  { year: 1996, totalReturnPct: 22.96, priceReturnPct: 20.26, cpiPct: 3.32 },
  { year: 1997, totalReturnPct: 33.36, priceReturnPct: 31.01, cpiPct: 1.70 },
  { year: 1998, totalReturnPct: 28.58, priceReturnPct: 26.67, cpiPct: 1.61 },
  { year: 1999, totalReturnPct: 21.04, priceReturnPct: 19.53, cpiPct: 2.68 },
  { year: 2000, totalReturnPct: -9.10, priceReturnPct: -10.14, cpiPct: 3.39 },
  { year: 2001, totalReturnPct: -11.89, priceReturnPct: -13.04, cpiPct: 1.55 },
  { year: 2002, totalReturnPct: -22.10, priceReturnPct: -23.37, cpiPct: 2.38 },
  { year: 2003, totalReturnPct: 28.68, priceReturnPct: 26.38, cpiPct: 1.88 },
  { year: 2004, totalReturnPct: 10.88, priceReturnPct: 8.99, cpiPct: 3.26 },
  { year: 2005, totalReturnPct: 4.91, priceReturnPct: 3.00, cpiPct: 3.42 },
  { year: 2006, totalReturnPct: 15.79, priceReturnPct: 13.62, cpiPct: 2.54 },
  { year: 2007, totalReturnPct: 5.49, priceReturnPct: 3.53, cpiPct: 4.08 },
  { year: 2008, totalReturnPct: -37.00, priceReturnPct: -38.49, cpiPct: 0.09 },
  { year: 2009, totalReturnPct: 26.46, priceReturnPct: 23.45, cpiPct: 2.72 },
  { year: 2010, totalReturnPct: 15.06, priceReturnPct: 12.78, cpiPct: 1.50 },
  { year: 2011, totalReturnPct: 2.11, priceReturnPct: 0.00, cpiPct: 2.96 },
  { year: 2012, totalReturnPct: 16.00, priceReturnPct: 13.41, cpiPct: 1.74 },
  { year: 2013, totalReturnPct: 32.39, priceReturnPct: 29.60, cpiPct: 1.50 },
  { year: 2014, totalReturnPct: 13.69, priceReturnPct: 11.39, cpiPct: 0.76 },
  { year: 2015, totalReturnPct: 1.38, priceReturnPct: -0.73, cpiPct: 0.73 },
  { year: 2016, totalReturnPct: 11.96, priceReturnPct: 9.54, cpiPct: 2.07 },
  { year: 2017, totalReturnPct: 21.83, priceReturnPct: 19.42, cpiPct: 2.11 },
  { year: 2018, totalReturnPct: -4.38, priceReturnPct: -6.24, cpiPct: 1.91 },
  { year: 2019, totalReturnPct: 31.49, priceReturnPct: 28.88, cpiPct: 2.29 },
  { year: 2020, totalReturnPct: 18.40, priceReturnPct: 16.26, cpiPct: 1.36 },
  { year: 2021, totalReturnPct: 28.71, priceReturnPct: 26.89, cpiPct: 7.04 },
  { year: 2022, totalReturnPct: -18.11, priceReturnPct: -19.44, cpiPct: 6.45 },
  { year: 2023, totalReturnPct: 26.29, priceReturnPct: 24.23, cpiPct: 3.35 },
  { year: 2024, totalReturnPct: 25.02, priceReturnPct: 23.31, cpiPct: 2.89 },
  { year: 2025, totalReturnPct: 17.88, priceReturnPct: 16.39, cpiPct: 2.70 },
];

export const ETF_FEE_PRESETS = [
  { id: 'voo', label: 'VOO / IVV (0.03%)', terPct: 0.03 },
  { id: 'ucits', label: 'CSPX / VUAA (0.07%)', terPct: 0.07 },
  { id: 'spy', label: 'SPY (0.0945%)', terPct: 0.0945 },
  { id: 'active', label: 'Active (0.75%)', terPct: 0.75 },
] as const;

export const TAX_REGIME_PRESETS = [
  { id: 'roth', label: '0% (Roth / ISA)', taxPct: 0 },
  { id: 'us_ltcg', label: '15% (US LTCG)', taxPct: 15 },
  { id: 'de_tfs', label: '18.46% (DE ETF)', taxPct: 18.46 },
  { id: 'fr_pea', label: '17.2% (FR PEA)', taxPct: 17.2 },
  { id: 'es_ahorro', label: '21% (ES Ahorro)', taxPct: 21 },
  { id: 'fr_pfu', label: '30% (FR PFU)', taxPct: 30 },
] as const;

export interface Sp500Preset {
  id: 'us_voo_20yr' | 'dach_sparplan' | 'dotcom_2000' | 'thirty_yr_1995';
  mode: Sp500Mode;
  initialInvestment: number;
  monthlyContribution: number;
  years: number;
  annualReturnPct: number;
  dividendYieldPct: number;
  inflationPct: number;
  expenseRatioPct: number;
  taxRatePct: number;
  startYear: number;
  endYear: number;
}

export const SP500_PRESETS: Sp500Preset[] = [
  {
    id: 'us_voo_20yr',
    mode: 'forward',
    initialInvestment: 10000,
    monthlyContribution: 500,
    years: 20,
    annualReturnPct: 10.0,
    dividendYieldPct: 1.3,
    inflationPct: 2.5,
    expenseRatioPct: 0.03,
    taxRatePct: 15,
    startYear: 2006,
    endYear: 2025,
  },
  {
    id: 'dach_sparplan',
    mode: 'forward',
    initialInvestment: 10000,
    monthlyContribution: 300,
    years: 20,
    annualReturnPct: 8.0,
    dividendYieldPct: 1.3,
    inflationPct: 2.2,
    expenseRatioPct: 0.07,
    taxRatePct: 18.46,
    startYear: 2006,
    endYear: 2025,
  },
  {
    id: 'dotcom_2000',
    mode: 'historical',
    initialInvestment: 10000,
    monthlyContribution: 0,
    years: 26,
    annualReturnPct: 10.0,
    dividendYieldPct: 1.3,
    inflationPct: 2.5,
    expenseRatioPct: 0.03,
    taxRatePct: 15,
    startYear: 2000,
    endYear: 2025,
  },
  {
    id: 'thirty_yr_1995',
    mode: 'historical',
    initialInvestment: 10000,
    monthlyContribution: 500,
    years: 31,
    annualReturnPct: 10.0,
    dividendYieldPct: 1.3,
    inflationPct: 2.5,
    expenseRatioPct: 0.03,
    taxRatePct: 15,
    startYear: 1995,
    endYear: 2025,
  },
];

export interface ForwardSp500Inputs {
  initialInvestment: number;
  monthlyContribution: number;
  years: number;
  annualReturnPct: number;
  dividendYieldPct: number;
  inflationPct: number;
  expenseRatioPct: number;
  taxRatePct: number;
}

export interface ForwardYearRow {
  year: number;
  contributed: number;
  nominalBalance: number;
  realBalance: number;
  priceOnlyBalance: number;
  dividendWealth: number;
  bearBalance: number;
  bullBalance: number;
  cumulativeGain: number;
}

export interface ForwardSp500Result {
  valid: boolean;
  years: number;
  totalContributed: number;
  nominalEndingBalance: number;
  grossEndingBalance: number;
  feeDragAmount: number;
  priceOnlyEndingBalance: number;
  dividendContributionAmount: number;
  dividendShareOfGainPct: number;
  totalGain: number;
  totalRoiPct: number;
  taxDragAmount: number;
  afterTaxEndingBalance: number;
  realEndingBalance: number;
  realAfterTaxEndingBalance: number;
  netNominalCagrPct: number;
  realFisherCagrPct: number;
  bearEndingBalance: number;
  bullEndingBalance: number;
  safeMonthlyWithdrawal4Pct: number;
  realMonthlyWithdrawal4Pct: number;
  schedule: ForwardYearRow[];
}

export interface HistoricalBacktestInputs {
  startYear: number;
  endYear: number;
  initialInvestment: number;
  monthlyContribution: number;
  expenseRatioPct: number;
  reinvestDividends: boolean;
  taxRatePct: number;
}

export interface HistoricalYearRow {
  year: number;
  annualReturnPct: number;
  priceReturnPct: number;
  cpiPct: number;
  contributed: number;
  totalReturnBalance: number;
  priceOnlyBalance: number;
  selectedBalance: number;
  realBalance: number;
  drawdownPct: number;
}

export interface HistoricalBacktestResult {
  valid: boolean;
  startYear: number;
  endYear: number;
  yearCount: number;
  totalContributed: number;
  endingBalance: number;
  totalReturnEndingBalance: number;
  priceOnlyEndingBalance: number;
  dividendBonusAmount: number;
  totalGain: number;
  totalRoiPct: number;
  realEndingBalance: number;
  afterTaxEndingBalance: number;
  taxDragAmount: number;
  nominalTwrCagrPct: number;
  realTwrCagrPct: number;
  cumulativeInflationPct: number;
  bestYear: { year: number; returnPct: number };
  worstYear: { year: number; returnPct: number };
  positiveYears: number;
  negativeYears: number;
  maxDrawdownPct: number;
  schedule: HistoricalYearRow[];
}

export interface TargetGoalInputs {
  targetWealth: number;
  initialInvestment: number;
  years: number;
  annualReturnPct: number;
  inflationPct: number;
  expenseRatioPct: number;
  adjustTargetForInflation: boolean;
}

export interface TargetGoalResult {
  valid: boolean;
  years: number;
  nominalTargetRequired: number;
  realTargetValue: number;
  netNominalCagrPct: number;
  realFisherCagrPct: number;
  requiredMonthlyContribution: number;
  totalContributionsNeeded: number;
  compoundedGrowthEarned: number;
  growthSharePct: number;
  safeMonthlyIncome4Pct: number;
  realSafeMonthlyIncome4Pct: number;
  initialOnlyFutureValue: number;
  alreadyFunded: boolean;
}

function clamp(v: number, min: number, max: number): number {
  const n = Number.isFinite(v) ? v : min;
  return Math.min(max, Math.max(min, n));
}

function simulateMonthlyGrowth(
  initial: number,
  monthly: number,
  annualRateDec: number,
  years: number
): number[] {
  const effectiveMonthly = Math.pow(Math.max(0.0001, 1 + annualRateDec), 1 / 12) - 1;
  const yearly: number[] = [];
  let bal = initial;
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      bal = bal * (1 + effectiveMonthly) + monthly;
    }
    yearly.push(bal);
  }
  return yearly;
}

/**
 * Mode 1: Forward S&P 500 ETF / DCA Wealth Simulator
 */
export function simulateForwardSp500(inputs: ForwardSp500Inputs): ForwardSp500Result {
  const initialInvestment = clamp(inputs.initialInvestment, 0, 1e9);
  const monthlyContribution = clamp(inputs.monthlyContribution, 0, 1e7);
  const years = Math.round(clamp(inputs.years, 1, 50));
  const annualReturnPct = clamp(inputs.annualReturnPct, -15, 35);
  const dividendYieldPct = clamp(inputs.dividendYieldPct, 0, Math.max(0, annualReturnPct));
  const inflationPct = clamp(inputs.inflationPct, -5, 25);
  const expenseRatioPct = clamp(inputs.expenseRatioPct, 0, 5);
  const taxRatePct = clamp(inputs.taxRatePct, 0, 60);

  if (initialInvestment === 0 && monthlyContribution === 0) {
    return {
      valid: false,
      years,
      totalContributed: 0,
      nominalEndingBalance: 0,
      grossEndingBalance: 0,
      feeDragAmount: 0,
      priceOnlyEndingBalance: 0,
      dividendContributionAmount: 0,
      dividendShareOfGainPct: 0,
      totalGain: 0,
      totalRoiPct: 0,
      taxDragAmount: 0,
      afterTaxEndingBalance: 0,
      realEndingBalance: 0,
      realAfterTaxEndingBalance: 0,
      netNominalCagrPct: 0,
      realFisherCagrPct: 0,
      bearEndingBalance: 0,
      bullEndingBalance: 0,
      safeMonthlyWithdrawal4Pct: 0,
      realMonthlyWithdrawal4Pct: 0,
      schedule: [],
    };
  }

  const grossDec = annualReturnPct / 100;
  const netDec = (1 + grossDec) * (1 - expenseRatioPct / 100) - 1;
  const priceOnlyDec = (1 + Math.max(-0.5, (annualReturnPct - dividendYieldPct) / 100)) * (1 - expenseRatioPct / 100) - 1;
  const bearDec = (1 + Math.max(-0.5, (annualReturnPct - 2) / 100)) * (1 - expenseRatioPct / 100) - 1;
  const bullDec = (1 + (annualReturnPct + 2) / 100) * (1 - expenseRatioPct / 100) - 1;
  const infDec = inflationPct / 100;

  const netSeries = simulateMonthlyGrowth(initialInvestment, monthlyContribution, netDec, years);
  const grossSeries = simulateMonthlyGrowth(initialInvestment, monthlyContribution, grossDec, years);
  const priceSeries = simulateMonthlyGrowth(initialInvestment, monthlyContribution, priceOnlyDec, years);
  const bearSeries = simulateMonthlyGrowth(initialInvestment, monthlyContribution, bearDec, years);
  const bullSeries = simulateMonthlyGrowth(initialInvestment, monthlyContribution, bullDec, years);

  const schedule: ForwardYearRow[] = [];
  for (let i = 0; i < years; i++) {
    const yr = i + 1;
    const contributed = initialInvestment + monthlyContribution * 12 * yr;
    const nominalBalance = netSeries[i];
    const priceOnlyBalance = priceSeries[i];
    const realBalance = nominalBalance / Math.pow(1 + infDec, yr);
    schedule.push({
      year: yr,
      contributed,
      nominalBalance,
      realBalance,
      priceOnlyBalance,
      dividendWealth: Math.max(0, nominalBalance - priceOnlyBalance),
      bearBalance: bearSeries[i],
      bullBalance: bullSeries[i],
      cumulativeGain: nominalBalance - contributed,
    });
  }

  const totalContributed = initialInvestment + monthlyContribution * 12 * years;
  const nominalEndingBalance = netSeries[years - 1];
  const grossEndingBalance = grossSeries[years - 1];
  const feeDragAmount = Math.max(0, grossEndingBalance - nominalEndingBalance);
  const priceOnlyEndingBalance = priceSeries[years - 1];
  const dividendContributionAmount = Math.max(0, nominalEndingBalance - priceOnlyEndingBalance);
  const totalGain = nominalEndingBalance - totalContributed;
  const totalRoiPct = totalContributed > 0 ? (totalGain / totalContributed) * 100 : 0;
  const dividendShareOfGainPct = totalGain > 0 ? (dividendContributionAmount / totalGain) * 100 : 0;

  const taxDragAmount = totalGain > 0 ? totalGain * (taxRatePct / 100) : 0;
  const afterTaxEndingBalance = Math.max(0, nominalEndingBalance - taxDragAmount);
  const infFactor = Math.pow(1 + infDec, years);
  const realEndingBalance = nominalEndingBalance / infFactor;
  const realAfterTaxEndingBalance = afterTaxEndingBalance / infFactor;

  const netNominalCagrPct = netDec * 100;
  const realFisherCagrPct = ((1 + netDec) / (1 + infDec) - 1) * 100;

  const bearEndingBalance = bearSeries[years - 1];
  const bullEndingBalance = bullSeries[years - 1];
  const safeMonthlyWithdrawal4Pct = (nominalEndingBalance * 0.04) / 12;
  const realMonthlyWithdrawal4Pct = (realEndingBalance * 0.04) / 12;

  return {
    valid: true,
    years,
    totalContributed,
    nominalEndingBalance,
    grossEndingBalance,
    feeDragAmount,
    priceOnlyEndingBalance,
    dividendContributionAmount,
    dividendShareOfGainPct,
    totalGain,
    totalRoiPct,
    taxDragAmount,
    afterTaxEndingBalance,
    realEndingBalance,
    realAfterTaxEndingBalance,
    netNominalCagrPct,
    realFisherCagrPct,
    bearEndingBalance,
    bullEndingBalance,
    safeMonthlyWithdrawal4Pct,
    realMonthlyWithdrawal4Pct,
    schedule,
  };
}

/**
 * Mode 2: Audited Historical S&P 500 Backtest (1975-2025)
 */
export function backtestHistoricalSp500(inputs: HistoricalBacktestInputs): HistoricalBacktestResult {
  const minYr = SP500_HISTORY[0].year;
  const maxYr = SP500_HISTORY[SP500_HISTORY.length - 1].year;
  const startYear = Math.round(clamp(inputs.startYear, minYr, maxYr));
  const endYear = Math.round(clamp(inputs.endYear, startYear, maxYr));
  const initialInvestment = clamp(inputs.initialInvestment, 0, 1e9);
  const monthlyContribution = clamp(inputs.monthlyContribution, 0, 1e7);
  const expenseRatioPct = clamp(inputs.expenseRatioPct, 0, 5);
  const taxRatePct = clamp(inputs.taxRatePct, 0, 60);

  const slice = SP500_HISTORY.filter((r) => r.year >= startYear && r.year <= endYear);
  if (slice.length === 0 || (initialInvestment === 0 && monthlyContribution === 0)) {
    return {
      valid: false,
      startYear,
      endYear,
      yearCount: 0,
      totalContributed: 0,
      endingBalance: 0,
      totalReturnEndingBalance: 0,
      priceOnlyEndingBalance: 0,
      dividendBonusAmount: 0,
      totalGain: 0,
      totalRoiPct: 0,
      realEndingBalance: 0,
      afterTaxEndingBalance: 0,
      taxDragAmount: 0,
      nominalTwrCagrPct: 0,
      realTwrCagrPct: 0,
      cumulativeInflationPct: 0,
      bestYear: { year: startYear, returnPct: 0 },
      worstYear: { year: startYear, returnPct: 0 },
      positiveYears: 0,
      negativeYears: 0,
      maxDrawdownPct: 0,
      schedule: [],
    };
  }

  const feeFactor = 1 - expenseRatioPct / 100;
  let totalRetBal = initialInvestment;
  let priceOnlyBal = initialInvestment;
  let contributed = initialInvestment;
  let cumCpi = 1;
  let twrGrowth = 1;
  let peakTwr = 1;
  let maxDrawdownPct = 0;
  let positiveYears = 0;
  let negativeYears = 0;

  let bestYear = { year: slice[0].year, returnPct: -Infinity };
  let worstYear = { year: slice[0].year, returnPct: Infinity };

  const schedule: HistoricalYearRow[] = [];

  for (const rec of slice) {
    const totalNetYrDec = (1 + rec.totalReturnPct / 100) * feeFactor - 1;
    const priceNetYrDec = (1 + rec.priceReturnPct / 100) * feeFactor - 1;
    const activeYrDec = inputs.reinvestDividends ? totalNetYrDec : priceNetYrDec;
    const activeYrPct = inputs.reinvestDividends ? rec.totalReturnPct : rec.priceReturnPct;

    if (activeYrPct > bestYear.returnPct) bestYear = { year: rec.year, returnPct: activeYrPct };
    if (activeYrPct < worstYear.returnPct) worstYear = { year: rec.year, returnPct: activeYrPct };
    if (activeYrPct >= 0) positiveYears++;
    else negativeYears++;

    const mTotal = Math.pow(Math.max(0.0001, 1 + totalNetYrDec), 1 / 12) - 1;
    const mPrice = Math.pow(Math.max(0.0001, 1 + priceNetYrDec), 1 / 12) - 1;
    for (let m = 0; m < 12; m++) {
      totalRetBal = totalRetBal * (1 + mTotal) + monthlyContribution;
      priceOnlyBal = priceOnlyBal * (1 + mPrice) + monthlyContribution;
      contributed += monthlyContribution;
    }

    cumCpi *= 1 + rec.cpiPct / 100;
    twrGrowth *= Math.max(0.0001, 1 + activeYrDec);
    if (twrGrowth > peakTwr) peakTwr = twrGrowth;
    const dd = peakTwr > 0 ? Math.max(0, ((peakTwr - twrGrowth) / peakTwr) * 100) : 0;
    if (dd > maxDrawdownPct) maxDrawdownPct = dd;

    const selectedBalance = inputs.reinvestDividends ? totalRetBal : priceOnlyBal;
    const realBalance = selectedBalance / cumCpi;

    schedule.push({
      year: rec.year,
      annualReturnPct: rec.totalReturnPct,
      priceReturnPct: rec.priceReturnPct,
      cpiPct: rec.cpiPct,
      contributed,
      totalReturnBalance: totalRetBal,
      priceOnlyBalance: priceOnlyBal,
      selectedBalance,
      realBalance,
      drawdownPct: dd,
    });
  }

  const yearCount = slice.length;
  const endingBalance = inputs.reinvestDividends ? totalRetBal : priceOnlyBal;
  const dividendBonusAmount = Math.max(0, totalRetBal - priceOnlyBal);
  const totalGain = endingBalance - contributed;
  const totalRoiPct = contributed > 0 ? (totalGain / contributed) * 100 : 0;
  const realEndingBalance = endingBalance / cumCpi;
  const taxDragAmount = totalGain > 0 ? totalGain * (taxRatePct / 100) : 0;
  const afterTaxEndingBalance = Math.max(0, endingBalance - taxDragAmount);

  const nominalTwrCagrPct = (Math.pow(twrGrowth, 1 / yearCount) - 1) * 100;
  const realTwrGrowth = twrGrowth / cumCpi;
  const realTwrCagrPct = (Math.pow(Math.max(0.0001, realTwrGrowth), 1 / yearCount) - 1) * 100;
  const cumulativeInflationPct = (cumCpi - 1) * 100;

  return {
    valid: true,
    startYear,
    endYear,
    yearCount,
    totalContributed: contributed,
    endingBalance,
    totalReturnEndingBalance: totalRetBal,
    priceOnlyEndingBalance: priceOnlyBal,
    dividendBonusAmount,
    totalGain,
    totalRoiPct,
    realEndingBalance,
    afterTaxEndingBalance,
    taxDragAmount,
    nominalTwrCagrPct,
    realTwrCagrPct,
    cumulativeInflationPct,
    bestYear,
    worstYear,
    positiveYears,
    negativeYears,
    maxDrawdownPct,
    schedule,
  };
}

/**
 * Mode 3: Reverse Target Wealth Goal Solver (Exact Required Monthly S&P 500 Contribution)
 */
export function calculateTargetWealthGoal(inputs: TargetGoalInputs): TargetGoalResult {
  const targetWealth = clamp(inputs.targetWealth, 1000, 1e10);
  const initialInvestment = clamp(inputs.initialInvestment, 0, 1e9);
  const years = Math.round(clamp(inputs.years, 1, 50));
  const annualReturnPct = clamp(inputs.annualReturnPct, 0, 30);
  const inflationPct = clamp(inputs.inflationPct, -5, 20);
  const expenseRatioPct = clamp(inputs.expenseRatioPct, 0, 5);

  const netDec = (1 + annualReturnPct / 100) * (1 - expenseRatioPct / 100) - 1;
  const infDec = inflationPct / 100;
  const infFactor = Math.pow(1 + infDec, years);

  const nominalTargetRequired = inputs.adjustTargetForInflation ? targetWealth * infFactor : targetWealth;
  const realTargetValue = inputs.adjustTargetForInflation ? targetWealth : targetWealth / infFactor;

  const nMonths = years * 12;
  const rMonth = Math.pow(Math.max(0.0001, 1 + netDec), 1 / 12) - 1;
  const growthFactor = Math.pow(1 + rMonth, nMonths);
  const initialOnlyFutureValue = initialInvestment * growthFactor;
  const gap = nominalTargetRequired - initialOnlyFutureValue;

  let requiredMonthlyContribution = 0;
  const alreadyFunded = gap <= 0;

  if (!alreadyFunded) {
    if (Math.abs(rMonth) < 1e-10) {
      requiredMonthlyContribution = gap / nMonths;
    } else {
      const annuityFactor = (growthFactor - 1) / rMonth;
      requiredMonthlyContribution = gap / annuityFactor;
    }
  }

  const totalContributionsNeeded = initialInvestment + requiredMonthlyContribution * nMonths;
  const finalBalance = Math.max(nominalTargetRequired, initialOnlyFutureValue);
  const compoundedGrowthEarned = Math.max(0, finalBalance - totalContributionsNeeded);
  const growthSharePct = finalBalance > 0 ? (compoundedGrowthEarned / finalBalance) * 100 : 0;

  const safeMonthlyIncome4Pct = (finalBalance * 0.04) / 12;
  const realSafeMonthlyIncome4Pct = ((finalBalance / infFactor) * 0.04) / 12;

  return {
    valid: true,
    years,
    nominalTargetRequired,
    realTargetValue,
    netNominalCagrPct: netDec * 100,
    realFisherCagrPct: ((1 + netDec) / (1 + infDec) - 1) * 100,
    requiredMonthlyContribution,
    totalContributionsNeeded,
    compoundedGrowthEarned,
    growthSharePct,
    safeMonthlyIncome4Pct,
    realSafeMonthlyIncome4Pct,
    initialOnlyFutureValue,
    alreadyFunded,
  };
}

function escapeCsvCell(value: string | number): string {
  const s = String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generateForwardCsv(result: ForwardSp500Result, headers: string[]): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.year,
        row.contributed.toFixed(2),
        row.nominalBalance.toFixed(2),
        row.realBalance.toFixed(2),
        row.priceOnlyBalance.toFixed(2),
        row.dividendWealth.toFixed(2),
        row.cumulativeGain.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}

export function generateHistoricalCsv(result: HistoricalBacktestResult, headers: string[]): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.year,
        row.annualReturnPct.toFixed(2),
        row.priceReturnPct.toFixed(2),
        row.cpiPct.toFixed(2),
        row.contributed.toFixed(2),
        row.totalReturnBalance.toFixed(2),
        row.priceOnlyBalance.toFixed(2),
        row.realBalance.toFixed(2),
        row.drawdownPct.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
