import fs from 'fs';
import path from 'path';
import type { CalculatorDef } from '@/lib/types';

export const SLUG_TO_NAMESPACE: Record<string, string[]> = {
  'mortgage-calculator': ['MortgageCalculator'],
  'canadian-mortgage-calculator': ['CanadianMortgageCalculator'],
  'loan-calculator': ['LoanCalculator'],
  '15-year-mortgage-calculator': ['FifteenYearMortgageCalculator'],
  '30-year-mortgage-calculator': ['ThirtyYearMortgageCalculator'],
  'jumbo-mortgage-calculator': ['JumboMortgageCalculator'],
  'house-affordability-calculator': ['HouseAffordabilityCalculator'],
  'auto-loan-calculator': ['AutoLoanCalculator'],
  'used-car-loan-calculator': ['UsedCarLoanCalculator'],
  'interest-calculator': ['InterestCalculator'],
  'payment-calculator': ['PaymentCalculator'],
  'retirement-calculator': ['RetirementCalculator'],
  'early-retirement-fire-calculator': ['FireCalculator'],
  'roth-ira-calculator': ['RothIraCalculator'],
  'cash-back-vs-low-interest-calculator': ['CashBackLowInterest'],
  'margin-calculator': ['MarginCalculator'],
  'break-even-calculator': ['BreakEvenCalculator'],
  'cagr-calculator': ['CagrCalculator'],
  'roi-calculator': ['RoiCalculator'],
  'real-estate-calculator': ['RealEstateCalculator'],
  'rental-property-calculator': ['RentalPropertyCalculator'],
  'lease-calculator': ['LeaseCalculator'],
  'amortization-calculator': ['AmortizationCalculator'],
  'mortgage-amortization-calculator': ['MortgageAmortizationCalculator'],
  'irr-calculator': ['IrrCalculator'],
  'investment-calculator': ['InvestmentCalculator'],
  'inflation-calculator': ['InflationCalculator'],
  'finance-calculator': ['FinanceCalculator'],
  'tip-calculator': ['TipCalculator'],
  'income-tax-calculator': ['IncomeTaxCalculator'],
  'compound-interest-calculator': ['CompoundInterestCalculator'],
  's-and-p-500-calculator': ['Sp500Calculator'],
  'savings-calculator': ['SavingsCalculator'],
  'high-yield-savings-calculator': ['HysaCalculator'],
  'certificate-of-deposit-calculator': ['CertificateOfDepositCalculator'],
  'cd-calculator': ['CDCalculator'],
  'dividend-reinvestment-calculator': ['DripCalculator'],
  'salary-calculator': ['SalaryCalculator'],
  'biweekly-salary-calculator': ['BiweeklyPaycheckCalculator'],
  'hourly-to-salary-calculator': ['HourlyToSalaryCalculator'],
  'salary-to-hourly-calculator': ['SalaryToHourlyCalculator'],
  'take-home-pay-calculator': ['TakeHomePayCalculator'],
  'overtime-pay-calculator': ['OvertimePayCalculator'],
  'rule-of-72-calculator': ['RuleOf72Calculator'],
  'va-loan-calculator': ['VaLoanCalculator'],
  'new-car-loan-calculator': ['NewCarLoanCalculator'],
  'interest-rate-calculator': ['InterestRateCalculator'],
  'sales-tax-calculator': ['SalesTaxCalculator'],
  'student-loan-calculator': ['StudentLoanCalculator'],
  'business-loan-calculator': ['BusinessLoanCalculator'],
  'personal-loan-calculator': ['PersonalLoanCalculator'],
  'boat-loan-calculator': ['BoatLoanCalculator'],
  'motorcycle-loan-calculator': ['MotorcycleLoanCalculator'],
  'rv-loan-calculator': ['RvLoanCalculator'],
  'budget-calculator': ['BudgetCalculator'],
  'net-worth-calculator': ['NetWorthCalculator'],
  'apr-calculator': ['APRCalculator'],
  'heloc-calculator': ['HELOCCalculator'],
  'present-value-calculator': ['PresentValueCalculator'],
  'future-value-calculator': ['FutureValueCalculator'],
  'percent-off-calculator': ['PercentOffCalculator'],
  '401k-calculator': ['Plan401kCalculator'],
  '401k-growth-calculator': ['Plan401kGrowthCalculator'],
  'marriage-tax-calculator': ['MarriageTaxCalculator'],
  'annuity-calculator': ['AnnuityCalculator'],
  'annuity-payout-calculator': ['AnnuityPayoutCalculator'],
  'debt-consolidation-calculator': ['DebtConsolidationCalculator'],
  'simple-interest-calculator': ['SimpleInterestCalculator'],
  'debt-payoff-calculator': ['DebtPayoffCalculator'],
  'debt-to-income-ratio-calculator': ['DebtToIncomeCalculator'],
  'college-cost-calculator': ['CollegeCostCalculator'],
  'mutual-fund-calculator': ['MutualFundCalculator'],
  'vat-calculator': ['VatCalculator'],
  'bond-calculator': ['BondCalculator'],
  'rmd-calculator': ['RMDCalculator'],
  'average-return-calculator': ['AverageReturnCalculator'],
  'depreciation-calculator': ['DepreciationCalculator'],
  'va-mortgage-calculator': ['VAMortgageCalculator'],
  'estate-tax-calculator': ['EstateTaxCalculator'],
  'credit-cards-payoff': ['CreditCardsPayoff'],
  'credit-card-minimum-payment-calculator': ['CreditCardMinPayment'],
  'rent-calculator': ['RentCalculator'],
  'rent-vs-buy-calculator': ['RentVsBuyCalculator'],
  'cap-rate-calculator': ['CapRateCalculator'],
  'mortgage-refinance-calculator': ['MortgageRefinanceCalculator'],
  'down-payment-calculator': ['DownPaymentCalculator'],
  'fha-loan-calculator': ['FhaLoanCalculator'],
  'commission-calculator': ['CommissionCalculator'],
  'mortgage-payoff-calculator': ['MortgagePayoffCalculator'],
  'social-security-calculator': ['SocialSecurityCalculator'],
  'currency-calculator': ['CurrencyCalculator'],
  'zakat-calculator': ['ZakatCalculator'],
  'velocity-calculator': ['VelocityCalculator'],
  'power-supply-calculator': ['PowerSupplyCalculator'],
  'binary-calculator': ['BinaryCalculator'],
  'confidence-interval-calculator': ['ConfidenceIntervalCalculator'],
  'scientific-calculator': ['ScientificCalculator'],
  'fraction-calculator': ['FractionCalculator'],
  'percentage-calculator': ['PercentageCalculator'],
  'random-number-generator': ['RandomNumberGenerator'],
  'triangle-calculator': ['TriangleCalculator'],
  'standard-deviation-calculator': ['StandardDeviationCalculator', 'Calculators'],
  'variance-calculator': ['calculators.variance'],
  'mean-calculator': ['calculators.mean'],
  'median-calculator': ['calculators.median'],
  'mode-calculator': ['calculators.mode'],
  'z-score-calculator': ['ZScoreCalculator'],
  't-test-calculator': ['TTestCalculator'],
  'probability-calculator': ['ProbabilityCalculator'],
  'date-calculator': ['DateCalculator'],
  'time-calculator': ['TimeCalculator'],
  'hours-calculator': ['HoursCalculator'],
  'gpa-calculator': ['GpaCalculator'],
  'grade-calculator': ['GradeCalculator'],
  'concrete-calculator': ['ConcreteCalculator'],
  'conversion-calculator': ['ConversionCalculator'],
  'bmi-calculator': ['BmiCalculator'],
  'height-calculator': ['HeightCalculator'],
  'calorie-calculator': ['CalorieCalculator'],
  'body-fat-calculator': ['BodyFatCalculator'],
  'bmr-calculator': ['BMRCalculator'],
  'ideal-weight-calculator': ['IdealWeightCalculator'],
  'healthy-weight-calculator': ['HealthyWeightCalculator'],
  'pace-calculator': ['PaceCalculator'],
  'ovulation-calculator': ['AgeCalculator'],
  'pregnancy-calculator': ['PregnancyCalculator'],
  'pregnancy-conception-calculator': ['PregnancyConceptionCalculator'],
  'due-date-calculator': ['DueDateCalculator'],
  'advanced-sleep-cycle-calculator': ['SleepCalculator'],
  'snow-day-calculator': ['SnowDayCalculator'],
  'age-calculator': ['AgeCalculator'],
  'subnet-calculator': ['SubnetCalculator'],
  'password-generator': ['PasswordGenerator'],
};

