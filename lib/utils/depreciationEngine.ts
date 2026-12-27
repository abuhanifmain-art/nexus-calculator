// ═══════════════════════════════════════════════════════
// DEPRECIATION & TAX-SHIELD ENGINE — 2026 MULTI-REGION
// ═══════════════════════════════════════════════════════
// Pure TypeScript accounting & tax engine — zero React/DOM deps.
// Fixes legacy declining-balance undepreciated-residual bug via
// exact optimal switch-over to straight-line + purchase-month
// proration (monatsgenaue AfA / prorata temporis).
// Supports:
//   - Straight-Line, 200% DDB (w/ Switch), 150% DB (w/ Switch), SYD
//   - US 2026 OBBBA: Section 179 ($2,560,000 cap / $4,090,000 phase-out),
//     Permanent 100% Bonus Depreciation & Official IRS Pub. 946 MACRS GDS
//   - DE 2026 Investitionsbooster: 30% Degressive AfA (§ 7 Abs. 2 EStG,
//     max 3× linear + optimal switch), 75% E-Auto Turbo-AfA, 800 € GWG,
//     40% § 7g Sonder-AfA
//   - FR 2026 CGI Art. 39 A: Official Dégressif (1.25 / 1.75 / 2.25)
//     with automatic bascule en linéaire & prorata temporis
//   - ES 2026 LIS Art. 12 Tablas Oficiales & Pyme 2× Accelerated
//   - Tax-Shield NPV (WACC), Units-of-Production & RFC-4180 CSV Export
// ═══════════════════════════════════════════════════════

export type RegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type DepMode = 'schedule' | 'compare' | 'statutory' | 'units';
export type DepMethod =
  | 'straight_line'
  | 'ddb_200'
  | 'db_150'
  | 'syd'
  | 'macrs_gds'
  | 'de_degressive_30'
  | 'de_ev_75'
  | 'fr_degressif';

export interface DepreciationInput {
  region: RegionCode;
  currency: 'USD' | 'EUR';
  assetCost: number;
  salvageValue: number;
  usefulLifeYears: number;
  purchaseMonth: number; // 1 = Jan .. 12 = Dec
  method: DepMethod;
  corporateTaxRatePct: number;
  discountRatePct: number; // WACC for Tax-Shield NPV
  macrsClassYears: 3 | 5 | 7 | 15;
  totalUnitsCapacity: number;
  unitsUsedYear1: number;
  applyUsBonusOr179: boolean;
}

export interface RegionalDepPreset {
  region: RegionCode;
  label: string;
  currency: 'USD' | 'EUR';
  input: DepreciationInput;
}

// Verified 2026 Regulatory Constants
export const US_2026_SEC179_MAX = 2560000;
export const US_2026_SEC179_PHASEOUT_START = 4090000;
export const US_2026_SEC179_HARD_CAP = 6650000;
export const US_2026_BONUS_PCT = 100;

export const DE_2026_GWG_NET_CAP = 800;
export const DE_2026_POOL_MAX = 1000;
export const DE_2026_DEGRESSIVE_MAX_PCT = 30;
export const DE_2026_EV_SCHEDULE_PCT = [75, 10, 5, 5, 3, 2] as const;
export const DE_2026_SONDER_AFA_PCT = 40;

// Official IRS Pub. 946 Table A-1 (MACRS GDS Half-Year Convention, %)
export const IRS_MACRS_HY_TABLES: Record<3 | 5 | 7 | 15, readonly number[]> = {
  3: [33.33, 44.45, 14.81, 7.41],
  5: [20.0, 32.0, 19.2, 11.52, 11.52, 5.76],
  7: [14.29, 24.49, 17.49, 12.49, 8.93, 8.92, 8.93, 4.46],
  15: [5.0, 9.5, 8.55, 7.7, 6.93, 6.23, 5.9, 5.9, 5.91, 5.9, 5.91, 5.9, 5.91, 5.9, 5.91, 2.95],
};

