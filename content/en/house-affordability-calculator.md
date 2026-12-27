---
title: "House Affordability Calculator — 2026 DTI & Budget Guide"
metaTitle: "House Affordability Calculator 2026: DTI & Budget"
description: "Calculate 2026 maximum home price using 28/36 Conventional, 31/43 FHA & VA rules, PMI, closing costs, cash-vs-DTI limits, rate-shock stress tests & CSV."
metaDescription: "Calculate 2026 maximum home price using 28/36 Conventional, 31/43 FHA & VA rules, PMI, closing costs, cash-vs-DTI limits, rate-shock stress tests & CSV."
metaKeywords: "house affordability calculator 2026, how much house can i afford, 28 36 rule calculator, mortgage affordability dti, home buying budget"
lastUpdated: "2026-12-25"
faqs:
  - question: "How does the 28/36 rule determine how much house I can afford in 2026?"
    answer: "Under the 28/36 Conventional rule, total monthly housing costs (Principal, Interest, Property Tax, Homeowners Insurance, PMI, and HOA) should not exceed 28% of gross monthly income, and total monthly debt payments (housing plus auto, student, and credit card minimums) should not exceed 36%. On USD 120,000 gross income (USD 10,000/month) with USD 500/month debt, the 28% front-end cap limits housing to USD 2,800/month."
  - question: "Why must closing costs be deducted from available cash before calculating your down payment?"
    answer: "Buyers routinely forget that 3% US buyer closing costs (title, appraisal, origination, prepaid escrow) come out of the exact same cash pool as your down payment. With USD 75,000 total cash on a USD 384,080 home, USD 11,522 covers closing costs, leaving USD 63,478 (16.5%) as actual down payment—pushing LTV to 83.5% and triggering USD 187/month PMI."
  - question: "How do FHA (31/43) and VA (0% down) loans change buying power compared to Conventional?"
    answer: "On USD 120,000 income and USD 75,000 cash, a strict 20% down Conventional loan is cash-capped at USD 326,087 (no PMI). Standard 5%+ Conventional reaches USD 384,080 with USD 187/month PMI. FHA (3.5% down, 31/43 DTI, 0.55% MIP) lifts buying power to USD 430,106, while eligible VA buyers (0% down, no monthly PMI, 2.15% funding fee) reach USD 524,234."
  - question: "How much buying power does a 1% mortgage rate increase destroy?"
    answer: "At a 6.35% baseline rate, maximum home price is USD 384,080. A +1.0% jump to 7.35% cuts buying power by -USD 24,719 to USD 359,361, and a +2.0% shock to 8.35% erases -USD 46,560 down to USD 337,521. Conversely, a -1.0% rate drop to 5.35% adds +USD 27,988 (USD 412,068)."
  - question: "What is the difference between Income-Capped and Cash-Capped affordability?"
    answer: "Every home purchase faces two independent ceilings: your Income Cap (determined by Front-End and Back-End DTI ratios) and your Cash Cap (Total Available Cash divided by Minimum Down Payment % plus Closing Cost %). Your true maximum price is always the lower of the two."
  - question: "When does Private Mortgage Insurance (PMI) apply, and how does it affect affordability?"
    answer: "Conventional lenders require PMI whenever Loan-to-Value (LTV) exceeds 80% (less than 20% down). At a typical 0.70% annual rate on a USD 320,603 loan, PMI adds USD 187/month directly inside your 28% front-end DTI ceiling—reducing maximum home price by roughly USD 25,000 until LTV drops to 78%."
  - question: "What is the 2026 US FHFA conforming loan limit before a mortgage becomes Jumbo?"
    answer: "For 2026, the FHFA baseline conforming limit for a 1-unit home is USD 832,750 (up to USD 1,249,125 in high-cost counties). Borrowing above USD 832,750 triggers Jumbo underwriting with stricter credit scores, higher down payments, and 6-18 months of cash reserves."
  - question: "How much existing monthly debt reduces my home buying budget?"
    answer: "Once monthly debts exceed 8% of gross monthly income (the gap between 28% front-end and 36% back-end DTI), every additional USD 100/month in car loans or credit card payments directly crowds out USD 100/month of mortgage capacity—cutting home buying power by roughly USD 14,000-USD 16,000 at 6.35%."
---

## How the 2026 House Affordability Calculator Works

Determining **how much house you can afford** requires solving two simultaneous banking constraints: **monthly cash-flow underwriting** (Front-End and Back-End Debt-to-Income ratios including Principal, Interest, Taxes, Insurance, PMI, and HOA) and **upfront cash-to-close** (splitting your savings between down payment and buyer closing costs or stamp duties).

