---
metaTitle: "IRR Calculator 2026: MIRR, XIRR, NPV & Payback"
metaDescription: "Free 2026 IRR, MIRR, XIRR & NPV Calculator: solve irregular-date cash flows, multiple-IRR warnings, WACC hurdle tests, Profitability Index, MOIC & payback."
faqs:
  - question: "What is Internal Rate of Return (IRR) and how does it relate to NPV?"
    answer: "Internal Rate of Return (IRR) is the exact annualized discount rate that makes the Net Present Value (NPV) of all project cash flows equal to zero. A project creates shareholder value whenever its IRR exceeds your Weighted Average Cost of Capital (WACC). On a USD 100,000 CapEx project returning USD 30,000 to USD 50,000 over five years, IRR is 25.75 percent—beating an 8 percent WACC hurdle with +USD 56,643.43 NPV."
  - question: "Why is Modified IRR (MIRR) more realistic than standard IRR?"
    answer: "Standard IRR implicitly assumes every intermediate cash inflow can be reinvested at the project's own high IRR (for example 25.75 percent), which overstates achievable returns. Modified IRR (MIRR) reinvests positive inflows at a realistic market reinvestment rate and discounts negative outflows at your financing rate—bringing that same 25.75 percent CapEx project down to an institutional 18.14 percent MIRR at an 8 percent reinvestment rate."
  - question: "When should I use XIRR instead of regular periodic IRR?"
    answer: "Use XIRR whenever investments, capital calls, or distributions occur on irregular calendar dates rather than evenly spaced annual or monthly intervals. XIRR uses exact 365-day calendar exponents: capital calls of -USD 100,000 (Jan 2026) and -USD 25,000 (Aug 2026) followed by three uneven distributions (+USD 45k, +USD 55k, +USD 95k) yield 22.75 percent XIRR and +USD 32,831.68 XNPV at 10 percent WACC."
  - question: "Why can a project have multiple IRRs and how does Descartes' Rule detect them?"
    answer: "Whenever net cash flows change sign more than once—such as an upfront outlay, strong interim profits, and a large end-of-life decommissioning or CapEx outflow—the NPV polynomial can cross zero multiple times. For cash flows (-100,000, +230,000, -132,000), there are two exact IRR roots at 10.00 percent and 20.00 percent. Rely on NPV (+USD 127.55 at 12 percent WACC) and MIRR (a single unique 7.95 percent) instead."
  - question: "How do MOIC (Equity Multiple) and Profitability Index complement IRR?"
    answer: "IRR measures speed of capital compounding, whereas MOIC (Total Inflows divided by Total Outflows) measures total cash multiplier and Profitability Index (PV of Inflows divided by PV of Outflows) measures present-value efficiency per dollar risked. A short 1-year flip can post a 40 percent IRR with a modest 1.40x MOIC, while a 5-year CapEx expansion earns 25.75 percent IRR alongside a 2.00x MOIC and 1.57x PI."
  - question: "What is the difference between Simple Payback and Discounted Payback Period?"
    answer: "Simple Payback measures how many years it takes for nominal undiscounted cash inflows to recover the initial investment (2.88 years on our USD 100,000 CapEx benchmark). Discounted Payback applies your WACC discount factor to each cash flow before cumulating, showing the true economic break-even point (3.32 years at 8 percent WACC)."
  - question: "Can IRR disagree with NPV when comparing mutually exclusive projects?"
    answer: "Yes. When comparing two mutually exclusive deals of different sizes or cash-flow timings, a smaller front-loaded project may post a higher percentage IRR while a larger long-duration project generates far more dollar NPV. Corporate finance theory always selects the highest positive NPV project when capital is not constrained."
  - question: "How is IRR different from CAGR for investment portfolios?"
    answer: "Compound Annual Growth Rate (CAGR) measures growth between a single starting balance and ending balance with zero interim deposits or withdrawals. IRR and XIRR account for the exact timing and size of every interim cash addition or distribution."
---

# IRR Calculator 2026: Internal Rate of Return, MIRR, XIRR, NPV & Payback

Internal Rate of Return (**IRR**), Modified IRR (**MIRR**), and Irregular-Date **XIRR** form the analytical backbone of private equity underwriting, commercial real estate acquisitions, venture capital modeling, and corporate capital budgeting. Evaluating a deal on headline percentage return alone is dangerous, however—without pairing IRR against **Net Present Value (NPV)** at your WACC hurdle rate, **MIRR reinvestment realism**, **Descartes multiple-IRR diagnostics**, **MOIC**, and **Discounted Payback**, investors routinely misrank competing capital allocations.

