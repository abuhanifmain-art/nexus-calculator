---
metaTitle: "Rule of 72 Calculator 2026: Exact Doubling Time"
metaDescription: "Compare the Rule of 72 shortcut against exact ln(2)/ln(1+r) compounding, Rule of 69.3, 114/144 tripling, inflation halving (Rule of 70) & real net doubling."
faqs:
  - question: "How accurate is the Rule of 72 compared to exact logarithmic compounding?"
    answer: "The Rule of 72 achieves peak accuracy at an 8.0 percent annual return, estimating 9.00 years versus the exact logarithmic doubling time of 9.01 years (an error of only -0.07 percent). Accuracy drifts at extreme rates: at 4.5 percent it overstates by +0.25 years (16.00 vs 15.75 years), while at 24.0 percent credit card APR it understates by -0.22 years (3.00 vs 3.22 years, a -6.90 percent error)."
  - question: "When should I use the Rule of 69.3 or Rule of 70 instead of the Rule of 72?"
    answer: "Use the Rule of 69.3 (69.3 divided by r, plus 0.35) for continuous or daily compounding, where the natural logarithm of 2 (0.6931) governs exact growth. Use the Rule of 70 (70 divided by inflation rate) for low rates between 1 and 5 percent—especially purchasing-power erosion, where 3.0 percent inflation halves money in 23.33 years by Rule of 70 versus 23.45 years exact."
  - question: "How do the Rule of 114 and Rule of 144 calculate tripling and quadrupling time?"
    answer: "Divide 114 by your annual percentage return to estimate tripling time (3x) and 144 to estimate quadrupling time (4x). At 10.0 percent annual return, Rule of 114 predicts 11.40 years versus 11.53 years exact (ln(3)/ln(1.10)); at 8.0 percent it gives 14.25 years versus 14.27 years exact."
  - question: "How do inflation and investment taxes change your real doubling time?"
    answer: "Nominal doubling ignores taxes and rising prices. Earning 8.0 percent annually with a 15 percent tax drag leaves 6.80 percent nominal after tax; adjusting for 3.0 percent inflation via the Fisher equation lowers real net compounding to 3.69 percent, stretching real purchasing-power doubling from 9.01 years all the way to 19.13 years."
  - question: "How do I solve in reverse for the return rate needed to double money in 10 years?"
    answer: "Divide 72 by your target horizon for a quick estimate (72 / 10 = 7.20 percent) or apply the exact geometric root (2^(1/10) - 1) = 7.18 percent. Solving in reverse helps verify whether a retirement target is achievable with diversified equities or requires raising contributions."
  - question: "How does the Rule of 72 apply to high-APR credit card debt?"
    answer: "Compounding works identically against borrowers. Carrying an unpaid balance at 24.0 percent APR doubles your debt in 3.22 years exact (3.00 years by Rule of 72) if interest capitalizes—showing why paying off double-digit debt beats nearly every risk-free investment return."
  - question: "What is the multi-doubling wealth ladder over a 30-year investing horizon?"
    answer: "Investing USD 20,000 at 8.0 percent annual compounding produces roughly 3.33 doublings over 30 years, growing to USD 201,253.14 nominally. Even after 2.5 percent annual inflation, real purchasing power still reaches USD 95,945.96—nearly five times the initial real deposit."
  - question: "Does monthly or daily compounding shorten doubling time compared to annual compounding?"
    answer: "Yes, slightly. Because intra-year interest earns interest sooner, an 8.0 percent nominal rate compounded monthly yields an effective annual rate of 8.30 percent, trimming doubling time from 9.01 years to 8.69 years."
---

# Rule of 72 Calculator 2026: Exact Doubling Time, Rules of 69.3 / 70 / 114 & Real Net Growth

The **Rule of 72** is finance's fastest mental shortcut for estimating how many years an investment, savings deposit, or high-interest debt takes to double (`72 / r`). Yet in **2026 portfolio planning**, relying solely on `72 / r` leaves critical blind spots: approximation drift at low savings rates or `24%` credit card APRs, intra-year compounding frequency, **Rule of 70 inflation halving**, **Rule of 114 tripling**, and the dramatic drag of **capital gains taxes plus inflation** on real purchasing-power doubling time.

