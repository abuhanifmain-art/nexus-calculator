// ═══════════════════════════════════════════════════════════════════════
// Pure-TS 2026 Present Value (PV), DCF / NPV & Growing Perpetuity Engine
// Zero DOM / Zero React — models Lump Sum + Ordinary/Due Annuity PV across
// 5 discounting frequencies (including continuous e^(-rt)), uneven multi-
// year DCF/NPV with Profitability Index & Discounted Payback, Gordon
// Growth Perpetuity C/(r-g), rate sensitivity, and RFC-4180 CSV export.
// ═══════════════════════════════════════════════════════════════════════

export type PvRegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type PvMode = 'standard' | 'dcf' | 'perpetuity' | 'schedule';
export type PvDiscountFreq =
  | 'annual'
  | 'semiannual'
  | 'quarterly'
  | 'monthly'
  | 'continuous';
export type PvTiming = 'end' | 'beginning';

export interface DcfFlowItem {
  id: string;
  year: number;
  amount: number;
}

export interface PresentValueInput {
  region: PvRegionCode;
  currency: 'USD' | 'EUR';
  futureValue: number;
  periodicPayment: number;
  discountRatePct: number;
  periods: number;
  discountFreq: PvDiscountFreq;
  timing: PvTiming;
  // Uneven DCF / NPV mode
  dcfInitialInvestment: number;
  dcfFlows: DcfFlowItem[];
  // Growing Perpetuity mode
  perpetuityCashFlow: number;
  perpetuityGrowthPct: number;
}

export interface PvScheduleRow {
  year: number;
  nominalCashFlow: number;
  discountFactor: number;
  presentValue: number;
  cumulativeNominal: number;
  cumulativePv: number;
}

export interface PvSensitivityRow {
  offsetPct: number;
  ratePct: number;
  discountFactorAtN: number;
  pvOfLumpSum: number;
  pvOfAnnuity: number;
  totalPresentValue: number;
}

export interface DcfEvaluatedRow {
  id: string;
  year: number;
  amount: number;
  discountFactor: number;
  presentValue: number;
  cumulativePv: number;
}

export interface PresentValueResult {
  effectiveAnnualDiscountPct: number;
  discountFactorAtN: number;
  pvOfLumpSum: number;
  pvOfAnnuity: number;
  totalPresentValue: number;
  totalNominalFuture: number;
  totalImpliedDiscount: number;
  pvRetentionPct: number;
  // DCF / NPV
  dcfRows: DcfEvaluatedRow[];
  dcfTotalNominalInflows: number;
  dcfGrossPv: number;
  dcfNpv: number;
  dcfProfitabilityIndex: number;
  dcfDiscountedPaybackYears: number | null;
  // Perpetuity
  perpetuityValid: boolean;
  perpetuityValue: number | null;
  zeroGrowthPerpetuityValue: number | null;
  // Sensitivity & Schedule
  sensitivity: PvSensitivityRow[];
  schedule: PvScheduleRow[];
}

export const REGIONAL_PV_PRESETS: Record<
  PvRegionCode,
  { label: string; input: PresentValueInput }
