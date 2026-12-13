---
title: "Time Calculator"
metaTitle: "Time Calculator — Add, Subtract & Hours Between Times"
description: "Calculate exact elapsed time between two clocks (with cross-midnight and break deduction), add/subtract up to 20 durations, project future/past clock times, and convert decimal hours."
metaDescription: "Free Time Calculator: find hours between two times (with midnight & breaks), add or subtract multiple durations, project clock times & convert decimal hours."
metaKeywords: "time calculator, add and subtract time, time difference calculator, hours between two times, add hours and minutes, clock plus duration, decimal hours converter, industrial minutes"
features:
  - "Time Between Two Clocks: exact HH:MM:SS elapsed duration with automatic cross-midnight (+1 day) rollover, optional unpaid break deduction, Decimal Hours, Total Minutes, Total Seconds, and Industrial Minutes"
  - "Multi-Row Add & Subtract Ledger: sum or subtract 2 to 20 durations in Days, Hours, Minutes, and Seconds with base-60 carry normalization and negative-deficit tracking"
  - "Clock ± Duration Schedule Projector: add or subtract any duration from a start time and get exact 24-hour (ISO 8601), 12-hour AM/PM, and multi-day offset (+1 Day / -2 Days)"
  - "Multiply/Divide Duration & Decimal Time Converter: scale durations for athletic splits (e.g., 3h 30m ÷ 26.2) or convert instantly between HH:MM:SS, Decimal Hours, Minutes, Seconds, and Industrial Minutes"
  - "Live reactive updates on first paint with quick scenario presets, one-click Copy Summary, Shareable Link, and PDF Print export"
useCases:
  - "Calculating shift length, night shifts crossing midnight (e.g., 22:40 to 06:15), and net billable decimal hours after lunch breaks"
  - "Adding multiple video clips, podcast tracks, study blocks, or weekly work shifts without base-60 carrying errors"
  - "Projecting when a shift, flight, cooking timer, or server maintenance window will finish (e.g., 22:00 + 8h 30m = 06:30 next day)"
  - "Dividing target race times into per-mile/per-km splits or converting payroll minutes into exact decimal hours"
howToSteps:
  - "Select one of the 4 modes: Time Difference, Add/Subtract Time, Clock ± Duration, or Multiply / Decimal (or click a Quick Scenario chip)."
  - "In Time Difference, enter Start Time, End Time (seconds supported), and optional unpaid break minutes — results update live with overnight detection and decimal hours."
  - "In Add/Subtract Time, enter 2 to 20 duration rows with individual + or − toggles to calculate a running base-60 total."
  - "Use Clock ± Duration to project a finish clock (24h & 12h AM/PM), or Multiply / Decimal to divide durations and convert decimal hours to HH:MM:SS."
faqs:
  - question: "How do I add or subtract hours and minutes without base-60 errors?"
    answer: "Convert each duration into total seconds (days × 86,400 + hours × 3,600 + minutes × 60 + seconds), add or subtract the totals, then decompose back via integer division and modulo 60. For example, 1h 45m + 1h 35m = 3h 20m (not 2.80), because 80 minutes carries 1 full hour with 20 minutes left over."
  - question: "How does the calculator handle shifts or intervals that cross midnight?"
    answer: "In Time Difference mode, whenever the End Time is earlier on the clock than the Start Time (such as 22:40 to 06:15), the engine detects the overnight crossing and adds 24 hours (86,400 seconds) automatically, yielding exactly 7 hours 35 minutes (7.58 decimal hours)."
  - question: "How do I convert hours and minutes to decimal hours for payroll?"
    answer: "Divide minutes by 60 (and seconds by 3,600) and add to whole hours: Decimal Hours = h + (m / 60) + (s / 3,600). For example, 7 hours 45 minutes equals 7 + (45 / 60) = 7.75 decimal hours — never 7.45."
  - question: "How do I add or subtract hours from a specific clock time?"
    answer: "Switch to Clock ± Duration mode, enter your starting clock time (e.g., 10:00 PM / 22:00), pick Add (+) or Subtract (−), and enter any Days, Hours, Minutes, and Seconds. The calculator shows the exact 24-hour and 12-hour AM/PM finish time plus the exact day offset (+1 Day, -1 Day, etc.)."
  - question: "Can I add more than two time durations at once?"
    answer: "Yes. In Add/Subtract Time mode, click 'Add Duration Row' to combine up to 20 separate duration entries — each with its own Add (+) or Subtract (−) toggle — ideal for totaling video timelines, podcast segments, or multi-day timesheets."
  - question: "How can I divide a total time to calculate athletic pace or split times?"
    answer: "Open the Multiply / Decimal tab, enter your total target time (such as 3 hours 30 minutes), choose Divide (÷), and enter the distance (e.g., 26.2 miles). The engine computes the exact base-60 split: 00:08:00.92 per mile."
  - question: "What are Industrial Minutes (IM) and how do they compare to regular minutes?"
    answer: "Industrial Minutes divide 1 hour into 100 equal parts instead of 60 (so 15 clock minutes = 25 IM, 30 clock minutes = 50 IM, and 45 clock minutes = 75 IM). They are widely used in manufacturing, European payroll systems, and time-motion studies because they map directly to decimal hours."
  - question: "How should I calculate flight duration across different time zones?"
    answer: "Airline tickets display local departure and arrival times. Convert both clocks to a single reference such as UTC before subtracting — for example, a flight leaving New York (UTC-5) at 08:00 (13:00 UTC) and arriving in Los Angeles (UTC-8) at 11:30 (19:30 UTC) lasts 6 hours 30 minutes, not 3 hours 30 minutes."
