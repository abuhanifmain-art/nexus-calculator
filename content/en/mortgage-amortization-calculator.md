---
slug: mortgage-amortization-calculator
title: "Mortgage Amortization Calculator (2026): Schedule, Extra Payoff & Tilgung"
metaTitle: "Mortgage Amortization Calculator 2026 — Schedule"
metaDescription: "2026 Mortgage Amortization Calculator: generate yearly & monthly schedules, test extra monthly/lump-sum/bi-weekly payoff, PMI drop-off, 15–30 yr terms & CSV."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "What is a mortgage amortization schedule and why is interest front-loaded?"
    answer: "A mortgage amortization schedule breaks every payment into interest and principal reduction from Month 1 until the loan balance reaches zero. Because interest is charged monthly on the remaining principal, early payments are heavily interest-weighted: on a 400,000 USD 30-year mortgage at 7.00% APR (2,661.21 USD/month P&I), Month 1 sends 2,333.33 USD (87.7%) to interest and only 327.88 USD (12.3%) to principal."
  - question: "When does a 30-year mortgage reach the amortization tipping point?"
    answer: "The amortization tipping point is the exact month when your scheduled principal reduction finally exceeds your interest charge. On a 400,000 USD loan at 7.00% APR over 30 years, the tipping point does not arrive until Month 242 (over 20 years into the loan), whereas shortening to a 15-year term pulls it forward to Month 62."
  - question: "How much does bi-weekly mortgage payoff save on a 400,000 USD loan?"
    answer: "Paying half your monthly P&I every two weeks produces 26 half-payments (13 full payments per year), equal to an extra 221.77 USD/month on a 400,000 USD 7.00% 30-year mortgage. That single habit trims payoff from 360 to 285 months (saving 6 years and 3 months) and eliminates 136,565.95 USD in lifetime interest."
  - question: "How do extra monthly and annual lump-sum principal payments accelerate payoff?"
    answer: "Every extra dollar applied directly to principal permanently erases all future interest that dollar would have generated. Adding 300 USD/month plus 2,000 USD/year to a 400,000 USD 7.00% 30-year mortgage cuts the loan from 360 to 237 months (10 years and 3 months saved), slices Year-10 remaining balance from 343,249.53 USD to 263,390.48 USD, and saves 218,437.98 USD in interest."
  - question: "When does Private Mortgage Insurance (PMI) automatically drop off an amortization schedule?"
    answer: "Under the US Homeowners Protection Act (HPA), conventional borrowers can request PMI cancellation once scheduled or accelerated payments reach 80% Loan-to-Value (LTV) based on original home value, and lenders must automatically terminate PMI at 78% LTV. Making early extra principal payments accelerates the month your balance crosses that 78%–80% threshold."
  - question: "How does Canadian semi-annual mortgage compounding differ from US monthly compounding?"
    answer: "US and European fixed mortgages divide the nominal rate by 12, whereas Canadian fixed-rate mortgages legally compound semi-annually, yielding a slightly lower effective monthly rate: (1 + i/2)^(1/6) - 1. On a 400,000 CAD 25-year loan at 5.50%, the effective monthly rate is 0.4532% (vs. 0.4583% monthly), setting monthly P&I at 2,441.57 CAD with 356,750.00 CAD remaining at the 5-year renewal."
  - question: "How does German initial repayment (Anfänglicher Tilgungssatz) work compared to fixed-term mortgages?"
    answer: "Instead of picking a fixed 30-year payoff horizon, German Baufinanzierung sets a constant annual annuity equal to Sollzins plus initial Tilgung %. On a 350,000 EUR mortgage at 3.60% interest and 2.0% initial Tilgung (1,633.33 EUR/month), payoff takes 344 months and leaves 265,891.66 EUR Restschuld at Year 10; lifting Tilgung to 3.0% plus 5,000 EUR/year Sondertilgung slashes Year-10 Restschuld to 164,744.95 EUR."
  - question: "Should I make extra principal payments or refinance into a shorter mortgage term?"
    answer: "Extra principal payments give you flexibility without closing costs, while refinancing into a 15-year or 20-year note often unlocks a lower contractual interest rate. Compare closing-cost breakeven against extra-payment savings—if a shorter term reduces your APR by 0.50% to 0.75% and you plan to keep the home beyond breakeven, refinancing usually wins."
