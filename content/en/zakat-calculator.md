---
title: "Zakat Calculator"
description: "Calculate annual Islamic Zakat al-Maal (2.5% lunar / 2.5775% solar) across 14 currencies with Gold & Silver Nisab, 24K–14K gold purity, 25% long-term stock proxy, and Agricultural Ushur."
metaTitle: "Zakat Calculator 2026 — Gold & Silver Nisab"
metaDescription: "2026 Zakat Calculator: compute 2.5% lunar or 2.5775% solar Zakat on cash, 24K–14K gold jewelry, silver, stocks/ETFs, crypto, business inventory & Ushur + CSV."
faqs:
  - question: "What is the Nisab threshold for Gold and Silver in 2026?"
    answer: "Classical/AAOIFI standards define Nisab as 85 grams of pure 24K gold or 595 grams of pure 999 silver, while Hanafi/tola standards use 87.48 grams of gold (7.5 tolas) or 612.36 grams of silver (52.5 tolas). At 2026 reference spot prices (`$117`/g gold, `$1.37`/g silver), Classical Gold Nisab is `$9,945` (`$10,235.16` Hanafi) and Silver Nisab is `$815.15` (`$838.93` Hanafi)."
  - question: "Should I use the Gold Nisab or Silver Nisab threshold?"
    answer: "Because silver prices have lagged gold historically, Silver Nisab (`~$815`) is much lower than Gold Nisab (`~$9,945`). Hanafi scholars and major charities like Islamic Relief often recommend Silver Nisab as a precaution that benefits more people in need, whereas many Western Fiqh councils recommend Gold Nisab as a truer measure of surplus wealth."
  - question: "How do I calculate Zakat on 22K, 21K, 18K, or 14K gold jewelry?"
    answer: "Zakat applies strictly to the pure 24K gold content, never alloy weight or gemstones. Multiply gross weight by purity (`22K = 91.67%`, `21K = 87.5%`, `18K = 75%`, `14K = 58.33%`): 40 grams of 22K gold equals 36.67 grams of pure 24K gold (`$4,290` at `$117`/g). Hanafi Fiqh includes personal jewelry, while Shafi'i, Maliki, and Hanbali schools generally exempt moderate personal-wear jewelry."
  - question: "Why is the solar Gregorian Zakat rate 2.5775% instead of 2.5%?"
    answer: "The canonical Zakat al-Maal rate is 1/40th (2.5%) per Islamic lunar year (Hawl, 354.36 days). If you calculate Zakat once every Gregorian solar year (365.25 days), multiplying by `365.25 / 354.36` yields 2.5775% to account for the extra 11 days."
  - question: "How is Zakat calculated on long-term stocks, index ETFs, and 401(k) accounts?"
    answer: "Active trading stocks and crypto are zakatable at 100% of market value. For long-term passive ETFs and accessible retirement accounts (like a 401(k) or IRA), AAOIFI and many contemporary scholars allow paying 2.5% on the underlying zakatable corporate assets—commonly approximated using a 25% proxy (`0.625%` of total value)."
  - question: "Can I deduct my entire 30-year mortgage principal from my Zakat?"
    answer: "No. Under AAOIFI Shariah Standard No. 35 and majority contemporary scholarship, you deduct only immediate unpaid bills, taxes due, and short-term debt installments due within the current cycle—not the full multi-decade mortgage balance."
  - question: "What is the correct Agricultural Ushur rate on crops?"
    answer: "Agricultural Zakat (Ushur) is calculated separately at harvest time—not at 2.5%. Crops watered naturally by rain or springs are subject to 10%, artificially irrigated crops (pumps/wells) to 5%, and mixed irrigation to 7.5%."
  - question: "Who are the eight eligible recipients (Asnaf) of Zakat?"
    answer: "Surah At-Tawbah (9:60) specifies eight categories: the poor (Al-Fuqara), the needy (Al-Masakin), Zakat administrators, those whose hearts are reconciled, freeing captives, those burdened by debt (Al-Gharimin), in the cause of Allah, and stranded travelers (Ibn as-Sabil)."
---

**Zakat al-Maal** is the third pillar of Islam—a mandatory annual charitable obligation (1/40th, or **2.5%** per lunar year) on surplus wealth held above the **Nisab** threshold for one complete Islamic lunar year (**Hawl**). Accurate calculation requires converting mixed-karat gold jewelry into pure `24K` weight, separating active trading from long-term index funds, deducting only immediate short-term liabilities, and applying up-to-date local bullion spot rates.

Our **2026 Zakat Calculator** supports **14 global currencies** with auto-scaled editable spot prices, toggles between **Gold & Silver Nisab**, **Classical (`85g / 595g`) vs. Hanafi (`87.48g / 612.36g`)** weights, **Lunar (`2.5%`) vs. Solar (`2.5775%`)** calendar rates, multi-karat gold purity (`24K–14K`), and canonical **Agricultural Ushur (`10% / 5% / 7.5%`)** alongside an **8 Asnaf** distribution planner. Track your overall personal balance sheet with our [Net Worth Calculator](/calculators/net-worth-calculator) and [Savings Calculator](/calculators/savings-calculator).

