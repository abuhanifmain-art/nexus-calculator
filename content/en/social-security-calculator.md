---
title: "Social Security Calculator"
description: "Estimate 2026 US Social Security benefits using official SSA bend points, 184,500 wage cap, 2.8% COLA, Age 62 vs. 67 vs. 70 break-even, earnings test & tax."
metaTitle: "Social Security Calculator 2026 — 62 vs. 67 vs. 70"
metaDescription: "Free 2026 Social Security Calculator: official 2026 SSA bend points, 2.8% COLA, 184,500 wage cap, Age 62 vs. 67 vs. 70 break-even curve, earnings test & tax."
metaKeywords: "social security calculator 2026, 2026 social security cola 2.8, social security break even age 62 67 70, 2026 pia bend points 1286 7749, 2026 earnings test 24480, social security provisional income tax"
faqs:
  - question: "What are the official 2026 Social Security COLA, taxable wage base, and maximum benefits?"
    answer: "For 2026, the Social Security Administration (SSA) set the Cost-of-Living Adjustment (COLA) at 2.8%, raised the OASDI taxable maximum wage base to USD 184,500 (up from USD 176,100 in 2025), and updated maximum monthly retirement benefits for lifelong top earners to roughly USD 4,152 at Full Retirement Age (FRA) and USD 5,181 at Age 70."
  - question: "What are the official 2026 Social Security PIA bend points?"
    answer: "For workers newly eligible (turning 62) in 2026, your Primary Insurance Amount (PIA) at Full Retirement Age equals 90% of the first USD 1,286 of Average Indexed Monthly Earnings (AIME), plus 32% of AIME between USD 1,286 and USD 7,749, plus 15% of AIME above USD 7,749."
  - question: "What are the exact break-even ages for claiming Social Security at 62 vs. 67 vs. 70?"
    answer: "For anyone born in 1960 or later (FRA 67), waiting until FRA 67 beats claiming early at 62 by Age 78.6; waiting until Age 70 beats claiming at 62 by Age 80.3; and Age 70 overtakes FRA 67 by Age 82.4. On a USD 75,000 career average through Age 88, Age 70 pays USD 735,456 vs. USD 599,700 at Age 62—an extra USD 135,756."
  - question: "How much does claiming early at 62 reduce my benefit vs. delaying until 70?"
    answer: "With an FRA of 67, claiming 60 months early at Age 62 permanently cuts your benefit by 30% (70% of PIA: 5/9% per month for the first 36 months plus 5/12% per month for the remaining 24 months). Delaying past FRA earns +2/3% per month (+8%/year), boosting Age 70 checks to 124% of PIA—77.1% higher monthly income than claiming at 62."
  - question: "How does the 2026 Social Security Retirement Earnings Test work if I still work?"
    answer: "If you claim benefits before Full Retirement Age in 2026, SSA temporarily withholds USD 1 for every USD 2 earned above USD 24,480/year (USD 2,040/month). During the calendar year you reach FRA, the limit jumps to USD 65,160 (USD 1 withheld per USD 3 above), and once you reach FRA there is no earnings limit."
  - question: "How much of my Social Security benefit is subject to federal income tax in 2026?"
    answer: "Under IRS Publication 915, taxation depends on Provisional Income (Other AGI + tax-exempt interest + 50% of Social Security). Single filers pay tax on 0% up to USD 25,000, up to 50% between USD 25,001 and USD 34,000, and up to 85% above USD 34,000. Married couples filing jointly face thresholds of USD 32,000 and USD 44,000."
  - question: "How do fewer than 35 years of work affect my Social Security AIME?"
    answer: "SSA always averages your highest 35 inflation-indexed earning years (420 months). Every year short of 35 enters the calculation as a zero, shrinking your AIME: working 30 years at USD 80,000 yields an AIME of USD 5,714.29 instead of USD 6,666.67, trimming your FRA benefit accordingly."
  - question: "How does the 50% Social Security spousal benefit work?"
    answer: "A lower-earning or non-working spouse who waits until their own Full Retirement Age can claim up to 50% of the higher earner's Primary Insurance Amount (PIA)—for example, adding USD 1,906.61/month on a USD 3,813.21 PIA—though claiming spousal benefits before FRA permanently reduces that 50% share."
---

Deciding when to claim **Social Security**—at **Age `62`**, **Full Retirement Age (`67`)**, or **Age `70`**—is often a **`$100,000+`** lifetime decision. Unlike legacy calculators still running outdated 2024 tables, our **2026 Social Security Calculator** embeds every official **2026 SSA.gov parameter**: the **`2.8%` COLA**, **`$184,500` OASDI taxable wage base**, **`$1,286 / $7,749` PIA bend points**, **`$24,480 / $65,160` earnings test limits**, and exact **IRS Publication 915** provisional-income taxation.

