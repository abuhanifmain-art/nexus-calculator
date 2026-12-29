---
metaTitle: "Amortization Calculator 2026: Schedule & Payoff"
metaDescription: "Free 2026 amortization calculator with monthly & yearly schedules, French vs. German methods, Canadian compounding, extra payoffs, biweekly savings & CSV."
faqs:
  - question: "What is loan amortization and why is early interest so high?"
    answer: "Loan amortization is the structured repayment of debt through scheduled installments that cover both accrued interest and principal reduction. Because each month's interest is calculated on the remaining balance, early payments are heavily interest-weighted: on a USD 350,000 30-year loan at 6.50% APR, Month 1 splits USD 2,212.24 into USD 1,895.83 interest (85.7%) and only USD 316.40 principal, whereas Month 360 reverses to USD 2,200.32 principal and USD 11.92 interest."
  - question: "How much do extra monthly and annual payments save on a 30-year mortgage?"
    answer: "Every extra dollar applied directly to principal eliminates compound interest for every remaining month of the loan. On a USD 350,000 30-year loan at 6.50% APR (baseline interest USD 446,405.71), combining an extra USD 250/month plus a USD 2,000 annual year-end payment cuts lifetime interest to USD 273,845.31—saving USD 172,560.40 and retiring the debt 122 months (10.17 years) early."
  - question: "How does accelerated biweekly amortization reduce total loan interest?"
    answer: "Paying half of your scheduled monthly installment every two weeks generates 26 half-payments per year, equal to 13 full monthly payments instead of 12. On our USD 350,000 30-year 6.50% benchmark, paying USD 1,106.12 every two weeks saves USD 102,808.74 in interest and cuts 70 months (5.83 years) off the payoff timeline without refinancing."
  - question: "What is the difference between French Fixed-Payment and German Fixed-Principal amortization?"
    answer: "French Annuity (Fixed-Payment) keeps your monthly bill constant at USD 2,212.24 while principal rises slowly, costing USD 446,405.71 in lifetime interest on USD 350,000 over 30 years at 6.50%. German Constant Amortization (Fixed-Principal) retires an equal USD 972.22 principal slice every month plus declining interest—starting at USD 2,868.06 in Month 1, falling linearly to USD 977.49 in Month 360, and lowering total interest to USD 342,197.92 (saving USD 104,207.79)."
  - question: "Why does Canadian semi-annual compounding produce a lower mortgage payment than US monthly compounding?"
    answer: "Under Section 6 of Canada's federal Interest Act, fixed-rate mortgages compound twice per year rather than twelve times. At a 6.50% nominal rate, semi-annual compounding creates a 6.606% effective annual rate versus 6.697% under US monthly compounding—trimming the monthly payment on USD 350,000 over 30 years from USD 2,212.24 to USD 2,192.41 and saving USD 7,138.65 in cumulative interest."
  - question: "What are the Principal-over-Interest tipping point and 50% equity milestones?"
    answer: "The tipping point is the exact payment month when your monthly principal reduction exceeds monthly interest for the first time, and the 50% milestone marks when your balance falls to half of the original loan. On a baseline USD 350,000 30-year loan at 6.50%, the tipping point arrives in Month 233 and 50% principal paid arrives in Month 257; adding USD 250/month plus USD 2,000/year pulls the tipping point to Year 1 (Month 12) and the 50% mark forward to Month 156."
  - question: "Does the calculator support 0% APR financing and one-time lump-sum prepayments?"
    answer: "Yes. Setting the annual rate to 0% divides principal evenly across total months with zero interest and generates a complete monthly and yearly schedule. You can also layer a one-time lump sum on any target month: applying a USD 15,000 lump sum in Month 12 on the USD 350,000 benchmark saves USD 73,313.82 in interest and trims 39 months off the term."
  - question: "How can I export my amortization schedule to Excel or Google Sheets?"
    answer: "Click the CSV export button above the monthly or yearly schedule table to download an RFC-4180 spreadsheet containing calendar dates, starting balance, scheduled payment, principal, interest, extra principal payments, ending balance, and cumulative interest for every installment—ready for Excel, Google Sheets, or tax preparation."
