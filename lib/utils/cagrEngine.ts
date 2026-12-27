// ═══════════════════════════════════════════════════════
// CAGR & VOLATILITY-DRAG ENGINE — 2026 MULTI-REGION
// ═══════════════════════════════════════════════════════
// Pure TypeScript investment math module — zero React/DOM deps.
// Covers:
//   1. Nominal, Exact Fisher Real & After-Tax Liquidation CAGR
//      (fixes legacy Math.max(0.01) total-loss bug; supports exact
//      Start/End calendar dates via days / 365.25)
//   2. Reverse Solvers (Future Scale, Required Start, Exact Years
//      to Target, Exact Doubling Time ln(2)/ln(1+g) vs. Rule of 72)
//   3. Arithmetic Mean vs. Geometric CAGR Volatility-Drag Simulator
//      (variance drag, sample std dev, max peak-to-trough drawdown)
//   4. 5-Asset Benchmark Matrix + Nominal/Real Growth Schedule + CSV
// ═══════════════════════════════════════════════════════

export type RegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type CagrMode = 'solver' | 'reverse' | 'volatility' | 'benchmarks';

export interface CagrInput {
  region: RegionCode;
  currency: 'USD' | 'EUR';
  startValue: number;
  endValue: number;
  years: number;
  useDateRange: boolean;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  inflationRatePct: number;
  capitalGainsTaxPct: number;
  // Mode 2 Reverse Solver inputs
  targetCagrPct: number;
  targetEndingValue: number;
  // Mode 3 Volatility sequence (annual returns in %)
  annualReturnsPct: number[];
}

export interface RegionalCagrPreset {
  region: RegionCode;
  label: string;
  currency: 'USD' | 'EUR';
  input: CagrInput;
}

export const REGIONAL_CAGR_PRESETS: Record<RegionCode, RegionalCagrPreset> = {
  US: {
    region: 'US',
    label: 'US (USD)',
    currency: 'USD',
    input: {
      region: 'US',
      currency: 'USD',
      startValue: 100000,
      endValue: 259374,
      years: 10,
      useDateRange: false,
      startDate: '2016-01-01',
      endDate: '2026-01-01',
      inflationRatePct: 2.5,
      capitalGainsTaxPct: 15.0,
      targetCagrPct: 10.0,
      targetEndingValue: 500000,
      annualReturnsPct: [25, -20, 25, 28, 25],
    },
  },
  DE: {
    region: 'DE',
    label: 'Deutschland (EUR)',
    currency: 'EUR',
    input: {
      region: 'DE',
      currency: 'EUR',
      startValue: 100000,
      endValue: 226098,
      years: 10,
      useDateRange: false,
      startDate: '2016-01-01',
      endDate: '2026-01-01',
      inflationRatePct: 2.0,
      capitalGainsTaxPct: 18.46, // Equity ETF 30% Teilfreistellung
      targetCagrPct: 8.5,
      targetEndingValue: 500000,
      annualReturnsPct: [25, -20, 25, 28, 25],
    },
  },
  FR: {
    region: 'FR',
    label: 'France (EUR)',
    currency: 'EUR',
    input: {
      region: 'FR',
      currency: 'EUR',
      startValue: 100000,
      endValue: 226098,
      years: 10,
      useDateRange: false,
      startDate: '2016-01-01',
      endDate: '2026-01-01',
      inflationRatePct: 2.0,
      capitalGainsTaxPct: 17.2, // PEA 5+ yrs prélèvements sociaux
      targetCagrPct: 8.5,
      targetEndingValue: 500000,
      annualReturnsPct: [25, -20, 25, 28, 25],
    },
  },
  ES: {
    region: 'ES',
    label: 'España (EUR)',
    currency: 'EUR',
    input: {
      region: 'ES',
      currency: 'EUR',
      startValue: 100000,
      endValue: 226098,
      years: 10,
      useDateRange: false,
      startDate: '2016-01-01',
      endDate: '2026-01-01',
      inflationRatePct: 2.0,
      capitalGainsTaxPct: 21.0, // Base del ahorro main bracket
      targetCagrPct: 8.5,
      targetEndingValue: 500000,
      annualReturnsPct: [25, -20, 25, 28, 25],
    },
  },
};

export function localeToCagrRegion(locale: string): RegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

export interface YearlyGrowthRow {
  year: number;
  nominalBalance: number;
  annualGainNominal: number;
  realBalance: number;
  afterTaxLiquidation: number;
  cumulativeGrowthPct: number;
}

export interface VolatilityPoint {
  year: number;
  annualReturnPct: number;
  volatileBalance: number;
  smoothCagrBalance: number;
}

export interface VolatilityAnalysis {
  arithmeticMeanPct: number;
  geometricCagrPct: number;
  volatilityDragPct: number;
  sampleStdDevPct: number;
  maxDrawdownPct: number;
  endingVolatileBalance: number;
  points: VolatilityPoint[];
}

