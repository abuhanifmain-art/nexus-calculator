---
title: "Finance Calculator"
metaTitle: "Finance Calculator — TVM Solver (FV, PV, PMT, I/Y, N)"
description: "Solve Time Value of Money (TVM) equations for Future Value (FV), Present Value (PV), Periodic Payment (PMT), Interest Rate (I/Y), and Periods (N) with amortization schedules, charts, and CSV export."
metaDescription: "Free TVM Finance Calculator to solve Future Value (FV), Present Value (PV), Payment (PMT), Interest Rate (I/Y) & Periods (N) with schedules & CSV."
metaKeywords: "finance calculator, financial calculator, tvm calculator, time value of money, future value calculator, present value calculator, pmt calculator, interest rate solver, annuity due"
faqs:
  - question: "What variables can this Finance Calculator solve?"
    answer: "Our TVM Finance Calculator solves for any of the five core Time Value of Money variables: Future Value (FV), Present Value (PV), Periodic Payment (PMT), Annual Interest Rate (I/Y), and Number of Periods (N). Enter any four known parameters and switch tabs to compute the missing fifth variable instantly with double-precision math."
  - question: "Why are deposits and loan payments entered as negative numbers?"
    answer: "Standard financial calculators (TI BA II Plus, HP 12C, and Microsoft Excel) use the cash-flow sign convention: money leaving your pocket (such as an initial deposit, monthly investment contribution, or loan payment) is negative (−), while money flowing to you (such as loan proceeds received or a final portfolio withdrawal) is positive (+). You can flip any field's sign in one click."
  - question: "What is the difference between End-of-Period (Ordinary Annuity) and Beginning-of-Period (Annuity Due)?"
    answer: "In End-of-Period (END) mode, payments occur at the close of each period—the standard for mortgages, auto loans, and bonds. In Beginning-of-Period (BGN / Annuity Due) mode, payments occur on day one of each period—common for rent, leases, tuition, and automatic day-one investment plans—giving each payment one extra period of compounding, multiplying its value by (1 + r)."
  - question: "How does the calculator handle different Payment (P/Y) and Compounding (C/Y) frequencies?"
    answer: "When payment frequency (P/Y) differs from compounding frequency (C/Y)—for example, a Canadian mortgage with monthly payments (P/Y = 12) and semi-annual compounding (C/Y = 2)—the engine automatically computes the exact equivalent periodic rate r = (1 + I/Y / C/Y)^(C/Y / P/Y) − 1 and displays the Effective Annual Rate (EAR / APY)."
  - question: "How does the calculator solve for Interest Rate (I/Y) when periodic payments are non-zero?"
    answer: "When PMT is zero, I/Y has an exact closed-form root. When periodic payments exist alongside PV and FV, the TVM equation becomes an N-degree polynomial with no elementary algebraic inverse; our engine combines analytical-derivative Newton-Raphson iterations with bracketed bisection to converge to 12+ decimal digits of precision."
---

## What is the Finance Calculator (TVM Solver)?

Every major decision in corporate finance, banking, real estate, and retirement planning relies on one universal mathematical framework: the **Time Value of Money (TVM)**. Because a dollar available today can be invested immediately to earn compound interest—while a dollar promised years from now incurs opportunity cost and inflation erosion—every loan, mortgage, annuity, bond, and investment portfolio reduces to five interlocking variables: **`FV`**, **`PV`**, **`PMT`**, **`I/Y`**, and **`N`**.

Unlike basic single-purpose calculators that only project Future Value, our **Finance Calculator TVM Studio** works like a full **TI BA II Plus / HP 12C / Excel financial calculator** right in your browser:

* **5 Complete Solve Modes:** Instantly solve for **Future Value (`FV`)**, **Periodic Payment (`PMT`)**, **Interest Rate / Yield (`I/Y`)**, **Number of Periods (`N`)**, or **Present Value (`PV`)**.
* **Ordinary Annuity (`END`) & Annuity Due (`BGN`):** Switch between end-of-period payments (mortgages, auto loans, bonds) and beginning-of-period payments (leases, rent, day-one SIP deposits).
* **Independent `P/Y` & `C/Y` Compounding:** Model monthly, quarterly, semi-annual, bi-weekly, weekly, daily, or continuous ($e^{rt}$) compounding alongside any payment frequency, with live **Effective Annual Rate (EAR / APY)** output.
* **Inflation-Adjusted Purchasing Power:** Optionally apply an annual inflation rate to see both nominal ending wealth and real purchasing power in today's currency.
* **Interactive Charts & Full CSV Schedules:** Inspect growth trajectories, principal-vs-interest composition donuts, and annual or period-by-period schedules with one-click CSV export.

## How to Use All Five TVM Modes

