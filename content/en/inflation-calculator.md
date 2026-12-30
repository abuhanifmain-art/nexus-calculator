---
metaTitle: "Inflation Calculator 2026 — CPI & Purchasing Power"
metaDescription: "2026 Inflation Calculator: project future cost & purchasing power, check 1970–2026 Historical CPI (US, Eurozone, UK, CHF), compute after-tax Fisher real yield & CSV."
faqs:
  - question: "What is 100 USD from 2000 or 1970 worth in 2026 under US BLS CPI-U?"
    answer: "Using our audited US BLS CPI-U series (1982–84 = 100), the index rose from 172.2 in 2000 to 329.8 in 2026—meaning 100 USD in 2000 requires 191.52 USD in 2026 (91.52 percent cumulative inflation, 2.53 percent annual CAGR, and a 47.79 percent loss in purchasing power). Stretching back to 1970 (CPI 38.8), 100 USD equals 850.00 USD in 2026 (750.00 percent cumulative inflation, 3.90 percent CAGR, and an 88.24 percent purchasing-power loss)."
  - question: "How much purchasing power does 100,000 USD lose over 20 years at 3 percent inflation?"
    answer: "Compounding at 3.0 percent annually for 20 years raises the future cost of a 100,000 USD basket to 180,611.12 USD (80.61 percent cumulative inflation). Equivalently, 100,000 USD held in idle non-interest-bearing cash shrinks to just 55,367.58 USD in today's purchasing power—a real erosion of 44,632.42 USD, or 44.63 percent."
  - question: "What is the exact Fisher equation for after-tax real interest rates?"
    answer: "Taxes apply to nominal interest rather than inflation-adjusted returns, so the exact after-tax Fisher formula divides one plus the after-tax nominal return by one plus inflation, minus one. On 100,000 USD earning 5.0 percent nominal interest taxed at 24 percent (3.80 percent after-tax nominal) with 3.0 percent inflation, your true after-tax real yield is only 0.78 percent—requiring at least a 3.95 percent pre-tax yield simply to break even."
  - question: "How long does it take for inflation to cut purchasing power in half?"
    answer: "At 3.0 percent annual inflation, exact logarithmic compounding (ln 2 divided by ln 1.03) cuts real purchasing power in half—and doubles prices—in 23.45 years, whereas the quick Rule of 72 shortcut estimates 24.0 years. At 2.5 percent inflation, purchasing power halves in 28.07 years (28.8 years via Rule of 72)."
  - question: "How does Eurozone HICP compare with US CPI and Swiss LIK from 2000 to 2026?"
    answer: "From 2000 to 2026, Eurozone HICP rose from 76.2 to 131.6, turning 100 EUR into 172.70 EUR (72.70 percent cumulative inflation, 2.12 percent CAGR). Over the exact same 26-year span, US CPI-U climbed 91.52 percent (2.53 percent CAGR), while Switzerland's BFS LIK increased just 18.00 percent (from 92.8 to 109.5, or 0.64 percent CAGR)—making the Swiss franc the strongest long-term purchasing-power store among the four tracked currencies."
  - question: "Why does subtracting inflation from nominal yield overstate real returns?"
    answer: "The naive shortcut (nominal rate minus inflation) ignores both compounding cross-terms and income taxation. Earning 5.0 percent nominal in a 24 percent federal bracket leaves 3.80 percent net nominal before inflation; dividing 1.038 by 1.030 produces 0.7767 percent real after-tax yield rather than the naive 2.00 percent figure—turning 100,000 USD into 108,044.16 USD in real 10-year purchasing power instead of 162,889.46 USD nominal."
  - question: "How much of a salary raise do I need to beat 3 percent inflation?"
    answer: "To preserve unchanged real take-home buying power on a 100,000 USD gross salary when consumer prices rise 3.0 percent, your nominal pay must increase by at least 3.0 percent to 103,000 USD—and slightly more if bracket creep pushes incremental wages into a higher marginal tax rate. Any raise below annual CPI constitutes a real pay cut."
  - question: "Which financial accounts protect cash best against long-term inflation drag?"
    answer: "Short-term reserves belong in high-yield savings accounts, Treasury bills, or CD ladders whose after-tax yield exceeds your break-even inflation hurdle (3.95 percent pre-tax at 3 percent inflation and 24 percent tax). For horizons beyond 10 years, broad equities, TIPS, and tax-advantaged retirement accounts prevent compounding inflation from eroding nearly half of your nest egg."
