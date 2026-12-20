---
title: "Bond Calculator"
description: "Calculate fair bond Clean and Dirty prices, Yield to Maturity (YTM), Effective Annual Yield (EAY), Macaulay & Modified Duration, Convexity, Yield to Call (YTC), and Municipal Tax-Equivalent Yield."
metaTitle: "Bond Calculator: Price, YTM, Duration & YTC (2026)"
metaDescription: "Free 2026 bond calculator: compute fair Clean/Dirty price, YTM & EAY, Macaulay/Modified Duration, convexity, Callable YTC/YTW, and Muni TEY."
metaKeywords: "bond calculator, yield to maturity calculator, bond price calculator, modified duration convexity, clean vs dirty price accrued interest, yield to call ytc, muni tax equivalent yield 2026"
faqs:
  - question: "What is the exact difference between Coupon Rate, Current Yield, and Yield to Maturity (YTM)?"
    answer: "The Coupon Rate is fixed to Face Value (e.g., 5% of $1,000 = $50/year) and never changes. Current Yield divides that annual coupon by today's market price ($50 ÷ $925.61 = 5.402%), ignoring principal gain or loss at maturity. Yield to Maturity (YTM) is the bond's true annualized internal rate of return combining every remaining coupon plus the capital gain or loss from Clean Price to Par at maturity."
  - question: "Why do bond prices fall when interest rates rise?"
    answer: "An existing bond's dollar coupon is contractually locked in. When prevailing market yields climb above your bond's coupon rate, buyers demand a discount below Par so the capital gain at maturity offsets the lower coupon. For a 10-year 5% semi-annual bond, a +1.00% jump in yield from 5.0% to 6.0% pushes its fair price down from $1,000.00 to $925.61 (-7.44%)."
  - question: "What is the difference between Clean Price and Dirty Price (Accrued Interest)?"
    answer: "Bond quotes display the Clean Price (excluding interest accrued since the last coupon date). When you actually buy a bond between coupon dates, you pay the Dirty Settlement Price—Clean Price plus Accrued Interest owed to the seller for holding the bond during the partial period. You recover that accrued interest when the full next coupon pays out."
  - question: "How do Modified Duration and Convexity measure interest-rate risk?"
    answer: "Modified Duration estimates the percentage price drop for a +1.00% (+100 bps) rise in market yields—for example, a Modified Duration of 7.67 implies roughly a -7.67% move per +1% yield hike. Positive Convexity curves the price-yield line upward, so price gains when rates fall (+100 bps drop → +8.05%) exceed price losses when rates rise symmetrically (+100 bps hike → -7.30%)."
  - question: "What is Yield to Call (YTC) and Yield to Worst (YTW) on a callable bond?"
    answer: "A callable bond allows the issuer to redeem the bond early at a stated call price (often 100%–102% of Par) once rates drop. Yield to Call computes your annualized return assuming the issuer redeems on the earliest call date, and Yield to Worst (YTW = min(YTM, YTC)) tells you the lowest return you could receive without default—the headline metric institutional buyers rely on for premium callable bonds."
  - question: "How do you convert a semi-annual Bond-Equivalent Yield (BEY) into an Effective Annual Yield (EAY)?"
    answer: "U.S. Treasuries and corporate bonds quote nominal semi-annual YTM (2× the 6-month rate). To compare fairly against annual-pay European bonds (OATs, Bunds), compute EAY = (1 + YTM / 2)^2 − 1. A 6.000% semi-annual U.S. bond delivers an Effective Annual Yield of 6.090%."
  - question: "How does Municipal Bond Tax-Equivalent Yield (TEY) work in 2026?"
    answer: "Interest on qualified U.S. municipal bonds is generally exempt from federal income tax. Divide the tax-free muni yield by (1 − your marginal tax bracket) to compare against taxable Treasuries or corporate bonds: at a 32% federal bracket, a 4.16% tax-free municipal bond equals a 6.12% taxable corporate yield."
  - question: "Why is a Zero-Coupon Bond's Macaulay Duration always equal to its maturity?"
    answer: "Because a zero-coupon Treasury STRIP pays zero intermediate cash flows—100% of your return arrives at final maturity. With all present-value weight concentrated on the final payment date, a 10-year zero-coupon bond has an exact Macaulay Duration of 10.00 years, making it far more sensitive to rate swings than a 10-year coupon bond."
