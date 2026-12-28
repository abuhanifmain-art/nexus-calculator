---
title: "Canadian Mortgage Calculator"
slug: "canadian-mortgage-calculator"
category: "Financial"
locale: "en"
metaTitle: "Canada Mortgage Calculator 2026: CMHC & B-20 Test"
metaDescription: "Free 2026 Canadian mortgage calculator with semi-annual compounding, CMHC insurance & PST, OSFI B-20 stress test, provincial LTT, and accelerated biweekly savings."
lastUpdated: "2026-12-25"
faqs:
  - question: "Why do Canadian fixed-rate mortgages compound semi-annually instead of monthly?"
    answer: "Under Section 6 of Canada's federal Interest Act, fixed-rate mortgages are legally required to be compounded semi-annually (not in advance). Because interest compounds twice per year instead of twelve times, the effective monthly rate is slightly lower than r/12, saving a borrower 4,902 CAD over 25 years on a 750,000 CAD Ontario home with 10% down at 4.49%."
  - question: "What is the minimum down payment in Canada in 2026?"
    answer: "In 2026, Canada's insured mortgage cap is 1,500,000 CAD. Buyers must put down 5% on the first 500,000 CAD, plus 10% on the portion between 500,000 CAD and 1,499,999 CAD. Homes priced at 1,500,000 CAD or above require a 20% minimum down payment because they are ineligible for CMHC default insurance."
  - question: "How much is CMHC mortgage default insurance and provincial sales tax?"
    answer: "Standard CMHC premiums are 4.00% for 5%–9.99% down, 3.10% for 10%–14.99% down, and 2.80% for 15%–19.99% down (with an extra 0.20% surcharge for 30-year insured amortizations). While the CMHC premium itself is added to your mortgage principal, provincial sales tax on the premium—8% in Ontario, 9% in Quebec, and 6% in Saskatchewan—must be paid upfront in cash at closing."
  - question: "How does the 2026 OSFI B-20 mortgage stress test work?"
    answer: "Federally regulated Canadian lenders must qualify borrowers at the higher of the 5.25% benchmark floor or their contract mortgage rate plus 2.00%. At a 4.49% contract rate, you must qualify at 6.49%, raising the qualifying monthly P&I on a 750,000 CAD Ontario home (10% down) from 3,848 CAD to 4,657 CAD and requiring 167,339 CAD in annual gross income under the 39% GDS limit."
  - question: "What is the difference between standard biweekly and accelerated biweekly payments?"
    answer: "Standard biweekly splits your annual payments across 26 paydays, keeping your 25-year amortization virtually unchanged and saving 1,150 CAD on our Ontario benchmark. Accelerated biweekly divides a monthly payment in half (1,924 CAD) and collects it 26 times per year—equivalent to 13 full monthly payments annually—which cuts 3.31 years off a 25-year mortgage and saves 69,430 CAD in interest."
  - question: "What is the difference between mortgage term and amortization period in Canada?"
    answer: "Your amortization period (typically 25 years, or up to 30 years for eligible first-time buyers and new builds) is the total time required to pay the mortgage down to zero. Your term (most commonly 5 years) is how long your rate and lender contract stay locked before you renew or refinance the remaining balance—610,896 CAD at Year 5 on our Ontario benchmark."
  - question: "How do Land Transfer Taxes vary across Ontario, Quebec, BC, and Alberta?"
    answer: "Land transfer taxes depend strictly on province (and Toronto adds a matching municipal LTT). On our benchmark homes, Ontario LTT is 11,475 CAD on 750,000 CAD, Quebec Welcome Tax is 6,733 CAD on 550,000 CAD, British Columbia PTT is 17,000 CAD on 950,000 CAD, while Alberta levies 0 CAD in provincial land transfer tax (only modest title registration fees)."
  - question: "Who qualifies for a 30-year insured mortgage amortization in Canada?"
    answer: "Following Canada's federal mortgage reforms effective through 2026, first-time homebuyers purchasing any home under 1,500,000 CAD—and all buyers purchasing newly constructed homes—can opt for a 30-year insured amortization with less than 20% down. CMHC adds a 0.20% insurance premium surcharge on top of the standard LTV tier."
