---
metaTitle: "Marriage Tax Calculator 2026: Penalty or Bonus?"
metaDescription: "Free 2026 Marriage Tax Calculator: compare Single vs. Married Jointly & Separately across US IRS 2026, Spain IRPF, France Quotient Familial & Germany Splitting."
faqs:
  - question: "What causes a US marriage tax penalty in 2026?"
    answer: "Under IRS 2026 rules, marriage penalties strike primarily high-earning dual-income couples where joint thresholds are less than double the Single thresholds. On two equal 420,000 USD incomes (840,000 USD combined, 24,500 USD 401(k) each, itemized deductions with a 10,000 USD SALT cap, 40,000 USD investment income, and 5 percent state tax), combined Single tax is 257,818.50 USD versus 263,734.50 USD Married Filing Jointly—a 5,916.00 USD annual penalty driven by the compressed 37 percent bracket, the shared SALT cap (4,290 USD), and the 250,000 USD vs. 400,000 USD Additional Medicare and NIIT surtax thresholds (1,350 USD)."
  - question: "When does getting married create a large US marriage tax bonus?"
    answer: "Marriage bonuses occur whenever one spouse earns significantly more than the other, pulling upper-bracket wages down into the lower-earning spouse's unused tax brackets and doubling the standard deduction. For a 180,000 USD / 20,000 USD US couple (1 child, 12,000 USD pre-tax, 4.5 percent state tax), combined Single tax is 34,455.00 USD versus 28,711.00 USD Married Filing Jointly—creating a 5,744.00 USD annual bonus (478.67 USD per month)."
  - question: "How does Married Filing Separately (MFS) compare to Married Filing Jointly (MFJ)?"
    answer: "Married Filing Separately almost never beats Joint filing for standard households because MFS forfeits key credits and halves bracket widths. In our 180,000 USD / 20,000 USD family profile, MFS owes 34,950.00 USD versus 28,711.00 USD under MFJ—making MFJ 6,239.00 USD cheaper. MFS is mainly useful for income-driven student loan repayment (IDR), medical-expense AGI hurdles, or liability separation."
  - question: "Why do equal-earning dual-income couples in Spain pay more under Declaración Conjunta?"
    answer: "Spain's IRPF does not double tax brackets or double the 5,550 EUR personal allowance on a joint return; instead it adds a single 3,400 EUR joint reduction while stacking both salaries onto one progressive scale. For a Spanish couple earning 45,000 EUR and 35,000 EUR (1 child), Individual filing owes 14,347.68 EUR versus 19,278.20 EUR jointly—making Individual filing 4,930.52 EUR cheaper."
  - question: "Can modest-income couples face a marriage penalty in France under the 2026 Décote?"
    answer: "Yes. France's 2026 single décote ceiling is 889 EUR per person (1,778 EUR combined for two unmarried partners), whereas a married or PACS couple receives a single 1,470 EUR joint décote—a 308 EUR gap. Two partners earning 20,556 EUR each pay 459.94 EUR combined as singles versus 767.94 EUR jointly, creating an exact 308.00 EUR décote marriage penalty. Asymmetric couples (65,000 EUR and 18,000 EUR), however, gain a 1,974.52 EUR Quotient Familial bonus."
  - question: "How much does Germany's § 32a EStG Ehegattensplitting save asymmetric couples in 2026?"
    answer: "Germany's Ehegattensplitting averages both partners' taxable incomes, applies the progressive 2026 § 32a EStG schedule (12,348 EUR Grundfreibetrag) to half the total, and doubles the result. For a 95,000 EUR / 25,000 EUR couple (no church tax), combined Single tax is 23,401.41 EUR versus 20,299.08 EUR jointly—delivering a 3,102.33 EUR annual splitting bonus (2,922.94 EUR income tax plus 179.39 EUR Soli savings)."
  - question: "Which German tax class combination avoids year-end Nachzahlung: IV/IV, III/V, or IV+Faktor?"
    answer: "On our 95,000 EUR / 25,000 EUR German couple (true joint tax 20,299.08 EUR), Class IV/IV over-withholds 23,401.41 EUR (yielding a 3,102.33 EUR refund), Class III/V under-withholds 18,609.85 EUR (triggering a 1,689.23 EUR year-end bill), while Class IV+Faktor (factor 0.8741) withholds exactly 20,299.08 EUR (1,691.59 EUR/month) for a zero-surprise tax return."
  - question: "How can high-earning US couples legally reduce a 2026 marriage penalty?"
    answer: "Maximizing pre-tax 401(k) deferrals (24,500 USD per spouse in 2026), HSA accounts, and defined-benefit contributions directly lowers joint AGI below the 37 percent bracket, 250,000 USD NIIT/Medicare surtax thresholds, and state brackets. In our 840,000 USD dual-earner profile, every extra 10,000 USD sheltered pre-tax trims combined federal and state taxes by 4,200.00 USD."
