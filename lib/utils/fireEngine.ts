// ═══════════════════════════════════════════════════════
// EARLY RETIREMENT (FIRE) ENGINE — 2026 MULTI-REGION
// ═══════════════════════════════════════════════════════
// Pure TypeScript financial math module — zero DOM/React deps.
// Covers:
//   1. Exact monthly real-return FIRE countdown & savings-rate curve
//   2. 5 FIRE Archetypes (Lean, Regular, Fat, Coast FIRE, Barista FIRE)
//   3. 2026 Regional Tax & Healthcare Guardrails:
//      - US: IRS Rev. Proc. 2025-32 0% LTCG ($98,900 MFJ / $49,450 Single / $66,200 HoH) + 5-yr Roth Ladder
//      - FR: 2026 PASS 48,060 € & Taxe PUMA / CSM 6.5% (earned < 9,612 €, capital > 24,030 €)
//      - DE: 2026 Minijob 603 €/mo (Midijob > 7,236 €/yr), GKV BBG 69,750 €/yr, 18.4625% Equity ETF tax
//      - ES: 2026 Base del ahorro progressive brackets (19% / 21% / 23% / 27% / 30%)
//   4. 45-Year Early-Retirement Survival & SWR Sensitivity (3.0%–4.5% + Year-1 -20% SORR crash)
//   5. RFC-4180 CSV Exporter
// ═══════════════════════════════════════════════════════

export type RegionCode = 'US' | 'DE' | 'FR' | 'ES';
export type FireMode = 'countdown' | 'archetypes' | 'bridge' | 'longevity';
export type UsFilingStatus = 'married' | 'single' | 'hoh';

export interface FireInput {
  region: RegionCode;
  currency: 'USD' | 'EUR';
  currentAge: number;
  statutoryAge: number;
  lifeExpectancy: number;
  annualNetIncome: number;
  annualExpenses: number;
  currentPortfolio: number;
  expectedNominalReturnPct: number;
  inflationRatePct: number;
  swrPct: number;
  withdrawalTaxRatePct: number;
  baristaAnnualIncome: number;
  expectedPublicPensionAnnual: number;
  usFilingStatus: UsFilingStatus;
}

export interface RegionalFirePreset {
  region: RegionCode;
  label: string;
  currency: 'USD' | 'EUR';
  input: FireInput;
}

// Verified 2026 Regulatory Constants
export const US_2026_LTCG_ZERO_LIMIT: Record<UsFilingStatus, number> = {
  married: 98900,
  single: 49450,
  hoh: 66200,
};

export const FR_2026_PASS = 48060;
export const FR_2026_PUMA_EARNED_THRESHOLD = 9612; // 20% of PASS
export const FR_2026_PUMA_CAPITAL_ABATEMENT = 24030; // 50% of PASS
export const FR_2026_PUMA_CAPITAL_CAP = 384480; // 8 × PASS
export const FR_2026_PUMA_RATE = 0.065;

export const DE_2026_MINIJOB_MONTHLY = 603;
export const DE_2026_MIDIJOB_ANNUAL_MIN = 7237; // 603.01 €/mo × 12
export const DE_2026_GKV_BBG_ANNUAL = 69750; // 5,812.50 €/mo × 12
export const DE_2026_EQUITY_ETF_EFFECTIVE_TAX_PCT = 18.4625; // 26.375% × 0.70

