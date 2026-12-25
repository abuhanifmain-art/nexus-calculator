/**
 * Pure TypeScript Islamic Zakat Engine (2026)
 * Zero external dependencies — supports 14 global currencies with auto-scaled 2026 editable gold/silver
 * spot defaults, Classical (85g / 595g) vs Hanafi (87.48g / 612.36g) Nisab weight standards,
 * Gold vs Silver Nisab, Lunar (2.5%) vs Solar (2.5775%) rates, 24K/22K/21K/18K/14K gold purity
 * conversion, Active (100%) vs Long-Term Investment (25% proxy) equity treatment, canonical Agricultural
 * Ushur (10% rain-fed / 5% irrigated / 7.5% mixed), 8 Asnaf distribution planner, and RFC-4180 CSV export.
 */

export type ZakatMode = "wealth" | "jewelry" | "ushur";
export type NisabMetal = "gold" | "silver";
export type NisabWeightStandard = "classical" | "hanafi";
export type CalendarRateType = "lunar" | "solar";
export type IrrigationType = "rain" | "irrigated" | "mixed";

export type ZakatCurrencyCode =
  | "USD"
  | "EUR"
  | "GBP"
  | "CAD"
  | "AUD"
  | "SAR"
  | "AED"
  | "QAR"
  | "KWD"
  | "INR"
  | "PKR"
  | "BDT"
  | "MYR"
  | "IDR";

export interface ZakatCurrencyConfig {
  code: ZakatCurrencyCode;
  symbol: string;
  defaultGoldPerGram: number;
  defaultSilverPerGram: number;
}

/** 2026 Approximate Reference Bullion Spot Rates per Gram (fully user-editable) */
export const ZAKAT_CURRENCIES: Record<ZakatCurrencyCode, ZakatCurrencyConfig> = {
  USD: { code: "USD", symbol: "$", defaultGoldPerGram: 117.0, defaultSilverPerGram: 1.37 },
  EUR: { code: "EUR", symbol: "€", defaultGoldPerGram: 110.0, defaultSilverPerGram: 1.28 },
  GBP: { code: "GBP", symbol: "£", defaultGoldPerGram: 92.0, defaultSilverPerGram: 1.07 },
  CAD: { code: "CAD", symbol: "CA$", defaultGoldPerGram: 162.0, defaultSilverPerGram: 1.9 },
  AUD: { code: "AUD", symbol: "A$", defaultGoldPerGram: 180.0, defaultSilverPerGram: 2.1 },
  SAR: { code: "SAR", symbol: "SAR ", defaultGoldPerGram: 438.75, defaultSilverPerGram: 5.14 },
  AED: { code: "AED", symbol: "AED ", defaultGoldPerGram: 429.75, defaultSilverPerGram: 5.03 },
  QAR: { code: "QAR", symbol: "QAR ", defaultGoldPerGram: 425.9, defaultSilverPerGram: 4.99 },
  KWD: { code: "KWD", symbol: "KD ", defaultGoldPerGram: 35.95, defaultSilverPerGram: 0.42 },
  INR: { code: "INR", symbol: "₹", defaultGoldPerGram: 9950.0, defaultSilverPerGram: 116.5 },
  PKR: { code: "PKR", symbol: "Rs ", defaultGoldPerGram: 32600.0, defaultSilverPerGram: 382.0 },
  BDT: { code: "BDT", symbol: "৳", defaultGoldPerGram: 14050.0, defaultSilverPerGram: 164.5 },
  MYR: { code: "MYR", symbol: "RM ", defaultGoldPerGram: 515.0, defaultSilverPerGram: 6.03 },
  IDR: { code: "IDR", symbol: "Rp ", defaultGoldPerGram: 1895000.0, defaultSilverPerGram: 22200.0 },
};

export const NISAB_WEIGHTS = {
  classical: { goldGrams: 85.0, silverGrams: 595.0 },
  hanafi: { goldGrams: 87.48, silverGrams: 612.36 }, // 7.5 tolas gold / 52.5 tolas silver
} as const;