---

Understanding how your mortgage balance actually declines over time is the single highest-leverage insight in personal finance. Most borrowers see only the headline monthly payment, overlooking that nearly nine out of ten dollars in Year 1 of a 30-year 7% loan go strictly to bank interest rather than home equity.

Our 2026 **Mortgage Amortization Calculator** models the complete month-by-month and year-by-year payoff mechanics across **US/EU monthly compounding**, **Canadian semi-annual compounding**, and **German Tilgungssatz** (initial repayment rate) conventions. You can test extra monthly principal, annual lump-sum prepayments (*Sondertilgung*), one-time windfalls, bi-weekly schedules, automatic PMI drop-off at 78% LTV, Year-5/10 renewal rate-shock stress tests, and export full CSV schedules.

## Fixed-Rate Mortgage Amortization Formula

Under standard level-payment amortization (French annuity system), your constant monthly Principal & Interest (`M`) is derived from loan principal `P`, periodic monthly interest rate `r`, and total monthly periods `n`:

$$M = P \cdot \frac{r(1+r)^n}{(1+r)^n - 1}$$

For US and Eurozone loans, `r = APR / 12`. For Canadian fixed-rate mortgages, statutory semi-annual compounding sets `r = (1 + APR / 2)^(1/6) - 1`. Every month `k`, the lender charges `Interest_k = Balance_(k-1) × r`, and only the remainder `Principal_k = M - Interest_k` reduces your debt. Because `Balance` shrinks slowly at first, interest dominates the early years and equity accelerates exponentially late in the schedule.

To explore how periodic compounding and installment math generalize across all debt instruments, pair this schedule with our [Mortgage Calculator](/en/calculators/mortgage-calculator), [Amortization Calculator](/en/calculators/amortization-calculator), [Loan Calculator](/en/calculators/loan-calculator), and [Payment Calculator](/en/calculators/payment-calculator).

## Verified 2026 Amortization Benchmarks (400,000 USD at 7.00% APR)

Below are exact engine outputs for a 400,000 USD mortgage (500,000 USD home value, 80% starting LTV, 7.00% nominal APR) across 15-, 20-, 25-, and 30-year terms plus two popular acceleration strategies:

| Strategy (400,000 USD @ 7.00%) | Monthly P&I (+ Extra) | Month-1 Principal / Interest | Tipping Month (`k*`) | Year-10 Balance | Payoff Time | Lifetime Interest (Saved) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **30-Yr Baseline** | 2,661.21 USD | 327.88 / 2,333.33 USD | Month 242 | 343,249.53 USD | 30 yrs 0 mos | 558,035.59 USD (0 USD) |
| **30-Yr Bi-Weekly Payoff** | 2,661.21 (+221.77 eq.) | 327.88 + extra / 2,333.33 | Month 167 | 304,864.95 USD | 23 yrs 9 mos | 421,469.64 USD (136,565.95 USD) |
| **30-Yr +300/mo & +2,000/yr** | 2,961.21 (+2,000/yr) | 627.88 / 2,333.33 USD | Month 12 | 263,390.48 USD | 19 yrs 9 mos | 339,597.61 USD (218,437.98 USD) |
| **25-Yr Fixed Term** | 2,827.12 USD | 493.78 / 2,333.33 USD | Month 182 | 314,533.59 USD | 25 yrs 0 mos | 448,135.04 USD (109,900.56 USD) |
| **20-Yr Fixed Term** | 3,101.20 USD | 767.86 / 2,333.33 USD | Month 122 | 267,094.68 USD | 20 yrs 0 mos | 344,286.98 USD (213,748.61 USD) |
| **15-Yr Fixed Term** | 3,595.31 USD | 1,261.98 / 2,333.33 USD | Month 62 | 181,570.48 USD | 15 yrs 0 mos | 247,156.36 USD (310,879.24 USD) |

Look closely at the **Year-10 checkpoint** on the 30-year baseline: after writing **319,345 USD** in P&I checks over an entire decade, the borrower has paid **262,594.73 USD** in interest and reduced principal by just **56,750.47 USD**, leaving **343,249.53 USD** still owed. By contrast, adding 300 USD/month plus a 2,000 USD annual tax-refund prepayment lifts 10-year principal reduction to **136,609.52 USD** and eliminates more than **10 years** of payments.