Run all three deterministic modes—**2026 PIA Benefit & Spousal Estimator**, **Age `62` vs. `67` vs. `70` Cumulative Break-Even Simulator**, and **2026 Working Earnings Test & Federal Tax Calculator**—complete with pure inline SVG charts and RFC-4180 CSV exports.

---

## Official 2026 Social Security Statutory Parameters (SSA.gov)

| 2026 SSA Statutory Rule | Official 2026 Figure | Prior 2025 Figure | Planning Impact |
| :--- | :---: | :---: | :--- |
| **Annual COLA Increase** | **`+2.8%`** | `+2.5%` | Protects purchasing power across all claiming ages |
| **OASDI Taxable Wage Base** | **`$184,500`** | `$176,100` | Max covered annual salary (`6.2%` employee FICA) |
| **PIA Bend Points (`90%/32%/15%`)** | **`$1,286` / `$7,749`** | `$1,226` / `$7,391` | Progressive formula replacing higher % of lower wages |
| **Earnings Test (Under FRA)** | **`$24,480`/yr** (`$2,040`/mo) | `$23,400`/yr | `$1` withheld per `$2` above limit until FRA recalculation |
| **Earnings Test (Year of FRA)** | **`$65,160`/yr** (`$5,430`/mo) | `$62,160`/yr | `$1` withheld per `$3` above limit; `$0` limit at/after FRA |
| **Max Monthly Benefit (FRA / 70)** | **`$4,152` / `$5,181`** | `$4,018` / `$5,108` | Requires 35 years at/above taxable maximum |

Coordinate Social Security with your personal portfolio withdrawals using our [Retirement Calculator](/calculators/retirement-calculator), [401(k) Calculator](/calculators/401k-calculator), [Roth IRA Calculator](/calculators/roth-ira-calculator), and [RMD Calculator](/calculators/rmd-calculator).

---

## The Official 2026 SSA PIA & Claiming Adjustment Formula

SSA averages your highest `35` indexed earning years (`420` months) into your **Average Indexed Monthly Earnings (`\text{AIME}`)** and applies the 2026 progressive bend points (`$1,286` and `$7,749`) to derive your **Primary Insurance Amount (`\text{PIA}`)** at Full Retirement Age:

$$
\text{PIA}_{2026} = 0.90\min(\text{AIME}, 1286) + 0.32\max\!\bigl(0, \min(\text{AIME}, 7749) - 1286\bigr) + 0.15\max(0, \text{AIME} - 7749)
$$

* **Early Reduction (`< \text{FRA}`):** `5/9%` per month for the first `36` months early plus `5/12%` per month beyond `36` (`-30.0%` total at Age `62` when FRA is `67`).
* **Delayed Retirement Credits (`> \text{FRA}`):** **`+2/3%` per month (`+8.0%`/year)** up to Age `70` (`+24.0%` total when FRA is `67`)—creating a **`77.1%`** monthly income spread between claiming at `62` (`70%` PIA) and `70` (`124%` PIA). Compare guaranteed lifetime Social Security income against private annuities using our [Annuity Calculator](/calculators/annuity-calculator), [Annuity Payout Calculator](/calculators/annuity-payout-calculator), and [Inflation Calculator](/calculators/inflation-calculator).

---

## Worked 2026 Benchmarks & Exact Break-Even Ages (FRA `67`)

| 2026 Career Profile (Born `1960+`, FRA `67`) | Age `62` (`70%`) | FRA `67` (`100%`) | Age `70` (`124%`) | Lifetime to Age `88`/`90` (`62` vs. `67` vs. `70`) | Break-Even Ages |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Average Earner (`$75,000`, `35` yrs)** | `$1,922.12`/mo | **`$2,745.88`/mo** | `$3,404.89`/mo | `$599,700` / `$691,962` / **`$735,456`** *(to 88)* | `78.6` / `80.3` / `82.4` |
| **High Earner (`$140,000`, `35` yrs)** | `$2,669.25`/mo | `$3,813.21`/mo | **`$4,728.38`/mo** *(+`$1,907` spousal)* | `$896,867` / `$1,052,446` / **`$1,134,811`** *(to 90)* | `78.6` / `80.3` / `82.4` |
| **2026 Early Worker (`$80,000`, `30` yrs, `$38k` job)** | **`$1,802.12`/mo** | `$2,574.45`/mo | `$3,192.32`/mo | **Withholds `$6,760`/yr** (`$563`/mo) under FRA | `78.6` / `80.3` / `82.4` |

