---
title: "High-Yield Savings Account (HYSA) Calculator"
metaTitle: "High-Yield Savings (HYSA) Calculator 2026 — APY"
description: "Calculate daily and monthly compound interest, after-tax yield, inflation-adjusted purchasing power, and promo-rate cliffs on your high-yield savings account."
metaDescription: "2026 High-Yield Savings (HYSA) Calculator: convert APY vs. APR, compare 4.5% HYSA vs. 0.39% banks, deduct federal/state taxes & inflation, and export CSV."
metaKeywords: "high yield savings calculator, hysa calculator, apy compound interest calculator, emergency fund savings calculator, fdic savings rates 2026, after tax savings yield, t-bill equivalent yield"
faqs:
  - question: "What is the difference between interest rate (APR) and APY on a high-yield savings account?"
    answer: "The nominal interest rate (APR) is the base yearly rate before compounding, whereas APY (Annual Percentage Yield) reflects the total return you earn in one year after daily or monthly compounding is factored in. A 4.50% advertised APY with daily compounding corresponds to a 4.402% nominal APR, while a 4.50% nominal rate compounded daily produces a 4.602% APY. Our calculator's APY/APR toggle converts between both automatically so you never double-compound."
  - question: "How much difference does daily compounding versus monthly compounding actually make on an HYSA?"
    answer: "Much less than bank marketing suggests. On a $15,000 starting emergency fund with $300 added monthly at a 4.50% nominal rate over 5 years, daily compounding produces $38,932.43 compared with $38,920.60 for monthly compounding—a five-year gap of just $11.83. Headline APY, taxes, and avoiding teaser-rate cliffs matter far more than daily versus monthly accrual schedules."
  - question: "Are high-yield savings account rates locked in, or can my bank cut my APY at any time?"
    answer: "HYSA rates are variable and can adjust without advance notice whenever the Federal Reserve changes its federal funds target range. Unlike a fixed-rate Certificate of Deposit (CD), a high-yield savings account trades guaranteed rate lock-in for full penalty-free liquidity whenever you need cash."
  - question: "How is HYSA interest taxed on Form 1099-INT, and does state income tax apply?"
    answer: "Bank savings interest is taxed as ordinary income at both the federal and state levels in the calendar year it is credited. Banks issue Form 1099-INT whenever annual interest reaches $10 or more, though smaller amounts are still reportable. At a 24% federal and 5% state marginal rate (29% combined), a 4.50% HYSA nets 3.20% after tax."
  - question: "When do U.S. Treasury Bills or Treasury ETFs (SGOV) beat an HYSA after taxes?"
    answer: "U.S. Treasury interest is 100% exempt from state and local income taxes. For a saver in the 24% federal and 5% state brackets, a 4.50% HYSA has a state-tax-exempt Treasury Equivalent Yield of 4.20%—meaning any T-Bill or Treasury money market fund yielding above 4.20% puts more after-tax cash in your pocket."
  - question: "How does FDIC or NCUA $250,000 deposit insurance work for joint accounts or larger balances?"
    answer: "FDIC insurance (banks) and NCUA insurance (federal credit unions) protect up to $250,000 per depositor, per insured institution, per ownership category. A married couple holding a joint HYSA receives $500,000 in combined protection ($250,000 per co-owner). Savers holding larger cash reserves can stay fully insured by splitting balances across separate FDIC-chartered banks."
  - question: "How do promotional teaser APYs and balance caps affect real HYSA earnings?"
    answer: "A teaser offer paying 5.00% APY for 3 months before dropping to a 2.00% base rate yields a Year-1 blended APY of roughly 2.75%—often losing to a steady 4.25% account over 12 months. Similarly, an account advertising 5.00% APY capped at the first $5,000 (with 0.50% above the cap) yields just 2.00% blended on a $15,000 emergency fund."
  - question: "How many months of expenses should I keep in a high-yield savings account?"
    answer: "Most financial planners recommend holding 3 to 6 months of essential household expenses in an FDIC-insured HYSA (or 6 to 9 months for self-employed or single-income households), plus cash earmarked for goals within the next 1 to 3 years such as a home down payment, taxes, or a vehicle purchase."
---

Leaving an emergency fund or house down payment sitting at a traditional brick-and-mortar bank quietly costs households thousands of dollars. According to **2026 FDIC national rate data**, standard U.S. savings accounts average just **0.39% APY**, while major national branch banks often pay 0.01% to 0.05%. Over the same period, competitive FDIC-insured online **High-Yield Savings Accounts (HYSAs)** routinely pay **4.20% to 5.00% APY**—more than ten times the national average—with identical federal deposit insurance and zero stock-market risk.

