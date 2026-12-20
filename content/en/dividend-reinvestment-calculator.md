---
title: "Dividend Reinvestment (DRIP) Calculator"
metaTitle: "Dividend Reinvestment (DRIP) Calculator (2026)"
description: "Project how automatic dividend reinvestment compounds share count, annual passive income, Yield on Cost, and total equity wealth over multi-year holding periods."
metaDescription: "Free 2026 DRIP calculator: model share snowball, dividend growth (DGR), Yield on Cost, qualified tax drag, and DRIP vs. cash payouts across 1–50 years."
metaKeywords: "dividend reinvestment calculator, drip calculator, dividend snowball calculator, yield on cost calculator, qualified dividend tax 2026, schd vym drip"
faqs:
  - question: "Do I still owe federal taxes on reinvested DRIP dividends in a taxable brokerage account?"
    answer: "Yes. The IRS taxes dividends in the calendar year they are paid—even if your broker automatically converts every penny into new fractional shares without cash ever hitting your bank account. Each reinvested payout establishes its own new tax lot and cost basis, which prevents double taxation when you eventually sell those shares."
  - question: "What makes a dividend 'qualified' versus 'ordinary' under IRS holding-period rules?"
    answer: "To earn lower 2026 qualified dividend tax rates (0%, 15%, or 20%), payouts must come from a U.S. corporation or qualifying foreign company, and you must hold the shares unhedged for more than 60 days during the 121-day window surrounding the ex-dividend date. REIT distributions, bond ETF interest, and many covered-call option ETFs generally pay ordinary dividends taxed at higher marginal income brackets."
  - question: "Why is a 3% dividend-growth ETF often superior to an 8% high-yield stock for DRIP?"
    answer: "Ultra-high yields above 7% or 8% frequently signal stagnating earnings, shrinking share prices, or unsustainable payout ratios headed for a dividend cut. By contrast, a 3% dividend-growth ETF that raises payouts 7% to 9% annually while appreciating in share price compounds both total portfolio value and future income far more reliably over 15 to 25 years."
  - question: "How does automatic DRIP handle fractional shares and cost-basis tracking?"
    answer: "Modern commission-free U.S. brokerages purchase exact fractional shares (often to three or four decimal places) on the dividend payment date so zero cash sits idle. Your brokerage automatically records each quarterly reinvestment as a distinct tax lot on Form 1099-B, making it easy to select specific high-cost lots when harvesting losses or rebalancing later."
  - question: "When does it make sense to turn off DRIP and collect dividends in cash?"
    answer: "Switching off automatic reinvestment makes practical sense once you enter retirement and want payouts to fund monthly living expenses directly, or when a single dividend stock has grown into an oversized concentration in your portfolio. Collecting dividends as cash also lets you rebalance into undervalued asset classes without triggering capital gains taxes from selling appreciated shares."
  - question: "What is Yield on Cost (YoC) and how does it differ from current dividend yield?"
    answer: "Current dividend yield divides today's annual dividend per share by today's market share price. Yield on Cost divides your total current annual dividend income by your cumulative out-of-pocket contributions. Because DRIP multiplies your share count while companies raise per-share payouts, a 3.1% starting ETF can reach 10%+ Yield on Cost within 15 years."
  - question: "How much wealth does dividend tax drag cost in a taxable account vs. a Roth IRA?"
    answer: "At a 15% qualified dividend tax rate, only 85% of each payout buys new shares during every compounding cycle. On a $25,000 quality dividend-growth portfolio with $300 monthly additions over 15 years, a 15% tax drag reduces ending portfolio value by nearly $13,000 ($197,225 taxable vs. $210,216 in a tax-free Roth IRA) and trims annual dividend income by over $530 per year."
  - question: "Does quarterly vs. monthly dividend payout frequency make a large difference?"
    answer: "More frequent payouts slightly accelerate compounding because each dividend buys income-producing shares earlier in the year. Moving from annual to quarterly payouts adds a modest compounding tailwind, while the much bigger drivers of 15- to 30-year DRIP wealth remain dividend growth rate (DGR), price appreciation, recurring contributions, and minimizing annual tax drag."