export const REGIONAL_FIRE_PRESETS: Record<RegionCode, RegionalFirePreset> = {
  US: {
    region: 'US',
    label: 'US (USD)',
    currency: 'USD',
    input: {
      region: 'US',
      currency: 'USD',
      currentAge: 32,
      statutoryAge: 67,
      lifeExpectancy: 92,
      annualNetIncome: 110000,
      annualExpenses: 55000,
      currentPortfolio: 150000,
      expectedNominalReturnPct: 8.0,
      inflationRatePct: 2.5,
      swrPct: 4.0,
      withdrawalTaxRatePct: 5.0,
      baristaAnnualIncome: 20000,
      expectedPublicPensionAnnual: 24000,
      usFilingStatus: 'married',
    },
  },
  FR: {
    region: 'FR',
    label: 'France (EUR)',
    currency: 'EUR',
    input: {
      region: 'FR',
      currency: 'EUR',
      currentAge: 32,
      statutoryAge: 64,
      lifeExpectancy: 92,
      annualNetIncome: 60000,
      annualExpenses: 30000,
      currentPortfolio: 90000,
      expectedNominalReturnPct: 7.0,
      inflationRatePct: 2.0,
      swrPct: 3.5,
      withdrawalTaxRatePct: 12.0,
      baristaAnnualIncome: 10000, // Clears 2026 9,612 € Taxe PUMA earned threshold
      expectedPublicPensionAnnual: 16800,
      usFilingStatus: 'married',
    },
  },
  DE: {
    region: 'DE',
    label: 'Deutschland (EUR)',
    currency: 'EUR',
    input: {
      region: 'DE',
      currency: 'EUR',
      currentAge: 32,
      statutoryAge: 67,
      lifeExpectancy: 92,
      annualNetIncome: 64000,
      annualExpenses: 32000,
      currentPortfolio: 100000,
      expectedNominalReturnPct: 7.0,
      inflationRatePct: 2.0,
      swrPct: 3.5,
      withdrawalTaxRatePct: 11.0,
      baristaAnnualIncome: 12000, // Clears 2026 7,236 € Minijob cap → statutory GKV Midijob
      expectedPublicPensionAnnual: 18000,
      usFilingStatus: 'married',
    },
  },
  ES: {
    region: 'ES',
    label: 'España (EUR)',
    currency: 'EUR',
    input: {
      region: 'ES',
      currency: 'EUR',
      currentAge: 32,
      statutoryAge: 67,
      lifeExpectancy: 92,
      annualNetIncome: 50000,
      annualExpenses: 25000,
      currentPortfolio: 70000,
      expectedNominalReturnPct: 7.0,
      inflationRatePct: 2.0,
      swrPct: 3.5,
      withdrawalTaxRatePct: 12.0,
      baristaAnnualIncome: 10000,
      expectedPublicPensionAnnual: 15600,
      usFilingStatus: 'married',
    },
  },
};

export function localeToFireRegion(locale: string): RegionCode {
  if (locale === 'fr') return 'FR';
  if (locale === 'de') return 'DE';
  if (locale === 'es') return 'ES';
  return 'US';
}

export interface FireArchetypeRow {
  id: 'lean' | 'regular' | 'fat' | 'coast' | 'barista';
  annualSpending: number;
  targetNumber: number;
  yearsToReach: number | null; // null if unreachable within 65 yrs
  targetAge: number | null;
  progressPct: number;
  yearsDeltaVsRegular: number | null;
}

export interface SavingsRatePoint {
  savingsRatePct: number;
  annualExpenses: number;
  annualSavings: number;
  fireNumber: number;
  yearsFromCurrent: number | null;
  yearsFromZero: number | null;
}

export interface SwrSensitivityRow {
  swrPct: number;
  multiplier: number;
  fireNumber: number;
  yearsToFire: number | null;
  fireAge: number | null;
  baseEndingRealAtLifeExp: number;
  sorrEndingRealAtLifeExp: number;
  sorrDepletionAge: number | null; // null = survived to lifeExpectancy
  sorrSurvives: boolean;
}

export interface StressScenarioRow {
  id: 'base' | 'sorr_crash' | 'high_inflation' | 'pension_boost';
  endingRealBalance: number;
  depletionAge: number | null;
  survives: boolean;
  yearsFunded: number;
}

export interface YearlyFireRow {
  yearIndex: number;
  age: number;
  phase: 'accumulation' | 'fire_bridge' | 'statutory_retirement';
  startReal: number;
  contributionOrWithdrawalReal: number;
  publicPensionReal: number;
  realGrowth: number;
  endReal: number;
  endNominal: number;
  fireNumberReal: number;
  coastNumberReal: number;
}

export interface RegionalGuardrailReport {
  region: RegionCode;
  bridgeYearsToStatutory: number;
  bridgeCapitalNeeded: number;
  // US specific
  usLtcgZeroLimit: number;
  usLtcgZeroHeadroom: number;
  usFitsZeroLtcg: boolean;
  usFiveYearRothLadderFund: number;
  usBridgeYearsBefore595: number;
  // FR specific
  frPumaFullFireCsmAnnual: number;
  frPumaBaristaCsmAnnual: number;
  frPumaSavingsWithBarista: number;
  frPumaTriggeredFullFire: boolean;
  frBaristaClearsPuma: boolean;
  // DE specific
  deVoluntaryGkvAnnualEst: number;
  deBaristaClearsMidijob: boolean;
  deEquityEtfTaxPct: number;
  // ES specific
  esBaseAhorroAnnualTax: number;
  esBaseAhorroEffectiveRatePct: number;
}

