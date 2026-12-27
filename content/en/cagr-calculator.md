---
title: "CAGR Calculator (Compound Annual Growth Rate) — 2026"
metaTitle: "CAGR Calculator 2026: Real Return & Reverse Solver"
description: "Calculate exact 2026 Nominal, Real & After-Tax CAGR, Rule of 72 doubling time, Volatility Drag vs. arithmetic mean, reverse projections, 5 asset benchmarks & CSV."
metaDescription: "Calculate exact 2026 Nominal, Real & After-Tax CAGR, Rule of 72 doubling time, Volatility Drag vs. arithmetic mean, reverse projections, 5 asset benchmarks & CSV."
metaKeywords: "cagr calculator 2026, compound annual growth rate, real cagr inflation adjusted, reverse cagr calculator, volatility drag geometric vs arithmetic mean, doubling time"
lastUpdated: "2026-12-25"
faqs:
  - question: "What is the exact CAGR formula, and how does Fisher Real CAGR adjust for inflation?"
    answer: "Nominal CAGR equals (Ending Value / Beginning Value)^(1 / n) minus 1, where n is the holding period in years. To measure true purchasing-power growth, the exact Fisher equation divides (1 + Nominal CAGR) by (1 + Annual Inflation Rate) and subtracts 1. A 10.00% nominal CAGR under 2.5% inflation yields an exact 7.32% Real CAGR—turning USD 100,000 into USD 259,374 nominally but USD 202,623 in today's dollars."
  - question: "Why is true CAGR always lower than the arithmetic average return (Volatility Drag)?"
    answer: "Compounding is multiplicative, not additive: a 20% drop requires a 25% gain just to break even. In our default 5-year sequence (+25%, -20%, +25%, +28%, +25%), the simple arithmetic average is 16.60%, yet actual geometric CAGR is 14.87%—a -1.73% volatility drag driven by 20.5% annualized standard deviation."
  - question: "How do capital gains taxes impact After-Tax CAGR?"
    answer: "Because capital gains taxes are typically owed upon liquidation in taxable brokerage accounts, tax applies to cumulative gain (Ending Value minus Beginning Value). Growing USD 100,000 to USD 259,374 over 10 years (10.00% nominal CAGR) triggers USD 23,906 in 15% US federal LTCG tax, leaving USD 235,468 net—an 8.94% After-Tax CAGR and 6.28% Real After-Tax CAGR."
  - question: "How accurate is the Rule of 72 compared to exact logarithmic doubling time?"
    answer: "Exact doubling time is ln(2) / ln(1 + CAGR). At a 10.00% CAGR, the exact doubling period is 7.27 years while Rule of 72 estimates 7.20 years (an error of only 0.07 years). Above 20% CAGR, Rule of 72 underestimates exact doubling time by more than 0.20 years, so our calculator computes both."
  - question: "How do I calculate CAGR between two exact calendar dates?"
    answer: "Switch the Holding Period toggle to exact dates to compute exact elapsed calendar days divided by 365.25. For example, holding an investment from 2021-01-15 to 2026-07-15 equals 2,007 days or 5.495 years—eliminating rounding errors on brokerage statements and SaaS quarterly reports."
  - question: "How does Reverse CAGR solve for projected wealth, required starting capital, or years to target?"
    answer: "Rearranging the CAGR equation yields three planning solvers: Projected Ending Value = Start x (1 + g)^n; Required Starting Capital = Target / (1 + g)^n (e.g., USD 192,772 needed today at 10% CAGR to reach USD 500,000 in 10 years); and Years to Target = ln(Target / Start) / ln(1 + g) (16.89 years from USD 100,000 to USD 500,000 at 10%)."
  - question: "What is the difference between CAGR, ROI, and IRR?"
    answer: "Total ROI measures cumulative percentage gain without accounting for time (+159.4% over 10 years could be 10% annually or 27% over 4 years). CAGR annualizes a single lump-sum start-to-end journey. IRR (Internal Rate of Return) is required when multiple deposits, dividends, or cash withdrawals occur mid-period."
  - question: "What happens to CAGR if an investment drops to zero (-100% total loss)?"
    answer: "When Ending Value reaches zero while Beginning Value is positive, the exact geometric CAGR is -100.00%, representing total capital loss. Unlike legacy tools that clamp ending values to a non-zero floor and distort results, our engine accurately reports -100.00%."
---

## How the 2026 CAGR Calculator Works

The **Compound Annual Growth Rate (CAGR)** is the smoothed annualized rate at which an investment, equity portfolio, or SaaS revenue stream would have grown each year if it compounded steadily from its beginning value to its ending value. Unlike simple total return, CAGR standardizes growth across different time horizons so investors and CFOs can compare a 3-year startup trajectory against a 10-year index fund on equal footing.

