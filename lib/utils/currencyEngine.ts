export interface CurrencyMetadata {
  code: string;
  symbol: string;
  name: string;
  decimals: number;
  region?: string;
}

export interface FxChannelPreset {
  id:
    | 'midMarket'
    | 'visaTravelCard'
    | 'digitalTransfer'
    | 'traditionalBank'
    | 'airportKiosk'
    | 'terminalDcc';
  markupPct: number;
  fixedFeeUsd: number;
  badgeTone: 'emerald' | 'blue' | 'indigo' | 'amber' | 'orange' | 'rose';
}

export interface FxConversionInput {
  amount: number;
  fromCurrency: string;
  toCurrency: string;
  rates: Record<string, number>;
  markupPct?: number;
  fixedFee?: number;
  customRate?: number | null;
}

export interface FxConversionResult {
  amount: number;
  fromCurrency: string;
  toCurrency: string;
  midRate: number;
  inverseMidRate: number;
  appliedRate: number;
  effectiveAllInRate: number;
  midMarketTarget: number;
  netSourceConverted: number;
  netTargetReceived: number;
  markupPct: number;
  fixedFeeSource: number;
  fixedFeeCostTarget: number;
  hiddenSpreadCostSource: number;
  hiddenSpreadCostTarget: number;
  totalCostSource: number;
  totalCostTarget: number;
  effectiveFeePct: number;
  targetDecimals: number;
  sourceDecimals: number;
}

export interface FxChannelComparisonRow {
  id: FxChannelPreset['id'];
  badgeTone: FxChannelPreset['badgeTone'];
  markupPct: number;
  fixedFeeSource: number;
  appliedRate: number;
  netTargetReceived: number;
  totalCostSource: number;
  totalCostTarget: number;
  effectiveFeePct: number;
  savingsVsWorstSource: number;
}

export interface MultiCurrencyRow {
  code: string;
  symbol: string;
  name: string;
  decimals: number;
  midRate: number;
  convertedMid: number;
  convertedNet: number;
  isActiveTarget: boolean;
}

export interface CheatSheetRow {
  sourceAmount: number;
  midTarget: number;
  netTarget: number;
  reverseSourceAmount: number;
  reverseMidTarget: number;
}

export const POPULAR_CURRENCIES = [
  'USD',
  'EUR',
  'GBP',
  'CHF',
  'CAD',
  'AUD',
  'JPY',
  'MXN',
  'INR',
  'CNY',
] as const;

export const POPULAR_PAIRS: ReadonlyArray<{ from: string; to: string }> = [
  { from: 'USD', to: 'EUR' },
  { from: 'EUR', to: 'USD' },
  { from: 'EUR', to: 'CHF' },
  { from: 'USD', to: 'GBP' },
  { from: 'USD', to: 'JPY' },
  { from: 'EUR', to: 'CAD' },
  { from: 'USD', to: 'MXN' },
  { from: 'USD', to: 'INR' },
];

export const ZERO_DECIMAL_CURRENCIES = new Set<string>([
  'BIF',
  'CLP',
  'DJF',
  'GNF',
  'HUF',
  'IDR',
  'IRR',
  'ISK',
  'JPY',
  'KMF',
  'KPW',
  'KRW',
  'LAK',
  'MGA',
  'MMK',
  'PYG',
  'RWF',
  'TWD',
  'UGX',
  'VND',
  'VUV',
  'XAF',
  'XOF',
  'XPF',
]);

export const THREE_DECIMAL_CURRENCIES = new Set<string>([
  'BHD',
  'IQD',
  'JOD',
  'KWD',
  'LYD',
  'OMR',
  'TND',
]);

/**
 * Curated 2026 baseline rates (units per 1 USD) covering 48 major global currencies.
 * Overlaid seamlessly whenever live rates load from open.er-api.com (160+ currencies).
 */