Unlike generic compound-interest tools, this 2026 HYSA calculator natively separates **advertised APY from nominal APR**, models **federal and state 1099-INT taxes**, calculates your **state-exempt Treasury Equivalent Yield**, adjusts ending balances for **inflation**, benchmarks against a **traditional 0.39% bank**, and simulates **promotional teaser cliffs and balance caps**.

## Exact APY vs. Nominal APR Conversion and Monthly Cash-Flow Math

Under the federal Truth in Savings Act (Regulation DD), U.S. banks headline **APY** rather than raw nominal APR so savers can compare accounts accurately regardless of daily or monthly compounding. Most online HYSAs accrue interest **daily** (`n = 365`) on your end-of-day ledger balance and post credits once per **month**.

Switching between **APY Mode** and **APR Mode** in the calculator applies the exact bidirectional conversion:

```text
APR → APY:   APY = (1 + r / n)^n - 1
APY → APR:   r   = n × [ (1 + APY)^(1 / n) - 1 ]
Monthly Eq:  i_m = (1 + APY)^(1 / 12) - 1
Ending FV:   FV  = P × (1 + i_m)^M  +  PMT × [ ((1 + i_m)^M - 1) / i_m ]
```

Because **APY Mode** derives `i_m` directly from your advertised APY (`4.50% APY → 4.402% daily APR`), you never accidentally double-compound an already-compounded bank quote. For deeper formula drills on lump-sum vs. periodic compounding, compare with our [Compound Interest Calculator](/en/calculators/compound-interest-calculator), [Savings Calculator](/en/calculators/savings-calculator), and [Interest Rate Calculator](/en/calculators/interest-rate-calculator).

## Five-Year Emergency Fund Walkthrough ($15,000 Start + $300/Month)

Suppose you keep **$15,000** as a core household cushion (`3.75 months` of `$4,000/month` expenses) and automate **$300 per month** at period-end over **5 years** (`60` months). Total cash deposited equals **$33,000** (`$15,000 + $300 × 60`).

**Scenario 1 — Online HYSA at 4.50% Advertised APY (Daily Accrual, 24% Federal + 5% State Tax, 2.5% Inflation):**

1. **Exact Nominal APR Equivalent:** `365 × [(1.045)^(1/365) - 1] = 4.402% APR`.
2. **Pre-Tax Ending Balance (`0%` Tax):** **`$38,790.26`** (**`$5,790.26`** gross interest earned).
3. **After-Tax Ending Balance (`29%` Annual 1099-INT Settlement):** **`$37,020.63`** (**`$4,020.63`** net interest after **`$1,642.23`** cumulative federal and state tax). Your effective after-tax yield is **`3.20% APY`**.
4. **Inflation-Adjusted Real Balance (`2.5%` CPI):** **`$32,720.84`** in Year-0 purchasing power—delivering a real after-tax APY of **`+0.68%`** and a positive real purchasing-power gain of **`+$805.07`** against inflation-adjusted contributions.
5. **Emergency Fund Runway:** Grows from **3.8 months** today to **9.3 months** of expenses by Year 5, crossing the **6-month target ($24,000)** in **Month 24**.

*(Note: If a bank quotes `4.50%` as a **nominal APR** instead of APY, switching the toggle to **APR Mode** yields `$38,920.60` pre-tax with monthly compounding and `$38,932.43` with daily compounding—just `$11.83` apart.)*

**Scenario 2 — Traditional Big-Bank Savings at 0.39% FDIC Average APY:**

Using the exact same `$33,000` in deposits and `29%` tax bracket, the traditional bank ends at just **`$33,468.14` pre-tax** (`$468.14` gross interest). Moving that emergency fund to a `4.50%` HYSA captures **`+$5,322.11` extra pre-tax interest** (**`+$3,688.88` extra after tax**) with zero change to your budget.

## 2026 Cash Vehicle Comparison: HYSA vs. CDs, Money Markets & T-Bills

High-yield savings accounts are ideal for liquid reserves, while fixed CDs and U.S. Treasuries serve distinct tax and rate-lock roles. Compare options alongside our [CD Calculator](/en/calculators/cd-calculator) and [Bond Calculator](/en/calculators/bond-calculator):