This **2026 CAGR Calculator** upgrades basic 3-field tools into a four-mode quantitative suite: **Nominal, Real (Fisher Inflation-Adjusted), and After-Tax Liquidation CAGR**, **Exact Calendar Date Spans** (`days / 365.25`), **Reverse Wealth & ARR Solvers**, a **Volatility Drag Analyzer** comparing arithmetic mean against geometric CAGR, **5 Global Asset Benchmarks**, and **RFC-4180 CSV Export**.

### Exact Nominal, Fisher Real & After-Tax CAGR Formulas

For beginning value `V_0`, ending value `V_n`, holding period `n` years, annual inflation `i`, and capital-gains tax rate `tau` on positive gains:

$$\text{CAGR}_{\text{nom}} = \left(\frac{V_n}{V_0}\right)^{\!\frac{1}{n}} - 1, \qquad \text{CAGR}_{\text{real}} = \frac{1 + \text{CAGR}_{\text{nom}}}{1 + i} - 1, \qquad \text{CAGR}_{\text{net}} = \left(\frac{V_n - \tau\max(0,\,V_n - V_0)}{V_0}\right)^{\!\frac{1}{n}} - 1$$

Pair CAGR analysis with our [ROI Calculator](/calculators/roi-calculator), [Compound Interest Calculator](/calculators/compound-interest-calculator), and [IRR Calculator](/calculators/irr-calculator) when evaluating irregular cash flows or multi-year projects.

---

## Worked US 2026 Example (`$100,000` to `$259,374` Over 10 Years)

Using our **US 2026 preset** (`$100,000` invested in a broad equity portfolio growing to `$259,374` over `10` years, `2.5%` annual CPI inflation, and `15.0%` US federal long-term capital gains tax):

| Return Metric | Annualized Rate | Ending Wealth Value | Key Planning Takeaway |
| :--- | :---: | :---: | :--- |
| **Nominal CAGR** | **`10.00%`** | **`$259,374`** | `2.59×` multiple (`+159.4%` cumulative) |
| **After-Tax CAGR (`15%` LTCG)** | **`8.94%`** | **`$235,468`** | `$23,906` liquidation tax paid (`−1.06%` tax drag) |
| **Real CAGR (Fisher, `2.5%` CPI)** | **`7.32%`** | **`$202,623`** | True purchasing power in today's dollars |
| **Real After-Tax CAGR** | **`6.28%`** | **`$183,950`** | Spendable inflation-adjusted compounding |
| **Exact Doubling Time** | **`7.27 yrs`** | `2.00×` | Rule of 72 approximation: `7.20 yrs` |

If your goal is **`$500,000`** at the same `10.00%` target CAGR, the **Reverse Solver** shows you either need **`16.89 years`** starting from `$100,000`, or **`$192,772`** invested today to hit `$500,000` in `10` years. Model ongoing monthly contributions and tax-advantaged accounts using our [Investment Calculator](/calculators/investment-calculator), [401(k) Calculator](/calculators/401k-calculator), and [Roth IRA Calculator](/calculators/roth-ira-calculator).

---

## Arithmetic Mean vs. Geometric CAGR (Volatility Drag Explained)

One of the costliest mistakes in portfolio planning is assuming a fund's **arithmetic average return** equals its actual compounding rate. Because percentage losses require disproportionately larger percentage gains to recover (`−20%` requires `+25%` just to break even), volatility erodes geometric compounding according to approximately `CAGR ≈ Mean − (σ² / 2)`.

Consider our default **5-year return sequence** (`+25%`, `−20%`, `+25%`, `+28%`, `+25%`) on `$100,000`:

| Metric | Value | Why It Matters |
| :--- | :---: | :--- |
| **Arithmetic Average Return** | `16.60%` | Simple sum divided by `5` — overstates real wealth creation |
| **True Geometric CAGR** | **`14.87%`** | Exact rate that compounds `$100,000` to `$200,000` (`2.00×`) |
| **Volatility Drag (Variance Drain)** | **`−1.73%`** | Annualized compounding loss from `20.5%` standard deviation |
| **Maximum Peak-to-Trough Drawdown** | **`−20.0%`** | Year-2 dip from `$125,000` to `$100,000` |

Understanding volatility drag is critical when planning retirement withdrawals with our [FIRE Early Retirement Calculator](/calculators/early-retirement-fire-calculator), [Retirement Calculator](/calculators/retirement-calculator), and [Annuity Calculator](/calculators/annuity-calculator).

---

## 2026 5-Asset Benchmark Matrix (`$100,000` Over 10 Years)

Compare your portfolio or business growth rate against five global asset classes over the exact same `10`-year horizon (`2.5%` US inflation):

