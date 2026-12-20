---
title: "Interest Calculator"
metaTitle: "Interest Calculator 2026 — Compound & Simple Growth"
description: "Calculate simple, compound, and continuous interest with recurring deposits, Act/365 or 30/360 days, EAR/APY conversion, tax drag, inflation, and CSV schedules."
metaDescription: "2026 Interest Calculator: compute simple, compound (daily/monthly/annual), and continuous interest with recurring deposits, tax, inflation, 7-mode matrix & CSV."
metaKeywords: "interest calculator, compound interest calculator, simple interest calculator, continuous compounding, effective annual rate apy, rule of 72, 2026 interest schedule"
faqs:
  - question: "What is the exact difference between simple interest and compound interest?"
    answer: "Simple interest accrues strictly on your deposited principal (I = P × r × t), producing linear growth. Compound interest adds earned interest back into your balance on each compounding date so future periods earn interest on prior interest. On $50,000 at 7% over 20 years, simple interest ends at $120,000.00 whereas monthly compounding reaches $201,936.94—an $81,936.94 compounding bonus."
  - question: "What is the difference between APR (nominal rate) and APY / EAR (effective annual rate)?"
    answer: "APR is the stated nominal annual rate before intra-year compounding. APY (or EAR) measures the true annualized return after compounding frequency is applied: EAR = (1 + r / n)^n - 1. A 5.00% nominal APR compounded monthly produces a 5.1162% APY, and compounded daily produces a 5.1267% APY."
  - question: "How much does compounding frequency actually matter between annual, monthly, daily, and continuous?"
    answer: "The biggest jump happens moving from simple to annual, and from annual to monthly. On $50,000 at 7% over 20 years, annual compounding reaches $193,484.22 and monthly reaches $201,936.94 (+$8,452.72). Moving further from daily ($202,732.78) to mathematical continuous compounding ($202,760.00) adds only $27.22 over two full decades."
  - question: "Why do credit cards compound interest daily while many savings accounts credit monthly?"
    answer: "Lenders use daily compounding on revolving debt to maximize effective yield: a 24% APR credit card applies a 0.0658% daily periodic rate (24% / 365), generating a 27.11% effective annual cost when a balance revolves. Conversely, savings banks typically accrue daily and post credits monthly, quoting the higher APY headline."
  - question: "How do recurring monthly or annual contributions change interest calculations?"
    answer: "Each deposit begins earning interest from the period it enters the account. Starting with $10,000 and adding $100 per month at 5% compounded monthly over 10 years ($22,000 total deposited) grows to $31,998.32 ($9,998.32 earned interest), beating simple interest ($29,975.00) by $2,023.32. Depositing at the beginning of each period adds one extra compounding cycle to every contribution."
  - question: "What is the difference between Act/365 and 30/360 day-count conventions?"
    answer: "Act/365 divides exact calendar days by 365 (standard for U.S. consumer savings and Treasury bills), while 30/360 treats every month as 30 days and the year as 360 days (common in commercial banking, corporate bonds, and European money markets). On $20,000 at 4.5% for 90 days, 30/360 produces $225.00 vs. $221.92 under Act/365."
  - question: "How do taxes and inflation affect my real rate of return?"
    answer: "Annual interest taxes reduce the balance that compounds each year, while inflation shrinks future purchasing power. Using the Fisher equation — Real Rate = ((1 + After-Tax EAR) / (1 + Inflation)) - 1 — a 5.1162% EAR with 0% tax and 2.5% inflation delivers a +2.55% real annual return, turning a $31,998.32 nominal balance into $24,997.04 in today's purchasing power."
  - question: "How accurate is the Rule of 72 compared with exact doubling time?"
    answer: "Dividing 72 by the annual percentage rate gives a fast mental estimate for compound doubling time (at 5%, 72 / 5 = 14.40 years). Exact logarithmic doubling time under monthly compounding is ln(2) / ln(1.051162) = 13.89 years, and under continuous compounding follows the Rule of 69.3 (69.31 / 5 = 13.86 years)."
---

Interest is the price of time in finance—the return you earn on capital deposited into a savings account, bond, or investment portfolio, and the cost you pay when borrowing via a loan or credit card. Understanding how **compounding frequency, recurring deposits, tax drag, and inflation** interact lets you compare financial products apples-to-apples instead of relying on headline marketing rates.

This 2026 **Interest Calculator** evaluates all **seven mathematical interest regimes** (`Simple`, `Annually`, `Semi-Annually`, `Quarterly`, `Monthly`, `Daily`, and `Continuously`) simultaneously, supports **Years, Months, or Days (`Act/365` and `30/360`)**, accepts optional **monthly and annual deposits**, models **annual taxes and Fisher real inflation**, and exports full schedules to CSV.

## Exact Formulas: Simple, Discrete Compound, Continuous & Real Return

Given initial principal $P$, nominal annual interest rate $r$ (decimal), horizon $t$ in years, and compounding periods per year $n \in \{1, 2, 4, 12, 365\}$:

```text
Simple Interest:        A = P × (1 + r × t)                   I = P × r × t
Discrete Compounding:   A = P × (1 + r / n)^(n × t)           EAR = (1 + r / n)^n - 1
Continuous Compounding: A = P × e^(r × t)                     EAR = e^r - 1
Real Rate (Fisher):     r_real = ((1 + EAR_after_tax) / (1 + inflation)) - 1
```

When adding recurring monthly deposits $PMT$ at the end of each period with equivalent monthly rate $i_m = (1 + \text{EAR})^{1/12} - 1$ over $M$ months:

```text
FV = P × (1 + i_m)^M  +  PMT × [ ((1 + i_m)^M - 1) / i_m ]
```

