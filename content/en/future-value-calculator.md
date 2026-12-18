---
title: "Future Value Calculator"
metaTitle: "Future Value Calculator (FV) & Annuity (2026)"
metaDescription: "Free Future Value (FV) calculator for lump sums & annuities. Compare annual to continuous compounding, inflation-adjusted real FV, and goal solver instantly."
metaKeywords: "future value calculator, fv calculator, future value of an annuity calculator, future value of a lump sum, compound interest formula, continuous compounding, real future value, time value of money"
faqs:
  - question: "What is Future Value (FV) in finance?"
    answer: "Future Value (FV) measures how much a starting lump sum (Present Value) and optional periodic deposits (an annuity) will grow to at a specific future date under a given rate of return and compounding frequency. It is the core forward-looking pillar of the Time Value of Money (TVM)."
  - question: "How do you calculate the future value of a lump sum vs. an annuity?"
    answer: "For a single lump sum, FV = PV × (1 + r/m)^(m×t). When you also make periodic deposits (PMT) at the end of each period (an ordinary annuity), add PMT × [((1 + i_p)^N - 1) / i_p], where i_p = (1 + r/m)^(m/p) - 1 is the effective rate per deposit period and N = p × t is the total number of deposits."
  - question: "What is the difference between an ordinary annuity (end of period) and an annuity due (beginning of period)?"
    answer: "With an ordinary annuity, deposits occur at the end of each month or year. With an annuity due, each deposit is invested on day one of the period, earning one extra period of compound interest—multiplying the annuity portion by (1 + i_p). On a $500/month plan at 7% monthly over 20 years, depositing at the beginning of each month adds $1,519.37 in extra wealth."
  - question: "How does continuous compounding compare to monthly or daily compounding?"
    answer: "Continuous compounding represents the mathematical upper limit of compounding frequency, modeled as FV = PV × e^(r×t) with an Effective Annual Rate of e^r - 1. On $10,000 plus $500/month at 7% nominal over 20 years, monthly compounding yields $300,850.72, daily yields $301,636.37, and continuous reaches $301,663.23—only $26.86 above daily."
  - question: "Why should I check Inflation-Adjusted Real Future Value?"
    answer: "Nominal Future Value shows the dollar number on your future account statement, while Real Future Value discounts that amount by (1 + inflation)^t to reveal its true purchasing power in today's dollars. At 2.5% annual inflation over 20 years, a nominal balance of $300,850.72 buys the equivalent of $183,600.45 today."
  - question: "How do I solve backwards for the starting PV or monthly PMT needed to reach a savings goal?"
    answer: "Open the Reverse Goal Solver tab inside the calculator and enter any target wealth figure (for example, $500,000). The solver algebraically computes the exact periodic deposit (PMT) needed alongside your current starting balance, the lump sum (PV) needed alongside your current deposits, or the pure lump sum needed today with zero additional deposits."
  - question: "What is the difference between Future Value (FV) and Present Value (PV)?"
    answer: "Future Value projects money forward in time by compounding at (1 + i)^N, answering what today's investment will become. Present Value works in reverse by discounting future cash flows back to today via 1 / (1 + i)^N to determine what a future payout is worth right now."
  - question: "What annual return rate is realistic for long-term Future Value projections?"
    answer: "For diversified global equity index funds over 15–30+ years, financial planners commonly model 6% to 8% nominal annual returns (roughly 3.5% to 5.5% real after inflation) after subtracting fund expense ratios. For high-yield savings, Treasury bills, or CDs, use 3% to 5% nominal depending on current interest rates."
---

## Future Value (FV), Lump Sums & Annuities Explained

Whether you are forecasting a retirement portfolio, valuing a lump-sum investment, or modeling a recurring monthly savings plan, **Future Value (FV)** answers the most essential question in finance: *What will my money be worth at a future target date?*

Our **Future Value Calculator** separates **lump-sum growth (`PV`)** from **periodic annuity growth (`PMT`)**, handles independent deposit and compounding schedules (from **annual** all the way to **continuous `e^{rt}`**), supports **fractional years**, **annual deposit step-ups**, **capital-gains tax**, **inflation-adjusted real purchasing power**, a **6-mode compounding comparison matrix**, and a **Reverse Goal Solver** that works backwards from any target amount.

## Core Time-Value-of-Money Formulas

When a nominal annual interest rate $r$ compounds $m$ times per year while you deposit $PMT$ at frequency $p$ times per year over $t$ years ($N = p \cdot t$ total deposits), first compute the **Effective Annual Rate (`EAR`)** and **effective rate per deposit period ($i_p$)**:

$$\text{EAR} = \left(1 + \frac{r}{m}\right)^m - 1 \quad (\text{or } e^r - 1 \text{ continuously}), \qquad i_p = \left(1 + \frac{r}{m}\right)^{m/p} - 1$$

### 1. Future Value of a Single Lump Sum
$$FV_{\text{lump}} = PV \times \left(1 + \frac{r}{m}\right)^{m \cdot t} \qquad \text{(Continuous: } FV = PV \cdot e^{r \cdot t}\text{)}$$

### 2. Future Value of a Lump Sum + Periodic Annuity
* **End of Period (Ordinary Annuity):**
  $$FV_{\text{end}} = PV(1 + i_p)^N + PMT \cdot \frac{(1 + i_p)^N - 1}{i_p}$$