---

# Inflation Calculator (2026): Historical CPI, Purchasing Power & After-Tax Fisher Real Yield

Inflation is the silent compounding tax that erodes cash, fixed pensions, and nominal bond coupons every single year. Even at the Federal Reserve's and European Central Bank's benign 2.0%–3.0% target corridor, consumer prices double within a single working career, quietly cutting uninvested cash balances in half. Because taxes are levied on **nominal** gains rather than **real** gains, savers who celebrate a 4% or 5% headline deposit rate often finish the decade barely ahead of—or behind—true consumer prices.

This 2026 Inflation Calculator combines three precision modules in one pure-TypeScript engine: forward and backward compound purchasing-power projections, audited multi-region historical CPI lookups (US BLS CPI-U 1970–2026, Eurozone HICP 1996–2026, UK ONS CPI 1988–2026, and Swiss BFS LIK 1990–2026), and the exact after-tax Fisher real-yield solver. Whether you are stress-testing a cash reserve alongside our [High-Yield Savings Calculator](/en/calculators/high-yield-savings-calculator) or discounting long-term retirement spending with the [Future Value Calculator](/en/calculators/future-value-calculator), modeling inflation rigorously protects real purchasing power.

## Exact After-Tax Fisher Real Yield Formula

Unlike simplified subtraction approximations, our engine computes exact real purchasing-power growth after both compounding cross-terms and income tax drag using the after-tax Fisher equation:

$$r_{\text{real}} = \frac{1 + r_{\text{nom}}(1 - t)}{1 + \pi} - 1$$

Here, **r_real** is the true annualized real after-tax return, **r_nom** is your nominal annual yield, **t** is your combined marginal tax rate on interest or capital gains, and **pi** is the annual inflation rate. Setting **r_real = 0** reveals the critical **pre-tax break-even yield** required merely to tread water: **r_break-even = pi / (1 - t)**. You can pair this equation with the [Compound Interest Calculator](/en/calculators/compound-interest-calculator) and the [Present Value Calculator](/en/calculators/present-value-calculator) to translate any future obligation back into constant 2026 dollars.

## Audited 2026 Purchasing-Power & Historical CPI Benchmarks

The table below compiles verified outputs directly from our 2026 inflation engine across forward projections, historical index series, and after-tax real-yield regimes:

| Scenario / Audited Regime (2026 Engine) | Starting Input | Horizon / Span | Ending Nominal / Cost | Real Purchasing Power | Cumulative Inflation / Real Yield | Key Decision Metric |
| :--- | ---: | :--- | ---: | ---: | :--- | :--- |
| **Forward 3.0% Inflation (20 yrs)** | 100,000 USD | 20 years | 180,611.12 USD | 55,367.58 USD | +80.61% (-44.63% power) | Halves in **23.45 yrs** (Rule of 72: 24.0) |
| **Forward 2.5% Inflation (10 yrs)** | 100,000 USD | 10 years | 128,008.45 USD | 78,119.84 USD | +28.01% (-21.88% power) | Halves in **28.07 yrs** (Rule of 72: 28.8) |
| **US BLS CPI-U (2000 → 2026)** | 100.00 USD | 26 years | 191.52 USD | 52.21 USD | +91.52% (2.53% CAGR) | CPI 172.2 → 329.8 |
| **US BLS CPI-U (1970 → 2026)** | 100.00 USD | 56 years | 850.00 USD | 11.76 USD | +750.00% (3.90% CAGR) | CPI 38.8 → 329.8 (-88.24% power) |
| **Eurozone HICP (2000 → 2026)** | 100.00 EUR | 26 years | 172.70 EUR | 57.90 EUR | +72.70% (2.12% CAGR) | HICP 76.2 → 131.6 |
| **Swiss BFS LIK (2000 → 2026)** | 100.00 CHF | 26 years | 118.00 CHF | 84.75 CHF | +18.00% (0.64% CAGR) | LIK 92.8 → 109.5 |
| **US Fisher Real Yield (5% nom, 3% inf, 24% tax)** | 100,000 USD | 10 years | 145,202.31 USD (net) | 108,044.16 USD | **+0.78% real** (vs +1.94% pre-tax) | Break-even pre-tax yield: **3.95%** |

