---
title: "Estate Tax Calculator"
description: "Calculate 2026 US Federal (15M/30M portability) & State estate taxes, annual 19k/38k gifting shields, plus Germany ErbStG, France CGI, and Spain ISD taxes."
metaTitle: "Estate Tax Calculator 2026 — 15M Cap & Gifting"
metaDescription: "Free 2026 Estate Tax Calculator: IRS Rev. Proc. 2025-32 15M/30M federal exemption, state estate tax, 19k/38k gifting shield, plus DE/FR/ES inheritance tax."
metaKeywords: "estate tax calculator 2026, 2026 federal estate tax exemption 15 million, irs rev proc 2025-32, 2026 annual gift exclusion 19000, state estate tax oregon ny, inheritance tax calculator"
faqs:
  - question: "What is the official 2026 US Federal Estate Tax exemption and top tax rate?"
    answer: "Under 2026 federal tax law and IRS Revenue Procedure 2025-32, the federal estate and gift tax basic exclusion amount is USD 15,000,000 per individual—or USD 30,000,000 for a married couple utilizing spousal portability (DSUE). Taxable estates exceeding the exemption face a 40% top federal estate tax rate."
  - question: "How much estate tax is owed on an USD 18,000,000 estate in 2026?"
    answer: "On an USD 18,000,000 gross estate with USD 400,000 in debts, USD 100,000 in probate/funeral costs, and USD 500,000 in charitable bequests, the net taxable estate is USD 17,000,000. For a single filer with the USD 15,000,000 2026 exemption, the USD 2,000,000 excess triggers USD 800,000 in federal estate tax (4.44% effective rate), leaving USD 16,200,000 net to heirs. A married couple with USD 30,000,000 portability owes USD 0."
  - question: "What is the 2026 annual gift tax exclusion and how much estate tax can it save?"
    answer: "For 2026, the IRS annual gift tax exclusion is USD 19,000 per recipient per year (USD 38,000 per recipient for married couples electing gift-splitting) without touching your USD 15,000,000 lifetime exemption. Gifting USD 19,000 annually to 4 heirs over 10 years moves USD 760,000 tax-free and cuts federal estate tax on an USD 18M estate from USD 800,000 to USD 496,000—saving USD 304,000."
  - question: "Which US states impose separate state estate taxes with much lower exemptions in 2026?"
    answer: "Twelve US states plus Washington, D.C. levy separate state estate taxes—often far below the USD 15M federal cap. Notable exemptions include Oregon (USD 1,000,000), Massachusetts (USD 2,000,000), Washington (USD 3,000,000), Illinois (USD 4,000,000), and New York (USD 7,160,000 with an estate tax cliff above 105% of the threshold). State estate taxes are deductible from the federal taxable estate under IRC Section 2058."
  - question: "How does spousal portability work for married couples?"
    answer: "Portability allows a surviving spouse to elect on a timely filed IRS Form 706 to carry over any Deceased Spousal Unused Exclusion (DSUE), effectively doubling a couple's combined 2026 federal exemption to USD 30,000,000—in addition to the unlimited marital deduction for assets passing outright to a US-citizen spouse."
  - question: "How do European inheritance taxes compare to the US federal estate tax?"
    answer: "Unlike the US federal tax levied on the estate as a whole, Germany, France, and Spain tax each heir individually with much lower allowances: Germany grants 500,000 EUR to spouses and 400,000 EUR to children every 10 years (7%–30% Class I); France exempts spouses 100% (Loi TEPA) and grants 100,000 EUR per child every 15 years (5%–45%); Spain uses a 7.65%–34% state scale often reduced by 99% regional reliefs in Madrid and Andalucía."
  - question: "What deductions reduce my gross estate before calculating estate tax?"
    answer: "Under IRC Sections 2053–2058, your gross estate is reduced by valid mortgages and personal debts, funeral and estate administration/probate expenses, qualified charitable bequests (unlimited deduction), transfers to a US-citizen spouse (unlimited marital deduction), and state death taxes."
  - question: "What is the step-up in cost basis for inherited investments and real estate?"
    answer: "Under IRC Section 1014, appreciated assets such as stocks or real estate transferred at death generally receive a step-up in tax basis to fair market value on the date of death—erasing decades of unrealized capital gains tax for heirs, whereas lifetime gifts carry over the donor's original cost basis."