* **Beginning of Period (Annuity Due):**
  $$FV_{\text{beg}} = PV(1 + i_p)^N + PMT \cdot \frac{(1 + i_p)^N - 1}{i_p} \cdot (1 + i_p)$$

### 3. Inflation-Adjusted Real Future Value
$$FV_{\text{real}} = \frac{FV}{(1 + \pi)^t}$$

where **$PV$** is Present Value (starting principal), **$PMT$** is the periodic contribution, **$r$** is the nominal annual return, **$m$** is compounding periods per year, **$p$** is deposits per year, **$t$** is investment horizon in years, and **$\pi$** is annual inflation.

## Worked Examples: Lump Sum vs. Monthly Annuity

### Example A — Pure Lump Sum (`$10,000` at `8%` Annual for `20` Years)
Investing **$10,000** today with zero further deposits ($PMT = 0$) at **8.0%** compounded annually ($m = 1$) for **20 years**:
$$FV = \$10,000 \times (1.08)^{20} = \mathbf{\$46,609.57}$$
Compounding more than quadruples the original capital (`4.66×` multiple), generating **$36,609.57** in pure compound interest (`78.5%` of the final balance).

### Example B — Lump Sum + Monthly Annuity (`$10,000` + `$500/mo` at `7%` Monthly for `20` Years)
Starting with **$10,000** and adding **$500 at the end of every month** ($p = 12, N = 240$) at **7.0% nominal** compounded monthly ($m = 12$, `EAR = 7.229%`):
1. **Starting Lump Sum Growth (`PV`):** $\$10,000 \times (1 + 0.07/12)^{240} = \mathbf{\$40,387.39}$
2. **Annuity Contributions Growth (`PMT`):** $\$500 \times \frac{(1 + 0.07/12)^{240} - 1}{0.07/12} = \mathbf{\$260,463.33}$
3. **Total Nominal Future Value (`FV`):** $\$40,387.39 + \$260,463.33 = \mathbf{\$300,850.72}$ (`$130,000` principal + `$170,850.72` compound interest — **`56.8%`** earned via compounding!)
4. **Annuity Due & Inflation Adjustment:** Moving each `$500` deposit to the **1st of the month** boosts the ending balance to **$302,370.09** (`+$1,519.37` free extra compounding). Adjusting for **2.5% annual inflation** shows today's equivalent purchasing power is **$183,600.45**.

## Compounding Frequency Comparison (`$10,000` + `$500/mo` at `7.0%` for `20` Years)

| Compounding Frequency | Effective Annual Rate (`EAR`) | FV — End of Month | FV — Beginning of Month | Gain vs. Annual |
| :--- | :---: | :---: | :---: | :---: |
| **Annually ($m = 1$)** | 7.000% | $292,465.03 | $293,899.88 | $0.00 |
| **Semi-Annually ($m = 2$)** | 7.122% | $296,917.76 | $298,397.39 | +$4,452.73 |
| **Quarterly ($m = 4$)** | 7.186% | $299,252.06 | $300,755.25 | +$6,787.02 |
| **Monthly ($m = 12$)** | 7.229% | **$300,850.72** | **$302,370.09** | +$8,385.69 |
| **Daily ($m = 365$)** | 7.250% | $301,636.37 | $303,163.70 | +$9,171.34 |
| **Continuous ($e^{rt}$)** | 7.251% | $301,663.23 | $303,190.83 | +$9,198.19 |

Notice the diminishing marginal gain: upgrading from annual to monthly compounding adds **+$8,385.69**, whereas jumping from daily to theoretical continuous compounding adds just **+$26.86** over 20 years.

## 3 Ways to Maximize Your Future Value in 2026

1. **Automate Beginning-of-Month Deposits + Annual Step-Ups:** Switching from end-of-month to beginning-of-month investing immediately unlocks annuity-due compounding, while raising contributions by even **2%–3% per year** offsets inflation and dramatically steepens your late-stage wealth curve.
2. **Model Net Returns After Fees & Taxes:** Subtract fund expense ratios (e.g., `0.03%–0.20%` for index ETFs vs. `1.0%+` for active funds) from your expected return and enter your expected capital gains tax rate in our Advanced Adjustments panel to avoid overstating spendable wealth.
3. **Use the Reverse Goal Solver to Anchor Monthly Targets:** Rather than guessing whether your savings rate is sufficient, plug your retirement or down-payment target into the **Reverse Goal Solver** tab to see the exact monthly deposit required today.

## Related Financial & Time-Value Calculators

* [Present Value Calculator](/en/calculators/present-value-calculator) — Discount future cash flows back to today's dollars using your target discount rate.
* [Compound Interest Calculator](/en/calculators/compound-interest-calculator) — Explore daily, monthly, and custom compound interest savings growth schedules.
* [Investment Calculator](/en/calculators/investment-calculator) — Stress-test multi-scenario portfolio returns, TER expense drag, taxes, and the 4% rule.
* [Annuity Calculator](/en/calculators/annuity-calculator) — Analyze structured retirement accumulation and payout annuities in detail.
* [Inflation Calculator](/en/calculators/inflation-calculator) — Measure cumulative purchasing power erosion across historical and projected CPI rates.