Notice the sobering tax-plus-inflation wedge in the final row. Investing **100,000 USD** at **5.0% nominal interest** for 10 years looks impressive on paper—growing to **162,889.46 USD** gross and **145,202.31 USD** after 24% federal income tax. Yet after discounting for 3.0% annual consumer inflation, your true purchasing-power ending balance is only **108,044.16 USD**—a modest **8,044.16 USD** real gain over an entire decade!

## Comparing Multi-Region Inflation & Tax Drag

Cross-border investors and expats experience markedly different inflation trajectories depending on currency and tax regime:

- **United States (US CPI-U & Federal Marginal Brackets):** Between 2000 and 2026, prices nearly doubled (+91.52%, 2.53% CAGR). A single saver in the 24% bracket needs a **3.95% pre-tax yield** just to match 3.0% inflation.
- **Eurozone (HICP & National Savings Taxes):** From 2015 to 2026, Eurozone HICP rose **31.60%** (index 100.0 to 131.6, 2.53% CAGR), meaning a 50,000 EUR purchase in 2015 costs **65,800.00 EUR** in 2026. Under Germany's 26.375% Abgeltungsteuer, a 4.0% nominal return facing 2.5% inflation yields just **0.43% real** (break-even 3.40%); under France's 30% PFU facing 2.2% inflation, 4.0% nominal yields **0.59% real** (break-even 3.14%); under Spain's 19% IRPF facing 2.5% inflation, 3.5% nominal yields **0.33% real** (break-even 3.09%).
- **Switzerland (BFS LIK):** Structural low inflation (0.64% CAGR since 2000) limited cumulative 26-year erosion to just 15.25%, illustrating why real currency strength matters as much as nominal yield.

To compare nominal growth speeds and doubling times across different asset classes, cross-reference your assumptions with the [Rule of 72 Calculator](/en/calculators/rule-of-72-calculator), [Interest Calculator](/en/calculators/interest-calculator), [CAGR Calculator](/en/calculators/cagr-calculator), and [ROI Calculator](/en/calculators/roi-calculator).

## Protecting Savings, Wages & Retirement from Purchasing-Power Decay

Building an inflation-resilient financial plan requires aligning each bucket of your balance sheet with its real time horizon:

1. **Short-Term Liquidity & Fixed Income:** Audit idle checking balances against our [Savings Calculator](/en/calculators/savings-calculator), [CD Calculator](/en/calculators/cd-calculator), and [Bond Calculator](/en/calculators/bond-calculator). Always compare after-tax yields against your Fisher break-even threshold so short-term safety does not lock in guaranteed negative real returns.
2. **Real Wage & Tax-Bracket Defense:** Verify whether annual raises keep pace with CPI using the [Salary Calculator](/en/calculators/salary-calculator), [Take-Home Pay Calculator](/en/calculators/take-home-pay-calculator), and [Income Tax Calculator](/en/calculators/income-tax-calculator), while tightening recurring category inflation inside the [Budget Calculator](/en/calculators/budget-calculator).
3. **Long-Term Compounding & Independence:** Over 20 to 30 years, compounding real equity returns inside tax-advantaged vehicles modeled in the [Investment Calculator](/en/calculators/investment-calculator), [401(k) Growth Calculator](/en/calculators/401k-growth-calculator), and [Roth IRA Calculator](/en/calculators/roth-ira-calculator) outweighs CPI drag. Stress-test your real withdrawal budget in the [Retirement Calculator](/en/calculators/retirement-calculator) and [Early Retirement FIRE Calculator](/en/calculators/early-retirement-fire-calculator), and track inflation-adjusted household wealth inside the [Net Worth Calculator](/en/calculators/net-worth-calculator) and [Finance Calculator](/en/calculators/finance-calculator).