---

# Marriage Tax Calculator (2026): US Penalty vs. Bonus, Spain IRPF, France Quotient Familial & Germany Ehegattensplitting

Does getting married lower your tax bill or trigger a surprise surcharge? The answer depends on two forces: **income asymmetry** between partners and **how your country's tax code scales brackets, deductions, and surtaxes** for married households. While a single-earner household routinely unlocks thousands in annual tax savings, two equal high-earners in the United States—or even two modest-income partners in France or dual earners in Spain—can face steep penalties if they choose the wrong filing status or fail to shelter pre-tax income.

This 2026 Marriage Tax Calculator models four statutory national tax systems in one pure-TypeScript engine: **US IRS 2026** (Rev. Proc. 2025-32 brackets, SALT cap penalty, 0.9% Additional Medicare & 3.8% NIIT surtaxes, Child Tax Credit, and state tax), **Spain 2026 IRPF** (Individual vs. Conjunta with the 3,400 EUR reduction), **France 2026 Barème Progressif** (2-part Quotient Familial, exact 889 EUR vs. 1,470 EUR Décote, and individualized PAS withholding rates), and **Germany 2026 § 32a EStG** (Ehegattensplitting, Soli, Kirchensteuer, and IV/IV vs. III/V vs. IV+Faktor withholding). Cross-check individual brackets anytime inside our [Income Tax Calculator](/en/calculators/income-tax-calculator) and [Take-Home Pay Calculator](/en/calculators/take-home-pay-calculator).

## Core Marriage Tax Differential Formula

Across every country and filing regime, the exact annual marriage penalty (positive) or marriage bonus (negative) equals the joint household tax bill minus the sum of what both partners would owe filing as unmarried single taxpayers:

$$\Delta T_{\text{marriage}} = T_{\text{joint}}(Y_1 + Y_2) - \bigl(T_{\text{single}}(Y_1) + T_{\text{single}}(Y_2)\bigr)$$

Here, **T_joint** is total household income tax plus applicable surtaxes and local taxes under joint assessment, while **T_single(Y_1)** and **T_single(Y_2)** represent each partner's standalone tax liability. When **Delta T_marriage < 0**, marriage delivers a **Tax Bonus**; when **Delta T_marriage > 0**, marriage imposes a **Tax Penalty** (prompting an immediate check against Married Filing Separately or Individual filing). To prepare accurate gross-wage inputs before comparing filing statuses, use our [Salary Calculator](/en/calculators/salary-calculator), [Biweekly Salary Calculator](/en/calculators/biweekly-salary-calculator), [Hourly to Salary Calculator](/en/calculators/hourly-to-salary-calculator), and [Salary to Hourly Calculator](/en/calculators/salary-to-hourly-calculator).

## Audited 2026 Multi-Country Marriage Tax Benchmarks

The table below reports audited 2026 figures directly from our statutory tax engine across all six real-world household profiles:

| Audited 2026 Profile | Partner 1 / Partner 2 | Combined Single Tax | Married Joint Tax | Separate / Ind. Tax | Marriage Impact (`Joint - Single`) | Optimal Filing & Key Driver |
| :--- | :--- | ---: | ---: | ---: | :--- | :--- |
| **US High Dual-Earner** (24.5k 401k ea, 10k SALT cap, 40k inv, 5% state) | 420k / 420k USD | 257,818.50 USD | 263,734.50 USD | 263,734.50 USD | **+5,916.00 USD Penalty** (+493/mo) | **MFJ** · SALT cap (**4,290**) + Surtax (**1,350**) |
| **US Single-Earner Family** (12k 401k, 1 child, std, 4.5% state) | 180k / 20k USD | 34,455.00 USD | **28,711.00 USD** | 34,950.00 USD | **-5,744.00 USD Bonus** (-479/mo) | **MFJ** beats MFS by **6,239.00 USD** |
| **Spain Dual IRPF** (1.5k pre-tax ea, 1 child, SS incl.) | 45k / 35k EUR | **14,347.68 EUR** | 19,278.20 EUR | **14,347.68 EUR** | **+4,930.52 EUR Penalty** (+411/mo) | **Individual** saves **4,930.52 EUR** |
| **France Asymmetric Couple** (0 children, 10% abattement) | 65k / 18k EUR | 10,715.48 EUR | **8,740.96 EUR** | 10,715.48 EUR | **-1,974.52 EUR Bonus** (-165/mo) | **Joint** · PAS: **14.94% / 0.00%** indiv. |
| **France Modest Décote Pair** (Equal wages, 0 children) | 20,556 / 20,556 EUR | **459.94 EUR** | 767.94 EUR | **459.94 EUR** | **+308.00 EUR Penalty** (+26/mo) | **Unmarried** · 2×889 vs 1,470 Décote |
| **Germany § 32a Splitting** (0% church, SS incl.) | 95k / 25k EUR | 23,401.41 EUR | **20,299.08 EUR** | 23,401.41 EUR | **-3,102.33 EUR Bonus** (-259/mo) | **Joint** · Class **IV+Faktor (0.8741)** = 0 due |

