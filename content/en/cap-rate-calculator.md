---
title: "Cap Rate Calculator"
metaTitle: "Cap Rate Calculator 2026 — Real Estate NOI & Yield"
description: "2026 Real Estate Cap Rate Calculator: compute NOI, itemized OpEx, all-in closing yield, GRM, max offer valuation, DSCR (1.25x), Cash-on-Cash leverage & CSV."
metaDescription: "2026 Real Estate Cap Rate Calculator: compute NOI, itemized OpEx, all-in closing yield, GRM, max offer valuation, DSCR (1.25x), Cash-on-Cash leverage & CSV."
faqs:
  - question: "What is considered a good cap rate for rental real estate in 2026?"
    answer: "A good cap rate depends on asset class, market liquidity, and local borrowing costs rather than a universal benchmark. Core Class A urban multifamily properties often trade at 4.50% to 5.50%, stabilized suburban Class B assets trade around 5.75% to 6.75%, and higher-risk Class C workforce or value-add buildings typically require 7.00% to 8.75%."
  - question: "Why are mortgage payments excluded from Net Operating Income (NOI)?"
    answer: "Cap rate measures the unlevered operating yield of the physical building itself, independent of how any buyer structures financing. Excluding principal and interest ensures an all-cash buyer, a 65% LTV borrower, and an 80% LTV investor calculate the exact same NOI when valuing the identical property."
  - question: "What is the difference between Headline Cap Rate and All-In Cap Rate?"
    answer: "Headline Cap Rate divides NOI by the contract purchase price alone. All-In Cap Rate divides NOI by total acquisition cost—purchase price plus closing costs, transfer taxes, title fees, and immediate CapEx—preventing investors from overstating first-year yield when transaction friction runs 3% to 10%."
  - question: "How does cap rate relate to Loan Constant and positive vs. negative leverage?"
    answer: "Compare the property's going-in Cap Rate against the mortgage's annual Loan Constant (Annual Debt Service divided by Loan Amount). When Cap Rate exceeds the Loan Constant, leverage is positive and boosts Cash-on-Cash return above Cap Rate; when Cap Rate sits below the Loan Constant, leverage is negative and depresses near-term cash flow."
  - question: "What DSCR do commercial real estate lenders require?"
    answer: "Most agency, bank, and DSCR investment property lenders require a Debt Service Coverage Ratio (NOI divided by Annual Debt Service) of at least 1.20x to 1.25x for stabilized residential multifamily and 1.25x to 1.35x for retail, office, or industrial assets, ensuring a 20% to 35% income cushion above mortgage payments."
  - question: "How is cap rate different from Gross Rent Multiplier (GRM)?"
    answer: "Gross Rent Multiplier (Purchase Price divided by Gross Potential Annual Rent) ignores vacancy, property taxes, insurance, management fees, and repairs. Cap rate relies on Net Operating Income after all operating expenses, making it far superior when comparing buildings with different expense ratios or utility structures."
  - question: "Should capital expenditures (CapEx) be subtracted when calculating NOI?"
    answer: "Under USPAP and Appraisal Institute commercial standards, routine repairs and unit turns belong inside Operating Expenses, while major structural replacements (roofs, HVAC chillers, parking lots) sit below the NOI line as CapEx. Conservative underwriters still include a recurring replacement reserve—often $250 to $500 per unit annually—before pricing an offer."
  - question: "How much property value does each $1,000 of extra NOI create?"
    answer: "Because Value equals NOI divided by Cap Rate, dividing $1,000 by the market cap rate reveals the valuation multiplier. At a 6.25% market cap rate, every permanent $1,000 increase in NOI adds $16,000 in implied property value ($160,000 for +$10,000 NOI)."
---

The **capitalization rate (cap rate)** measures an income property's annual **unlevered yield**—the percentage operating return the building generates assuming a 100% cash purchase with zero debt. Commercial appraisers, institutional lenders, and residential landlords rely on cap rate to strip away individual mortgage terms and compare properties on a pure Net Operating Income (NOI) basis.

This 2026 **Cap Rate Calculator** combines three institutional underwriting workflows in one workspace: **Mode 1** computes Headline Cap Rate, All-In Acquisition Yield (including closing costs), itemized Operating Expense ratios, Gross Rent Multiplier (GRM), and ±100 bps exit sensitivity; **Mode 2** solves **Reverse Max Offer Valuation** and the exact **Value-Add NOI Multiplier**; and **Mode 3** stress-tests **Financing Leverage**, **Loan Constant**, **DSCR**, **Cash-on-Cash Return**, and **Break-Even Occupancy** with one-click RFC-4180 CSV export.

## Core Underwriting Formulas & USPAP NOI Standards

Under **USPAP** and **Appraisal Institute** income-approach conventions, cap rate, reverse property value, and lender debt coverage are linked by three core identities:

$$\text{Cap Rate} = \frac{\text{NOI}}{\text{Purchase Price}} \times 100 \qquad\Big|\qquad V_{\max} = \frac{\text{NOI}}{\text{Target Cap Rate}} \qquad\Big|\qquad \text{DSCR} = \frac{\text{NOI}}{\text{Annual Debt Service}}$$