This **2026 House Affordability Calculator** replaces simplified linear estimates with an iterative fixed-point underwriting engine covering **US (`28/36` Conventional, `31/43` FHA, VA `0%` down)**, **Germany (`35%` net + `10.5%` *Kaufnebenkosten*)**, **France (HCSF `35%` + `25`-year cap)**, and **Spain (`35%` net + `80%` LTV / `30%` cash rule)**—complete with **3 Comfort Tiers**, **Loan Program Comparison**, **Rate-Shock Stress Testing**, and **CSV Export**.

### Simultaneous DTI & Cash-to-Close Underwriting Formula

For monthly income `Y`, monthly debts `D`, total cash `C`, front/back DTI limits `f` and `b`, minimum down payment `d_{\min}`, closing cost rate `c`, and monthly housing payment `H(P)` (including P&I, tax, insurance, PMI, and HOA):

$$P_{\max} = \min\!\left(\sup\bigl\{P : H(P) \le \min(fY,\, bY - D)\bigr\},\;\frac{C}{d_{\min} + c}\right)$$

Verify your exact monthly amortization and qualification ratios alongside our [Mortgage Calculator](/calculators/mortgage-calculator), [Debt-to-Income (DTI) Ratio Calculator](/calculators/debt-to-income-ratio-calculator), and [Down Payment Calculator](/calculators/down-payment-calculator).

---

## Worked US 2026 Example (`$120,000` Gross Income, `$75,000` Cash, `6.35%`)

Using our **US 2026 Conventional `28/36` preset** (`$120,000` gross household income = `$10,000/mo`, `$500/mo` auto/student debt, `$75,000` total liquid cash, `6.35%` 30-year fixed rate, `1.15%` property tax, `$1,800/yr` insurance, `$100/mo` HOA, `3.0%` closing costs, and `0.70%` PMI above `80%` LTV):

| Underwriting Metric | 2026 Engine Result | Key Insight |
| :--- | :---: | :--- |
| **Max Affordable Home Price** | **`$384,080`** | Capped by **Front-End DTI (`28.0%`)** (Cash cap: `$937,500`) |
| **Mortgage Loan & LTV** | **`$320,603`** (`83.5%` LTV) | Well below the `$832,750` 2026 FHFA conforming limit |
| **Cash-to-Close Split** | **`$63,478` down** + **`$11,522` closing** | `3.0%` closing costs reduce net down payment from `19.5%` to `16.5%` |
| **All-In Monthly Housing** | **`$2,800/mo`** (`28%` / `33%` DTI) | `$1,995` P&I + `$368` Tax + `$150` Ins + `$187` PMI + `$100` HOA |
| **Monthly Leftover (Gross)** | **`$6,700/mo`** | After `$2,800` housing + `$500` existing debts |

### 3-Tier Comfort Budget vs. Loan Program Matrix

| Scenario / Loan Program | DTI / Rule | Max Home Price | Monthly PMI / MIP | All-In Monthly | Limiting Factor |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Conservative Budget** | `25% / 33%` | **`$346,431`** | `$163` | `$2,500` | Front-End DTI |
| **Balanced Conventional (`5%+` down)** | `28% / 36%` | **`$384,080`** | `$187` | `$2,800` | Front-End DTI |
| **Lender Stretch Budget** | `31% / 43%` | **`$421,730`** | `$210` | `$3,100` | Front-End DTI |
| **Conventional `20%` Down (No PMI)** | `28% / 36%` | **`$326,087`** | **`$0`** | `$2,300` | **Upfront Cash (`23%`)** |
| **FHA `3.5%` Down (`6.10%` + `0.55%` MIP)** | `31% / 43%` | **`$430,106`** | `$169` | `$3,100` | Front-End DTI |
| **VA `0%` Down (`6.00%`, `2.15%` FF)** | `41% / 41%` | **`$524,234`** | **`$0`** | `$3,600` | Back-End DTI |

Explore each mortgage path in detail using our [FHA Loan Calculator](/calculators/fha-loan-calculator), [VA Mortgage Calculator](/calculators/va-mortgage-calculator), [Jumbo Mortgage Calculator](/calculators/jumbo-mortgage-calculator), and [Rent vs. Buy Calculator](/calculators/rent-vs-buy-calculator).

---

## Interest-Rate Shock Sensitivity (`5.35%` to `8.35%`)

Every `0.5%` move in 30-year mortgage rates shifts buying power by roughly **`$12,000–$14,000`** on a `$120,000` income:

| Mortgage Rate | Rate Shock | Max Home Price | Buying Power Shift | All-In Monthly | Lifetime Interest |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **`5.35%`** | `−1.0%` | **`$412,068`** | **`+$27,988`** | `$2,800` | `$352,248` |
| **`5.85%`** | `−0.5%` | **`$397,640`** | `+$13,560` | `$2,800` | `$375,204` |
| **`6.35%` (Base)** | `0.0%` | **`$384,080`** | `$0` | `$2,800` | `$397,563` |
| **`6.85%`** | `+0.5%` | **`$371,337`** | `−$12,743` | `$2,800` | `$419,296` |
| **`7.35%`** | `+1.0%` | **`$359,361`** | **`−$24,719`** | `$2,800` | `$440,384` |
| **`8.35%`** | `+2.0%` | **`$337,521`** | **`−$46,560`** | `$2,800` | `$480,582` |