export const REGIONAL_DEP_PRESETS: Record<RegionCode, RegionalDepPreset> = {
  US: {
    region: 'US',
    label: 'US (USD)',
    currency: 'USD',
    input: {
      region: 'US',
      currency: 'USD',
      assetCost: 50000,
      salvageValue: 5000,
      usefulLifeYears: 5,
      purchaseMonth: 1,
      method: 'ddb_200',
      corporateTaxRatePct: 25,
      discountRatePct: 7,
      macrsClassYears: 5,
      totalUnitsCapacity: 100000,
      unitsUsedYear1: 24000,
      applyUsBonusOr179: true,
    },
  },
  DE: {
    region: 'DE',
    label: 'Deutschland (EUR)',
    currency: 'EUR',
    input: {
      region: 'DE',
      currency: 'EUR',
      assetCost: 50000,
      salvageValue: 0,
      usefulLifeYears: 8,
      purchaseMonth: 1,
      method: 'de_degressive_30',
      corporateTaxRatePct: 30,
      discountRatePct: 6,
      macrsClassYears: 7,
      totalUnitsCapacity: 100000,
      unitsUsedYear1: 20000,
      applyUsBonusOr179: false,
    },
  },
  FR: {
    region: 'FR',
    label: 'France (EUR)',
    currency: 'EUR',
    input: {
      region: 'FR',
      currency: 'EUR',
      assetCost: 50000,
      salvageValue: 0,
      usefulLifeYears: 5,
      purchaseMonth: 1,
      method: 'fr_degressif',
      corporateTaxRatePct: 25,
      discountRatePct: 6,
      macrsClassYears: 5,
      totalUnitsCapacity: 100000,
      unitsUsedYear1: 20000,
      applyUsBonusOr179: false,
    },
  },
  ES: {
    region: 'ES',
    label: 'España (EUR)',
    currency: 'EUR',
    input: {
      region: 'ES',
      currency: 'EUR',
      assetCost: 50000,
      salvageValue: 0,
      usefulLifeYears: 8,
      purchaseMonth: 1,
      method: 'straight_line',
      corporateTaxRatePct: 25,
      discountRatePct: 6,
      macrsClassYears: 7,
      totalUnitsCapacity: 100000,
      unitsUsedYear1: 20000,
      applyUsBonusOr179: false,
    },
  },
};

export function localeToDepRegion(locale: string): RegionCode {
  if (locale === 'de') return 'DE';
  if (locale === 'fr') return 'FR';
  if (locale === 'es') return 'ES';
  return 'US';
}

export function getFrenchDegressifCoefficient(usefulLifeYears: number): number {
  if (usefulLifeYears <= 4) return 1.25;
  if (usefulLifeYears <= 6) return 1.75;
  return 2.25;
}

export interface DepreciationRow {
  year: number;
  monthsActive: number;
  beginningBookValue: number;
  depreciationExpense: number;
  accumulatedDepreciation: number;
  endingBookValue: number;
  taxShield: number;
  taxShieldPv: number;
  switchedToLinear: boolean;
}

export interface MethodComparisonRow {
  method: DepMethod;
  year1Expense: number;
  year1TaxShield: number;
  first3YearsExpense: number;
  totalExpense: number;
  taxShieldNpv: number;
  switchYear: number | null;
}

export interface StatutoryReport {
  region: RegionCode;
  // US 2026 OBBBA
  usSec179EligibleDeduction: number;
  usBonusYear1Deduction: number;
  usImmediateTaxSavings: number;
  // DE 2026 Investitionsbooster & GWG
  deIsGwgEligible: boolean;
  deIsPoolEligible: boolean;
  deDegressiveRatePct: number;
  deDegressiveYear1Amount: number;
  deEvYear1Amount: number;
  deSonderAfa40Amount: number;
  // FR 2026 CGI Art. 39 A
  frCoefficient: number;
  frDegressifRatePct: number;
  frSwitchYear: number | null;
  // ES 2026 LIS Art. 12 & Pyme 2x
  esLinearRatePct: number;
  esPyme2xYear1Amount: number;
  esPyme2xTaxSavingsYr1: number;
}

export interface UnitsOfProductionResult {
  depreciationPerUnit: number;
  year1Expense: number;
  year1TaxShield: number;
  pctCapacityUsedYr1: number;
  remainingUnitsAfterYr1: number;
  endingBookValueYr1: number;
}