export interface FireResult {
  // Core numbers
  realAnnualReturnPct: number;
  annualSavings: number;
  monthlySavings: number;
  savingsRatePct: number;
  fireMultiplier: number;
  netPreTaxFireNumber: number;
  grossAnnualWithdrawal: number;
  fireNumber: number;
  taxGrossUpAmount: number;
  progressPct: number;
  yearsToFire: number | null;
  fireAge: number | null;
  alreadyReachedFire: boolean;
  cannotSave: boolean;
  // Coast FIRE metrics
  coastNumberToday: number;
  alreadyReachedCoast: boolean;
  yearsToCoast: number | null;
  coastAge: number | null;
  // Accelerators
  yearsSavedPlus5PctSr: number | null;
  yearsSavedPlus10PctSr: number | null;
  yearsSavedCutExpenses10Pct: number | null;
  // Detailed analytical structures
  archetypes: FireArchetypeRow[];
  savingsRateCurve: SavingsRatePoint[];
  swrSensitivity: SwrSensitivityRow[];
  stressScenarios: StressScenarioRow[];
  guardrails: RegionalGuardrailReport;
  schedule: YearlyFireRow[];
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

function solveMonthsToTarget(
  startPortfolio: number,
  monthlySavings: number,
  targetAmount: number,
  realMonthlyRate: number,
  maxYears = 65
): { reachable: boolean; months: number; years: number } {
  if (targetAmount <= 0 || startPortfolio >= targetAmount) {
    return { reachable: true, months: 0, years: 0 };
  }
  const maxMonths = maxYears * 12;
  let bal = startPortfolio;
  for (let m = 1; m <= maxMonths; m++) {
    const prev = bal;
    bal = bal * (1 + realMonthlyRate) + monthlySavings;
    if (bal >= targetAmount) {
      const denom = bal - prev;
      const frac = denom > 0 ? clamp((targetAmount - prev) / denom, 0, 1) : 1;
      const exactMonths = m - 1 + frac;
      return { reachable: true, months: exactMonths, years: exactMonths / 12 };
    }
    if (bal < 0 && monthlySavings <= 0) {
      return { reachable: false, months: maxMonths, years: Infinity };
    }
  }
  return { reachable: false, months: maxMonths, years: Infinity };
}

function solveYearsToCoast(
  startPortfolio: number,
  monthlySavings: number,
  fireNumber: number,
  realAnnualReturn: number,
  realMonthlyRate: number,
  currentAge: number,
  statutoryAge: number
): { reachable: boolean; years: number; coastToday: number } {
  const totalCoastHorizon = Math.max(0, statutoryAge - currentAge);
  const coastToday =
    realAnnualReturn > -0.95 && totalCoastHorizon > 0
      ? fireNumber / Math.pow(1 + realAnnualReturn, totalCoastHorizon)
      : fireNumber;

  if (startPortfolio >= coastToday) {
    return { reachable: true, years: 0, coastToday };
  }

  const maxMonths = Math.max(0, Math.round(totalCoastHorizon * 12));
  let bal = startPortfolio;
  for (let m = 1; m <= maxMonths; m++) {
    bal = bal * (1 + realMonthlyRate) + monthlySavings;
    const remYears = Math.max(0, totalCoastHorizon - m / 12);
    const neededAtMonth =
      realAnnualReturn > -0.95
        ? fireNumber / Math.pow(1 + realAnnualReturn, remYears)
        : fireNumber;
    if (bal >= neededAtMonth) {
      return { reachable: true, years: m / 12, coastToday };
    }
  }
  return { reachable: false, years: Infinity, coastToday };
}

function simulateDrawdown(
  startBalanceReal: number,
  startAge: number,
  lifeExpectancy: number,
  statutoryAge: number,
  grossAnnualWithdrawalReal: number,
  realAnnualReturn: number,
  includePension: boolean,
  publicPensionReal: number,
  sorrCrash: boolean
): { endingReal: number; depletionAge: number | null; yearsFunded: number } {
  const horizonYears = Math.max(1, Math.round(lifeExpectancy - startAge));
  let bal = startBalanceReal;
  for (let y = 1; y <= horizonYears; y++) {
    const ageNow = startAge + y;
    const pension = includePension && ageNow >= statutoryAge ? publicPensionReal : 0;
    const netDraw = Math.max(0, grossAnnualWithdrawalReal - pension);
    // Start-of-year withdrawal convention (conservative for early retirees)
    bal -= netDraw;
    if (bal <= 0) {
      return {
        endingReal: 0,
        depletionAge: Math.round((startAge + y - 1) * 10) / 10,
        yearsFunded: y - 1,
      };
    }
    let annualRate = realAnnualReturn;
    if (sorrCrash) {
      if (y === 1) annualRate = -0.20;
      else if (y === 2) annualRate = -0.10;
    }
    bal *= 1 + annualRate;
    if (bal <= 0) {
      return {
        endingReal: 0,
        depletionAge: Math.round((startAge + y) * 10) / 10,
        yearsFunded: y,
      };
    }
  }
  return {
    endingReal: bal,
    depletionAge: null,
    yearsFunded: horizonYears,
  };
}

export function calculateSpainBaseAhorroTax(taxableGain: number): number {
  const g = Math.max(0, taxableGain);
  let tax = 0;
  let rem = g;
  const tiers: Array<[number, number]> = [
    [6000, 0.19],
    [44000, 0.21], // 6,000 -> 50,000
    [150000, 0.23], // 50,000 -> 200,000
    [100000, 0.27], // 200,000 -> 300,000
    [Infinity, 0.30], // > 300,000 (verified 2026)
  ];
  for (const [width, rate] of tiers) {
    if (rem <= 0) break;
    const slice = Math.min(rem, width);
    tax += slice * rate;
    rem -= slice;
  }
  return tax;
}

export function calculateFrancePumaCsm(
  earnedIncome: number,
  capitalIncome: number
): number {
  const earned = Math.max(0, earnedIncome);
  const capital = Math.max(0, capitalIncome);
  if (earned >= FR_2026_PUMA_EARNED_THRESHOLD) return 0;
  if (capital <= FR_2026_PUMA_CAPITAL_ABATEMENT) return 0;
  const taxableBase =
    Math.min(capital, FR_2026_PUMA_CAPITAL_CAP) - FR_2026_PUMA_CAPITAL_ABATEMENT;
  const taper = 1 - earned / FR_2026_PUMA_EARNED_THRESHOLD;
  return Math.max(0, FR_2026_PUMA_RATE * taxableBase * taper);
}

export function calculateFire(rawInput: FireInput): FireResult {
  const currentAge = clamp(rawInput.currentAge, 18, 75);
  const statutoryAge = clamp(rawInput.statutoryAge, Math.max(currentAge + 1, 55), 75);
  const lifeExpectancy = clamp(rawInput.lifeExpectancy, Math.max(statutoryAge + 5, 70), 105);
  const annualNetIncome = Math.max(0, Number.isFinite(rawInput.annualNetIncome) ? rawInput.annualNetIncome : 0);
  const annualExpenses = Math.max(1000, Number.isFinite(rawInput.annualExpenses) ? rawInput.annualExpenses : 1000);
  const currentPortfolio = Math.max(0, Number.isFinite(rawInput.currentPortfolio) ? rawInput.currentPortfolio : 0);
  const expectedNominalReturnPct = clamp(rawInput.expectedNominalReturnPct, 0, 20);
  const inflationRatePct = clamp(rawInput.inflationRatePct, 0, 12);
  const swrPct = clamp(rawInput.swrPct, 1.5, 8.0);
  const withdrawalTaxRatePct = clamp(rawInput.withdrawalTaxRatePct, 0, 45);
  const baristaAnnualIncome = Math.max(0, Number.isFinite(rawInput.baristaAnnualIncome) ? rawInput.baristaAnnualIncome : 0);
  const expectedPublicPensionAnnual = Math.max(
    0,
    Number.isFinite(rawInput.expectedPublicPensionAnnual) ? rawInput.expectedPublicPensionAnnual : 0
  );

  // Exact Fisher real return
  const nom = expectedNominalReturnPct / 100;
  const inf = inflationRatePct / 100;
  const realAnnualReturn = (1 + nom) / (1 + inf) - 1;
  const realAnnualReturnPct = realAnnualReturn * 100;
  const realMonthlyRate = Math.pow(1 + realAnnualReturn, 1 / 12) - 1;

  const annualSavings = Math.max(0, annualNetIncome - annualExpenses);
  const monthlySavings = annualSavings / 12;
  const savingsRatePct =
    annualNetIncome > 0 ? clamp((annualSavings / annualNetIncome) * 100, 0, 100) : 0;
  const cannotSave = annualNetIncome <= annualExpenses;

  const taxFactor = 1 - withdrawalTaxRatePct / 100;
  const swr = swrPct / 100;
  const fireMultiplier = 1 / swr;
  const grossAnnualWithdrawal = annualExpenses / taxFactor;
  const netPreTaxFireNumber = annualExpenses * fireMultiplier;
  const fireNumber = grossAnnualWithdrawal * fireMultiplier;
  const taxGrossUpAmount = Math.max(0, fireNumber - netPreTaxFireNumber);
  const progressPct = fireNumber > 0 ? clamp((currentPortfolio / fireNumber) * 100, 0, 100) : 100;
  const alreadyReachedFire = currentPortfolio >= fireNumber;

  const mainSolve = solveMonthsToTarget(
    currentPortfolio,
    monthlySavings,
    fireNumber,
    realMonthlyRate
  );
  const yearsToFire = mainSolve.reachable ? mainSolve.years : null;
  const fireAge = yearsToFire !== null ? currentAge + yearsToFire : null;

  // Coast FIRE
  const coastSolve = solveYearsToCoast(
    currentPortfolio,
    monthlySavings,
    fireNumber,
    realAnnualReturn,
    realMonthlyRate,
    currentAge,
    statutoryAge
  );
  const coastNumberToday = coastSolve.coastToday;
  const alreadyReachedCoast = currentPortfolio >= coastNumberToday;
  const yearsToCoast = coastSolve.reachable ? coastSolve.years : null;
  const coastAge = yearsToCoast !== null ? currentAge + yearsToCoast : null;

  // Accelerators (+5% SR, +10% SR, -10% expenses)
  const calcYearsAtSr = (targetSrPct: number): number | null => {
    if (annualNetIncome <= 0) return null;
    const sr = clamp(targetSrPct, 0, 95) / 100;
    const exp = Math.max(1000, annualNetIncome * (1 - sr));
    const savMo = (annualNetIncome * sr) / 12;
    const target = (exp / taxFactor) * fireMultiplier;
    const s = solveMonthsToTarget(currentPortfolio, savMo, target, realMonthlyRate);
    return s.reachable ? s.years : null;
  };

  let yearsSavedPlus5PctSr: number | null = null;
  let yearsSavedPlus10PctSr: number | null = null;
  let yearsSavedCutExpenses10Pct: number | null = null;

  if (yearsToFire !== null && yearsToFire > 0 && annualNetIncome > 0) {
    const y5 = calcYearsAtSr(savingsRatePct + 5);
    if (y5 !== null) yearsSavedPlus5PctSr = Math.max(0, yearsToFire - y5);
    const y10 = calcYearsAtSr(savingsRatePct + 10);
    if (y10 !== null) yearsSavedPlus10PctSr = Math.max(0, yearsToFire - y10);

    const cutExp = annualExpenses * 0.9;
    const cutSavMo = Math.max(0, annualNetIncome - cutExp) / 12;
    const cutTarget = (cutExp / taxFactor) * fireMultiplier;
    const sCut = solveMonthsToTarget(currentPortfolio, cutSavMo, cutTarget, realMonthlyRate);
    if (sCut.reachable) yearsSavedCutExpenses10Pct = Math.max(0, yearsToFire - sCut.years);
  }

  // 5 FIRE Archetypes
  const leanExp = annualExpenses * 0.75;
  const leanTarget = (leanExp / taxFactor) * fireMultiplier;
  const leanSolve = solveMonthsToTarget(currentPortfolio, monthlySavings, leanTarget, realMonthlyRate);

  const fatExp = annualExpenses * 1.5;
  const fatTarget = (fatExp / taxFactor) * fireMultiplier;
  const fatSolve = solveMonthsToTarget(currentPortfolio, monthlySavings, fatTarget, realMonthlyRate);

  const baristaNetExp = Math.max(0, annualExpenses - baristaAnnualIncome);
  const baristaTarget = (baristaNetExp / taxFactor) * fireMultiplier;
  const baristaSolve = solveMonthsToTarget(currentPortfolio, monthlySavings, baristaTarget, realMonthlyRate);

  const archetypes: FireArchetypeRow[] = [
    {
      id: 'lean',
      annualSpending: leanExp,
      targetNumber: leanTarget,
      yearsToReach: leanSolve.reachable ? leanSolve.years : null,
      targetAge: leanSolve.reachable ? currentAge + leanSolve.years : null,
      progressPct: leanTarget > 0 ? clamp((currentPortfolio / leanTarget) * 100, 0, 100) : 100,
      yearsDeltaVsRegular:
        leanSolve.reachable && yearsToFire !== null ? leanSolve.years - yearsToFire : null,
    },
    {
      id: 'regular',
      annualSpending: annualExpenses,
      targetNumber: fireNumber,
      yearsToReach: yearsToFire,
      targetAge: fireAge,
      progressPct,
      yearsDeltaVsRegular: 0,
    },
    {
      id: 'fat',
      annualSpending: fatExp,
      targetNumber: fatTarget,
      yearsToReach: fatSolve.reachable ? fatSolve.years : null,
      targetAge: fatSolve.reachable ? currentAge + fatSolve.years : null,
      progressPct: fatTarget > 0 ? clamp((currentPortfolio / fatTarget) * 100, 0, 100) : 100,
      yearsDeltaVsRegular:
        fatSolve.reachable && yearsToFire !== null ? fatSolve.years - yearsToFire : null,
    },
    {
      id: 'coast',
      annualSpending: annualExpenses,
      targetNumber: coastNumberToday,
      yearsToReach: yearsToCoast,
      targetAge: coastAge,
      progressPct:
        coastNumberToday > 0 ? clamp((currentPortfolio / coastNumberToday) * 100, 0, 100) : 100,
      yearsDeltaVsRegular:
        yearsToCoast !== null && yearsToFire !== null ? yearsToCoast - yearsToFire : null,
    },
    {
      id: 'barista',
      annualSpending: baristaNetExp,
      targetNumber: baristaTarget,
      yearsToReach: baristaSolve.reachable ? baristaSolve.years : null,
      targetAge: baristaSolve.reachable ? currentAge + baristaSolve.years : null,
      progressPct:
        baristaTarget > 0 ? clamp((currentPortfolio / baristaTarget) * 100, 0, 100) : 100,
      yearsDeltaVsRegular:
        baristaSolve.reachable && yearsToFire !== null ? baristaSolve.years - yearsToFire : null,
    },
  ];

  // Savings Rate Sensitivity Curve (10% -> 75%)
  const srTicks = [10, 15, 20, 25, 30, 35, 40, 50, 60, 65, 70, 75];
  const baseIncomeForCurve = annualNetIncome > 0 ? annualNetIncome : annualExpenses * 2;
  const savingsRateCurve: SavingsRatePoint[] = srTicks.map((sr) => {
    const exp = baseIncomeForCurve * (1 - sr / 100);
    const sav = baseIncomeForCurve * (sr / 100);
    const target = (exp / taxFactor) * fireMultiplier;
    const sCur = solveMonthsToTarget(currentPortfolio, sav / 12, target, realMonthlyRate);
    const sZero = solveMonthsToTarget(0, sav / 12, target, realMonthlyRate);
    return {
      savingsRatePct: sr,
      annualExpenses: exp,
      annualSavings: sav,
      fireNumber: target,
      yearsFromCurrent: sCur.reachable ? sCur.years : null,
      yearsFromZero: sZero.reachable ? sZero.years : null,
    };
  });

  // 4-Tier SWR Sensitivity & Longevity (3.0%, 3.5%, 4.0%, 4.5%)
  const swrTiers = [3.0, 3.5, 4.0, 4.5];
  const swrSensitivity: SwrSensitivityRow[] = swrTiers.map((tierSwr) => {
    const mult = 100 / tierSwr;
    const tierTarget = grossAnnualWithdrawal * mult;
    const solveTier = solveMonthsToTarget(currentPortfolio, monthlySavings, tierTarget, realMonthlyRate);
    const tierYears = solveTier.reachable ? solveTier.years : null;
    const tierAge = tierYears !== null ? currentAge + tierYears : null;
    const simStartAge = tierAge !== null ? Math.min(tierAge, lifeExpectancy - 10) : Math.min(statutoryAge, lifeExpectancy - 10);

    const baseSim = simulateDrawdown(
      tierTarget,
      simStartAge,
      lifeExpectancy,
      statutoryAge,
      grossAnnualWithdrawal,
      realAnnualReturn,
      false,
      0,
      false
    );
    const sorrSim = simulateDrawdown(
      tierTarget,
      simStartAge,
      lifeExpectancy,
      statutoryAge,
      grossAnnualWithdrawal,
      realAnnualReturn,
      false,
      0,
      true
    );

    return {
      swrPct: tierSwr,
      multiplier: mult,
      fireNumber: tierTarget,
      yearsToFire: tierYears,
      fireAge: tierAge,
      baseEndingRealAtLifeExp: baseSim.endingReal,
      sorrEndingRealAtLifeExp: sorrSim.endingReal,
      sorrDepletionAge: sorrSim.depletionAge,
      sorrSurvives: sorrSim.depletionAge === null,
    };
  });

  // 4 Stress Scenarios at User's Selected SWR
  const drawdownStartAge =
    fireAge !== null ? Math.min(fireAge, lifeExpectancy - 10) : Math.min(statutoryAge, lifeExpectancy - 10);
  const stressBase = simulateDrawdown(
    fireNumber,
    drawdownStartAge,
    lifeExpectancy,
    statutoryAge,
    grossAnnualWithdrawal,
    realAnnualReturn,
    false,
    0,
    false
  );
  const stressSorr = simulateDrawdown(
    fireNumber,
    drawdownStartAge,
    lifeExpectancy,
    statutoryAge,
    grossAnnualWithdrawal,
    realAnnualReturn,
    false,
    0,
    true
  );
  const highInfRealReturn = (1 + nom) / (1 + inf + 0.01) - 1;
  const stressHighInf = simulateDrawdown(
    fireNumber,
    drawdownStartAge,
    lifeExpectancy,
    statutoryAge,
    grossAnnualWithdrawal,
    highInfRealReturn,
    false,
    0,
    false
  );
  const stressPension = simulateDrawdown(
    fireNumber,
    drawdownStartAge,
    lifeExpectancy,
    statutoryAge,
    grossAnnualWithdrawal,
    realAnnualReturn,
    true,
    expectedPublicPensionAnnual,
    true // SORR crash WITH statutory pension cushion!
  );

  const stressScenarios: StressScenarioRow[] = [
    {
      id: 'base',
      endingRealBalance: stressBase.endingReal,
      depletionAge: stressBase.depletionAge,
      survives: stressBase.depletionAge === null,
      yearsFunded: stressBase.yearsFunded,
    },
    {
      id: 'sorr_crash',
      endingRealBalance: stressSorr.endingReal,
      depletionAge: stressSorr.depletionAge,
      survives: stressSorr.depletionAge === null,
      yearsFunded: stressSorr.yearsFunded,
    },
    {
      id: 'high_inflation',
      endingRealBalance: stressHighInf.endingReal,
      depletionAge: stressHighInf.depletionAge,
      survives: stressHighInf.depletionAge === null,
      yearsFunded: stressHighInf.yearsFunded,
    },
    {
      id: 'pension_boost',
      endingRealBalance: stressPension.endingReal,
      depletionAge: stressPension.depletionAge,
      survives: stressPension.depletionAge === null,
      yearsFunded: stressPension.yearsFunded,
    },
  ];

  // Mode 3: 2026 Regional Guardrails & Early-Access Bridge
  const effectiveFireAge = fireAge ?? statutoryAge;
  const bridgeYearsToStatutory = Math.max(0, statutoryAge - effectiveFireAge);
  const bridgeCapitalNeeded = bridgeYearsToStatutory * annualExpenses;

  // US
  const usLtcgZeroLimit = US_2026_LTCG_ZERO_LIMIT[rawInput.usFilingStatus] ?? 98900;
  const usLtcgZeroHeadroom = Math.max(0, usLtcgZeroLimit - grossAnnualWithdrawal);
  const usFitsZeroLtcg = grossAnnualWithdrawal <= usLtcgZeroLimit;
  const usFiveYearRothLadderFund = annualExpenses * 5;
  const usBridgeYearsBefore595 = Math.max(0, 59.5 - effectiveFireAge);

  // FR (Taxe PUMA / CSM 2026 — assessed on capital gains/dividends; full withdrawal worst-case)
  const frPumaFullFireCsmAnnual = calculateFrancePumaCsm(0, grossAnnualWithdrawal);
  const frPumaBaristaCsmAnnual = calculateFrancePumaCsm(
    baristaAnnualIncome,
    Math.max(0, grossAnnualWithdrawal - baristaAnnualIncome)
  );
  const frPumaSavingsWithBarista = Math.max(
    0,
    frPumaFullFireCsmAnnual - frPumaBaristaCsmAnnual
  );

  // DE (Voluntary GKV estimate ~18% of capital income, floored at ~3,000 €/yr min base and capped at 2026 BBG 69,750 €/yr)
  const deGkvAssessable = clamp(grossAnnualWithdrawal, 16500, DE_2026_GKV_BBG_ANNUAL);
  const deVoluntaryGkvAnnualEst = deGkvAssessable * 0.18;
  const deBaristaClearsMidijob = baristaAnnualIncome >= DE_2026_MIDIJOB_ANNUAL_MIN;

  // ES (2026 Base del ahorro applied to estimated 60% capital gain share of withdrawals)
  const esEstimatedTaxableGain = grossAnnualWithdrawal * 0.6;
  const esBaseAhorroAnnualTax = calculateSpainBaseAhorroTax(esEstimatedTaxableGain);
  const esBaseAhorroEffectiveRatePct =
    grossAnnualWithdrawal > 0 ? (esBaseAhorroAnnualTax / grossAnnualWithdrawal) * 100 : 0;

  const guardrails: RegionalGuardrailReport = {
    region: rawInput.region,
    bridgeYearsToStatutory,
    bridgeCapitalNeeded,
    usLtcgZeroLimit,
    usLtcgZeroHeadroom,
    usFitsZeroLtcg,
    usFiveYearRothLadderFund,
    usBridgeYearsBefore595,
    frPumaFullFireCsmAnnual,
    frPumaBaristaCsmAnnual,
    frPumaSavingsWithBarista,
    frPumaTriggeredFullFire: frPumaFullFireCsmAnnual > 0,
    frBaristaClearsPuma: baristaAnnualIncome >= FR_2026_PUMA_EARNED_THRESHOLD,
    deVoluntaryGkvAnnualEst,
    deBaristaClearsMidijob,
    deEquityEtfTaxPct: DE_2026_EQUITY_ETF_EFFECTIVE_TAX_PCT,
    esBaseAhorroAnnualTax,
    esBaseAhorroEffectiveRatePct,
  };

  // Full Yearly Lifecycle Schedule (currentAge -> lifeExpectancy)
  const schedule: YearlyFireRow[] = [];
  const totalYears = Math.max(1, Math.round(lifeExpectancy - currentAge));
  let balReal = currentPortfolio;
  let retired = alreadyReachedFire;

  for (let y = 0; y <= totalYears; y++) {
    const age = currentAge + y;
    const infFactor = Math.pow(1 + inf, y);
    const remCoastYears = Math.max(0, statutoryAge - age);
    const coastAtAge =
      realAnnualReturn > -0.95
        ? fireNumber / Math.pow(1 + realAnnualReturn, remCoastYears)
        : fireNumber;

    if (y === 0) {
      schedule.push({
        yearIndex: 0,
        age,
        phase: retired
          ? age >= statutoryAge
            ? 'statutory_retirement'
            : 'fire_bridge'
          : 'accumulation',
        startReal: balReal,
        contributionOrWithdrawalReal: 0,
        publicPensionReal: 0,
        realGrowth: 0,
        endReal: balReal,
        endNominal: balReal,
        fireNumberReal: fireNumber,
        coastNumberReal: coastAtAge,
      });
      continue;
    }

    const startReal = balReal;
    let flowReal = 0;
    let pensionReal = 0;
    let phase: YearlyFireRow['phase'] = 'accumulation';

    if (!retired) {
      // Monthly compounding inside accumulation year to match exact solver
      let mBal = balReal;
      for (let m = 0; m < 12; m++) {
        mBal = mBal * (1 + realMonthlyRate) + monthlySavings;
      }
      flowReal = annualSavings;
      balReal = mBal;
      if (balReal >= fireNumber) {
        retired = true;
      }
      phase = 'accumulation';
    } else {
      phase = age >= statutoryAge ? 'statutory_retirement' : 'fire_bridge';
      pensionReal = age >= statutoryAge ? expectedPublicPensionAnnual : 0;
      const netDraw = Math.max(0, grossAnnualWithdrawal - pensionReal);
      flowReal = -netDraw;
      balReal = Math.max(0, (balReal - netDraw) * (1 + realAnnualReturn));
    }

    const realGrowth = balReal - startReal - flowReal;
    schedule.push({
      yearIndex: y,
      age,
      phase,
      startReal,
      contributionOrWithdrawalReal: flowReal,
      publicPensionReal: pensionReal,
      realGrowth,
      endReal: balReal,
      endNominal: balReal * infFactor,
      fireNumberReal: fireNumber,
      coastNumberReal: coastAtAge,
    });
  }

  return {
    realAnnualReturnPct,
    annualSavings,
    monthlySavings,
    savingsRatePct,
    fireMultiplier,
    netPreTaxFireNumber,
    grossAnnualWithdrawal,
    fireNumber,
    taxGrossUpAmount,
    progressPct,
    yearsToFire,
    fireAge,
    alreadyReachedFire,
    cannotSave,
    coastNumberToday,
    alreadyReachedCoast,
    yearsToCoast,
    coastAge,
    yearsSavedPlus5PctSr,
    yearsSavedPlus10PctSr,
    yearsSavedCutExpenses10Pct,
    archetypes,
    savingsRateCurve,
    swrSensitivity,
    stressScenarios,
    guardrails,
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

export function exportFireScheduleCsv(
  rows: YearlyFireRow[],
  headers: string[]
): string {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.yearIndex,
        r.age,
        r.phase,
        r.startReal.toFixed(2),
        r.contributionOrWithdrawalReal.toFixed(2),
        r.publicPensionReal.toFixed(2),
        r.realGrowth.toFixed(2),
        r.endReal.toFixed(2),
        r.endNominal.toFixed(2),
        r.fireNumberReal.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