Pair this doubling diagnostic with our [Compound Interest Calculator](/en/calculators/compound-interest-calculator), [CAGR Calculator](/en/calculators/cagr-calculator), [Investment Calculator](/en/calculators/investment-calculator), and [Inflation Calculator](/en/calculators/inflation-calculator) to turn quick mental estimates into full multi-decade financial models.

## Exact Logarithmic Formula vs. Heuristic Shortcuts (72, 70, 69.3, 114, 144)

While the Rule of 72 approximates `t ≈ 72 / (100r)`, the exact number of years `t` required for capital to multiply by any factor `k` (where `k = 2` for doubling, `k = 3` for tripling, `k = 4` for quadrupling) under effective annual rate `r_{\text{eff}}` is strictly logarithmic:

$$t_{\text{exact}}(k, r_{\text{eff}}) = \frac{\ln(k)}{\ln(1 + r_{\text{eff}})}, \qquad r_{\text{req}}(k, t) = k^{1/t} - 1$$

Because `ln(2) ≈ 0.693147`, continuous compounding follows **`69.3 / r`** exactly. For discrete annual compounding, Taylor-series expansion around `r = 8%` yields `69.3 × (1 + r/2) ≈ 72.08`, explaining why `72` hits near-zero error (`-0.07%`) right at `8.0%`—and why `72` is famously divisible by `2, 3, 4, 6, 8, 9, 12, 18, 24, 36`.

## Verified 2026 Doubling, Tripling & Real After-Tax Benchmarks

Every row below is verified directly against our 2026 logarithmic engine (`3.0%` inflation and `15%` annual tax drag for real net doubling):

| Annual Rate (`r`) | Rule of 72 (`72/r`) | Exact Log (`2x`) | Error (`yr` / `%`) | Rule of 114 (`3x`) | Exact Log (`3x`) | Real After-Tax `2x` (`3%` Infl, `15%` Tax) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **4.5% (HYSA / CD)** | `16.00 y` | **15.75 y** | `+0.25 y` (`+1.60%`) | `25.33 y` | **24.96 y** | **86.88 y** *(barely beats inflation)* |
| **8.0% (Peak Accuracy)** | `9.00 y` | **9.01 y** | `-0.01 y` (`-0.07%`) | `14.25 y` | **14.27 y** | **19.13 y** *(more than 2x nominal time)* |
| **10.0% (Equity Avg)** | `7.20 y` | **7.27 y** | `-0.07 y` (`-1.00%`) | `11.40 y` | **11.53 y** | **13.32 y** |
| **24.0% (Credit Card)** | `3.00 y` | **3.22 y** | `-0.22 y` (`-6.90%`) | `4.75 y` | **5.11 y** | **4.44 y** *(compounding debt hazard)* |

Look at two standout lessons in that table:
1. **The Real After-Tax Shock:** Earning `4.5%` in a taxable high-yield savings account (`15%` tax -> `3.825%` after tax) during `3.0%` inflation yields only **`0.80%` real annual growth**, stretching true purchasing-power doubling from `15.75` nominal years to **`86.88` real years**! Even at `8.0%` equity returns, real after-tax doubling takes **`19.13` years**, not `9.01`.
2. **Rule of 70 Purchasing-Power Halving & Reverse Solving:** At `3.0%` inflation, idle cash loses half its buying power in **`23.45` exact years** (`23.33` years by Rule of 70). Meanwhile, solving in reverse to double capital in exactly **`10` years** requires **`7.18%` exact** (`7.20%` via Rule of 72). Over `30` years at `8.0%`, `USD 20,000` climbs to **`USD 201,253.14` nominal** (`USD 95,945.96` real at `2.5%` inflation).

## Connect Doubling Math Across Your Entire Wealth & Cash-Flow Plan