Examine how starkly national law reshapes identical household choices. In the **US High Dual-Earner** profile, both partners pay 30.69% effective tax as singles, but marrying lifts effective tax to **31.40%** and marginal tax from 40.9% to **42.9%**, adding **5,916.00 USD** per year—of which **4,290 USD** stems purely from sharing a single 10,000 USD SALT cap and **1,350 USD** from compressed 250,000 USD NIIT/Additional Medicare surtax thresholds. By contrast, our **US Single-Earner Family** drops from 17.23% to **14.36%** effective tax—pocketing a **5,744.00 USD** annual marriage bonus!

## Income Split Curve & Withholding Strategy (US, FR PAS & DE Steuerklassen)

At constant total household income, the **income split ratio** (100%/0% down to 50%/50%) dictates whether you capture a bonus or trigger a penalty:

- **Maximum Bonus at 100%/0% or 80%/20%:** Moving high-bracket earnings into a partner's unused lower brackets produces the steepest savings across US MFJ, France's 2-part Quotient Familial (**-1,974.52 EUR** on 65k/18k), and Germany's Ehegattensplitting (**-3,102.33 EUR** on 95k/25k, including **179.39 EUR** Soli relief).
- **French Individualized PAS Fairness:** In our 65k/18k French household, using the common PAS rate (**11.70%**) forces the lower earner to subsidize taxes; electing **Taux Individualisé** sets withholding to **14.94% (728.41 EUR/mo)** for Partner 1 and **0.00%** for Partner 2 while keeping total annual tax identical.
- **German Tax-Class Cash Flow:** While annual § 32a tax is identical (**20,299.08 EUR**), Class **IV/IV** over-withholds **3,102.33 EUR** (refund next year), **III/V** under-withholds by **1,689.23 EUR** (mandatory return + tax bill), and **IV+Faktor (0.8741)** matches monthly withholding to **1,691.59 EUR/mo** with **0 EUR** surprise due.

If either partner receives variable shifts or sales payouts that skew your split ratio during the year, incorporate those inflows using the [Overtime Pay Calculator](/en/calculators/overtime-pay-calculator) and [Commission Calculator](/en/calculators/commission-calculator).

## Turning Marriage Tax Insights into Long-Term Household Wealth

Whether marriage hands you a 5,744 USD bonus or challenges you to offset a 5,916 USD penalty, coordinate tax strategy directly with your savings and housing roadmap:

1. **Pre-Tax Retirement Shields:** In our 840k US dual-earner scenario, every additional 10,000 USD contributed pre-tax slashes taxes by **4,200.00 USD** (and **2,650.00 USD** in the 200k US family). Model dual-spouse compounding in the [401(k) Growth Calculator](/en/calculators/401k-growth-calculator), [Roth IRA Calculator](/en/calculators/roth-ira-calculator), [Retirement Calculator](/en/calculators/retirement-calculator), and [Early Retirement FIRE Calculator](/en/calculators/early-retirement-fire-calculator).
2. **Joint Cash Flow & Liquidity:** Redirect tax bonuses—or reserve funds for a III/V Nachzahlung—inside your [Budget Calculator](/en/calculators/budget-calculator), [Savings Calculator](/en/calculators/savings-calculator), [High-Yield Savings Calculator](/en/calculators/high-yield-savings-calculator), and [Investment Calculator](/en/calculators/investment-calculator), adjusting long-term goals with the [Inflation Calculator](/en/calculators/inflation-calculator).
3. **Combined Homebuying & Net Worth:** Merging two incomes reshapes mortgage underwriting; run combined ratios across our [House Affordability Calculator](/en/calculators/house-affordability-calculator), [Debt-to-Income Ratio Calculator](/en/calculators/debt-to-income-ratio-calculator), [Mortgage Calculator](/en/calculators/mortgage-calculator), [Net Worth Calculator](/en/calculators/net-worth-calculator), and [Finance Calculator](/en/calculators/finance-calculator).