export const CALENDAR_RATES = {
  lunar: 0.025, // 1/40th = 2.5% (354-day Hijri year)
  solar: 0.025775, // Adjusted Gregorian solar year (365.25 days)
} as const;

export const USHUR_RATES: Record<IrrigationType, number> = {
  rain: 0.1, // 10% naturally watered
  irrigated: 0.05, // 5% artificially irrigated
  mixed: 0.075, // 7.5% combined
};

export const KARAT_FACTORS = {
  k24: 1.0,
  k22: 22 / 24,
  k21: 21 / 24,
  k18: 18 / 24,
  k14: 14 / 24,
} as const;

export interface GoldHoldingsGrams {
  k24: number;
  k22: number;
  k21: number;
  k18: number;
  k14: number;
}

export interface ZakatInput {
  currency: ZakatCurrencyCode;
  nisabMetal: NisabMetal;
  nisabWeightStandard: NisabWeightStandard;
  calendarRateType: CalendarRateType;
  goldPricePerGram: number;
  silverPricePerGram: number;
  // Cash & Receivables
  cashAndBank: number;
  receivables: number;
  // Precious Metals
  gold: GoldHoldingsGrams;
  silverGrams: number;
  includePersonalJewelry: boolean; // Hanafi (true) vs Majority personal-use exempt (false)
  // Investments
  activeStocksAndCrypto: number;
  longTermInvestments: number;
  longTermZakatablePct: number; // Default 25% scholarly proxy
  rentalSavings: number;
  // Business
  businessCashAndInventory: number;
  // Liabilities (immediate / 12-month due only)
  immediateDebtsAndBills: number;
  taxesAndDueInstallments: number;
  // Mode 3: Agricultural Ushur
  harvestValue: number;
  irrigationType: IrrigationType;
}

export interface KaratBreakdownRow {
  karat: keyof GoldHoldingsGrams;
  purityPct: number;
  grossGrams: number;
  pureGrams: number;
  value: number;
}

export interface ZakatResult {
  zakatRatePct: number;
  goldNisabGrams: number;
  silverNisabGrams: number;
  goldNisabThreshold: number;
  silverNisabThreshold: number;
  activeNisabThreshold: number;
  // Metals breakdown
  karatBreakdown: KaratBreakdownRow[];
  totalGrossGoldGrams: number;
  totalPureGoldGrams: number;
  goldTotalValue: number;
  silverTotalValue: number;
  metalsZakatableValue: number;
  hanafiMetalsDeltaZakat: number;
  // Asset groups
  cashTotal: number;
  zakatableLongTermInvestments: number;
  investmentsTotal: number;
  businessTotal: number;
  grossZakatableAssets: number;
  totalDeductibleLiabilities: number;
  netZakatableWealth: number;
  meetsNisab: boolean;
  amountAboveOrBelowNisab: number;
  wealthZakatDue: number;
  // Mode 3: Agricultural Ushur
  ushurRatePct: number;
  ushurDue: number;
  grandTotalZakatDue: number;
  monthlyInstallment: number;
}

export interface ZakatPreset {
  id: string;
  input: ZakatInput;
}

