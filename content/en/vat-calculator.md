---
metaTitle: "VAT Calculator 2026: Add, Reverse & Invoice VAT"
metaDescription: "Free 2026 UK, EU & Global VAT Calculator: add or reverse-extract VAT, fix the gross subtraction trap, build mixed-rate invoices, and calculate B2B VAT returns."
faqs:
  - question: "How do you add 20 percent VAT to a net price in 2026?"
    answer: "Multiply the net price by 1.20 (or 1 + r/100 for any VAT rate r). On a GBP 1,000.00 net invoice at 20 percent UK VAT, multiplying by 1.20 adds GBP 200.00 VAT for a GBP 1,200.00 gross total."
  - question: "How do you remove VAT from a gross price without falling into the subtraction trap?"
    answer: "Divide the gross price by (1 + r/100) rather than multiplying by (1 - r/100). To extract 20 percent VAT from GBP 1,000.00 gross, divide by 1.20 to get GBP 833.33 net and GBP 166.67 VAT (16.67 percent of gross). Naively subtracting 20 percent gives GBP 800.00—an accounting error of GBP 33.33."
  - question: "How do you calculate the original net price when you only know the VAT amount?"
    answer: "Divide the VAT amount by the decimal rate (r / 100) to find the net price, then add the VAT to obtain gross. When 20 percent VAT equals GBP 200.00, dividing 200 by 0.20 recovers GBP 1,000.00 net and GBP 1,200.00 gross."
  - question: "What are the updated standard VAT rates across major economies in 2026?"
    answer: "Standard 2026 VAT and GST rates include Hungary 27 percent, Finland 25.5 percent (raised from 24 percent), Sweden/Denmark/Norway 25 percent, Estonia 24 percent, Ireland/Poland/Portugal/Slovakia 23 percent, Italy 22 percent, Spain/Netherlands/Belgium/Romania 21 percent, UK/France/Austria 20 percent, Germany 19 percent, Australia 10 percent, and Switzerland 8.1 percent."
  - question: "How does a pre-VAT trade discount work under HMRC and EU VAT Directive rules?"
    answer: "Commercial trade discounts reduce the taxable base before VAT is applied. If you discount a GBP 1,000.00 net quote by 10 percent to GBP 900.00, 20 percent VAT is calculated on GBP 900.00 (GBP 180.00 VAT, GBP 1,080.00 gross), never on the undiscounted list price."
  - question: "How do mixed-rate VAT invoices compute an effective blended VAT rate?"
    answer: "Each line item is taxed at its statutory rate (standard, reduced, or zero-rated) and grouped by rate for tax-return filing. On a UK invoice with GBP 500 at 20 percent (GBP 100 VAT), GBP 120 at 5 percent (GBP 6 VAT), and GBP 80 at 0 percent, total net is GBP 700.00, total VAT is GBP 106.00, gross is GBP 806.00, and the blended rate is 15.14 percent."
  - question: "How do businesses calculate Net VAT Payable vs. VAT Refund Due on a B2B VAT return?"
    answer: "Subtract deductible Input VAT paid on business expenses from Output VAT collected on taxable sales. On GBP 50,000 net sales (GBP 10,000 Output VAT) minus GBP 22,000 net purchases (GBP 4,400 Input VAT) at 20 percent, Net VAT Payable is GBP 5,600. If Input VAT exceeds Output VAT, the difference is a VAT Refund Due."
  - question: "What is the B2B EU Reverse Charge mechanism and how does it improve cash flow?"
    answer: "Under cross-border B2B reverse charge, the supplier issues a 0 percent VAT invoice and the business buyer self-accounts for both Output and Input VAT simultaneously on its return. Buying EUR 10,000 of cross-border B2B services under reverse charge saves EUR 2,000 in upfront VAT cash float at 20 percent."
---

# VAT Calculator 2026: Add VAT, Reverse Extraction, Mixed Invoices & B2B Returns

Value Added Tax (VAT)—known as **IVA** in Spain and Latin America, **TVA** in France and Belgium, **MwSt / USt** in Germany, Austria, and Switzerland, and **GST** in Australia, Canada, and Singapore—is an indirect consumption tax levied at every stage of production across 170+ countries. Unlike US retail taxes modeled in our [Sales Tax Calculator](/calculators/sales-tax-calculator), VAT is built into European shelf prices and reclaimed across B2B supply chains.