Every underwriting figure flows from a strict top-down income waterfall:

- **Gross Potential Rent (GPR):** Scheduled annual rent across all units at 100% occupancy.
- **Effective Gross Income (EGI):** `GPR − Vacancy & Credit Loss + Other Income` (covered parking, laundry, pet fees, storage, RUBS utility bill-backs). Stabilized multifamily underwriting typically models **4% to 8%** economic vacancy.
- **Operating Expenses (OpEx):** Recurring costs required to operate the property—property taxes, hazard and liability insurance, property management (typically **5% to 8%** of EGI), routine repairs and turns, landscaping, and landlord-paid utilities.
- **Strict NOI Exclusions:** Never deduct **mortgage debt service** (principal and interest), **IRS MACRS depreciation** (27.5-year residential / 39-year commercial—model schedules separately with our [Depreciation Calculator](/en/calculators/depreciation-calculator)), **income taxes**, or **one-time major CapEx renovations** from NOI.
- **All-In Cap Rate vs. Headline Cap Rate:** Dividing NOI by `Purchase Price + Closing Costs` captures transfer taxes, title insurance, and legal fees (`2% to 4%` in the US, up to `10% to 12%` in Europe), exposing true first-year unlevered yield.
- **Gross Rent Multiplier (GRM):** `Purchase Price ÷ Gross Potential Annual Rent`. Useful as a rapid screening filter before verifying actual tax bills and expense statements.

## Step-by-Step Worked Example: 12-Unit Class B Multifamily Acquisition

Suppose you are underwriting a stabilized **12-unit Class B apartment building** priced at `$2,400,000` (`$200,000` per unit) with `3%` acquisition closing costs (`$72,000`, making total all-in cost `$2,472,000`). Monthly rents average `$1,750` per unit (`$21,000/month` total) plus `$550/month` in laundry and parking income.

### Mode 1: Income Waterfall, NOI & Cap Rate

1. **Gross Potential Rent (GPR):** `12 units × $1,750 × 12 = $252,000.00` per year.
2. **Vacancy (`5%`) & Other Income:** Subtract `$12,600.00` vacancy loss and add `$6,600.00` ancillary income → **Effective Gross Income (EGI) = `$246,000.00`**.
3. **Itemized Operating Expenses (OpEx):** Property taxes (`$31,200`) + commercial insurance (`$14,400`) + `6%` management (`$14,760`) + maintenance & turns (`$18,000`) + common utilities & grounds (`$14,040`) = **`$92,400.00`** (**37.56%** OpEx ratio).
4. **Net Operating Income (NOI):** `$246,000.00 − $92,400.00 = $153,600.00` per year (`$12,800.00/month`).
5. **Headline Cap Rate:** `$153,600 ÷ $2,400,000 = 6.40%`.
6. **All-In Cap Rate:** `$153,600 ÷ $2,472,000 = 6.21%` (`−19 bps` closing drag).
7. **Gross Rent Multiplier (GRM):** `$2,400,000 ÷ $252,000 = 9.52x`.

### Mode 2: Reverse Valuation & ±100 bps Sensitivity

Commercial buyers price exit risk by stressing market cap rates up or down by 50–100 basis points. Holding `$153,600` NOI constant, here is how implied property value moves:

| Market Cap Rate Scenario | Cap Rate (%) | Implied Property Value | Equity Value Delta vs. Base |
| :--- | :---: | :---: | :---: |
| Strong Compression (`−100 bps`) | `5.40%` | `$2,844,444` | `+$444,444` |
| Mild Compression (`−50 bps`) | `5.90%` | `$2,603,390` | `+$203,390` |
| **Going-In Base Case** | **`6.40%`** | **`$2,400,000`** | **`$0`** |
| Mild Expansion (`+50 bps`) | `6.90%` | `$2,226,087` | `−$173,913` |
| Rate-Shock Expansion (`+100 bps`) | `7.40%` | `$2,075,676` | `−$324,324` |

Using the **Value-Add NOI Multiplier** at a `6.25%` exit cap rate, every permanent `+$1,000` increase in annual NOI (whether from rent renovations or utility conservation) creates **`$16,000`** in property value (`+$160,000` for `+$10,000` NOI). Conversely, if your investment mandate requires a `7.00%` entry cap rate on current `$153,600` NOI, your strict maximum offer drops to **`$2,194,285.71`**.

### Mode 3: Leverage Spread, DSCR & Cash-on-Cash Stress Test

Now finance the same `$2,400,000` building with a **70% LTV** commercial loan (`$1,680,000`) at **6.50% APR** amortized over **30 years** (verify full amortization schedules with our [Mortgage Calculator](/en/calculators/mortgage-calculator) or [Mortgage Amortization Calculator](/en/calculators/mortgage-amortization-calculator)):

