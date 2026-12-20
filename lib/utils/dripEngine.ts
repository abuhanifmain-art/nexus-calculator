export type PayoutFrequency = 'monthly' | 'quarterly' | 'semiannually' | 'annually';
export type ContributionFrequency = 'monthly' | 'quarterly' | 'annually';

export interface DripInput {
  startingInvestment: number;
  sharePrice: number;
  dividendYieldPct: number;
  dividendGrowthPct: number;
  priceAppreciationPct: number;
  payoutFrequency: PayoutFrequency;
  periodicContribution: number;
  contributionFrequency: ContributionFrequency;
  years: number;
  dividendTaxRatePct: number;
}

export interface DripYearRow {
  year: number;
  sharePrice: number;
  dividendPerShare: number;
  sharesDrip: number;
  sharesNoDrip: number;
  extraSharesFromDrip: number;
  totalContributed: number;
  annualDividendDripGross: number;
  annualDividendDripNet: number;
  annualDividendNoDripGross: number;
  dripPortfolioValue: number;
  noDripShareValue: number;
  noDripTotalWealth: number; // share value + accumulated net cash dividends
  dripBonusWealth: number;
  yieldOnCostGrossPct: number;
  yieldOnCostNetPct: number;
  cumulativeTaxPaid: number;
}

export interface DripStrategyComparisonRow {
  id: 'growthCore' | 'dividendAristocrats' | 'highYieldIncome';
  yieldPct: number;
  dgrPct: number;
  priceGrowthPct: number;
  endingValue: number;
  endingAnnualIncomeGross: number;
  endingMonthlyIncomeNet: number;
  yieldOnCostPct: number;
  endingShares: number;
}

export interface DripResult {
  startingInvestment: number;
  startingShares: number;
  endingSharesDrip: number;
  endingSharesNoDrip: number;
  freeSharesFromDrip: number;
  shareCountGrowthPct: number;
  totalContributed: number;

  endingPortfolioDrip: number;
  endingPortfolioNoDripShares: number;
  cumulativeCashDividendsNoDripNet: number;
  endingTotalWealthNoDrip: number;
  dripWealthAdvantage: number;
  dripIncomeBoostPct: number;

  endingAnnualIncomeDripGross: number;
  endingAnnualIncomeDripNet: number;
  endingMonthlyIncomeDripGross: number;
  endingMonthlyIncomeDripNet: number;
  endingAnnualIncomeNoDripGross: number;
  cumulativeDividendsDripGross: number;
  cumulativeDividendsDripNet: number;
  cumulativeTaxPaid: number;

  endingYieldOnCostGrossPct: number;
  endingYieldOnCostNetPct: number;
  currentMarketYieldEndPct: number;
  endingSharePrice: number;
  endingDividendPerShare: number;
  totalReturnMultiple: number;

  taxFreeAudit: {
    taxRatePct: number;
    taxFreeEndingValue: number;
    taxFreeAnnualIncome: number;
    taxFreeYieldOnCostPct: number;
    wealthLostToTaxDrag: number;
    annualIncomeLostToTaxDrag: number;
  };

  strategyMatrix: DripStrategyComparisonRow[];
  schedule: DripYearRow[];
}

export const PAYOUT_PER_YEAR: Record<PayoutFrequency, number> = {
  monthly: 12,
  quarterly: 4,
  semiannually: 2,
  annually: 1,
};

export const CONTRIB_PER_YEAR: Record<ContributionFrequency, number> = {
  monthly: 12,
  quarterly: 4,
  annually: 1,
};

export interface DripPresetConfig {
  id: 'usSchd' | 'usVoo' | 'highYieldReit' | 'esDgi' | 'frPea' | 'deDax';
  currency: 'USD' | 'EUR';
  input: DripInput;
}