1. **Choose What to Solve For:** Select the **`FV`**, **`PMT`**, **`I/Y`**, **`N`**, or **`PV`** tab at the top of the calculator—or click a **Quick Scenario** preset (*Retirement Growth*, *30-Yr Mortgage*, *Auto Finance*, *Required Yield*, *Time to $1M*, or *Discount Cash Flow*).
2. **Enter the Four Known Variables:**
   * **`N` (Number of Periods):** Total payment intervals across the horizon (e.g., `360` months for a 30-year mortgage, or `60` months for a 5-year auto loan).
   * **`I/Y` (Annual Interest Rate %):** Nominal annual percentage rate (APR) or expected annual return.
   * **`PV` (Present Value):** Starting balance at `t = 0`. Use negative (`−`) for an initial investment deposit or positive (`+`) for loan principal received.
   * **`PMT` (Periodic Payment):** Fixed cash flow paid or deposited each period (`P/Y`). Use negative (`−`) for outgoing deposits or loan repayments.
   * **`FV` (Future Value):** Target ending balance (or `$0` for a fully amortizing loan).
3. **Configure `P/Y`, `C/Y`, and Timing:** Match Payments per Year (`P/Y`), Compounding (`C/Y`), and `END` vs. `BGN` timing to your contract or investment schedule. Results, charts, and schedules update in real time.

## The Unified Time Value of Money Equation

All five solver modes derive from one exact zero-balance identity (matching Microsoft Excel `FV`, `PV`, `PMT`, `NPER`, and `RATE` functions):

$$PV(1 + r)^N + \text{PMT}(1 + r \cdot t)\frac{(1 + r)^N - 1}{r} + FV = 0$$

Where:
* **$r$** is the effective interest rate per payment period: $r = \left(1 + \frac{I/Y}{C/Y}\right)^{C/Y / P/Y} - 1$ (or $r = e^{(I/Y)/(P/Y)} - 1$ for continuous compounding).
* **$t$** is the payment-timing flag: `0` for **End of Period (`END`)** and `1` for **Beginning of Period (`BGN`)**.

### Worked Real-World Examples

#### 1. Solving for Future Value (`FV`) — Retirement Growth
An investor deposits `$25,000` today (`PV = -25000`) and contributes `$1,000/month` (`PMT = -1000`) at the end of each month (`END`) for `20 years` (`N = 240`, `P/Y = 12`, `C/Y = 12`) at `7.2%` APR:
* Periodic rate $r = 0.072 / 12 = 0.006$ (`0.60%` per month; **EAR = `7.442%`**).
* **Solved Future Value (`FV`):** **`$638,826.69`** (`$265,000.00` total contributed + **`$373,826.69`** in compound interest).

#### 2. Solving for Periodic Payment (`PMT`) — 30-Year Fixed Mortgage
A borrower finances `$400,000` (`PV = +400000`) over `30 years` (`N = 360`) at `6.5%` APR with `$0` balloon (`FV = 0`):
* Periodic rate $r = 0.065 / 12 = 0.00541667$.
* **Solved Monthly Payment (`PMT`):** **`-$2,528.27/month`**, with `$910,177.95` total payments and `$510,177.95` total interest over 30 years.

#### 3. Solving for Auto Finance Payment (`PMT`) — 60-Month Vehicle Loan
Financing `$35,000` (`PV = +35000`) over `60 months` (`N = 60`) at `5.9%` APR (`FV = 0`):
* **Solved Monthly Payment (`PMT`):** **`-$675.02/month`**, totaling `$40,501.31` (`$5,501.31` in total finance charges).

#### 4. Solving for Required Yield (`I/Y`) & Goal Horizon (`N`)
* **Required Annual Yield (`I/Y`):** Turning `$50,000` (`PV = -50000`) plus `$500/mo` (`PMT = -500`) into `$500,000` (`FV = +500000`) in `15 years` (`N = 180`) requires **`11.2353%` nominal APR** (`11.832%` EAR).
* **Goal Timeline (`N`):** Starting with `$50,000` (`PV = -50000`) and investing `$1,500/mo` (`PMT = -1500`) at `8.0%` APR reaches `$1,000,000` in **`224.83 months` (`18.74 years`)**.

## Understanding Compounding Frequency & Effective Annual Rate (EAR)

Nominal interest rates (`I/Y`) do not tell the whole story when interest compounds more than once per year. Comparing a `7.20%` nominal rate across compounding frequencies:

* **Annually (`C/Y = 1`):** `EAR = 7.200%`
* **Semi-Annually (`C/Y = 2`):** `EAR = 7.330%`
* **Quarterly (`C/Y = 4`):** `EAR = 7.397%`
* **Monthly (`C/Y = 12`):** `EAR = 7.442%`
* **Daily (`C/Y = 365`):** `EAR = 7.465%`
* **Continuous ($e^{0.072} - 1$):** `EAR = 7.466%`

Always compare loans and savings accounts using **Effective Annual Rate (EAR / APY)** rather than headline nominal rates, and check whether your contract requires end-of-period (`END`) or beginning-of-period (`BGN`) payments.