| Asset Class / Benchmark | Typical Nominal CAGR | 10-Yr Nominal Balance | 10-Yr Real Balance | Multiple |
| :--- | :---: | :---: | :---: | :---: |
| **Cash / T-Bills** | `3.5%` | `$141,060` | `$110,196` | `1.41×` |
| **Aggregate Bonds** | `4.5%` | `$155,297` | `$121,318` | `1.55×` |
| **MSCI World Global ETF** | `8.5%` | `$226,098` | `$176,628` | `2.26×` |
| **S&P 500 Historical Avg.** | `10.0%` | `$259,374` | `$202,623` | `2.59×` |
| **Top-Quartile SaaS ARR** | `25.0%` | `$931,323` | `$727,548` | `9.31×` |

Check purchasing-power erosion directly with our [Inflation Calculator](/calculators/inflation-calculator), compare fixed-yield instruments via our [CD Calculator](/calculators/cd-calculator), [Savings Calculator](/calculators/savings-calculator), and [Simple Interest Calculator](/calculators/simple-interest-calculator), or discount future cash flows using our [Present Value Calculator](/calculators/present-value-calculator), [Future Value Calculator](/calculators/future-value-calculator), and [Interest Rate Calculator](/calculators/interest-rate-calculator).

For founders, real estate investors, and corporate finance teams tracking operating growth, combine CAGR with our [Margin Calculator](/calculators/margin-calculator), [Break-Even Calculator](/calculators/break-even-calculator), [Depreciation Calculator](/calculators/depreciation-calculator), [Rental Property Calculator](/calculators/rental-property-calculator), [Rent vs. Buy Calculator](/calculators/rent-vs-buy-calculator), and [Net Worth Calculator](/calculators/net-worth-calculator).

---

## Frequently Asked Questions

### What is the exact CAGR formula, and how does Fisher Real CAGR adjust for inflation?

Nominal CAGR equals `(Ending Value / Beginning Value)^(1 / n) − 1`, where `n` is the holding period in years. To measure true purchasing-power growth, the exact Fisher equation divides `(1 + Nominal CAGR)` by `(1 + Annual Inflation Rate)` and subtracts `1`. A `10.00%` nominal CAGR under `2.5%` inflation yields an exact **`7.32%` Real CAGR** — turning `$100,000` into `$259,374` nominally but `$202,623` in today's dollars.

### Why is true CAGR always lower than the arithmetic average return (Volatility Drag)?

Compounding is multiplicative, not additive: a `20%` drop requires a `25%` gain just to break even. In our default 5-year sequence (`+25%, −20%, +25%, +28%, +25%`), the simple arithmetic average is `16.60%`, yet actual geometric CAGR is **`14.87%`** — a **`−1.73%` volatility drag** driven by `20.5%` annualized standard deviation.

### How do capital gains taxes impact After-Tax CAGR?

Because capital gains taxes are typically owed upon liquidation in taxable brokerage accounts, tax applies to cumulative gain (`Ending Value − Beginning Value`). Growing `$100,000` to `$259,374` over `10` years (`10.00%` nominal CAGR) triggers `$23,906` in `15%` US federal LTCG tax, leaving `$235,468` net — an **`8.94%` After-Tax CAGR** and **`6.28%` Real After-Tax CAGR**.

### How accurate is the Rule of 72 compared to exact logarithmic doubling time?

Exact doubling time is `ln(2) / ln(1 + CAGR)`. At a `10.00%` CAGR, the exact doubling period is **`7.27 years`** while the Rule of 72 estimates `7.20 years` (an error of only `0.07` years). Above `20%` CAGR, Rule of 72 underestimates exact doubling time by more than `0.20` years, so our calculator computes both.

### How do I calculate CAGR between two exact calendar dates?

Switch the Holding Period toggle to exact dates to compute exact elapsed calendar days divided by `365.25`. For example, holding an investment from `2021-01-15` to `2026-07-15` equals `2,007` days or **`5.495 years`** — eliminating rounding errors on brokerage statements and SaaS quarterly reports.

### How does Reverse CAGR solve for projected wealth, required starting capital, or years to target?

Rearranging the CAGR equation yields three planning solvers: **Projected Ending Value** `= Start × (1 + g)^n`; **Required Starting Capital** `= Target / (1 + g)^n` (e.g., **`$192,772`** needed today at `10%` CAGR to reach `$500,000` in `10` years); and **Years to Target** `= ln(Target / Start) / ln(1 + g)` (**`16.89 years`** from `$100,000` to `$500,000` at `10%`).

### What is the difference between CAGR, ROI, and IRR?

Total ROI measures cumulative percentage gain without accounting for time (`+159.4%` over `10` years could be `10%` annually or `27%` over `4` years). CAGR annualizes a single lump-sum start-to-end journey. IRR (Internal Rate of Return) is required when multiple deposits, dividends, or cash withdrawals occur mid-period.

### What happens to CAGR if an investment drops to zero (-100% total loss)?

When Ending Value reaches zero while Beginning Value is positive, the exact geometric CAGR is **`−100.00%`**, representing total capital loss. Unlike legacy tools that clamp ending values to a non-zero floor and distort results, our engine accurately reports `−100.00%`.
