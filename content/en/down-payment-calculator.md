---
title: "Down Payment Calculator"
description: "Calculate exact 2026 cash-to-close (down payment + closing costs), 3.5% FHA vs. 5%/10%/20% PMI-free tiers, reverse buying power, and HYSA savings timeline."
metaTitle: "Down Payment Calculator 2026 — Cash, PMI & Goal"
metaDescription: "Free 2026 Down Payment Calculator: model cash-to-close, closing costs, 3.5% FHA vs. 20% PMI-free tiers, 2026 FHFA limits, buying power & HYSA savings goal."
metaKeywords: "down payment calculator 2026, cash to close calculator, 3.5 fha vs 20 percent down, pmi drop off 78 ltv, 2026 fhfa limit 832750, house down payment savings timeline, auto 20 4 10 rule"
faqs:
  - question: "How much total cash-to-close do I need on a USD 425,000 home in 2026?"
    answer: "Your true cash-to-close equals your down payment plus closing costs (typically 2% to 5% in the US). On a USD 425,000 home with 3% closing costs (USD 12,750), putting 10% down (USD 42,500) requires USD 55,250 cash-to-close; putting 20% down (USD 85,000) requires USD 97,750; and a 3.5% FHA loan requires USD 27,625."
  - question: "What are the official 2026 FHFA conforming and FHA mortgage loan limits?"
    answer: "For 2026, FHFA raised the 1-unit conforming baseline loan limit to USD 832,750 (up from USD 806,500 in 2025), with a high-cost area ceiling of USD 1,249,125. The 2026 1-unit FHA loan limit ranges from the low-cost floor of USD 541,287 up to USD 1,249,125 in high-cost counties."
  - question: "How much does putting 20% down instead of 10% save in PMI and mortgage interest?"
    answer: "On a USD 425,000 home at 6.50% over 30 years (0.65% PMI), 10% down costs USD 2,624.85/month initially (USD 2,417.66 P&I + USD 207.19 PMI until Month 109, totaling USD 22,583.44 in PMI) and USD 487,857.67 in interest. Putting 20% down cuts the payment to USD 2,149.03/month with USD 0 PMI and USD 433,651 in interest—saving USD 76,790 combined."
  - question: "What is the difference between Conventional PMI and FHA Mortgage Insurance (MIP)?"
    answer: "Conventional PMI automatically terminates under the Homeowners Protection Act once scheduled amortization reaches 78% LTV (Month 109 at 10% down; Month 135 at 5% down). FHA loans charge a 1.75% upfront MIP plus 0.55% annual MIP that remains for the entire life of the loan when you put less than 10% down—costing USD 67,671 on our USD 425,000 benchmark."
  - question: "How much home can I buy with USD 80,000 cash available?"
    answer: "Divide available cash by your combined down-payment plus closing-cost percentage: Max Price = Cash / (d + c). With USD 80,000 cash targeting 10% down plus 3% closing costs (13% total), your maximum purchase price is USD 615,384.62 (USD 61,538 down + USD 18,462 closing costs)."
  - question: "How long will it take to save USD 55,250 for a home down payment in a 4.0% HYSA?"
    answer: "Starting with USD 18,000 already saved and adding USD 1,200/month in a High-Yield Savings Account earning 4.0% APY, you reach the USD 55,250 cash-to-close goal in 29 months (2.4 years), with USD 3,497.48 earned in compound interest."
  - question: "What is the 20/4/10 down payment rule for buying a car in 2026?"
    answer: "The 20/4/10 auto rule recommends putting at least 20% down, financing for no more than 4 years (48 months), and keeping total auto costs under 10% of gross monthly income. On a USD 38,000 car (8% tax/title), 20% down (USD 7,600) plus USD 3,040 fees equals USD 10,640 cash and a USD 720.93/month payment at 6.50%."
  - question: "Can I buy a house with less than 20% down in 2026?"
    answer: "Yes. Qualified first-time buyers can put 3% down on Fannie Mae HomeReady or Freddie Mac Home Possible conventional loans, 3.5% down on FHA loans (580+ credit score), or 0% down on VA and USDA mortgages—though lower down payments increase monthly payments and mortgage insurance costs."
---

