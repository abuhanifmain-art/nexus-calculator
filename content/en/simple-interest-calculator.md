---
title: "Simple Interest Calculator"
slug: "simple-interest-calculator"
category: "Financial"
locale: "en"
metaTitle: "Simple Interest Calculator 2026: I = Prt & 360/365"
metaDescription: "Free 2026 simple interest calculator (I = Prt). Solve for interest, principal, rate, or time with 360/365 day-count rules, after-tax yield, compound gap & CSV."
lastUpdated: "2026-12-25"
faqs:
  - question: "What is the exact formula for simple interest and total ending balance?"
    answer: "Simple interest is calculated strictly on the original principal using I = P × r × t, where P is principal, r is the annual interest rate as a decimal, and t is time in years. Total ending balance is A = P(1 + rt). For example, 10,000 USD at 6.0% for 5 years earns 3,000 USD in simple interest for a 13,000 USD total."
  - question: "How do I solve backwards for principal, interest rate, or time?"
    answer: "Rearranging A = P(1 + rt) lets you solve for any missing variable: Principal P = A / (1 + rt), Annual Rate r = (A - P) / (P × t), and Time t = (A - P) / (P × r). Switch the solver pills at the top of our calculator to invert any equation instantly."
  - question: "What is the difference between Exact 365 and Ordinary 360 Banker's Rule day counts?"
    answer: "Under Exact/365, daily accrual divides the annual rate by 365 days; under Ordinary 360 (Banker's Rule, standard for US Treasury Bills and commercial paper), it divides by 360. Because 1/360 is 1.389% larger than 1/365, a 180-day 25,000 USD note at 4.75% earns 593.75 USD under Banker's 360 versus 585.62 USD under Exact/365 (an 8.13 USD difference)."
  - question: "How much more does compound interest earn than simple interest over 5 years?"
    answer: "Simple interest grows in a straight line because earned interest is never reinvested. On 10,000 USD at 6.0% for 5 years, simple interest yields 13,000.00 USD (5.387% equivalent CAGR), while monthly compounding grows to 13,488.50 USD (+488.50 USD) and daily compounding reaches 13,498.26 USD (+498.26 USD)."
  - question: "How do taxes affect simple interest income on notes, CDs, and Treasury bills?"
    answer: "Interest earned in taxable accounts is taxed as ordinary income (though US Treasury bill interest is exempt from state and local income taxes). At a 22% federal bracket on our 10,000 USD 5-year note, 660.00 USD goes to tax—reducing net interest from 3,000.00 USD to 2,340.00 USD and lowering effective yield from 6.00% to 4.68%."
  - question: "Which real-world financial products use simple interest instead of compounding?"
    answer: "Simple interest is widely used in US auto loans (daily simple interest on remaining principal), short-term personal promissory notes, Treasury bills and commercial paper (discount/360 basis), bridge loans, and non-compounding certificates of deposit or coupon bonds that pay out interest periodically."
  - question: "Is simple interest better for borrowers or investors?"
    answer: "Simple interest strongly favors borrowers—because unpaid interest does not compound into interest-on-interest—whereas long-term investors strongly prefer compound interest. Over very short horizons like 180 days, however, simple and monthly compound interest differ by less than 6 USD on 25,000 USD."
  - question: "Why does the equivalent CAGR of a simple interest investment decline over longer horizons?"
    answer: "Because simple interest pays a fixed dollar amount every year (600 USD/yr on 10,000 USD at 6%), each year's interest becomes a smaller percentage of the growing balance. Over 5 years at 6.0% simple interest, your equivalent compound annual growth rate (CAGR) drops to 5.387%."
---

Simple interest computes interest strictly on your original starting principal—never on previously earned interest. Although the core formula looks straightforward, real-world banking and treasury calculations require **day-count conventions (`Exact/365` vs. `Banker's Rule 360`)**, **4-variable algebraic solving** (`I/A`, `P`, `r`, or `t`), **after-tax net yield**, and direct visibility into the **compounding gap** over multi-year terms. Our 2026 Simple Interest Calculator handles every case cleanly; to model reinvesting interest into exponential growth, switch to our [Compound Interest Calculator](/calculators/compound-interest-calculator) or general [Interest Calculator](/calculators/interest-calculator).