export interface BenchmarkRow {
  id: 'cash' | 'bonds' | 'msci_world' | 'sp500' | 'saas_arr';
  cagrPct: number;
  endingNominal: number;
  endingReal: number;
  diffVsUserNominal: number;
}

export interface CagrResult {
  effectiveYears: number;
  exactDays: number | null;
  startValue: number;
  endValue: number;
  absoluteGain: number;
  totalMultiple: number;
  cumulativeGrowthPct: number;
  // 4 Core CAGR rates
  nominalCagrPct: number;
  realCagrPct: number;
  afterTaxCagrPct: number;
  realAfterTaxCagrPct: number;
  // Terminal values
  realEndingValue: number;
  capitalGainsTaxPaid: number;
  afterTaxEndingValue: number;
  // Doubling times
  exactDoublingYears: number | null;
  ruleOf72Years: number | null;
  // Mode 2 Reverse Solver outputs
  reverseProjectedEnding: number;
  reverseProjectedEndingReal: number;
  reverseRequiredStart: number;
  reverseYearsToTarget: number | null;
  // Mode 3 Volatility Drag
  volatility: VolatilityAnalysis;
  // Mode 4 Benchmarks & Schedule
  benchmarks: BenchmarkRow[];
  schedule: YearlyGrowthRow[];
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

export function computeExactDateYears(startIso: string, endIso: string): { days: number; years: number } | null {
  const s = Date.parse(startIso);
  const e = Date.parse(endIso);
  if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) return null;
  const days = Math.max(1, Math.round((e - s) / 86400000));
  return { days, years: days / 365.25 };
}