const localeMessagesCache = new Map<string, Record<string, any>>();

function loadLocaleMessages(locale: string): Record<string, any> {
  if (localeMessagesCache.has(locale)) {
    return localeMessagesCache.get(locale)!;
  }
  try {
    const filePath = path.join(process.cwd(), 'messages', `${locale}.json`);
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      localeMessagesCache.set(locale, parsed);
      return parsed;
    }
  } catch {
    // ignore
  }
  localeMessagesCache.set(locale, {});
  return {};
}

/**
 * Resolves localized title and description from messages/{locale}.json
 * for calculators backed by bespoke i18n message namespaces.
 */
export function getMessageNamespaceCalcMeta(
  slug: string,
  locale: string,
  parentSlug?: string
): { title?: string; description?: string } {
  if (!locale || locale === 'en') return {};
  const namespaces =
    SLUG_TO_NAMESPACE[slug] || (parentSlug ? SLUG_TO_NAMESPACE[parentSlug] : undefined) || [];
  if (namespaces.length === 0) return {};

  const allMessages = loadLocaleMessages(locale);
  for (const ns of namespaces) {
    let section: any;
    if (ns.includes('.')) {
      const [top, sub] = ns.split('.');
      section = allMessages[top]?.[sub];
    } else {
      section = allMessages[ns];
    }
    if (section && typeof section === 'object') {
      const title = typeof section.title === 'string' ? section.title.trim() : undefined;
      const rawDesc = section.description || section.desc || section.subtitle;
      const description = typeof rawDesc === 'string' ? rawDesc.trim() : undefined;
      if (title || description) {
        return { title, description };
      }
    }
  }
  return {};
}