| Cash Account Type | Typical 2026 Yield | State Income Tax | Principal Safety | Liquidity & Access |
| :--- | :--- | :--- | :--- | :--- |
| **Traditional Bank Savings** | 0.01% – 0.39% APY | Fully Taxable | FDIC up to $250k | Instant branch & ATM |
| **Online HYSA** | 4.20% – 5.00% APY | Fully Taxable | FDIC / NCUA up to $250k | 1–3 business days (ACH) |
| **Fixed-Term CD (12–36 Mo)** | 4.00% – 4.75% APY | Fully Taxable | FDIC / NCUA up to $250k | Early withdrawal penalty |
| **Treasury Money Market / SGOV** | 4.20% – 4.60% SEC Yield | Mostly State-Exempt | U.S. Treasury Backed | Next-day settlement (T+1) |
| **3- to 6-Month U.S. T-Bills** | 4.25% – 4.55% Yield | 100% State & Local Exempt | Full Faith & Credit of U.S. | Maturity or secondary sale |

## After-Tax Yield, Treasury Equivalence & Five Mistakes to Avoid

Because bank interest is taxed as ordinary income, your true after-tax and state-exempt equivalent yields follow two concise formulas:

```text
After-Tax HYSA APY        = APY × (1 - Federal Rate - State Rate)
Treasury Equivalent Yield = After-Tax HYSA APY / (1 - Federal Rate)
```

For a household in the **24% federal** and **5% state** brackets (`29%` combined), a **4.50% HYSA** nets **`3.20%` after tax** (`4.50% × 0.71`). Dividing `3.195%` by `0.76` produces a **Treasury Equivalent Yield of `4.20%`**: any 3-month T-Bill or Treasury ETF paying `4.40%` nets **`3.34%` after tax**, beating the `4.50%` HYSA cleanly for savers in California, New York, New Jersey, or Oregon.

Avoid five common HYSA traps before opening an account:

1. **Ignoring Variable-Rate Risk:** Banks cut HYSA APYs quickly after Fed rate reductions. If you want a locked return for 12–36 months on non-emergency cash, pair your HYSA with a CD ladder using our [CD Calculator](/en/calculators/cd-calculator).
2. **Falling for Teaser Cliffs & Balance Caps:** Use the **Promo Cliff & Compare** tab to test offers like "5.00% APY for 3 months, then 1.50%" or "5.00% up to $5,000"—steady no-hoop HYSAs almost always win over 12+ months.
3. **Over-Holding Cash Beyond 6 Months:** Once your emergency fund and near-term goals (like a house deposit via our [Down Payment Calculator](/en/calculators/down-payment-calculator)) are funded, excess capital typically compounds faster in diversified equities modeled in our [Investment Calculator](/en/calculators/investment-calculator) or [Dividend Reinvestment Calculator](/en/calculators/dividend-reinvestment-calculator).
4. **Forgetting ACH Settlement Lag:** External ACH transfers typically take 1–3 business days. Keep one month of recurring bills in your checking account to prevent overdrafts.
5. **Breaching FDIC Limits:** Keep individual balances (principal plus interest) below **$250,000** per FDIC-chartered bank—or **$500,000** for joint ownership—and watch the calculator's automatic Deposit Insurance status badge.

## Related Financial & Savings Calculators

Plan every stage of your cash reserve, tax optimization, and long-term wealth strategy with these verified tools:

- **Cash & Fixed-Income Tools:** [Savings Calculator](/en/calculators/savings-calculator) · [CD Calculator](/en/calculators/cd-calculator) · [Compound Interest Calculator](/en/calculators/compound-interest-calculator) · [Interest Calculator](/en/calculators/interest-calculator) · [Simple Interest Calculator](/en/calculators/simple-interest-calculator) · [Interest Rate Calculator](/en/calculators/interest-rate-calculator) · [Bond Calculator](/en/calculators/bond-calculator)
- **Taxes, Purchasing Power & Budgeting:** [Inflation Calculator](/en/calculators/inflation-calculator) · [Income Tax Calculator](/en/calculators/income-tax-calculator) · [Budget Calculator](/en/calculators/budget-calculator) · [Currency Calculator](/en/calculators/currency-calculator)
- **Goals & Long-Term Investing:** [Down Payment Calculator](/en/calculators/down-payment-calculator) · [College Cost Calculator](/en/calculators/college-cost-calculator) · [Future Value Calculator](/en/calculators/future-value-calculator) · [Present Value Calculator](/en/calculators/present-value-calculator) · [Investment Calculator](/en/calculators/investment-calculator) · [Dividend Reinvestment Calculator](/en/calculators/dividend-reinvestment-calculator) · [Retirement Calculator](/en/calculators/retirement-calculator) · [401(k) Calculator](/en/calculators/401k-calculator) · [Roth IRA Calculator](/en/calculators/roth-ira-calculator)
