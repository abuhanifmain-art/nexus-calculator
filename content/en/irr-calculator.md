---
title: "IRR Calculator"
description: "Free Internal Rate of Return (IRR), MIRR, XIRR & NPV Calculator. Analyze multi-year or irregular-date cash flows with Profitability Index, MOIC, and Payback Period."
metaTitle: "IRR, MIRR & XIRR Calculator (2026) — NPV & Payback"
metaDescription: "Free Internal Rate of Return (IRR), MIRR, XIRR & NPV Calculator. Model irregular dates, WACC hurdle tests, Profitability Index, MOIC & DCF tables."
metaKeywords: "irr calculator, internal rate of return calculator, mirr calculator, xirr calculator, npv and irr calculator, irr financial calculator, real estate irr, equity multiple moic"
faqs:
  - question: "What is a 'good' Internal Rate of Return (IRR)?"
    answer: "A 'good' IRR is any rate that exceeds your Weighted Average Cost of Capital (WACC) or target hurdle rate after adjusting for risk. Core real estate investments often target 8%–12% IRR, value-add real estate 14%–18%, private equity 20%+, and early-stage venture capital 25%–35%+."
  - question: "What is the difference between IRR, MIRR, and XIRR?"
    answer: "Regular IRR solves for the compound return of equally spaced cash flows (annual, quarterly, or monthly) assuming positive inflows are reinvested at the IRR itself. MIRR (Modified IRR) fixes that assumption using separate Finance and Reinvestment rates. XIRR calculates the exact annualized return for irregular calendar dates using a 365-day year basis, matching Excel's =XIRR() function."
  - question: "Why can an investment have multiple IRRs, and how should I handle them?"
    answer: "By Descartes' Rule of Signs, whenever projected cash flows switch between negative and positive more than once (for example, an initial purchase followed by mid-project CapEx or decommissioning costs), the NPV polynomial can cross zero at multiple rates. Our engine detects multiple sign changes automatically and computes MIRR and NPV so you always have a single, unambiguous decision metric."
  - question: "How does IRR differ from Net Present Value (NPV) and ROI?"
    answer: "ROI measures total percentage gain while ignoring the time value of money. IRR gives the annualized compound return rate where NPV equals zero, whereas NPV measures the exact dollar value created today at your discount rate. Pair both: a small project with a 50% IRR can add less total wealth than a larger project with a 15% IRR."
  - question: "What is the Profitability Index (PI) and Equity Multiple (MOIC)?"
    answer: "Profitability Index (PI = PV of Inflows ÷ PV of Outflows) measures present value created per dollar invested—PI > 1.0 corresponds directly to positive NPV. Equity Multiple (MOIC = Total Cash Inflows ÷ Total Cash Outflows) shows how many times your invested capital is returned (e.g., 1.60× means $1.60 returned for every $1.00 invested)."
  - question: "How does the Discount Rate (WACC) affect IRR vs. NPV?"
    answer: "The Discount Rate does not change the IRR itself—IRR depends solely on cash flow amounts and timing. However, the Discount Rate directly drives NPV, Profitability Index, Discounted Payback, and whether the project clears your hurdle rate."
  - question: "What is the difference between Simple Payback and Discounted Payback?"
    answer: "Simple Payback calculates the exact interpolated number of years until cumulative undiscounted cash inflows recover your initial capital. Discounted Payback discounts each future cash flow by your WACC first, showing how long it takes to break even in true present-value terms."
  - question: "Why does IRR show 'No Real Solution' for some cash flow lists?"
    answer: "Calculating a real Internal Rate of Return requires at least one negative cash outflow (investment) and at least one positive cash inflow (return). If every cash flow is positive or every cash flow is negative, NPV never crosses zero."
---

## Institutional Guide to IRR, MIRR, XIRR & Capital Budgeting

The **Internal Rate of Return (IRR)** is the annualized compound discount rate at which the **Net Present Value (NPV)** of all project cash inflows and outflows equals exactly zero. Used across **Commercial Real Estate**, **Private Equity**, **Venture Capital**, and **Corporate Capital Budgeting**, IRR condenses complex multi-year cash flow schedules into a single comparable rate of return.

Our **IRR, MIRR & XIRR Calculator** pairs a safeguarded hybrid numerical solver (`[-99.9%, +5,000%]`, zero divergence) with **Modified IRR (MIRR)**, **Excel-exact irregular-date XIRR/XNPV**, **Profitability Index (PI)**, **Equity Multiple (MOIC)**, **Simple & Discounted Payback**, an interactive **NPV Profile Curve**, bulk Excel paste, and CSV export.

---

### Core Mathematical Formulas

1. **Internal Rate of Return (IRR):** Solves for the discount rate $r$ where:
   $$\text{NPV}(r) = \sum_{t=0}^{n} \frac{CF_t}{(1 + r)^t} = 0$$
2. **Irregular-Date XIRR (Excel 365-Day Convention):** Uses exact day counts $d_i - d_0$:
   $$\text{XNPV}(r) = \sum_{i=0}^{n} \frac{CF_i}{(1 + r)^{(d_i - d_0)/365}} = 0$$
3. **Modified IRR (MIRR):** Eliminates the unrealistic IRR reinvestment assumption by compounding positive inflows at the reinvestment rate $r_r$ and discounting negative outflows at the finance rate $r_f$:
   $$\text{MIRR} = \left(\frac{\text{FV}(\text{Positive Cash Flows},\, r_r)}{-\text{PV}(\text{Negative Cash Flows},\, r_f)}\right)^{\frac{1}{n}} - 1$$

---

### Worked Example: 5-Year Commercial Real Estate Hold

Suppose you acquire a rental property for **$100,000** (`Year 0: -$100,000`), collect **$8,000/year** in net operating cash flow for Years 1–4, and sell the asset in Year 5 for **$120,000** plus Year-5 rent (`Year 5: $128,000`) with an **8.0% WACC / hurdle rate**:

| Metric | Computed Result | Capital Budgeting Interpretation |
| :--- | :---: | :--- |
| **Internal Rate of Return (IRR)** | **11.20%** | Clears the `8.0%` hurdle rate by `+320 bps` |
| **Modified IRR (MIRR @ 8%/8%)** | **10.79%** | Realistic return assuming cash flows reinvest at `8%` |
| **Net Present Value (NPV @ 8%)** | **$13,612** | Positive present-value wealth added today |
| **Profitability Index (PI)** | **1.14×** | `$1.14` of discounted value per `$1.00` invested |
| **Equity Multiple (MOIC)** | **1.60×** | `$160,000` gross inflows on `$100,000` equity (`60%` ROI) |

Switch to the **NPV Profile Curve** chart above to visualize how NPV declines as your discount rate increases—crossing the horizontal `$0` line precisely at **`11.20%`**.

---

### Related Investment & Underwriting Calculators

Underwriting a financed acquisition or comparing long-term investment strategies? Pair this tool with our [Cap Rate Calculator](/en/calculators/cap-rate-calculator), [Rental Property Calculator](/en/calculators/rental-property-calculator), [Present Value Calculator](/en/calculators/present-value-calculator), [Amortization Calculator](/en/calculators/amortization-calculator), [Investment Calculator](/en/calculators/investment-calculator), or [UK Mortgage Calculator](/en/tools/mortgage-calculator-uk).