Notice the universal **FRA `67` Break-Even Rule** (in constant real dollars): waiting for **FRA `67`** overtakes Age `62` at **Age `78.6`**, **Age `70`** overtakes Age `62` at **Age `80.3`**, and **Age `70`** overtakes FRA `67` at **Age `82.4`**. Because average life expectancy for a healthy 65-year-old extends into the mid-to-late 80s, delaying the higher earner's claim to `70` simultaneously maximizes lifetime payouts AND locks in the highest survivor benefit.

---

## 2026 Working Earnings Test & IRS Provisional Income Taxation (`0% / 50% / 85%`)

Mode 3 models two retirement surprises that catch millions of retirees off guard:
1. **IRS Provisional Income Taxation:** On our `$75,000` earner claiming `$32,951`/yr at FRA while married filing jointly with `$45,000` in pension/401(k) withdrawals, Provisional Income hits **`$61,475`** (above the `$44,000` MFJ tier), making **`63.3%`** (`$20,854`) of Social Security federally taxable (`$2,537.34`/mo net after `12%` tax). Coordinate tax-efficient withdrawals across our [Income Tax Calculator](/calculators/income-tax-calculator), [Marriage Tax Calculator](/calculators/marriage-tax-calculator), [Salary Calculator](/calculators/salary-calculator), [Hourly to Salary Calculator](/calculators/hourly-to-salary-calculator), and [Biweekly Salary Calculator](/calculators/biweekly-salary-calculator).
2. **Bridging to Age 70:** Many retirees draw down taxable savings or pre-tax 401(k) funds between ages `62` and `70` to delay Social Security and shrink future RMDs. Model your bridge portfolio using our [Investment Calculator](/calculators/investment-calculator), [Compound Interest Calculator](/calculators/compound-interest-calculator), [S&P 500 Calculator](/calculators/s-and-p-500-calculator), [Mutual Fund Calculator](/calculators/mutual-fund-calculator), [Dividend Reinvestment Calculator](/calculators/dividend-reinvestment-calculator), [Future Value Calculator](/calculators/future-value-calculator), [Savings Calculator](/calculators/savings-calculator), [High-Yield Savings Calculator](/calculators/high-yield-savings-calculator), [Budget Calculator](/calculators/budget-calculator), and [Net Worth Calculator](/calculators/net-worth-calculator).

---

## Frequently Asked Questions

### What are the official 2026 Social Security COLA, taxable wage base, and maximum benefits?
For 2026, the SSA COLA is **`2.8%`**, the OASDI taxable maximum wage base is **`$184,500`**, and maximum monthly benefits reach **`$4,152`** at FRA and **`$5,181`** at Age `70`.

### What are the official 2026 Social Security PIA bend points?
For workers first eligible in 2026, PIA equals `90%` of the first **`$1,286`** of AIME, `32%` between **`$1,286`** and **`$7,749`**, and `15%` above **`$7,749`**.

### What are the exact break-even ages for claiming Social Security at 62 vs. 67 vs. 70?
With an FRA of `67`, **FRA `67` beats `62` at Age `78.6`**, **Age `70` beats `62` at Age `80.3`**, and **Age `70` beats `67` at Age `82.4`** (an extra **`$135,756`** through Age `88` on `$75,000` average earnings).

### How much does claiming early at 62 reduce my benefit vs. delaying until 70?
Claiming at `62` permanently reduces checks by **`30%`** (`70%` of PIA for FRA `67`), whereas waiting until `70` adds **`+24%`** (`124%` of PIA)—making Age `70` checks **`77.1%` larger** than Age `62`.

### How does the 2026 Social Security Retirement Earnings Test work if I still work?
Under FRA in 2026, SSA withholds `$1` per `$2` earned above **`$24,480`/year** (`$6,760`/yr withheld on `$38,000` wages). In your FRA year, the threshold rises to **`$65,160`** (`$1` per `$3`); at/after FRA there is **no limit**.

### How much of my Social Security benefit is subject to federal income tax in 2026?
Up to **`50%`** is taxable when Provisional Income exceeds `$25,000` (Single) / `$32,000` (MFJ), and up to **`85%`** above `$34,000` (Single) / `$44,000` (MFJ).

### How do fewer than 35 years of work affect my Social Security AIME?
Every missing year below `35` enters your AIME average as `$0`—working `30` years at `$80,000` yields `$5,714.29` AIME instead of `$6,666.67`, lowering your lifetime monthly check.

### How does the 50% Social Security spousal benefit work?
A spouse claiming at their own FRA can receive up to **`50%`** of the higher earner's PIA (e.g., `$1,906.61`/mo on a `$3,813.21` PIA), permanently reduced if claimed before FRA.
