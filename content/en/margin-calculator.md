---
title: "Margin Calculator"
metaTitle: "Margin Calculator 2026 — Profit Margin & Markup"
description: "Calculate gross profit margin, markup, VAT-inclusive shelf pricing, discount erosion, e-commerce unit economics, and break-even ROAS."
metaDescription: "2026 Margin Calculator: solve gross margin, markup, VAT-inclusive shelf price, discount erosion, net margin, break-even ROAS & price ladder CSV."
metaKeywords: "margin calculator 2026, profit margin calculator, gross margin vs markup, vat retail pricing, break even roas, unit economics calculator"
faqs:
  - question: "What is the exact difference between Profit Margin and Markup?"
    answer: "Gross profit margin measures profit as a percentage of net selling price: (Price − Cost) ÷ Price. Markup measures profit as a percentage of product cost: (Price − Cost) ÷ Cost. For example, an item costing $60 and selling for $100 yields $40 profit — a 40.00% gross margin but a 66.67% markup."
  - question: "How do I convert Markup % directly to Gross Margin % (and vice versa)?"
    answer: "Use the exact identities Margin = Markup ÷ (1 + Markup) and Markup = Margin ÷ (1 − Margin). Because selling price is always larger than cost on a profitable item, margin is always lower than markup: a 100% markup (2.00× keystone multiplier) equals a 50.00% gross margin, while a 50% markup equals a 33.33% gross margin."
  - question: "Should VAT or sales tax be included when calculating gross profit margin?"
    answer: "No. VAT and sales tax are pass-through taxes collected for the government, not company revenue. Always strip tax out first: Net Revenue = Gross Shelf Price ÷ (1 + Tax Rate). Our calculator separates Net Ex-Tax Revenue from Gross Retail Shelf Price automatically for 0%, 19%, 20%, 21%, or any custom tax rate."
  - question: "How badly does a 10% or 20% discount hurt my profit margin?"
    answer: "Discounts come 100% out of your profit while COGS stays fixed. On a $100 item costing $60 (40% margin, $40 profit), a 10% discount cuts profit by 25% to $30 (33.3% margin), requiring +33.3% more unit sales just to earn the same total dollars. A 20% discount cuts profit in half to $20 (25% margin), requiring +100.0% (double) unit volume."
  - question: "What is the difference between Gross Margin, Contribution Margin, and Net Margin?"
    answer: "Gross Margin subtracts only product COGS from net revenue. Contribution Margin also subtracts variable selling costs such as marketplace/payment fees, shipping, packaging, and paid ad spend (CAC). Net Operating Margin subtracts monthly fixed overhead (rent, payroll, software) from total contribution profit."
  - question: "How do I calculate Break-Even ROAS and Max Allowable CPA for e-commerce ads?"
    answer: "First find pre-ad contribution profit per order (Net Price − COGS − Payment Fees − Shipping). That dollar amount is your Max Allowable CPA. Dividing Net Price by pre-ad contribution gives your Break-Even ROAS. On a $50 product with $28 pre-ad contribution (56%), your Max CPA is $28.00 and Break-Even ROAS is 1.79×."
  - question: "What is a good gross profit margin by industry in 2026?"
    answer: "Typical benchmarks vary widely by business model: grocery and wholesale distribution operate around 15%–25% gross margin; brick-and-mortar retail targets 45%–55% (keystone 50%); direct-to-consumer e-commerce generally needs 60%–75% to absorb shipping and ad CAC; and B2B SaaS typically runs 75%–88%."
  - question: "Can I calculate selling price from wholesale cost and a pricing multiplier?"
    answer: "Yes. Your pricing multiplier equals 1 ÷ (1 − Margin) or 1 + Markup. For a 65% target margin on a $6.00 custom coffee mug, the multiplier is 2.86× (185.71% markup), yielding an exact $17.14 net selling price and $11.14 gross profit per mug."
---

Pricing determines whether a retail store, Shopify brand, agency, or SaaS company scales profitably or burns cash on every order. Yet countless operators still confuse **Gross Margin** with **Markup**, forget to strip **VAT / sales tax** out of retail shelf prices, or launch 20%-off promotions without realizing they must **double unit sales volume** just to break even on profit.