Knowing your **down payment percentage** is only half the equation—the real number you must wire on closing day is **Total Cash-to-Close** (Down Payment + Closing Costs). Between higher **2026 FHFA conforming limits (`$832,750`)**, **2026 FHA loan limits (`$541,287` floor to `$1,249,125` ceiling)**, Conventional **PMI drop-off at `78%` LTV**, and lifetime **FHA MIP**, choosing between `3.5%`, `5%`, `10%`, and `20%` down can shift your lifetime housing cost by more than **`$100,000`**.

Our **2026 Down Payment Calculator** delivers three deterministic planning tools—**Cash-to-Close & 4-Tier PMI Comparator**, **Reverse Cash-to-Buying-Power & Target Payment Solver**, and **HYSA Down-Payment Savings Timeline**—complete with pure inline SVG charts, regional presets (US, Germany, Spain, France, and Auto), and one-click CSV exports.

---

## The Cash-to-Close & Reverse Buying-Power Formula

Let `P` be the purchase price, `d` the down-payment fraction, and `c` the closing-cost fraction (`2%–5%` in the US, `~8%–11%` across Europe). Your total upfront cash `C_{\text{close}}` and the maximum price `P_{\max}` affordable from a fixed cash pile `C_{\text{avail}}` are exact inverses:

$$
C_{\text{close}} = P(d + c), \qquad P_{\max} = \frac{C_{\text{avail}}}{d + c}, \qquad L = P(1 - d)
$$

* **Conventional PMI vs. FHA MIP:** On US conventional loans with `d < 20%`, Private Mortgage Insurance automatically terminates once scheduled loan balance reaches **`78%` LTV**. On FHA loans (`3.5%` down with `580+` FICO), HUD assesses **`1.75%` Upfront MIP** plus **`0.55%` Annual MIP** for the **entire life of the loan** whenever `d < 10%` (or `11` years if `d \ge 10%`). Compare complete monthly escrow schedules with our [Mortgage Calculator](/calculators/mortgage-calculator), [FHA Loan Calculator](/calculators/fha-loan-calculator), [30-Year Mortgage Calculator](/calculators/30-year-mortgage-calculator), and [15-Year Mortgage Calculator](/calculators/15-year-mortgage-calculator).

---

## Worked 2026 4-Tier Benchmark: `$425,000` Home at `6.50%` (`3.0%` Closing Costs)

See exactly how each down-payment tier alters cash required today, monthly payment, PMI drop-off month, and 30-year cost on a **`$425,000`** home (`$12,750` closing costs, `6.50%` 30-year fixed, `0.65%` conventional PMI):

| Down Payment Tier | Cash-to-Close (Down + `3%`) | Initial Monthly (P&I + PMI) | PMI Drop-Off Month | Lifetime PMI / MIP | 30-Yr Loan Interest |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`3.5%` FHA (`1.75%` UFMIP)** | **`$27,625`** | `$2,825.61`/mo | Life of Loan | **`$67,671`** | `$532,246` |
| **`5%` Conventional** | **`$34,000`** | `$2,770.67`/mo | Month `135` (11.3 yrs) | `$29,524` | `$514,961` |
| **`10%` Conventional** | **`$55,250`** | `$2,624.85`/mo | Month `109` (9.1 yrs) | `$22,583` | `$487,858` |
| **`20%` PMI-Free** | **`$97,750`** | **`$2,149.03`/mo** | **None (`$0` PMI)** | **`$0`** | **`$433,651`** |

Stepping from **`10%` down** (`$55,250` cash) to **`20%` down** (`$97,750` cash) drops your monthly payment by **`$475.82`/month**, wipes out **`$22,583.44`** in PMI, and saves **`$54,207`** in 30-year interest (**`$76,790`** combined savings!). Explore full amortization curves and early payoff strategies in our [Mortgage Amortization Calculator](/calculators/mortgage-amortization-calculator), [Mortgage Payoff Calculator](/calculators/mortgage-payoff-calculator), [Mortgage Refinance Calculator](/calculators/mortgage-refinance-calculator), and [House Affordability Calculator](/calculators/house-affordability-calculator).

---

## Reverse Buying Power, Savings Timeline & Auto `20/4/10` Rule

