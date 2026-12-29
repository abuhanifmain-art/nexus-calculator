export type Rule72Currency = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'CHF';
export type Rule72Mode = 'doubling' | 'multiples' | 'inflation' | 'reverse';
export type CompoundingFreq = 'annual' | 'monthly' | 'daily' | 'continuous';

export const RULE72_CURRENCIES: Record<
  Rule72Currency,
  { symbol: string; code: Rule72Currency }
> = {
  USD: { symbol: '$', code: 'USD' },
  EUR: { symbol: '€', code: 'EUR' },
  GBP: { symbol: '£', code: 'GBP' },
  CAD: { symbol: 'CA$', code: 'CAD' },
  CHF: { symbol: 'CHF ', code: 'CHF' },
};

export interface Rule72Input {
  principal: number;
  annualRatePct: number;
  compounding: CompoundingFreq;
  targetMultiple: number; // e.g. 2, 3, 4, 10
  inflationRatePct: number;
  taxDragPct: number; // effective annual tax drag on investment returns (e.g. 15% LTCG / 26.375% Abgeltungsteuer)
  targetYears: number; // for reverse mode: years to hit targetMultiple
  horizonYears: number; // wealth ladder horizon
}

export interface ErrorCurvePoint {
  ratePct: number;
  rule72Years: number;
  rule693Years: number;
  exactYears: number;
  errorYears: number;
  errorPct: number;
}

export interface DoublingLadderRow {
  doublingCount: number;
  multiple: number;
  exactYears: number;
  rule72Years: number;
  nominalBalance: number;
  realBalance: number;
}

export interface Rule72Result {
  // Core doubling comparison
  rule72Years: number;
  rule70Years: number;
  rule693Years: number;
  exactAnnualDoublingYears: number;
  exactCompoundedDoublingYears: number;
  rule72ErrorYears: number;
  rule72ErrorPct: number;
  effectiveAnnualYieldPct: number;
  // Multiples (3x, 4x, custom k)
  rule114TriplingYears: number;
  exactTriplingYears: number;
  rule144QuadruplingYears: number;
  exactQuadruplingYears: number;
  exactCustomMultipleYears: number;
  customTargetBalance: number;
  // Inflation & Real After-Tax
  inflationRule70HalvingYears: number;
  inflationExactHalvingYears: number;
  afterTaxNominalRatePct: number;
  realAfterTaxRatePct: number;
  realAfterTaxDoublingYears: number | null;
  purchasingPowerAtDoubling: number;
  // Reverse solver
  requiredRateExactPct: number;
  requiredRateRule72Pct: number;
  requiredRateErrorPctPts: number;
  // Wealth horizon & ladder
  horizonNominalBalance: number;
  horizonRealBalance: number;
  horizonDoublings: number;
  ladder: DoublingLadderRow[];
  errorCurve: ErrorCurvePoint[];
}

export interface Rule72Preset {
  id: string;
  mode: Rule72Mode;
  currency: Rule72Currency;
  input: Partial<Rule72Input>;
}

const r2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;
const clamp = (n: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));

export const RULE72_PRESETS: Rule72Preset[] = [
  {
    id: 'sp500_8pct',
    mode: 'doubling',
    currency: 'USD',
    input: {
      principal: 10000,
      annualRatePct: 8,
      compounding: 'annual',
      targetMultiple: 2,
      inflationRatePct: 2.5,
      taxDragPct: 15,
      targetYears: 10,
      horizonYears: 30,
    },
  },
  {
    id: 'hysa_45pct',
    mode: 'doubling',
    currency: 'USD',
    input: {
      principal: 25000,
      annualRatePct: 4.5,
      compounding: 'monthly',
      targetMultiple: 2,
      inflationRatePct: 2.5,
      taxDragPct: 22,
      targetYears: 12,
      horizonYears: 30,
    },
  },
  {
    id: 'triple_10pct',
    mode: 'multiples',
    currency: 'USD',
    input: {
      principal: 50000,
      annualRatePct: 10,
      compounding: 'annual',
      targetMultiple: 3,
      inflationRatePct: 3,
      taxDragPct: 15,
      targetYears: 10,
      horizonYears: 30,
    },
  },
  {
    id: 'inflation_35pct',
    mode: 'inflation',
    currency: 'EUR',
    input: {
      principal: 100000,
      annualRatePct: 7,
      compounding: 'annual',
      targetMultiple: 2,
      inflationRatePct: 3.5,
      taxDragPct: 26.375,
      targetYears: 10,
      horizonYears: 30,
    },
  },
  {
    id: 'reverse_10yr',
    mode: 'reverse',
    currency: 'USD',
    input: {
      principal: 20000,
      annualRatePct: 7.18,
      compounding: 'annual',
      targetMultiple: 2,
      inflationRatePct: 2.5,
      taxDragPct: 0,
      targetYears: 10,
      horizonYears: 30,
    },
  },
  {
    id: 'credit_card_24pct',
    mode: 'doubling',
    currency: 'USD',
    input: {
      principal: 5000,
      annualRatePct: 24,
      compounding: 'monthly',
      targetMultiple: 2,
      inflationRatePct: 2.5,
      taxDragPct: 0,
      targetYears: 5,
      horizonYears: 15,
    },
  },
];