Pair this 2026 calculator with our [Margin Calculator](/calculators/margin-calculator), [Percent Off Calculator](/calculators/percent-off-calculator), and [Percentage Calculator](/calculators/percentage-calculator) to price goods accurately, eliminate reverse-extraction errors, and forecast quarterly tax remittances.

## The Reverse-VAT Extraction & B2B Net Payable Formula

To add VAT at rate `r` percent, multiply Net by `(1 + r/100)`. To **extract VAT from a gross VAT-inclusive total** without overstating the tax, always divide by the multiplier—and for B2B tax returns, remit only Output VAT collected minus deductible Input VAT paid:

$$\text{Net} = \frac{\text{Gross}}{1 + r/100}, \qquad \text{VAT}_{\text{included}} = \text{Gross} \times \frac{r}{100 + r}, \qquad \text{VAT}_{\text{payable}} = \text{VAT}_{\text{output}} - \text{VAT}_{\text{input}}$$

## 2026 Global VAT & Reverse-Extraction Proof Table (Per `1,000` Gross)

Observe how much error occurs when someone mistakenly subtracts `r%` directly from a `1,000.00` tax-inclusive receipt instead of dividing by `(1 + r/100)`:

| Jurisdiction (2026 Standard Rate) | Standard Rate | Multiplier | True Net (`1,000` Gross) | True VAT (`r/(100+r)`) | VAT Share of Gross | Naive Subtraction Error |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Switzerland (MwSt)** | 8.1% | 1.081 | 925.07 | 74.93 | 7.49% | **6.07** |
| **Australia (GST)** | 10.0% | 1.100 | 909.09 | 90.91 | 9.09% | **9.09** |
| **Germany (MwSt)** | 19.0% | 1.190 | 840.34 | 159.66 | 15.97% | **30.34** |
| **United Kingdom (VAT)** | 20.0% | 1.200 | 833.33 | 166.67 | 16.67% | **33.33** |
| **France (TVA)** | 20.0% | 1.200 | 833.33 | 166.67 | 16.67% | **33.33** |
| **Spain / Netherlands (IVA/VAT)** | 21.0% | 1.210 | 826.45 | 173.55 | 17.36% | **36.45** |
| **Finland (VAT 2026)** | 25.5% | 1.255 | 796.81 | 203.19 | 20.32% | **51.81** |

At Finland's `25.5%` rate, subtracting `25.5%` from `EUR 1,000` overstates reclaimable VAT by `EUR 51.81` per thousand—an error guaranteed to trigger an audit adjustment during VAT inspection.

## B2B VAT Return & Mixed-Rate Invoice Examples (2026 Engine Verified)

