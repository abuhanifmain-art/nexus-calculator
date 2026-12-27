---
title: "Depreciation Calculator — 2026"
metaTitle: "Depreciation Calculator 2026: MACRS, Sec 179 & SL"
description: "Calculate 2026 asset depreciation: Straight-Line, 200% DDB with switch, SYD, IRS MACRS, OBBBA 100% Bonus & Section 179, Tax-Shield NPV & CSV."
metaDescription: "Calculate 2026 asset depreciation: Straight-Line, 200% DDB with switch, SYD, IRS MACRS, OBBBA 100% Bonus & Section 179, Tax-Shield NPV & CSV."
metaKeywords: "depreciation calculator 2026, macrs depreciation calculator, section 179 limit 2026, 100 percent bonus depreciation obbba, double declining balance switch, tax shield npv"
lastUpdated: "2026-12-25"
faqs:
  - question: "What are the exact depreciation and Tax-Shield NPV formulas?"
    answer: "Straight-Line allocates (Cost minus Salvage) divided by Useful Life evenly each year, while Double Declining Balance applies (2 / Life) to beginning book value and automatically switches to straight-line once linear remaining depreciation is larger so 100% of depreciable cost is recovered. Tax-Shield NPV discounts each year's (Depreciation times Tax Rate) by (1 + WACC)^t."
  - question: "What are the official 2026 Section 179 and Bonus Depreciation limits under OBBBA?"
    answer: "For tax year 2026 under OBBBA, the IRS Section 179 maximum deduction limit is USD 2,560,000, phasing out dollar-for-dollar above USD 4,090,000 in equipment purchases (complete phase-out at USD 6,650,000). Additionally, 100% Bonus Depreciation was permanently reinstated for qualified new and used property acquired after January 19, 2025."
  - question: "Why does optimal switch-over to straight-line matter in declining balance depreciation?"
    answer: "Pure declining balance applies a fixed percentage to a shrinking book value and mathematically never reaches salvage value—leaving an unrecovered residual cliff. Automatic optimal switch-over transitions to straight-line in the exact year linear depreciation exceeds declining balance, recovering 100% of depreciable cost."
  - question: "How does IRS MACRS GDS differ from GAAP Straight-Line or DDB?"
    answer: "GAAP accounting methods (Straight-Line, DDB, SYD) subtract estimated salvage value and match asset useful life. IRS MACRS GDS ignores salvage value completely (depreciating 100% of cost basis), assigns fixed statutory recovery classes (3, 5, 7, or 15 years), and applies the Half-Year Convention across N+1 tax years."
  - question: "How much more cash value does accelerated depreciation generate via Tax-Shield NPV?"
    answer: "Even when total lifetime depreciation is identical, taking write-offs earlier creates real present-value cash savings. On a USD 50,000 asset (5-yr life, USD 5,000 salvage, 25% tax, 7% WACC), Tax-Shield NPV rises from USD 9,225 under Straight-Line to USD 9,850 under 200% DDB, USD 10,394 under MACRS GDS, and USD 12,500 under 100% Bonus Depreciation."
  - question: "How does partial-year proration work if I buy equipment mid-year?"
    answer: "Selecting your exact purchase month (1 through 12) prorates Year-1 depreciation by (13 minus purchase month) / 12 and carries the remaining months cleanly into Year N+1 so zero depreciable basis is ever lost."
  - question: "When should I use Units-of-Production depreciation instead of time-based methods?"
    answer: "Use Units-of-Production when asset wear tracks physical output rather than calendar age—such as delivery fleets (miles driven), CNC machinery (machine hours), or printing presses (units produced). Depreciation per unit equals (Cost minus Salvage) divided by total lifetime capacity."
  - question: "Can I use Section 179 and 100% Bonus Depreciation together in 2026?"
    answer: "Yes. Businesses typically elect Section 179 first on targeted assets up to business taxable income (capped at USD 2,560,000 in 2026), then apply permanent 100% Bonus Depreciation to remaining qualified basis—which has no dollar cap and can even create a Net Operating Loss (NOL)."
---

## How the 2026 Depreciation & Tax-Shield Calculator Works

Depreciation converts upfront capital expenditures (CapEx) into annual accounting expenses and cash-saving **tax shields**. Choosing between **Straight-Line**, **Double Declining Balance (with optimal switch-over)**, **IRS MACRS GDS**, and **2026 OBBBA Section 179 / `100%` Bonus Depreciation** directly shifts corporate cash flow and project NPV.