## Zakat Formula, Karat Purity & Lunar vs. Solar Standards

Once your net zakatable assets `W_net` equal or exceed the active Nisab threshold for one full lunar year (*Hawl*), annual wealth Zakat is computed as:

$$
W_{\text{net}} = \left(C + P_{\text{Au}} \sum_{k} g_k \frac{k}{24} + P_{\text{Ag}} g_{\text{Ag}} + I_{\text{active}} + p_{\text{LT}} I_{\text{LT}} + B\right) - D_{\text{short}}, \qquad Z = r_{\text{cal}} \cdot W_{\text{net}}
$$

- **Gold Karat Equivalence (`g_k × k/24`):** Pure `24K` gold is `100%`, `22K` (`916`) is `91.67%`, `21K` (`875`) is `87.50%`, `18K` (`750`) is `75.00%`, and `14K` (`585`) is `58.33%`. Gemstones and non-gold settings are excluded.
- **Nisab Weight Standards:** **Classical / AAOIFI** uses `85g` pure gold or `595g` pure silver; **Hanafi / Tola** (used by Islamic Relief and NZF) uses `87.48g` gold (`7.5` tolas) or `612.36g` silver (`52.5` tolas).
- **Calendar Rate (`r_cal`):** **`2.50%`** (`0.025`) for a 354-day lunar year (*Hawl*), or **`2.5775%`** (`0.025775`) if reconciled annually on a fixed 365-day Gregorian date.
- **Exempt Personal Essentials:** Your primary home, daily vehicle, furniture, clothing, and work tools are `0%` exempt; for rental properties, include only saved net rental profits remaining on your Zakat anniversary (estimate net cash flows in our [Rental Property Calculator](/calculators/rental-property-calculator)).

## Worked 2026 Example: US Household with 22K Gold & Long-Term ETFs

Assume a US household calculates Zakat in 2026 using editable spot rates of **`$117.00`/g** for `24K` gold and **`$1.37`/g** for `999` silver under the Classical `85g` Gold Nisab (**`$9,945.00`**):

1. **Cash & Strong Receivables:** `$18,500` in checking/savings + `$1,500` recoverable loan owed to you = **`$20,000.00`**.
2. **22K Gold Jewelry (`40g` Gross):** `40g × (22 / 24) = 36.67g` pure `24K` gold × `$117.00`/g = **`$4,290.00`**.
3. **Investments & Crypto:** `$8,000` active trading stocks/crypto (`100%`) + `$40,000` long-term ETF/401(k) portfolio at the scholarly `25%` zakatable-assets proxy (`$10,000`) = **`$18,000.00`** (track long-term portfolios in our [401(k) Calculator](/calculators/401k-calculator) and [S&P 500 Calculator](/calculators/s-and-p-500-calculator)).
4. **Gross Wealth Minus Short-Term Liabilities:** Gross zakatable assets total **`$42,290.00`**. Subtracting `$2,000` immediate bills and `$1,000` taxes due (`$3,000` total) leaves **`$39,290.00`** in net zakatable wealth—well above the `$9,945.00` Gold Nisab.
5. **Annual Zakat Due:** At the **2.5% lunar rate**, Zakat payable equals **`$982.25`** (`$81.85`/month if setting aside monthly), or **`$1,012.70`** under the **2.5775% solar rate**.

## 2026 Regional Zakat & Nisab Reference Benchmarks

| Profile (2026 Spot Defaults) | Active Nisab (`85g/595g` or Hanafi) | Pure Gold Equiv. | Net Zakatable Wealth | Lunar Zakat (2.5%) | Solar Zakat (2.5775%) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **US Family (`$117`/g Gold)** | `$9,945.00` (Gold 85g) | 36.67g (`40g` 22K) | `$39,290.00` | **`$982.25`** | `$1,012.70` |
| **DE Family (`110 €`/g Gold)** | `9,350.00 €` (Gold 85g) | 45.00g (`60g` 18K) | `27,000.00 €` | **`675.00 €`** | `695.92 €` |
| **EU Family (`110 €`/g Gold)** | `9,350.00 €` (Gold 85g) | 30.00g (`40g` 18K) | `25,500.00 €` | **`637.50 €`** | `657.26 €` |
| **UK Hanafi (`£1.07`/g Silver)** | `£655.23` (Silver 612.36g) | 45.83g (`50g` 22K) | `£22,123.67` | **`£553.09`** | `£570.24` |

**Agricultural Ushur Benchmark:** On a **`$10,000`** gross harvest, natural rain-fed crops owe **`$1,000.00`** (`10%`), while artificially irrigated crops owe **`$500.00`** (`5%`).

## Practical Fiqh Notes & Disclaimer

- **Convert Foreign Bank Balances & Currencies:** If you hold savings across USD, EUR, GBP, SAR, PKR, or INR accounts, convert balances at the spot rate on your Zakat anniversary using our [Currency Calculator](/calculators/currency-calculator).
- **Purify Conventional Interest Separately:** Conventional bank interest is not zakatable wealth; scholars advise disposing of unlawful interest completely to charity without counting it toward your 2.5% Zakat obligation.
- **Educational Disclaimer:** Precious metal defaults are editable 2026 estimates—replace them with your local bullion dealer's live spot price on your Zakat date. For complex trusts, business partnerships, or school-specific rulings, consult a qualified Islamic scholar.