function effectiveAnnualRate(nominalPct: number, freq: CompoundingFreq): number {
  const r = nominalPct / 100;
  if (r <= 0) return 0;
  if (freq === 'continuous') return Math.exp(r) - 1;
  const n = freq === 'daily' ? 365 : freq === 'monthly' ? 12 : 1;
  return Math.pow(1 + r / n, n) - 1;
}

export function calculateRuleOf72(raw: Rule72Input): Rule72Result {
  const principal = clamp(raw.principal, 1, 1e9);
  const annualRatePct = clamp(raw.annualRatePct, 0.1, 100);
  const targetMultiple = clamp(raw.targetMultiple, 1.1, 100);
  const inflationRatePct = clamp(raw.inflationRatePct, 0.1, 50);
  const taxDragPct = clamp(raw.taxDragPct, 0, 60);
  const targetYears = clamp(raw.targetYears, 0.5, 100);
  const horizonYears = clamp(raw.horizonYears, 1, 60);

  const rAnnual = annualRatePct / 100;
  const ear = effectiveAnnualRate(annualRatePct, raw.compounding);

  const rule72Years = 72 / annualRatePct;
  const rule70Years = 70 / annualRatePct;
  const rule693Years = 69.3 / annualRatePct + 0.35;
  const exactAnnualDoublingYears = Math.log(2) / Math.log(1 + rAnnual);
  const exactCompoundedDoublingYears =
    ear > 0 ? Math.log(2) / Math.log(1 + ear) : exactAnnualDoublingYears;

  const rule72ErrorYears = rule72Years - exactAnnualDoublingYears;
  const rule72ErrorPct = (rule72ErrorYears / exactAnnualDoublingYears) * 100;

  // Tripling (Rule of 114), Quadrupling (Rule of 144), custom k
  const rule114TriplingYears = 114 / annualRatePct;
  const exactTriplingYears = Math.log(3) / Math.log(1 + ear);
  const rule144QuadruplingYears = 144 / annualRatePct;
  const exactQuadruplingYears = Math.log(4) / Math.log(1 + ear);
  const exactCustomMultipleYears = Math.log(targetMultiple) / Math.log(1 + ear);
  const customTargetBalance = principal * targetMultiple;

  // Inflation halving & real after-tax doubling
  const infl = inflationRatePct / 100;
  const inflationRule70HalvingYears = 70 / inflationRatePct;
  const inflationExactHalvingYears = Math.log(2) / Math.log(1 + infl);

  const afterTaxNominal = ear * (1 - taxDragPct / 100);
  const realAfterTax = (1 + afterTaxNominal) / (1 + infl) - 1;
  const realAfterTaxDoublingYears =
    realAfterTax > 0.0005 ? Math.log(2) / Math.log(1 + realAfterTax) : null;
  const purchasingPowerAtDoubling =
    (principal * 2) / Math.pow(1 + infl, exactCompoundedDoublingYears);

  // Reverse solver: rate needed to hit targetMultiple in targetYears
  const requiredRateExactPct =
    (Math.pow(targetMultiple, 1 / targetYears) - 1) * 100;
  const shortcutNum =
    Math.abs(targetMultiple - 2) < 0.01
      ? 72
      : Math.abs(targetMultiple - 3) < 0.01
      ? 114
      : Math.abs(targetMultiple - 4) < 0.01
      ? 144
      : 72 * (Math.log(targetMultiple) / Math.log(2));
  const requiredRateRule72Pct = shortcutNum / targetYears;
  const requiredRateErrorPctPts = requiredRateRule72Pct - requiredRateExactPct;

  // Horizon projection
  const horizonNominalBalance = principal * Math.pow(1 + ear, horizonYears);
  const horizonRealBalance =
    horizonNominalBalance / Math.pow(1 + infl, horizonYears);
  const horizonDoublings = horizonYears / exactCompoundedDoublingYears;

  // Multi-doubling ladder (1x, 2x, 4x, 8x, 16x)
  const ladder: DoublingLadderRow[] = [];
  for (let d = 1; d <= 4; d++) {
    const mult = Math.pow(2, d);
    const exY = exactCompoundedDoublingYears * d;
    const r72Y = rule72Years * d;
    const nomBal = principal * mult;
    const realBal = nomBal / Math.pow(1 + infl, exY);
    ladder.push({
      doublingCount: d,
      multiple: mult,
      exactYears: r2(exY),
      rule72Years: r2(r72Y),
      nominalBalance: r2(nomBal),
      realBalance: r2(realBal),
    });
  }

  // Error Curve (2% to 24% in 2% steps)
  const errorCurve: ErrorCurvePoint[] = [];
  for (let rate = 2; rate <= 24; rate += 2) {
    const r72 = 72 / rate;
    const r693 = 69.3 / rate + 0.35;
    const ex = Math.log(2) / Math.log(1 + rate / 100);
    const err = r72 - ex;
    errorCurve.push({
      ratePct: rate,
      rule72Years: r2(r72),
      rule693Years: r2(r693),
      exactYears: r2(ex),
      errorYears: r2(err),
      errorPct: r2((err / ex) * 100),
    });
  }

  return {
    rule72Years: r2(rule72Years),
    rule70Years: r2(rule70Years),
    rule693Years: r2(rule693Years),
    exactAnnualDoublingYears: r2(exactAnnualDoublingYears),
    exactCompoundedDoublingYears: r2(exactCompoundedDoublingYears),
    rule72ErrorYears: r2(rule72ErrorYears),
    rule72ErrorPct: r2(rule72ErrorPct),
    effectiveAnnualYieldPct: r2(ear * 100),
    rule114TriplingYears: r2(rule114TriplingYears),
    exactTriplingYears: r2(exactTriplingYears),
    rule144QuadruplingYears: r2(rule144QuadruplingYears),
    exactQuadruplingYears: r2(exactQuadruplingYears),
    exactCustomMultipleYears: r2(exactCustomMultipleYears),
    customTargetBalance: r2(customTargetBalance),
    inflationRule70HalvingYears: r2(inflationRule70HalvingYears),
    inflationExactHalvingYears: r2(inflationExactHalvingYears),
    afterTaxNominalRatePct: r2(afterTaxNominal * 100),
    realAfterTaxRatePct: r2(realAfterTax * 100),
    realAfterTaxDoublingYears:
      realAfterTaxDoublingYears !== null ? r2(realAfterTaxDoublingYears) : null,
    purchasingPowerAtDoubling: r2(purchasingPowerAtDoubling),
    requiredRateExactPct: r2(requiredRateExactPct),
    requiredRateRule72Pct: r2(requiredRateRule72Pct),
    requiredRateErrorPctPts: r2(requiredRateErrorPctPts),
    horizonNominalBalance: r2(horizonNominalBalance),
    horizonRealBalance: r2(horizonRealBalance),
    horizonDoublings: r2(horizonDoublings),
    ladder,
    errorCurve,
  };
}

function escapeCsv(v: string | number): string {
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function generateRule72Csv(
  res: Rule72Result,
  currency: Rule72Currency
): string {
  const rows: Array<Array<string | number>> = [
    ['Doubling Milestone', 'Multiple', 'Exact Years', 'Rule of 72 Years', `Nominal (${currency})`, `Real Purchasing Power (${currency})`],
    ...res.ladder.map((r) => [
      `${r.doublingCount}x Doubling`,
      `${r.multiple}x`,
      r.exactYears,
      r.rule72Years,
      r.nominalBalance,
      r.realBalance,
    ]),
  ];
  return rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
}
