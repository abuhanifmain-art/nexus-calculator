/**
 * Pure TypeScript 3-Mode Inflation, Historical CPI & Fisher Real-Yield Engine (Track B #36)
 * Supports:
 *  - Mode 1: Forward & Backward Compound Inflation Projector (Future Cost, Purchasing Power,
 *            Loss %, Exact Halving/Doubling Years, Rule of 72, Deflation/0% Guards & Yearly Table)
 *  - Mode 2: Multi-Region Historical CPI Purchasing Power (US BLS CPI-U 1970–2026, Eurozone HICP
 *            1996–2026, UK ONS CPI 1988–2026, Swiss BFS LIK 1990–2026 — cumulative % & geometric CAGR)
 *  - Mode 3: Fisher After-Tax Real Yield, Pre-Tax Break-Even Return & Real Salary Raise Checker
 *  - RFC-4180 Formula-Safe CSV Exporter
 */

export type InflationDirection = "forward" | "backward";
export type CpiRegionCode = "US_CPI" | "EUR_HICP" | "UK_CPI" | "CHF_LIK";

export interface ForwardInflationInputs {
  startingAmount: number;
  annualInflationPct: number;
  years: number;
  direction: InflationDirection;
}

export interface InflationYearRow {
  year: number;
  futureCost: number;
  purchasingPower: number;
  cumulativeInflationPct: number;
  purchasingPowerLossPct: number;
}

export interface ForwardInflationResult {
  startingAmount: number;
  annualInflationPct: number;
  years: number;
  direction: InflationDirection;
  futureCost: number;
  purchasingPower: number;
  purchasingPowerLossAmount: number;
  purchasingPowerLossPct: number;
  cumulativeInflationPct: number;
  exactDoublingYears: number | null;
  ruleOf72Years: number | null;
  yearlySchedule: InflationYearRow[];
}

export interface HistoricalCpiInputs {
  region: CpiRegionCode;
  amount: number;
  startYear: number;
  endYear: number;
}

export interface HistoricalCpiPoint {
  year: number;
  cpiIndex: number;
  equivalentValue: number;
}

export interface HistoricalCpiResult {
  region: CpiRegionCode;
  amount: number;
  startYear: number;
  endYear: number;
  startCpi: number;
  endCpi: number;
  adjustedValue: number;
  cumulativeInflationPct: number;
  averageAnnualCagrPct: number;
  purchasingPowerChangePct: number;
  series: HistoricalCpiPoint[];
}

export interface RealReturnInputs {
  amount: number;
  nominalReturnPct: number;
  inflationPct: number;
  taxRatePct: number;
  years: number;
}

export interface RealReturnResult {
  preTaxFisherRealPct: number;
  afterTaxNominalPct: number;
  afterTaxFisherRealPct: number;
  breakEvenPreTaxPct: number;
  beatsInflationAfterTax: boolean;
  nominalEndingValue: number;
  afterTaxNominalEndingValue: number;
  afterTaxRealEndingValue: number;
  realGainOrLossAmount: number;
  realSalaryRequiredToday: number;
}

export interface InflationCsvLabels {
  year: string;
  futureCost: string;
  purchasingPower: string;
  cumulativeInflation: string;
  powerLoss: string;
}

export const CPI_SERIES: Record<
  CpiRegionCode,
  { minYear: number; maxYear: number; currency: "USD" | "EUR" | "GBP" | "CHF"; data: Record<number, number> }
