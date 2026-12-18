---
title: "Amortization Calculator"
metaTitle: "Amortization Calculator — Schedule & Extra Payments"
description: "Generate monthly and annual loan amortization schedules with extra monthly, yearly, or lump-sum payments, biweekly payoff savings, dual charts, and CSV export."
metaDescription: "Free Amortization Calculator with monthly & yearly schedules, extra monthly/annual/lump-sum payoff savings, biweekly option, French/German methods & CSV."
metaKeywords: "amortization calculator, loan amortization schedule, extra payment amortization calculator, mortgage amortization table, biweekly loan payoff, principal and interest schedule"
features:
  - "Complete Annual and Monthly Amortization Schedules with starting balance, principal, interest, extra payment, and calendar payoff dates"
  - "3-Layer Optional Extra Payments: Extra Monthly, Extra Annual (year-end), and One-Time Lump Sum showing exact years & interest saved"
  - "Accelerated Biweekly Payment option (26 half-payments/year) plus 1-click presets for 30-Yr Mortgage, 15-Yr Mortgage, 5-Yr Auto, and 10-Yr Personal loans"
  - "Supports 0% APR financing, Fixed-Payment (French/Annuity) vs Fixed-Principal (German/Decreasing) schedules, and Monthly vs Canadian Semi-Annual compounding"
  - "Dual-Curve Balance Chart (Original vs Accelerated Payoff), Principal > Interest Tipping-Point milestone, and 1-click RFC-4180 CSV export"
faqs:
  - question: "What is loan amortization and how does an amortization schedule work?"
    answer: "Amortization is the process of paying off a fixed-rate loan through equal periodic installments covering both interest and principal. Every month, interest is calculated on the remaining balance; early payments go mostly toward interest, while later payments pay down principal progressively faster until the balance reaches zero."
  - question: "How much can extra monthly or annual payments save on a 30-year mortgage?"
    answer: "Because 100% of every extra payment reduces your remaining principal directly, extra payments compound your savings every month afterward. On a $300,000, 30-year loan at 6.25% APR, adding just $200/month cuts roughly 6 years and 9 months off your term and saves over $96,000 in lifetime interest."
  - question: "What is the 'tipping point' on an amortization schedule?"
    answer: "The tipping point is the exact payment month when the principal portion of your monthly installment first becomes larger than the interest portion. Our calculator automatically flags both your exact Tipping Point month and the month you cross 50% principal paid."
  - question: "How does accelerated biweekly amortization save years of interest?"
    answer: "Paying half your regular monthly payment every two weeks creates 26 half-payments per year—equal to 13 full monthly payments instead of 12. That one extra payment each year goes straight to principal, typically shaving 4–5 years off a 30-year mortgage."
  - question: "What is the difference between Fixed Payment (French) and Fixed Principal (German) amortization?"
    answer: "Fixed Payment (standard US/EU annuity) keeps your total monthly bill identical every month while principal gradually rises. Fixed Principal (German/Linear) splits the borrowed amount evenly across every month plus interest on the remaining balance—starting with a higher initial payment that drops every month and costs significantly less total interest."
  - question: "Why does Canadian mortgage amortization differ slightly from US mortgages?"
    answer: "By Canadian federal law, fixed-rate mortgages compound interest semi-annually (twice per year) rather than monthly. Switching Compounding to 'Semi-Annual (Canadian Mortgage)' converts the stated rate into the exact effective monthly rate r = (1 + APR/2)^(1/6) − 1."
  - question: "Can I generate an amortization schedule for a 0% APR car or personal loan?"
    answer: "Yes. Setting the interest rate to 0% divides the loan amount evenly across the total number of months (P / n) with $0 interest and produces a complete downloadable monthly and yearly schedule."
  - question: "Can I export my amortization table to Excel or Google Sheets?"
    answer: "Yes. Click 'Export CSV' above the schedule table to download an RFC-4180 CSV file containing every month's calendar date, starting balance, scheduled payment, principal, interest, extra payment, ending balance, and cumulative interest."
---

## Complete Loan Amortization Calculator & Payoff Planner

An **amortization schedule** shows where every dollar of your mortgage, auto loan, student loan, or personal loan payment goes from Month 1 through your final payoff date. Even though a standard loan payment never changes, the split between **interest** and **principal** shifts dramatically over time.

Our **Amortization Calculator** lets you model standard loans alongside **3-layer extra payments** (monthly, annual, and one-time lump sums), **accelerated biweekly payments**, **Fixed Payment vs. Fixed Principal** schedules, **Monthly vs. Canadian Semi-Annual compounding**, and **1-click CSV export** for Excel or Google Sheets.

---

## Loan Amortization Formula

For a standard fixed-payment amortizing loan with principal $P$, periodic monthly rate $r$, and $n$ total monthly installments:

$$M = P \times \frac{r(1 + r)^n}{(1 + r)^n - 1}$$

For each month $k = 1, \dots, n$, interest, principal, and ending balance update recursively from the prior ending balance $B_{k-1}$:

$$I_k = B_{k-1} \cdot r, \qquad \text{Principal}_k = M - I_k, \qquad B_k = B_{k-1} - \text{Principal}_k - E_k$$

* **Standard Monthly Compounding (US / EU):** $r = \frac{\text{APR}}{12 \times 100}$
* **Semi-Annual Compounding (Canada Fixed Mortgages):** $r = \left(1 + \frac{\text{APR}}{200}\right)^{1/6} - 1$
* **Zero-Interest Financing ($0\%$ APR):** $M = \frac{P}{n}$ and $I_k = 0$

---

## Real-World Extra Payment Benchmark ($300,000 Loan, 30 Years @ 6.25% APR)

| Repayment Strategy | Scheduled Payment | Total Interest Paid | Interest Saved | Time to Payoff |
| :--- | :--- | :--- | :--- | :--- |
| **Standard Monthly (No Extras)** | $1,847.15 / mo | $364,975 | — | 30 yrs 0 mos |
| **+$100 / mo Extra Principal** | $1,947.15 / mo | $309,572 | **$55,403** | 26 yrs 1 mo *(3 yrs 11 mos early)* |
| **+$200 / mo Extra Principal** | $2,047.15 / mo | $268,948 | **$96,027** | 23 yrs 3 mos *(6 yrs 9 mos early)* |
| **+$2,400 / yr Annual Bonus** | $1,847.15 / mo | $270,564 | **$94,411** | 23 yrs 4 mos *(6 yrs 8 mos early)* |
| **Accelerated Biweekly** | $923.58 / 2 wks | $292,707 | **$72,268** | 24 yrs 10 mos *(5 yrs 2 mos early)* |

---

## Related Loan & Mortgage Calculators

Need specialized tax, trade-in, or escrow calculations? Try our [Mortgage Calculator](/en/calculators/mortgage-calculator), [UK Mortgage Calculator](/en/tools/mortgage-calculator-uk) (GBP repayments, Stamp Duty & 10% overpayments), [Auto Loan Calculator](/en/calculators/auto-loan-calculator), [Mortgage Amortization Calculator](/en/calculators/mortgage-amortization-calculator), or [General Loan Calculator](/en/calculators/loan-calculator).