export function calculateCagr(raw: CagrInput): CagrResult {
  const startValue = Math.max(1, Number.isFinite(raw.startValue) ? raw.startValue : 100000);
  const endValue = Math.max(0, Number.isFinite(raw.endValue) ? raw.endValue : 0);
  const infRate = clamp(raw.inflationRatePct, 0, 15) / 100;
  const taxRate = clamp(raw.capitalGainsTaxPct, 0, 50) / 100;

  let effectiveYears = clamp(raw.years, 0.05, 100);
  let exactDays: number | null = null;
  if (raw.useDateRange) {
    const dt = computeExactDateYears(raw.startDate, raw.endDate);
    if (dt) {
      exactDays = dt.days;
      effectiveYears = Math.max(0.05, dt.years);
    }
  }

  const absoluteGain = endValue - startValue;
  const totalMultiple = endValue / startValue;
  const cumulativeGrowthPct = (totalMultiple - 1) * 100;

  // Cleanly handle total loss (endValue === 0 -> -100% CAGR)
  const nominalCagr =
    endValue <= 0 ? -1 : Math.pow(totalMultiple, 1 / effectiveYears) - 1;
  const nominalCagrPct = nominalCagr * 100;

  // Exact Fisher real CAGR
  const realCagr =
    endValue <= 0 ? -1 : (1 + nominalCagr) / (1 + infRate) - 1;
  const realCagrPct = realCagr * 100;
  const realEndingValue = endValue / Math.pow(1 + infRate, effectiveYears);

  // After-tax liquidation CAGR (taxes ONLY realized gain)
  const capitalGainsTaxPaid = Math.max(0, endValue - startValue) * taxRate;
  const afterTaxEndingValue = Math.max(0, endValue - capitalGainsTaxPaid);
  const afterTaxCagr =
    afterTaxEndingValue <= 0
      ? -1
      : Math.pow(afterTaxEndingValue / startValue, 1 / effectiveYears) - 1;
  const afterTaxCagrPct = afterTaxCagr * 100;
  const realAfterTaxCagrPct =
    afterTaxEndingValue <= 0 ? -100 : ((1 + afterTaxCagr) / (1 + infRate) - 1) * 100;

  // Doubling times
  const exactDoublingYears =
    nominalCagr > 0.0001 ? Math.log(2) / Math.log(1 + nominalCagr) : null;
  const ruleOf72Years = nominalCagrPct > 0.01 ? 72 / nominalCagrPct : null;

  // Mode 2 Reverse Solvers
  const targetRate = clamp(raw.targetCagrPct, -50, 200) / 100;
  const targetEnding = Math.max(1, Number.isFinite(raw.targetEndingValue) ? raw.targetEndingValue : 500000);
  const reverseProjectedEnding = startValue * Math.pow(1 + targetRate, effectiveYears);
  const reverseProjectedEndingReal =
    reverseProjectedEnding / Math.pow(1 + infRate, effectiveYears);
  const reverseRequiredStart =
    1 + targetRate > 0 ? targetEnding / Math.pow(1 + targetRate, effectiveYears) : targetEnding;
  const reverseYearsToTarget =
    targetRate > 0.0001 && targetEnding > startValue
      ? Math.log(targetEnding / startValue) / Math.log(1 + targetRate)
      : null;

  // Mode 3 Volatility Drag Simulator
  const returns =
    Array.isArray(raw.annualReturnsPct) && raw.annualReturnsPct.length >= 2
      ? raw.annualReturnsPct.map((r) => clamp(r, -99, 500))
      : [25, -20, 25, 28, 25];
  const nRet = returns.length;
  const arithMean = returns.reduce((s, v) => s + v, 0) / nRet;

  let vBal = startValue;
  let peak = startValue;
  let maxDd = 0;
  const rawVolatileVals: number[] = [];
  for (const rPct of returns) {
    vBal = Math.max(0, vBal * (1 + rPct / 100));
    if (vBal > peak) peak = vBal;
    const dd = peak > 0 ? ((peak - vBal) / peak) * 100 : 0;
    if (dd > maxDd) maxDd = dd;
    rawVolatileVals.push(vBal);
  }
  const geoCagr =
    vBal <= 0 ? -1 : Math.pow(vBal / startValue, 1 / nRet) - 1;
  const geoCagrPct = geoCagr * 100;
  const volDragPct = geoCagrPct - arithMean;

  const variance =
    returns.reduce((acc, r) => acc + Math.pow(r - arithMean, 2), 0) /
    Math.max(1, nRet - 1);
  const sampleStdDevPct = Math.sqrt(variance);

  const volPoints: VolatilityPoint[] = [
    {
      year: 0,
      annualReturnPct: 0,
      volatileBalance: startValue,
      smoothCagrBalance: startValue,
    },
    ...returns.map((rPct, idx) => ({
      year: idx + 1,
      annualReturnPct: rPct,
      volatileBalance: rawVolatileVals[idx],
      smoothCagrBalance: startValue * Math.pow(1 + geoCagr, idx + 1),
    })),
  ];

  // Mode 4 Benchmarks
  const benchDefs: Array<{ id: BenchmarkRow['id']; cagrPct: number }> = [
    { id: 'cash', cagrPct: 3.5 },
    { id: 'bonds', cagrPct: 4.5 },
    { id: 'msci_world', cagrPct: 8.5 },
    { id: 'sp500', cagrPct: 10.0 },
    { id: 'saas_arr', cagrPct: 25.0 },
  ];
  const benchmarks: BenchmarkRow[] = benchDefs.map((b) => {
    const endNom = startValue * Math.pow(1 + b.cagrPct / 100, effectiveYears);
    const endReal = endNom / Math.pow(1 + infRate, effectiveYears);
    return {
      id: b.id,
      cagrPct: b.cagrPct,
      endingNominal: endNom,
      endingReal: endReal,
      diffVsUserNominal: endValue - endNom,
    };
  });

  // Year-by-year Growth Schedule (0..ceil(effectiveYears), capped at 50 rows)
  const scheduleYears = Math.min(50, Math.max(1, Math.ceil(effectiveYears)));
  const schedule: YearlyGrowthRow[] = [];
  for (let y = 0; y <= scheduleYears; y++) {
    const tYr = y === scheduleYears ? effectiveYears : y;
    const prevT = y > 0 ? (y - 1) : 0;
    const nomBal =
      y === 0
        ? startValue
        : endValue <= 0 && y === scheduleYears
          ? 0
          : startValue * Math.pow(1 + nominalCagr, tYr);
    const prevBal =
      y === 0 ? startValue : startValue * Math.pow(1 + nominalCagr, prevT);
    const realBal = nomBal / Math.pow(1 + infRate, tYr);
    const atLiq = nomBal - Math.max(0, nomBal - startValue) * taxRate;
    schedule.push({
      year: y,
      nominalBalance: nomBal,
      annualGainNominal: y === 0 ? 0 : nomBal - prevBal,
      realBalance: realBal,
      afterTaxLiquidation: atLiq,
      cumulativeGrowthPct: ((nomBal / startValue) - 1) * 100,
    });
  }

  return {
    effectiveYears,
    exactDays,
    startValue,
    endValue,
    absoluteGain,
    totalMultiple,
    cumulativeGrowthPct,
    nominalCagrPct,
    realCagrPct,
    afterTaxCagrPct,
    realAfterTaxCagrPct,
    realEndingValue,
    capitalGainsTaxPaid,
    afterTaxEndingValue,
    exactDoublingYears,
    ruleOf72Years,
    reverseProjectedEnding,
    reverseProjectedEndingReal,
    reverseRequiredStart,
    reverseYearsToTarget,
    volatility: {
      arithmeticMeanPct: arithMean,
      geometricCagrPct: geoCagrPct,
      volatilityDragPct: volDragPct,
      sampleStdDevPct,
      maxDrawdownPct: maxDd,
      endingVolatileBalance: vBal,
      points: volPoints,
    },
    benchmarks,
    schedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportCagrCsv(rows: YearlyGrowthRow[], headers: string[]): string {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.year,
        r.nominalBalance.toFixed(2),
        r.annualGainNominal.toFixed(2),
        r.realBalance.toFixed(2),
        r.afterTaxLiquidation.toFixed(2),
        r.cumulativeGrowthPct.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
