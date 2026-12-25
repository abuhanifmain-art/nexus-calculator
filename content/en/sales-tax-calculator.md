---
title: "Sales Tax Calculator"
metaTitle: "Sales Tax Calculator 2026: Add, Reverse & 50 States"
description: "Calculate sales tax forward or reverse across all 50 US states (2026 rates), state/local splits, pre-tax discounts vs. coupons, mixed-rate receipts, and EU USt/TVA/IVA."
metaDescription: "2026 Sales Tax Calculator: add or reverse-extract sales tax with 50 US state + local rates, pre-tax discounts vs. coupons, mixed-rate receipt builder & CSV."
metaKeywords: "sales tax calculator 2026, reverse sales tax calculator, 50 state sales tax rates 2026, louisiana 5 percent sales tax, pre tax discount vs coupon, receipt tax calculator"
faqs:
  - question: "How do you reverse-calculate sales tax from a tax-inclusive receipt total?"
    answer: "Divide the gross total paid by (1 + tax rate as a decimal) to recover the exact pre-tax net price, then subtract net from gross to find tax paid. On a 250.00 USD receipt taxed at 8.20%, divide 250.00 by 1.082 to get 231.05 USD net and 18.95 USD tax."
  - question: "Why is subtracting the sales tax percentage directly from the total wrong?"
    answer: "Multiplying the tax-inclusive total by the tax rate applies the percentage to the tax itself, overstating tax and understating net revenue. On a 250.00 USD total at 8.20%, subtracting 8.20% yields 229.50 USD instead of 231.05 USD—a 1.55 USD accounting error."
  - question: "Which US states have the highest and lowest sales tax rates in 2026?"
    answer: "Under Tax Foundation 2026 figures, Louisiana leads the nation at a 10.11% average combined rate after raising its state base from 4.45% to 5.00% (plus 5.11% average local tax), followed by Tennessee (9.55%), Arkansas (9.45%), and Washington (9.43%). Five NOMAD states levy 0% state sales tax: New Hampshire, Oregon, Montana, Alaska (local taxes average 1.82%), and Delaware."
  - question: "Does a store discount reduce sales tax differently than a manufacturer coupon?"
    answer: "Yes. In most US states, a retailer store discount reduces the taxable selling price before sales tax is applied—a 20% store discount on 250.00 USD drops taxable net to 200.00 USD and lowers 8.20% tax from 20.50 USD to 16.40 USD. By contrast, manufacturer coupons reimbursed to the retailer are typically deducted after tax is calculated on the pre-coupon price."
  - question: "How do mixed-rate receipts work when groceries are tax-exempt?"
    answer: "Over 30 US states (including Texas, California, Florida, New York, and Kansas at the state level) exempt standard groceries from state sales tax while taxing general merchandise. Itemizing each line by its rate bracket yields exact per-tier tax totals and a blended effective tax rate across the receipt."
  - question: "How do you find the effective sales tax rate if you only know sticker price and receipt total?"
    answer: "Subtract the pre-tax price from the final receipt total and divide by the pre-tax price, then multiply by 100. Paying 108.20 USD on a 100.00 USD sticker reveals an exact 8.200% effective combined sales tax rate."
  - question: "What is the key difference between US sales tax and European VAT?"
    answer: "US sales tax is collected once at final retail checkout and added on top of shelf prices, with separate state and county/city layers. European VAT (Germany 19%/7%, France 20%/10%/5.5%/2.1%, Spain 21%/10%/4%) is built into consumer shelf prices and collected incrementally across supply-chain stages via input-tax credits."
  - question: "What major European sales/VAT rate updates apply in 2026?"
    answer: "Effective January 1, 2026, Germany permanently lowered Umsatzsteuer on all restaurant food (both dine-in and takeaway) to 7% while beverages remain at 19%. In Spain, temporary 0% anti-crisis grocery VAT rates expired at year-end 2024, restoring basic foods to the standard 4% super-reduced bracket in 2026."
---