This **2026 Depreciation Calculator** fixes the residual-cliff bug found in basic declining-balance tools by implementing automatic optimal switch-over, exact purchase-month proration, **Official IRS Pub. 946 MACRS GDS tables**, **Tax-Shield NPV (WACC)**, and **Units-of-Production** accounting across four regional 2026 tax regimes.

### Core Depreciation, Optimal Switch & Tax-Shield NPV Formula

For asset cost `C`, salvage value `S`, useful life `L`, corporate tax rate `tau`, and discount rate `WACC` (`k`), Straight-Line (`D_SL`), `200%` Double Declining Balance with optimal switch (`D_DDB`), and discounted Tax-Shield NPV are:

$$D_{\text{SL}} = \frac{C - S}{L}, \qquad D_{\text{DDB},t} = \max\!\left(\frac{2}{L}\,BV_{t-1},\;\frac{BV_{t-1} - S}{L - t + 1}\right), \qquad \text{NPV}_{\text{shield}} = \sum_{t=1}^{N} \frac{\tau\,D_t}{(1 + k)^t}$$

Integrate capital-asset tax shields into full capital budgeting via our [IRR Calculator](/en/calculators/irr-calculator), [Present Value Calculator](/en/calculators/present-value-calculator), and [Business Loan Calculator](/en/calculators/business-loan-calculator).

---

## 2026 US Worked Example (`$50,000` Equipment, `$5,000` Salvage, 5 Years)

On our **2026 US Preset**—`$50,000` purchase cost, `$5,000` salvage value (`$45,000` GAAP depreciable base; `$50,000` IRS tax basis), `5`-year life, `25%` combined tax rate, and `7.0%` WACC—here is how all four methods compare:

| Depreciation Method | Year-1 Write-Off | Year-1 Tax Shield | First 3 Yrs Expensed | Tax-Shield NPV (`7%`) | Switch Year |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Straight-Line (GAAP)** | `$9,000` | `$2,250` | `$27,000` | `$9,225` | None |
| **Sum-of-Years'-Digits (SYD)** | `$15,000` | `$3,750` | `$36,000` | `$9,641` | None |
| **200% DDB (w/ Optimal Switch)** | **`$20,000`** | **`$5,000`** | **`$39,200`** | **`$9,850`** | **Year `5`** |
| **IRS MACRS GDS 5-Yr (HY)** | `$10,000` | `$2,500` | `$35,600` | **`$10,394`** | *(IRS Table)* |
| **2026 OBBBA 100% Bonus / § 179** | **`$50,000`** | **`$12,500`** | **`$50,000`** | **`$12,500`** | Immediate |

Under **200% DDB with Optimal Switch**, annual expenses run `$20,000` (Y1), `$12,000` (Y2), `$7,200` (Y3), `$4,320` (Y4), and switch cleanly to `$1,480` in Year 5—landing on **exact `$5,000.00` salvage value** with zero unrecovered gap! Model equipment financing vs. leasing with our [Lease Calculator](/en/calculators/lease-calculator) and [Break-Even Calculator](/en/calculators/break-even-calculator).

---

## 2026 OBBBA Section 179 & Permanent `100%` Bonus Depreciation

Under the **One Big Beautiful Bill Act (OBBBA)** for tax year **2026**:
1. **Section 179 Expensing Cap:** **`$2,560,000`** maximum deduction, phasing out dollar-for-dollar once total annual equipment purchases exceed **`$4,090,000`** (complete phase-out at `$6,650,000`).
2. **Permanent `100%` Bonus Depreciation:** Permanently reinstated for qualified new and used business property placed in service after January 19, 2025—delivering **`$12,500`** in immediate Year-1 cash tax savings on a `$50,000` purchase at `25%` tax! Pair tax planning with our [Income Tax Calculator](/en/calculators/income-tax-calculator) and [Margin Calculator](/en/calculators/margin-calculator).

---

## Related Business, Tax & Asset Finance Calculators