export interface DepreciationResult {
  assetCost: number;
  salvageValue: number;
  depreciableBase: number;
  usefulLifeYears: number;
  activeMethod: DepMethod;
  year1Expense: number;
  year1TaxShield: number;
  totalDepreciation: number;
  totalTaxShield: number;
  taxShieldNpv: number;
  endingBookValue: number;
  switchYear: number | null;
  schedule: DepreciationRow[];
  straightLineSchedule: DepreciationRow[]; // For side-by-side SVG overlay
  methodComparisons: MethodComparisonRow[];
  statutory: StatutoryReport;
  units: UnitsOfProductionResult;
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

function buildSchedule(
  cost: number,
  salvageRaw: number,
  life: number,
  purchaseMonth: number,
  method: DepMethod,
  taxRate: number,
  wacc: number,
  macrsClass: 3 | 5 | 7 | 15
): { rows: DepreciationRow[]; switchYear: number | null } {
  const isTaxZeroSalvage =
    method === 'macrs_gds' ||
    method === 'de_degressive_30' ||
    method === 'de_ev_75' ||
    method === 'fr_degressif';
  const salvage = isTaxZeroSalvage ? 0 : Math.min(cost, Math.max(0, salvageRaw));
  const depBase = Math.max(0, cost - salvage);

  const rows: DepreciationRow[] = [];
  let bv = cost;
  let acc = 0;
  let switchYear: number | null = null;

  // Special Table-Driven Methods (US MACRS GDS & DE 75% E-Auto)
  if (method === 'macrs_gds') {
    const pcts = IRS_MACRS_HY_TABLES[macrsClass] ?? IRS_MACRS_HY_TABLES[5];
    pcts.forEach((pct, idx) => {
      const y = idx + 1;
      const isLast = idx === pcts.length - 1;
      const exp = isLast ? bv : Math.min(bv, cost * (pct / 100));
      const startBv = bv;
      bv = Math.max(0, bv - exp);
      acc += exp;
      const shield = exp * taxRate;
      rows.push({
        year: y,
        monthsActive: y === 1 || isLast ? 6 : 12,
        beginningBookValue: startBv,
        depreciationExpense: exp,
        accumulatedDepreciation: acc,
        endingBookValue: bv,
        taxShield: shield,
        taxShieldPv: shield / Math.pow(1 + wacc, y),
        switchedToLinear: false,
      });
    });
    return { rows, switchYear: null };
  }

  if (method === 'de_ev_75') {
    DE_2026_EV_SCHEDULE_PCT.forEach((pct, idx) => {
      const y = idx + 1;
      const isLast = idx === DE_2026_EV_SCHEDULE_PCT.length - 1;
      const exp = isLast ? bv : Math.min(bv, cost * (pct / 100));
      const startBv = bv;
      bv = Math.max(0, bv - exp);
      acc += exp;
      const shield = exp * taxRate;
      rows.push({
        year: y,
        monthsActive: 12,
        beginningBookValue: startBv,
        depreciationExpense: exp,
        accumulatedDepreciation: acc,
        endingBookValue: bv,
        taxShield: shield,
        taxShieldPv: shield / Math.pow(1 + wacc, y),
        switchedToLinear: false,
      });
    });
    return { rows, switchYear: null };
  }

  // Month-accurate Proration (monatsgenaue AfA / prorata temporis)
  const firstYearMonths = 13 - clamp(Math.round(purchaseMonth), 1, 12); // Jan=12, Jul=6, Dec=1
  const hasStubFinalYear = firstYearMonths < 12;
  const totalCalendarYears = hasStubFinalYear ? life + 1 : life;
  const totalMonths = life * 12;
  let remainingMonths = totalMonths;

  // Determine declining rate if applicable
  const linearAnnualRate = 1 / life;
  let dbRate = linearAnnualRate;
  if (method === 'ddb_200') dbRate = Math.min(1, linearAnnualRate * 2.0);
  else if (method === 'db_150') dbRate = Math.min(1, linearAnnualRate * 1.5);
  else if (method === 'de_degressive_30') {
    // 2026 Investitionsbooster (§ 7 Abs. 2 EStG): max 30% and max 3× linear
    dbRate = Math.min(0.3, linearAnnualRate * 3.0);
  } else if (method === 'fr_degressif') {
    dbRate = Math.min(1, linearAnnualRate * getFrenchDegressifCoefficient(life));
  }

  const isDeclining =
    method === 'ddb_200' ||
    method === 'db_150' ||
    method === 'de_degressive_30' ||
    method === 'fr_degressif';

  const sydDenom = (life * (life + 1)) / 2;
  let switched = false;

  for (let y = 1; y <= totalCalendarYears; y++) {
    const monthsThisYear =
      y === 1
        ? firstYearMonths
        : y === totalCalendarYears && hasStubFinalYear
          ? 12 - firstYearMonths
          : 12;
    const frac = monthsThisYear / 12;
    const startBv = bv;
    const maxAllowed = Math.max(0, bv - salvage);
    let exp = 0;

    if (y === totalCalendarYears || remainingMonths <= monthsThisYear) {
      exp = maxAllowed;
      if (isDeclining && !switched && maxAllowed > 0) {
        switched = true;
        if (switchYear === null) switchYear = y;
      }
    } else if (method === 'straight_line') {
      exp = Math.min(maxAllowed, (depBase / life) * frac);
    } else if (method === 'syd') {
      // Exact continuous SYD proration across partial calendar years
      const startYearPos = (totalMonths - remainingMonths) / 12; // 0-indexed elapsed asset yrs
      const fullIdx = Math.floor(startYearPos); // 0 .. life-1
      const partInCur = Math.min(frac, fullIdx + 1 - startYearPos);
      const partInNext = Math.max(0, frac - partInCur);
      const rateCur = Math.max(0, life - fullIdx) / sydDenom;
      const rateNext = Math.max(0, life - (fullIdx + 1)) / sydDenom;
      exp = Math.min(maxAllowed, depBase * (rateCur * partInCur + rateNext * partInNext));
    } else if (isDeclining) {
      const remYears = remainingMonths / 12;
      const linearOnRem = remYears > 0 ? (maxAllowed / remYears) * frac : maxAllowed;
      const dbCand = bv * dbRate * frac;
      if (switched || linearOnRem >= dbCand) {
        if (!switched) {
          switched = true;
          switchYear = y;
        }
        exp = Math.min(maxAllowed, linearOnRem);
      } else {
        exp = Math.min(maxAllowed, dbCand);
      }
    }

    remainingMonths = Math.max(0, remainingMonths - monthsThisYear);
    bv = Math.max(salvage, bv - exp);
    acc += exp;
    const shield = exp * taxRate;

    rows.push({
      year: y,
      monthsActive: monthsThisYear,
      beginningBookValue: startBv,
      depreciationExpense: exp,
      accumulatedDepreciation: acc,
      endingBookValue: bv,
      taxShield: shield,
      taxShieldPv: shield / Math.pow(1 + wacc, y),
      switchedToLinear: switched && switchYear === y,
    });
  }

  return { rows, switchYear };
}

export function calculateDepreciation(raw: DepreciationInput): DepreciationResult {
  const cost = Math.max(100, Number.isFinite(raw.assetCost) ? raw.assetCost : 50000);
  const salvage = clamp(raw.salvageValue, 0, cost);
  const life = clamp(Math.round(raw.usefulLifeYears), 1, 50);
  const purchaseMonth = clamp(Math.round(raw.purchaseMonth), 1, 12);
  const taxRate = clamp(raw.corporateTaxRatePct, 0, 55) / 100;
  const wacc = clamp(raw.discountRatePct, 0, 25) / 100;
  const macrsClass = raw.macrsClassYears;

  const main = buildSchedule(cost, salvage, life, purchaseMonth, raw.method, taxRate, wacc, macrsClass);
  const sl = buildSchedule(cost, salvage, life, purchaseMonth, 'straight_line', taxRate, wacc, macrsClass);

  const summarize = (m: DepMethod): MethodComparisonRow => {
    const built =
      m === raw.method
        ? main
        : m === 'straight_line'
          ? sl
          : buildSchedule(cost, salvage, life, purchaseMonth, m, taxRate, wacc, macrsClass);
    const totalExp = built.rows.reduce((s, r) => s + r.depreciationExpense, 0);
    const npv = built.rows.reduce((s, r) => s + r.taxShieldPv, 0);
    const first3 = built.rows.slice(0, 3).reduce((s, r) => s + r.depreciationExpense, 0);
    return {
      method: m,
      year1Expense: built.rows[0]?.depreciationExpense ?? 0,
      year1TaxShield: built.rows[0]?.taxShield ?? 0,
      first3YearsExpense: first3,
      totalExpense: totalExp,
      taxShieldNpv: npv,
      switchYear: built.switchYear,
    };
  };

  const regionAcceleratedMethod: DepMethod =
    raw.region === 'DE'
      ? 'de_degressive_30'
      : raw.region === 'FR'
        ? 'fr_degressif'
        : 'macrs_gds';

  const compareMethods: DepMethod[] = ['straight_line', 'ddb_200', 'syd', regionAcceleratedMethod];
  const methodComparisons = compareMethods.map(summarize);

  // Statutory 2026 Report
  // US 2026 OBBBA Sec. 179 + 100% Bonus
  const sec179Reduction = Math.max(0, cost - US_2026_SEC179_PHASEOUT_START);
  const sec179CapAvailable = Math.max(0, US_2026_SEC179_MAX - sec179Reduction);
  const usSec179EligibleDeduction = Math.min(cost, sec179CapAvailable);
  const usBonusYear1Deduction = cost * (US_2026_BONUS_PCT / 100);
  const usImmediateTaxSavings = usBonusYear1Deduction * taxRate;

  // DE 2026 Investitionsbooster, GWG & Sonder-AfA
  const deIsGwgEligible = cost <= DE_2026_GWG_NET_CAP;
  const deIsPoolEligible = cost > 250 && cost <= DE_2026_POOL_MAX;
  const deDegressiveRatePct = Math.min(DE_2026_DEGRESSIVE_MAX_PCT, (100 / life) * 3);
  const deDegBuild = buildSchedule(cost, 0, life, purchaseMonth, 'de_degressive_30', taxRate, wacc, macrsClass);
  const deDegressiveYear1Amount = deDegBuild.rows[0]?.depreciationExpense ?? 0;
  const deEvYear1Amount = cost * 0.75;
  const deSonderAfa40Amount = cost * (DE_2026_SONDER_AFA_PCT / 100);

  // FR 2026 CGI Art. 39 A
  const frCoefficient = getFrenchDegressifCoefficient(life);
  const frDegressifRatePct = Math.min(100, (100 / life) * frCoefficient);
  const frBuild = buildSchedule(cost, 0, life, purchaseMonth, 'fr_degressif', taxRate, wacc, macrsClass);

  // ES 2026 LIS Art. 12 & Pyme 2x
  const esLinearRatePct = 100 / life;
  const esPyme2xYear1Amount = Math.min(cost, cost * Math.min(1, (2 / life)) * ((13 - purchaseMonth) / 12));
  const esPyme2xTaxSavingsYr1 = esPyme2xYear1Amount * taxRate;

  // Units of Production
  const totalCap = Math.max(1, Number.isFinite(raw.totalUnitsCapacity) ? raw.totalUnitsCapacity : 100000);
  const usedYr1 = clamp(raw.unitsUsedYear1, 0, totalCap);
  const depBaseAccounting = Math.max(0, cost - salvage);
  const depPerUnit = depBaseAccounting / totalCap;
  const unitsYr1Exp = depPerUnit * usedYr1;

  const totalDepreciation = main.rows.reduce((s, r) => s + r.depreciationExpense, 0);
  const totalTaxShield = main.rows.reduce((s, r) => s + r.taxShield, 0);
  const taxShieldNpv = main.rows.reduce((s, r) => s + r.taxShieldPv, 0);

  return {
    assetCost: cost,
    salvageValue: salvage,
    depreciableBase: totalDepreciation,
    usefulLifeYears: life,
    activeMethod: raw.method,
    year1Expense: main.rows[0]?.depreciationExpense ?? 0,
    year1TaxShield: main.rows[0]?.taxShield ?? 0,
    totalDepreciation,
    totalTaxShield,
    taxShieldNpv,
    endingBookValue: main.rows[main.rows.length - 1]?.endingBookValue ?? cost,
    switchYear: main.switchYear,
    schedule: main.rows,
    straightLineSchedule: sl.rows,
    methodComparisons,
    statutory: {
      region: raw.region,
      usSec179EligibleDeduction,
      usBonusYear1Deduction,
      usImmediateTaxSavings,
      deIsGwgEligible,
      deIsPoolEligible,
      deDegressiveRatePct,
      deDegressiveYear1Amount,
      deEvYear1Amount,
      deSonderAfa40Amount,
      frCoefficient,
      frDegressifRatePct,
      frSwitchYear: frBuild.switchYear,
      esLinearRatePct,
      esPyme2xYear1Amount,
      esPyme2xTaxSavingsYr1,
    },
    units: {
      depreciationPerUnit: depPerUnit,
      year1Expense: unitsYr1Exp,
      year1TaxShield: unitsYr1Exp * taxRate,
      pctCapacityUsedYr1: (usedYr1 / totalCap) * 100,
      remainingUnitsAfterYr1: Math.max(0, totalCap - usedYr1),
      endingBookValueYr1: Math.max(salvage, cost - unitsYr1Exp),
    },
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportDepreciationCsv(rows: DepreciationRow[], headers: string[]): string {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.year,
        r.monthsActive,
        r.beginningBookValue.toFixed(2),
        r.depreciationExpense.toFixed(2),
        r.accumulatedDepreciation.toFixed(2),
        r.endingBookValue.toFixed(2),
        r.taxShield.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
