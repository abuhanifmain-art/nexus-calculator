---
metaTitle: "Average Return Calculator (2026) – CAGR & Drag"
metaDescription: "Calculate Geometric Mean (CAGR), Arithmetic Mean, Volatility Drag, Real Fisher inflation return, and DCA Money-Weighted IRR with verified 2026 formulas."
metaKeywords: "average return calculator, geometric mean return, arithmetic vs geometric return, cagr calculator, volatility drag, real return fisher equation, money-weighted irr"
---

# Average Return Calculator: Geometric CAGR, Volatility Drag & Real Returns (2026)

Asking for the "average return" of a stock, index fund, or brokerage portfolio sounds straightforward—until compounding, sequence volatility, inflation, expense ratios, and recurring cash flows distort the number. A simple **Arithmetic Mean** routinely overstates realized wealth because percentage gains and losses act multiplicatively rather than additively.

Use the interactive calculator above to compute three institutional return metrics in one place: **Periodic Returns & Volatility Drag** (with population standard deviation `σ`, max drawdown, fee/tax drag, and exact Fisher inflation erosion), **Start & End CAGR** (with exact doubling time vs. Rule of 72), and **Cash-Flow / DCA Money-Weighted Return (IRR)**. To explore single-lump-sum growth or multi-year compounding scenarios, pair this tool with our [CAGR Calculator](/en/calculators/cagr-calculator), [Investment Calculator](/en/calculators/investment-calculator), and [Compound Interest Calculator](/en/calculators/compound-interest-calculator).

## Arithmetic Mean vs. Geometric Mean (CAGR) Formula

When an asset produces periodic returns `r₁, r₂, ..., rₙ` across `n` periods (with `k` periods per year: `1` for annual, `4` for quarterly, `12` for monthly), the **Arithmetic Mean** averages them linearly, while the **Geometric Mean (Annualized CAGR / TWR)** chains every growth multiplier `(1 + rᵢ)` and extracts the exact compounded rate:

$$
R_{\text{geo,ann}} = \left(\prod_{i=1}^{n} (1 + r_i)\right)^{\frac{k}{n}} - 1 \quad \approx \quad R_{\text{arith,ann}} - \frac{\sigma_{\text{ann}}^{2}}{2}
$$

The gap between arithmetic and geometric average return (`R_arith − R_geo`) is **Volatility Drag** (also called *variance drain*). By Taylor expansion, annualized volatility drag closely tracks half the portfolio variance (`σ² / 2`). Higher volatility reduces realized compounding even when the arithmetic average stays constant—a mathematical reality every investor should check alongside our [S&P 500 Return Calculator](/en/calculators/s-and-p-500-calculator) and [ROI Calculator](/en/calculators/roi-calculator).

## Verified 2026 Portfolio Benchmarks: Real Compounding vs. Arithmetic Illusion

The table below shows exact, verified outputs from our calculation engine across four classic return sequences (starting capital, annual inflation, expense ratio `TER`, and capital gains tax where noted):

| Scenario & Annual Return Sequence | Start Capital | Arithmetic Mean | Geometric CAGR | Volatility Drag (`σ`) | Actual Ending Balance | Arithmetic Illusion | Real CAGR (Fisher) | Max Drawdown (Recovery) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **US Equity 5-Yr Cycle** (`+28.7%, -18.1%, +26.3%, +25.0%, +14.2%`; `2.5%` inf, `0.03%` TER) | `$10,000` | `15.22%` | **`13.70%`** | `1.52%` (`17.39%`) | **`$19,003.86`** | `$20,306.70` (`+$1,302.84`) | `10.93%` | `-18.10%` (`+22.10%`) |
| **±50% Volatility Drag Trap** (`+50%, -50%`; `0%` inf/fee/tax) | `$10,000` | `0.00%` | **`-13.40%`** | `13.40%` (`50.00%`) | **`$7,500.00`** | `$10,000.00` (`+$2,500.00`) | `-13.40%` | `-50.00%` (`+100.00%`) |
| **Crash & Recovery** (`-35%, +22%, +18%, +16%, +12%`; `2.5%` inf, `0.15%` TER) | `$25,000` | `6.60%` | **`3.98%`** | `2.62%` (`21.05%`) | **`$30,392.84`** | `$34,413.28` (`+$4,020.44`) | `1.45%` | `-35.00%` (`+53.85%`) |
| **Balanced 60/40 Portfolio** (`+11.4%, -14.2%, +17.6%, +14.8%, +8.5%, +9.2%`; `2.5%` inf, `0.10%` TER) | `$50,000` | `7.88%` | **`7.33%`** | `0.55%` (`10.36%`) | **`$76,444.12`** | `$78,830.84` (`+$2,386.72`) | `4.71%` | `-14.20%` (`+16.55%`) |

