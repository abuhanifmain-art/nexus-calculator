---
slug: bond-calculator
title: "Bond Calculator (2026): Price, YTM, Duration, Convexity & YTC"
metaTitle: "Bond Calculator: Price, YTM, Duration & YTC (2026)"
metaDescription: "Free 2026 bond calculator: compute fair Clean/Dirty price, YTM & EAY, Macaulay/Modified Duration, convexity, Callable YTC/YTW, and Muni TEY."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "What is the difference between a bond's Clean Price and Dirty Price?"
    answer: "The Clean Price is the quoted market price excluding unpaid interest accrued since the last coupon date. The Dirty Price (full settlement price) equals Clean Price plus Accrued Interest, which is the actual cash amount a buyer wires at settlement. On a 1,000 USD 5% semiannual bond trading at 925.61 USD clean with 60 days elapsed in a 182.5-day coupon period, accrued interest is 8.22 USD and the Dirty Price is 933.83 USD."
  - question: "Why do bond prices fall when market interest rates rise?"
    answer: "Existing bonds pay a fixed coupon stream, so when new bonds issue at a higher Yield to Maturity (YTM), older lower-coupon issues must drop in price until their discounted cash flows match the higher prevailing yield. For a 10-year 5% corporate bond at 6% YTM (Modified Duration 7.67, Convexity 71.79), a +100 bps rate jump lowers Clean Price by 7.32%, whereas a -100 bps drop lifts Clean Price by 8.04%."
  - question: "How does Yield to Maturity (YTM) differ from Current Yield and Effective Annual Yield?"
    answer: "Current Yield divides annual coupon income by Clean Price (50 / 925.61 = 5.40%), ignoring capital gain or loss at maturity. Nominal YTM (Bond-Equivalent Yield, 6.00%) captures both coupons and the 74.39 USD pull-to-par gain. Effective Annual Yield (EAY) compounds semiannual payments annually—turning 6.00% semiannual BEY into 6.09% EAY."
  - question: "When should fixed-income investors focus on Yield to Call (YTC) and Yield to Worst (YTW)?"
    answer: "Whenever a callable bond trades above par (at a premium), the issuer has a strong economic incentive to retire the bond early at the call price. On a 10-year 5% municipal bond bought at 1,068 USD and callable in 5 years at 100% par, YTM is 4.16% but YTC falls to 3.51%—making 3.51% the true Yield to Worst (YTW)."
  - question: "What do Macaulay Duration, Modified Duration, and DV01 measure?"
    answer: "Macaulay Duration is the present-value-weighted average time in years until cash flows arrive (7.90 years on a 10-year 5% bond at 6% YTM, or exactly 10.00 years on a 10-year zero-coupon strip). Modified Duration (7.67) estimates percentage price change per 100 bps yield shift, and DV01 (0.71 USD per 1,000 USD par) measures the dollar price change per 1 basis point (0.01%) yield move."
  - question: "Why is positive convexity valuable in a bond portfolio?"
    answer: "Positive convexity means bond prices rise more when yields fall than they drop when yields rise by the same amount. On a 10-year zero-coupon Treasury strip (Convexity 100.18), a -100 bps rate rally generates a +10.29% gain while a +100 bps rate sell-off causes a smaller -9.28% decline, creating asymmetric upside during rate volatility."
  - question: "How do you calculate Municipal Bond Tax-Equivalent Yield (TEY)?"
    answer: "Tax-Equivalent Yield converts a federally tax-exempt municipal yield into the pre-tax corporate or Treasury yield required to match it after taxes: TEY = Muni Yield / (1 - Marginal Tax Rate). In the 32% US federal bracket, a 4.16% municipal YTM equals a 6.12% taxable bond yield."
  - question: "How does a zero-coupon bond differ from a coupon-paying bond?"
    answer: "A zero-coupon strip pays no periodic interest; instead, it sells at a deep discount to face value (625.35 USD per 1,000 USD par for a 10-year strip at 4.75% YTM) and delivers its entire 374.65 USD return at maturity. Because all cash flow arrives at Year 10, its Macaulay Duration equals its full 10.00-year maturity, giving it far higher interest-rate sensitivity than an equal-maturity coupon bond."
---