For dedicated single-purpose comparisons, see our [Compound Interest Calculator](/en/calculators/compound-interest-calculator), [Simple Interest Calculator](/en/calculators/simple-interest-calculator), and [High-Yield Savings Account (HYSA) Calculator](/en/calculators/high-yield-savings-calculator).

## Step-by-Step Walkthrough: $10,000 + $100/Month at 5.00% Over 10 Years

Consider the default scenario loaded in the calculator: **$10,000 starting principal**, **$100/month** added at period-end (`120` months = **$22,000.00** total contributed), **5.00% nominal APR** compounded **monthly (`n = 12`)**, `0%` tax, and **2.50% annual inflation**:

1. **Effective Annual Rate (EAR / APY):** `(1 + 0.05 / 12)^12 - 1 = 5.1162%`.
2. **Compound Ending Balance:** **`$31,998.32`** (**`$9,998.32`** total interest — a `1.45×` capital multiple).
3. **Simple Interest Comparison:** Under linear simple interest on the exact same deposits, ending balance reaches **`$29,975.00`** — compounding adds **`+$2,023.32`** extra return at zero additional risk.
4. **Inflation-Adjusted Real Value (`2.50%` CPI):** **`$24,997.04`** in Year-0 dollars, representing a real Fisher rate of **`+2.55%/yr`** and **`+$4,374.76`** in true purchasing-power gain above inflation-adjusted deposits.
5. **Doubling Time:** At `5.00%` monthly compounding, capital doubles in **`13.89` years** exact (vs. `14.40` years by the Rule of 72).

*(Quick 5-year lump-sum check: **$10,000** at **5.00%** with zero extra deposits reaches `$12,500.00` under simple interest vs. **`$12,762.82`** compounded annually—an extra `$262.82`.)*

## Live 7-Mode Compounding Comparison ($50,000 at 7.00% for 20 Years)

The table below shows exact outputs from the calculator's **7-Mode Matrix** for a `$50,000` lump sum at `7.00%` nominal rate over `20` years (`0%` tax):

| Compounding Regime | Periods / Yr (`n`) | Effective Rate (EAR) | Total Interest | Ending Balance | Extra vs. Simple |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Simple Interest** | — | 7.0000% | $70,000.00 | $120,000.00 | $0.00 |
| **Annually** | 1 | 7.0000% | $143,484.22 | $193,484.22 | +$73,484.22 |
| **Semi-Annually** | 2 | 7.1225% | $147,962.99 | $197,962.99 | +$77,962.99 |
| **Quarterly** | 4 | 7.1859% | $150,319.60 | $200,319.60 | +$80,319.60 |
| **Monthly** | 12 | 7.2290% | $151,936.94 | $201,936.94 | +$81,936.94 |
| **Daily** | 365 | 7.2501% | $152,732.78 | $202,732.78 | +$82,732.78 |
| **Continuously** | $\infty$ | 7.2508% | $152,760.00 | $202,760.00 | +$82,760.00 |

Notice mathematical convergence: jumping from simple to annual captures **`+$73,484.22`** (`88.8%` of the maximum possible compounding advantage), annual to monthly adds **`+$8,452.72`**, while daily (`$202,732.78`) to continuous (`$202,760.00`) differs by just **`$27.22`** over 20 years.

## APR vs. APY, Borrowing Traps & Practical Rules

- **Compare loans by APR/EAR and savings by APY:** Lenders advertise **APR** (the lower number) on mortgages, auto loans, and credit cards; a `24%` APR card compounded daily (`0.0658%/day`) actually costs **`27.11%` EAR** when carried month-to-month. Analyze debt payoff schedules with our [APR Calculator](/en/calculators/apr-calculator) and [Credit Card Minimum Payment Calculator](/en/calculators/credit-card-minimum-payment-calculator).
- **Check real purchasing power after taxes:** Interest earned in taxable accounts faces marginal federal and state income tax each year, reducing the base that compounds. Enter your effective tax rate and expected CPI in the **Tax & Inflation** card—or explore long-term inflation impact in our [Inflation Calculator](/en/calculators/inflation-calculator).
- **Match day-count conventions on short terms:** Switch Time Period to **Days** to compare **Act/365** against commercial **30/360** when pricing short-term T-Bills, bridge loans, or invoice financing.

## Related Interest, Savings & Loan Calculators

- **Interest & Savings Core:** [High-Yield Savings Calculator](/en/calculators/high-yield-savings-calculator) · [Compound Interest Calculator](/en/calculators/compound-interest-calculator) · [Simple Interest Calculator](/en/calculators/simple-interest-calculator) · [Interest Rate Calculator](/en/calculators/interest-rate-calculator) · [Savings Calculator](/en/calculators/savings-calculator) · [CD Calculator](/en/calculators/cd-calculator) · [Bond Calculator](/en/calculators/bond-calculator)
- **Investing & Time Value of Money:** [Investment Calculator](/en/calculators/investment-calculator) · [Dividend Reinvestment Calculator](/en/calculators/dividend-reinvestment-calculator) · [Future Value Calculator](/en/calculators/future-value-calculator) · [Present Value Calculator](/en/calculators/present-value-calculator) · [Inflation Calculator](/en/calculators/inflation-calculator) · [Retirement Calculator](/en/calculators/retirement-calculator)
- **Loans, APR & Budgeting:** [APR Calculator](/en/calculators/apr-calculator) · [Loan Calculator](/en/calculators/loan-calculator) · [Amortization Calculator](/en/calculators/amortization-calculator) · [Auto Loan Calculator](/en/calculators/auto-loan-calculator) · [Mortgage Calculator](/en/calculators/mortgage-calculator) · [Credit Card Minimum Payment Calculator](/en/calculators/credit-card-minimum-payment-calculator) · [Budget Calculator](/en/calculators/budget-calculator)