---

Buying property in Canada involves distinct federal lending rules that break standard U.S. calculators. Under Canada's federal *Interest Act*, fixed-rate mortgages compound **semi-annually** rather than monthly, buyers with less than 20% down must pay tiered **CMHC mortgage default insurance** (plus upfront provincial sales tax in Ontario, Quebec, and Saskatchewan), and borrowers must pass the **OSFI B-20 stress test** before receiving lender approval. Our 2026 Canadian Mortgage Calculator models every Canadian-specific rule—including the expanded `CA$1.5M` insured price cap, provincial Land Transfer Tax, accelerated biweekly savings, and your exact 5-year renewal balance—or compare directly against U.S. monthly compounding with our [Mortgage Calculator](/calculators/mortgage-calculator).

## How Canadian Semi-Annual Compounding Works

Whereas American fixed mortgages divide the annual nominal rate `r` by `12` (`r / 12`), Canadian fixed mortgages compound twice per year (`r / 2`). To compute exact monthly payments, Canadian banks convert the semi-annual nominal rate into an **effective monthly rate** `r_m`:

$$r_m = \left(1 + \frac{r}{2}\right)^{1/6} - 1$$

For a `4.49%` 5-year fixed contract rate, semi-annual compounding produces an **Effective Annual Rate (EAR) of `4.540%`** and an effective monthly rate of `0.3707%`, compared to `0.3742%` under U.S. monthly compounding. On our Ontario benchmark (`CA$750,000` home, `10%` down, `CA$695,925` insured mortgage), that legal difference lowers your monthly principal-and-interest payment and saves **`CA$4,902`** in cumulative interest over 25 years. For rate conversions across other loan types, pair this tool with our [Interest Rate Calculator](/calculators/interest-rate-calculator) and [Loan Calculator](/calculators/loan-calculator).

## 2026 Ontario Benchmark Breakdown (`CA$750,000` Home, `10%` Down)

Consider a buyer purchasing a **`CA$750,000`** Ontario home with **`10%` down (`CA$75,000`)**, a `4.49%` 5-year fixed rate, `25`-year amortization, `0.85%` annual property tax (`CA$531/mo`), and `CA$250/mo` in heating/condo expenses:

| Metric | Engine Output (`4.49%` Fixed, `25` Yrs) | Canadian Rule Applied |
| :--- | :--- | :--- |
| **Minimum Legal Down Payment** | `CA$50,000` (`6.67%`) | `5%` on first `CA$500k` + `10%` on `CA$250k` |
| **Base Mortgage Principal** | `CA$675,000` (`90%` LTV) | Home price minus `CA$75,000` down payment |
| **CMHC Default Insurance (`3.10%`)** | `CA$20,925` (financed) | Mandatory below `20%` down under `CA$1.5M` |
| **Total Insured Mortgage** | `CA$695,925` | Base principal plus CMHC premium |
| **Upfront Cash to Close** | `CA$88,149` | `CA$75,000` down + `CA$1,674` ON `8%` PST + `CA$11,475` ON LTT |
| **Monthly P&I / Total Housing** | `CA$3,848` / `CA$4,629` | Semi-annual compounding (`EAR 4.540%`) |
| **OSFI B-20 Stress Test (`6.49%`)** | `CA$4,657/mo` P&I | Requires **`CA$167,339/yr`** gross income (`39%` GDS) |
| **Year-5 Renewal Balance** | `CA$610,896` | `CA$85,029` principal + `CA$145,844` interest in Term 1 |
| **Total 25-Year Interest** | `CA$458,442` | Saves **`CA$4,902`** vs. U.S. monthly compounding |

Check how your down payment target affects upfront cash with our [Down Payment Calculator](/calculators/down-payment-calculator) and validate total housing capacity using our [House Affordability Calculator](/calculators/house-affordability-calculator) and [Debt-to-Income Ratio Calculator](/calculators/debt-to-income-ratio-calculator).

