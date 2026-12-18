import { ToolConfig } from './types';

export const mortgageCalculatorUkConfig: ToolConfig = {
  slug: "mortgage-calculator-uk",
  title: "UK Mortgage Calculator 2026",
  shortDescription:
    "Calculate UK monthly mortgage repayments, 2025/2026 Stamp Duty (SDLT, LBTT & LTT), LTV tiers, interest-only payments, fixed-to-SVR remortgage shock, offset savings, and 10% overpayment schedules.",
  category: "Financial Calculators",
  keywords: [
    "mortgage calculator uk",
    "mortgage repayment calculator uk",
    "uk mortgage simulator",
    "stamp duty calculator uk",
    "interest only mortgage calculator uk",
    "remortgage calculator uk",
    "tracker mortgage calculator",
    "offset mortgage calculator",
    "first time buyer mortgage calculator uk",
    "buy to let mortgage calculator uk",
  ],
  features: [
    "Exact Repayment (Capital & Interest) and Interest-Only UK mortgage simulation across Monthly, Fortnightly, and Weekly schedules",
    "Built-in 2025/2026 3-nation UK Property Tax calculator: England & NI SDLT (post-1 April 2025 thresholds), Scotland LBTT (+8% ADS), and Wales LTT",
    "Fixed / Tracker Intro Deal (2, 3, 5, or 10 years) vs. Revert Standard Variable Rate (SVR) remortgage shock and balance snapshot",
    "3-layer Overpayment & Offset Mortgage simulator with automatic UK 10% annual Early Repayment Charge (ERC) allowance guard",
    "Bank of England Base Rate stress-test matrix (-0.5%, +1%, +2%, +3%) plus FCA 4.5x salary multiple and Buy-to-Let 125%–145% ICR checks",
    "Real-time UK Loan-to-Value (LTV) pricing bracket diagnostics (≤60%, 75%, 80%, 85%, 90%, 95%) showing exact deposit needed to drop a tier",
    "Interactive dual-curve balance chart, annual & period-by-period schedules, shareable URL scenarios, Print PDF, and Excel-ready UTF-8 CSV export",
  ],
  useCases: [
    "UK First-Time Buyers budgeting deposit, 2025/2026 SDLT (£300k/£500k relief), upfront buying fees, and monthly repayments",
    "Homeowners approaching the end of a 2-year or 5-year fixed deal simulating remaining balance, projected LTV, and SVR payment shock",
    "Buy-to-Let (BTL) investors checking interest-only cash flow, +5% SDLT / +8% LBTT ADS surcharges, gross rental yield, and 5.5% ICR stress tests",
    "Borrowers testing monthly/annual overpayments or linked offset savings while staying inside the standard 10% annual penalty-free ERC allowance",
    "Tracker and variable-rate borrowers stress-testing household budgets against Bank of England rate rises of +1% to +3%",
  ],
  howToSteps: [
    "Enter the Property Value (£), Deposit (£ or %), annual Interest Rate (%), and Mortgage Term, or click a quick UK buyer preset (First-Time Buyer, Home Mover, Remortgage, or Buy-to-Let).",
    "Choose Repayment (Capital & Interest) or Interest-Only and select Monthly, Fortnightly, or Weekly payment frequency.",
    "Select your UK Nation (England & NI SDLT, Scotland LBTT, or Wales LTT) and Buyer Status to calculate exact 2025/2026 Stamp Duty and Total Upfront Cash.",
    "Set an Initial Deal Period (2, 3, 5, or 10 years) and Revert SVR rate to inspect your balance at renewal and potential payment shock.",
    "Expand Advanced Options to model extra overpayments, linked offset savings, lender product fees, FCA 4.5x salary affordability, or Buy-to-Let monthly rent.",
    "Review the 4 interactive tabs (Overview, Stamp Duty, Stress Test, and Schedule) and export your full amortization table as CSV or share via link.",
  ],
  relatedTools: [
    { name: "Mortgage Calculator", slug: "mortgage-calculator" },
    { name: "Amortization Calculator", slug: "amortization-calculator" },
    { name: "Mortgage Payoff Calculator", slug: "mortgage-payoff-calculator" },
    { name: "Mortgage Refinance Calculator", slug: "mortgage-refinance-calculator" },
    { name: "House Affordability Calculator", slug: "house-affordability-calculator" },
    { name: "Down Payment Calculator", slug: "down-payment-calculator" },
  ],
  examples: [
    {
      title: "UK First-Time Buyer (England & NI — Post-April 2025 SDLT)",
      description:
        "A £300,000 purchase with a 10% deposit (£30,000) at 4.50% over 30 years. Under HMRC's post-1 April 2025 rules, First-Time Buyer relief exempts up to £300,000 from SDLT.",
      input:
        "Property Value: £300,000\nDeposit: £30,000 (10%)\nInterest Rate: 4.50% (5-Yr Fix)\nTerm: 30 Years\nRegion: England & NI (First-Time Buyer)",
      output:
        "Mortgage Loan: £270,000 (90.0% LTV)\nMonthly Repayment: £1,368.05\nStamp Duty (SDLT): £0\nTotal Upfront Cash (incl. £2,499 fees): £32,499",
    },
    {
      title: "Buy-to-Let Investor (Interest-Only + 5% Additional SDLT)",
      description:
        "A £280,000 England investment property with a 25% deposit (£70,000) at 5.15% interest-only, £1,450/mo rent, and the 5% additional property SDLT surcharge.",
      input:
        "Property Value: £280,000\nDeposit: £70,000 (25%)\nInterest Rate: 5.15% (Interest-Only)\nMonthly Rent: £1,450\nRegion: England & NI (Additional / BTL)",
      output:
        "Mortgage Loan: £210,000 (75.0% LTV)\nMonthly Interest-Only Payment: £901.25\nStamp Duty (SDLT +5%): £18,000\nGross Yield: 6.21% | ICR @ 5.5% Stress: 151% (Pass)",
    },
  ],
  longDescription: `Use our 2026 UK Mortgage Calculator to calculate Repayment and Interest-Only monthly payments, official 2025/2026 Stamp Duty (England & NI SDLT, Scotland LBTT, Wales LTT), LTV brackets, fixed-to-SVR remortgage shock, offset savings, and 10% penalty-free overpayment schedules.`,
  faq: [
    {
      question: "How are monthly mortgage repayments calculated in the UK?",
      answer:
        "UK Capital & Interest (Repayment) mortgages use the standard monthly annuity formula M = P × [r(1+r)^n] / [(1+r)^n - 1], where P is the loan principal, r is the annual interest rate divided by 12, and n is the total months. Interest-Only mortgages charge M = P × r each month, leaving the original capital balance repayable at the end of the term.",
    },
    {
      question: "What are the current UK Stamp Duty (SDLT) rates for 2025 and 2026?",
      answer:
        "From 1 April 2025 in England and Northern Ireland, standard residential SDLT is 0% up to £125,000, 2% on £125,001–£250,000, 5% on £250,001–£925,000, 10% on £925,001–£1,500,000, and 12% above £1,500,000. Eligible First-Time Buyers pay 0% up to £300,000 and 5% from £300,001 to £500,000 (if the price exceeds £500,000, standard rates apply to the whole price). Additional properties and Buy-to-Let purchases incur a +5% surcharge on every band (plus +2% for non-UK residents).",
    },
    {
      question: "How do Scotland LBTT and Wales LTT differ from England SDLT?",
      answer:
        "Scotland charges Land and Buildings Transaction Tax (LBTT): 0% up to £145,000 (£175,000 for First-Time Buyers), 2% to £250,000, 5% to £325,000, 10% to £750,000, and 12% above £750,000, plus a flat 8% Additional Dwelling Supplement (ADS) on additional homes. Wales charges Land Transaction Tax (LTT): 0% up to £225,000, 6% to £400,000, 7.5% to £750,000, 10% to £1.5m, and 12% above £1.5m, with no separate FTB band and higher progressive rates starting at 5% for additional properties.",
    },
    {
      question: "What happens when my 2-year or 5-year UK fixed mortgage deal ends?",
      answer:
        "When your initial fixed or tracker period expires, your lender automatically moves your remaining balance onto their Standard Variable Rate (SVR), which is typically 2% to 4% higher than competitive fixed deals. Our simulator calculates your projected remaining balance, lower LTV at renewal, and monthly SVR payment shock so you can plan a remortgage 3 to 6 months before expiry.",
    },
    {
      question: "How much can I overpay on a UK mortgage without paying Early Repayment Charges (ERCs)?",
      answer:
        "Most UK fixed-rate mortgages let you overpay up to 10% of your outstanding balance per year penalty-free. Exceeding that cap usually triggers an Early Repayment Charge (ERC) of 1% to 5%. Our calculator monitors every year of your schedule and warns you automatically if your combined monthly, annual, or lump-sum overpayments breach the 10% cap.",
    },
    {
      question: "Why do UK Loan-to-Value (LTV) brackets matter so much?",
      answer:
        "UK mortgage lenders price interest rates in strict LTV tiers: ≤60%, 75%, 80%, 85%, 90%, and 95% LTV. Sitting at 80.5% LTV places your entire loan in the pricier 85% bracket. Adding a small amount to your deposit to cross below 80% or 75% LTV can lower the interest rate on the full balance and save thousands over a 5-year fix.",
    },
    {
      question: "How much can I borrow under UK FCA affordability and Buy-to-Let ICR rules?",
      answer:
        "For residential mortgages, UK lenders regulated by the FCA generally cap borrowing around 4.5 times single or joint gross annual income, subject to expenditure and interest-rate stress tests. For Buy-to-Let (BTL) mortgages, lenders typically require a 25% deposit (75% LTV) and monthly rental income covering 125% (basic-rate / Ltd Co) to 145% (higher-rate taxpayer) of interest payments at a 5.5% stress rate.",
    },
    {
      question: "How does an offset mortgage work in the UK?",
      answer:
        "An offset mortgage links a UK savings account to your mortgage balance. Instead of earning taxable interest on your savings, the savings balance is deducted from your mortgage capital each month when calculating interest—for example, £20,000 in offset savings on a £270,000 mortgage means you only pay interest on £250,000, shortening your term while keeping access to your cash.",
    },
  ],
};