## The Amortization Tipping Point & Equity Acceleration

Every homeowner should monitor their **amortization tipping point**—the month when principal repayment finally overtakes interest inside the scheduled payment. At 7.00% APR on a 30-year loan, you do not cross that crossover line until **Month 242** (two-thirds of the way through the mortgage).

Three levers pull that inflection point forward dramatically:

- **Choosing a Shorter Term:** Moving from 30 years to 15 years raises monthly P&I by 934.10 USD (at identical 7% rates, and even less when factoring the typical 0.50%–0.75% 15-year rate discount) while cutting lifetime interest by **310,879.24 USD** and shifting the tipping point to Month 62. Run a full 3-way comparison including DIY hybrid flexibility with our [15-Year Mortgage Calculator](/en/calculators/15-year-mortgage-calculator).
- **Bi-Weekly Half-Payments:** Switching to 26 bi-weekly half-payments adds one extra full monthly payment per year without feeling like a major budget squeeze, cutting **75 months** and **136,565.95 USD** in interest.
- **Targeting Early Principal & PMI Elimination:** Because interest compounds over remaining months, 1,000 USD of extra principal in Year 2 eliminates far more total interest than 1,000 USD paid in Year 22—and on low-down-payment loans, accelerating to 78%–80% LTV cancels monthly PMI years early. Check upfront equity sizing with our [Down Payment Calculator](/en/calculators/down-payment-calculator) and loan-type comparisons via our [FHA Loan Calculator](/en/calculators/fha-loan-calculator) and [VA Loan Calculator](/en/calculators/va-loan-calculator).

## Cross-Border Conventions: Canada Semi-Annual & German Tilgung

Not every mortgage market amortizes like a US 30-year fixed note. Our calculator includes native modes for international standards:

- **Canadian Semi-Annual Compounding (5-Year Renewal Risk):** On a 400,000 CAD 25-year mortgage at 5.50% nominal rate, semi-annual compounding produces an effective monthly rate of **0.4532%** and monthly P&I of **2,441.57 CAD** (Month-1 principal 628.89 CAD, tipping point Month 148, total interest 332,469.78 CAD). At the Year-5 renewal checkpoint, **356,750.00 CAD** remains; if renewal rates jump to 6.50%, monthly P&I rises to **2,641.74 CAD**. Explore full CMHC insurance and Canadian closing rules in our [Canadian Mortgage Calculator](/en/calculators/canadian-mortgage-calculator).
- **German Annuitätendarlehen (Tilgungssatz & Zinsbindung):** On a 350,000 EUR home loan at 3.60% Sollzins, choosing **2.0% initial Tilgung** sets monthly P&I at **1,633.33 EUR** (344-month payoff, Year-10 Restschuld **265,891.66 EUR**, total interest **211,411.50 EUR**), exposing the borrower to a jump to **1,828.20 EUR/month** if Anschlusszins hits 5.0%. Raising initial Tilgung to **3.0%** plus **5,000 EUR/year Sondertilgung** (1,925.00 EUR/month) trims payoff to **201 months**, cuts Year-10 Restschuld to **164,744.95 EUR**, and slashes total interest to **116,923.68 EUR**.

## Refinancing, Affordability & Full Household Planning

Before committing extra cash to mortgage prepayment, evaluate opportunity cost, liquidity buffers, and debt ratios across your broader balance sheet:

- **Refinance & Home Equity Strategy:** When rates drop 0.75%–1.00% below your note rate, test closing-cost breakeven in our [Mortgage Refinance Calculator](/en/calculators/mortgage-refinance-calculator) or compare tapping built-up equity via the [HELOC Calculator](/en/calculators/heloc-calculator).
- **Qualifying Ratios & Buying vs. Renting:** Verify front-end and back-end qualification thresholds with the [House Affordability Calculator](/en/calculators/house-affordability-calculator), [Debt-to-Income Ratio Calculator](/en/calculators/debt-to-income-ratio-calculator), and [Rent vs. Buy Calculator](/en/calculators/rent-vs-buy-calculator).
- **True Borrowing Cost & Wealth Tracking:** Compare nominal rates against fee-adjusted effective costs with our [APR Calculator](/en/calculators/apr-calculator), [Interest Rate Calculator](/en/calculators/interest-rate-calculator), [Simple Interest Calculator](/en/calculators/simple-interest-calculator), and [Compound Interest Calculator](/en/calculators/compound-interest-calculator). Track how mortgage payoff grows total wealth alongside inflation and cash flow using the [Net Worth Calculator](/en/calculators/net-worth-calculator), [Budget Calculator](/en/calculators/budget-calculator), [Inflation Calculator](/en/calculators/inflation-calculator), and [Finance Calculator](/en/calculators/finance-calculator).