export const DRIP_PRESETS: Record<DripPresetConfig['id'], DripPresetConfig> = {
  usSchd: {
    id: 'usSchd',
    currency: 'USD',
    input: {
      startingInvestment: 25000,
      sharePrice: 80,
      dividendYieldPct: 3.1,
      dividendGrowthPct: 7.5,
      priceAppreciationPct: 5.5,
      payoutFrequency: 'quarterly',
      periodicContribution: 300,
      contributionFrequency: 'monthly',
      years: 15,
      dividendTaxRatePct: 15,
    },
  },
  usVoo: {
    id: 'usVoo',
    currency: 'USD',
    input: {
      startingInvestment: 25000,
      sharePrice: 500,
      dividendYieldPct: 1.2,
      dividendGrowthPct: 7.0,
      priceAppreciationPct: 7.5,
      payoutFrequency: 'quarterly',
      periodicContribution: 500,
      contributionFrequency: 'monthly',
      years: 20,
      dividendTaxRatePct: 15,
    },
  },
  highYieldReit: {
    id: 'highYieldReit',
    currency: 'USD',
    input: {
      startingInvestment: 25000,
      sharePrice: 50,
      dividendYieldPct: 6.5,
      dividendGrowthPct: 2.0,
      priceAppreciationPct: 2.0,
      payoutFrequency: 'monthly',
      periodicContribution: 300,
      contributionFrequency: 'monthly',
      years: 15,
      dividendTaxRatePct: 22,
    },
  },
  esDgi: {
    id: 'esDgi',
    currency: 'EUR',
    input: {
      startingInvestment: 20000,
      sharePrice: 50,
      dividendYieldPct: 4.0,
      dividendGrowthPct: 6.0,
      priceAppreciationPct: 6.0,
      payoutFrequency: 'annually',
      periodicContribution: 0,
      contributionFrequency: 'monthly',
      years: 20,
      dividendTaxRatePct: 19,
    },
  },
  frPea: {
    id: 'frPea',
    currency: 'EUR',
    input: {
      startingInvestment: 20000,
      sharePrice: 100,
      dividendYieldPct: 3.8,
      dividendGrowthPct: 5.5,
      priceAppreciationPct: 5.5,
      payoutFrequency: 'annually',
      periodicContribution: 0,
      contributionFrequency: 'monthly',
      years: 15,
      dividendTaxRatePct: 0,
    },
  },
  deDax: {
    id: 'deDax',
    currency: 'EUR',
    input: {
      startingInvestment: 25000,
      sharePrice: 50,
      dividendYieldPct: 3.5,
      dividendGrowthPct: 5.0,
      priceAppreciationPct: 5.0,
      payoutFrequency: 'annually',
      periodicContribution: 0,
      contributionFrequency: 'monthly',
      years: 15,
      dividendTaxRatePct: 26.375,
    },
  },
};

export const TAX_REGIME_PRESETS: ReadonlyArray<{ id: string; ratePct: number }> = [
  { id: 'taxFree', ratePct: 0 },
  { id: 'usQualified', ratePct: 15 },
  { id: 'esIrpf', ratePct: 19 },
  { id: 'deAbgeltung', ratePct: 26.375 },
  { id: 'frPfu', ratePct: 30 },
];

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(Math.max(v, min), max);
}

interface CoreRunOutput {
  startingShares: number;
  endingSharesDrip: number;
  endingSharesNoDrip: number;
  totalContributed: number;
  endingPortfolioDrip: number;
  endingPortfolioNoDripShares: number;
  cumulativeCashDividendsNoDripNet: number;
  endingAnnualIncomeDripGross: number;
  endingAnnualIncomeDripNet: number;
  endingAnnualIncomeNoDripGross: number;
  cumulativeDividendsDripGross: number;
  cumulativeDividendsDripNet: number;
  cumulativeTaxPaid: number;
  endingSharePrice: number;
  endingDividendPerShare: number;
  schedule: DripYearRow[];
}