1. **Reverse Cash-to-Buying-Power (Mode 2):** If you have **`$80,000`** cash saved and plan for `10%` down plus `3%` closing costs (`13%` total), your maximum purchase price is **`$615,384.62`**. Conversely, if you want a strict **`$2,000`/month** P&I ceiling on a `$425,000` home at `6.50%`, you need **`$108,578.36`** down (`25.5%`). Weigh buying vs. renting with our [Rent vs. Buy Calculator](/calculators/rent-vs-buy-calculator), [Rent Calculator](/calculators/rent-calculator), [Real Estate Calculator](/calculators/real-estate-calculator), [Rental Property Calculator](/calculators/rental-property-calculator), and [Cap Rate Calculator](/calculators/cap-rate-calculator).
2. **HYSA Savings Timeline (Mode 3):** Starting with **`$18,000`** saved and depositing **`$1,200`/month** into a **`4.0%` APY** account reaches our `$55,250` cash-to-close target in **`29` months**, powered by **`$3,497.48`** in risk-free interest. Build your savings plan alongside our [High-Yield Savings Calculator](/calculators/high-yield-savings-calculator), [Savings Calculator](/calculators/savings-calculator), [Budget Calculator](/calculators/budget-calculator), and [Net Worth Calculator](/calculators/net-worth-calculator).
3. **Auto `20/4/10` Down Payment Preset:** On a **`$38,000`** vehicle with `8%` tax/title/doc fees (`$3,040`), `20%` down (`$7,600`) requires **`$10,640`** upfront and produces a **`$720.93`/month** payment over `4` years at `6.50%` (`$4,204.86` total interest). Cross-check car financing with our [Auto Loan Calculator](/calculators/auto-loan-calculator), [Used Car Loan Calculator](/calculators/used-car-loan-calculator), [Loan Calculator](/calculators/loan-calculator), [Amortization Calculator](/calculators/amortization-calculator), and [APR Calculator](/calculators/apr-calculator).

---

## Frequently Asked Questions

### How much total cash-to-close do I need on a USD 425,000 home in 2026?
Adding `3%` closing costs (`$12,750`) to your down payment on a `$425,000` home means **`$27,625`** cash-to-close at `3.5%` FHA, **`$55,250`** at `10%` down, and **`$97,750`** at `20%` PMI-free down.

### What are the official 2026 FHFA conforming and FHA mortgage loan limits?
In 2026, the 1-unit **FHFA conforming baseline** is **`$832,750`** (high-cost ceiling **`$1,249,125`**), and the 1-unit **FHA limit** spans **`$541,287`** (floor) to **`$1,249,125`** (ceiling).

### How much does putting 20% down instead of 10% save in PMI and mortgage interest?
On `$425,000` at `6.50%` (30 yrs, `0.65%` PMI), `20%` down lowers the initial monthly bill from `$2,624.85` to **`$2,149.03`**, avoids **`$22,583.44`** in PMI, and cuts lifetime interest by **`$54,207`**—saving **`$76,790`** total.

### What is the difference between Conventional PMI and FHA Mortgage Insurance (MIP)?
Conventional PMI drops off automatically at **`78%` LTV** (`Month 109` at `10%` down). FHA charges `1.75%` UFMIP plus `0.55%` annual MIP for the **life of the loan** when you put less than `10%` down (`$67,671` total MIP on `$425,000`).

### How much home can I buy with USD 80,000 cash available?
At `10%` down plus `3%` closing costs (`13%` total), dividing `$80,000 / 0.13` gives a maximum purchase price of **`$615,384.62`**.

### How long will it take to save USD 55,250 for a home down payment in a 4.0% HYSA?
With `$18,000` starting savings and `$1,200`/month deposited at `4.0%` APY, you hit `$55,250` in **`29` months** (earning `$3,497.48` in interest).

### What is the 20/4/10 down payment rule for buying a car in 2026?
Put at least **`20%` down**, finance for **`4` years** or less, and keep monthly car costs under **`10%`** of gross income. On a `$38,000` car (`8%` fees), `20%` down yields `$10,640` total upfront cash and `$720.93`/month at `6.50%`.

### Can I buy a house with less than 20% down in 2026?
Yes—options include **`3%` down** Conventional (HomeReady/Home Possible), **`3.5%` down** FHA (`580+` FICO), and **`0%` down** VA/USDA loans, though monthly payments and mortgage insurance are higher.
