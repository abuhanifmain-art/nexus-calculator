---
title: "FHA Loan Calculator"
description: "Calculate 2026 FHA mortgage payments with official HUD ML 2023-05 auto-MIP (0.15%–0.75%), 1.75% UFMIP, 2026 1–4 unit loan limits, FHA vs. Conventional & DTI."
metaTitle: "FHA Loan Calculator 2026 — MIP, Limits & DTI"
metaDescription: "Free 2026 FHA Loan Calculator with official HUD auto-MIP (0.15%–0.75%), 1.75% UFMIP, 11-year drop-off, 2026 FHA limits (541k–1.25M), Conventional vs. FHA & DTI."
metaKeywords: "fha loan calculator 2026, 2026 fha loan limits 541287, fha mip chart 0.55 0.50 0.15, fha 1.75 ufmip, fha vs conventional calculator, fha 31 43 dti, fha 11 year mip removal"
faqs:
  - question: "What are the official 2026 HUD/FHA mortgage loan limits for 1- to 4-unit properties?"
    answer: "For 2026, FHA low-cost county floors are USD 541,287 (1-unit), USD 693,050 (2-unit), USD 837,700 (3-unit), and USD 1,041,125 (4-unit). High-cost metropolitan ceilings reach USD 1,249,125 (1-unit), USD 1,599,375 (2-unit), USD 1,933,200 (3-unit), and USD 2,402,625 (4-unit), with higher statutory limits in Alaska, Hawaii, Guam, and USVI."
  - question: "How much are FHA Upfront MIP (UFMIP) and Annual MIP in 2026?"
    answer: "FHA charges a flat 1.75% Upfront MIP (typically financed into the loan) plus an Annual MIP set by HUD Mortgagee Letter 2023-05: on 30-year loans up to USD 726,200, Annual MIP is 0.55% with under 5% down (3.5%) and 0.50% with 5%+ down; on loans over USD 726,200, it rises to 0.75% / 0.70%. On 15-year loans up to USD 726,200 with 10%+ down, Annual MIP drops to just 0.15%."
  - question: "When does FHA Annual MIP cancel automatically vs. staying for the life of the loan?"
    answer: "If you put at least 10% down (original LTV 90% or lower), FHA Annual MIP automatically terminates after 11 years (132 payments). If you put less than 10% down (such as 3.5% or 5%), FHA Annual MIP remains for the entire life of the loan unless you refinance into a conventional mortgage."
  - question: "What is the monthly payment on a USD 375,000 FHA loan with 3.5% down at 6.125%?"
    answer: "With 3.5% down (USD 13,125) and 3% closing costs (USD 24,375 cash-to-close), the USD 361,875 base loan adds USD 6,332.81 in financed UFMIP (USD 368,207.81 total loan). At 6.125% for 30 years with USD 4,200 property tax and USD 1,500 insurance, monthly P&I is USD 2,237.27 plus USD 165.86 MIP (0.55%) plus USD 475 escrow = USD 2,878.13/month."
  - question: "Is an FHA loan cheaper than a 5% down Conventional loan with PMI?"
    answer: "For borrowers with mid-tier credit (620–680 FICO), FHA often wins for the first 10+ years because FHA interest rates frequently run 0.375%–0.50% lower than conventional rates. On our USD 375,000 benchmark (6.125% FHA vs. 6.625% Conventional @ 0.85% PMI), FHA costs USD 130.32/month less initially and saves USD 21,264 over 10 years, while Conventional only crosses over at Month 330."
  - question: "What credit score is required for a 3.5% down FHA loan in 2026?"
    answer: "HUD allows a 3.5% minimum down payment with a FICO score of 580 or higher. Borrowers with FICO scores between 500 and 579 remain eligible for FHA financing but must bring at least 10% down."
  - question: "What are FHA's 31% / 43% DTI qualification guidelines?"
    answer: "Standard manual FHA underwriting targets a front-end housing ratio of 31% or less and a back-end total debt-to-income (DTI) ratio of 43% or less. However, HUD's Automated Underwriting System (TOTAL Mortgage Scorecard) regularly approves stronger files up to 46.9% front-end and 56.9% back-end with compensating factors."
  - question: "Should I finance the 1.75% Upfront MIP or pay it in cash at closing?"
    answer: "Nearly all FHA borrowers finance the 1.75% UFMIP into the loan to preserve cash reserves. On a USD 361,875 base loan, financing USD 6,332.81 adds only about USD 38.48/month to P&I, leaving thousands more liquid for moving costs and emergency savings."
---

An **FHA mortgage** insured by the Federal Housing Administration unlocks homeownership with as little as **`3.5%` down** (`580+` FICO) and lenient debt-to-income underwriting—but understanding the true cost requires modeling **both layers of FHA Mortgage Insurance (UFMIP + Annual MIP)**, the **11-year vs. life-of-loan cancellation rule**, and **2026 HUD county loan limits**.