- **Monthly Debt Service (P&I):** `$10,618.74/month` → **Annual Debt Service = `$127,424.91`**.
- **Loan Constant:** `$127,424.91 ÷ $1,680,000 = 7.58%`.
- **Leverage Spread:** `6.40% Cap Rate − 7.58% Loan Constant = −1.18%` (**Negative Leverage**).
- **Annual Pre-Tax Cash Flow:** `$153,600.00 − $127,424.91 = $26,175.09`.
- **Total Cash Invested:** `$720,000` (`30%` down) + `$72,000` (`3%` closing) = **`$792,000.00`**.
- **Cash-on-Cash Return:** `$26,175.09 ÷ $792,000 = 3.30%` (well below the `6.40%` unlevered cap rate because debt costs `7.58%` per year).
- **Debt Service Coverage Ratio (DSCR):** `$153,600.00 ÷ $127,424.91 = 1.21x` — tight against a standard `1.25x` commercial bank floor, which may force a lower `65%` LTV or price reduction.
- **Break-Even Occupancy:** `($92,400 OpEx + $127,424.91 Debt) ÷ $252,000 GPR = 87.2%` — vacancy above `12.8%` turns cash flow negative.

## 2026 Commercial & Residential Cap Rate Benchmarks

Market cap rates track the 10-Year Treasury yield plus an asset-specific risk premium (typically `150 to 400 bps`):

| Property Sector & Class | Typical 2026 Cap Rate Range | Typical OpEx Ratio (% EGI) | Primary Underwriting Driver |
| :--- | :---: | :---: | :--- |
| Class A Urban Multifamily | `4.50% – 5.50%` | `32% – 38%` | Low CapEx, high liquidity, rent growth |
| Class B Suburban Multifamily | `5.75% – 6.75%` | `36% – 44%` | Balanced yield & workforce demand |
| Class C Value-Add / Workforce | `7.00% – 8.75%` | `42% – 52%` | Higher turnover, deferred maintenance |
| Single-Family Rentals (SFR) | `5.00% – 7.25%` | `30% – 42%` | Appreciation + lower management scale |
| Industrial & Logistics (NNN) | `5.25% – 6.50%` | `10% – 20%` | Tenant pays taxes, insurance & CAM |
| Neighborhood Retail (Strip) | `6.25% – 7.75%` | `22% – 35%` | Tenant credit & lease rollover risk |
| Suburban / Legacy Office | `7.75% – 10.50%+` | `40% – 55%` | Re-leasing TI/LC costs & vacancy risk |

## Common Underwriting Mistakes That Distort Cap Rate

1. **Relying on Broker Pro Forma Instead of T-12 Actuals:** Listing brochures frequently advertise "pro forma cap rates" based on future renovated rents while using the seller's historical, lower property tax assessment. Always underwrite on trailing 12-month (T-12) collections and recalculate taxes at your *post-sale* purchase price.
2. **Omitting Property Management for Self-Managed Deals:** Even if you self-manage a duplex or 8-plex today, always plug in a `6% to 8%` management line item so your NOI reflects true passive asset yield rather than unpaid labor.
3. **Confusing Single-Year Cap Rate with Multi-Year IRR:** Cap rate is a single-year snapshot. Whenever a deal involves renovation CapEx, lease-up ramp, mortgage principal paydown, or refinance proceeds, pair your cap rate check with multi-year discounted cash flow modeling in our [IRR Calculator](/en/calculators/irr-calculator) and [Rental Property Calculator](/en/calculators/rental-property-calculator).

## Related Real Estate & Investment Calculators

Build a complete property underwriting stack with our verified financial tools:

- **Core Property & Yield Analysis:** [Rental Property Calculator](/en/calculators/rental-property-calculator), [Real Estate Calculator](/en/calculators/real-estate-calculator), [ROI Calculator](/en/calculators/roi-calculator), [IRR Calculator](/en/calculators/irr-calculator), [Rent Calculator](/en/calculators/rent-calculator), and [Rent vs. Buy Calculator](/en/calculators/rent-vs-buy-calculator).
- **Mortgage & Financing Structures:** [Mortgage Calculator](/en/calculators/mortgage-calculator), [Mortgage Amortization Calculator](/en/calculators/mortgage-amortization-calculator), [30-Year Mortgage Calculator](/en/calculators/30-year-mortgage-calculator), [15-Year Mortgage Calculator](/en/calculators/15-year-mortgage-calculator), [Jumbo Mortgage Calculator](/en/calculators/jumbo-mortgage-calculator), [FHA Loan Calculator](/en/calculators/fha-loan-calculator), [VA Mortgage Calculator](/en/calculators/va-mortgage-calculator), and [HELOC Calculator](/en/calculators/heloc-calculator).
- **Acquisition Cash, TVM & Operating Margins:** [Down Payment Calculator](/en/calculators/down-payment-calculator), [House Affordability Calculator](/en/calculators/house-affordability-calculator), [Investment Calculator](/en/calculators/investment-calculator), [Finance Calculator](/en/calculators/finance-calculator), [Amortization Calculator](/en/calculators/amortization-calculator), [Interest Rate Calculator](/en/calculators/interest-rate-calculator), [Margin Calculator](/en/calculators/margin-calculator), and [Depreciation Calculator](/en/calculators/depreciation-calculator).