This **2026 Margin Calculator** combines three commercial pricing engines in one tool:

1. **3-Way Gross Margin, Markup & Price Solver:** Enter **Cost + Selling Price**, **Cost + Target Margin %**, or **Cost + Markup %**, toggle optional **Sales Tax / VAT** (`0%`, `19%`, `20%`, `21%`, or custom), and inspect the live **Discount / Markdown Erosion Matrix**.
2. **Unit Economics & Net Profit Margin:** Model COGS, payment/marketplace fees (`2.9%` Stripe/Shopify or `15%` Amazon FBA), shipping, ad CAC, and fixed monthly overhead to compute **Contribution Margin**, **Net Operating Margin**, **Break-Even Units**, **Max Allowable CPA**, and **Break-Even ROAS** — with CSV export.
3. **Margin ↔ Markup Converter & Wholesale Price Ladder:** Convert instantly between margin %, markup %, and multiplier (`×`), and export a complete `15%–80%` retail price sheet for any wholesale cost.

---

## 1. Core Formulas: Gross Margin vs. Markup vs. Multiplier

Let $C$ be landed unit Cost of Goods Sold (COGS, excluding recoverable tax) and $R$ be Net Selling Price (excluding VAT / sales tax):

$$\text{Gross Profit} = R - C, \qquad \text{Gross Margin} = \frac{R - C}{R} \times 100, \qquad \text{Markup} = \frac{R - C}{C} \times 100$$

To solve retail price directly from cost and target margin ($m$) or convert cleanly between margin ($m$) and markup ($u$):

$$R = \frac{C}{1 - m} = C \cdot (1 + u), \qquad u = \frac{m}{1 - m}, \qquad m = \frac{u}{1 + u}, \qquad \text{Multiplier} = \frac{1}{1 - m}$$

When retail shelf tags include sales tax or VAT at rate $v$, always compute margin on the **net ex-tax price** $R = P_{\text{gross}} / (1 + v)$ so tax remittances never inflate your reported margin. Cross-check regional VAT and sales tax brackets with our [VAT Calculator](/en/calculators/vat-calculator) and [Sales Tax Calculator](/en/calculators/sales-tax-calculator).

### Worked Example: The Keystone Mistake vs. eCommerce Target Pricing

* **Cost `\$60.00`, Selling Price `\$100.00`:** Profit is `\$40.00`. Your **Gross Margin is `40.00%`**, your **Markup is `66.67%`**, and your **Multiplier is `1.67×`**.
* **Keystone Trap (`\$100` cost, wanting `50%` margin):** Adding a `50%` *markup* prices the item at `\$150`, leaving only a **`33.33%` gross margin** (`\$50 / \$150`). A true **`50.00%` gross margin** requires a **`100.00%` markup (`2.00×`)** — selling at **`\$200.00`**.
* **Custom Mug Example (`\$6.00` landed cost, `65%` target margin):** Required Net Selling Price = `\$6.00 / (1 − 0.65)` = **`\$17.14`**, Gross Profit = **`\$11.14`**, Markup = **`185.71%`**, Multiplier = **`2.86×`**.

---

## 2. Discount Erosion: Why a 20% Sale Demands Double the Sales Volume

Every dollar discounted comes straight out of gross profit while supplier cost stays fixed. On a **`\$100.00` product costing `\$60.00`** (`40.00%` margin, `\$40.00` profit):

| Discount Off Price | New Sale Price | New Gross Profit | New Gross Margin | Profit Drop | Extra Units Needed to Break Even |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **Baseline (0%)** | \$100.00 | \$40.00 | 40.0% | — | Baseline |
| **-5% Off** | \$95.00 | \$35.00 | 36.8% | -12.5% | **+14.3% volume** |
| **-10% Off** | \$90.00 | \$30.00 | 33.3% | -25.0% | **+33.3% volume** |
| **-15% Off** | \$85.00 | \$25.00 | 29.4% | -37.5% | **+60.0% volume** |
| **-20% Off** | \$80.00 | \$20.00 | 25.0% | -50.0% | **+100.0% (2× volume)** |
| **-25% Off** | \$75.00 | \$15.00 | 20.0% | -62.5% | **+166.7% volume** |