export const FALLBACK_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  CHF: 0.88,
  JPY: 152.0,
  CAD: 1.38,
  AUD: 1.54,
  NZD: 1.68,
  CNY: 7.24,
  HKD: 7.78,
  SGD: 1.34,
  INR: 84.5,
  MXN: 19.78,
  BRL: 5.75,
  KRW: 1385.0,
  SEK: 10.65,
  NOK: 10.95,
  DKK: 6.86,
  PLN: 3.98,
  CZK: 23.25,
  HUF: 375.0,
  TRY: 34.5,
  ZAR: 18.2,
  AED: 3.6725,
  SAR: 3.75,
  QAR: 3.64,
  KWD: 0.307,
  BHD: 0.376,
  OMR: 0.385,
  ILS: 3.72,
  THB: 34.2,
  MYR: 4.42,
  IDR: 15850.0,
  PHP: 58.2,
  VND: 25350.0,
  TWD: 32.4,
  PKR: 278.5,
  BDT: 119.5,
  EGP: 49.2,
  NGN: 1640.0,
  COP: 4320.0,
  CLP: 965.0,
  PEN: 3.76,
  ARS: 1015.0,
  RON: 4.58,
  BGN: 1.8,
  ISK: 138.0,
  MAD: 9.85,
};

export const CURRENCY_METADATA: Record<string, CurrencyMetadata> = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', decimals: 2 },
  CHF: { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', decimals: 2 },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', decimals: 0 },
  CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', decimals: 2 },
  AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', decimals: 2 },
  NZD: { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', decimals: 2 },
  CNY: { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', decimals: 2 },
  HKD: { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar', decimals: 2 },
  SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', decimals: 2 },
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', decimals: 2 },
  MXN: { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso', decimals: 2 },
  BRL: { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', decimals: 2 },
  KRW: { code: 'KRW', symbol: '₩', name: 'South Korean Won', decimals: 0 },
  SEK: { code: 'SEK', symbol: 'kr', name: 'Swedish Krona', decimals: 2 },
  NOK: { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone', decimals: 2 },
  DKK: { code: 'DKK', symbol: 'kr', name: 'Danish Krone', decimals: 2 },
  PLN: { code: 'PLN', symbol: 'zł', name: 'Polish Zloty', decimals: 2 },
  CZK: { code: 'CZK', symbol: 'Kč', name: 'Czech Koruna', decimals: 2 },
  HUF: { code: 'HUF', symbol: 'Ft', name: 'Hungarian Forint', decimals: 0 },
  TRY: { code: 'TRY', symbol: '₺', name: 'Turkish Lira', decimals: 2 },
  ZAR: { code: 'ZAR', symbol: 'R', name: 'South African Rand', decimals: 2 },
  AED: { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', decimals: 2 },
  SAR: { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal', decimals: 2 },
  QAR: { code: 'QAR', symbol: 'QR', name: 'Qatari Riyal', decimals: 2 },
  KWD: { code: 'KWD', symbol: 'KD', name: 'Kuwaiti Dinar', decimals: 3 },
  BHD: { code: 'BHD', symbol: 'BD', name: 'Bahraini Dinar', decimals: 3 },
  OMR: { code: 'OMR', symbol: 'OMR', name: 'Omani Rial', decimals: 3 },
  ILS: { code: 'ILS', symbol: '₪', name: 'Israeli Shekel', decimals: 2 },
  THB: { code: 'THB', symbol: '฿', name: 'Thai Baht', decimals: 2 },
  MYR: { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit', decimals: 2 },
  IDR: { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah', decimals: 0 },
  PHP: { code: 'PHP', symbol: '₱', name: 'Philippine Peso', decimals: 2 },
  VND: { code: 'VND', symbol: '₫', name: 'Vietnamese Dong', decimals: 0 },
  TWD: { code: 'TWD', symbol: 'NT$', name: 'New Taiwan Dollar', decimals: 0 },
  PKR: { code: 'PKR', symbol: '₨', name: 'Pakistani Rupee', decimals: 2 },
  BDT: { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka', decimals: 2 },
  EGP: { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound', decimals: 2 },
  NGN: { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', decimals: 2 },
  COP: { code: 'COP', symbol: 'COL$', name: 'Colombian Peso', decimals: 2 },
  CLP: { code: 'CLP', symbol: 'CLP$', name: 'Chilean Peso', decimals: 0 },
  PEN: { code: 'PEN', symbol: 'S/', name: 'Peruvian Sol', decimals: 2 },
  ARS: { code: 'ARS', symbol: 'ARS$', name: 'Argentine Peso', decimals: 2 },
  RON: { code: 'RON', symbol: 'lei', name: 'Romanian Leu', decimals: 2 },
  BGN: { code: 'BGN', symbol: 'лв', name: 'Bulgarian Lev', decimals: 2 },
  ISK: { code: 'ISK', symbol: 'kr', name: 'Icelandic Krona', decimals: 0 },
  MAD: { code: 'MAD', symbol: 'MAD', name: 'Moroccan Dirham', decimals: 2 },
};

export const FX_CHANNEL_PRESETS: ReadonlyArray<FxChannelPreset> = [
  { id: 'midMarket', markupPct: 0.0, fixedFeeUsd: 0, badgeTone: 'emerald' },
  { id: 'visaTravelCard', markupPct: 0.4, fixedFeeUsd: 0, badgeTone: 'blue' },
  { id: 'digitalTransfer', markupPct: 0.6, fixedFeeUsd: 5, badgeTone: 'indigo' },
  { id: 'traditionalBank', markupPct: 2.5, fixedFeeUsd: 15, badgeTone: 'amber' },
  { id: 'airportKiosk', markupPct: 7.5, fixedFeeUsd: 0, badgeTone: 'orange' },
  { id: 'terminalDcc', markupPct: 9.5, fixedFeeUsd: 0, badgeTone: 'rose' },
];

export function getCurrencyDecimals(code: string): number {
  const upper = code.toUpperCase();
  if (ZERO_DECIMAL_CURRENCIES.has(upper)) return 0;
  if (THREE_DECIMAL_CURRENCIES.has(upper)) return 3;
  return CURRENCY_METADATA[upper]?.decimals ?? 2;
}

export function getCurrencySymbol(code: string): string {
  const upper = code.toUpperCase();
  return CURRENCY_METADATA[upper]?.symbol ?? upper;
}

export function getCurrencyName(code: string, locale = 'en'): string {
  const upper = code.toUpperCase();
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      const displayNames = new Intl.DisplayNames([locale], { type: 'currency' });
      const resolved = displayNames.of(upper);
      if (resolved && resolved !== upper) {
        return resolved;
      }
    }
  } catch {
    // Fallback to curated English metadata below
  }
  return CURRENCY_METADATA[upper]?.name ?? upper;
}

/**
 * Exact USD-pivot cross-rate triangulation:
 * T(from -> to) = R(USD -> to) / R(USD -> from)
 */
export function getCrossRate(
  fromCurrency: string,
  toCurrency: string,
  rates: Record<string, number>
): number {
  const from = fromCurrency.toUpperCase();
  const to = toCurrency.toUpperCase();
  if (from === to) return 1;
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!Number.isFinite(fromRate) || !Number.isFinite(toRate) || fromRate <= 0 || toRate <= 0) {
    return 0;
  }
  return toRate / fromRate;
}

/**
 * Smart precision formatting for editable input fields without breaking zero-decimal
 * currencies (JPY, KRW, VND) or collapsing small conversions (e.g. 1 VND -> USD) to 0.00.
 */
export function formatEditableAmount(value: number, currencyCode: string): string {
  if (!Number.isFinite(value)) return '';
  if (value === 0) return '0';
  const decimals = getCurrencyDecimals(currencyCode);
  const absVal = Math.abs(value);

  if (decimals === 0) {
    if (absVal >= 1) return String(Math.round(value));
    return Number(value.toPrecision(3)).toString();
  }
  if (absVal < Math.pow(10, -decimals)) {
    return Number(value.toPrecision(4)).toString();
  }
  return value.toFixed(decimals);
}

/**
 * Adaptive display formatter for exchange rates (never collapses small cross-rates to 0.0000).
 */
export function formatExchangeRate(rate: number, locale = 'en'): string {
  if (!Number.isFinite(rate) || rate <= 0) return '0';
  let minFrac = 4;
  let maxFrac = 4;
  if (rate >= 100) {
    minFrac = 2;
    maxFrac = 2;
  } else if (rate >= 0.1) {
    minFrac = 4;
    maxFrac = 4;
  } else if (rate >= 0.001) {
    minFrac = 5;
    maxFrac = 5;
  } else {
    minFrac = 6;
    maxFrac = 6;
  }
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  }).format(rate);
}

export function formatMoney(
  amount: number,
  currencyCode: string,
  locale = 'en',
  showCode = false
): string {
  const safeVal = Number.isFinite(amount) ? amount : 0;
  const decimals = getCurrencyDecimals(currencyCode);
  const absVal = Math.abs(safeVal);
  const maxFractionDigits =
    absVal > 0 && absVal < Math.pow(10, -decimals) ? Math.max(decimals, 5) : decimals;

  const formattedNum = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: maxFractionDigits,
  }).format(safeVal);

  const upper = currencyCode.toUpperCase();
  if (showCode) {
    return `${formattedNum} ${upper}`;
  }
  const sym = getCurrencySymbol(upper);
  if (sym === upper || sym === 'CHF' || sym === 'kr' || sym === 'zł' || sym === 'Kč' || sym === 'Ft' || sym === 'lei' || sym === 'лв') {
    return `${formattedNum} ${sym}`;
  }
  return `${sym}${formattedNum}`;
}

/**
 * Core institutional FX + Bank/Visa/DCC Markup & Fixed-Fee calculation.
 * Formula: NetReceived = max(0, Amount - FixedFee) * MidRate * (1 - MarkupPct/100)
 */
export function calculateFxConversion(input: FxConversionInput): FxConversionResult {
  const amount = Number.isFinite(input.amount) && input.amount > 0 ? input.amount : 0;
  const from = input.fromCurrency.toUpperCase();
  const to = input.toCurrency.toUpperCase();
  const midRate =
    input.customRate && Number.isFinite(input.customRate) && input.customRate > 0
      ? input.customRate
      : getCrossRate(from, to, input.rates);
  const inverseMidRate = midRate > 0 ? 1 / midRate : 0;

  const markupPct =
    Number.isFinite(input.markupPct ?? 0) && (input.markupPct ?? 0) > 0
      ? Math.min(input.markupPct ?? 0, 99.9)
      : 0;
  const rawFixedFee =
    Number.isFinite(input.fixedFee ?? 0) && (input.fixedFee ?? 0) > 0 ? (input.fixedFee ?? 0) : 0;

  const midMarketTarget = amount * midRate;
  const netSourceConverted = Math.max(0, amount - rawFixedFee);
  const effectiveFixedFeeApplied = Math.min(amount, rawFixedFee);
  const appliedRate = midRate * (1 - markupPct / 100);
  const netTargetReceived = netSourceConverted * appliedRate;
  const effectiveAllInRate = amount > 0 ? netTargetReceived / amount : appliedRate;

  const hiddenSpreadCostTarget = netSourceConverted * (midRate - appliedRate);
  const fixedFeeCostTarget = effectiveFixedFeeApplied * midRate;
  const totalCostTarget = Math.max(0, midMarketTarget - netTargetReceived);
  const totalCostSource = midRate > 0 ? totalCostTarget / midRate : 0;
  const hiddenSpreadCostSource = midRate > 0 ? hiddenSpreadCostTarget / midRate : 0;
  const effectiveFeePct = midMarketTarget > 0 ? (totalCostTarget / midMarketTarget) * 100 : 0;

  return {
    amount,
    fromCurrency: from,
    toCurrency: to,
    midRate,
    inverseMidRate,
    appliedRate,
    effectiveAllInRate,
    midMarketTarget,
    netSourceConverted,
    netTargetReceived,
    markupPct,
    fixedFeeSource: effectiveFixedFeeApplied,
    fixedFeeCostTarget,
    hiddenSpreadCostSource,
    hiddenSpreadCostTarget,
    totalCostSource,
    totalCostTarget,
    effectiveFeePct,
    targetDecimals: getCurrencyDecimals(to),
    sourceDecimals: getCurrencyDecimals(from),
  };
}

/**
 * Converts a USD-denominated benchmark wire fee cleanly into the active source currency.
 */
export function convertUsdFeeToSource(
  fixedFeeUsd: number,
  sourceCurrency: string,
  rates: Record<string, number>
): number {
  if (fixedFeeUsd <= 0) return 0;
  const rate = getCrossRate('USD', sourceCurrency, rates);
  if (rate <= 0) return fixedFeeUsd;
  const raw = fixedFeeUsd * rate;
  const dec = getCurrencyDecimals(sourceCurrency);
  if (dec === 0) return Math.round(raw);
  return Math.round(raw * 100) / 100;
}

/**
 * Builds the 6-channel FX provider comparison matrix (Mid-Market, Visa Travel Card,
 * Digital Transfer, Traditional Bank, Airport Kiosk, Foreign Terminal DCC).
 */
export function buildChannelComparison(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: Record<string, number>
): FxChannelComparisonRow[] {
  const rows = FX_CHANNEL_PRESETS.map((preset) => {
    const fixedFeeSource = convertUsdFeeToSource(preset.fixedFeeUsd, fromCurrency, rates);
    const res = calculateFxConversion({
      amount,
      fromCurrency,
      toCurrency,
      rates,
      markupPct: preset.markupPct,
      fixedFee: fixedFeeSource,
    });
    return {
      id: preset.id,
      badgeTone: preset.badgeTone,
      markupPct: preset.markupPct,
      fixedFeeSource,
      appliedRate: res.appliedRate,
      netTargetReceived: res.netTargetReceived,
      totalCostSource: res.totalCostSource,
      totalCostTarget: res.totalCostTarget,
      effectiveFeePct: res.effectiveFeePct,
      savingsVsWorstSource: 0,
    };
  });

  const worstCostSource = rows.reduce((max, r) => Math.max(max, r.totalCostSource), 0);
  return rows.map((r) => ({
    ...r,
    savingsVsWorstSource: Math.max(0, worstCostSource - r.totalCostSource),
  }));
}

/**
 * Converts the active amount simultaneously into 8 major currencies.
 */
export function buildMultiCurrencyBoard(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: Record<string, number>,
  markupPct = 0,
  fixedFee = 0,
  locale = 'en'
): MultiCurrencyRow[] {
  const from = fromCurrency.toUpperCase();
  const to = toCurrency.toUpperCase();
  const candidates: string[] = [];

  if (to !== from && rates[to]) {
    candidates.push(to);
  }
  for (const code of POPULAR_CURRENCIES) {
    if (code !== from && !candidates.includes(code) && rates[code]) {
      candidates.push(code);
    }
    if (candidates.length >= 8) break;
  }

  return candidates.map((code) => {
    const res = calculateFxConversion({
      amount,
      fromCurrency: from,
      toCurrency: code,
      rates,
      markupPct,
      fixedFee,
    });
    return {
      code,
      symbol: getCurrencySymbol(code),
      name: getCurrencyName(code, locale),
      decimals: getCurrencyDecimals(code),
      midRate: res.midRate,
      convertedMid: res.midMarketTarget,
      convertedNet: res.netTargetReceived,
      isActiveTarget: code === to,
    };
  });
}

function getCheatSheetTiers(currencyCode: string, rates: Record<string, number>): number[] {
  const ratePerUsd = rates[currencyCode.toUpperCase()] ?? 1;
  if (ratePerUsd >= 5000) {
    return [10000, 50000, 100000, 250000, 500000, 1000000, 5000000, 10000000];
  }
  if (ratePerUsd >= 50) {
    return [100, 500, 1000, 2500, 5000, 10000, 50000, 100000];
  }
  return [1, 5, 10, 25, 50, 100, 500, 1000];
}

/**
 * Generates a bidirectional quick-reference Travel & Invoice Cheat-Sheet table.
 */
export function buildCheatSheetRows(
  fromCurrency: string,
  toCurrency: string,
  rates: Record<string, number>,
  markupPct = 0
): CheatSheetRow[] {
  const fromTiers = getCheatSheetTiers(fromCurrency, rates);
  const toTiers = getCheatSheetTiers(toCurrency, rates);
  const forwardRate = getCrossRate(fromCurrency, toCurrency, rates);
  const reverseRate = getCrossRate(toCurrency, fromCurrency, rates);
  const appliedForward = forwardRate * (1 - Math.min(Math.max(0, markupPct), 99.9) / 100);

  return fromTiers.map((srcAmt, i) => {
    const revAmt = toTiers[i] ?? srcAmt;
    return {
      sourceAmount: srcAmt,
      midTarget: srcAmt * forwardRate,
      netTarget: srcAmt * appliedForward,
      reverseSourceAmount: revAmt,
      reverseMidTarget: revAmt * reverseRate,
    };
  });
}

export function sortCurrencyCodes(allCodes: string[]): string[] {
  const popSet = new Set<string>(POPULAR_CURRENCIES);
  const pop = POPULAR_CURRENCIES.filter((c) => allCodes.includes(c));
  const rest = allCodes.filter((c) => !popSet.has(c)).sort();
  return [...pop, ...rest];
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Generates a UTF-8 BOM Excel-compatible CSV export of the conversion summary,
 * 6-channel bank/card fee comparison, multi-currency board, and travel cheat-sheet.
 */
export function buildCurrencyCsv(
  result: FxConversionResult,
  channels: FxChannelComparisonRow[],
  board: MultiCurrencyRow[],
  cheatSheet: CheatSheetRow[],
  channelLabels: Record<FxChannelPreset['id'], string>,
  rateTimestamp: string
): string {
  const lines: string[] = [];
  const pushRow = (cols: Array<string | number>) => {
    lines.push(cols.map(escapeCsvCell).join(','));
  };

  pushRow(['NexusCalculator FX Report', `${result.fromCurrency} -> ${result.toCurrency}`, rateTimestamp]);
  pushRow([]);
  pushRow(['Metric', 'Value', 'Unit']);
  pushRow(['Source Amount', result.amount.toFixed(result.sourceDecimals), result.fromCurrency]);
  pushRow(['Mid-Market Rate', result.midRate.toFixed(6), `${result.toCurrency}/${result.fromCurrency}`]);
  pushRow(['Inverse Mid-Market Rate', result.inverseMidRate.toFixed(6), `${result.fromCurrency}/${result.toCurrency}`]);
  pushRow(['Mid-Market Value', result.midMarketTarget.toFixed(result.targetDecimals), result.toCurrency]);
  pushRow(['FX Markup / Spread', `${result.markupPct.toFixed(2)}%`, 'Percent']);
  pushRow(['Fixed Transfer Fee', result.fixedFeeSource.toFixed(result.sourceDecimals), result.fromCurrency]);
  pushRow(['Applied Provider Rate', result.appliedRate.toFixed(6), `${result.toCurrency}/${result.fromCurrency}`]);
  pushRow(['Net Received After Fees', result.netTargetReceived.toFixed(result.targetDecimals), result.toCurrency]);
  pushRow(['Total Hidden + Fixed Cost (Source)', result.totalCostSource.toFixed(result.sourceDecimals), result.fromCurrency]);
  pushRow(['Total Hidden + Fixed Cost (Target)', result.totalCostTarget.toFixed(result.targetDecimals), result.toCurrency]);
  pushRow(['Effective All-In Fee', `${result.effectiveFeePct.toFixed(2)}%`, 'Percent']);

  pushRow([]);
  pushRow(['Channel Comparison', 'Markup (%)', `Fixed Fee (${result.fromCurrency})`, 'Applied Rate', `Net Received (${result.toCurrency})`, `Total Cost (${result.fromCurrency})`, 'Effective Fee (%)']);
  for (const ch of channels) {
    pushRow([
      channelLabels[ch.id] ?? ch.id,
      ch.markupPct.toFixed(2),
      ch.fixedFeeSource.toFixed(result.sourceDecimals),
      ch.appliedRate.toFixed(6),
      ch.netTargetReceived.toFixed(result.targetDecimals),
      ch.totalCostSource.toFixed(result.sourceDecimals),
      ch.effectiveFeePct.toFixed(2),
    ]);
  }

  pushRow([]);
  pushRow(['Multi-Currency Board', 'Currency Name', 'Mid-Market Rate', 'Mid-Market Value', 'After Fees Value']);
  for (const row of board) {
    pushRow([
      row.code,
      row.name,
      row.midRate.toFixed(6),
      row.convertedMid.toFixed(row.decimals),
      row.convertedNet.toFixed(row.decimals),
    ]);
  }

  pushRow([]);
  pushRow([
    `Quick Table (${result.fromCurrency})`,
    `Mid-Market (${result.toCurrency})`,
    `After Markup (${result.toCurrency})`,
    `Reverse (${result.toCurrency})`,
    `Reverse Mid-Market (${result.fromCurrency})`,
  ]);
  for (const row of cheatSheet) {
    pushRow([
      row.sourceAmount,
      row.midTarget.toFixed(result.targetDecimals),
      row.netTarget.toFixed(result.targetDecimals),
      row.reverseSourceAmount,
      row.reverseMidTarget.toFixed(result.sourceDecimals),
    ]);
  }

  return '\uFEFF' + lines.join('\r\n');
}