export const ZAKAT_PRESETS: ZakatPreset[] = [
  {
    id: "us_family",
    input: {
      currency: "USD",
      nisabMetal: "gold",
      nisabWeightStandard: "classical",
      calendarRateType: "lunar",
      goldPricePerGram: 117.0,
      silverPricePerGram: 1.37,
      cashAndBank: 18500,
      receivables: 1500,
      gold: { k24: 0, k22: 40, k21: 0, k18: 0, k14: 0 },
      silverGrams: 0,
      includePersonalJewelry: true,
      activeStocksAndCrypto: 8000,
      longTermInvestments: 40000,
      longTermZakatablePct: 25,
      rentalSavings: 0,
      businessCashAndInventory: 0,
      immediateDebtsAndBills: 2000,
      taxesAndDueInstallments: 1000,
      harvestValue: 0,
      irrigationType: "rain",
    },
  },
  {
    id: "de_family",
    input: {
      currency: "EUR",
      nisabMetal: "gold",
      nisabWeightStandard: "classical",
      calendarRateType: "lunar",
      goldPricePerGram: 110.0,
      silverPricePerGram: 1.28,
      cashAndBank: 14200,
      receivables: 0,
      gold: { k24: 0, k22: 0, k21: 0, k18: 60, k14: 0 },
      silverGrams: 0,
      includePersonalJewelry: true,
      activeStocksAndCrypto: 4000,
      longTermInvestments: 24000,
      longTermZakatablePct: 25,
      rentalSavings: 0,
      businessCashAndInventory: 0,
      immediateDebtsAndBills: 1150,
      taxesAndDueInstallments: 1000,
      harvestValue: 0,
      irrigationType: "rain",
    },
  },
  {
    id: "fr_es_family",
    input: {
      currency: "EUR",
      nisabMetal: "gold",
      nisabWeightStandard: "classical",
      calendarRateType: "lunar",
      goldPricePerGram: 110.0,
      silverPricePerGram: 1.28,
      cashAndBank: 16000,
      receivables: 0,
      gold: { k24: 0, k22: 0, k21: 0, k18: 40, k14: 0 },
      silverGrams: 0,
      includePersonalJewelry: true,
      activeStocksAndCrypto: 5000,
      longTermInvestments: 12000,
      longTermZakatablePct: 25,
      rentalSavings: 0,
      businessCashAndInventory: 0,
      immediateDebtsAndBills: 1000,
      taxesAndDueInstallments: 800,
      harvestValue: 0,
      irrigationType: "rain",
    },
  },
  {
    id: "uk_silver_hanafi",
    input: {
      currency: "GBP",
      nisabMetal: "silver",
      nisabWeightStandard: "hanafi",
      calendarRateType: "lunar",
      goldPricePerGram: 92.0,
      silverPricePerGram: 1.07,
      cashAndBank: 12000,
      receivables: 0,
      gold: { k24: 0, k22: 50, k21: 0, k18: 0, k14: 0 },
      silverGrams: 100,
      includePersonalJewelry: true,
      activeStocksAndCrypto: 3000,
      longTermInvestments: 16000,
      longTermZakatablePct: 25,
      rentalSavings: 0,
      businessCashAndInventory: 0,
      immediateDebtsAndBills: 700,
      taxesAndDueInstallments: 500,
      harvestValue: 0,
      irrigationType: "irrigated",
    },
  },
];

/**
 * Full deterministic Zakat al-Maal + Multi-Karat Gold/Silver + Agricultural Ushur calculation.
 */