---

## How the Dividend Snowball Compounds Two Ways at Once

Automatic dividend reinvestment—known as a **DRIP** (Dividend Reinvestment Plan)—turns corporate cash distributions into a self-reinforcing ownership loop. Instead of sweeping quarterly payouts into a low-interest settlement fund, your brokerage immediately buys additional shares (and fractional shares) of the same stock or ETF on payment day. Those newly purchased shares generate their own dividends on the next ex-dividend date, buying even more shares automatically.

What separates dividend-growth equities from fixed-rate bank accounts is a **dual compounding engine**. First, your **share count grows** every quarter without adding fresh money from your paycheck. Second, profitable companies raise their **dividend per share** alongside earnings growth. Together, rising per-share payouts across an expanding share count push your **yield on cost**—annual dividend income divided by your original purchase price—well past your starting yield.

## The Share-Snowball Equation Behind Period-by-Period DRIP

Rather than collapsing dividend reinvestment into a generic savings-account formula, our DRIP engine tracks **exact share count**, **growing dividend per share (`DPS`)**, **growing share price (`P`)**, **periodic contributions (`A`)**, and **dividend tax withholding (`τ`)** on every scheduled payout date `m`:

```text
P_m         = P_0 × (1 + g_p)^(m / 12)
DPS_m       = (P_0 × y_0) × (1 + g_d)^(m / 12)
Net_Div_m   = Shares_(m-1) × (DPS_m / f) × (1 - τ)
New_Shares  = (Net_Div_m + A_m) / P_m
Portfolio_t = Shares_t × P_t
YoC_t       = (Shares_t × DPS_t) / Total_Contributed_t
```

Key inputs for accurate 2026 DRIP modeling:

- **`P_0` & Starting Investment:** Initial capital divided by share price establishes your starting share count (`N_0`).
- **`y_0` (Starting Yield) & `g_d` (Dividend Growth Rate / DGR):** Separates today's cash yield from annual payout raises (`7.5%` DGR on quality dividend-growth ETFs vs. `1%–2%` on high-yield income funds).
- **`g_p` (Annual Share Price Growth):** Controls both capital appreciation and the future price at which reinvested dividends purchase new fractional shares.
- **`f` (Payout Frequency):** Choose Monthly (`12`), Quarterly (`4` for most U.S. stocks and ETFs like `SCHD` or `VYM`), Semi-Annually (`2`), or Annually (`1`).
- **`τ` (Dividend Tax Rate):** Models `0%` inside a Roth IRA/401(k), `15%` U.S. qualified dividend tax, or higher ordinary income brackets for REITs and covered-call ETFs.

## Worked Example: $25,000 Quality Dividend-Growth Portfolio (15 Years)

Assume an investor opens a **$25,000** dividend-growth ETF position (`$80/share` = **312.50 initial shares**) yielding **3.10%** with **7.50%** annual dividend growth, **5.50%** annual share-price appreciation, **$300/month** recurring contributions, quarterly payouts, and **15%** qualified dividend tax over **15 years** (`$79,000` total out-of-pocket cash):

**With Automatic DRIP Enabled (15% Qualified Tax):**

1. **Share Count Snowball:** Recurring monthly purchases plus 60 quarterly dividend reinvestments grow your stake to **1,104.29 shares**—including **328.83 free shares** bought purely by reinvested dividends.
2. **Year 15 Portfolio Value:** **`$197,224.60`** (a **2.50×** multiple on `$79,000` contributed out of pocket).
3. **Year 15 Annual Passive Income:** **`$8,103.32/year` gross** (**`$6,887.82/year` net**, or `$573.99/month` after 15% tax), delivering a **10.26% gross Yield on Cost** on every dollar contributed.

**Without DRIP (Collecting Net Dividends in Cash):**