> = {
  US: {
    label: 'US 2026 (6.5% WACC)',
    input: {
      region: 'US',
      currency: 'USD',
      futureValue: 50000,
      periodicPayment: 3000,
      discountRatePct: 6.5,
      periods: 10,
      discountFreq: 'annual',
      timing: 'end',
      dcfInitialInvestment: 50000,
      dcfFlows: [
        { id: 'cf1', year: 1, amount: 12000 },
        { id: 'cf2', year: 2, amount: 14000 },
        { id: 'cf3', year: 3, amount: 16000 },
        { id: 'cf4', year: 4, amount: 18000 },
        { id: 'cf5', year: 5, amount: 22000 },
      ],
      perpetuityCashFlow: 5000,
      perpetuityGrowthPct: 2.5,
    },
  },
  DE: {
    label: 'DE 2026 (5.0% Barwert)',
    input: {
      region: 'DE',
      currency: 'EUR',
      futureValue: 50000,
      periodicPayment: 2500,
      discountRatePct: 5.0,
      periods: 10,
      discountFreq: 'annual',
      timing: 'end',
      dcfInitialInvestment: 40000,
      dcfFlows: [
        { id: 'cf1', year: 1, amount: 10000 },
        { id: 'cf2', year: 2, amount: 11500 },
        { id: 'cf3', year: 3, amount: 13000 },
        { id: 'cf4', year: 4, amount: 14500 },
        { id: 'cf5', year: 5, amount: 16000 },
      ],
      perpetuityCashFlow: 4000,
      perpetuityGrowthPct: 2.0,
    },
  },
  FR: {
    label: 'FR 2026 (5.0% Actualisation)',
    input: {
      region: 'FR',
      currency: 'EUR',
      futureValue: 50000,
      periodicPayment: 2500,
      discountRatePct: 5.0,
      periods: 10,
      discountFreq: 'annual',
      timing: 'end',
      dcfInitialInvestment: 40000,
      dcfFlows: [
        { id: 'cf1', year: 1, amount: 10000 },
        { id: 'cf2', year: 2, amount: 11500 },
        { id: 'cf3', year: 3, amount: 13000 },
        { id: 'cf4', year: 4, amount: 14500 },
        { id: 'cf5', year: 5, amount: 16000 },
      ],
      perpetuityCashFlow: 4000,
      perpetuityGrowthPct: 2.0,
    },
  },
  ES: {
    label: 'ES 2026 (5.5% Descuento)',
    input: {
      region: 'ES',
      currency: 'EUR',
      futureValue: 40000,
      periodicPayment: 2000,
      discountRatePct: 5.5,
      periods: 10,
      discountFreq: 'annual',
      timing: 'end',
      dcfInitialInvestment: 35000,
      dcfFlows: [
        { id: 'cf1', year: 1, amount: 9000 },
        { id: 'cf2', year: 2, amount: 10500 },
        { id: 'cf3', year: 3, amount: 12000 },
        { id: 'cf4', year: 4, amount: 13000 },
        { id: 'cf5', year: 5, amount: 15000 },
      ],
      perpetuityCashFlow: 3500,
      perpetuityGrowthPct: 2.0,
    },
  },
};

export function localeToPvRegion(locale: string): PvRegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

export function effectiveAnnualRate(
  nominalPct: number,
  freq: PvDiscountFreq
): number {
  const r = Math.max(0, nominalPct) / 100;
  if (r === 0) return 0;
  switch (freq) {
    case 'annual':
      return r;
    case 'semiannual':
      return Math.pow(1 + r / 2, 2) - 1;
    case 'quarterly':
      return Math.pow(1 + r / 4, 4) - 1;
    case 'monthly':
      return Math.pow(1 + r / 12, 12) - 1;
    case 'continuous':
      return Math.exp(r) - 1;
  }
}

function evalStandardPv(
  fv: number,
  pmt: number,
  nominalRatePct: number,
  periods: number,
  freq: PvDiscountFreq,
  timing: PvTiming
) {
  const ear = effectiveAnnualRate(nominalRatePct, freq);
  const n = Math.max(1, Math.min(60, Math.round(periods)));
  const dfN = ear > 0 ? 1 / Math.pow(1 + ear, n) : 1;
  const pvOfLumpSum = Math.max(0, fv) * dfN;

  let pvOfAnnuity = 0;
  const safePmt = Math.max(0, pmt);
  if (safePmt > 0) {
    for (let t = 1; t <= n; t++) {
      const exp = timing === 'beginning' ? t - 1 : t;
      pvOfAnnuity += safePmt / Math.pow(1 + ear, exp);
    }
  }

  return {
    ear,
    dfN,
    pvOfLumpSum,
    pvOfAnnuity,
    totalPresentValue: pvOfLumpSum + pvOfAnnuity,
  };
}