## 4-Province Comparison: Ontario, Quebec, BC & Alberta (`4.49%` / `25` Yrs)

Closing costs, CMHC provincial sales tax, and qualifying incomes vary dramatically across Canada's four largest housing markets:

| Province Preset | Home Price / Down | CMHC & Upfront PST | Provincial LTT | Cash to Close | Monthly P&I (Total) | B-20 Income (`39%` GDS) | Accel. Biweekly Savings |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Ontario (ON)** | `CA$750,000` (`10%`) | `CA$20,925` + `CA$1,674` (`8%`) | `CA$11,475` | `CA$88,149` | `CA$3,848` (`CA$4,629`) | `CA$167,339/yr` | **`CA$69,430`** (`21.69` yrs) |
| **Quebec (QC)** | `CA$550,000` (`10%`) | `CA$15,345` + `CA$1,381` (`9%`) | `CA$6,733` | `CA$63,114` | `CA$2,822` (`CA$3,388`) | `CA$122,523/yr` | **`CA$50,916`** (`21.69` yrs) |
| **British Columbia (BC)** | `CA$950,000` (`15%`) | `CA$22,610` + `CA$0` (`0%`) | `CA$17,000` | `CA$159,500` | `CA$4,590` (`CA$5,325`) | `CA$193,559/yr` | **`CA$82,818`** (`21.69` yrs) |
| **Alberta (AB)** | `CA$525,000` (`10%`) | `CA$14,648` + `CA$0` (`0%`) | `CA$0` | `CA$52,500` | `CA$2,694` (`CA$3,211`) | `CA$116,233/yr` | **`CA$48,601`** (`21.69` yrs) |

Notice how **Alberta** has zero provincial Land Transfer Tax and zero PST on CMHC, keeping Cash to Close equal to the down payment (`CA$52,500`), whereas **Ontario** and **Quebec** require cash upfront for `8%` PST and `9%` QST on the CMHC premium. If you are deciding whether buying beats renting in high-LTT provinces, model the breakeven horizon in our [Rent vs Buy Calculator](/calculators/rent-vs-buy-calculator) and [Rent Calculator](/calculators/rent-calculator).

## Payment Frequency Comparison: Accelerated Biweekly vs. Standard Biweekly

Choosing **accelerated** payments is one of the highest-return, penalty-free strategies available to Canadian homeowners. On the `CA$695,925` Ontario mortgage at `4.49%`:

| Payment Frequency | Payment Amount | Payments / Year | Payoff Time | Interest Saved vs. Monthly |
| :--- | :--- | :--- | :--- | :--- |
| **Monthly** | `CA$3,848` | `12` | `25.00` yrs | `CA$0` (baseline `CA$458,442`) |
| **Standard Biweekly** | `CA$1,774` | `26` | `25.00` yrs | `CA$1,150` |
| **Accelerated Biweekly** | `CA$1,924` (`Monthly / 2`) | `26` | **`21.69` yrs** | **`CA$69,430`** (`3.31` yrs faster) |
| **Accelerated Weekly** | `CA$962` (`Monthly / 4`) | `52` | **`21.69` yrs** | **`CA$70,209`** (`3.31` yrs faster) |

Because accelerated biweekly pays half a monthly payment 26 times per year (`13` monthly equivalents), the entire extra monthly installment reduces your principal directly every year. Explore lump-sum prepayment impact in our [Mortgage Payoff Calculator](/calculators/mortgage-payoff-calculator) or inspect full principal-to-interest schedules in our [Mortgage Amortization Calculator](/calculators/mortgage-amortization-calculator) and [Amortization Calculator](/calculators/amortization-calculator).

## Planning for Term Renewal, Refinancing & Investment Properties

Unlike U.S. borrowers who lock a single rate for 30 years via a [30-Year Mortgage Calculator](/calculators/30-year-mortgage-calculator) or [15-Year Mortgage Calculator](/calculators/15-year-mortgage-calculator), Canadian borrowers renew their remaining balance every 1 to 5 years—facing payment shock if rates rise at renewal. Simulate rate-renewal scenarios and break penalties with our [Mortgage Refinance Calculator](/calculators/mortgage-refinance-calculator), or check home-equity credit options via our [HELOC Calculator](/calculators/heloc-calculator).