---

## Fixed-Income Valuation: Pricing Bonds, Yields, Duration & Call Risk

Fixed-income securities—from U.S. Treasuries and tax-exempt municipal bonds to investment-grade corporate notes and European sovereign OATs or Bunds—are valued by discounting every contractual future cash flow back to today. Yet headline **coupon rates** rarely equal an investor's true return on the secondary market. Because market interest rates shift daily, bonds routinely trade at a **discount** (below Par), **at Par** (`100%`), or at a **premium** (above Par).

Our **Bond Calculator** solves fixed-income valuation bidirectionally (**Fair Clean Price ↔ Yield to Maturity**) while computing institutional risk metrics used on professional bond desks: **Effective Annual Yield (EAY)**, **Macaulay & Modified Duration**, **Effective Convexity**, **DV01**, **Clean vs. Dirty Accrued Interest**, **Callable Yield to Call (YTC) / Yield to Worst (YTW)**, and **After-Tax / Municipal Tax-Equivalent Yield (TEY)**.

## Core Bond Valuation, Duration & Convexity Equations

For a fixed-rate bond with Face Value `F`, annual coupon rate `c`, payment frequency `m` (`2` semi-annual in the U.S./Canada, `1` annual in Europe), years to maturity `T` (`N = T × m` periods), periodic coupon `C = F × c / m`, and periodic yield `r = YTM / m`:

```text
Clean Price (P)    = C × [ 1 − (1 + r)^(-N) ] / r  +  F / (1 + r)^N
Effective Annual   = (1 + YTM / m)^m − 1
Current Yield (CY) = (F × c) / P
Macaulay Duration  = [ Σ (k / m) × PV(CF_k) ] / P
Modified Duration  = Macaulay Duration / (1 + r)
Dirty Price        = Clean Price + C × (Days_Since_Last_Coupon / Days_In_Period)
Muni TEY           = Tax_Free_Yield / (1 − Marginal_Tax_Rate)
```

Notice the strict mathematical hierarchy between yields:
- **Discount Bond (`P < F`):** `Coupon Rate < Current Yield < YTM`
- **Par Bond (`P = F`):** `Coupon Rate = Current Yield = YTM`
- **Premium Bond (`P > F`):** `Coupon Rate > Current Yield > YTM` (and if callable, check `YTC < YTM`!)

## Worked Examples: Fair Price, Deep-Discount YTM & Callable Muni YTW

### Example 1: Fair Price & Duration of a 10-Year U.S. Corporate Bond
Suppose a **$1,000 Par** corporate bond pays a **5.00% semi-annual coupon** (`C = $25.00`, `m = 2`, `N = 20`) and comparable market bonds yield **6.00% YTM** (`r = 3.00%` per half-year):

1. **PV of 20 Semi-Annual Coupons:** `$25.00 × [1 − (1.03)^(-20)] / 0.03 = $371.94`.
2. **PV of $1,000 Par Redemption:** `$1,000 / (1.03)^20 = $553.68`.
3. **Fair Clean Price:** **`$925.61`** (`92.56%` of Par — a `$74.39` discount).
4. **Yield Metrics:** **Current Yield = `5.402%`**, **Nominal YTM (BEY) = `6.000%`**, **Effective Annual Yield (EAY) = `6.090%`**.
5. **Rate Risk Metrics:** **Macaulay Duration = `7.89 years`**, **Modified Duration = `7.67`**, **Convexity = `71.8`**, and **DV01 = `$0.71`** per 1 basis point move.

### Example 2: Solving Exact YTM on a Deep-Discount 5-Year Bond
You buy a **$1,000 Par**, **5.00% semi-annual coupon** bond with **5 years** remaining (`N = 10`) for a Clean Price of **`$800.00`**:

- **Current Yield:** `$50.00 / $800.00 = 6.250%`.
- **Exact Yield to Maturity (YTM):** Solving `$25 × [1 − (1+r)^(-10)] / r + $1,000 / (1+r)^10 = $800` yields **`10.206%`** nominal BEY (`10.467%` EAY)—combining the `$250` total coupons plus the `$200` capital gain at maturity.

### Example 3: Callable Premium Municipal Bond (YTC, YTW & TEY)
Consider a **10-year**, **5.00% tax-free municipal bond** trading at **`$1,068.00`**, callable at Par (`$1,000`) in **5 years**:

- **YTM (if held 10 years):** **`4.162%`** (equals **`6.12%`** Taxable-Equivalent Yield in a `32%` federal bracket).
- **Yield to Call (YTC at Year 5):** **`3.505%`**—because you lose the `$68` premium in 5 years instead of 10.
- **Yield to Worst (YTW):** **`3.505%`** (`min(YTM, YTC)`), alerting you immediately to call risk before paying above Par.

## Interest-Rate Sensitivity Table: 10-Year 5% Semi-Annual Bond ($1,000 Par)

See how positive **convexity** cushions losses during rate hikes and amplifies gains when rates drop relative to the `6.00%` baseline (`$925.61`):

| Market YTM | Shock vs. 6.00% | Fair Clean Price | Price Change ($) | Price Change (%) | Current Yield |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **4.00%** | −200 bps | **$1,081.76** | +$156.14 | +16.87% | 4.622% |
| **5.00%** | −100 bps | **$1,000.00** *(Par)* | +$74.39 | +8.04% | 5.000% |
| **5.50%** | −50 bps | **$961.93** | +$36.32 | +3.92% | 5.198% |
| **6.00%** | **0 bps (Base)** | **$925.61** | $0.00 | 0.00% | 5.402% |
| **6.50%** | +50 bps | **$890.95** | −$34.67 | −3.75% | 5.612% |
| **7.00%** | +100 bps | **$857.88** | −$67.74 | −7.32% | 5.828% |
| **8.00%** | +200 bps | **$796.15** | −$129.47 | −13.99% | 6.280% |

Notice the convexity bonus: a `-100 bps` yield drop produces a **`+8.04%`** gain (`+$74.39`), whereas an identical `+100 bps` hike causes only a **`−7.32%`** loss (`−$67.74`).

## Practical Fixed-Income Traps to Avoid in 2026

- **Always Check Clean vs. Dirty Settlement Cash:** Buying halfway through a semi-annual period (`91` days) adds `$12.50` per `$1,000` bond in accrued interest to your trade confirmation.
- **Account for Call Provisions on Premium Bonds:** Never value a high-coupon bond trading at `$105–$112` on YTM alone; issuers call high-coupon debt as soon as refinancing rates fall, locking investors into the lower **YTW**.
- **Compare Taxable Treasuries vs. Munis After Taxes:** U.S. Treasury interest is exempt from state and local income taxes, while qualified municipal interest is federally tax-free—always compare using **After-Tax YTM** and **Tax-Equivalent Yield (TEY)**.
- **Match Duration to Your Time Horizon:** Holding a 20-year bond or zero-coupon STRIP for a 3-year cash goal exposes your principal to double-digit rate drawdowns; match bond maturity (or build a bond ladder) to when you actually need the cash.

## Related Fixed-Income & Investment Calculators

- [Present Value Calculator](/en/calculators/present-value-calculator) — Discount lump sums and fixed cash-flow streams back to today's fair value.
- [Future Value Calculator](/en/calculators/future-value-calculator) — Project reinvested fixed-income coupons and compounded lump sums over time.
- [Investment Calculator](/en/calculators/investment-calculator) — Compare balanced stock-and-bond portfolios with inflation and recurring deposits.
- [IRR Calculator](/en/calculators/irr-calculator) — Compute exact internal rate of return across irregular fixed-income or private debt cash flows.
- [Dividend Reinvestment (DRIP) Calculator](/en/calculators/dividend-reinvestment-calculator) — Compare equity dividend compounding and tax drag against bond yields.