Before running seasonal promotions, model exact markdown prices with our [Percent Off Calculator](/en/calculators/percent-off-calculator) and verify your fixed-cost cushion in our [Break-Even Calculator](/en/calculators/break-even-calculator).

---

## 3. E-Commerce & SaaS Unit Economics: Gross vs. Contribution vs. Net Margin

A healthy `70%+` gross margin can still lose money once payment processing, fulfillment, paid ads, and fixed overhead hit the P&L. Consider a direct-to-consumer store selling **500 units/month at `\$50.00` net**:

* **Product COGS (`\$14.00`):** Gross Profit = **`\$36.00/unit`** (**`72.00%` Gross Margin**).
* **Payment/Platform Fee (`2.9%` = `\$1.45`) + Shipping/Pack (`\$6.55`):** Pre-Ad Contribution = **`\$28.00/unit`** (`56.00%`).
  * **Max Allowable CPA:** **`\$28.00`** (spending above `\$28` per order loses cash on every sale).
  * **Break-Even ROAS:** `\$50.00 / \$28.00` = **`1.79×`**.
* **Paid Ad Spend (`\$12.00/unit`):** Post-Ad Contribution Profit = **`\$16.00/unit`** (**`32.00%` Contribution Margin**), or `\$8,000/month`.
* **Fixed Monthly Overhead (`\$3,500` OpEx):**
  * **Break-Even Volume:** `ceil(\$3,500 / \$16.00)` = **`219` units/month** (`\$10,950` revenue).
  * **Monthly Net Operating Profit:** `\$8,000 − \$3,500` = **`\$4,500.00`** (**`18.00%` Net Margin**).

---

## 4. Margin ↔ Markup Quick Conversion Reference

| Gross Margin % | Equivalent Markup % | Pricing Multiplier | Example (`\$25.00` Cost → Net Price) |
| :--- | ---: | ---: | ---: |
| **20.0%** | 25.00% | 1.25× | \$31.25 |
| **30.0%** | 42.86% | 1.43× | \$35.71 |
| **40.0%** | 66.67% | 1.67× | \$41.67 |
| **50.0% (Keystone)** | 100.00% | 2.00× | \$50.00 |
| **60.0%** | 150.00% | 2.50× | \$62.50 |
| **65.0%** | 185.71% | 2.86× | \$71.43 |
| **75.0%** | 300.00% | 4.00× | \$100.00 |
| **80.0% (SaaS)** | 400.00% | 5.00× | \$125.00 |

---

## Related Business & Financial Calculators

- **Pricing, Tax & Sales:** [VAT Calculator](/en/calculators/vat-calculator) · [Sales Tax Calculator](/en/calculators/sales-tax-calculator) · [Percent Off Calculator](/en/calculators/percent-off-calculator) · [Percentage Calculator](/en/calculators/percentage-calculator) · [Break-Even Calculator](/en/calculators/break-even-calculator) · [Commission Calculator](/en/calculators/commission-calculator) · [Currency Calculator](/en/calculators/currency-calculator)
- **Business Finance & Returns:** [Business Loan Calculator](/en/calculators/business-loan-calculator) · [ROI Calculator](/en/calculators/roi-calculator) · [IRR Calculator](/en/calculators/irr-calculator) · [CAGR Calculator](/en/calculators/cagr-calculator) · [Depreciation Calculator](/en/calculators/depreciation-calculator) · [Budget Calculator](/en/calculators/budget-calculator) · [Inflation Calculator](/en/calculators/inflation-calculator)
- **Payroll, Rates & Growth:** [Income Tax Calculator](/en/calculators/income-tax-calculator) · [Salary Calculator](/en/calculators/salary-calculator) · [Hourly to Salary Calculator](/en/calculators/hourly-to-salary-calculator) · [Biweekly Salary Calculator](/en/calculators/biweekly-salary-calculator) · [Interest Rate Calculator](/en/calculators/interest-rate-calculator) · [Interest Calculator](/en/calculators/interest-calculator) · [Investment Calculator](/en/calculators/investment-calculator) · [Future Value Calculator](/en/calculators/future-value-calculator)