- **Time Value of Money & Interest Mechanics:** Deepen your compounding models with our [Future Value Calculator](/en/calculators/future-value-calculator), [Present Value Calculator](/en/calculators/present-value-calculator), [Simple Interest Calculator](/en/calculators/simple-interest-calculator), and [Interest Rate Calculator](/en/calculators/interest-rate-calculator).
- **Cash Reserves, CDs & Fixed Income:** Benchmark safe yields against inflation using the [Savings Calculator](/en/calculators/savings-calculator), [High-Yield Savings Calculator](/en/calculators/high-yield-savings-calculator), [CD Calculator](/en/calculators/cd-calculator), and [Bond Calculator](/en/calculators/bond-calculator).
- **Equities, Dividends & Return Analytics:** Test stock-market compounding and project cash flows with the [S&P 500 Calculator](/en/calculators/s-and-p-500-calculator), [Dividend Reinvestment Calculator](/en/calculators/dividend-reinvestment-calculator), [Average Return Calculator](/en/calculators/average-return-calculator), [ROI Calculator](/en/calculators/roi-calculator), and [IRR Calculator](/en/calculators/irr-calculator).
- **Tax-Advantaged Retirement & Net Worth:** Eliminate annual tax drag to keep doubling times close to nominal speed using the [401(k) Growth Calculator](/en/calculators/401k-growth-calculator), [Roth IRA Calculator](/en/calculators/roth-ira-calculator), [Early Retirement FIRE Calculator](/en/calculators/early-retirement-fire-calculator), [Retirement Calculator](/en/calculators/retirement-calculator), and [Net Worth Calculator](/en/calculators/net-worth-calculator).

## Frequently Asked Questions

### How accurate is the Rule of 72 compared to exact logarithmic compounding?

The Rule of 72 achieves peak accuracy at an `8.0%` annual return, estimating `9.00` years versus the exact logarithmic doubling time of `9.01` years (an error of only `-0.07%`). Accuracy drifts at extreme rates: at `4.5%` it overstates by `+0.25` years (`16.00` vs `15.75` years), while at `24.0%` credit card APR it understates by `-0.22` years (`3.00` vs `3.22` years, a `-6.90%` error).

### When should I use the Rule of 69.3 or Rule of 70 instead of the Rule of 72?

Use the Rule of 69.3 (`69.3` divided by `r`, plus `0.35`) for continuous or daily compounding, where the natural logarithm of `2` (`0.6931`) governs exact growth. Use the Rule of 70 (`70` divided by inflation rate) for low rates between `1%` and `5%`—especially purchasing-power erosion, where `3.0%` inflation halves money in `23.33` years by Rule of 70 versus `23.45` years exact.

### How do the Rule of 114 and Rule of 144 calculate tripling and quadrupling time?

Divide `114` by your annual percentage return to estimate tripling time (`3x`) and `144` to estimate quadrupling time (`4x`). At `10.0%` annual return, Rule of 114 predicts `11.40` years versus `11.53` years exact (`ln(3)/ln(1.10)`); at `8.0%` it gives `14.25` years versus `14.27` years exact.

### How do inflation and investment taxes change your real doubling time?

Nominal doubling ignores taxes and rising prices. Earning `8.0%` annually with a `15%` tax drag leaves `6.80%` nominal after tax; adjusting for `3.0%` inflation via the Fisher equation lowers real net compounding to `3.69%`, stretching real purchasing-power doubling from `9.01` years all the way to `19.13` years.

### How do I solve in reverse for the return rate needed to double money in 10 years?

Divide `72` by your target horizon for a quick estimate (`72 / 10 = 7.20%`) or apply the exact geometric root `(2^(1/10) - 1) = 7.18%`. Solving in reverse helps verify whether a retirement target is achievable with diversified equities or requires raising contributions.

### How does the Rule of 72 apply to high-APR credit card debt?

Compounding works identically against borrowers. Carrying an unpaid balance at `24.0%` APR doubles your debt in `3.22` years exact (`3.00` years by Rule of 72) if interest capitalizes—showing why paying off double-digit debt beats nearly every risk-free investment return.

### What is the multi-doubling wealth ladder over a 30-year investing horizon?

Investing `USD 20,000` at `8.0%` annual compounding produces roughly `3.33` doublings over `30` years, growing to `USD 201,253.14` nominally. Even after `2.5%` annual inflation, real purchasing power still reaches `USD 95,945.96`—nearly five times the initial real deposit.

### Does monthly or daily compounding shorten doubling time compared to annual compounding?

Yes, slightly. Because intra-year interest earns interest sooner, an `8.0%` nominal rate compounded monthly yields an effective annual rate of `8.30%`, trimming doubling time from `9.01` years to `8.69` years.