Whether you are reconciling a multi-state business invoice, verifying a retail receipt, or pricing products across international tax jurisdictions, sales tax errors quickly distort margins and tax filings. Because US checkout totals layer separate **state** and **local** rates on top of shelf prices—while European prices embed **VAT** inside gross totals—accurate forward and reverse math is essential.

This **2026 Sales Tax Calculator** delivers four practical tools in one clean interface: **Add & Reverse Tax** (with separate state/local split and pre-tax discount vs. post-tax coupon modeling), a **2026 50-State + DC Rate Lookup**, a **Mixed-Rate Receipt Builder** (handling tax-exempt groceries or `7%`/`19%` restaurant splits), and a **Cross-Jurisdiction Comparator**.

## Forward, Reverse & Effective Rate Formulas

For a pre-tax net price `N`, combined sales tax rate `r = r_state + r_local` (expressed as a decimal), and tax-inclusive gross total `G`:

$$G = N \cdot (1 + r), \qquad N = \frac{G}{1 + r}, \qquad T = G - N = \frac{G \cdot r}{1 + r}, \qquad r_{\text{eff}} = \frac{G - N}{N}$$

Where:
* **N**: taxable net base after any retailer pre-tax store discount.
* **r_state + r_local**: combined state and county/municipal tax rate (applied independently to `N` and summed).
* **G / (1 + r)**: the exact reverse division formula—never multiply `G` by `(1 - r)`, which double-counts tax on tax.

## 2026 Worked Examples: US Texas (`8.20%`) & 50-State Highlights

On a **`$250.00`** purchase using Texas's 2026 average combined rate of **`8.20%`** (`6.25%` state + `1.95%` avg local):

| 2026 Calculation Scenario | Pre-Tax Net | State / Local Tax | Total Tax | Final Checkout Total |
| :--- | :--- | :--- | :--- | :--- |
| **Forward Add Tax (`$250.00` net @ `8.20%`)** | `$250.00` | `$15.63` state + `$4.88` local | **`$20.50`** | **`$270.50`** |
| **Reverse Extract Tax (`$250.00` gross @ `8.20%`)** | **`$231.05`** | `$14.44` state + `$4.51` local | **`$18.95`** | `$250.00` *(avoids `$1.55` naive error)* |
| **Store Discount (`20%`) + Mfr. Coupon (`$25`)** | `$200.00` *(after `-$50`)* | `$12.50` state + `$3.90` local | **`$16.40`** | **`$191.40`** *(after `-$25` coupon)* |
| **Mixed Receipt (`$199` + `$18` @ `8.2%`, `$48` groceries @ `0%`)** | `$265.00` | `8.20%` & `0%` tiers | **`$17.79`** | **`$282.79`** (`6.71%` blended) |

Across the United States in **2026** (Tax Foundation data), **Louisiana** carries the highest average combined rate at **`10.11%`** after its state rate rose from `4.45%` to **`5.00%`** (`+5.11%` avg local), while **South Dakota** maintains a **`4.20%`** state base (`6.11%` combined) and the five **NOMAD** states (**New Hampshire, Oregon, Montana, Alaska, Delaware**) charge **`0%`** statewide sales tax (`Alaska` averages `1.82%` in local boroughs). On a `$250.00` purchase, buying in Oregon (`$250.00`) vs. Louisiana (`$275.28`) creates a **`$25.28`** tax gap.

## Explore Related Tax, Pricing & Commerce Calculators

Compare European value-added tax rules directly in our [VAT Calculator](/en/calculators/vat-calculator), verify product profitability with the [Margin Calculator](/en/calculators/margin-calculator) and [Break-Even Calculator](/en/calculators/break-even-calculator), and model rep payouts in the [Commission Calculator](/en/calculators/commission-calculator).

Plan broader household and business taxes alongside the [Income Tax Calculator](/en/calculators/income-tax-calculator), [Budget Calculator](/en/calculators/budget-calculator), [Inflation Calculator](/en/calculators/inflation-calculator), and [Currency Calculator](/en/calculators/currency-calculator).

