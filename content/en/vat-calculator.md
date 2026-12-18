---
title: "VAT Calculator"
description: "Free UK, EU & Global VAT Calculator (2026). Add VAT to net prices, extract VAT using the reverse formula, find net from VAT, or build mixed-rate invoices."
metaTitle: "VAT & Reverse VAT Calculator (2026) — Add or Remove"
metaDescription: "Free UK, EU & Global VAT Calculator (2026). Add or remove 20% VAT, calculate net from VAT, build mixed-rate invoices & check 35 country VAT rates."
metaKeywords: "vat calculator, reverse vat calculator, vat removal calculator, add vat, remove 20% vat, uk vat calculator, eu vat rates 2026, italian vat calculator, multi rate vat invoice"
faqs:
  - question: "How do I add 20% VAT to a net price?"
    answer: "Multiply the net (pre-tax) price by 1.20. For example, £100 net × 1.20 = £120 gross, where £20 is the 20% VAT amount. For any custom rate r%, multiply by (1 + r / 100)."
  - question: "How do I remove (reverse-calculate) 20% VAT from a gross price?"
    answer: "Divide the gross (VAT-inclusive) price by 1.20—never subtract 20% directly. For example, £120 ÷ 1.20 = £100 net, so the VAT is £20 (exactly 1/6, or 16.67% of the gross price). Subtracting 20% from £120 gives £96, which understates net revenue by £4."
  - question: "How do I find the Net and Gross price if I only know the VAT amount?"
    answer: "Divide the VAT amount by the decimal VAT rate (r / 100) to recover the Net price, then add the VAT to get Gross. For example, if 20% VAT on a receipt equals £40, Net = £40 ÷ 0.20 = £200 and Gross = £240. Use our 'From VAT Amount' mode to compute this instantly."
  - question: "What are the current 2025/2026 standard VAT rates across the UK and EU?"
    answer: "Key 2025/2026 standard rates include UK 20%, Germany 19%, France 20%, Spain 21%, Italy 22%, Netherlands 21%, Ireland 23%, Portugal 23%, Poland 23%, Belgium 21%, Austria 20%, Switzerland 8.1%, Hungary 27%, Sweden 25%, Denmark 25%, Finland 25.5% (since Sept 2024), Estonia 24% (since July 2025), Slovakia 23% (since Jan 2025), and Romania 21% (since Aug 2025)."
  - question: "How do trade discounts affect VAT on an invoice?"
    answer: "Under HMRC and EU VAT Directive rules, trade discounts are deducted from the net price BEFORE VAT is calculated. For example, £100 net with a 10% trade discount becomes £90 net, and 20% VAT is charged on £90 (£18 VAT, £108 gross)—not on the pre-discount £100."
  - question: "How does a mixed-rate VAT invoice work?"
    answer: "When a single invoice includes standard-rated (e.g., 20% UK / 19% DE), reduced-rate (5% UK / 7% DE), and zero-rated (0%) goods, VAT must be calculated separately per line and summarized by tax rate band for VAT returns (such as HMRC MTD or EU CA3/UStVA filings). Use our Multi-Line VAT Invoice tab to generate grouped totals and export CSV."
  - question: "Can tourists still reclaim VAT at airports in London or the EU?"
    answer: "Non-EU tourists can still reclaim VAT on physical goods exported from European Union countries (such as France, Italy, Spain, and Germany) via Customs-validated Tax-Free forms. However, Great Britain abolished its airport VAT Retail Export Scheme on 1 January 2021—tourists flying out of London cannot claim airport VAT refunds unless goods are shipped directly overseas by the retailer."
  - question: "What is the difference between VAT and US Sales Tax?"
    answer: "US Sales Tax is collected once at final retail checkout and added on top of shelf prices. Value-Added Tax (VAT) is collected at every supply-chain stage, with VAT-registered businesses reclaiming input VAT paid to suppliers so the end consumer bears the tax—usually built directly into advertised retail prices."
---

## Complete Guide to VAT & Reverse VAT Calculations (2025/2026)

Value-Added Tax (**VAT** / **GST** / **IVA** / **TVA** / **MwSt**) is used in more than 170 countries—including the United Kingdom, all 27 European Union member states, Switzerland, Australia, Canada, Japan, and Latin America. Unlike US retail sales tax, VAT is embedded directly into advertised gross prices, making **reverse VAT extraction** and **mixed-rate invoice grouping** essential skills for businesses, accountants, freelancers, and shoppers.

Our **VAT & Reverse VAT Calculator** supports **3 calculation modes** (`Add VAT`, `Remove VAT`, and `From VAT Amount`), **35 verified 2025/2026 country rate presets**, **pre-VAT trade discounts**, and a **Multi-Line Mixed-Rate VAT Invoice Builder** with Excel-ready CSV export.

