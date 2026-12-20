---
title: "Mortgage Amortization Calculator"
metaTitle: "Mortgage Amortization Calculator 2026 — Schedule"
description: "Calculate monthly mortgage P&I, model extra monthly, lump-sum, and bi-weekly payments, track tipping point and Year-10 balance, and export yearly or monthly CSV schedules."
metaDescription: "2026 Mortgage Amortization Calculator: generate yearly & monthly schedules, test extra monthly/lump-sum/bi-weekly payoff, PMI drop-off, 15–30 yr terms & CSV."
metaKeywords: "mortgage amortization calculator 2026, mortgage amortization schedule, extra principal payment calculator, biweekly mortgage payoff, mortgage tipping point, piti pmi"
faqs:
  - question: "Why does most of my early mortgage payment go toward interest instead of principal?"
    answer: "Each month's interest is charged strictly on your remaining loan balance. On a $400,000 30-year mortgage at 7.0%, Month 1 charges $2,333.33 in interest (87.7% of the $2,661.21 payment) and retires only $327.88 in principal. Your principal share doesn't overtake interest until the tipping point at Month 242 (Year 20, Month 2)."
  - question: "How much does adding $300 extra per month actually save on a $400,000 mortgage at 7%?"
    answer: "Sending $300/month directly to principal on a $400,000, 30-year mortgage at 7.0% shaves exactly 7 years and 9 months (93 payments) off the schedule and eliminates $168,391.20 in total interest—cutting lifetime interest from $558,035.59 down to $389,644.39."
  - question: "How much do bi-weekly mortgage payments save over a 30-year loan?"
    answer: "Paying half your monthly P&I every two weeks delivers 26 half-payments per year—equal to 13 full monthly payments instead of 12 (an extra 1/12th payment monthly). On $400,000 at 7.0% ($221.77/mo equivalent), toggling Bi-Weekly trims 6 years and 3 months off your loan and saves $136,565.95 in interest."
  - question: "What is the impact of a one-time $10,000 lump sum in Year 2 versus later?"
    answer: "Early lump sums eliminate decades of compounding interest. Applying a $10,000 lump sum at Month 24 on a $400,000, 7.0% 30-year mortgage cuts exactly 2 full years off your payoff date and saves $55,823.74 in total interest—more than 5.5× the cash contributed."
  - question: "How does a 15-year mortgage compare mathematically against a 30-year mortgage?"
    answer: "On $400,000, a 15-year mortgage at 6.5% requires $3,484.43/month versus $2,661.21/month on a 30-year at 7.0% (+$823.22/month), but slashes total interest from $558,035.59 to $227,197.30—saving $330,838.29 and building 100% home equity 15 years sooner."
  - question: "Does a mortgage amortization schedule include property taxes, insurance, HOA, and PMI?"
    answer: "Pure loan amortization covers Principal and Interest (P&I), while your actual lender escrow bill includes PITI (Principal, Interest, Taxes, Insurance) plus HOA and PMI if your down payment was under 20%. Expand our optional PITI Escrow & PMI panel to track total monthly outflow and exact automatic PMI drop-off at 78% LTV."
  - question: "How does Canadian mortgage amortization differ from U.S. monthly compounding?"
    answer: "U.S. and Eurozone mortgages use monthly compounding (r = APR / 12), whereas Canadian fixed-rate mortgages legally use semi-annual compounding: r_CA = (1 + APR / 2)^(1/6) - 1. Switch Compounding Basis to Semi-Annual (Canada) in the calculator to compute exact Canadian payments."
  - question: "Should I pay extra toward my mortgage principal or invest surplus cash?"
    answer: "Extra principal payments lock in a guaranteed, risk-free return equal to your mortgage APR. If your mortgage rate is 6.5%–7.5%, prepaying is highly compelling after building a 3-to-6-month emergency fund and capturing employer 401(k) matches. If you hold a legacy 3% mortgage, high-yield savings or diversified investments often beat prepayment."
---

A mortgage is typically the largest debt a household will ever carry, yet most borrowers look only at the monthly payment quote and never inspect the underlying **amortization schedule**. Because fixed-rate mortgages front-load interest onto the highest initial principal balance, early equity builds slowly unless you intentionally accelerate principal reduction.

This 2026 **Mortgage Amortization Calculator** builds complete **yearly and monthly schedules** (including `0%` rate loans), models **extra monthly, annual, lump-sum, and bi-weekly payments**, calculates your exact **tipping point ($k^*$)** and **Year-10 remaining balance**, supports **PITI escrow with automatic 78% LTV PMI drop-off**, switches between **US/EU Monthly, Canadian Semi-Annual, and German `Tilgung %`** standards, and exports clean CSV tables.

## Exact Amortization & Tipping-Point Equations

For loan principal $P$, monthly periodic rate $r$ (`APR / 12` in US/EU, or `(1 + APR / 2)^(1/6) - 1` in Canada), and $n = 12 \times \text{Years}$ monthly payments:

```text
Fixed Monthly P&I:      M   = P × [ r(1 + r)^n ] / [ (1 + r)^n - 1 ]
Month k Interest:       I_k = B_(k-1) × r
Month k Principal:      P_k = (M - I_k) + Extra_k
Tipping Point (P > I):  k*  = ceil( n + 1 - ln(2) / ln(1 + r) )
```

To estimate overall home purchase budgets or compare loan types alongside amortization, pair this tool with our [Mortgage Calculator](/en/calculators/mortgage-calculator), [Amortization Calculator](/en/calculators/amortization-calculator), and [House Affordability Calculator](/en/calculators/house-affordability-calculator).

## Verified Walkthrough: $400,000 Mortgage at 7.00% for 30 Years

Using the calculator's default U.S. preset (**$400,000 principal**, **$500,000 home value / 80% LTV**, **7.00% APR**, **30 years / 360 payments**):

1. **Baseline Monthly P&I:** **`$2,661.21/month`**.
   - **Month 1:** **`$2,333.33`** interest (`87.7%`) vs. **`$327.88`** principal (`12.3%`).
   - **Month 12:** **`$2,311.67`** interest vs. **`$349.54`** principal.
   - **Full Year 1:** Of `$31,934.52` paid in P&I, **`$27,871.28`** goes to interest and only **`$4,063.24`** reduces principal.
2. **Tipping Point & Year-10 Checkpoint:**
   - Principal finally exceeds interest at **Month `242`** (Year 20, Month 2).
   - At **Year 10**, your remaining balance still stands at **`$343,249.53`**—meaning **85.8%** of the original debt remains if you refinance or sell after a decade.
   - Over all 360 months, lifetime interest totals **`$558,035.59`** (`$958,035.59` total P&I).

## Payoff Acceleration & 15-Year vs. 30-Year Comparison (`$400,000` Loan)

| Mortgage Strategy | Monthly P&I Outflow | Payoff Time | Time Saved | Total Interest | Interest Saved |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **30-Yr Baseline (`7.00%`)** | $2,661.21 | 30y 0m | — | $558,035.59 | $0 |
| **30-Yr + `$10,000` Lump Sum (Mo 24)** | $2,661.21 | 28y 0m | **2y 0m** | $502,211.85 | **$55,823.74** |
| **30-Yr Bi-Weekly (`+$221.77/mo` eq.)** | $2,882.98 | 23y 9m | **6y 3m** | $421,469.64 | **$136,565.95** |
| **30-Yr + `$300/mo` Extra Principal** | $2,961.21 | 22y 3m | **7y 9m** | $389,644.39 | **$168,391.20** |
| **15-Yr Fixed (`6.50%`)** | $3,484.43 | 15y 0m | **15y 0m** | $227,197.30 | **$330,838.29** |

Notice the power of early principal attack: adding just **`$300/month`** keeps your contractual obligation flexible while saving **`$168,391.20`** and eliminating **7 years and 9 months** of payments. Test additional prepayment and refinance trade-offs in our [Mortgage Payoff Calculator](/en/calculators/mortgage-payoff-calculator) and [Mortgage Refinance Calculator](/en/calculators/mortgage-refinance-calculator). For UK properties in GBP (£), see our [UK Mortgage Calculator](/en/tools/mortgage-calculator-uk) with Stamp Duty (SDLT/LBTT/LTT), LTV tiers, and 10% ERC checks.

## Related Mortgage, Loan & Homeownership Calculators

- **Core Mortgage & Refinance:** [Mortgage Calculator](/en/calculators/mortgage-calculator) · [Amortization Calculator](/en/calculators/amortization-calculator) · [Mortgage Payoff Calculator](/en/calculators/mortgage-payoff-calculator) · [Mortgage Refinance Calculator](/en/calculators/mortgage-refinance-calculator) · [15-Year Mortgage Calculator](/en/calculators/15-year-mortgage-calculator) · [30-Year Mortgage Calculator](/en/calculators/30-year-mortgage-calculator)
- **Specialized & Regional Mortgages:** [FHA Loan Calculator](/en/calculators/fha-loan-calculator) · [VA Mortgage Calculator](/en/calculators/va-mortgage-calculator) · [Canadian Mortgage Calculator](/en/calculators/canadian-mortgage-calculator) · [HELOC Calculator](/en/calculators/heloc-calculator)
- **Home Buying & Renting:** [House Affordability Calculator](/en/calculators/house-affordability-calculator) · [Down Payment Calculator](/en/calculators/down-payment-calculator) · [Rent vs. Buy Calculator](/en/calculators/rent-vs-buy-calculator) · [Rent Calculator](/en/calculators/rent-calculator)
- **Rates, Debt & Cash Reserves:** [Loan Calculator](/en/calculators/loan-calculator) · [APR Calculator](/en/calculators/apr-calculator) · [Interest Calculator](/en/calculators/interest-calculator) · [Debt-to-Income Ratio Calculator](/en/calculators/debt-to-income-ratio-calculator) · [Budget Calculator](/en/calculators/budget-calculator) · [High-Yield Savings Calculator](/en/calculators/high-yield-savings-calculator)
