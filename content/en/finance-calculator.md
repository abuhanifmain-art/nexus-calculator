---
title: "Finance Calculator"
metaTitle: "Finance Calculator 2026 — TVM (FV, PV, PMT, I/Y, N)"
description: "Solve Time Value of Money (TVM) equations for Future Value (FV), Present Value (PV), Periodic Payment (PMT), Interest Rate (I/Y), and Periods (N) with full schedules."
metaDescription: "2026 TVM Finance Calculator: solve Future Value (FV), Present Value (PV), Payment (PMT), Interest Rate (I/Y) & Periods (N) with P/Y, C/Y, END/BGN & CSV."
metaKeywords: "finance calculator 2026, financial calculator, tvm calculator, time value of money, future value calculator, present value calculator, pmt calculator, interest rate solver"
faqs:
  - question: "What five variables can this TVM Finance Calculator solve?"
    answer: "You can solve for any of the five Time Value of Money variables: Future Value (FV), Periodic Payment (PMT), Annual Interest Rate (I/Y), Number of Periods (N), and Present Value (PV). Enter any four known values and switch tabs to compute the fifth with double-precision math."
  - question: "Why are investment deposits and loan payments entered as negative numbers?"
    answer: "Financial calculators (TI BA II Plus, HP 12C, and Excel) follow the cash-flow sign convention: money leaving your pocket (deposits or loan payments) is negative (−), while money flowing to you (loan principal received or future portfolio withdrawals) is positive (+)."
  - question: "What is the difference between End-of-Period (END) and Beginning-of-Period (BGN) timing?"
    answer: "In END mode (ordinary annuity), payments occur at the close of each period—standard for mortgages, auto loans, and bonds. In BGN mode (annuity due), payments occur on day one—standard for leases, rent, and payday savings—giving each payment one extra compounding period."
  - question: "How does the calculator handle mismatched payment (P/Y) and compounding (C/Y) frequencies?"
    answer: "When P/Y differs from C/Y—such as a Canadian mortgage with monthly payments (P/Y = 12) and semi-annual compounding (C/Y = 2)—the engine converts I/Y into the exact equivalent periodic rate r = (1 + I/Y ÷ C/Y)^(C/Y ÷ P/Y) − 1 and reports the Effective Annual Rate (EAR)."
  - question: "How is Interest Rate (I/Y) solved when periodic payments are non-zero?"
    answer: "When PMT = 0, I/Y has a closed-form algebraic root. When PMT is non-zero, the TVM identity is an N-degree polynomial with no elementary inverse; our solver combines analytical-derivative Newton-Raphson iterations with bracketed bisection for 12+ digits of accuracy."
  - question: "How does inflation adjustment affect Future Value results?"
    answer: "Entering an optional annual inflation rate discounts ending balances by (1 + inflation)^years to display real purchasing power in today's currency alongside nominal growth. On a $638,826.69 20-year portfolio at 2.5% inflation, today's real value is $389,857.37."
  - question: "Can I use this Finance Calculator for auto loans, mortgages, and leases?"
    answer: "Yes. Enter loan amount as positive PV, set FV = 0 (or residual value for leases/balloons), enter N and I/Y, and solve for PMT. For example, $35,000 over 60 months at 5.9% APR yields -$675.02/month ($5,501.31 total interest)."
  - question: "How does continuous compounding compare to monthly or annual compounding?"
    answer: "Continuous compounding uses e^(I/Y) − 1, representing the theoretical upper limit of compounding frequency. At 7.20% nominal I/Y, EAR rises from 7.200% (annual) to 7.442% (monthly) and 7.466% (continuous)."
---

Every major decision in banking, real estate, corporate finance, and retirement planning builds on the **Time Value of Money (TVM)**: a dollar available today earns compound returns immediately while future cash faces opportunity cost and inflation. This **Finance Calculator (TVM Studio)** matches **TI BA II Plus, HP 12C, and Excel (`FV`, `PV`, `PMT`, `NPER`, `RATE`)** precision across all five TVM modes (`FV`, `PMT`, `I/Y`, `N`, `PV`), `END`/`BGN` timing, independent `P/Y` & `C/Y` frequencies (including continuous compounding), inflation-adjusted purchasing power, and instant RFC-4180 CSV schedules.

## The Unified Time Value of Money Equation

All five solver tabs evaluate one exact zero-balance identity using effective periodic rate $r$ and timing flag $t \in \{0\ (\text{END}), 1\ (\text{BGN})\}$:

$$PV(1 + r)^N + \text{PMT}(1 + r \cdot t)\frac{(1 + r)^N - 1}{r} + FV = 0, \qquad r = \left(1 + \frac{I/Y}{C/Y}\right)^{C/Y / P/Y} - 1$$