## Frequently Asked Questions

### What is 100 USD from 2000 or 1970 worth in 2026 under US BLS CPI-U?

Using our audited US BLS CPI-U series (1982–84 = 100), the index rose from 172.2 in 2000 to 329.8 in 2026—meaning 100 USD in 2000 requires 191.52 USD in 2026 (91.52 percent cumulative inflation, 2.53 percent annual CAGR, and a 47.79 percent loss in purchasing power). Stretching back to 1970 (CPI 38.8), 100 USD equals 850.00 USD in 2026 (750.00 percent cumulative inflation, 3.90 percent CAGR, and an 88.24 percent purchasing-power loss).

### How much purchasing power does 100,000 USD lose over 20 years at 3 percent inflation?

Compounding at 3.0 percent annually for 20 years raises the future cost of a 100,000 USD basket to 180,611.12 USD (80.61 percent cumulative inflation). Equivalently, 100,000 USD held in idle non-interest-bearing cash shrinks to just 55,367.58 USD in today's purchasing power—a real erosion of 44,632.42 USD, or 44.63 percent.

### What is the exact Fisher equation for after-tax real interest rates?

Taxes apply to nominal interest rather than inflation-adjusted returns, so the exact after-tax Fisher formula divides one plus the after-tax nominal return by one plus inflation, minus one. On 100,000 USD earning 5.0 percent nominal interest taxed at 24 percent (3.80 percent after-tax nominal) with 3.0 percent inflation, your true after-tax real yield is only 0.78 percent—requiring at least a 3.95 percent pre-tax yield simply to break even.

### How long does it take for inflation to cut purchasing power in half?

At 3.0 percent annual inflation, exact logarithmic compounding (ln 2 divided by ln 1.03) cuts real purchasing power in half—and doubles prices—in 23.45 years, whereas the quick Rule of 72 shortcut estimates 24.0 years. At 2.5 percent inflation, purchasing power halves in 28.07 years (28.8 years via Rule of 72).

### How does Eurozone HICP compare with US CPI and Swiss LIK from 2000 to 2026?

From 2000 to 2026, Eurozone HICP rose from 76.2 to 131.6, turning 100 EUR into 172.70 EUR (72.70 percent cumulative inflation, 2.12 percent CAGR). Over the exact same 26-year span, US CPI-U climbed 91.52 percent (2.53 percent CAGR), while Switzerland's BFS LIK increased just 18.00 percent (from 92.8 to 109.5, or 0.64 percent CAGR)—making the Swiss franc the strongest long-term purchasing-power store among the four tracked currencies.

### Why does subtracting inflation from nominal yield overstate real returns?

The naive shortcut (nominal rate minus inflation) ignores both compounding cross-terms and income taxation. Earning 5.0 percent nominal in a 24 percent federal bracket leaves 3.80 percent net nominal before inflation; dividing 1.038 by 1.030 produces 0.7767 percent real after-tax yield rather than the naive 2.00 percent figure—turning 100,000 USD into 108,044.16 USD in real 10-year purchasing power instead of 162,889.46 USD nominal.

### How much of a salary raise do I need to beat 3 percent inflation?

To preserve unchanged real take-home buying power on a 100,000 USD gross salary when consumer prices rise 3.0 percent, your nominal pay must increase by at least 3.0 percent to 103,000 USD—and slightly more if bracket creep pushes incremental wages into a higher marginal tax rate. Any raise below annual CPI constitutes a real pay cut.

### Which financial accounts protect cash best against long-term inflation drag?

Short-term reserves belong in high-yield savings accounts, Treasury bills, or CD ladders whose after-tax yield exceeds your break-even inflation hurdle (3.95 percent pre-tax at 3 percent inflation and 24 percent tax). For horizons beyond 10 years, broad equities, TIPS, and tax-advantaged retirement accounts prevent compounding inflation from eroding nearly half of your nest egg.