---

Whether you are protecting a multi-million-dollar US family legacy or estimating an inheritance in Europe, **2026** brings a pivotal reset in estate taxation. Under **IRS Revenue Procedure 2025-32** and current federal law, the **2026 US Federal Estate Tax Exemption** stands at **`$15,000,000` per individual (`$30,000,000` married portability)**—avoiding the old TCJA sunset—while the **2026 Annual Gift Exclusion** stands at **`$19,000` per recipient (`$38,000` married)**.

Our **2026 Estate Tax Calculator** integrates three deterministic planning engines—**2026 US Federal & State Estate Tax**, **European Inheritance Tax (Germany `ErbStG`, France `CGI`, Spain `ISD`)**, and **Multi-Year Annual Gifting Tax Shield**—with an exact 100%-partition SVG donut chart and RFC-4180 CSV export.

---

## Official 2026 US Federal, State & European Thresholds

| Jurisdiction (2026) | Statutory Exemption / Allowance | Top Marginal Rate | Key Planning Lever |
| :--- | :---: | :---: | :--- |
| **US Federal (Single / Married)** | **`$15,000,000` / `$30,000,000`** | `40%` | `$19,000` (`$38,000`) annual gift exclusion + DSUE portability |
| **US State Examples (OR / MA / WA / NY)** | `$1M` / `$2M` / `$3M` / `$7.16M` | `16%`–`20%` | Deductible from federal base under IRC § 2058 |
| **Germany (`§ 16/19 ErbStG`)** | `500.000 €` Spouse / `400.000 €` Child | `30%` (Class I) / `50%` (III) | Allowances renew every **10 years** via lifetime gifts |
| **France (`Art. 777/779 CGI`)** | `100%` Exempt Spouse / `100 000 €` Child | `45%` (Child) / `60%` (Other) | Allowances renew every **15 years** via *donations* |
| **Spain (`Ley 29/1987 ISD`)** | `15.956,87 €` state base + Regional | `34%` state base | Up to **`99%` regional relief** (Madrid, Andalucía) for Group I/II |

Audit your total asset base before modeling estate taxes using our [Net Worth Calculator](/calculators/net-worth-calculator), [Real Estate Calculator](/calculators/real-estate-calculator), [Rental Property Calculator](/calculators/rental-property-calculator), and [Cap Rate Calculator](/calculators/cap-rate-calculator).

---

## The 2026 US Federal & IRC § 2058 Deduction Formula

Let `G` be total gross estate, `D` deductible debts, probate/funeral expenses, and charitable bequests, `T_{\text{state}}` any state estate tax, `E_{2026}` the applicable federal exemption (`$15M` or `$30M`), and `P_{\text{gifts}}` prior lifetime taxable gifts. Federal estate tax `T_{\text{fed}}` and exact net inheritance `N_{\text{heirs}}` are:

$$
E_{\text{rem}} = \max(0, E_{2026} - P_{\text{gifts}}), \qquad T_{\text{fed}} = 0.40 \cdot \max\!\bigl(0, (G - D - T_{\text{state}}) - E_{\text{rem}}\bigr)
$$

Verify your income and filing brackets alongside legacy transfers with our [Income Tax Calculator](/calculators/income-tax-calculator), [Marriage Tax Calculator](/calculators/marriage-tax-calculator), and [Zakat Calculator](/calculators/zakat-calculator).

---

## Worked 2026 Benchmarks: US `$18M` Estate, State Impact & Gifting Shield

Consider a single individual with an **`$18,000,000` gross estate** (`$4.5M` real estate, `$8.5M` investments, `$2.0M` cash/retirement, `$3.0M` business) and **`$1,000,000` in deductions** (`$400k` debt, `$100k` probate, `$500k` charitable bequest → **`$17,000,000` net taxable estate**):