For continuous compounding, $r = e^{(I/Y) / (P/Y)} - 1$; at zero interest ($r = 0$), the equation reduces cleanly to $PV + \text{PMT} \cdot N + FV = 0$.

## Engine-Verified Worked Examples Across All 5 TVM Modes

| Scenario (Mode) | Key Inputs (`P/Y = 12`) | Solved Result | Total Interest | Effective Yield (EAR) |
| :--- | :--- | ---: | ---: | :---: |
| **Retirement Growth (`FV`)** | `N=240`, `7.2%`, `PV=-$25k`, `PMT=-$1,000`, `2.5%` infl | **+\$638,826.69** *(Real: \$389,857.37)* | \$373,826.69 | 7.442% |
| **30-Yr US Mortgage (`PMT`)** | `N=360`, `6.5%`, `PV=+$400k`, `FV=$0`, `C/Y=12` | **-\$2,528.27 / mo** | \$510,177.95 | 6.697% |
| **25-Yr Canadian Mortgage (`PMT`)** | `N=300`, `5.5%`, `PV=+$500k`, `FV=$0`, `C/Y=2` | **-\$3,051.96 / mo** | \$415,587.22 | 5.576% |
| **60-Mo Auto Finance (`PMT`)** | `N=60`, `5.9%`, `PV=+$35k`, `FV=$0`, `C/Y=12` | **-\$675.02 / mo** | \$5,501.31 | 6.062% |
| **Required Yield (`I/Y`)** | `N=180`, `PV=-$50k`, `PMT=-$500`, `FV=+$500k` | **11.2353% APR** | \$360,000.00 | 11.832% |
| **Time to `$1M` (`N`)** | `8.0%`, `PV=-$50k`, `PMT=-$1,500`, `FV=+$1M` | **224.83 mos (18.74 yrs)** | \$612,747.67 | 8.300% |
| **Discount Cash Flow (`PV`)** | `N=120`, `8.0%`, `PMT=+$500`, `FV=+$100k` | **-\$86,263.09** | \$73,736.91 | 8.300% |

## Key TVM Modeling Tips

- **Keep cash-flow signs consistent:** When solving for `I/Y` or `N`, outflows (`PV` / `PMT` paid out) and inflows (`FV` received) must carry opposite signs; use our one-click **+/−** sign toggle or auto-fix button whenever signs conflict.
- **Compare Effective Annual Rate (`EAR`), not headline `I/Y`:** A `7.20%` nominal rate yields `7.200%` annually (`C/Y=1`), `7.330%` semi-annually (`C/Y=2`), `7.397%` quarterly (`C/Y=4`), `7.442%` monthly (`C/Y=12`), and `7.466%` continuously.
- **Use dedicated tools for specialized contracts:** Pair TVM math with our [Mortgage Calculator](/en/calculators/mortgage-calculator) for escrow/PMI, [IRR Calculator](/en/calculators/irr-calculator) for uneven cash flows, or [Savings Calculator](/en/calculators/savings-calculator) for after-tax allowances.

## Related Financial, TVM & Loan Calculators

Explore our specialized financial calculators connected to Time Value of Money analysis:

- **Core TVM & Compounding:** [Future Value Calculator](/en/calculators/future-value-calculator) · [Present Value Calculator](/en/calculators/present-value-calculator) · [Compound Interest Calculator](/en/calculators/compound-interest-calculator) · [Interest Calculator](/en/calculators/interest-calculator) · [Interest Rate Calculator](/en/calculators/interest-rate-calculator) · [Annuity Calculator](/en/calculators/annuity-calculator)
- **Loans & Amortization:** [Payment Calculator](/en/calculators/payment-calculator) · [Amortization Calculator](/en/calculators/amortization-calculator) · [Loan Calculator](/en/calculators/loan-calculator) · [Mortgage Calculator](/en/calculators/mortgage-calculator) · [Auto Loan Calculator](/en/calculators/auto-loan-calculator) · [Personal Loan Calculator](/en/calculators/personal-loan-calculator)
- **Investing & Fixed Income:** [Investment Calculator](/en/calculators/investment-calculator) · [IRR Calculator](/en/calculators/irr-calculator) · [Bond Calculator](/en/calculators/bond-calculator) · [Retirement Calculator](/en/calculators/retirement-calculator) · [Savings Calculator](/en/calculators/savings-calculator) · [High-Yield Savings Calculator](/en/calculators/high-yield-savings-calculator)
- **Inflation, FX & Cash Flow:** [Inflation Calculator](/en/calculators/inflation-calculator) · [Currency Calculator](/en/calculators/currency-calculator) · [Budget Calculator](/en/calculators/budget-calculator) · [Credit Card Payoff Calculator](/en/calculators/credit-cards-payoff)