---

# Amortization Calculator 2026: Monthly & Yearly Schedules, Extra Payoffs & Method Comparison

An **amortization schedule** turns an opaque loan contract into a transparent, month-by-month roadmap showing exactly how much of every installment builds equity versus paying lender interest. Whether you are auditing a 30-year fixed home loan, financing a vehicle, modeling business equipment debt, or structuring a multi-year payoff plan, inspecting the underlying principal-versus-interest curve reveals where real wealth leaks occur—and how modest extra payments unlock six-figure lifetime savings.

Our 2026 **Amortization Calculator** unites institutional loan modeling inside one engine: complete **monthly and annual schedules**, **3-layer optional extra payments** (extra monthly, recurring annual year-end *Sondertilgung*, and one-time lump sums), **accelerated biweekly simulation**, **Fixed-Payment (French Annuity)** versus **Fixed-Principal (German Constant Amortization)** methods, **US/EU monthly** versus **Canadian semi-annual compounding**, `0%` APR support, automated milestone flags, and **1-click RFC-4180 CSV export**. Pair this tool with our [Mortgage Amortization Calculator](/en/calculators/mortgage-amortization-calculator), [Mortgage Calculator](/en/calculators/mortgage-calculator), [Loan Calculator](/en/calculators/loan-calculator), and [Payment Calculator](/en/calculators/payment-calculator) to evaluate PITI escrow costs and full borrowing scenarios.

## Loan Amortization Formula, Methods & Compounding Conventions

For a standard Fixed-Payment (French Annuity) loan with starting principal `P`, effective periodic monthly rate `r`, total number of monthly installments `n`, and optional extra principal curtailment `E_k` in month `k`, the scheduled monthly payment `M`, monthly interest `I_k`, and ending balance `B_k` evolve recursively:

$$M = P \cdot \frac{r(1 + r)^n}{(1 + r)^n - 1}, \qquad I_k = B_{k-1} \cdot r, \qquad B_k = B_{k-1} - (M - I_k) - E_k$$

Every variable in the engine adapts cleanly across international lending standards and edge cases:

- **US & European Monthly Compounding:** The periodic monthly rate is `r = APR / 1200`. At `6.50%` nominal APR, monthly compounding produces `r = 0.5417%` per month and an **Effective Annual Rate (EAR) of `6.697%`**. Verify nominal-to-effective conversions and upfront closing fees with our [Interest Rate Calculator](/en/calculators/interest-rate-calculator) and [APR Calculator](/en/calculators/apr-calculator).
- **Canadian Fixed-Rate Semi-Annual Compounding:** Under Section 6 of Canada's federal *Interest Act*, fixed mortgages compound semi-annually (`r = (1 + APR / 200)^(1/6) - 1`). At `6.50%` nominal, the effective monthly rate drops to `0.5345%` and the **EAR drops to `6.606%`**. For CMHC insurance and OSFI B-20 stress tests, continue in our [Canadian Mortgage Calculator](/en/calculators/canadian-mortgage-calculator).
- **Fixed-Principal (German Constant Amortization / *Ratendarlehen*):** Instead of holding total monthly payments flat, each installment retires an identical principal slice `P / n` (`USD 972.22/month` on `USD 350,000` over `360` months) plus interest `B_(k-1) * r` on the declining balance. Payments start higher, drop every single month, and crush cumulative interest.
- **Zero-Interest (`0%` APR) Financing:** When `r = 0`, the denominator-safe branch assigns `M = P / n` and `I_k = 0`, yielding exact payoff tables for promotional dealer or personal installment plans.

## Verified 2026 Engine Benchmarks (`USD 350,000` · `30` Years · `6.50%` Nominal APR)