## Simple Interest Formula & 4-Variable Algebraic Inversion

Given starting principal `P`, annual nominal rate `r` (decimal), and time `t` in years (`days / 365`, `days / 360`, or `months / 12`), simple interest `I` and final balance `A` satisfy:

$$I = P \cdot r \cdot t, \quad A = P(1 + r t)$$

From this single identity, our algebraic solver isolates any missing input: **Principal** `P = A / (1 + rt)`, **Annual Rate** `r = (A - P) / (P × t)`, and **Time** `t = (A - P) / (P × r)`. For amortized loan rate conversions or true fee-inclusive yields, pair this tool with our [Interest Rate Calculator](/calculators/interest-rate-calculator) and [APR Calculator](/calculators/apr-calculator).

## Verified 2026 Benchmarks Across 4 Market Conventions

| Metric | US 5-Yr Note (`$10k`, `6.0%`) | US 180d T-Bill (`$25k`, `360`) | France 3-Yr PFU (`€15k`, `4.5%`) | Germany 270d `30/360` (`€20k`) |
| :--- | :--- | :--- | :--- | :--- |
| **Day-Count Basis / Time (`t`)** | `Exact/365` (`5.000` yrs) | `Banker 360` (`0.500` yrs) | `Exact/365` (`3.000` yrs) | `30/360` (`0.750` yrs) |
| **Gross Simple Interest (`I`)** | **`$3,000.00`** (`$50.00/mo`) | **`$593.75`** (`$3.30/day`) | **`€2,025.00`** (`€56.25/mo`) | **`€637.50`** (`€2.36/day`) |
| **Gross Ending Balance (`A`)** | **`$13,000.00`** | **`$25,593.75`** | **`€17,025.00`** | **`€20,637.50`** |
| **Tax Rate / Tax Drag** | `22%` (`-$660.00`) | `24%` (`-$142.50`) | `30%` PFU (`-€607.50`) | `26.375%` (`-€168.14`) |
| **After-Tax Net Balance (Yield)** | **`$12,340.00`** (`4.68%`) | **`$25,451.25`** (`3.61%`) | **`€16,417.50`** (`3.15%`) | **`€20,469.36`** (`3.13%`) |
| **Monthly Compounding Total** | `$13,488.50` (**`+$488.50`**) | `$25,599.66` (`+$5.91`) | `€17,163.72` (`+€138.72`) | `€20,646.61` (`+€9.11`) |
| **Banker's 360 Extra vs. 365** | `+$41.67` (`+1.389%`) | **`+$8.13`** (`$593.75` vs `$585.62`) | `+€28.13` | **`+€8.73`** (`€637.50` vs `€628.77`) |
| **Equivalent Annual CAGR** | `5.387%` (decays vs `6.0%`) | `4.806%` | `4.311%` | `4.272%` |

## Banker's Rule (`360`) vs. Exact (`365`) & Simple vs. Compound Gap

Two subtle mechanics regularly catch borrowers and bond investors off guard:
1. **The `+1.389%` Banker's Rule Premium:** Commercial promissory notes, US Treasury bills, and European *30/360* money-market contracts divide the year into `360` days instead of `365`. Over `180` days on a `$25,000` note at `4.75%`, `180/360 = 0.5000` yields **`$593.75`** versus `$585.62` under `180/365`—an extra **`$8.13`** every six months (`+$41.67` over 5 years on `$10k`).
2. **Short Horizon vs. Multi-Year Compounding Gap:** Over `180` days, simple interest (`$25,593.75`) and monthly compounding (`$25,599.66`) differ by just `$5.91`. Over `5` years on `$10,000` at `6%`, however, monthly compounding pulls ahead by **`$488.50`** (`$13,488.50` vs. `$13,000.00`), and daily compounding pulls ahead by **`$498.26`**. Estimate how quickly compounded money doubles with our [Rule of 72 Calculator](/calculators/rule-of-72-calculator) or measure real purchasing power after price rises in our [Inflation Calculator](/calculators/inflation-calculator).

