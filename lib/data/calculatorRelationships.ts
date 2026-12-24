// ═══════════════════════════════════════════════════════
// CALCULATOR SEMANTIC RELATIONSHIP GRAPH
// ═══════════════════════════════════════════════════════
// Maps each calculator slug to its semantically related calculators.
// Used by:
//   - Category landing pages for "Related Tools" sidebar
//   - Individual calculator pages for "You may also like"
//   - Internal linking for SEO PageRank distribution
//   - Future recommendation engine
//
// Rules for adding relationships:
//   1. Each calculator should have 3-8 related entries
//   2. Relationships should be SEMANTIC, not just same-category
//   3. Bidirectional: if A relates to B, B should relate to A
// ═══════════════════════════════════════════════════════

export const calculatorRelationships: Record<string, string[]> = {
  // ─── Financial: Mortgage & Housing ───────────────
  'mortgage-calculator': [
    'mortgage-amortization-calculator', 'amortization-calculator', 'interest-rate-calculator', 'interest-calculator',
    'motorcycle-loan-calculator', 'debt-consolidation-calculator', 'personal-loan-calculator', 'payment-calculator',
    'rent-calculator', 'budget-calculator', 'bond-calculator', 'house-affordability-calculator',
    'down-payment-calculator', 'fha-loan-calculator', 'va-mortgage-calculator', 'loan-calculator',
    'rent-vs-buy-calculator', 'commission-calculator', 'mortgage-payoff-calculator', 'finance-calculator'
  ],
  'canadian-mortgage-calculator': [
    "mortgage-calculator",
    "mortgage-amortization-calculator",
    "rent-calculator",
    "amortization-calculator",
    "bond-calculator",
    "motorcycle-loan-calculator",
    "payment-calculator",
    "credit-cards-payoff",
    "house-affordability-calculator",
    "down-payment-calculator",
    "interest-rate-calculator",
    "budget-calculator",
  ],
  'amortization-calculator': [
    'mortgage-amortization-calculator', 'rv-loan-calculator', 'personal-loan-calculator', 'auto-loan-calculator',
    'debt-consolidation-calculator', 'boat-loan-calculator', 'lease-calculator', 'payment-calculator',
    'motorcycle-loan-calculator', 'interest-calculator', 'mortgage-calculator', 'mortgage-payoff-calculator',
    'loan-calculator', 'canadian-mortgage-calculator', 'debt-payoff-calculator'
  ],
  'mortgage-amortization-calculator': [
    'mortgage-calculator', 'amortization-calculator', 'rent-calculator', 'rv-loan-calculator',
    'motorcycle-loan-calculator', 'boat-loan-calculator', 'personal-loan-calculator', 'payment-calculator',
    'mortgage-payoff-calculator', 'house-affordability-calculator', 'down-payment-calculator', 'canadian-mortgage-calculator',
    'bond-calculator', 'loan-calculator'
  ],
  'house-affordability-calculator': [
    'rent-calculator', 'mortgage-amortization-calculator', 'hourly-to-salary-calculator', 'biweekly-salary-calculator',
    'debt-consolidation-calculator', 'budget-calculator', 'lease-calculator', 'personal-loan-calculator',
    'amortization-calculator', 'mortgage-calculator', 'down-payment-calculator', 'debt-to-income-ratio-calculator',
    'fha-loan-calculator', 'va-mortgage-calculator', 'income-tax-calculator', 'rent-vs-buy-calculator',
    'mortgage-payoff-calculator'
  ],
  'down-payment-calculator': [
    'high-yield-savings-calculator', 'mortgage-amortization-calculator', 'rent-calculator', 'motorcycle-loan-calculator',
    'auto-loan-calculator', 'rv-loan-calculator', 'personal-loan-calculator', 'payment-calculator',
    'amortization-calculator', 'future-value-calculator', 'budget-calculator', 'mortgage-calculator',
    'house-affordability-calculator', 'fha-loan-calculator', 'va-mortgage-calculator', 'loan-calculator',
    'savings-calculator'
  ],
  'fha-loan-calculator': [
    "mortgage-amortization-calculator",
    "rent-calculator",
    "bond-calculator",
    "motorcycle-loan-calculator",
    "rv-loan-calculator",
    "boat-loan-calculator",
    "credit-cards-payoff",
    "mortgage-calculator",
    "down-payment-calculator",
    "house-affordability-calculator",
    "va-mortgage-calculator",
    "loan-calculator",
    "apr-calculator",
    "amortization-calculator",
  ],
  'va-mortgage-calculator': [
    "mortgage-calculator",
    "mortgage-amortization-calculator",
    "amortization-calculator",
    "bond-calculator",
    "motorcycle-loan-calculator",
    "boat-loan-calculator",
    "payment-calculator",
    "credit-cards-payoff",
    "house-affordability-calculator",
    "fha-loan-calculator",
    "loan-calculator",
    "down-payment-calculator",
    "rent-vs-buy-calculator",
    "mortgage-payoff-calculator",
    "rent-calculator",
  ],
  'rent-calculator': [
    "rent-vs-buy-calculator",
    "mortgage-amortization-calculator",
    "budget-calculator",
    "credit-card-minimum-payment-calculator",
    "debt-consolidation-calculator",
    "hourly-to-salary-calculator",
    "salary-calculator",
    "savings-calculator",
    "high-yield-savings-calculator",
    "biweekly-salary-calculator",
    "mortgage-calculator",
    "income-tax-calculator",
    "house-affordability-calculator",
  ],
  'rental-property-calculator': [
    "mortgage-amortization-calculator",
    "bond-calculator",
    "rent-calculator",
    "irr-calculator",
    "future-value-calculator",
    "vat-calculator",
    "credit-cards-payoff",
    "mortgage-calculator",
    "real-estate-calculator",
    "depreciation-calculator",
    "investment-calculator",
  ],
  'real-estate-calculator': [
    "margin-calculator",
    "mortgage-amortization-calculator",
    "rent-calculator",
    "irr-calculator",
    "bond-calculator",
    "vat-calculator",
    "savings-calculator",
    "credit-cards-payoff",
    "mortgage-calculator",
    "estate-tax-calculator",
    "commission-calculator",
    "rental-property-calculator",
    "investment-calculator",
  ],
  'heloc-calculator': [
    'interest-rate-calculator', 'rv-loan-calculator', 'amortization-calculator', 'credit-card-minimum-payment-calculator',
    'debt-consolidation-calculator', 'boat-loan-calculator', 'personal-loan-calculator', 'payment-calculator',
    'mortgage-amortization-calculator', 'interest-calculator', 'mortgage-calculator', 'loan-calculator',
    'apr-calculator', 'house-affordability-calculator'
  ],
  'rent-vs-buy-calculator': [
    'rent-calculator', 'mortgage-amortization-calculator', 'hourly-to-salary-calculator', 'amortization-calculator',
    'irr-calculator', 'biweekly-salary-calculator', 'lease-calculator', 'salary-calculator',
    'investment-calculator', 'mortgage-calculator', 'house-affordability-calculator', 'va-mortgage-calculator',
    'mortgage-payoff-calculator'
  ],
  'mortgage-payoff-calculator': [
    'mortgage-amortization-calculator', 'motorcycle-loan-calculator', 'biweekly-salary-calculator', 'rv-loan-calculator',
    'debt-consolidation-calculator', 'boat-loan-calculator', 'personal-loan-calculator', 'payment-calculator',
    'amortization-calculator', 'mortgage-calculator', 'house-affordability-calculator', 'rent-vs-buy-calculator',
    'va-mortgage-calculator'
  ],

  // ─── Financial: Loans ────────────────────────────
  'loan-calculator': [
    'personal-loan-calculator', 'interest-calculator', 'auto-loan-calculator', 'debt-consolidation-calculator',
    'boat-loan-calculator', 'vat-calculator', 'lease-calculator', 'payment-calculator',
    'rv-loan-calculator', 'amortization-calculator', 'mortgage-calculator', 'student-loan-calculator',
    'commission-calculator', 'cd-calculator', 'tip-calculator', 'zakat-calculator',
    'finance-calculator'
  ],
  'auto-loan-calculator': [
    'interest-rate-calculator', 'motorcycle-loan-calculator', 'rv-loan-calculator', 'amortization-calculator',
    'boat-loan-calculator', 'vat-calculator', 'lease-calculator', 'personal-loan-calculator',
    'used-car-loan-calculator', 'new-car-loan-calculator', 'cash-back-vs-low-interest-calculator', 'loan-calculator',
    'payment-calculator', 'finance-calculator'
  ],
  'used-car-loan-calculator': [
    'auto-loan-calculator', 'interest-rate-calculator', 'motorcycle-loan-calculator', 'amortization-calculator',
    'rv-loan-calculator', 'boat-loan-calculator', 'lease-calculator', 'payment-calculator',
    'new-car-loan-calculator', 'loan-calculator', 'depreciation-calculator'
  ],
  'new-car-loan-calculator': [
    'auto-loan-calculator', 'interest-rate-calculator', 'motorcycle-loan-calculator', 'rv-loan-calculator',
    'amortization-calculator', 'boat-loan-calculator', 'lease-calculator', 'payment-calculator',
    'used-car-loan-calculator', 'cash-back-vs-low-interest-calculator', 'loan-calculator'
  ],
  'motorcycle-loan-calculator': [
    'auto-loan-calculator', 'interest-rate-calculator', 'rv-loan-calculator', 'amortization-calculator',
    'boat-loan-calculator', 'lease-calculator', 'payment-calculator', 'loan-calculator',
    'used-car-loan-calculator'
  ],
  'rv-loan-calculator': [
    'auto-loan-calculator', 'boat-loan-calculator', 'motorcycle-loan-calculator',
    'amortization-calculator', 'interest-rate-calculator', 'debt-consolidation-calculator', 'lease-calculator', 'loan-calculator', 'payment-calculator'
  ],
  'personal-loan-calculator': [
    'rv-loan-calculator', 'auto-loan-calculator', 'margin-calculator', 'amortization-calculator',
    'credit-card-minimum-payment-calculator', 'debt-consolidation-calculator', 'lease-calculator', 'payment-calculator',
    'interest-rate-calculator', 'mortgage-amortization-calculator', 'budget-calculator', 'loan-calculator',
    'apr-calculator'
  ],
  'student-loan-calculator': [
    'rv-loan-calculator', 'amortization-calculator', 'mortgage-amortization-calculator', 'credit-card-minimum-payment-calculator',
    'budget-calculator', 'debt-consolidation-calculator', 'personal-loan-calculator', 'payment-calculator',
    'biweekly-salary-calculator', 'loan-calculator', 'college-cost-calculator', 'debt-payoff-calculator',
    'simple-interest-calculator'
  ],
  'business-loan-calculator': [
    'rv-loan-calculator', 'amortization-calculator', 'irr-calculator', 'debt-consolidation-calculator',
    'vat-calculator', 'boat-loan-calculator', 'lease-calculator', 'personal-loan-calculator',
    'loan-calculator', 'margin-calculator', 'apr-calculator', 'payment-calculator'
  ],
  'boat-loan-calculator': [
    'auto-loan-calculator', 'rv-loan-calculator', 'amortization-calculator', 'motorcycle-loan-calculator',
    'debt-consolidation-calculator', 'budget-calculator', 'lease-calculator', 'loan-calculator', 'apr-calculator', 'payment-calculator'
  ],
  'lease-calculator': [
    'auto-loan-calculator', 'margin-calculator', 'motorcycle-loan-calculator', 'rv-loan-calculator',
    'boat-loan-calculator', 'vat-calculator', 'personal-loan-calculator', 'payment-calculator',
    'interest-rate-calculator', 'loan-calculator', 'depreciation-calculator', 'finance-calculator'
  ],

  // ─── Financial: Interest & Savings ───────────────
  'interest-calculator': [
    'high-yield-savings-calculator', 'dividend-reinvestment-calculator', 'credit-card-minimum-payment-calculator', 'auto-loan-calculator',
    'amortization-calculator', 'future-value-calculator', 'personal-loan-calculator', 'payment-calculator',
    'boat-loan-calculator', 'compound-interest-calculator', 'interest-rate-calculator', 'simple-interest-calculator',
    'loan-calculator', 'savings-calculator', 'cd-calculator'
  ],
  'compound-interest-calculator': [
    "interest-calculator",
    "high-yield-savings-calculator",
    "dividend-reinvestment-calculator",
    "bond-calculator",
    "investment-calculator",
    "future-value-calculator",
    "finance-calculator",
    "credit-cards-payoff",
    "simple-interest-calculator",
    "savings-calculator",
    "cd-calculator",
    "zakat-calculator",
    "currency-calculator",
    "irr-calculator",
  ],
  'simple-interest-calculator': [
    "interest-calculator",
    "dividend-reinvestment-calculator",
    "personal-loan-calculator",
    "debt-consolidation-calculator",
    "credit-card-minimum-payment-calculator",
    "future-value-calculator",
    "payment-calculator",
    "credit-cards-payoff",
    "boat-loan-calculator",
    "compound-interest-calculator",
    "loan-calculator",
    "interest-rate-calculator",
    "present-value-calculator",
    "motorcycle-loan-calculator",
  ],
  'interest-rate-calculator': [
    'interest-calculator', 'rv-loan-calculator', 'personal-loan-calculator', 'amortization-calculator',
    'credit-card-minimum-payment-calculator', 'boat-loan-calculator', 'lease-calculator', 'payment-calculator',
    'auto-loan-calculator', 'debt-consolidation-calculator', 'apr-calculator', 'compound-interest-calculator',
    'loan-calculator', 'mortgage-calculator', 'cd-calculator'
  ],
  'savings-calculator': [
    'interest-calculator', 'high-yield-savings-calculator', 'dividend-reinvestment-calculator', 'interest-rate-calculator',
    'future-value-calculator', 'currency-calculator', 'personal-loan-calculator', 'salary-calculator',
    'investment-calculator', 'budget-calculator', 'irr-calculator', 'compound-interest-calculator',
    'retirement-calculator', 'college-cost-calculator', 'cd-calculator'
  ],
  'high-yield-savings-calculator': [
    'savings-calculator', 'interest-calculator', 'margin-calculator', 'rent-calculator',
    'interest-rate-calculator', 'budget-calculator', 'personal-loan-calculator', 'salary-calculator',
    'cd-calculator', 'inflation-calculator', 'compound-interest-calculator', 'bond-calculator',
    'investment-calculator', 'dividend-reinvestment-calculator', 'future-value-calculator', 'income-tax-calculator',
    'currency-calculator'
  ],
  'certificate-of-deposit-calculator': [
    "high-yield-savings-calculator",
    "interest-calculator",
    "cd-calculator",
    "bond-calculator",
    "interest-rate-calculator",
    "future-value-calculator",
    "credit-cards-payoff",
    "savings-calculator",
    "inflation-calculator",
    "compound-interest-calculator",
  ],
  'apr-calculator': [
    'interest-rate-calculator', 'personal-loan-calculator', 'credit-card-minimum-payment-calculator', 'auto-loan-calculator',
    'amortization-calculator', 'boat-loan-calculator', 'lease-calculator', 'payment-calculator',
    'rv-loan-calculator', 'interest-calculator', 'debt-consolidation-calculator', 'loan-calculator',
    'mortgage-calculator', 'credit-cards-payoff'
  ],

  // ─── Financial: Investment & Retirement ──────────
  'investment-calculator': [
    "interest-calculator",
    "dividend-reinvestment-calculator",
    "bond-calculator",
    "irr-calculator",
    "future-value-calculator",
    "currency-calculator",
    "salary-calculator",
    "credit-cards-payoff",
    "compound-interest-calculator",
    "retirement-calculator",
    "mutual-fund-calculator",
    "average-return-calculator",
    "rent-vs-buy-calculator",
    "commission-calculator",
    "cd-calculator",
    "zakat-calculator",
    "finance-calculator",
    "budget-calculator",
  ],
  'dividend-reinvestment-calculator': [
    "high-yield-savings-calculator",
    "interest-calculator",
    "investment-calculator",
    "future-value-calculator",
    "bond-calculator",
    "hourly-to-salary-calculator",
    "salary-calculator",
    "credit-cards-payoff",
    "compound-interest-calculator",
    "retirement-calculator",
    "roth-ira-calculator",
    "mutual-fund-calculator",
    "inflation-calculator",
    "401k-calculator",
    "savings-calculator",
    "irr-calculator",
  ],
  'irr-calculator': [
    "investment-calculator",
    "dividend-reinvestment-calculator",
    "margin-calculator",
    "interest-rate-calculator",
    "future-value-calculator",
    "currency-calculator",
    "credit-cards-payoff",
    "savings-calculator",
    "rental-property-calculator",
    "finance-calculator",
    "compound-interest-calculator",
    "average-return-calculator",
    "real-estate-calculator",
    "present-value-calculator",
  ],
  'retirement-calculator': [
    "hourly-to-salary-calculator",
    "biweekly-salary-calculator",
    "mortgage-amortization-calculator",
    "investment-calculator",
    "irr-calculator",
    "dividend-reinvestment-calculator",
    "salary-calculator",
    "credit-cards-payoff",
    "401k-calculator",
    "roth-ira-calculator",
    "annuity-calculator",
    "social-security-calculator",
    "early-retirement-fire-calculator",
    "age-calculator",
    "cd-calculator",
    "future-value-calculator",
  ],
  '401k-calculator': [
    "hourly-to-salary-calculator",
    "biweekly-salary-calculator",
    "investment-calculator",
    "dividend-reinvestment-calculator",
    "future-value-calculator",
    "irr-calculator",
    "salary-calculator",
    "savings-calculator",
    "roth-ira-calculator",
    "compound-interest-calculator",
    "rmd-calculator",
    "retirement-calculator",
  ],
  'roth-ira-calculator': [
    "hourly-to-salary-calculator",
    "biweekly-salary-calculator",
    "investment-calculator",
    "dividend-reinvestment-calculator",
    "future-value-calculator",
    "irr-calculator",
    "salary-calculator",
    "savings-calculator",
    "retirement-calculator",
    "income-tax-calculator",
    "rmd-calculator",
    "401k-calculator",
  ],
  'rmd-calculator': [
    "hourly-to-salary-calculator",
    "biweekly-salary-calculator",
    "dividend-reinvestment-calculator",
    "investment-calculator",
    "future-value-calculator",
    "budget-calculator",
    "salary-calculator",
    "savings-calculator",
    "roth-ira-calculator",
    "retirement-calculator",
    "annuity-calculator",
    "age-calculator",
    "401k-calculator",
  ],
  'annuity-calculator': [
    "bond-calculator",
    "hourly-to-salary-calculator",
    "dividend-reinvestment-calculator",
    "future-value-calculator",
    "irr-calculator",
    "investment-calculator",
    "salary-calculator",
    "savings-calculator",
    "retirement-calculator",
    "present-value-calculator",
    "finance-calculator",
    "annuity-payout-calculator",
  ],
  'annuity-payout-calculator': [
    "interest-rate-calculator",
    "bond-calculator",
    "hourly-to-salary-calculator",
    "dividend-reinvestment-calculator",
    "future-value-calculator",
    "irr-calculator",
    "salary-calculator",
    "savings-calculator",
    "retirement-calculator",
    "present-value-calculator",
    "social-security-calculator",
    "rmd-calculator",
    "annuity-calculator",
  ],
  'mutual-fund-calculator': [
    "investment-calculator",
    "dividend-reinvestment-calculator",
    "bond-calculator",
    "irr-calculator",
    "future-value-calculator",
    "currency-calculator",
    "credit-cards-payoff",
    "savings-calculator",
    "average-return-calculator",
    "compound-interest-calculator",
  ],
  'bond-calculator': [
    "interest-rate-calculator",
    "interest-calculator",
    "investment-calculator",
    "dividend-reinvestment-calculator",
    "irr-calculator",
    "future-value-calculator",
    "finance-calculator",
    "credit-cards-payoff",
    "present-value-calculator",
    "compound-interest-calculator",
    "cd-calculator",
    "currency-calculator",
    "high-yield-savings-calculator",
  ],
  'average-return-calculator': [
    "investment-calculator",
    "irr-calculator",
    "dividend-reinvestment-calculator",
    "bond-calculator",
    "future-value-calculator",
    "currency-calculator",
    "credit-cards-payoff",
    "savings-calculator",
    "mutual-fund-calculator",
    "compound-interest-calculator",
  ],
  'future-value-calculator': [
    "high-yield-savings-calculator",
    "interest-calculator",
    "bond-calculator",
    "irr-calculator",
    "investment-calculator",
    "dividend-reinvestment-calculator",
    "credit-cards-payoff",
    "savings-calculator",
    "compound-interest-calculator",
    "annuity-calculator",
    "finance-calculator",
    "present-value-calculator",
    "currency-calculator",
  ],
  'present-value-calculator': [
    "high-yield-savings-calculator",
    "interest-calculator",
    "future-value-calculator",
    "irr-calculator",
    "dividend-reinvestment-calculator",
    "currency-calculator",
    "credit-cards-payoff",
    "savings-calculator",
    "annuity-calculator",
    "finance-calculator",
    "compound-interest-calculator",
    "bond-calculator",
  ],
  'finance-calculator': [
    'interest-calculator', 'interest-rate-calculator', 'personal-loan-calculator', 'currency-calculator',
    'irr-calculator', 'amortization-calculator', 'lease-calculator', 'payment-calculator',
    'auto-loan-calculator', 'future-value-calculator', 'vat-calculator', 'present-value-calculator',
    'loan-calculator', 'compound-interest-calculator', 'annuity-calculator'
  ],

  // ─── Financial: Tax & Income ─────────────────────
  'income-tax-calculator': [
    'biweekly-salary-calculator', 'mortgage-amortization-calculator', 'vat-calculator', 'credit-card-minimum-payment-calculator',
    'budget-calculator', 'currency-calculator', 'personal-loan-calculator', 'salary-calculator',
    'dividend-reinvestment-calculator', 'sales-tax-calculator', 'marriage-tax-calculator', 'estate-tax-calculator',
    'roth-ira-calculator', 'commission-calculator'
  ],
  'salary-calculator': [
    'rent-calculator', 'budget-calculator', 'credit-card-minimum-payment-calculator', 'debt-consolidation-calculator',
    'vat-calculator', 'currency-calculator', 'personal-loan-calculator', 'payment-calculator',
    'biweekly-salary-calculator', 'income-tax-calculator', 'debt-to-income-ratio-calculator', 'retirement-calculator',
    'social-security-calculator', 'commission-calculator', 'hours-calculator', 'time-calculator'
  ],
  'biweekly-salary-calculator': [
    'hourly-to-salary-calculator', 'high-yield-savings-calculator', 'rent-calculator', 'budget-calculator',
    'personal-loan-calculator', 'bond-calculator', 'payment-calculator', 'salary-calculator',
    'margin-calculator', 'income-tax-calculator', '401k-calculator', 'hours-calculator',
    'retirement-calculator', 'dividend-reinvestment-calculator', 'currency-calculator', 'marriage-tax-calculator',
    'debt-to-income-ratio-calculator'
  ],
  'hourly-to-salary-calculator': [
    'biweekly-salary-calculator', 'high-yield-savings-calculator', 'rent-calculator', 'margin-calculator',
    'budget-calculator', 'bond-calculator', 'personal-loan-calculator', 'salary-calculator',
    'income-tax-calculator', 'hours-calculator', '401k-calculator', 'retirement-calculator',
    'currency-calculator', 'dividend-reinvestment-calculator', 'debt-to-income-ratio-calculator'
  ],
  'sales-tax-calculator': [
    "vat-calculator",
    "margin-calculator",
    "auto-loan-calculator",
    "rv-loan-calculator",
    "currency-calculator",
    "boat-loan-calculator",
    "lease-calculator",
    "credit-cards-payoff",
    "income-tax-calculator",
    "percent-off-calculator",
    "inflation-calculator",
    "commission-calculator",
    "tip-calculator",
    "biweekly-salary-calculator",
  ],
  'vat-calculator': [
    "sales-tax-calculator",
    "margin-calculator",
    "interest-rate-calculator",
    "currency-calculator",
    "hourly-to-salary-calculator",
    "lease-calculator",
    "credit-cards-payoff",
    "savings-calculator",
    "percentage-calculator",
    "commission-calculator",
    "business-loan-calculator",
    "percent-off-calculator",
    "income-tax-calculator",
  ],
  'marriage-tax-calculator': [
    "bond-calculator",
    "mortgage-amortization-calculator",
    "credit-card-minimum-payment-calculator",
    "vat-calculator",
    "budget-calculator",
    "biweekly-salary-calculator",
    "salary-calculator",
    "credit-cards-payoff",
    "income-tax-calculator",
    "social-security-calculator",
    "estate-tax-calculator",
    "hourly-to-salary-calculator",
  ],
  'estate-tax-calculator': [
    "hourly-to-salary-calculator",
    "biweekly-salary-calculator",
    "mortgage-amortization-calculator",
    "vat-calculator",
    "dividend-reinvestment-calculator",
    "investment-calculator",
    "salary-calculator",
    "credit-cards-payoff",
    "income-tax-calculator",
    "marriage-tax-calculator",
    "real-estate-calculator",
    "depreciation-calculator",
    "future-value-calculator",
  ],
  'social-security-calculator': [
    "bond-calculator",
    "dividend-reinvestment-calculator",
    "hourly-to-salary-calculator",
    "biweekly-salary-calculator",
    "future-value-calculator",
    "budget-calculator",
    "savings-calculator",
    "salary-calculator",
    "annuity-payout-calculator",
    "age-calculator",
    "income-tax-calculator",
    "retirement-calculator",
  ],
  'commission-calculator': [
    'motorcycle-loan-calculator', 'biweekly-salary-calculator', 'vat-calculator', 'margin-calculator',
    'currency-calculator', 'investment-calculator', 'lease-calculator', 'salary-calculator',
    'hourly-to-salary-calculator', 'income-tax-calculator', 'sales-tax-calculator', 'loan-calculator',
    'real-estate-calculator'
  ],

  // ─── Financial: Debt ─────────────────────────────
  'debt-payoff-calculator': [
    'personal-loan-calculator', 'credit-card-minimum-payment-calculator', 'debt-consolidation-calculator', 'amortization-calculator',
    'biweekly-salary-calculator', 'budget-calculator', 'payment-calculator', 'salary-calculator',
    'auto-loan-calculator', 'credit-cards-payoff', 'loan-calculator', 'student-loan-calculator'
  ],
  'debt-consolidation-calculator': [
    'personal-loan-calculator', 'bond-calculator', 'credit-card-minimum-payment-calculator', 'auto-loan-calculator',
    'amortization-calculator', 'budget-calculator', 'lease-calculator', 'payment-calculator',
    'motorcycle-loan-calculator', 'debt-payoff-calculator', 'credit-cards-payoff', 'interest-rate-calculator'
  ],
  'credit-cards-payoff': [
    'personal-loan-calculator', 'credit-card-minimum-payment-calculator', 'debt-consolidation-calculator', 'biweekly-salary-calculator',
    'budget-calculator', 'boat-loan-calculator', 'payment-calculator', 'salary-calculator',
    'motorcycle-loan-calculator', 'debt-payoff-calculator', 'apr-calculator', 'interest-calculator'
  ],
  'credit-card-minimum-payment-calculator': [
    'interest-rate-calculator', 'personal-loan-calculator', 'bond-calculator', 'debt-consolidation-calculator',
    'budget-calculator', 'amortization-calculator', 'lease-calculator', 'payment-calculator',
    'motorcycle-loan-calculator', 'credit-cards-payoff', 'debt-payoff-calculator', 'apr-calculator',
    'debt-to-income-ratio-calculator'
  ],
  'debt-to-income-ratio-calculator': [
    'auto-loan-calculator', 'personal-loan-calculator', 'credit-card-minimum-payment-calculator', 'budget-calculator',
    'debt-consolidation-calculator', 'boat-loan-calculator', 'lease-calculator', 'payment-calculator',
    'rv-loan-calculator', 'house-affordability-calculator', 'mortgage-calculator', 'salary-calculator',
    'loan-calculator'
  ],

  // ─── Financial: Budget & Other ───────────────────
  'budget-calculator': [
    'rent-calculator', 'biweekly-salary-calculator', 'personal-loan-calculator', 'credit-card-minimum-payment-calculator',
    'debt-consolidation-calculator', 'vat-calculator', 'lease-calculator', 'payment-calculator',
    'auto-loan-calculator', 'high-yield-savings-calculator', 'currency-calculator', 'salary-calculator',
    'debt-to-income-ratio-calculator', 'income-tax-calculator', 'retirement-calculator', 'cd-calculator'
  ],
  'payment-calculator': [
    'interest-calculator', 'personal-loan-calculator', 'rv-loan-calculator', 'credit-card-minimum-payment-calculator',
    'amortization-calculator', 'debt-consolidation-calculator', 'lease-calculator', 'salary-calculator',
    'auto-loan-calculator', 'budget-calculator', 'loan-calculator', 'mortgage-calculator',
    'finance-calculator'
  ],
  'inflation-calculator': [
    "high-yield-savings-calculator",
    "interest-calculator",
    "dividend-reinvestment-calculator",
    "investment-calculator",
    "future-value-calculator",
    "currency-calculator",
    "salary-calculator",
    "credit-cards-payoff",
    "irr-calculator",
    "compound-interest-calculator",
    "present-value-calculator",
    "vat-calculator",
  ],
  'margin-calculator': [
    'vat-calculator', 'hourly-to-salary-calculator', 'motorcycle-loan-calculator', 'bond-calculator',
    'currency-calculator', 'irr-calculator', 'lease-calculator', 'finance-calculator', 'sales-tax-calculator', 'percent-off-calculator', 'business-loan-calculator', 'commission-calculator'
  ],
  'percent-off-calculator': [
    "motorcycle-loan-calculator",
    "margin-calculator",
    "vat-calculator",
    "credit-card-minimum-payment-calculator",
    "currency-calculator",
    "budget-calculator",
    "lease-calculator",
    "credit-cards-payoff",
    "sales-tax-calculator",
    "inflation-calculator",
    "percentage-calculator",
    "tip-calculator",
    "hourly-to-salary-calculator",
  ],
  'depreciation-calculator': [
    "motorcycle-loan-calculator",
    "auto-loan-calculator",
    "rv-loan-calculator",
    "vat-calculator",
    "investment-calculator",
    "irr-calculator",
    "lease-calculator",
    "savings-calculator",
    "rental-property-calculator",
    "real-estate-calculator",
  ],
  'cash-back-vs-low-interest-calculator': [
    'credit-card-minimum-payment-calculator', 'motorcycle-loan-calculator', 'rv-loan-calculator', 'auto-loan-calculator',
    'debt-consolidation-calculator', 'budget-calculator', 'lease-calculator', 'personal-loan-calculator',
    'apr-calculator', 'credit-cards-payoff', 'interest-rate-calculator', 'loan-calculator'
  ],
  'college-cost-calculator': [
    "biweekly-salary-calculator",
    "future-value-calculator",
    "budget-calculator",
    "dividend-reinvestment-calculator",
    "investment-calculator",
    "credit-card-minimum-payment-calculator",
    "personal-loan-calculator",
    "savings-calculator",
    "compound-interest-calculator",
    "student-loan-calculator",
  ],
  'tip-calculator': [
    "hourly-to-salary-calculator",
    "vat-calculator",
    "biweekly-salary-calculator",
    "credit-card-minimum-payment-calculator",
    "currency-calculator",
    "budget-calculator",
    "salary-calculator",
    "savings-calculator",
    "percent-off-calculator",
    "percentage-calculator",
    "loan-calculator",
    "sales-tax-calculator",
  ],
  'zakat-calculator': [
    "hourly-to-salary-calculator",
    "investment-calculator",
    "bond-calculator",
    "currency-calculator",
    "vat-calculator",
    "dividend-reinvestment-calculator",
    "credit-cards-payoff",
    "savings-calculator",
    "loan-calculator",
    "percentage-calculator",
    "compound-interest-calculator",
  ],
  'projectile-motion-calculator': [
    'velocity-calculator', 'acceleration-calculator', 'force-calculator',
    'momentum-calculator', 'kinetic-energy-calculator', 'potential-energy-calculator',
    'free-fall-calculator', 'work-calculator', 'power-calculator'
  ],
  'velocity-calculator': [
    'acceleration-calculator', 'pace-calculator', 'time-calculator',
    'projectile-motion-calculator', 'force-calculator', 'momentum-calculator',
    'kinetic-energy-calculator', 'free-fall-calculator'
  ],
  'acceleration-calculator': [
    'velocity-calculator', 'time-calculator', 'projectile-motion-calculator', 'force-calculator',
    'momentum-calculator', 'kinetic-energy-calculator', 'potential-energy-calculator',
    'free-fall-calculator', 'work-calculator', 'power-calculator'
  ],
  'force-calculator': [
    'acceleration-calculator', 'velocity-calculator', 'momentum-calculator',
    'kinetic-energy-calculator', 'potential-energy-calculator', 'work-calculator',
    'power-calculator', 'weight-calculator', 'projectile-motion-calculator'
  ],
  'momentum-calculator': [
    'velocity-calculator', 'acceleration-calculator', 'force-calculator',
    'projectile-motion-calculator', 'kinetic-energy-calculator', 'potential-energy-calculator',
    'work-calculator', 'power-calculator', 'free-fall-calculator'
  ],
  'kinetic-energy-calculator': [
    'velocity-calculator', 'acceleration-calculator', 'force-calculator',
    'momentum-calculator', 'potential-energy-calculator', 'work-calculator',
    'power-calculator', 'projectile-motion-calculator', 'free-fall-calculator'
  ],
  'potential-energy-calculator': [
    'kinetic-energy-calculator', 'velocity-calculator', 'acceleration-calculator',
    'force-calculator', 'momentum-calculator', 'work-calculator',
    'power-calculator', 'projectile-motion-calculator', 'free-fall-calculator'
  ],
  'free-fall-calculator': [
    'projectile-motion-calculator', 'velocity-calculator', 'acceleration-calculator', 'time-calculator',
    'force-calculator', 'momentum-calculator', 'kinetic-energy-calculator',
    'potential-energy-calculator', 'work-calculator', 'power-calculator'
  ],
  'work-calculator': [
    'force-calculator', 'power-calculator', 'time-calculator', 'kinetic-energy-calculator',
    'potential-energy-calculator', 'momentum-calculator', 'velocity-calculator',
    'acceleration-calculator', 'free-fall-calculator', 'projectile-motion-calculator'
  ],
  'power-calculator': [
    'work-calculator', 'force-calculator', 'time-calculator', 'velocity-calculator',
    'acceleration-calculator', 'momentum-calculator', 'kinetic-energy-calculator',
    'potential-energy-calculator', 'free-fall-calculator', 'projectile-motion-calculator'
  ],
  'density-calculator': [
    'force-calculator', 'potential-energy-calculator', 'kinetic-energy-calculator',
    'work-calculator', 'power-calculator', 'momentum-calculator',
    'velocity-calculator', 'acceleration-calculator', 'free-fall-calculator'
  ],
  'weight-calculator': [
    'force-calculator', 'density-calculator', 'potential-energy-calculator',
    'kinetic-energy-calculator', 'work-calculator', 'power-calculator',
    'momentum-calculator', 'velocity-calculator', 'acceleration-calculator', 'free-fall-calculator'
  ],
  'ohms-law-calculator': [
    'power-calculator', 'force-calculator', 'density-calculator',
    'weight-calculator', 'work-calculator', 'potential-energy-calculator',
    'kinetic-energy-calculator', 'momentum-calculator', 'velocity-calculator'
  ],
  'voltage-calculator': [
    "ohms-law-calculator",
    "power-supply-calculator",
    "power-calculator",
    "force-calculator",
    "density-calculator",
    "weight-calculator",
    "work-calculator",
    "finance-calculator",
    "kinetic-energy-calculator",
    "momentum-calculator",
    "potential-energy-calculator",
  ],
  'current-calculator': [
    'voltage-calculator', 'ohms-law-calculator', 'power-supply-calculator', 'power-calculator',
    'force-calculator', 'density-calculator', 'weight-calculator',
    'work-calculator', 'potential-energy-calculator', 'kinetic-energy-calculator'
  ],
  'resistance-calculator': [
    'current-calculator', 'voltage-calculator', 'ohms-law-calculator',
    'power-calculator', 'force-calculator', 'density-calculator',
    'weight-calculator', 'work-calculator', 'potential-energy-calculator'
  ],
  'electrical-power-calculator': [
    'power-supply-calculator', 'resistance-calculator', 'current-calculator', 'voltage-calculator',
    'ohms-law-calculator', 'power-calculator', 'force-calculator',
    'density-calculator', 'weight-calculator', 'work-calculator'
  ],
  'electrical-energy-calculator': [
    'electrical-power-calculator', 'power-supply-calculator', 'resistance-calculator', 'current-calculator',
    'voltage-calculator', 'ohms-law-calculator', 'power-calculator',
    'force-calculator', 'density-calculator', 'weight-calculator'
  ],
  'voltage-drop-calculator': [
    "electrical-energy-calculator",
    "electrical-power-calculator",
    "power-supply-calculator",
    "resistance-calculator",
    "current-calculator",
    "voltage-calculator",
    "ohms-law-calculator",
    "finance-calculator",
    "force-calculator",
    "density-calculator",
    "power-calculator",
  ],
  'wire-resistance-calculator': [
    'voltage-drop-calculator', 'electrical-energy-calculator', 'electrical-power-calculator', 'power-supply-calculator',
    'resistance-calculator', 'current-calculator', 'voltage-calculator',
    'ohms-law-calculator', 'power-calculator', 'force-calculator'
  ],
  'electricity-cost-calculator': [
    "electrical-energy-calculator",
    "electrical-power-calculator",
    "power-supply-calculator",
    "voltage-drop-calculator",
    "wire-resistance-calculator",
    "resistance-calculator",
    "cap-rate-calculator",
    "finance-calculator",
    "ohms-law-calculator",
    "power-calculator",
    "voltage-calculator",
    "current-calculator",
  ],
  'led-resistor-calculator': [
    'ohms-law-calculator', 'power-supply-calculator', 'voltage-calculator', 'current-calculator',
    'resistance-calculator', 'electrical-power-calculator', 'electricity-cost-calculator',
    'wire-resistance-calculator', 'voltage-drop-calculator', 'electrical-energy-calculator'
  ],
  'power-supply-calculator': [
    'ups-calculator', 'battery-runtime-calculator', 'power-factor-calculator',
    'electrical-power-calculator', 'electricity-cost-calculator', 'electrical-energy-calculator',
    'ohms-law-calculator', 'led-resistor-calculator', 'voltage-drop-calculator'
  ],
  'power-factor-calculator': [
    'electrical-power-calculator', 'power-supply-calculator', 'electrical-energy-calculator',
    'ohms-law-calculator', 'voltage-calculator', 'current-calculator',
    'resistance-calculator', 'voltage-drop-calculator', 'wire-resistance-calculator', 'electricity-cost-calculator'
  ],
  'battery-runtime-calculator': [
    "power-supply-calculator",
    "power-factor-calculator",
    "electrical-power-calculator",
    "electrical-energy-calculator",
    "ohms-law-calculator",
    "voltage-calculator",
    "current-calculator",
    "finance-calculator",
    "voltage-drop-calculator",
    "wire-resistance-calculator",
    "electricity-cost-calculator",
    "time-calculator",
    "resistance-calculator",
  ],
  'ups-calculator': [
    'battery-runtime-calculator', 'power-supply-calculator', 'power-factor-calculator',
    'electrical-power-calculator', 'electrical-energy-calculator', 'ohms-law-calculator',
    'voltage-calculator', 'current-calculator', 'resistance-calculator', 'voltage-drop-calculator', 'wire-resistance-calculator', 'electricity-cost-calculator'
  ],
  'inverter-calculator': [
    'ups-calculator', 'battery-runtime-calculator', 'power-supply-calculator',
    'power-factor-calculator', 'electrical-power-calculator', 'electrical-energy-calculator',
    'ohms-law-calculator', 'voltage-calculator', 'current-calculator',
    'resistance-calculator', 'voltage-drop-calculator', 'wire-resistance-calculator', 'electricity-cost-calculator'
  ],
  'solar-panel-calculator': [
    "inverter-calculator",
    "ups-calculator",
    "battery-runtime-calculator",
    "electricity-cost-calculator",
    "power-supply-calculator",
    "power-factor-calculator",
    "cap-rate-calculator",
    "finance-calculator",
    "ohms-law-calculator",
    "voltage-calculator",
    "current-calculator",
    "resistance-calculator",
    "voltage-drop-calculator",
    "wire-resistance-calculator",
    "electrical-energy-calculator",
    "electrical-power-calculator",
  ],
  'molarity-calculator': [
    'mole-calculator', 'molality-calculator', 'solar-panel-calculator',
    'inverter-calculator', 'battery-runtime-calculator', 'electricity-cost-calculator'
  ],
  'molality-calculator': [
    "mole-calculator",
    "molarity-calculator",
    "solar-panel-calculator",
    "inverter-calculator",
    "battery-runtime-calculator",
    "electricity-cost-calculator",
    "cap-rate-calculator",
  ],
  'mole-calculator': [
    "molar-mass-calculator",
    "molarity-calculator",
    "molality-calculator",
    "solar-panel-calculator",
    "inverter-calculator",
    "battery-runtime-calculator",
    "cap-rate-calculator",
  ],
  'molar-mass-calculator': [
    "percent-composition-calculator",
    "mole-calculator",
    "molarity-calculator",
    "molality-calculator",
    "solar-panel-calculator",
    "inverter-calculator",
    "cap-rate-calculator",
  ],
  'percent-composition-calculator': [
    "molarity-dilution-calculator",
    "molar-mass-calculator",
    "mole-calculator",
    "molarity-calculator",
    "molality-calculator",
    "solar-panel-calculator",
    "finance-calculator",
  ],
  'molarity-dilution-calculator': [
    'dilution-calculator', 'molarity-calculator', 'molality-calculator',
    'mole-calculator', 'molar-mass-calculator', 'percent-composition-calculator'
  ],
  'dilution-calculator': [
    "stoichiometry-calculator",
    "molarity-dilution-calculator",
    "molarity-calculator",
    "molality-calculator",
    "mole-calculator",
    "molar-mass-calculator",
    "cap-rate-calculator",
  ],
  'stoichiometry-calculator': [
    "empirical-formula-calculator",
    "mole-calculator",
    "molar-mass-calculator",
    "molarity-calculator",
    "molality-calculator",
    "percent-composition-calculator",
    "cap-rate-calculator",
  ],
  'empirical-formula-calculator': [
    "molecular-formula-calculator",
    "percent-composition-calculator",
    "molar-mass-calculator",
    "mole-calculator",
    "stoichiometry-calculator",
    "molarity-calculator",
    "cap-rate-calculator",
  ],
  'molecular-formula-calculator': [
    "balancing-chemical-equations-calculator",
    "empirical-formula-calculator",
    "molar-mass-calculator",
    "percent-composition-calculator",
    "mole-calculator",
    "stoichiometry-calculator",
    "cap-rate-calculator",
  ],
  'balancing-chemical-equations-calculator': [
    'ph-calculator', 'stoichiometry-calculator', 'molecular-formula-calculator',
    'empirical-formula-calculator', 'molar-mass-calculator', 'molarity-calculator'
  ],
  'ph-calculator': [
    'poh-calculator', 'molarity-calculator', 'dilution-calculator',
    'molarity-dilution-calculator', 'stoichiometry-calculator', 'balancing-chemical-equations-calculator'
  ],
  'poh-calculator': [
    'pka-calculator', 'ph-calculator', 'molarity-calculator',
    'dilution-calculator', 'molarity-dilution-calculator', 'stoichiometry-calculator'
  ],
  'pka-calculator': [
    'henderson-hasselbalch-equation-calculator', 'ph-calculator', 'poh-calculator',
    'molarity-calculator', 'dilution-calculator', 'stoichiometry-calculator'
  ],
  'henderson-hasselbalch-equation-calculator': [
    'buffer-calculator', 'pka-calculator', 'ph-calculator',
    'poh-calculator', 'molarity-calculator', 'dilution-calculator'
  ],
  'buffer-calculator': [
    'acid-base-calculator', 'henderson-hasselbalch-equation-calculator', 'pka-calculator',
    'ph-calculator', 'poh-calculator', 'molarity-calculator'
  ],
  'acid-base-calculator': [
    'ka-calculator', 'buffer-calculator', 'henderson-hasselbalch-equation-calculator',
    'pka-calculator', 'ph-calculator', 'poh-calculator'
  ],
  'ka-calculator': [
    'kb-calculator', 'pka-calculator', 'acid-base-calculator', 'buffer-calculator',
    'henderson-hasselbalch-equation-calculator', 'ph-calculator', 'poh-calculator'
  ],
  'kb-calculator': [
    'equilibrium-constant-calculator', 'ka-calculator', 'pka-calculator', 'acid-base-calculator',
    'buffer-calculator', 'henderson-hasselbalch-equation-calculator'
  ],
  'equilibrium-constant-calculator': [
    'ksp-calculator', 'ka-calculator', 'kb-calculator', 'acid-base-calculator',
    'buffer-calculator', 'henderson-hasselbalch-equation-calculator'
  ],
  'ksp-calculator': [
    'solubility-calculator', 'equilibrium-constant-calculator', 'ka-calculator', 'kb-calculator',
    'acid-base-calculator', 'buffer-calculator'
  ],
  'solubility-calculator': [
    'nernst-equation-calculator', 'ksp-calculator', 'equilibrium-constant-calculator', 'ka-calculator',
    'kb-calculator', 'acid-base-calculator'
  ],
  'nernst-equation-calculator': [
    'electrochemical-cell-calculator', 'equilibrium-constant-calculator', 'ksp-calculator', 'solubility-calculator',
    'ka-calculator', 'kb-calculator'
  ],
  'electrochemical-cell-calculator': [
    'cell-potential-calculator', 'nernst-equation-calculator', 'equilibrium-constant-calculator', 'ksp-calculator',
    'solubility-calculator', 'ka-calculator'
  ],
  'cell-potential-calculator': [
    'faradays-law-calculator', 'electrochemical-cell-calculator', 'nernst-equation-calculator', 'equilibrium-constant-calculator',
    'ksp-calculator', 'solubility-calculator'
  ],
  'faradays-law-calculator': [
    'electrolysis-calculator', 'cell-potential-calculator', 'electrochemical-cell-calculator', 'nernst-equation-calculator',
    'ksp-calculator', 'stoichiometry-calculator'
  ],
  'electrolysis-calculator': [
    'gibbs-free-energy-calculator', 'faradays-law-calculator', 'cell-potential-calculator', 'electrochemical-cell-calculator',
    'nernst-equation-calculator', 'ksp-calculator'
  ],
  'gibbs-free-energy-calculator': [
    'enthalpy-calculator', 'equilibrium-constant-calculator', 'cell-potential-calculator', 'nernst-equation-calculator',
    'electrochemical-cell-calculator', 'electrolysis-calculator'
  ],
  'enthalpy-calculator': [
    'heat-of-reaction-calculator', 'gibbs-free-energy-calculator', 'equilibrium-constant-calculator', 'stoichiometry-calculator',
    'cell-potential-calculator', 'electrochemical-cell-calculator'
  ],
  'heat-of-reaction-calculator': [
    'hess-law-calculator', 'enthalpy-calculator', 'gibbs-free-energy-calculator', 'equilibrium-constant-calculator',
    'stoichiometry-calculator', 'mole-calculator'
  ],
  'hess-law-calculator': [
    'calorimetry-calculator', 'heat-of-reaction-calculator', 'enthalpy-calculator', 'gibbs-free-energy-calculator',
    'equilibrium-constant-calculator', 'stoichiometry-calculator'
  ],
  'calorimetry-calculator': [
    'specific-heat-calculator', 'hess-law-calculator', 'heat-of-reaction-calculator', 'enthalpy-calculator',
    'gibbs-free-energy-calculator', 'stoichiometry-calculator'
  ],
  'specific-heat-calculator': [
    'ideal-gas-law-calculator', 'calorimetry-calculator', 'hess-law-calculator', 'heat-of-reaction-calculator',
    'enthalpy-calculator', 'gibbs-free-energy-calculator'
  ],
  'ideal-gas-law-calculator': [
    "combined-gas-law-calculator",
    "specific-heat-calculator",
    "calorimetry-calculator",
    "hess-law-calculator",
    "stoichiometry-calculator",
    "mole-calculator",
    "cap-rate-calculator",
  ],
  'combined-gas-law-calculator': [
    "boyles-law-calculator",
    "ideal-gas-law-calculator",
    "specific-heat-calculator",
    "calorimetry-calculator",
    "hess-law-calculator",
    "stoichiometry-calculator",
    "cap-rate-calculator",
  ],
  'boyles-law-calculator': [
    'charles-law-calculator', 'combined-gas-law-calculator', 'ideal-gas-law-calculator', 'specific-heat-calculator',
    'calorimetry-calculator', 'stoichiometry-calculator'
  ],
  'charles-law-calculator': [
    'boyles-law-calculator', 'combined-gas-law-calculator', 'ideal-gas-law-calculator', 'specific-heat-calculator',
    'calorimetry-calculator', 'mole-calculator'
  ],

  // ─── Health & Fitness ────────────────────────────
  'bmi-calculator': [
    'body-fat-calculator', 'calorie-calculator', 'ideal-weight-calculator', 'age-calculator',
    'healthy-weight-calculator', 'bmr-calculator', 'pace-calculator', 'height-calculator',
    'macro-calculator', 'carbohydrate-calculator'
  ],
  'calorie-calculator': [
    'bmr-calculator', 'body-fat-calculator', 'bmi-calculator', 'age-calculator',
    'healthy-weight-calculator', 'ideal-weight-calculator', 'pace-calculator',
    'height-calculator', 'macro-calculator', 'carbohydrate-calculator'
  ],
  'body-fat-calculator': [
    'bmi-calculator', 'bmr-calculator', 'ideal-weight-calculator', 'age-calculator',
    'healthy-weight-calculator', 'calorie-calculator', 'pace-calculator',
    'height-calculator', 'macro-calculator'
  ],
  'bmr-calculator': [
    'calorie-calculator', 'body-fat-calculator', 'bmi-calculator', 'age-calculator',
    'ideal-weight-calculator', 'pace-calculator', 'macro-calculator', 'carbohydrate-calculator'
  ],
  'ideal-weight-calculator': [
    'bmi-calculator', 'body-fat-calculator', 'calorie-calculator',
    'healthy-weight-calculator', 'bmr-calculator', 'pace-calculator', 'height-calculator',
    'macro-calculator'
  ],
  'healthy-weight-calculator': [
    'bmi-calculator', 'calorie-calculator', 'ideal-weight-calculator',
    'body-fat-calculator', 'bmr-calculator', 'macro-calculator'
  ],
  'pace-calculator': [
    'time-calculator', 'calorie-calculator', 'bmi-calculator', 'bmr-calculator',
    'body-fat-calculator', 'ideal-weight-calculator', 'macro-calculator'
  ],
  'height-calculator': [
    'bmi-calculator', 'ideal-weight-calculator', 'body-fat-calculator',
    'conversion-calculator', 'age-calculator', 'calorie-calculator', 'macro-calculator',
    'carbohydrate-calculator'
  ],
  'macro-calculator': [
    'calorie-calculator', 'bmi-calculator', 'body-fat-calculator',
    'ideal-weight-calculator', 'bmr-calculator', 'pace-calculator', 'carbohydrate-calculator'
  ],
  'carbohydrate-calculator': [
    'macro-calculator', 'calorie-calculator', 'bmi-calculator',
    'bmr-calculator', 'height-calculator'
  ],
  'ovulation-calculator': [
    'pregnancy-calculator', 'pregnancy-conception-calculator', 'due-date-calculator',
    'bmi-calculator', 'calorie-calculator'
  ],
  'pregnancy-calculator': [
    'due-date-calculator', 'ovulation-calculator', 'pregnancy-conception-calculator',
    'age-calculator', 'bmi-calculator', 'calorie-calculator'
  ],
  'pregnancy-conception-calculator': [
    'pregnancy-calculator', 'due-date-calculator', 'ovulation-calculator',
    'bmi-calculator', 'calorie-calculator'
  ],
  'due-date-calculator': [
    "pregnancy-calculator",
    "pregnancy-conception-calculator",
    "ovulation-calculator",
    "age-calculator",
    "date-calculator",
    "finance-calculator",
  ],

  // ─── Math & Science ──────────────────────────────
  'scientific-calculator': [
    "graphing-calculator",
    "fraction-calculator",
    "percentage-calculator",
    "scientific-notation-calculator",
    "statistics-calculator",
    "binary-calculator",
    "cap-rate-calculator",
    "finance-calculator",
    "percent-error-calculator",
    "half-life-calculator",
  ],
  'graphing-calculator': [
    "scientific-calculator",
    "statistics-calculator",
    "standard-deviation-calculator",
    "fraction-calculator",
    "p-value-calculator",
    "finance-calculator",
    "cap-rate-calculator",
  ],
  'fraction-calculator': [
    "percentage-calculator",
    "scientific-calculator",
    "conversion-calculator",
    "graphing-calculator",
    "scientific-notation-calculator",
    "margin-calculator",
    "finance-calculator",
    "cap-rate-calculator",
  ],
  'percentage-calculator': [
    "fraction-calculator",
    "percent-off-calculator",
    "scientific-calculator",
    "margin-calculator",
    "vat-calculator",
    "currency-calculator",
    "cap-rate-calculator",
    "savings-calculator",
    "percent-error-calculator",
    "tip-calculator",
    "zakat-calculator",
    "binary-calculator",
    "sales-tax-calculator",
  ],
  'statistics-calculator': [
    "standard-deviation-calculator",
    "p-value-calculator",
    "graphing-calculator",
    "scientific-calculator",
    "probability-calculator",
    "half-life-calculator",
    "percent-error-calculator",
    "cap-rate-calculator",
    "t-test-calculator",
    "z-score-calculator",
  ],
  'standard-deviation-calculator': [
    'statistics-calculator', 'p-value-calculator', 'scientific-calculator',
    'graphing-calculator', 'variance-calculator', 'percent-error-calculator', 'z-score-calculator', 't-test-calculator'
  ],
  'p-value-calculator': [
    "statistics-calculator",
    "standard-deviation-calculator",
    "scientific-calculator",
    "graphing-calculator",
    "confidence-interval-calculator",
    "z-score-calculator",
    "cap-rate-calculator",
    "finance-calculator",
    "t-test-calculator",
  ],
  'triangle-calculator': [
    "scientific-calculator",
    "conversion-calculator",
    "fraction-calculator",
    "percentage-calculator",
    "graphing-calculator",
    "volume-calculator",
    "finance-calculator",
    "cap-rate-calculator",
  ],
  'scientific-notation-calculator': [
    "scientific-calculator",
    "fraction-calculator",
    "percentage-calculator",
    "graphing-calculator",
    "conversion-calculator",
    "half-life-calculator",
    "cap-rate-calculator",
    "finance-calculator",
    "percent-error-calculator",
  ],
  'half-life-calculator': [
    "scientific-calculator",
    "scientific-notation-calculator",
    "statistics-calculator",
    "triangle-calculator",
    "date-calculator",
    "percent-error-calculator",
    "finance-calculator",
  ],
  'volume-calculator': [
    "density-calculator",
    "liters-to-gallons",
    "cups-to-ml",
    "acres-to-square-feet",
    "conversion-calculator",
    "triangle-calculator",
    "cap-rate-calculator",
    "finance-calculator",
    "concrete-calculator",
  ],
  'percent-error-calculator': [
    "scientific-calculator",
    "percentage-calculator",
    "margin-calculator",
    "standard-deviation-calculator",
    "statistics-calculator",
    "half-life-calculator",
    "cap-rate-calculator",
    "finance-calculator",
    "scientific-notation-calculator",
  ],
  'binary-calculator': [
    "scientific-calculator",
    "scientific-notation-calculator",
    "percentage-calculator",
    "subnet-calculator",
    "ip-subnet-calculator",
    "conversion-calculator",
    "cap-rate-calculator",
    "finance-calculator",
    "mb-to-gb",
  ],
  'z-score-calculator': [
    'standard-deviation-calculator', 'statistics-calculator', 'probability-calculator', 'p-value-calculator', 't-test-calculator', 'variance-calculator', 'confidence-interval-calculator'
  ],
  'variance-calculator': [
    'standard-deviation-calculator', 'statistics-calculator', 'z-score-calculator', 't-test-calculator', 'mean-calculator', 'confidence-interval-calculator'
  ],
  'mean-calculator': [
    'median-calculator', 'mode-calculator', 'standard-deviation-calculator', 'variance-calculator', 'statistics-calculator', 'z-score-calculator', 'confidence-interval-calculator'
  ],
  'median-calculator': [
    "mean-calculator",
    "mode-calculator",
    "standard-deviation-calculator",
    "variance-calculator",
    "statistics-calculator",
    "cap-rate-calculator",
  ],
  'mode-calculator': [
    "mean-calculator",
    "median-calculator",
    "standard-deviation-calculator",
    "variance-calculator",
    "statistics-calculator",
    "cap-rate-calculator",
  ],
  't-test-calculator': [
    "p-value-calculator",
    "statistics-calculator",
    "standard-deviation-calculator",
    "z-score-calculator",
    "confidence-interval-calculator",
    "cap-rate-calculator",
  ],

  'confidence-interval-calculator': [
    'standard-deviation-calculator', 'mean-calculator', 'variance-calculator',
    'z-score-calculator', 't-test-calculator', 'p-value-calculator',
    'statistics-calculator', 'probability-calculator'
  ],

  // ─── Other / Utility ─────────────────────────────
  'age-calculator': [
    "date-calculator",
    "time-calculator",
    "due-date-calculator",
    "hours-calculator",
    "bmi-calculator",
    "height-calculator",
    "finance-calculator",
  ],
  'date-calculator': [
    "age-calculator",
    "time-calculator",
    "hours-calculator",
    "due-date-calculator",
    "hourly-to-salary-calculator",
    "biweekly-salary-calculator",
    "cap-rate-calculator",
    "finance-calculator",
    "pregnancy-calculator",
  ],
  'time-calculator': [
    "hours-calculator",
    "date-calculator",
    "age-calculator",
    "biweekly-salary-calculator",
    "hourly-to-salary-calculator",
    "currency-calculator",
    "salary-calculator",
    "cap-rate-calculator",
    "pace-calculator",
    "conversion-calculator",
  ],
  'hours-calculator': [
    "time-calculator",
    "date-calculator",
    "salary-calculator",
    "hourly-to-salary-calculator",
    "biweekly-salary-calculator",
    "currency-calculator",
    "age-calculator",
    "cap-rate-calculator",
    "pace-calculator",
  ],
  'gpa-calculator': [
    "grade-calculator",
    "percentage-calculator",
    "college-cost-calculator",
    "statistics-calculator",
    "student-loan-calculator",
    "finance-calculator",
    "cap-rate-calculator",
  ],
  'grade-calculator': [
    "gpa-calculator",
    "percentage-calculator",
    "statistics-calculator",
    "college-cost-calculator",
    "fraction-calculator",
    "finance-calculator",
    "cap-rate-calculator",
  ],
  'concrete-calculator': [
    "conversion-calculator",
    "percentage-calculator",
    "triangle-calculator",
    "scientific-calculator",
    "fraction-calculator",
    "volume-calculator",
    "finance-calculator",
    "cap-rate-calculator",
  ],
  'conversion-calculator': [
    'scientific-calculator', 'fraction-calculator', 'percentage-calculator',
    'currency-calculator', 'margin-calculator', 'binary-calculator', 'concrete-calculator', 'volume-calculator',
    'height-calculator', 'ip-subnet-calculator', 'time-calculator'
  ],
  'currency-calculator': [
    "vat-calculator",
    "biweekly-salary-calculator",
    "hourly-to-salary-calculator",
    "budget-calculator",
    "dividend-reinvestment-calculator",
    "investment-calculator",
    "savings-calculator",
    "tip-calculator",
    "conversion-calculator",
    "sales-tax-calculator",
    "percentage-calculator",
    "zakat-calculator",
    "inflation-calculator",
  ],
  'subnet-calculator': [
    "ip-subnet-calculator",
    "binary-calculator",
    "mb-to-gb",
    "conversion-calculator",
    "scientific-calculator",
    "percentage-calculator",
    "finance-calculator",
  ],
  'ip-subnet-calculator': [
    "binary-calculator",
    "subnet-calculator",
    "conversion-calculator",
    "finance-calculator",
    "cap-rate-calculator",
  ],
  'cd-calculator': [
    "high-yield-savings-calculator",
    "interest-calculator",
    "hourly-to-salary-calculator",
    "dividend-reinvestment-calculator",
    "investment-calculator",
    "interest-rate-calculator",
    "finance-calculator",
    "credit-cards-payoff",
    "irr-calculator",
    "savings-calculator",
    "compound-interest-calculator",
    "retirement-calculator",
    "loan-calculator",
    "bond-calculator",
    "budget-calculator",
    "future-value-calculator",
  ],
  // ─── Financial: High-RPM & Programmatic Finance Hubs ───
  's-and-p-500-calculator': [
    "high-yield-savings-calculator",
    "interest-calculator",
    "investment-calculator",
    "margin-calculator",
    "future-value-calculator",
    "irr-calculator",
    "credit-cards-payoff",
    "savings-calculator",
    "inflation-calculator",
    "compound-interest-calculator",
    "dividend-reinvestment-calculator",
  ],
  'early-retirement-fire-calculator': [
    "high-yield-savings-calculator",
    "rent-calculator",
    "margin-calculator",
    "dividend-reinvestment-calculator",
    "budget-calculator",
    "currency-calculator",
    "salary-calculator",
    "credit-cards-payoff",
    "investment-calculator",
    "retirement-calculator",
    "401k-calculator",
    "mortgage-amortization-calculator",
  ],
  '401k-growth-calculator': [
    "high-yield-savings-calculator",
    "interest-calculator",
    "interest-rate-calculator",
    "investment-calculator",
    "biweekly-salary-calculator",
    "future-value-calculator",
    "salary-calculator",
    "savings-calculator",
    "401k-calculator",
    "roth-ira-calculator",
    "retirement-calculator",
  ],
  'roi-calculator': [
    "high-yield-savings-calculator",
    "interest-calculator",
    "irr-calculator",
    "margin-calculator",
    "currency-calculator",
    "vat-calculator",
    "finance-calculator",
    "credit-cards-payoff",
    "compound-interest-calculator",
    "investment-calculator",
    "bond-calculator",
  ],
  'cagr-calculator': [
    "high-yield-savings-calculator",
    "interest-calculator",
    "investment-calculator",
    "irr-calculator",
    "future-value-calculator",
    "margin-calculator",
    "credit-cards-payoff",
    "savings-calculator",
    "average-return-calculator",
    "compound-interest-calculator",
    "dividend-reinvestment-calculator",
  ],
  'net-worth-calculator': [
    "high-yield-savings-calculator",
    "mortgage-amortization-calculator",
    "rent-calculator",
    "budget-calculator",
    "debt-consolidation-calculator",
    "currency-calculator",
    "salary-calculator",
    "credit-cards-payoff",
    "retirement-calculator",
    "savings-calculator",
    "investment-calculator",
  ],
  'rule-of-72-calculator': [
    "high-yield-savings-calculator",
    "interest-calculator",
    "margin-calculator",
    "future-value-calculator",
    "investment-calculator",
    "interest-rate-calculator",
    "finance-calculator",
    "savings-calculator",
    "cd-calculator",
    "inflation-calculator",
    "compound-interest-calculator",
  ],
  'take-home-pay-calculator': [
    'high-yield-savings-calculator', 'rent-calculator', 'biweekly-salary-calculator', 'hourly-to-salary-calculator',
    'budget-calculator', 'margin-calculator', 'personal-loan-calculator', 'salary-calculator',
    'income-tax-calculator', '401k-calculator'
  ],
  'salary-to-hourly-calculator': [
    "high-yield-savings-calculator",
    "rent-calculator",
    "hourly-to-salary-calculator",
    "biweekly-salary-calculator",
    "margin-calculator",
    "budget-calculator",
    "salary-calculator",
    "savings-calculator",
    "hours-calculator",
    "income-tax-calculator",
  ],
  'overtime-pay-calculator': [
    "high-yield-savings-calculator",
    "rent-calculator",
    "hourly-to-salary-calculator",
    "biweekly-salary-calculator",
    "margin-calculator",
    "budget-calculator",
    "salary-calculator",
    "savings-calculator",
    "income-tax-calculator",
    "hours-calculator",
  ],
  'break-even-calculator': [
    "high-yield-savings-calculator",
    "margin-calculator",
    "irr-calculator",
    "vat-calculator",
    "currency-calculator",
    "interest-rate-calculator",
    "savings-calculator",
    "credit-cards-payoff",
    "business-loan-calculator",
    "budget-calculator",
  ],
  'cap-rate-calculator': [
    "high-yield-savings-calculator",
    "mortgage-amortization-calculator",
    "rent-calculator",
    "irr-calculator",
    "margin-calculator",
    "bond-calculator",
    "finance-calculator",
    "savings-calculator",
    "investment-calculator",
    "real-estate-calculator",
    "mortgage-calculator",
    "rental-property-calculator",
    "interest-rate-calculator",
  ],
  'mortgage-refinance-calculator': [
    'mortgage-amortization-calculator', 'rent-calculator', 'interest-rate-calculator', 'amortization-calculator',
    'debt-consolidation-calculator', 'boat-loan-calculator', 'personal-loan-calculator', 'mortgage-calculator',
    'high-yield-savings-calculator', 'mortgage-payoff-calculator'
  ],
  '15-year-mortgage-calculator': [
    "mortgage-calculator",
    "mortgage-amortization-calculator",
    "rent-calculator",
    "amortization-calculator",
    "interest-calculator",
    "budget-calculator",
    "payment-calculator",
    "credit-cards-payoff",
    "30-year-mortgage-calculator",
    "down-payment-calculator",
    "mortgage-payoff-calculator",
    "high-yield-savings-calculator",
  ],
  '30-year-mortgage-calculator': [
    "mortgage-calculator",
    "mortgage-amortization-calculator",
    "rent-calculator",
    "amortization-calculator",
    "interest-calculator",
    "budget-calculator",
    "payment-calculator",
    "finance-calculator",
    "15-year-mortgage-calculator",
    "down-payment-calculator",
    "house-affordability-calculator",
    "high-yield-savings-calculator",
  ],
  'jumbo-mortgage-calculator': [
    "mortgage-calculator",
    "mortgage-amortization-calculator",
    "rent-calculator",
    "amortization-calculator",
    "interest-rate-calculator",
    "bond-calculator",
    "payment-calculator",
    "savings-calculator",
    "high-yield-savings-calculator",
    "house-affordability-calculator",
    "down-payment-calculator",
  ],
  'va-loan-calculator': [
    "interest-rate-calculator",
    "mortgage-amortization-calculator",
    "rent-calculator",
    "mortgage-calculator",
    "amortization-calculator",
    "boat-loan-calculator",
    "payment-calculator",
    "savings-calculator",
    "high-yield-savings-calculator",
    "down-payment-calculator",
    "fha-loan-calculator",
    "va-mortgage-calculator",
  ],
  'snow-day-calculator': [
    'celsius-to-fahrenheit', 'fahrenheit-to-celsius', 'date-calculator',
    'time-calculator', 'mph-to-kmh', 'conversion-calculator'
  ],
  // ─── Automotive & Mileage Converters ─────────────
  'km-to-miles': [
    'lease-calculator', 'auto-loan-calculator', 'miles-to-km',
    'mph-to-kmh', 'liters-to-gallons', 'motorcycle-loan-calculator', 'rv-loan-calculator', 'conversion-calculator'
  ],
  'miles-to-km': [
    'lease-calculator', 'auto-loan-calculator', 'km-to-miles',
    'mph-to-kmh', 'liters-to-gallons', 'motorcycle-loan-calculator', 'rv-loan-calculator', 'conversion-calculator'
  ],
  'liters-to-gallons': [
    'lease-calculator', 'auto-loan-calculator', 'km-to-miles',
    'miles-to-km', 'rv-loan-calculator', 'motorcycle-loan-calculator', 'boat-loan-calculator', 'conversion-calculator'
  ],
  'mph-to-kmh': [
    'lease-calculator', 'auto-loan-calculator', 'km-to-miles',
    'miles-to-km', 'motorcycle-loan-calculator', 'rv-loan-calculator', 'velocity-calculator', 'conversion-calculator'
  ],
  'psi-to-bar': [
    'lease-calculator', 'auto-loan-calculator', 'motorcycle-loan-calculator',
    'rv-loan-calculator', 'used-car-loan-calculator', 'new-car-loan-calculator', 'conversion-calculator', 'force-calculator'
  ]
};

/**
 * Returns related calculator slugs for a given slug.
 * Falls back to same-category calculators if no explicit relationships exist.
 */
export function getRelatedCalculators(slug: string, limit = 6): string[] {
  const explicit = calculatorRelationships[slug];
  if (explicit) return explicit.slice(0, limit);
  return [];
}