---

### Core VAT Formulas (Forward, Reverse & From-VAT)

| Calculation Goal | Exact Mathematical Formula | Example at 20% UK VAT |
| :--- | :--- | :--- |
| **Add VAT (Net → Gross)** | $\text{Gross} = \text{Net} \times \left(1 + \frac{r}{100}\right)$ | $£100 \times 1.20 = £120$ (`£20` VAT) |
| **Remove VAT (Gross → Net)** | $\text{Net} = \frac{\text{Gross}}{1 + r/100}$ | $£120 \div 1.20 = £100$ (`£20` VAT = $\frac{1}{6}$ of gross) |
| **Find Net from VAT Amount** | $\text{Net} = \frac{\text{VAT}}{r/100}, \quad \text{Gross} = \text{Net} + \text{VAT}$ | $£40 \div 0.20 = £200$ Net (`£240` Gross) |

> **Avoid the Reverse-VAT Subtraction Trap:** Removing `20%` VAT from a `£600` gross invoice is **NOT** `£600 - 20% = £480`. Because the `20%` tax was originally applied to the smaller net base (`£500`), dividing by `1.20` recovers the exact `£500` net price and `£100` VAT—preventing a `£20` accounting error.

---

### Verified 2025/2026 UK, European & Global Standard VAT / GST Rates

| Country | Tax Name | Standard Rate | Reduced / Super-Reduced Rates | Recent 2024–2025 Updates |
| :--- | :---: | :---: | :--- | :--- |
| **United Kingdom** | VAT | **20%** | 5%, 0% | Standard 20%; HMRC MTD digital filing |
| **Germany** | MwSt | **19%** | 7%, 0% | 7% on food, books & print |
| **France** | TVA | **20%** | 10%, 5.5%, 2.1% | 4-tier EU VAT system |
| **Spain** | IVA | **21%** | 10%, 4% | 4% super-reduced essentials |
| **Italy** | IVA | **22%** | 10%, 5%, 4% | Standard 22% (popular B2B/import rate) |
| **Netherlands** | BTW / VAT | **21%** | 9%, 0% | 9% reduced food/books |
| **Ireland** | VAT | **23%** | 13.5%, 9%, 4.8% | 13.5% hospitality/construction |
| **Switzerland** | MwSt | **8.1%** | 3.8%, 2.6% | Raised from 7.7% → 8.1% (Jan 2024) |
| **Finland** | ALV / VAT | **25.5%** | 14%, 10% | Raised from 24% → 25.5% (Sept 2024) |
| **Estonia** | KM / VAT | **24%** | 9%, 0% | Raised from 22% → 24% (July 2025) |
| **Slovakia** | DPH / VAT | **23%** | 19%, 5% | Raised from 20% → 23% (Jan 2025) |
| **Romania** | TVA / VAT | **21%** | 11%, 0% | Raised from 19% → 21% (Aug 2025) |
| **Hungary** | ÁFA / VAT | **27%** | 18%, 5% | Highest standard VAT rate in the EU |
| **Australia / Singapore** | GST | **10% / 9%** | 0% | Singapore raised to 9% (Jan 2024) |

---

### Mixed-Rate Invoicing, Pre-VAT Discounts & Tourist VAT Refunds

1. **Trade Discounts Before Tax:** Under UK HMRC and EU VAT Directive Article 79, unconditional trade discounts reduce the taxable net base *before* VAT is calculated. Use the **Quantity & Pre-VAT Discount** toggle above to compute exact discounted invoices.
2. **Mixed-Rate Invoicing:** Switch to the **Multi-Line VAT Invoice** tab to mix standard, reduced, and zero-rated line items, verify your effective blended VAT rate, and export a rate-grouped CSV spreadsheet ready for bookkeeping or VAT returns.
3. **EU vs. UK Tourist Tax-Free Shopping:** Non-EU visitors purchasing physical goods in **EU member states** (France, Italy, Spain, Germany, etc.) can still obtain Customs-stamped VAT refunds at departure airports (minus operator handling fees). Note that **Great Britain ended airport tourist VAT refunds on 1 January 2021**—only items shipped directly overseas by the retailer qualify for zero-rating in GB.

### Related Tax, Pricing & Commerce Calculators

Need US sales tax, retail profit margins, or currency conversions? Pair this tool with our [Sales Tax Calculator](/en/calculators/sales-tax-calculator), [Profit Margin Calculator](/en/calculators/margin-calculator), [Percent Off Discount Calculator](/en/calculators/percent-off-calculator), [Currency Converter](/en/calculators/currency-calculator), or [Percentage Calculator](/en/calculators/percentage-calculator).