| 2026 Estate Planning Scenario | State Estate Tax | Federal Estate Tax (`40%`) | Total Tax Due | Net Passed to Heirs |
| :--- | :---: | :---: | :---: | :---: |
| **Single — Federal Only (`$15M` Cap)** | `$0` | **`$800,000`** | `$800,000` (`4.44%`) | **`$16,200,000`** |
| **Married Portability (`$30M` Cap)** | `$0` | **`$0`** | **`$0`** (`0.00%`) | **`$17,000,000`** |
| **Single — Oregon Domicile (`$1M` Cap)** | **`$2,222,500`** | `$0` *(§ 2058 deduction!)* | `$2,222,500` | `$14,777,500` |
| **Single + 10-Yr Gifting (`4` heirs × `$19k`)** | `$0` | **`$496,000`** | **`$496,000`** (`-$304,000`!) | **`$16,504,000`** *(incl. gifts)* |

Notice how **IRC § 2058** operates in high-tax states like Oregon: paying `$2,222,500` in state estate tax drops the federal taxable base to `$14,777,500` (below `$15M`), wiping out the `$800,000` federal bill—yet still leaving `$1,422,500` more tax than living in a no-estate-tax state. Meanwhile, systematic annual gifting (`$76,000/year` across `4` heirs for `10` years = `$760,000` tax-free) cuts federal estate tax by **`$304,000`** with zero Form 709 lifetime exemption used.

Project long-term retirement drawdowns, Roth conversions, and generational compounding with our [Retirement Calculator](/calculators/retirement-calculator), [401(k) Calculator](/calculators/401k-calculator), [Roth IRA Calculator](/calculators/roth-ira-calculator), [RMD Calculator](/calculators/rmd-calculator), [Social Security Calculator](/calculators/social-security-calculator), [Annuity Calculator](/calculators/annuity-calculator), [Annuity Payout Calculator](/calculators/annuity-payout-calculator), [Investment Calculator](/calculators/investment-calculator), [Compound Interest Calculator](/calculators/compound-interest-calculator), [Mutual Fund Calculator](/calculators/mutual-fund-calculator), [Dividend Reinvestment Calculator](/calculators/dividend-reinvestment-calculator), [S&P 500 Calculator](/calculators/s-and-p-500-calculator), [Bond Calculator](/calculators/bond-calculator), [Future Value Calculator](/calculators/future-value-calculator), and [Inflation Calculator](/calculators/inflation-calculator).

---

## Frequently Asked Questions

### What is the official 2026 US Federal Estate Tax exemption and top tax rate?
Under **IRS Revenue Procedure 2025-32**, the 2026 federal exemption is **`$15,000,000`** per person (**`$30,000,000`** married with portability), and the top federal rate above the cap is **`40%`**.

### How much estate tax is owed on an USD 18,000,000 estate in 2026?
With `$1,000,000` in debts, probate, and charitable deductions (`$17,000,000` net taxable), a single filer owes **`$800,000`** federal tax (`4.44%` effective rate) and passes **`$16,200,000`** to heirs; a married couple with `$30,000,000` portability owes **`$0`**.

### What is the 2026 annual gift tax exclusion and how much estate tax can it save?
In 2026 you can gift **`$19,000`** per recipient (`$38,000` married gift-splitting) annually tax-free. Gifting to `4` heirs for `10` years shifts `$760,000` out of an `$18M` estate and saves **`$304,000`** in `40%` estate tax.

### Which US states impose separate state estate taxes with much lower exemptions in 2026?
Twelve states plus D.C. tax estates below `$15M`, including **Oregon (`$1M`)**, **Massachusetts (`$2M`)**, **Washington (`$3M`)**, **Illinois (`$4M`)**, and **New York (`$7.16M` cliff)**.

### How does spousal portability work for married couples?
Filing Form 706 after the first spouse's death transfers their unused exemption (DSUE) to the surviving spouse, protecting up to **`$30,000,000`** combined in 2026.

### How do European inheritance taxes compare to the US federal estate tax?
Germany (`500.000 €` spouse / `400.000 €` child), France (`0%` spouse / `100 000 €` child), and Spain (`7.65%–34%` minus regional *bonificaciones*) tax each heir's individual share at much lower thresholds.

### What deductions reduce my gross estate before calculating estate tax?
Mortgages, debts, funeral and administration expenses, unlimited charitable bequests, unlimited US-citizen marital transfers, and state estate taxes (§ 2058).

### What is the step-up in cost basis for inherited investments and real estate?
Under IRC § 1014, assets inherited at death reset their cost basis to fair market value on the date of death, wiping out prior unrealized capital gains tax for heirs.