Every figure in the comparison matrix below is verified directly against our 2026 amortization engine on a **`USD 350,000`** principal over **`30` years (`360` months)** at **`6.50%` nominal APR**:

| Repayment Strategy / Method | Scheduled Payment | Total Lifetime Interest | Interest Saved vs. Base | Payoff Timeline (Time Saved) | Key Milestones (Tipping / 50% Paid) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **French Annuity Baseline (US/EU Monthly)** | `USD 2,212.24/mo` | **USD 446,405.71** | `USD 0.00` (Baseline) | `360` mos (`30.00` yrs) | Month `233` / Month `257` |
| **Extra Monthly Only (`+USD 250/mo`)** | `USD 2,462.24/mo` | **USD 319,801.73** | **USD 126,603.98** | `273` mos (`87` mos / `7.25` yrs) | Month `145` / Month `183` |
| **Annual Extra Only (`+USD 2,000/yr` Dec)** | `USD 2,212.24/mo` + yr-end | **USD 355,634.07** | **USD 90,771.64** | `298` mos (`62` mos / `5.17` yrs) | Month `12` / Month `204` |
| **One-Time Lump Sum (`USD 15,000` Mo `12`)** | `USD 2,212.24/mo` + lump | **USD 373,091.89** | **USD 73,313.82** | `321` mos (`39` mos / `3.25` yrs) | Month `12` / Month `217` |
| **3-Layer Extra (`+USD 250/mo` + `USD 2,000/yr`)** | `USD 2,462.24/mo` + yr-end | **USD 273,845.31** | **USD 172,560.40** | **`238` mos (`122` mos / `10.17` yrs)** | **Year 1 (Mo `12`) / Month `156`** |
| **Accelerated Biweekly (`26` Half-Pmts/yr)** | `USD 1,106.12 / 2 wks` | **USD 343,596.97** | **USD 102,808.74** | **`290` mos (`70` mos / `5.83` yrs)** | Equivalent to `13` monthly pmts/yr |
| **German Fixed-Principal (*Ratendarlehen*)** | `USD 2,868.06` -> `USD 977.49` | **USD 342,197.92** | **USD 104,207.79** | `360` mos (`30.00` yrs) | Month `177` / Month `180` |
| **Canadian Semi-Annual (`EAR 6.606%`)** | `USD 2,192.41/mo` | **USD 439,267.06** | **USD 7,138.65** | `360` mos (`30.00` yrs) | Month `231` / Month `256` |

Three strategic conclusions jump immediately off the verified table:

1. **The Power of Layered Extra Principal:** Adding `USD 250/month` (`USD 3,000/year`) alongside an annual `USD 2,000` tax-refund or year-end bonus payment costs `USD 5,000` per year in extra cash flow, yet deletes **`USD 172,560.40`** in interest and erases more than a full decade (**`122` months / `10.17` years**) from the amortization schedule.
2. **French vs. German Method Trade-Off:** Switching from French Fixed-Payment to German Fixed-Principal saves **`USD 104,207.79`** over 30 years without shortening the legal term, because Month 1 already retires `USD 972.22` of principal instead of `USD 316.40`—though borrowers must comfortably carry the higher opening installment (`USD 2,868.06` vs. `USD 2,212.24`).
3. **Biweekly vs. DIY Prepayment:** Accelerated biweekly delivers **`USD 102,808.74`** in interest savings and finishes **`70` months (`5.83` years)** early. If your servicer charges a setup or per-debit biweekly processing fee, never pay it—simply divide your monthly payment by `12` (`USD 184.35/month`) and send it as a fee-free extra-principal curtailment every month to replicate virtually identical savings.

## Reading Your Schedule: Year-by-Year Milestones & Tipping Points

Because standard fixed-payment loans front-load interest, balance reduction feels deceptively slow during the first decade. Below is the exact annual progression of the baseline `USD 350,000`, `30`-year, `6.50%` French Annuity schedule (`USD 26,546.86/year` total scheduled payments):