Use this institutional engine alongside our [Present Value Calculator](/calculators/present-value-calculator), [Future Value Calculator](/calculators/future-value-calculator), [CAGR Calculator](/calculators/cagr-calculator), and [ROI Calculator](/calculators/roi-calculator) to stress-test capital projects before committing funds.

## The IRR, XIRR & NPV Fundamental Equation

Standard IRR finds the exact periodic rate `r` solving `NPV(r) = 0`, while **XIRR** replaces integer periods `t` with exact day-count exponents `(d_i - d_0) / 365` matching Excel's `=XIRR()` and `=XNPV()`:

$$\text{NPV}(r) = \sum_{i=0}^{n} \frac{\text{CF}_{i}}{(1 + r)^{(d_i - d_0)/365}} = 0$$

For conventional investments (one initial outflow followed by positive inflows), `NPV(r)` decreases monotonically, guaranteeing a unique IRR root solved via our safeguarded hybrid Newton-Raphson and bisection solver.

## Institutional 2026 Benchmarks: CapEx, Real Estate, Multi-Sign & XIRR

| Investment Case (2026 Engine Verified) | Cash Flow Pattern | Hurdle (WACC) | IRR / XIRR | MIRR | NPV / XNPV | PI / MOIC | Simple / Disc. Payback |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Corporate CapEx Expansion (`USD 100k`)** | `-100k`, `+30k`, `+35k`, `+40k`, `+45k`, `+50k` | 8.0% | **25.75%** | **18.14%** | **+USD 56,643** | `1.57x` / `2.00x` | `2.88` yr / `3.32` yr |
| **Value-Add Real Estate (`USD 250k`)** | `-250k`, `+18k`, `+20k`, `+22k`, `+24k`, `+320k` | 10.0% | **11.43%** | **10.76%** | **+USD 14,509** | `1.06x` / `1.62x` | `4.52` yr / `4.93` yr |
| **Non-Conventional Decommissioning** | `-100k`, `+230k`, `-132k` (`2` sign changes) | 12.0% | **10.0% & 20.0%** | **7.95%** | **+USD 128** | Warning | Multiple Roots! |
| **Private Equity / VC Irregular XIRR** | `Jan-26 -100k`, `Aug-26 -25k`, `Apr-27 +45k`, `Feb-28 +55k`, `Jan-29 +95k` | 10.0% | **22.75%** | — | **+USD 32,832** | `1.27x` / `1.56x` | Net Profit `+USD 70k` |

Notice two crucial institutional insights from the table above:
1. **The Reinvestment-Rate Gap (`25.75%` IRR vs. `18.14%` MIRR):** Standard IRR assumes you can reinvest Year 1's `USD 30,000` cash flow immediately at `25.75%`. When excess cash instead earns a realistic `8.0%` corporate reinvestment yield, true compounded wealth growth is `18.14%` MIRR—still comfortably clearing the `8%` WACC hurdle.
2. **Multiple-IRR Trap (`10.00%` and `20.00%`):** With two cash-flow sign changes (`-100k, +230k, -132k`), NPV is positive ONLY between `10%` and `20%`! At `12%` WACC, NPV is `+USD 127.55`, whereas standard IRR alone is ambiguous; **MIRR (`7.95%`)** and **NPV** eliminate the ambiguity completely.

## Integrating IRR & NPV Across Real Estate, Corporate Finance & Portfolios