## Frequently Asked Questions

### What is a mortgage amortization schedule and why is interest front-loaded?

A mortgage amortization schedule breaks every payment into interest and principal reduction from Month 1 until the loan balance reaches zero. Because interest is charged monthly on the remaining principal, early payments are heavily interest-weighted: on a 400,000 USD 30-year mortgage at 7.00% APR (2,661.21 USD/month P&I), Month 1 sends 2,333.33 USD (87.7%) to interest and only 327.88 USD (12.3%) to principal.

### When does a 30-year mortgage reach the amortization tipping point?

The amortization tipping point is the exact month when your scheduled principal reduction finally exceeds your interest charge. On a 400,000 USD loan at 7.00% APR over 30 years, the tipping point does not arrive until Month 242 (over 20 years into the loan), whereas shortening to a 15-year term pulls it forward to Month 62.

### How much does bi-weekly mortgage payoff save on a 400,000 USD loan?

Paying half your monthly P&I every two weeks produces 26 half-payments (13 full payments per year), equal to an extra 221.77 USD/month on a 400,000 USD 7.00% 30-year mortgage. That single habit trims payoff from 360 to 285 months (saving 6 years and 3 months) and eliminates 136,565.95 USD in lifetime interest.

### How do extra monthly and annual lump-sum principal payments accelerate payoff?

Every extra dollar applied directly to principal permanently erases all future interest that dollar would have generated. Adding 300 USD/month plus 2,000 USD/year to a 400,000 USD 7.00% 30-year mortgage cuts the loan from 360 to 237 months (10 years and 3 months saved), slices Year-10 remaining balance from 343,249.53 USD to 263,390.48 USD, and saves 218,437.98 USD in interest.

### When does Private Mortgage Insurance (PMI) automatically drop off an amortization schedule?

Under the US Homeowners Protection Act (HPA), conventional borrowers can request PMI cancellation once scheduled or accelerated payments reach 80% Loan-to-Value (LTV) based on original home value, and lenders must automatically terminate PMI at 78% LTV. Making early extra principal payments accelerates the month your balance crosses that 78%–80% threshold.

### How does Canadian semi-annual mortgage compounding differ from US monthly compounding?

US and European fixed mortgages divide the nominal rate by 12, whereas Canadian fixed-rate mortgages legally compound semi-annually, yielding a slightly lower effective monthly rate: (1 + i/2)^(1/6) - 1. On a 400,000 CAD 25-year loan at 5.50%, the effective monthly rate is 0.4532% (vs. 0.4583% monthly), setting monthly P&I at 2,441.57 CAD with 356,750.00 CAD remaining at the 5-year renewal.

### How does German initial repayment (Anfänglicher Tilgungssatz) work compared to fixed-term mortgages?

Instead of picking a fixed 30-year payoff horizon, German Baufinanzierung sets a constant annual annuity equal to Sollzins plus initial Tilgung %. On a 350,000 EUR mortgage at 3.60% interest and 2.0% initial Tilgung (1,633.33 EUR/month), payoff takes 344 months and leaves 265,891.66 EUR Restschuld at Year 10; lifting Tilgung to 3.0% plus 5,000 EUR/year Sondertilgung slashes Year-10 Restschuld to 164,744.95 EUR.

### Should I make extra principal payments or refinance into a shorter mortgage term?

Extra principal payments give you flexibility without closing costs, while refinancing into a 15-year or 20-year note often unlocks a lower contractual interest rate. Compare closing-cost breakeven against extra-payment savings—if a shorter term reduces your APR by 0.50% to 0.75% and you plan to keep the home beyond breakeven, refinancing usually wins.