> = {
  // U.S. BLS CPI-U Annual Averages (1982–84 = 100; 2026 est.)
  US_CPI: {
    minYear: 1970,
    maxYear: 2026,
    currency: "USD",
    data: {
      1970: 38.8, 1971: 40.5, 1972: 41.8, 1973: 44.4, 1974: 49.3, 1975: 53.8, 1976: 56.9, 1977: 60.6,
      1978: 65.2, 1979: 72.6, 1980: 82.4, 1981: 90.9, 1982: 96.5, 1983: 99.6, 1984: 103.9, 1985: 107.6,
      1986: 109.6, 1987: 113.6, 1988: 118.3, 1989: 124.0, 1990: 130.7, 1991: 136.2, 1992: 140.3, 1993: 144.5,
      1994: 148.2, 1995: 152.4, 1996: 156.9, 1997: 160.5, 1998: 163.0, 1999: 166.6, 2000: 172.2, 2001: 177.1,
      2002: 179.9, 2003: 184.0, 2004: 188.9, 2005: 195.3, 2006: 201.6, 2007: 207.3, 2008: 215.3, 2009: 214.5,
      2010: 218.1, 2011: 224.9, 2012: 229.6, 2013: 233.0, 2014: 236.7, 2015: 237.0, 2016: 240.0, 2017: 245.1,
      2018: 251.1, 2019: 255.7, 2020: 258.8, 2021: 271.0, 2022: 292.7, 2023: 304.7, 2024: 313.7, 2025: 322.0,
      2026: 329.8,
    },
  },
  // Eurozone HICP / Destatis VPI Harmonized Annual Index (2015 = 100; 2026 est.)
  EUR_HICP: {
    minYear: 1996,
    maxYear: 2026,
    currency: "EUR",
    data: {
      1996: 71.7, 1997: 72.9, 1998: 73.7, 1999: 74.6, 2000: 76.2, 2001: 78.0, 2002: 79.8, 2003: 81.4,
      2004: 83.2, 2005: 85.0, 2006: 86.9, 2007: 88.8, 2008: 91.7, 2009: 92.0, 2010: 93.4, 2011: 96.0,
      2012: 98.4, 2013: 99.7, 2014: 100.1, 2015: 100.0, 2016: 100.2, 2017: 101.8, 2018: 103.6, 2019: 104.8,
      2020: 105.1, 2021: 107.8, 2022: 116.8, 2023: 123.2, 2024: 126.1, 2025: 128.9, 2026: 131.6,
    },
  },
  // UK ONS CPI Annual Index (2015 = 100; 2026 est.)
  UK_CPI: {
    minYear: 1988,
    maxYear: 2026,
    currency: "GBP",
    data: {
      1988: 49.7, 1989: 52.3, 1990: 56.0, 1991: 60.1, 1992: 62.7, 1993: 64.2, 1994: 65.5, 1995: 67.2,
      1996: 68.8, 1997: 70.1, 1998: 71.2, 1999: 72.1, 2000: 72.7, 2001: 73.6, 2002: 74.5, 2003: 75.5,
      2004: 76.5, 2005: 78.1, 2006: 79.9, 2007: 81.8, 2008: 84.7, 2009: 86.6, 2010: 89.4, 2011: 93.4,
      2012: 96.1, 2013: 98.5, 2014: 100.0, 2015: 100.0, 2016: 100.7, 2017: 103.4, 2018: 105.9, 2019: 107.8,
      2020: 108.7, 2021: 111.6, 2022: 121.7, 2023: 130.6, 2024: 133.9, 2025: 137.4, 2026: 140.6,
    },
  },
  // Swiss BFS LIK Annual Index (2015 = 100; 2026 est.)
  CHF_LIK: {
    minYear: 1990,
    maxYear: 2026,
    currency: "CHF",
    data: {
      1990: 76.6, 1991: 81.1, 1992: 84.4, 1993: 87.2, 1994: 87.9, 1995: 89.5, 1996: 90.2, 1997: 90.7,
      1998: 90.7, 1999: 91.4, 2000: 92.8, 2001: 93.7, 2002: 94.3, 2003: 94.9, 2004: 95.7, 2005: 96.8,
      2006: 97.9, 2007: 98.6, 2008: 101.0, 2009: 100.5, 2010: 101.2, 2011: 101.4, 2012: 100.7, 2013: 100.5,
      2014: 100.5, 2015: 100.0, 2016: 99.6, 2017: 100.1, 2018: 101.0, 2019: 101.4, 2020: 100.7, 2021: 101.3,
      2022: 104.2, 2023: 106.4, 2024: 107.6, 2025: 108.5, 2026: 109.5,
    },
  },
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

/**
 * Mode 1: Forward & Backward Compound Inflation Projector
 */
export function calculateForwardInflation(
  inputs: ForwardInflationInputs
): ForwardInflationResult {
  const startingAmount = clamp(inputs.startingAmount, 0, 1_000_000_000);
  const annualInflationPct = clamp(inputs.annualInflationPct, -10, 50);
  const years = Math.round(clamp(inputs.years, 1, 60));
  const r = annualInflationPct / 100;

  const factor = Math.pow(1 + r, years);
  const futureCost =
    inputs.direction === "forward"
      ? startingAmount * factor
      : startingAmount / factor;
  const purchasingPower =
    inputs.direction === "forward"
      ? startingAmount / factor
      : startingAmount * factor;

  const cumulativeInflationPct = (factor - 1) * 100;
  const purchasingPowerLossAmount = startingAmount - purchasingPower;
  const purchasingPowerLossPct =
    startingAmount > 0 ? (purchasingPowerLossAmount / startingAmount) * 100 : 0;

  const exactDoublingYears =
    annualInflationPct > 0.01 ? Math.log(2) / Math.log(1 + r) : null;
  const ruleOf72Years =
    annualInflationPct > 0.01 ? 72 / annualInflationPct : null;

  const yearlySchedule: InflationYearRow[] = [];
  for (let yr = 0; yr <= years; yr++) {
    const f = Math.pow(1 + r, yr);
    const cost = inputs.direction === "forward" ? startingAmount * f : startingAmount / f;
    const power = inputs.direction === "forward" ? startingAmount / f : startingAmount * f;
    const cumPct = (f - 1) * 100;
    const lossPct = startingAmount > 0 ? ((startingAmount - power) / startingAmount) * 100 : 0;
    yearlySchedule.push({
      year: yr,
      futureCost: cost,
      purchasingPower: power,
      cumulativeInflationPct: cumPct,
      purchasingPowerLossPct: lossPct,
    });
  }

  return {
    startingAmount,
    annualInflationPct,
    years,
    direction: inputs.direction,
    futureCost,
    purchasingPower,
    purchasingPowerLossAmount,
    purchasingPowerLossPct,
    cumulativeInflationPct,
    exactDoublingYears,
    ruleOf72Years,
    yearlySchedule,
  };
}

/**
 * Mode 2: Multi-Region Historical CPI Purchasing Power Engine
 */
export function calculateHistoricalCpi(
  inputs: HistoricalCpiInputs
): HistoricalCpiResult {
  const cfg = CPI_SERIES[inputs.region] || CPI_SERIES.US_CPI;
  const amount = clamp(inputs.amount, 0, 1_000_000_000);
  const startYear = Math.round(clamp(inputs.startYear, cfg.minYear, cfg.maxYear));
  const endYear = Math.round(clamp(inputs.endYear, cfg.minYear, cfg.maxYear));

  const startCpi = cfg.data[startYear] ?? 100;
  const endCpi = cfg.data[endYear] ?? 100;
  const ratio = startCpi > 0 ? endCpi / startCpi : 1;
  const adjustedValue = amount * ratio;
  const cumulativeInflationPct = (ratio - 1) * 100;

  const yearSpan = Math.abs(endYear - startYear);
  const averageAnnualCagrPct =
    yearSpan > 0 && ratio > 0
      ? (Math.pow(endYear >= startYear ? ratio : 1 / ratio, 1 / yearSpan) - 1) * 100
      : 0;
  const purchasingPowerChangePct =
    ratio > 0 ? (1 / ratio - 1) * 100 : 0;

  const lowYr = Math.min(startYear, endYear);
  const highYr = Math.max(startYear, endYear);
  const series: HistoricalCpiPoint[] = [];
  for (let yr = lowYr; yr <= highYr; yr++) {
    const idx = cfg.data[yr];
    if (idx !== undefined) {
      series.push({
        year: yr,
        cpiIndex: idx,
        equivalentValue: startCpi > 0 ? amount * (idx / startCpi) : amount,
      });
    }
  }

  return {
    region: inputs.region,
    amount,
    startYear,
    endYear,
    startCpi,
    endCpi,
    adjustedValue,
    cumulativeInflationPct,
    averageAnnualCagrPct,
    purchasingPowerChangePct,
    series,
  };
}

/**
 * Mode 3: Fisher After-Tax Real Yield, Pre-Tax Break-Even Return & Salary Raise Checker
 */
export function analyzeRealReturnAndSalary(
  inputs: RealReturnInputs
): RealReturnResult {
  const amount = clamp(inputs.amount, 0, 1_000_000_000);
  const nomDec = clamp(inputs.nominalReturnPct, -50, 100) / 100;
  const infDec = clamp(inputs.inflationPct, -10, 50) / 100;
  const taxDec = clamp(inputs.taxRatePct, 0, 70) / 100;
  const years = Math.round(clamp(inputs.years, 1, 60));

  const preTaxFisherRealDec = (1 + nomDec) / (1 + infDec) - 1;
  const afterTaxNominalDec = nomDec > 0 ? nomDec * (1 - taxDec) : nomDec;
  const afterTaxFisherRealDec = (1 + afterTaxNominalDec) / (1 + infDec) - 1;
  const breakEvenPreTaxDec = taxDec < 0.99 ? Math.max(0, infDec / (1 - taxDec)) : infDec;

  const nominalEndingValue = amount * Math.pow(1 + nomDec, years);
  const afterTaxNominalEndingValue = amount * Math.pow(1 + afterTaxNominalDec, years);
  const afterTaxRealEndingValue =
    afterTaxNominalEndingValue / Math.pow(1 + infDec, years);
  const realGainOrLossAmount = afterTaxRealEndingValue - amount;
  const realSalaryRequiredToday = amount * Math.pow(1 + infDec, 1);

  return {
    preTaxFisherRealPct: preTaxFisherRealDec * 100,
    afterTaxNominalPct: afterTaxNominalDec * 100,
    afterTaxFisherRealPct: afterTaxFisherRealDec * 100,
    breakEvenPreTaxPct: breakEvenPreTaxDec * 100,
    beatsInflationAfterTax: afterTaxFisherRealDec >= -1e-9,
    nominalEndingValue,
    afterTaxNominalEndingValue,
    afterTaxRealEndingValue,
    realGainOrLossAmount,
    realSalaryRequiredToday,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  const isNumeric = /^-?\d+(?:\.\d+)?$/.test(s);
  const safe = !isNumeric && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * RFC-4180 Formula-Safe CSV Projection Exporter
 */
export function buildInflationCsv(
  rows: InflationYearRow[],
  labels: InflationCsvLabels
): string {
  const header = [
    csvEscape(labels.year),
    csvEscape(labels.futureCost),
    csvEscape(labels.purchasingPower),
    csvEscape(labels.cumulativeInflation),
    csvEscape(labels.powerLoss),
  ].join(",");

  const body = rows.map((r) =>
    [
      csvEscape(r.year),
      csvEscape(r.futureCost.toFixed(2)),
      csvEscape(r.purchasingPower.toFixed(2)),
      csvEscape(`${r.cumulativeInflationPct.toFixed(2)}%`),
      csvEscape(`${r.purchasingPowerLossPct.toFixed(2)}%`),
    ].join(",")
  );

  return [header, ...body].join("\r\n");
}