Fixed-income valuation determines whether a Treasury, corporate note, or municipal issue compensates you fairly for inflation, credit spread, and interest-rate risk. In 2026, shifting central-bank policy rates and wider term premiums make it essential to look past headline coupon rates and evaluate fair **Clean Price**, **Dirty Price** (including accrued interest), **Yield to Maturity (YTM)**, **Effective Annual Yield (EAY)**, **Modified Duration**, **Convexity**, **Yield to Worst (YTW)** on callable issues, and after-tax **Tax-Equivalent Yield (TEY)**.

This Bond Calculator solves both ways in real time: enter a target market YTM to compute fair intrinsic value, or enter an observed broker quote to solve exact YTM via numerical root-finding across annual, semiannual, quarterly, and monthly payment conventions.

## Core Bond Valuation Formula

A straight fixed-rate bond's intrinsic Clean Price equals the discounted present value of every future coupon payment plus the discounted redemption face value at maturity:

$$P = \sum_{t=1}^{N} \frac{C}{(1 + y/m)^t} + \frac{F}{(1 + y/m)^N}$$

Where `P` is Clean Price, `C = F × (coupon rate / m)` is the periodic coupon payment, `F` is face (par) value, `y` is nominal annual Yield to Maturity (Bond-Equivalent Yield), `m` is coupon frequency per year (`2` for US Treasuries and corporates, `1` for most Eurobonds and German Bunds), and `N = years × m` is total compounding periods.

Because fixed-income pricing is an application of discounted cash flow, it links directly to our [Present Value Calculator](/en/calculators/present-value-calculator), [Future Value Calculator](/en/calculators/future-value-calculator), and [IRR Calculator](/en/calculators/irr-calculator), where YTM is mathematically identical to the internal rate of return of holding the bond to maturity and reinvesting every coupon at the same yield.

## Verified 2026 Bond Pricing Benchmarks

The table below compiles exact outputs from our 2026 pure-TypeScript fixed-income engine across four core market archetypes—standard investment-grade corporate, deep-discount secondary note, callable premium municipal bond, and a 10-year zero-coupon strip (all per 1,000 USD par, semiannual compounding):

| Bond Profile (1,000 USD Par) | Coupon / Maturity | Clean Price | Nominal YTM (EAY) | Mod. Duration / Convexity | +100 bps / -100 bps Price Move | After-Tax YTM / TEY |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **10-Yr Corporate Discount** | 5.00% / 10 yrs | 925.61 USD | 6.00% (6.09%) | 7.67 / 71.79 | -7.32% / +8.04% | 4.59% / 7.89% (24%) |
| **5-Yr Deep Discount Note** | 5.00% / 5 yrs | 800.00 USD | 10.21% (10.47%) | 4.20 / 21.05 | -4.09% / +4.30% | 7.92% / 13.43% (24%) |
| **10-Yr Callable Muni (5y Call)** | 5.00% / 10 yrs | 1,068.00 USD | 4.16% (YTC 3.51%) | 7.90 / 75.17 | -7.54% / +8.29% | 2.62% / 6.12% (32%) |
| **10-Yr Zero-Coupon Strip** | 0.00% / 10 yrs | 625.35 USD | 4.75% (4.81%) | 9.77 / 100.18 | -9.28% / +10.29% | 3.79% / 6.25% (24%) |

Notice how cash-flow decomposition behaves on the 10-year 5% corporate bond priced at 925.61 USD: the present value of all 20 semiannual 25 USD coupons contributes **371.94 USD** (40.2% of value), while the discounted 1,000 USD principal contributes **553.68 USD** (59.8%). Over 10 years, the investor collects 500.00 USD in coupons plus 74.39 USD of capital appreciation back to par—a **574.39 USD** total return.

## Clean Price, Dirty Price & Accrued Interest

Bond desks quote **Clean Price** so day-to-day market screens reflect pure yield movements rather than jumping downward on each coupon payment date. However, when you settle a secondary-market trade between coupon dates, you must reimburse the seller for the fraction of the current coupon earned before settlement:

- **Accrued Interest Formula:** `Accrued = Periodic Coupon × (Days Since Last Coupon / Days in Coupon Period)`
- **Example (60 Days Elapsed):** On the 10-year 5% corporate bond (25 USD semiannual coupon, 182.5-day period), 60 elapsed days generate **8.22 USD** of accrued interest. Your brokerage settlement debit—the **Dirty Price**—is `925.61 + 8.22 = 933.83 USD`.
- **Deep-Discount Settlement:** On the 5-year note bought at 800.00 USD clean with 45 days elapsed, accrued interest adds **6.16 USD**, bringing settlement cost to **806.16 USD**. You recover that prepaid accrued interest in full when the next full 25 USD coupon arrives.

To verify how simple accrual behaves over short holding periods versus multi-year compounding, pair this tool with our [Simple Interest Calculator](/en/calculators/simple-interest-calculator) and [Compound Interest Calculator](/en/calculators/compound-interest-calculator).

## Duration, Convexity & DV01 Risk Management

Duration and convexity quantify how sharply your bond's market value fluctuates when yields shift:

- **Macaulay Duration:** Weighted average time (in years) to recover the bond's present value. Higher coupons pull cash flows forward, shortening duration (7.90 years on the 10-year 5% bond vs. 10.00 years on the 10-year zero-coupon strip).
- **Modified Duration:** Equals `Macaulay Duration / (1 + y/m)`. A Modified Duration of 7.67 implies roughly a 7.67% linear price move per 100 bps yield shift.
- **DV01 (Dollar Value of a Basis Point):** Measures exact dollar sensitivity per +0.01% yield increase—**0.71 USD** per 1,000 USD par on the 10-year corporate benchmark (71 USD per 100,000 USD block) and **0.84 USD** on the 10-year premium callable muni.
- **Positive Convexity Advantage:** Linear duration overstates losses when rates rise and understates gains when rates fall. Because the price-yield curve bends upward, our 10-year zero-coupon strip (Convexity 100.18) loses **9.28%** on a +100 bps shock but gains **10.29%** on a -100 bps rally—a +101 bps convexity cushion.

## Callable Bonds (YTC/YTW) & Tax-Equivalent Yield

Two blind spots routinely trap retail bond buyers: **call risk** and **tax drag**.

- **Yield to Call (YTC) & Yield to Worst (YTW):** When a 5% municipal bond trades at a premium clean price of 1,068 USD and carries a 5-year par call (1,000 USD), refinancing saves the issuer money if rates stay near 4%. Although YTM reads 4.16%, calling the bond in Year 5 erases the 68 USD premium twice as fast, pulling **YTC down to 3.51%**. Institutional desks always quote **Yield to Worst (YTW)**—the lower of YTM and YTC—so you never overpay for phantom yield.
- **Tax-Equivalent Yield (TEY) vs. Taxable Fixed Income:** Federal tax-exempt municipal bonds (and state-tax-exempt US Treasuries) often beat higher-yielding corporate notes or bank certificates after taxes. In a 32% federal marginal bracket, a 4.16% muni YTM corresponds to a **6.12% TEY**; even using the conservative 3.51% YTW, a taxable alternative must pay `3.51% / 0.68 = 5.16%` to break even. Compare taxable yields against CDs, cash accounts, and retirement wrappers using our [CD Calculator](/en/calculators/cd-calculator), [High-Yield Savings Calculator](/en/calculators/high-yield-savings-calculator), [Savings Calculator](/en/calculators/savings-calculator), and [Income Tax Calculator](/en/calculators/income-tax-calculator).

## Building a Fixed-Income Portfolio in 2026

Bonds play a distinct role alongside equities, annuities, and cash reserves depending on your horizon and inflation outlook:

- **Laddering & Reinvestment Risk:** Staggering maturities (e.g., 2-, 4-, 6-, 8-, and 10-year rungs) dampens both duration shock and reinvestment risk. Benchmark multi-year compounding and doubling horizons with our [Investment Calculator](/en/calculators/investment-calculator), [CAGR Calculator](/en/calculators/cagr-calculator), [ROI Calculator](/en/calculators/roi-calculator), and [Rule of 72 Calculator](/en/calculators/rule-of-72-calculator).
- **Real Purchasing Power:** A 6.00% nominal YTM loses real ground if inflation runs near 3%; check real purchasing power with our [Inflation Calculator](/en/calculators/inflation-calculator) and benchmark implied financing costs via the [Interest Rate Calculator](/en/calculators/interest-rate-calculator) and [Finance Calculator](/en/calculators/finance-calculator).
- **Retirement Income & Tax-Advantaged Accounts:** Holding taxable corporate or zero-coupon bonds (which trigger annual phantom Original Issue Discount tax) inside tax-sheltered accounts improves net compounding. Model retirement allocation and distribution schedules across our [Retirement Calculator](/en/calculators/retirement-calculator), [401(k) Growth Calculator](/en/calculators/401k-growth-calculator), [Roth IRA Calculator](/en/calculators/roth-ira-calculator), [Annuity Calculator](/en/calculators/annuity-calculator), [Annuity Payout Calculator](/en/calculators/annuity-payout-calculator), and [Dividend Reinvestment Calculator](/en/calculators/dividend-reinvestment-calculator).