## Frequently Asked Questions

### What is the Nisab threshold for Gold and Silver in 2026?
Classical/AAOIFI standards define Nisab as 85 grams of pure 24K gold or 595 grams of pure 999 silver, while Hanafi/tola standards use 87.48 grams of gold (7.5 tolas) or 612.36 grams of silver (52.5 tolas). At 2026 reference spot prices (`$117`/g gold, `$1.37`/g silver), Classical Gold Nisab is `$9,945` (`$10,235.16` Hanafi) and Silver Nisab is `$815.15` (`$838.93` Hanafi).

### Should I use the Gold Nisab or Silver Nisab threshold?
Because silver prices have lagged gold historically, Silver Nisab (`~$815`) is much lower than Gold Nisab (`~$9,945`). Hanafi scholars and major charities like Islamic Relief often recommend Silver Nisab as a precaution that benefits more people in need, whereas many Western Fiqh councils recommend Gold Nisab as a truer measure of surplus wealth.

### How do I calculate Zakat on 22K, 21K, 18K, or 14K gold jewelry?
Zakat applies strictly to the pure 24K gold content, never alloy weight or gemstones. Multiply gross weight by purity (`22K = 91.67%`, `21K = 87.5%`, `18K = 75%`, `14K = 58.33%`): 40 grams of 22K gold equals 36.67 grams of pure 24K gold (`$4,290` at `$117`/g). Hanafi Fiqh includes personal jewelry, while Shafi'i, Maliki, and Hanbali schools generally exempt moderate personal-wear jewelry.

### Why is the solar Gregorian Zakat rate 2.5775% instead of 2.5%?
The canonical Zakat al-Maal rate is 1/40th (2.5%) per Islamic lunar year (Hawl, 354.36 days). If you calculate Zakat once every Gregorian solar year (365.25 days), multiplying by `365.25 / 354.36` yields 2.5775% to account for the extra 11 days.

### How is Zakat calculated on long-term stocks, index ETFs, and 401(k) accounts?
Active trading stocks and crypto are zakatable at 100% of market value. For long-term passive ETFs and accessible retirement accounts (like a 401(k) or IRA), AAOIFI and many contemporary scholars allow paying 2.5% on the underlying zakatable corporate assets—commonly approximated using a 25% proxy (`0.625%` of total value).

### Can I deduct my entire 30-year mortgage principal from my Zakat?
No. Under AAOIFI Shariah Standard No. 35 and majority contemporary scholarship, you deduct only immediate unpaid bills, taxes due, and short-term debt installments due within the current cycle—not the full multi-decade mortgage balance.

### What is the correct Agricultural Ushur rate on crops?
Agricultural Zakat (Ushur) is calculated separately at harvest time—not at 2.5%. Crops watered naturally by rain or springs are subject to 10%, artificially irrigated crops (pumps/wells) to 5%, and mixed irrigation to 7.5%.

### Who are the eight eligible recipients (Asnaf) of Zakat?
Surah At-Tawbah (9:60) specifies eight categories: the poor (Al-Fuqara), the needy (Al-Masakin), Zakat administrators, those whose hearts are reconciled, freeing captives, those burdened by debt (Al-Gharimin), in the cause of Allah, and stranded travelers (Ibn as-Sabil).

## Related Wealth, Savings, Investment & Tax Calculators

Organize your assets, investments, currencies, and household finances with our verified sibling calculators:

- **Personal Wealth & Savings:** [Net Worth Calculator](/calculators/net-worth-calculator), [Savings Calculator](/calculators/savings-calculator), [High-Yield Savings Calculator](/calculators/high-yield-savings-calculator), [Certificate of Deposit Calculator](/calculators/certificate-of-deposit-calculator), [Budget Calculator](/calculators/budget-calculator), and [Currency Calculator](/calculators/currency-calculator).
- **Investments & Retirement Portfolios:** [Investment Calculator](/calculators/investment-calculator), [S&P 500 Calculator](/calculators/s-and-p-500-calculator), [Compound Interest Calculator](/calculators/compound-interest-calculator), [Dividend Reinvestment Calculator](/calculators/dividend-reinvestment-calculator), [Mutual Fund Calculator](/calculators/mutual-fund-calculator), [Bond Calculator](/calculators/bond-calculator), [Retirement Calculator](/calculators/retirement-calculator), [401(k) Calculator](/calculators/401k-calculator), and [Roth IRA Calculator](/calculators/roth-ira-calculator).
- **Property, Income, Taxes & Debt:** [Real Estate Calculator](/calculators/real-estate-calculator), [Rental Property Calculator](/calculators/rental-property-calculator), [Income Tax Calculator](/calculators/income-tax-calculator), [Salary Calculator](/calculators/salary-calculator), [Inflation Calculator](/calculators/inflation-calculator), [Debt Consolidation Calculator](/calculators/debt-consolidation-calculator), and [Loan Calculator](/calculators/loan-calculator).