export function calculatePresentValue(
  raw: PresentValueInput
): PresentValueResult {
  const fv = Math.max(0, raw.futureValue);
  const pmt = Math.max(0, raw.periodicPayment);
  const n = Math.max(1, Math.min(60, Math.round(raw.periods)));

  const base = evalStandardPv(
    fv,
    pmt,
    raw.discountRatePct,
    n,
    raw.discountFreq,
    raw.timing
  );
  const ear = base.ear;

  const totalNominalFuture = fv + pmt * n;
  const totalImpliedDiscount = Math.max(0, totalNominalFuture - base.totalPresentValue);
  const pvRetentionPct =
    totalNominalFuture > 0 ? (base.totalPresentValue / totalNominalFuture) * 100 : 100;

  // Build period-by-period discounting schedule
  const schedule: PvScheduleRow[] = [];
  let cumNom = 0;
  let cumPv = 0;
  for (let y = 1; y <= n; y++) {
    const pmtExp = raw.timing === 'beginning' ? y - 1 : y;
    const pmtPv = pmt > 0 ? pmt / Math.pow(1 + ear, pmtExp) : 0;
    const lumpNom = y === n ? fv : 0;
    const lumpPv = y === n ? fv / Math.pow(1 + ear, n) : 0;
    const nomFlow = pmt + lumpNom;
    const pvFlow = pmtPv + lumpPv;
    const dfYear = 1 / Math.pow(1 + ear, y);
    cumNom += nomFlow;
    cumPv += pvFlow;
    schedule.push({
      year: y,
      nominalCashFlow: nomFlow,
      discountFactor: dfYear,
      presentValue: pvFlow,
      cumulativeNominal: cumNom,
      cumulativePv: cumPv,
    });
  }

  // Sensitivity (-2%, -1%, Base, +1%, +2%)
  const sensitivity: PvSensitivityRow[] = [-2, -1, 0, 1, 2].map((off) => {
    const rPct = Math.max(0, Number((raw.discountRatePct + off).toFixed(2)));
    const ev = evalStandardPv(fv, pmt, rPct, n, raw.discountFreq, raw.timing);
    return {
      offsetPct: off,
      ratePct: rPct,
      discountFactorAtN: ev.dfN,
      pvOfLumpSum: ev.pvOfLumpSum,
      pvOfAnnuity: ev.pvOfAnnuity,
      totalPresentValue: ev.totalPresentValue,
    };
  });

  // Uneven DCF / NPV evaluation
  const initInv = Math.max(0, raw.dcfInitialInvestment);
  let dcfCumPv = 0;
  let dcfTotalNominalInflows = 0;
  let payback: number | null = null;
  const dcfRows: DcfEvaluatedRow[] = raw.dcfFlows.map((f, idx) => {
    const yr = idx + 1;
    const df = 1 / Math.pow(1 + ear, yr);
    const pv = f.amount * df;
    const prevCum = dcfCumPv;
    dcfCumPv += pv;
    dcfTotalNominalInflows += f.amount;
    if (payback === null && initInv > 0 && dcfCumPv >= initInv && pv > 0) {
      const frac = (initInv - prevCum) / pv;
      payback = Number(((yr - 1) + Math.max(0, Math.min(1, frac))).toFixed(2));
    }
    return {
      id: f.id,
      year: yr,
      amount: f.amount,
      discountFactor: df,
      presentValue: pv,
      cumulativePv: dcfCumPv,
    };
  });
  const dcfGrossPv = dcfCumPv;
  const dcfNpv = dcfGrossPv - initInv;
  const dcfProfitabilityIndex = initInv > 0 ? dcfGrossPv / initInv : 0;

  // Growing Perpetuity (Gordon Growth: PV = C1 / (r - g))
  const g = Math.max(0, raw.perpetuityGrowthPct) / 100;
  const c1 = Math.max(0, raw.perpetuityCashFlow);
  const perpetuityValid = ear > g + 0.0001;
  const perpetuityValue = perpetuityValid ? c1 / (ear - g) : null;
  const zeroGrowthPerpetuityValue = ear > 0.0001 ? c1 / ear : null;

  return {
    effectiveAnnualDiscountPct: ear * 100,
    discountFactorAtN: base.dfN,
    pvOfLumpSum: base.pvOfLumpSum,
    pvOfAnnuity: base.pvOfAnnuity,
    totalPresentValue: base.totalPresentValue,
    totalNominalFuture,
    totalImpliedDiscount,
    pvRetentionPct,
    dcfRows,
    dcfTotalNominalInflows,
    dcfGrossPv,
    dcfNpv,
    dcfProfitabilityIndex,
    dcfDiscountedPaybackYears: payback,
    perpetuityValid,
    perpetuityValue,
    zeroGrowthPerpetuityValue,
    sensitivity,
    schedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportPresentValueCsv(
  result: PresentValueResult,
  headers: [string, string, string, string, string, string]
): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(',')];
  for (const row of result.schedule) {
    lines.push(
      [
        row.year,
        Math.round(row.nominalCashFlow),
        row.discountFactor.toFixed(4),
        Math.round(row.presentValue),
        Math.round(row.cumulativeNominal),
        Math.round(row.cumulativePv),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