For luxury properties above Canada's `CA$1.5M` insured threshold (requiring `20%+` down) or cross-border buyers comparing U.S. government programs, explore our [Jumbo Mortgage Calculator](/calculators/jumbo-mortgage-calculator), [FHA Loan Calculator](/calculators/fha-loan-calculator), and [VA Mortgage Calculator](/calculators/va-mortgage-calculator). Real estate investors evaluating Canadian cash flow, net operating income, and monthly household budgets can also pair this engine with our [Real Estate Calculator](/calculators/real-estate-calculator), [Rental Property Calculator](/calculators/rental-property-calculator), [Cap Rate Calculator](/calculators/cap-rate-calculator), and [Budget Calculator](/calculators/budget-calculator).

## Frequently Asked Questions

### Why do Canadian fixed-rate mortgages compound semi-annually instead of monthly?

Under Section 6 of Canada's federal *Interest Act*, fixed-rate mortgages must compound semi-annually (not in advance). Because interest compounds twice per year instead of twelve times, the effective monthly rate is slightly lower than `r / 12`, saving **`CA$4,902`** over 25 years on a `CA$750,000` Ontario home (`10%` down) at `4.49%`.

### What is the minimum down payment in Canada in 2026?

In 2026, Canada's insured mortgage cap is **`CA$1,500,000`**. Buyers must put down `5%` on the first `CA$500,000` plus `10%` on the portion between `CA$500,000` and `CA$1,499,999`. Homes priced at `CA$1,500,000` or more require at least `20%` down because they cannot be CMHC-insured.

### How much is CMHC mortgage default insurance and provincial sales tax?

Standard CMHC premiums are `4.00%` (`5%–9.99%` down), `3.10%` (`10%–14.99%` down), and `2.80%` (`15%–19.99%` down), plus a `0.20%` surcharge for 30-year insured amortizations. The premium itself is rolled into your mortgage, but provincial sales tax on the premium—`8%` in Ontario, `9%` in Quebec, and `6%` in Saskatchewan—must be paid in cash at closing.

### How does the 2026 OSFI B-20 mortgage stress test work?

Federally regulated Canadian lenders qualify borrowers at the higher of `5.25%` or their contract rate plus `2.00%`. At `4.49%`, you must qualify at **`6.49%`**, lifting qualifying monthly P&I on a `CA$750,000` Ontario home from `CA$3,848` to `CA$4,657` and requiring **`CA$167,339/yr`** in gross household income under the `39%` GDS ceiling.

### What is the difference between standard biweekly and accelerated biweekly payments?

Standard biweekly divides your annual cost into 26 equal installments and finishes in `25` years (saving `CA$1,150`). Accelerated biweekly collects half a monthly payment (`CA$1,924`) 26 times per year—equal to 13 monthly payments—cutting **`3.31` years** off a 25-year amortization and saving **`CA$69,430`** in interest.

### What is the difference between mortgage term and amortization period in Canada?

Your amortization period (`25` or `30` years) is the total lifespan to pay the mortgage to zero. Your mortgage term (typically `5` years) is how long your rate and contract stay fixed before renewing the remaining principal—`CA$610,896` at Year 5 on our Ontario benchmark.

### How do Land Transfer Taxes vary across Ontario, Quebec, BC, and Alberta?

Provincial transfer taxes differ sharply: Ontario charges `CA$11,475` on `CA$750,000` (plus a matching municipal LTT inside Toronto), Quebec charges `CA$6,733` in Welcome Tax on `CA$550,000`, British Columbia charges `CA$17,000` in PTT on `CA$950,000`, and Alberta charges `CA$0` in provincial land transfer tax.

### Who qualifies for a 30-year insured mortgage amortization in Canada?

In 2026, first-time homebuyers buying any home under `CA$1,500,000` and all buyers purchasing newly built homes qualify for a 30-year insured amortization with less than `20%` down, subject to an additional `0.20%` CMHC premium surcharge.