## Where Simple Interest Applies in Loans & Fixed Income

Daily simple interest governs most amortized installment loans—meaning extra payments immediately shrink daily per-diem interest. Model full repayment schedules across our [Loan Calculator](/calculators/loan-calculator), [Auto Loan Calculator](/calculators/auto-loan-calculator), [Personal Loan Calculator](/calculators/personal-loan-calculator), [Student Loan Calculator](/calculators/student-loan-calculator), [Business Loan Calculator](/calculators/business-loan-calculator), [Amortization Calculator](/calculators/amortization-calculator), [Payment Calculator](/calculators/payment-calculator), and [Debt Payoff Calculator](/calculators/debt-payoff-calculator).

On the savings and fixed-income side, compare non-compounding notes and coupon yields against reinvested accounts using our [Savings Calculator](/calculators/savings-calculator), [High-Yield Savings Calculator](/calculators/high-yield-savings-calculator), [CD Calculator](/calculators/cd-calculator), [Bond Calculator](/calculators/bond-calculator), [Future Value Calculator](/calculators/future-value-calculator), [Present Value Calculator](/calculators/present-value-calculator), [CAGR Calculator](/calculators/cagr-calculator), and [ROI Calculator](/calculators/roi-calculator).

## Frequently Asked Questions

### What is the exact formula for simple interest and total ending balance?

Simple interest multiplies original principal by annual rate and time in years: `I = P × r × t`, giving ending balance `A = P(1 + rt)`. On `$10,000` at `6.0%` for `5` years, `I = $3,000.00` and `A = $13,000.00`.

### How do I solve backwards for principal, interest rate, or time?

Isolate the unknown variable from `A = P(1 + rt)`: `P = A / (1 + rt)`, `r = (A - P) / (P × t)`, and `t = (A - P) / (P × r)`. Select any of the four solver buttons above to invert the formula automatically.

### What is the difference between Exact 365 and Ordinary 360 Banker's Rule day counts?

Exact/365 uses a `365`-day year while Ordinary 360 (Banker's Rule) uses a `360`-day denominator—increasing accrued interest by **`+1.389%`**. On `$25,000` for `180` days at `4.75%`, Banker's 360 yields **`$593.75`** vs. `$585.62` under Exact/365 (`+$8.13`).

### How much more does compound interest earn than simple interest over 5 years?

On `$10,000` at `6.0%` for `5` years, simple interest finishes at **`$13,000.00`**, while monthly compounding reaches **`$13,488.50`** (`+$488.50`) and daily compounding reaches **`$13,498.26`** (`+$498.26`).

### How do taxes affect simple interest income on notes, CDs, and Treasury bills?

Taxable interest is taxed at your marginal income bracket (`22%` reduces `$3,000.00` gross interest to **`$2,340.00`** net, cutting effective yield from `6.00%` to **`4.68%`**). US Treasury bills are federally taxed but exempt from state and local income taxes.

### Which real-world financial products use simple interest instead of compounding?

Auto loans (daily simple interest), short-term promissory notes, US Treasury bills, commercial paper, bridge loans, and simple-payout certificates of deposit or coupon bonds all rely on simple interest mechanics.

### Is simple interest better for borrowers or investors?

Borrowers benefit from simple interest because unpaid interest does not compound onto principal, whereas multi-year savers strongly prefer compound interest. Over horizons under 6 months, the gap is tiny (`$5.91` on `$25,000` over 180 days).

### Why does the equivalent CAGR of a simple interest investment decline over longer horizons?

Because annual simple interest stays flat (`$600/yr` on `$10,000` at `6%`) while your cumulative balance grows, your effective annualized growth rate decays—falling to **`5.387%`** CAGR over `5` years.