Pocketing every quarterly dividend while keeping the same `$300/month` deposits leaves **775.47 shares** worth **$138,497.03** plus **$35,483.33** in cumulative after-tax cash payouts—**$173,980.36** total wealth. Turning on automatic DRIP creates **$23,244.24** in extra wealth and delivers a **+42.4% permanent income boost** (`$8,103/yr` vs. `$5,690/yr` gross) without depositing one extra penny.

**Roth IRA Tax-Free Bonus (`0%` Dividend Tax):**

Holding the exact same DRIP portfolio inside a tax-free **Roth IRA** instead of a 15%-taxed brokerage account lifts Year 15 ending value from **$197,224.60** to **$210,216.07**—saving **$12,991.46** in compounding tax drag and boosting gross annual income to **$8,637.09/year**.

## Comparing Dividend Strategies in 2026: Growth vs. High Yield

Different dividend funds generate sharply different tax bills and long-term compounding curves in 2026:

| Strategy Archetype | Representative 2026 ETF | Typical Yield | Federal Tax Profile | DRIP Compounding Trade-Off |
| :--- | :--- | :--- | :--- | :--- |
| **Broad Market Core** | VOO (0.03% ER) | 1.0% – 1.2% | Qualified (0% / 15% / 20%) | Strongest capital growth; minimal annual tax drag |
| **High-Dividend Value** | VYM (0.04% ER) | 2.2% – 2.5% | Primarily Qualified | Wide 500+ stock diversification; moderate payout raises |
| **Quality Dividend Growth** | SCHD (0.06% ER) | 3.0% – 3.1% | Qualified | Balanced current yield and steady annual dividend growth |
| **REITs & Covered-Call ETFs** | VNQ / JEPI | 4.0% – 8.0%+ | Mostly Ordinary Income | High immediate income; capped upside and heavier tax drag |

## Navigating 2026 Tax Rules and Yield-Trap Pitfalls

### Account Location Matters for Dividend Tax Drag

In taxable brokerage accounts, 2026 **qualified dividends** face federal rates of **0%** up to **$49,450** single taxable income (**$98,900** married filing jointly), **15%** up to **$545,500** single (**$613,700** joint), and **20%** above those thresholds—plus the **3.8% Net Investment Income Tax (NIIT)** once modified adjusted gross income tops $200,000 single or $250,000 joint. Ordinary payouts from REITs or option-income ETFs are taxed at top wage brackets (up to 37% plus 3.8% NIIT), making Roth or traditional IRAs far smarter homes for high-yield funds.

### Avoiding Yield Traps and Payout Cuts

Never screen stocks solely for the highest headline yield. Because yield equals `Annual Dividend ÷ Share Price`, a falling stock price artificially spikes the percentage right before management cuts the payout. For non-REIT corporations, inspect the **free-cash-flow payout ratio**—firms paying out more than 75% to 80% of free cash flow rarely survive a recession without trimming dividends.

### Watch Out for Accidental DRIP Wash Sales

Before selling a losing dividend stock in a taxable account to harvest a tax loss, switch off automatic DRIP across every account holding that ticker. An automatic dividend reinvestment within **30 days before or after** your sale triggers the IRS **wash-sale rule**, disallowing your deduction on the repurchased shares.

## Related Investment & Compounding Calculators

- [Compound Interest Calculator](/en/calculators/compound-interest-calculator) — Model daily, monthly, and annual compounding on savings and index accounts.
- [Investment Calculator](/en/calculators/investment-calculator) — Compare lump-sum vs. recurring stock portfolio returns with inflation adjustment.
- [Future Value Calculator](/en/calculators/future-value-calculator) — Solve exact time-value-of-money projections across custom rates and horizons.
- [Retirement Calculator](/en/calculators/retirement-calculator) — Estimate when your dividend portfolio and 401(k)/IRA balances cover retirement expenses.
- [Inflation Calculator](/en/calculators/inflation-calculator) — Check how rising prices erode real purchasing power vs. dividend growth rates.