Our **2026 FHA Loan Calculator** runs three deterministic engines—**FHA PITI + Auto HUD MIP (`0.15%–0.75%`) & 2026 Limit Checker**, **FHA vs. Conventional (`3%/5%` PMI) Crossover Comparator**, and **FHA `31%/43%` DTI & FICO Qualification**—with pure inline SVG charts and RFC-4180 CSV schedules.

---

## Official 2026 FHA Loan Limits & HUD Mortgagee Letter 2023-05 MIP Chart

Every FHA mortgage assesses a flat **`1.75%` Upfront MIP (UFMIP)** plus an **Annual MIP** determined by your loan term, base loan size (`$726,200` HUD breakpoint), and LTV:

| Loan Term & Base Loan Size | LTV / Down Payment | Official Annual MIP | MIP Cancellation Rule |
| :--- | :---: | :---: | :--- |
| **> 15 Years, `<= $726,200`** | `> 95%` LTV (`3.5%`–`4.99%` down) | **`0.55%`** | Life of Loan |
| **> 15 Years, `<= $726,200`** | `<= 95%` LTV (`5%`+ down) | **`0.50%`** | `11` yrs if `>= 10%` down; else Life |
| **> 15 Years, `> $726,200`** | `> 95%` / `<= 95%` LTV | **`0.75%`** / **`0.70%`** | `11` yrs if `>= 10%` down; else Life |
| **`<= 15` Years, `<= $726,200`** | `<= 90%` LTV (`10%`+ down) | **`0.15%`** | Drops automatically after **`11` years** |
| **`<= 15` Years, `<= $726,200`** | `> 90%` LTV (`< 10%` down) | **`0.40%`** | Life of Loan |

**2026 HUD FHA Loan Limits (1–4 Units):** Low-cost floors stand at **`$541,287`** (1-unit), **`$693,050`** (2-unit), **`$837,700`** (3-unit), and **`$1,041,125`** (4-unit); high-cost metro ceilings reach **`$1,249,125`** (1-unit) up to **`$2,402,625`** (4-unit). Compare FHA down-payment tiers and VA zero-down options with our [Down Payment Calculator](/calculators/down-payment-calculator), [VA Mortgage Calculator](/calculators/va-mortgage-calculator), [Mortgage Calculator](/calculators/mortgage-calculator), and [House Affordability Calculator](/calculators/house-affordability-calculator).

---

## The FHA Financed UFMIP & Monthly Payment Formula

When the `1.75%` Upfront MIP is rolled into the base loan `L_0 = P(1 - d)`, your total financed balance is `L_{\text{tot}} = 1.0175 L_0`. Monthly Principal & Interest `M_{\text{PI}}` (at monthly rate `r`) and Monthly Annual MIP `M_{\text{MIP}}` (calculated on `L_0`, NOT `L_{\text{tot}}`) are:

$$
L_{\text{tot}} = L_0(1 + 0.0175), \qquad M_{\text{PI}} = L_{\text{tot}} \cdot \frac{r(1 + r)^n}{(1 + r)^n - 1}, \qquad M_{\text{MIP}} = \frac{L_0 \cdot m_{\text{HUD}}}{12}
$$

Inspect complete amortization schedules and true effective borrowing costs with our [30-Year Mortgage Calculator](/calculators/30-year-mortgage-calculator), [15-Year Mortgage Calculator](/calculators/15-year-mortgage-calculator), [Mortgage Amortization Calculator](/calculators/mortgage-amortization-calculator), [APR Calculator](/calculators/apr-calculator), and [Amortization Calculator](/calculators/amortization-calculator).

---

## Worked 2026 FHA Benchmarks: `3.5%` Standard vs. `10%` Drop-Off vs. `15`-Yr Low-MIP vs. High-Cost

| 2026 FHA Scenario | Base Loan + `1.75%` UFMIP | HUD Annual MIP | Initial Monthly (PITI+MIP) | Total MIP Paid (UFMIP+Mo.) | Conv. Crossover Month |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`3.5%` Down 30-Yr (`$375k`, `6.125%`)** | `$361,875` + `$6,333` | `0.55%` (Life) | **`$2,878.13`/mo** | `$66,042` | **Month `330`** *(FHA cheaper 10 yrs by `$21,264`)* |
| **`10%` Down 30-Yr (`$425k`, `6.125%`)** | `$382,500` + `$6,694` | `0.50%` (**11 yrs**) | **`$3,111.66` → `$2,952.28`** | **`$27,731`** | FHA stays cheaper (`$32,347` saved) |
| **`15`-Yr `10%` Down (`$350k`, `5.625%`)** | `$315,000` + `$5,513` | **`0.15%`** (**11 yrs**) | **`$3,121.20` → `$3,081.83`** | **`$10,710`** | FHA stays cheaper (`30.0%/33.8%` DTI!) |
| **High-Cost Metro (`$780k`, `3.5%`, `6.25%`)** | `$752,700` + `$13,172` | **`0.75%`** (Life) | **`$6,302.71`/mo** | **`$182,530`** | **Month `223`** *(Conv. saves `$52,118`)* |