---

## Precision Base-60 Time Calculator (4 Modes in One Workspace)

Unlike currency or metric measurements that operate in base 10, clocks combine **base-60 (sexagesimal)** seconds and minutes with a **24-hour** day cycle. Our **Time Calculator** eliminates carry, borrow, midnight-rollover, and payroll-decimal errors across four live tools: **Clock Difference (with breaks)**, **Multi-Row Duration Add/Subtract**, **Clock ± Duration Projection**, and **Multiply/Divide + Decimal Hours Conversion**.

---

### Exact Sexagesimal Time Formulas

1. **Elapsed Time Between Two Clocks (with Cross-Midnight & Break):**
   $$S_{\text{gross}} = \begin{cases} S_2 - S_1 & \text{if } S_2 \ge S_1 \\ (S_2 + 86\,400) - S_1 & \text{if } S_2 < S_1 \end{cases}, \qquad S_{\text{net}} = \max(0,\; S_{\text{gross}} - 60\,B)$$
2. **Multi-Row Duration Addition & Subtraction (Exact Total Seconds):**
   $$S_{\text{total}} = \sum_{i=1}^{n} (\pm 1)_i \cdot (86\,400\,d_i + 3\,600\,h_i + 60\,m_i + s_i)$$
3. **Payroll Decimal Hours & Industrial Minutes:**
   $$H_{\text{dec}} = h + \frac{m}{60} + \frac{s}{3\,600}, \qquad \text{IM} = H_{\text{dec}} \times 100$$

---

### Quick Payroll Reference: Clock Minutes to Decimal Hours & Industrial Minutes

| Clock Time (`h:mm`) | Total Minutes | Exact Decimal Hours | Industrial Minutes (`IM`) | Common Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **0:06** | `6 min` | **`0.1000 h`** | `10.0 IM` | Legal / consulting 6-minute billing increment |
| **0:15** | `15 min` | **`0.2500 h`** | `25.0 IM` | Quarter-hour payroll & appointment block |
| **0:20** | `20 min` | `0.3333 h` | `33.3 IM` | Third of an hour |
| **0:30** | `30 min` | **`0.5000 h`** | `50.0 IM` | Standard unpaid meal break |
| **0:45** | `45 min` | **`0.7500 h`** | `75.0 IM` | Three-quarter hour |
| **7:30** | `450 min` | **`7.5000 h`** | `750.0 IM` | 8-hour shift minus 30-min lunch |
| **8:15** | `495 min` | **`8.2500 h`** | `825.0 IM` | Billable workday (never enter `8.15`!) |

---

### Avoiding Common Time Arithmetic Mistakes

* **Never Type `HH:MM` as a Decimal in Payroll:** Entering `8.15` instead of `8.25` for `8 hours 15 minutes` underbills by `6 minutes` per shift (`0.10 h`).
* **Watch the 24-Hour Spreadsheet Wrap:** Standard spreadsheet formats (`hh:mm`) wrap back to `02:15` once a sum passes `24:00`. Our Duration Ledger displays both full `d / h / m / s` and accumulated `HH:MM:SS` (e.g., `26:15:00`) without wrapping.
* **Related Scheduling Tools:** Need a multi-day payroll timesheet? Open our [Hours Calculator](/en/calculators/hours-calculator), count calendar days with the [Date Calculator](/en/calculators/date-calculator), or compute running splits with the [Pace Calculator](/en/calculators/pace-calculator).