| B2B Scenario (Net Sales `50,000` · Purchases `22,000`) | VAT Rate | Output VAT | Input VAT | Net VAT Payable / Refund | Reverse-Charge Float Saved (`10k`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **United Kingdom / France Standard Return** | 20% | 10,000.00 | -4,400.00 | **5,600.00 Payable** | 2,000.00 |
| **Germany Umsatzsteuer-Voranmeldung** | 19% | 9,500.00 | -4,180.00 | **5,320.00 Payable** | 1,900.00 |
| **Spain Modelo 303 Quarterly Return** | 21% | 10,500.00 | -4,620.00 | **5,880.00 Payable** | 2,100.00 |
| **Startup CapEx Quarter (Sales `15k`, Purchases `25k`)** | 20% | 3,000.00 | -5,000.00 | **2,000.00 Refund Due** | 0.00 |

Notice the mathematical symmetry of Value Added Tax: `50,000` sales minus `22,000` purchases equals `28,000` of economic **value added**, and `28,000 x 20% = 5,600.00`—identical to Output VAT minus Input VAT.

## Connecting VAT to Commercial Pricing, Cash Flow & Taxes

- **Pricing, Discounts & Profitability:** Verify that VAT-inclusive retail prices preserve target gross margins using our [Break-Even Calculator](/calculators/break-even-calculator), [ROI Calculator](/calculators/roi-calculator), [Commission Calculator](/calculators/commission-calculator), and [Tip Calculator](/calculators/tip-calculator).
- **Multi-Currency, Assets & Financing:** Convert cross-border invoices with our [Currency Calculator](/calculators/currency-calculator), finance working capital via our [Business Loan Calculator](/calculators/business-loan-calculator) and [Lease Calculator](/calculators/lease-calculator), and schedule capital write-offs in our [Depreciation Calculator](/calculators/depreciation-calculator).
- **Tax Reserves & Treasury Management:** Ring-fence Output VAT collected in an interest-bearing business reserve modeled in our [Savings Calculator](/calculators/savings-calculator), [CD Calculator](/calculators/cd-calculator), [Compound Interest Calculator](/calculators/compound-interest-calculator), and [Budget Calculator](/calculators/budget-calculator), while tracking corporate/personal taxes and purchasing power through our [Income Tax Calculator](/calculators/income-tax-calculator), [Salary Calculator](/calculators/salary-calculator), [Salary to Hourly Calculator](/calculators/salary-to-hourly-calculator), [Take-Home Pay Calculator](/calculators/take-home-pay-calculator), [Inflation Calculator](/calculators/inflation-calculator), and [Net Worth Calculator](/calculators/net-worth-calculator).

## Frequently Asked Questions

### How do you add 20 percent VAT to a net price in 2026?

Multiply the net price by `1.20` (or `1 + r/100` for any VAT rate `r`). On a `GBP 1,000.00` net invoice at `20%` UK VAT, multiplying by `1.20` adds `GBP 200.00` VAT for a `GBP 1,200.00` gross total.

### How do you remove VAT from a gross price without falling into the subtraction trap?

Divide the gross price by `(1 + r/100)` rather than multiplying by `(1 - r/100)`. To extract `20%` VAT from `GBP 1,000.00` gross, divide by `1.20` to get `GBP 833.33` net and `GBP 166.67` VAT (`16.67%` of gross). Naively subtracting `20%` gives `GBP 800.00`—an accounting error of `GBP 33.33`.

### How do you calculate the original net price when you only know the VAT amount?

Divide the VAT amount by the decimal rate (`r / 100`) to find the net price, then add the VAT to obtain gross. When `20%` VAT equals `GBP 200.00`, dividing `200` by `0.20` recovers `GBP 1,000.00` net and `GBP 1,200.00` gross.

### What are the updated standard VAT rates across major economies in 2026?

Standard 2026 VAT and GST rates include Hungary `27%`, Finland `25.5%` (raised from `24%`), Sweden/Denmark/Norway `25%`, Estonia `24%`, Ireland/Poland/Portugal/Slovakia `23%`, Italy `22%`, Spain/Netherlands/Belgium/Romania `21%`, UK/France/Austria `20%`, Germany `19%`, Australia `10%`, and Switzerland `8.1%`.

### How does a pre-VAT trade discount work under HMRC and EU VAT Directive rules?

Commercial trade discounts reduce the taxable base before VAT is applied. If you discount a `GBP 1,000.00` net quote by `10%` to `GBP 900.00`, `20%` VAT is calculated on `GBP 900.00` (`GBP 180.00` VAT, `GBP 1,080.00` gross), never on the undiscounted list price.

### How do mixed-rate VAT invoices compute an effective blended VAT rate?

Each line item is taxed at its statutory rate (standard, reduced, or zero-rated) and grouped by rate for tax-return filing. On a UK invoice with `GBP 500` at `20%` (`GBP 100` VAT), `GBP 120` at `5%` (`GBP 6` VAT), and `GBP 80` at `0%`, total net is `GBP 700.00`, total VAT is `GBP 106.00`, gross is `GBP 806.00`, and the blended rate is `15.14%`.

### How do businesses calculate Net VAT Payable vs. VAT Refund Due on a B2B VAT return?

Subtract deductible Input VAT paid on business expenses from Output VAT collected on taxable sales. On `GBP 50,000` net sales (`GBP 10,000` Output VAT) minus `GBP 22,000` net purchases (`GBP 4,400` Input VAT) at `20%`, Net VAT Payable is `GBP 5,600`. If Input VAT exceeds Output VAT, the difference is a VAT Refund Due.

### What is the B2B EU Reverse Charge mechanism and how does it improve cash flow?

Under cross-border B2B reverse charge, the supplier issues a `0%` VAT invoice and the business buyer self-accounts for both Output and Input VAT simultaneously on its return. Buying `EUR 10,000` of cross-border B2B services under reverse charge saves `EUR 2,000` in upfront VAT cash float at `20%`.