Inspect full loan schedules and prepayment strategies with our [Mortgage Amortization Calculator](/calculators/mortgage-amortization-calculator), [Amortization Calculator](/calculators/amortization-calculator), [Mortgage Payoff Calculator](/calculators/mortgage-payoff-calculator), [Mortgage Refinance Calculator](/calculators/mortgage-refinance-calculator), [HELOC Calculator](/calculators/heloc-calculator), and [APR Calculator](/calculators/apr-calculator).

To align homeownership with your broader financial plan, check our [Rent Calculator](/calculators/rent-calculator), [Rental Property Calculator](/calculators/rental-property-calculator), [Real Estate Calculator](/calculators/real-estate-calculator), [Budget Calculator](/calculators/budget-calculator), [Savings Calculator](/calculators/savings-calculator), [Salary Calculator](/calculators/salary-calculator), [Income Tax Calculator](/calculators/income-tax-calculator), [Net Worth Calculator](/calculators/net-worth-calculator), and [Loan Calculator](/calculators/loan-calculator).

---

## Frequently Asked Questions

### How does the 28/36 rule determine how much house I can afford in 2026?

Under the `28/36` Conventional rule, total monthly housing costs (Principal, Interest, Property Tax, Homeowners Insurance, PMI, and HOA) should not exceed `28%` of gross monthly income, and total monthly debt payments (housing plus auto, student, and credit card minimums) should not exceed `36%`. On `$120,000` gross income (`$10,000/month`) with `$500/month` debt, the `28%` front-end cap limits housing to **`$2,800/month`**.

### Why must closing costs be deducted from available cash before calculating your down payment?

Buyers routinely forget that `3%` US buyer closing costs (title, appraisal, origination, prepaid escrow) come out of the exact same cash pool as your down payment. With `$75,000` total cash on a `$384,080` home, `$11,522` covers closing costs, leaving `$63,478` (`16.5%`) as actual down payment — pushing LTV to `83.5%` and triggering `$187/month` PMI.

### How do FHA (31/43) and VA (0% down) loans change buying power compared to Conventional?

On `$120,000` income and `$75,000` cash, a strict `20%` down Conventional loan is cash-capped at **`$326,087`** (no PMI). Standard `5%+` Conventional reaches **`$384,080`** with `$187/month` PMI. FHA (`3.5%` down, `31/43` DTI, `0.55%` MIP) lifts buying power to **`$430,106`**, while eligible VA buyers (`0%` down, no monthly PMI, `2.15%` funding fee) reach **`$524,234`**.

### How much buying power does a 1% mortgage rate increase destroy?

At a `6.35%` baseline rate, maximum home price is `$384,080`. A `+1.0%` jump to `7.35%` cuts buying power by **`−$24,719`** to `$359,361`, and a `+2.0%` shock to `8.35%` erases **`−$46,560`** down to `$337,521`. Conversely, a `−1.0%` rate drop to `5.35%` adds **`+$27,988`** (`$412,068`).

### What is the difference between Income-Capped and Cash-Capped affordability?

Every home purchase faces two independent ceilings: your **Income Cap** (determined by Front-End and Back-End DTI ratios) and your **Cash Cap** (Total Available Cash divided by Minimum Down Payment `%` plus Closing Cost `%`). Your true maximum price is always the lower of the two.

### When does Private Mortgage Insurance (PMI) apply, and how does it affect affordability?

Conventional lenders require PMI whenever Loan-to-Value (LTV) exceeds `80%` (less than `20%` down). At a typical `0.70%` annual rate on a `$320,603` loan, PMI adds `$187/month` directly inside your `28%` front-end DTI ceiling — reducing maximum home price by roughly `$25,000` until LTV drops to `78%`.

### What is the 2026 US FHFA conforming loan limit before a mortgage becomes Jumbo?

For `2026`, the FHFA baseline conforming limit for a 1-unit home is **`$832,750`** (up to `$1,249,125` in high-cost counties). Borrowing above `$832,750` triggers Jumbo underwriting with stricter credit scores, higher down payments, and `6–18` months of cash reserves.

### How much existing monthly debt reduces my home buying budget?

Once monthly debts exceed `8%` of gross monthly income (the gap between `28%` front-end and `36%` back-end DTI), every additional `$100/month` in car loans or credit card payments directly crowds out `$100/month` of mortgage capacity — cutting home buying power by roughly `$14,000–$16,000` at `6.35%`.