export function calculateZakat(input: ZakatInput): ZakatResult {
  const goldPrice = Math.max(0, input.goldPricePerGram);
  const silverPrice = Math.max(0, input.silverPricePerGram);
  const rate = CALENDAR_RATES[input.calendarRateType];
  const weights = NISAB_WEIGHTS[input.nisabWeightStandard];

  const goldNisabThreshold = weights.goldGrams * goldPrice;
  const silverNisabThreshold = weights.silverGrams * silverPrice;
  const activeNisabThreshold =
    input.nisabMetal === "gold" ? goldNisabThreshold : silverNisabThreshold;

  const karatOrder: Array<keyof GoldHoldingsGrams> = ["k24", "k22", "k21", "k18", "k14"];
  const karatBreakdown: KaratBreakdownRow[] = karatOrder.map((k) => {
    const grossGrams = Math.max(0, input.gold[k]);
    const factor = KARAT_FACTORS[k];
    const pureGrams = grossGrams * factor;
    return {
      karat: k,
      purityPct: factor * 100,
      grossGrams,
      pureGrams,
      value: pureGrams * goldPrice,
    };
  });

  const totalGrossGoldGrams = karatBreakdown.reduce((s, r) => s + r.grossGrams, 0);
  const totalPureGoldGrams = karatBreakdown.reduce((s, r) => s + r.pureGrams, 0);
  const goldTotalValue = karatBreakdown.reduce((s, r) => s + r.value, 0);
  const silverTotalValue = Math.max(0, input.silverGrams) * silverPrice;

  const metalsZakatableValue = input.includePersonalJewelry
    ? goldTotalValue + silverTotalValue
    : 0;
  const hanafiMetalsDeltaZakat = (goldTotalValue + silverTotalValue) * rate;

  const cashTotal = Math.max(0, input.cashAndBank) + Math.max(0, input.receivables);
  const ltPct = Math.max(0, Math.min(100, input.longTermZakatablePct));
  const zakatableLongTermInvestments = Math.max(0, input.longTermInvestments) * (ltPct / 100);
  const investmentsTotal =
    Math.max(0, input.activeStocksAndCrypto) +
    zakatableLongTermInvestments +
    Math.max(0, input.rentalSavings);
  const businessTotal = Math.max(0, input.businessCashAndInventory);

  const grossZakatableAssets = cashTotal + metalsZakatableValue + investmentsTotal + businessTotal;
  const totalDeductibleLiabilities =
    Math.max(0, input.immediateDebtsAndBills) + Math.max(0, input.taxesAndDueInstallments);
  const netZakatableWealth = Math.max(0, grossZakatableAssets - totalDeductibleLiabilities);

  const meetsNisab = netZakatableWealth >= activeNisabThreshold && activeNisabThreshold > 0;
  const amountAboveOrBelowNisab = netZakatableWealth - activeNisabThreshold;
  const wealthZakatDue = meetsNisab ? netZakatableWealth * rate : 0;

  const ushurRate = USHUR_RATES[input.irrigationType];
  const ushurDue = Math.max(0, input.harvestValue) * ushurRate;
  const grandTotalZakatDue = wealthZakatDue + ushurDue;

  return {
    zakatRatePct: rate * 100,
    goldNisabGrams: weights.goldGrams,
    silverNisabGrams: weights.silverGrams,
    goldNisabThreshold,
    silverNisabThreshold,
    activeNisabThreshold,
    karatBreakdown,
    totalGrossGoldGrams,
    totalPureGoldGrams,
    goldTotalValue,
    silverTotalValue,
    metalsZakatableValue,
    hanafiMetalsDeltaZakat,
    cashTotal,
    zakatableLongTermInvestments,
    investmentsTotal,
    businessTotal,
    grossZakatableAssets,
    totalDeductibleLiabilities,
    netZakatableWealth,
    meetsNisab,
    amountAboveOrBelowNisab,
    wealthZakatDue,
    ushurRatePct: ushurRate * 100,
    ushurDue,
    grandTotalZakatDue,
    monthlyInstallment: grandTotalZakatDue / 12,
  };
}

function csvEscape(val: string | number): string {
  const s = String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * RFC-4180 CSV exporter for itemized Zakat al-Maal & Ushur summary.
 */
export function generateZakatCsv(
  input: ZakatInput,
  result: ZakatResult,
  labels: {
    category: string;
    amount: string;
    cash: string;
    metals: string;
    investments: string;
    business: string;
    grossAssets: string;
    liabilities: string;
    netWealth: string;
    nisabThreshold: string;
    wealthZakat: string;
    ushur: string;
    totalZakat: string;
  }
): string {
  const rows: Array<[string, string]> = [
    [labels.category, `${labels.amount} (${input.currency})`],
    [labels.cash, result.cashTotal.toFixed(2)],
    [labels.metals, result.metalsZakatableValue.toFixed(2)],
    [labels.investments, result.investmentsTotal.toFixed(2)],
    [labels.business, result.businessTotal.toFixed(2)],
    [labels.grossAssets, result.grossZakatableAssets.toFixed(2)],
    [labels.liabilities, `-${result.totalDeductibleLiabilities.toFixed(2)}`],
    [labels.netWealth, result.netZakatableWealth.toFixed(2)],
    [labels.nisabThreshold, result.activeNisabThreshold.toFixed(2)],
    [labels.wealthZakat, result.wealthZakatDue.toFixed(2)],
    [labels.ushur, result.ushurDue.toFixed(2)],
    [labels.totalZakat, result.grandTotalZakatDue.toFixed(2)],
  ];
  return rows.map((r) => r.map(csvEscape).join(",")).join("\r\n");
}