| Loan Year | Annual Principal Paid | Annual Interest Paid | Ending Balance | Cumulative Interest | Equity Milestone |
| :---: | :---: | :---: | :---: | :---: | :--- |
| **Year 1** | `USD 3,912.04` | `USD 22,634.82` | `USD 346,087.96` | `USD 22,634.82` | `1.1%` principal retired (`85.3%` interest) |
| **Year 5** | `USD 5,070.08` | `USD 21,476.77` | `USD 327,638.42` | `USD 110,372.71` | `6.4%` principal retired after `USD 132.7k` paid |
| **Year 10** | `USD 7,011.00` | `USD 19,535.86` | `USD 296,716.44` | `USD 212,185.01` | `15.2%` principal retired |
| **Year 15** | `USD 9,694.93` | `USD 16,851.93` | `USD 253,956.99` | `USD 302,159.85` | Halfway in time, only `27.4%` principal retired |
| **Year 20** | `USD 13,406.32` | `USD 13,140.54` | `USD 194,828.49` | `USD 375,765.63` | **Tipping Point crossed at Month `233`** |
| **Year 25** | `USD 18,538.49` | `USD 8,008.37` | `USD 113,064.57` | `USD 426,735.99` | **50% Principal Paid crossed at Month `257`** |
| **Year 30** | `USD 25,635.34` | `USD 911.52` | **`USD 0.00`** | **`USD 446,405.71`** | Loan fully extinguished (`96.6%` principal in Yr `30`) |

Notice why early prepayments dominate late prepayments: at Year 15—halfway through a 30-year contract—you have already paid `USD 302,159.85` in interest (`67.7%` of all lifetime interest) while retiring only `27.4%` of your debt. Under U.S. Qualified Mortgage rules (CFPB / TRID), most modern residential mortgages carry zero prepayment penalties, and you should always instruct your lender in writing to apply extra funds to **"principal reduction only"** rather than advancing next month's due date.

## Complete Mortgage, Lending & Debt-Elimination Toolkit

Extend your amortization analysis across specialized mortgage products, vehicle loans, business financing, and multi-balance payoff strategies:

- **Mortgage Terms, Refinancing & Home Equity:** Compare custom payoff dates in the [Mortgage Payoff Calculator](/en/calculators/mortgage-payoff-calculator), test break-even closing costs in the [Mortgage Refinance Calculator](/en/calculators/mortgage-refinance-calculator), contrast term lengths with our [15-Year Mortgage Calculator](/en/calculators/15-year-mortgage-calculator) and [30-Year Mortgage Calculator](/en/calculators/30-year-mortgage-calculator), evaluate zero-down military benefits via the [VA Loan Calculator](/en/calculators/va-loan-calculator), or model revolving equity draws in the [HELOC Calculator](/en/calculators/heloc-calculator).
- **Auto, Personal, Education & Business Loans:** Build schedules for vehicles using the [Auto Loan Calculator](/en/calculators/auto-loan-calculator) and [New Car Loan Calculator](/en/calculators/new-car-loan-calculator), compare unsecured installment offers in the [Personal Loan Calculator](/en/calculators/personal-loan-calculator), plan tuition repayment in the [Student Loan Calculator](/en/calculators/student-loan-calculator), and model commercial capital in the [Business Loan Calculator](/en/calculators/business-loan-calculator).
- **Multi-Debt Elimination & Credit Cards:** Sequence avalanche versus snowball payoffs in the [Debt Payoff Calculator](/en/calculators/debt-payoff-calculator), test single-loan rollups with the [Debt Consolidation Calculator](/en/calculators/debt-consolidation-calculator), eliminate high-APR revolving balances using the [Credit Cards Payoff Calculator](/en/calculators/credit-cards-payoff), and measure minimum-payment interest traps in the [Credit Card Minimum Payment Calculator](/en/calculators/credit-card-minimum-payment-calculator).