## Frequently Asked Questions

### What causes a US marriage tax penalty in 2026?

Under IRS 2026 rules, marriage penalties strike primarily high-earning dual-income couples where joint thresholds are less than double the Single thresholds. On two equal 420,000 USD incomes (840,000 USD combined, 24,500 USD 401(k) each, itemized deductions with a 10,000 USD SALT cap, 40,000 USD investment income, and 5 percent state tax), combined Single tax is 257,818.50 USD versus 263,734.50 USD Married Filing Jointly—a 5,916.00 USD annual penalty driven by the compressed 37 percent bracket, the shared SALT cap (4,290 USD), and the 250,000 USD vs. 400,000 USD Additional Medicare and NIIT surtax thresholds (1,350 USD).

### When does getting married create a large US marriage tax bonus?

Marriage bonuses occur whenever one spouse earns significantly more than the other, pulling upper-bracket wages down into the lower-earning spouse's unused tax brackets and doubling the standard deduction. For a 180,000 USD / 20,000 USD US couple (1 child, 12,000 USD pre-tax, 4.5 percent state tax), combined Single tax is 34,455.00 USD versus 28,711.00 USD Married Filing Jointly—creating a 5,744.00 USD annual bonus (478.67 USD per month).

### How does Married Filing Separately (MFS) compare to Married Filing Jointly (MFJ)?

Married Filing Separately almost never beats Joint filing for standard households because MFS forfeits key credits and halves bracket widths. In our 180,000 USD / 20,000 USD family profile, MFS owes 34,950.00 USD versus 28,711.00 USD under MFJ—making MFJ 6,239.00 USD cheaper. MFS is mainly useful for income-driven student loan repayment (IDR), medical-expense AGI hurdles, or liability separation.

### Why do equal-earning dual-income couples in Spain pay more under Declaración Conjunta?

Spain's IRPF does not double tax brackets or double the 5,550 EUR personal allowance on a joint return; instead it adds a single 3,400 EUR joint reduction while stacking both salaries onto one progressive scale. For a Spanish couple earning 45,000 EUR and 35,000 EUR (1 child), Individual filing owes 14,347.68 EUR versus 19,278.20 EUR jointly—making Individual filing 4,930.52 EUR cheaper.

### Can modest-income couples face a marriage penalty in France under the 2026 Décote?

Yes. France's 2026 single décote ceiling is 889 EUR per person (1,778 EUR combined for two unmarried partners), whereas a married or PACS couple receives a single 1,470 EUR joint décote—a 308 EUR gap. Two partners earning 20,556 EUR each pay 459.94 EUR combined as singles versus 767.94 EUR jointly, creating an exact 308.00 EUR décote marriage penalty. Asymmetric couples (65,000 EUR and 18,000 EUR), however, gain a 1,974.52 EUR Quotient Familial bonus.

### How much does Germany's § 32a EStG Ehegattensplitting save asymmetric couples in 2026?

Germany's Ehegattensplitting averages both partners' taxable incomes, applies the progressive 2026 § 32a EStG schedule (12,348 EUR Grundfreibetrag) to half the total, and doubles the result. For a 95,000 EUR / 25,000 EUR couple (no church tax), combined Single tax is 23,401.41 EUR versus 20,299.08 EUR jointly—delivering a 3,102.33 EUR annual splitting bonus (2,922.94 EUR income tax plus 179.39 EUR Soli savings).

### Which German tax class combination avoids year-end Nachzahlung: IV/IV, III/V, or IV+Faktor?

On our 95,000 EUR / 25,000 EUR German couple (true joint tax 20,299.08 EUR), Class IV/IV over-withholds 23,401.41 EUR (yielding a 3,102.33 EUR refund), Class III/V under-withholds 18,609.85 EUR (triggering a 1,689.23 EUR year-end bill), while Class IV+Faktor (factor 0.8741) withholds exactly 20,299.08 EUR (1,691.59 EUR/month) for a zero-surprise tax return.

### How can high-earning US couples legally reduce a 2026 marriage penalty?

Maximizing pre-tax 401(k) deferrals (24,500 USD per spouse in 2026), HSA accounts, and defined-benefit contributions directly lowers joint AGI below the 37 percent bracket, 250,000 USD NIIT/Medicare surtax thresholds, and state brackets. In our 840,000 USD dual-earner profile, every extra 10,000 USD sheltered pre-tax trims combined federal and state taxes by 4,200.00 USD.