function runCoreSimulation(input: DripInput): CoreRunOutput {
  const startInv = Math.max(0, Number.isFinite(input.startingInvestment) ? input.startingInvestment : 0);
  const p0 = Math.max(0.01, Number.isFinite(input.sharePrice) && input.sharePrice > 0 ? input.sharePrice : 50);
  const y0 = clamp(input.dividendYieldPct, 0, 50) / 100;
  const gD = clamp(input.dividendGrowthPct, -25, 40) / 100;
  const gP = clamp(input.priceAppreciationPct, -25, 40) / 100;
  const years = clamp(Math.round(input.years), 1, 50);
  const taxRate = clamp(input.dividendTaxRatePct, 0, 60) / 100;
  const periodicContrib = Math.max(
    0,
    Number.isFinite(input.periodicContribution) ? input.periodicContribution : 0
  );

  const payoutPerYear = PAYOUT_PER_YEAR[input.payoutFrequency] ?? 4;
  const payoutIntervalMonths = 12 / payoutPerYear;
  const contribPerYear = CONTRIB_PER_YEAR[input.contributionFrequency] ?? 12;
  const contribIntervalMonths = 12 / contribPerYear;

  const d0 = p0 * y0;
  const startingShares = startInv / p0;

  let sharesDrip = startingShares;
  let sharesNoDrip = startingShares;
  let totalContributed = startInv;

  let cumCashDivNoDripNet = 0;
  let cumDivDripGross = 0;
  let cumDivDripNet = 0;
  let cumTaxPaid = 0;

  const schedule: DripYearRow[] = [];

  for (let yr = 1; yr <= years; yr++) {
    for (let moInYr = 1; moInYr <= 12; moInYr++) {
      const m = (yr - 1) * 12 + moInYr;
      const t = m / 12;
      const priceM = Math.max(0.01, p0 * Math.pow(1 + gP, t));
      const dpsAnnualM = Math.max(0, d0 * Math.pow(1 + gD, t));

      // Execute dividend payout on scheduled payout months
      if (m % payoutIntervalMonths === 0) {
        const dpsPerPayout = dpsAnnualM / payoutPerYear;

        const grossDrip = sharesDrip * dpsPerPayout;
        const taxDrip = grossDrip * taxRate;
        const netDrip = grossDrip - taxDrip;
        sharesDrip += netDrip / priceM;
        cumDivDripGross += grossDrip;
        cumDivDripNet += netDrip;
        cumTaxPaid += taxDrip;

        const grossNo = sharesNoDrip * dpsPerPayout;
        const netNo = grossNo * (1 - taxRate);
        cumCashDivNoDripNet += netNo;
      }

      // Execute periodic cash contribution on scheduled deposit months
      if (periodicContrib > 0 && m % contribIntervalMonths === 0) {
        const bought = periodicContrib / priceM;
        sharesDrip += bought;
        sharesNoDrip += bought;
        totalContributed += periodicContrib;
      }
    }

    const yrPrice = Math.max(0.01, p0 * Math.pow(1 + gP, yr));
    const yrDps = Math.max(0, d0 * Math.pow(1 + gD, yr));
    const dripVal = sharesDrip * yrPrice;
    const noDripShareVal = sharesNoDrip * yrPrice;
    const noDripTotal = noDripShareVal + cumCashDivNoDripNet;
    const annDivDripGross = sharesDrip * yrDps;
    const annDivDripNet = annDivDripGross * (1 - taxRate);
    const annDivNoDripGross = sharesNoDrip * yrDps;

    schedule.push({
      year: yr,
      sharePrice: yrPrice,
      dividendPerShare: yrDps,
      sharesDrip,
      sharesNoDrip,
      extraSharesFromDrip: Math.max(0, sharesDrip - sharesNoDrip),
      totalContributed,
      annualDividendDripGross: annDivDripGross,
      annualDividendDripNet: annDivDripNet,
      annualDividendNoDripGross: annDivNoDripGross,
      dripPortfolioValue: dripVal,
      noDripShareValue: noDripShareVal,
      noDripTotalWealth: noDripTotal,
      dripBonusWealth: dripVal - noDripTotal,
      yieldOnCostGrossPct: totalContributed > 0 ? (annDivDripGross / totalContributed) * 100 : 0,
      yieldOnCostNetPct: totalContributed > 0 ? (annDivDripNet / totalContributed) * 100 : 0,
      cumulativeTaxPaid: cumTaxPaid,
    });
  }

  const last = schedule[schedule.length - 1];
  return {
    startingShares,
    endingSharesDrip: last.sharesDrip,
    endingSharesNoDrip: last.sharesNoDrip,
    totalContributed: last.totalContributed,
    endingPortfolioDrip: last.dripPortfolioValue,
    endingPortfolioNoDripShares: last.noDripShareValue,
    cumulativeCashDividendsNoDripNet: cumCashDivNoDripNet,
    endingAnnualIncomeDripGross: last.annualDividendDripGross,
    endingAnnualIncomeDripNet: last.annualDividendDripNet,
    endingAnnualIncomeNoDripGross: last.annualDividendNoDripGross,
    cumulativeDividendsDripGross: cumDivDripGross,
    cumulativeDividendsDripNet: cumDivDripNet,
    cumulativeTaxPaid: cumTaxPaid,
    endingSharePrice: last.sharePrice,
    endingDividendPerShare: last.dividendPerShare,
    schedule,
  };
}

/**
 * Core institutional DRIP Share-Snowball, Yield-on-Cost, Tax-Drag & Strategy Matrix engine.
 */