Look closely at the **US Equity 5-Yr Cycle** row: the exact volatility drag (`1.52%`) matches the theoretical variance drain (`σ² / 2 = 1.51%`) within one basis point, yet projecting with the arithmetic average (`15.22%`) overstates final wealth by **`$1,302.84`**. After `0.03%` ETF fees (`13.67%` net CAGR, `$18,975.38`) and a `15%` long-term capital gains tax on profit at liquidation, realized after-tax wealth settles at **`$17,629.07`** (`12.01%` after-tax CAGR). Compare long-term fee drag in our [Mutual Fund Calculator](/en/calculators/mutual-fund-calculator) and total wealth impact in our [Net Worth Calculator](/en/calculators/net-worth-calculator).

## Drawdown Asymmetry: Why Losses Hurt More Than Equal Gains

Because a decline shrinks the capital base from which future gains compound, the percentage gain required to break even rises non-linearly: `Recovery % = d / (1 − d)`.

| Peak-to-Trough Drawdown (`d`) | Remaining Capital (per `$10,000`) | Required Gain to Break Even | Years to Recover at `8%` CAGR |
| :---: | :---: | :---: | :---: |
| `-10%` | `$9,000` | **`+11.11%`** | `1.37` yrs |
| `-20%` | `$8,000` | **`+25.00%`** | `2.90` yrs |
| `-35%` | `$6,500` | **`+53.85%`** | `5.60` yrs |
| `-50%` | `$5,000` | **`+100.00%`** | `9.01` yrs |
| `-75%` | `$2,500` | **`+300.00%`** | `18.01` yrs |

Balancing equity growth with fixed income or cash buffers helps cap maximum drawdown. Evaluate lower-volatility anchors using our [Bond Calculator](/en/calculators/bond-calculator), [High-Yield Savings Calculator](/en/calculators/high-yield-savings-calculator), and [Savings Calculator](/en/calculators/savings-calculator).

## Start & End Value (CAGR) vs. Cash-Flow Money-Weighted Return (IRR)

Choosing the right calculator tab depends on whether you added or withdrew cash during the holding window:

1. **Start & End Value (CAGR / Lump Sum):** Suppose `$10,000` grows to `$22,500` over `7` years (`+125.00%` total ROI). Dividing `125% / 7` gives a misleading **Simple Annualized ROI of `17.86%`**. True geometric **CAGR is `12.28%`** (`2.25×` wealth multiple), doubling capital every **`5.98` years** (compared with `5.86` years via the Rule of 72). Adjusting for `2.5%` inflation via the exact **Fisher Equation** (`(1 + 0.1228)/(1 + 0.025) − 1`) yields a **Real CAGR of `9.54%`** (`$18,928.47` in today's purchasing power), while a `0.20%` annual fee trims ending wealth by `$313.12` (`12.06%` net CAGR). Cross-check time-value discounting with our [Future Value Calculator](/en/calculators/future-value-calculator), [Present Value Calculator](/en/calculators/present-value-calculator), and [Inflation Calculator](/en/calculators/inflation-calculator).
2. **Cash-Flow / DCA Return (Money-Weighted IRR):** Suppose you start with `$10,000`, contribute `$500` every month for `10` years (`120` deposits = `$70,000` total contributed), and finish with `$115,000` (`$45,000` investment gain, `64.29%` simple ROI on cost). Because later deposits compound for fewer years than early deposits, dividing ending balance by `$70,000` severely understates performance. Our guarded IRR solver finds the exact **Effective Annual Money-Weighted IRR of `8.49%`** (`8.18%` nominal APR, **`5.85%` real inflation-adjusted IRR**, and `$89,837.82` real purchasing power). For irregular cash-flow dates or multi-project analysis, use our [IRR Calculator](/en/calculators/irr-calculator), [Dividend Reinvestment Calculator](/en/calculators/dividend-reinvestment-calculator), and [Finance Calculator](/en/calculators/finance-calculator).

## Planning Across Retirement & Tax-Advantaged Accounts

Small differences in net compounded return dramatically change long-term retirement outcomes. A `1%` improvement in net annual return—achieved by lowering fund expenses, reducing volatility drag, or placing high-turnover assets inside tax-sheltered accounts—compounds across decades. Model account-specific rules using our [Retirement Calculator](/en/calculators/retirement-calculator), [401(k) Calculator](/en/calculators/401k-calculator), [Roth IRA Calculator](/en/calculators/roth-ira-calculator), [Annuity Calculator](/en/calculators/annuity-calculator), [RMD Calculator](/en/calculators/rmd-calculator), and [Interest Rate Calculator](/en/calculators/interest-rate-calculator).

## Frequently Asked Questions

### 1. What is the difference between arithmetic average return and geometric average return?
The **Arithmetic Mean** sums each period's percentage return and divides by the number of periods. It is useful for estimating a single future period's expected return, but it ignores compounding. The **Geometric Mean (CAGR)** multiplies all `(1 + r)` wealth factors and takes the `n`-th root, reporting the exact constant compound rate that grew your starting capital into your ending capital. Whenever returns vary across periods, the geometric mean is always lower than the arithmetic mean.

### 2. Why is `+50%` followed by `-50%` a `-13.40%` CAGR instead of `0%`?
Starting with `$10,000`, a `+50%` gain lifts your account to `$15,000`. A subsequent `-50%` drop cuts `$15,000` in half to **`$7,500`**—a cumulative loss of `-25.00%`. Although the arithmetic average is `(+50% − 50%) / 2 = 0.00%`, the true annualized geometric rate is `(0.75)^(1/2) − 1 = -13.40%`, creating a `13.40%` volatility drag and a `$2,500` overstatement gap.

### 3. How does volatility drag (`σ² / 2`) affect long-term compounding?
Volatility drag measures the compounding penalty caused by return swings. Mathematically, `R_geo ≈ R_arith − σ² / 2`. For example, in our 5-year US equity cycle (`σ = 17.39%`), theoretical variance drain is `(0.1739)² / 2 = 1.51%`, almost identical to the exact `1.52%` spread between the `15.22%` arithmetic average and `13.70%` geometric CAGR.

### 4. Should I use Time-Weighted Return (TWR / Geometric Mean) or Money-Weighted Return (IRR)?
Use **Time-Weighted Return (Mode 1)** when evaluating a fund manager, ETF, or strategy independently of when you deposited cash. Use **Money-Weighted Return / IRR (Mode 3)** when measuring your personal dollar-cost-averaging experience—for instance, `$10,000` plus `$500/month` for `10` years ending at `$115,000` delivers an exact `8.49%` effective annual IRR.

### 5. How is Real Inflation-Adjusted Return calculated?
Never simply subtract inflation from nominal return (`r_nom − π`), which slightly overstates real growth when returns are high. Our engine uses the exact **Fisher Equation**: `r_real = (1 + r_nom) / (1 + π) − 1`. On a `12.28%` nominal CAGR with `2.50%` annual inflation, exact real CAGR is `(1.1228 / 1.025) − 1 = 9.54%` (not `9.78%`).

### 6. How do I annualize monthly or quarterly returns?
Switch the Period Frequency dropdown in Mode 1 to **Quarterly (`4/yr`)** or **Monthly (`12/yr`)**. The engine chains every periodic factor `(1 + rᵢ)` and raises the product to the power `k / n`. For example, four quarterly returns of `+5%, -2%, +6%, +4%` produce a `3.20%` per-quarter geometric mean and an annualized CAGR of **`13.44%`** (`$11,343.70` ending wealth on `$10,000`).

### 7. What happens if one period suffers a `-100%` loss?
A single `-100%` period produces a growth multiplier of `(1 − 1.00) = 0`, permanently wiping out portfolio value to `$0.00` (`-100.00%` cumulative ROI and `-100.00%` geometric CAGR) regardless of earlier gains. Our calculator explicitly detects wipeout periods rather than displaying `NaN` errors.

### 8. How accurately does the Rule of 72 match exact doubling time?
The **Rule of 72** (`72 / CAGR%`) is a fast mental shortcut that is most accurate between `6%` and `10%`. At `12.28%` CAGR, the Rule of 72 estimates `5.86` years while the exact logarithmic formula `ln(2) / ln(1.1228)` gives **`5.98` years**. Mode 2 displays both figures side by side.