When financing big-ticket taxable purchases or business operations, evaluate terms using the [Business Loan Calculator](/en/calculators/business-loan-calculator), [Loan Calculator](/en/calculators/loan-calculator), [Payment Calculator](/en/calculators/payment-calculator), [APR Calculator](/en/calculators/apr-calculator), and [Interest Rate Calculator](/en/calculators/interest-rate-calculator). Measure project returns and asset write-offs with our [ROI Calculator](/en/calculators/roi-calculator), [IRR Calculator](/en/calculators/irr-calculator), [CAGR Calculator](/en/calculators/cagr-calculator), [Depreciation Calculator](/en/calculators/depreciation-calculator), and [Finance Calculator](/en/calculators/finance-calculator). Finally, track earnings and net worth across the [Salary Calculator](/en/calculators/salary-calculator), [Hourly to Salary Calculator](/en/calculators/hourly-to-salary-calculator), [Savings Calculator](/en/calculators/savings-calculator), and [Net Worth Calculator](/en/calculators/net-worth-calculator).

## Frequently Asked Questions

### How do you reverse-calculate sales tax from a tax-inclusive receipt total?
Divide the gross total paid by `(1 + tax rate as a decimal)` to recover the exact pre-tax net price, then subtract net from gross to find tax paid. On a `$250.00` receipt taxed at `8.20%`, divide `$250.00` by `1.082` to get `$231.05` net and `$18.95` tax.

### Why is subtracting the sales tax percentage directly from the total wrong?
Multiplying the tax-inclusive total by the tax rate applies the percentage to the tax itself, overstating tax and understating net revenue. On a `$250.00` total at `8.20%`, subtracting `8.20%` yields `$229.50` instead of `$231.05`—a `$1.55` accounting error.

### Which US states have the highest and lowest sales tax rates in 2026?
Under Tax Foundation 2026 figures, Louisiana leads the nation at a `10.11%` average combined rate after raising its state base from `4.45%` to `5.00%` (plus `5.11%` average local tax), followed by Tennessee (`9.55%`), Arkansas (`9.45%`), and Washington (`9.43%`). Five NOMAD states levy `0%` state sales tax: New Hampshire, Oregon, Montana, Alaska (local taxes average `1.82%`), and Delaware.

### Does a store discount reduce sales tax differently than a manufacturer coupon?
Yes. In most US states, a retailer store discount reduces the taxable selling price before sales tax is applied—a `20%` store discount on `$250.00` drops taxable net to `$200.00` and lowers `8.20%` tax from `$20.50` to `$16.40`. By contrast, manufacturer coupons reimbursed to the retailer are typically deducted after tax is calculated on the pre-coupon price.

### How do mixed-rate receipts work when groceries are tax-exempt?
Over 30 US states (including Texas, California, Florida, New York, and Kansas at the state level) exempt standard groceries from state sales tax while taxing general merchandise. Itemizing each line by its rate bracket yields exact per-tier tax totals and a blended effective tax rate across the receipt.

### How do you find the effective sales tax rate if you only know sticker price and receipt total?
Subtract the pre-tax price from the final receipt total and divide by the pre-tax price, then multiply by `100`. Paying `$108.20` on a `$100.00` sticker reveals an exact `8.200%` effective combined sales tax rate.

### What is the key difference between US sales tax and European VAT?
US sales tax is collected once at final retail checkout and added on top of shelf prices, with separate state and county/city layers. European VAT (Germany `19%/7%`, France `20%/10%/5.5%/2.1%`, Spain `21%/10%/4%`) is built into consumer shelf prices and collected incrementally across supply-chain stages via input-tax credits.

### What major European sales/VAT rate updates apply in 2026?
Effective January 1, 2026, Germany permanently lowered *Umsatzsteuer* on all restaurant food (both dine-in and takeaway) to `7%` while beverages remain at `19%`. In Spain, temporary `0%` anti-crisis grocery VAT rates expired at year-end 2024, restoring basic foods to the standard `4%` super-reduced bracket in 2026.