- **Business & CapEx Planning:** [Business Loan Calculator](/en/calculators/business-loan-calculator), [Break-Even Calculator](/en/calculators/break-even-calculator), [Margin Calculator](/en/calculators/margin-calculator), [IRR Calculator](/en/calculators/irr-calculator), [Finance Calculator](/en/calculators/finance-calculator)
- **Taxes & Pricing:** [Income Tax Calculator](/en/calculators/income-tax-calculator), [VAT Calculator](/en/calculators/vat-calculator), [Sales Tax Calculator](/en/calculators/sales-tax-calculator)
- **Time Value & Compounding:** [Present Value Calculator](/en/calculators/present-value-calculator), [Future Value Calculator](/en/calculators/future-value-calculator), [Compound Interest Calculator](/en/calculators/compound-interest-calculator), [Investment Calculator](/en/calculators/investment-calculator), [Inflation Calculator](/en/calculators/inflation-calculator), [Net Worth Calculator](/en/calculators/net-worth-calculator)
- **Vehicles, Equipment & Real Estate:** [Lease Calculator](/en/calculators/lease-calculator), [Auto Loan Calculator](/en/calculators/auto-loan-calculator), [Used Car Loan Calculator](/en/calculators/used-car-loan-calculator), [Real Estate Calculator](/en/calculators/real-estate-calculator), [Rental Property Calculator](/en/calculators/rental-property-calculator), [Cap Rate Calculator](/en/calculators/cap-rate-calculator), [Amortization Calculator](/en/calculators/amortization-calculator), [Loan Calculator](/en/calculators/loan-calculator)

---

## Frequently Asked Questions

### What are the exact depreciation and Tax-Shield NPV formulas?
Straight-Line allocates `(Cost - Salvage) / Useful Life` evenly each year, while Double Declining Balance applies `(2 / Life)` to beginning book value and automatically switches to straight-line once linear remaining depreciation is larger so `100%` of depreciable cost is recovered. Tax-Shield NPV discounts each year's `(Depreciation × Tax Rate)` by `(1 + WACC)^t`.

### What are the official 2026 Section 179 and Bonus Depreciation limits under OBBBA?
For tax year 2026 under OBBBA, the IRS Section 179 maximum deduction limit is **`$2,560,000`**, phasing out dollar-for-dollar above **`$4,090,000`** in equipment purchases (complete phase-out at `$6,650,000`). Additionally, **`100%` Bonus Depreciation** was permanently reinstated for qualified new and used property acquired after January 19, 2025.

### Why does optimal switch-over to straight-line matter in declining balance depreciation?
Pure declining balance applies a fixed percentage to a shrinking book value and mathematically never reaches salvage value—leaving an unrecovered residual cliff. Automatic optimal switch-over transitions to straight-line in the exact year linear depreciation exceeds declining balance, recovering `100%` of depreciable cost.

### How does IRS MACRS GDS differ from GAAP Straight-Line or DDB?
GAAP accounting methods (Straight-Line, DDB, SYD) subtract estimated salvage value and match asset useful life. IRS MACRS GDS ignores salvage value completely (depreciating `100%` of cost basis), assigns fixed statutory recovery classes (`3`, `5`, `7`, or `15` years), and applies the Half-Year Convention across `N+1` tax years.

### How much more cash value does accelerated depreciation generate via Tax-Shield NPV?
Even when total lifetime depreciation is identical, taking write-offs earlier creates real present-value cash savings. On a `$50,000` asset (`5`-yr life, `$5,000` salvage, `25%` tax, `7%` WACC), Tax-Shield NPV rises from `$9,225` under Straight-Line to **`$9,850`** under `200%` DDB, **`$10,394`** under MACRS GDS, and **`$12,500`** under `100%` Bonus Depreciation.

### How does partial-year proration work if I buy equipment mid-year?
Selecting your exact purchase month (`1` through `12`) prorates Year-1 depreciation by `(13 - purchase month) / 12` and carries the remaining months cleanly into Year `N+1` so zero depreciable basis is ever lost.

### When should I use Units-of-Production depreciation instead of time-based methods?
Use Units-of-Production when asset wear tracks physical output rather than calendar age—such as delivery fleets (miles driven), CNC machinery (machine hours), or printing presses (units produced). Depreciation per unit equals `(Cost - Salvage)` divided by total lifetime capacity.

### Can I use Section 179 and 100% Bonus Depreciation together in 2026?
Yes. Businesses typically elect Section 179 first on targeted assets up to business taxable income (capped at `$2,560,000` in 2026), then apply permanent `100%` Bonus Depreciation to remaining qualified basis—which has no dollar cap and can even create a Net Operating Loss (NOL).