/**
 * Extracts only the i18n message namespaces required by a specific calculator's
 * client component instead of serializing the entire 85 KB locale dictionary.
 */
export function pickCalculatorMessages(
  calc: Pick<CalculatorDef, 'slug' | 'parentSlug'>,
  allMessages: Record<string, any>
): Record<string, any> {
  const namespaces =
    SLUG_TO_NAMESPACE[calc.slug] ||
    (calc.parentSlug ? SLUG_TO_NAMESPACE[calc.parentSlug] : undefined) ||
    [];
  const picked: Record<string, any> = {};

  for (const ns of namespaces) {
    if (ns.includes('.')) {
      const [top, sub] = ns.split('.');
      if (allMessages[top]?.[sub]) {
        picked[top] = { ...(picked[top] || {}), [sub]: allMessages[top][sub] };
      }
    } else if (allMessages[ns] !== undefined) {
      picked[ns] = allMessages[ns];
    }
  }

  return picked;
}

/**
 * Strips heavy server-only SEO & multi-locale translation payloads from CalculatorDef
 * before passing across the Server-to-Client component boundary.
 */
export function toClientCalcDef(calc: CalculatorDef, locale?: string): CalculatorDef {
  const nsMeta = locale ? getMessageNamespaceCalcMeta(calc.slug, locale, calc.parentSlug) : {};
  const localizedTitle = (locale && calc.translations?.[locale]?.title) || nsMeta.title || calc.title;
  const localizedDesc = (locale && calc.translations?.[locale]?.description) || nsMeta.description || calc.description;

  return {
    slug: calc.slug,
    parentSlug: calc.parentSlug,
    title: localizedTitle,
    category: calc.category,
    description: localizedDesc,
    meta: {
      title: localizedTitle,
      description: localizedDesc,
      keywords: '',
    },
    fields: calc.fields,
    logicModule: calc.logicModule,
    defaultValues: calc.defaultValues,
  };
}