Look at how dramatically the **`$726,200` HUD breakpoint** and **`10%` down 11-year drop-off** reshape your decision: putting `10%` down on `$425,000` slashes lifetime MIP by more than half (`$27,731` vs. `$66,042`), while in high-cost metros above `$726,200` (`0.75%` annual MIP), refinancing into a conventional loan once you reach `20%` equity is a high-value exit strategy—model that refinance break-even in our [Mortgage Refinance Calculator](/calculators/mortgage-refinance-calculator) and [Mortgage Payoff Calculator](/calculators/mortgage-payoff-calculator).

---

## FHA `31%/43%` DTI Underwriting & Complete Homebuying Toolkit

Mode 3 checks both **FICO eligibility** (`580+` for `3.5%` down; `500–579` for `10%` down) and **Front-End (`<= 31%`) / Back-End (`<= 43%`) DTI**. On a `$92,000` gross salary with `$450/mo` in other debts, our `$375,000` preset produces `37.5%` front-end / `43.4%` back-end DTI (typically approvable via HUD's **TOTAL Mortgage Scorecard AUS** with strong reserves), whereas a strict `31%/43%` cap sets an estimated maximum home price of **`$296,749`**.

Plan every angle of your purchase, rental potential, and debt profile with our [Rent vs. Buy Calculator](/calculators/rent-vs-buy-calculator), [Rent Calculator](/calculators/rent-calculator), [Real Estate Calculator](/calculators/real-estate-calculator), [Rental Property Calculator](/calculators/rental-property-calculator), [Cap Rate Calculator](/calculators/cap-rate-calculator), [Loan Calculator](/calculators/loan-calculator), [Interest Rate Calculator](/calculators/interest-rate-calculator), [Budget Calculator](/calculators/budget-calculator), [Debt Consolidation Calculator](/calculators/debt-consolidation-calculator), [Savings Calculator](/calculators/savings-calculator), and [High-Yield Savings Calculator](/calculators/high-yield-savings-calculator).

---

## Frequently Asked Questions

### What are the official 2026 HUD/FHA mortgage loan limits for 1- to 4-unit properties?
For 2026, low-cost FHA floors are **`$541,287`** (1-unit), **`$693,050`** (2-unit), **`$837,700`** (3-unit), and **`$1,041,125`** (4-unit); high-cost ceilings reach **`$1,249,125`** (1-unit) up to **`$2,402,625`** (4-unit).

### How much are FHA Upfront MIP (UFMIP) and Annual MIP in 2026?
UFMIP is **`1.75%`** across all standard forward FHA loans. Under HUD ML 2023-05, 30-year Annual MIP is **`0.55%`** (`< 5%` down) or **`0.50%`** (`>= 5%` down) up to `$726,200` (`0.75%`/`0.70%` above `$726,200`), and drops to **`0.15%`** on 15-year loans (`<= $726,200`) with `10%`+ down.

### When does FHA Annual MIP cancel automatically vs. staying for the life of the loan?
With **`10%` or more down** (`<= 90%` LTV), FHA Annual MIP cancels automatically after **`11` years (`132` months)**. With **`< 10%` down** (`3.5%` or `5%`), MIP stays for the **entire life of the loan** unless refinanced.

### What is the monthly payment on a USD 375,000 FHA loan with 3.5% down at 6.125%?
With `$13,125` down (`$361,875` base + `$6,332.81` UFMIP = `$368,207.81` financed), monthly P&I is `$2,237.27`, monthly MIP (`0.55%`) is `$165.86`, plus `$475` tax/insurance = **`$2,878.13`/month**.

### Is an FHA loan cheaper than a 5% down Conventional loan with PMI?
When FHA's interest rate is `0.375%–0.50%` lower (common for `620–680` FICO), FHA saves **`$130.32`/month** initially and **`$21,264` over 10 years** on `$375,000`; Conventional only catches up in **Month `330`**.

### What credit score is required for a 3.5% down FHA loan in 2026?
HUD requires a minimum **`580` FICO** for `3.5%` down and **`500–579` FICO** for `10%` down (individual lenders may add overlays).

### What are FHA's 31% / 43% DTI qualification guidelines?
Standard guidelines target **`31%`** housing DTI and **`43%`** total DTI, while automated underwriting (TOTAL Scorecard) can approve ratios up to `46.9%` / `56.9%` with compensating factors.

### Should I finance the 1.75% Upfront MIP or pay it in cash at closing?
Most buyers finance the `1.75%` UFMIP (`+$38.48/mo` on `$361,875`) so they keep `$6,333` in cash reserves for closing costs, moving, and emergencies.