- **Commercial & Residential Real Estate Underwriting:** Combine leveraged equity IRR with stabilized yield metrics using our [Cap Rate Calculator](/calculators/cap-rate-calculator), [Rental Property Calculator](/calculators/rental-property-calculator), [Real Estate Calculator](/calculators/real-estate-calculator), and [Rent vs. Buy Calculator](/calculators/rent-vs-buy-calculator).
- **Corporate Capital Budgeting & Debt Financing:** Model operating margins, tax shields, and debt service alongside project cash flows via our [Break-Even Calculator](/calculators/break-even-calculator), [Margin Calculator](/calculators/margin-calculator), [Depreciation Calculator](/calculators/depreciation-calculator), [Business Loan Calculator](/calculators/business-loan-calculator), [Amortization Calculator](/calculators/amortization-calculator), and [Finance Calculator](/calculators/finance-calculator).
- **Portfolio & Fixed-Income Comparisons:** Benchmark deal IRRs against public markets, fixed-income yields, and real inflation-adjusted wealth using our [Investment Calculator](/calculators/investment-calculator), [Compound Interest Calculator](/calculators/compound-interest-calculator), [Bond Calculator](/calculators/bond-calculator), [Dividend Reinvestment Calculator](/calculators/dividend-reinvestment-calculator), [Average Return Calculator](/calculators/average-return-calculator), [Inflation Calculator](/calculators/inflation-calculator), [401(k) Growth Calculator](/calculators/401k-growth-calculator), and [Net Worth Calculator](/calculators/net-worth-calculator).

## Frequently Asked Questions

### What is Internal Rate of Return (IRR) and how does it relate to NPV?

Internal Rate of Return (IRR) is the exact annualized discount rate that makes the Net Present Value (NPV) of all project cash flows equal to zero. A project creates shareholder value whenever its IRR exceeds your Weighted Average Cost of Capital (WACC). On a `USD 100,000` CapEx project returning `USD 30,000` to `USD 50,000` over five years, IRR is `25.75%`—beating an `8%` WACC hurdle with `+USD 56,643.43` NPV.

### Why is Modified IRR (MIRR) more realistic than standard IRR?

Standard IRR implicitly assumes every intermediate cash inflow can be reinvested at the project's own high IRR (for example `25.75%`), which overstates achievable returns. Modified IRR (MIRR) reinvests positive inflows at a realistic market reinvestment rate and discounts negative outflows at your financing rate—bringing that same `25.75%` CapEx project down to an institutional `18.14%` MIRR at an `8%` reinvestment rate.

### When should I use XIRR instead of regular periodic IRR?

Use XIRR whenever investments, capital calls, or distributions occur on irregular calendar dates rather than evenly spaced annual or monthly intervals. XIRR uses exact `365`-day calendar exponents: capital calls of `-USD 100,000` (Jan 2026) and `-USD 25,000` (Aug 2026) followed by three uneven distributions (`+USD 45k`, `+USD 55k`, `+USD 95k`) yield `22.75%` XIRR and `+USD 32,831.68` XNPV at `10%` WACC.

### Why can a project have multiple IRRs and how does Descartes' Rule detect them?

Whenever net cash flows change sign more than once—such as an upfront outlay, strong interim profits, and a large end-of-life decommissioning or CapEx outflow—the NPV polynomial can cross zero multiple times. For cash flows `(-100,000, +230,000, -132,000)`, there are two exact IRR roots at `10.00%` and `20.00%`. Rely on NPV (`+USD 127.55` at `12%` WACC) and MIRR (a single unique `7.95%`) instead.

### How do MOIC (Equity Multiple) and Profitability Index complement IRR?

IRR measures speed of capital compounding, whereas MOIC (Total Inflows divided by Total Outflows) measures total cash multiplier and Profitability Index (PV of Inflows divided by PV of Outflows) measures present-value efficiency per dollar risked. A short `1`-year flip can post a `40%` IRR with a modest `1.40x` MOIC, while a `5`-year CapEx expansion earns `25.75%` IRR alongside a `2.00x` MOIC and `1.57x` PI.

### What is the difference between Simple Payback and Discounted Payback Period?

Simple Payback measures how many years it takes for nominal undiscounted cash inflows to recover the initial investment (`2.88` years on our `USD 100,000` CapEx benchmark). Discounted Payback applies your WACC discount factor to each cash flow before cumulating, showing the true economic break-even point (`3.32` years at `8%` WACC).

### Can IRR disagree with NPV when comparing mutually exclusive projects?

Yes. When comparing two mutually exclusive deals of different sizes or cash-flow timings, a smaller front-loaded project may post a higher percentage IRR while a larger long-duration project generates far more dollar NPV. Corporate finance theory always selects the highest positive NPV project when capital is not constrained.

### How is IRR different from CAGR for investment portfolios?

Compound Annual Growth Rate (CAGR) measures growth between a single starting balance and ending balance with zero interim deposits or withdrawals. IRR and XIRR account for the exact timing and size of every interim cash addition or distribution.