## Frequently Asked Questions

### What is the difference between a bond's Clean Price and Dirty Price?

The Clean Price is the quoted market price excluding unpaid interest accrued since the last coupon date. The Dirty Price (full settlement price) equals Clean Price plus Accrued Interest, which is the actual cash amount a buyer wires at settlement. On a 1,000 USD 5% semiannual bond trading at 925.61 USD clean with 60 days elapsed in a 182.5-day coupon period, accrued interest is 8.22 USD and the Dirty Price is 933.83 USD.

### Why do bond prices fall when market interest rates rise?

Existing bonds pay a fixed coupon stream, so when new bonds issue at a higher Yield to Maturity (YTM), older lower-coupon issues must drop in price until their discounted cash flows match the higher prevailing yield. For a 10-year 5% corporate bond at 6% YTM (Modified Duration 7.67, Convexity 71.79), a +100 bps rate jump lowers Clean Price by 7.32%, whereas a -100 bps drop lifts Clean Price by 8.04%.

### How does Yield to Maturity (YTM) differ from Current Yield and Effective Annual Yield?

Current Yield divides annual coupon income by Clean Price (50 / 925.61 = 5.40%), ignoring capital gain or loss at maturity. Nominal YTM (Bond-Equivalent Yield, 6.00%) captures both coupons and the 74.39 USD pull-to-par gain. Effective Annual Yield (EAY) compounds semiannual payments annually—turning 6.00% semiannual BEY into 6.09% EAY.

### When should fixed-income investors focus on Yield to Call (YTC) and Yield to Worst (YTW)?

Whenever a callable bond trades above par (at a premium), the issuer has a strong economic incentive to retire the bond early at the call price. On a 10-year 5% municipal bond bought at 1,068 USD and callable in 5 years at 100% par, YTM is 4.16% but YTC falls to 3.51%—making 3.51% the true Yield to Worst (YTW).

### What do Macaulay Duration, Modified Duration, and DV01 measure?

Macaulay Duration is the present-value-weighted average time in years until cash flows arrive (7.90 years on a 10-year 5% bond at 6% YTM, or exactly 10.00 years on a 10-year zero-coupon strip). Modified Duration (7.67) estimates percentage price change per 100 bps yield shift, and DV01 (0.71 USD per 1,000 USD par) measures the dollar price change per 1 basis point (0.01%) yield move.

### Why is positive convexity valuable in a bond portfolio?

Positive convexity means bond prices rise more when yields fall than they drop when yields rise by the same amount. On a 10-year zero-coupon Treasury strip (Convexity 100.18), a -100 bps rate rally generates a +10.29% gain while a +100 bps rate sell-off causes a smaller -9.28% decline, creating asymmetric upside during rate volatility.

### How do you calculate Municipal Bond Tax-Equivalent Yield (TEY)?

Tax-Equivalent Yield converts a federally tax-exempt municipal yield into the pre-tax corporate or Treasury yield required to match it after taxes: TEY = Muni Yield / (1 - Marginal Tax Rate). In the 32% US federal bracket, a 4.16% municipal YTM equals a 6.12% taxable bond yield.

### How does a zero-coupon bond differ from a coupon-paying bond?

A zero-coupon strip pays no periodic interest; instead, it sells at a deep discount to face value (625.35 USD per 1,000 USD par for a 10-year strip at 4.75% YTM) and delivers its entire 374.65 USD return at maturity. Because all cash flow arrives at Year 10, its Macaulay Duration equals its full 10.00-year maturity, giving it far higher interest-rate sensitivity than an equal-maturity coupon bond.