export function calculateDrip(input: DripInput): DripResult {
  const core = runCoreSimulation(input);
  const taxFree =
    input.dividendTaxRatePct > 0
      ? runCoreSimulation({ ...input, dividendTaxRatePct: 0 })
      : core;

  const endingTotalWealthNoDrip =
    core.endingPortfolioNoDripShares + core.cumulativeCashDividendsNoDripNet;
  const dripWealthAdvantage = core.endingPortfolioDrip - endingTotalWealthNoDrip;
  const dripIncomeBoostPct =
    core.endingAnnualIncomeNoDripGross > 0
      ? ((core.endingAnnualIncomeDripGross - core.endingAnnualIncomeNoDripGross) /
          core.endingAnnualIncomeNoDripGross) *
        100
      : 0;

  const freeSharesFromDrip = Math.max(0, core.endingSharesDrip - core.endingSharesNoDrip);
  const shareCountGrowthPct =
    core.endingSharesNoDrip > 0 ? (freeSharesFromDrip / core.endingSharesNoDrip) * 100 : 0;

  const endingYieldOnCostGrossPct =
    core.totalContributed > 0 ? (core.endingAnnualIncomeDripGross / core.totalContributed) * 100 : 0;
  const endingYieldOnCostNetPct =
    core.totalContributed > 0 ? (core.endingAnnualIncomeDripNet / core.totalContributed) * 100 : 0;
  const currentMarketYieldEndPct =
    core.endingSharePrice > 0 ? (core.endingDividendPerShare / core.endingSharePrice) * 100 : 0;

  const archetypes: ReadonlyArray<{
    id: DripStrategyComparisonRow['id'];
    yieldPct: number;
    dgrPct: number;
    priceGrowthPct: number;
  }> = [
    { id: 'growthCore', yieldPct: 1.5, dgrPct: 9.5, priceGrowthPct: 8.5 },
    { id: 'dividendAristocrats', yieldPct: 3.2, dgrPct: 7.5, priceGrowthPct: 6.0 },
    { id: 'highYieldIncome', yieldPct: 6.5, dgrPct: 1.5, priceGrowthPct: 1.5 },
  ];

  const strategyMatrix: DripStrategyComparisonRow[] = archetypes.map((a) => {
    const sim = runCoreSimulation({
      ...input,
      dividendYieldPct: a.yieldPct,
      dividendGrowthPct: a.dgrPct,
      priceAppreciationPct: a.priceGrowthPct,
    });
    return {
      id: a.id,
      yieldPct: a.yieldPct,
      dgrPct: a.dgrPct,
      priceGrowthPct: a.priceGrowthPct,
      endingValue: sim.endingPortfolioDrip,
      endingAnnualIncomeGross: sim.endingAnnualIncomeDripGross,
      endingMonthlyIncomeNet: sim.endingAnnualIncomeDripNet / 12,
      yieldOnCostPct:
        sim.totalContributed > 0 ? (sim.endingAnnualIncomeDripGross / sim.totalContributed) * 100 : 0,
      endingShares: sim.endingSharesDrip,
    };
  });

  return {
    startingInvestment: input.startingInvestment,
    startingShares: core.startingShares,
    endingSharesDrip: core.endingSharesDrip,
    endingSharesNoDrip: core.endingSharesNoDrip,
    freeSharesFromDrip,
    shareCountGrowthPct,
    totalContributed: core.totalContributed,
    endingPortfolioDrip: core.endingPortfolioDrip,
    endingPortfolioNoDripShares: core.endingPortfolioNoDripShares,
    cumulativeCashDividendsNoDripNet: core.cumulativeCashDividendsNoDripNet,
    endingTotalWealthNoDrip,
    dripWealthAdvantage,
    dripIncomeBoostPct,
    endingAnnualIncomeDripGross: core.endingAnnualIncomeDripGross,
    endingAnnualIncomeDripNet: core.endingAnnualIncomeDripNet,
    endingMonthlyIncomeDripGross: core.endingAnnualIncomeDripGross / 12,
    endingMonthlyIncomeDripNet: core.endingAnnualIncomeDripNet / 12,
    endingAnnualIncomeNoDripGross: core.endingAnnualIncomeNoDripGross,
    cumulativeDividendsDripGross: core.cumulativeDividendsDripGross,
    cumulativeDividendsDripNet: core.cumulativeDividendsDripNet,
    cumulativeTaxPaid: core.cumulativeTaxPaid,
    endingYieldOnCostGrossPct,
    endingYieldOnCostNetPct,
    currentMarketYieldEndPct,
    endingSharePrice: core.endingSharePrice,
    endingDividendPerShare: core.endingDividendPerShare,
    totalReturnMultiple:
      core.totalContributed > 0 ? core.endingPortfolioDrip / core.totalContributed : 0,
    taxFreeAudit: {
      taxRatePct: clamp(input.dividendTaxRatePct, 0, 60),
      taxFreeEndingValue: taxFree.endingPortfolioDrip,
      taxFreeAnnualIncome: taxFree.endingAnnualIncomeDripGross,
      taxFreeYieldOnCostPct:
        taxFree.totalContributed > 0
          ? (taxFree.endingAnnualIncomeDripGross / taxFree.totalContributed) * 100
          : 0,
      wealthLostToTaxDrag: Math.max(0, taxFree.endingPortfolioDrip - core.endingPortfolioDrip),
      annualIncomeLostToTaxDrag: Math.max(
        0,
        taxFree.endingAnnualIncomeDripGross - core.endingAnnualIncomeDripGross
      ),
    },
    strategyMatrix,
    schedule: core.schedule,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Generates a UTF-8 BOM Excel-compatible CSV export of DRIP vs No-DRIP summary,
 * Tax-Drag Audit, 3-Strategy Comparison, and Year-by-Year Share Snowball schedule.
 */
export function buildDripCsv(input: DripInput, result: DripResult, currencyCode: string): string {
  const lines: string[] = [];
  const pushRow = (cols: Array<string | number>) => lines.push(cols.map(escapeCsvCell).join(','));

  pushRow(['NexusCalculator Dividend Reinvestment (DRIP) Report', currencyCode, `${input.years} Years`]);
  pushRow([]);
  pushRow(['Metric', 'With DRIP', 'Without DRIP', 'DRIP Advantage']);
  pushRow([
    'Ending Portfolio Value',
    result.endingPortfolioDrip.toFixed(2),
    result.endingTotalWealthNoDrip.toFixed(2),
    result.dripWealthAdvantage.toFixed(2),
  ]);
  pushRow([
    'Ending Shares Owned',
    result.endingSharesDrip.toFixed(2),
    result.endingSharesNoDrip.toFixed(2),
    result.freeSharesFromDrip.toFixed(2),
  ]);
  pushRow([
    'Ending Annual Dividend Income (Gross)',
    result.endingAnnualIncomeDripGross.toFixed(2),
    result.endingAnnualIncomeNoDripGross.toFixed(2),
    (result.endingAnnualIncomeDripGross - result.endingAnnualIncomeNoDripGross).toFixed(2),
  ]);
  pushRow([
    'Yield on Cost (YoC Gross %)',
    `${result.endingYieldOnCostGrossPct.toFixed(2)}%`,
    `${(result.totalContributed > 0 ? (result.endingAnnualIncomeNoDripGross / result.totalContributed) * 100 : 0).toFixed(2)}%`,
    `+${result.dripIncomeBoostPct.toFixed(1)}% Income`,
  ]);
  pushRow([
    'Tax-Free Account Value (0% Tax)',
    result.taxFreeAudit.taxFreeEndingValue.toFixed(2),
    'Tax Drag Cost:',
    result.taxFreeAudit.wealthLostToTaxDrag.toFixed(2),
  ]);

  pushRow([]);
  pushRow(['Strategy Archetype', 'Start Yield (%)', 'Div Growth (%)', 'Price Growth (%)', 'Ending Value', 'Annual Dividend', 'Yield on Cost (%)']);
  for (const s of result.strategyMatrix) {
    pushRow([
      s.id,
      s.yieldPct.toFixed(2),
      s.dgrPct.toFixed(2),
      s.priceGrowthPct.toFixed(2),
      s.endingValue.toFixed(2),
      s.endingAnnualIncomeGross.toFixed(2),
      s.yieldOnCostPct.toFixed(2),
    ]);
  }

  pushRow([]);
  pushRow(['Year', 'Share Price', 'DPS', 'DRIP Shares', 'Extra DRIP Shares', 'Contributed', 'Annual Div (Gross)', 'YoC (%)', 'DRIP Value', 'No-DRIP Total']);
  for (const row of result.schedule) {
    pushRow([
      row.year,
      row.sharePrice.toFixed(2),
      row.dividendPerShare.toFixed(3),
      row.sharesDrip.toFixed(2),
      row.extraSharesFromDrip.toFixed(2),
      row.totalContributed.toFixed(2),
      row.annualDividendDripGross.toFixed(2),
      row.yieldOnCostGrossPct.toFixed(2),
      row.dripPortfolioValue.toFixed(2),
      row.noDripTotalWealth.toFixed(2),
    ]);
  }

  return '\uFEFF' + lines.join('\r\n');
}