## Frequently Asked Questions

### What is loan amortization and why is early interest so high?

Loan amortization is the structured repayment of debt through scheduled installments that cover both accrued interest and principal reduction. Because each month's interest is calculated on the remaining balance, early payments are heavily interest-weighted: on a `USD 350,000` `30`-year loan at `6.50%` APR, Month `1` splits `USD 2,212.24` into `USD 1,895.83` interest (`85.7%`) and only `USD 316.40` principal, whereas Month `360` reverses to `USD 2,200.32` principal and `USD 11.92` interest.

### How much do extra monthly and annual payments save on a 30-year mortgage?

Every extra dollar applied directly to principal eliminates compound interest for every remaining month of the loan. On a `USD 350,000` `30`-year loan at `6.50%` APR (baseline interest `USD 446,405.71`), combining an extra `USD 250/month` plus a `USD 2,000` annual year-end payment cuts lifetime interest to `USD 273,845.31`—saving **`USD 172,560.40`** and retiring the debt **`122` months (`10.17` years)** early.

### How does accelerated biweekly amortization reduce total loan interest?

Paying half of your scheduled monthly installment every two weeks generates `26` half-payments per year, equal to `13` full monthly payments instead of `12`. On our `USD 350,000` `30`-year `6.50%` benchmark, paying `USD 1,106.12` every two weeks saves **`USD 102,808.74`** in interest and cuts **`70` months (`5.83` years)** off the payoff timeline without refinancing.

### What is the difference between French Fixed-Payment and German Fixed-Principal amortization?

French Annuity (Fixed-Payment) keeps your monthly bill constant at `USD 2,212.24` while principal rises slowly, costing `USD 446,405.71` in lifetime interest on `USD 350,000` over `30` years at `6.50%`. German Constant Amortization (Fixed-Principal) retires an equal `USD 972.22` principal slice every month plus declining interest—starting at `USD 2,868.06` in Month `1`, falling linearly to `USD 977.49` in Month `360`, and lowering total interest to **`USD 342,197.92`** (saving **`USD 104,207.79`**).

### Why does Canadian semi-annual compounding produce a lower mortgage payment than US monthly compounding?

Under Section `6` of Canada's federal *Interest Act*, fixed-rate mortgages compound twice per year rather than twelve times. At a `6.50%` nominal rate, semi-annual compounding creates a `6.606%` effective annual rate versus `6.697%` under US monthly compounding—trimming the monthly payment on `USD 350,000` over `30` years from `USD 2,212.24` to **`USD 2,192.41`** and saving **`USD 7,138.65`** in cumulative interest.

### What are the Principal-over-Interest tipping point and 50% equity milestones?

The tipping point is the exact payment month when your monthly principal reduction exceeds monthly interest for the first time, and the `50%` milestone marks when your balance falls to half of the original loan. On a baseline `USD 350,000` `30`-year loan at `6.50%`, the tipping point arrives in Month `233` and `50%` principal paid arrives in Month `257`; adding `USD 250/month` plus `USD 2,000/year` pulls the tipping point to **Year `1` (Month `12`)** and the `50%` mark forward to **Month `156`**.

### Does the calculator support 0% APR financing and one-time lump-sum prepayments?

Yes. Setting the annual rate to `0%` divides principal evenly across total months with zero interest and generates a complete monthly and yearly schedule. You can also layer a one-time lump sum on any target month: applying a `USD 15,000` lump sum in Month `12` on the `USD 350,000` benchmark saves **`USD 73,313.82`** in interest and trims **`39` months** off the term.

### How can I export my amortization schedule to Excel or Google Sheets?

Click the CSV export button above the monthly or yearly schedule table to download an RFC-4180 spreadsheet containing calendar dates, starting balance, scheduled payment, principal, interest, extra principal payments, ending balance, and cumulative interest for every installment—ready for Excel, Google Sheets, or tax preparation.
