---
title: "Power Supply (PSU) Calculator"
description: "Calculate PC PSU wattage for RTX 5090/5080, RX 9070 XT & Ryzen 9000 with ATX 3.1 transient spikes, 80 PLUS efficiency curves, DC/LED loads, motor inrush, and UPS VA backup runtime."
metaTitle: "Power Supply Calculator — PC PSU Wattage & ATX 3.1 Sizer"
metaDescription: "Free PC Power Supply (PSU) Calculator for RTX 5090/5080, RX 9070 XT & Ryzen 9000. Size ATX 3.1 wattage, 80 PLUS efficiency, DC/LED loads, and UPS VA runtime."
metaKeywords: "power supply calculator, psu calculator, pc power supply calculator, pc wattage calculator, psu wattage calculator, atx 3.1 psu calculator, rtx 5090 psu, rtx 5080 psu, ups va calculator, dc power supply sizing"
features:
  - "2026 PC & Workstation PSU Builder with NVIDIA RTX 50/40/30, AMD RX 9000/7000, Ryzen 9000/7000, and Intel Core Ultra 200S/14th Gen real peak boost (PPT/PL2) power profiles"
  - "ATX 3.1 / PCIe 5.1 transient power excursion modeling, native 12V-2x6 cable detection, +12V rail amperage, and standard retail PSU tier snapping (450W–1600W)"
  - "Interactive 80 PLUS Efficiency Curve (White through Titanium) plotting your build's exact operating point against the 40%–70% thermal and acoustic sweet spot"
  - "Single DC/AC and Multi-Load DC system sizer with mixed-voltage buck/boost converter efficiency modeling and per-device startup surge multipliers"
  - "Dedicated LED Strip voltage-drop sizer (5V/12V/24V COB, 5050, WS2812B) and Inductive Motor / Pump locked-rotor inrush surge calculator"
  - "Uninterruptible Power Supply (UPS) VA sizer and LiFePO4 / AGM / Li-Ion battery backup runtime & reverse Ah capacity solver"
  - "Live AC-to-DC power conversion pipeline showing wall draw (W), waste heat (W & BTU/hr), apparent power (VA), and estimated annual electricity cost"
useCases:
  - "PC gamers and workstation builders sizing ATX 3.1 power supplies for RTX 5090, RTX 5080, RX 9070 XT, or dual-GPU AI systems"
  - "Server administrators evaluating N+1 / 2N redundant power supplies, heat dissipation (BTU/hr), and UPS VA protection"
  - "Electrical engineers and makers sizing 5V, 12V, 24V, and 48V DC power supplies for LED strips, motors, Raspberry Pi, and CCTV rigs"
  - "IT and facility technicians calculating UPS VA capacity and LiFePO4 or AGM battery bank Amp-hours for target backup minutes"
howToSteps:
  - "Choose your calculation mode: PC & Workstation PSU, Single DC/AC, Multi-Load DC, LED & Motor, or UPS & Battery."
  - "In PC Builder mode, select your GPU, CPU, overclocking profile, motherboard, RAM, NVMe/SATA drives, cooling, and case fans — or click a 2026 preset."
  - "Adjust your preferred Safety Margin Headroom (25%–30% recommended) and 80 PLUS efficiency certification."
  - "Review your Recommended Retail PSU wattage, ATX 3.1 / 12V-2x6 cable requirements, +12V rail amperage, and live 80 PLUS efficiency operating point."
  - "Copy the full engineering spec sheet, share a pre-filled build link, or print a PDF summary."
faqs:
  - question: "How do I calculate what size power supply (PSU) I need for a gaming PC?"
    answer: "Sum the real peak boost power of your CPU (PPT/PL2, not just base TDP), your GPU's Total Board Power (TGP), and roughly 90W–150W for motherboard, RAM, NVMe drives, AIO cooling, and fans. Multiply by 1.25–1.35 (25%–35% headroom), check transient GPU spikes, and snap up to the next standard retail PSU tier (e.g., 750W, 850W, 1000W, or 1200W)."
  - question: "What wattage PSU do I need for an RTX 5090, RTX 5080, or RX 9070 XT?"
    answer: "For an RTX 5090 (575W TGP, ~900W transient spikes) paired with a high-end Ryzen 9 or Core Ultra 9, choose a 1200W–1600W ATX 3.1 PSU (1000W is the absolute floor). An RTX 5080 (360W) pairs best with an 850W–1000W ATX 3.1 unit, and an AMD RX 9070 XT (304W) requires a quality 750W–850W PSU."
  - question: "Why does ATX 3.1 with a 12V-2x6 cable matter for modern GPUs?"
    answer: "ATX 3.1 power supplies are tested to survive sub-millisecond power excursions up to 200% of rated wattage (100 µs) without tripping Over-Current Protection (OCP). The updated 12V-2x6 connector uses shorter sense pins and longer power terminals than legacy 12VHPWR cables, ensuring safer high-current 600W delivery."
  - question: "What is the 80 PLUS efficiency sweet spot, and does an oversized PSU waste electricity?"
    answer: "Switching PSUs hit peak efficiency and lowest fan noise between 40% and 70% rated load. Buying a slightly larger PSU does not waste power at load — components only draw the wattage they need — though running far below 10% load at idle reduces conversion efficiency slightly."
  - question: "Why does +12V rail amperage matter more than total advertised wattage?"
    answer: "Over 90% of a modern PC's demand (CPU, GPU, cooling pump, fans, and VRM stages) pulls exclusively from the +12V rail (I = P / 12V). Quality units deliver nearly 100% of their rated wattage on the +12V rail, whereas low-grade PSUs inflate +3.3V and +5V totals while starving the +12V bus."
  - question: "How do I size a DC power supply for 12V/24V LED strips or inductive motors?"
    answer: "For LED strips, multiply length (meters) by Watts per meter, then add 25% headroom (and inject power at both ends for 12V runs over 5m or 24V runs over 10m). For DC motors and pumps, account for 3× to 6× locked-rotor startup inrush current so the PSU's OCP does not trip on startup."
  - question: "How do I convert Watts to UPS VA and estimate battery backup runtime?"
    answer: "Divide total protected load (with safety margin) by the UPS output power factor (typically 0.7–0.9): VA = W / PF. Battery backup runtime is Runtime (hours) = (Battery V × Ah × Usable DoD × Inverter Efficiency) / Load W, where AGM allows ~50% DoD and LiFePO4 allows ~85% DoD."
  - question: "Can I power 5V and 12V devices from a single 12V power supply?"
    answer: "Yes, by stepping 12V down to 5V with a DC-DC buck converter (~90% efficient). Never connect a 5V device directly to 12V. On the 12V supply bus, the 5V load draws P_5V / (12V × 0.90) Amps — less current than on the 5V side because wattage is conserved."
---

# Power Supply (PSU) Sizing Guide: PC ATX 3.1, 80 PLUS Efficiency, DC Loads & UPS

Sizing a power supply unit (PSU) accurately protects expensive silicon from sudden Over-Current Protection (OCP) shutdowns, keeps thermal dissipation low, and ensures your hardware operates in its quietest efficiency window. Whether you are configuring a flagship **RTX 5090 / Ryzen 9 9950X** gaming rig, sizing a `24V` DIN-rail supply for industrial motors, or calculating **UPS VA and battery runtime**, every power architecture obeys the same core electrical equations.

---

## 1. Modern PC PSU Sizing: Peak Boost (PPT/PL2) & ATX 3.1 Transient Spikes

A common mistake when sizing a PC power supply is relying on a processor's base **TDP (Thermal Design Power)**. TDP describes sustained thermal cooling targets, not peak electrical draw. Under all-core turbo states, modern CPUs routinely draw **1.4× to 2.0×** their base TDP (for example, a `125W` Core Ultra 9 285K pulls `250W` MTP, and a `170W` Ryzen 9 9950X reaches `230W` PPT).

At the same time, modern GPUs generate microsecond-to-millisecond **transient power excursions** well above their sustained Total Board Power (TGP):

```mermaid
xychart-beta
    title "2026 GPU Sustained TGP vs. Transient Power Excursion (Watts)"
    x-axis ["RTX 5070", "RX 9070 XT", "RTX 5080", "RTX 4090", "RTX 5090"]
    y-axis "Power Draw (Watts)" 0 --> 1000
    bar [250, 304, 360, 450, 575]
    line [438, 608, 666, 743, 903]
```

### Why ATX 3.1 & Native 12V-2x6 Matter
- **200% Power Excursion Compliance:** ATX 3.1 power supplies are validated to withstand `200%` of rated capacity for `100 µs` without triggering OCP reboots.
- **Safer 12V-2x6 Connector:** Replaces older 12VHPWR pins with shorter sense pins and longer power terminals, cutting connector power if a plug is not fully seated during high-draw `450W–600W` operation.
- **25%–35% Continuous Headroom:** Sizing your retail PSU `25%–35%` above peak continuous DC draw lands typical gaming workloads inside the **40%–70% sweet spot**.

---

## 2. AC-to-DC Conversion, 80 PLUS Efficiency & Waste Heat

No switching power supply converts wall AC power to regulated DC with 100% efficiency. The lost energy turns directly into internal heat inside your PSU chassis:

$$P_{\text{AC wall}} = \frac{P_{\text{DC load}}}{\eta}, \qquad P_{\text{heat}} = P_{\text{AC wall}} - P_{\text{DC load}}, \qquad \text{BTU/hr} = P_{\text{heat}} \times 3.412$$

```mermaid
flowchart LR
    A["AC Wall Outlet<br/>667 W Input"] --> B{"80 PLUS Gold PSU<br/>90% Efficiency at 60% Load"}
    B --> C["Waste Heat<br/>67 W (229 BTU/hr)"]
    B --> D["Clean DC Output<br/>600 W (+12V / +5V / +3.3V)"]
    D --> E(("PC Hardware<br/>CPU + GPU + System"))
    style B fill:#518231,stroke:#365314,color:#fff
    style C fill:#ef4444,stroke:#991b1b,color:#fff
```

Across a `600W` continuous system load, stepping up from an 80 PLUS White unit to Platinum or Titanium slashes internal PSU heat waste by more than half:

```mermaid
xychart-beta
    title "PSU Waste Heat (Watts) at 600W Continuous DC Load"
    x-axis ["White 80%", "Bronze 85%", "Gold 90%", "Platinum 92%", "Titanium 94%"]
    y-axis "Wasted Heat (Watts)" 0 --> 180
    bar [150, 106, 67, 52, 38]
```

---

## 3. DC Electronics, Multi-Rail Buck Conversion, LED Strips & Motor Inrush

For bench supplies, industrial DIN-rail enclosures, and maker projects, start with Joule's Law ($P = V \times I$) and apply three practical rules:

1. **Mixed-Voltage Multi-Load Buses:** Never sum `5V` amps directly with `12V` amps. When stepping `12V` down to `5V` through a DC-DC buck regulator ($\eta \approx 90\%$), compute the actual current drawn from the `12V` supply bus via conservation of power:
   $$I_{\text{bus}} = \frac{P_{\text{5V}}}{V_{\text{bus}} \times \eta_{\text{buck}}}$$
2. **LED Strip Voltage Drop:** Multiply strip length (m) by `W/m` and add `25%` headroom. For `12V` runs exceeding `5 m` (or `24V` runs exceeding `10 m`), inject power at both ends to prevent end-of-strip dimming and copper trace heating.
3. **Inductive Motor & Pump Inrush:** From a dead stop, DC motors generate zero back-EMF and draw `3×–6×` their rated running current for tens to hundreds of milliseconds. Always size for peak surge survival or install a soft-start controller.

---

## 4. UPS VA Sizing & Battery Backup Runtime

An Uninterruptible Power Supply (UPS) is rated in **Volt-Amperes (VA)** (apparent power) and **Watts (W)** (real power), linked by the UPS output power factor ($\text{PF} = 0.7\text{–}0.9$):

$$\text{UPS VA} = \frac{P_{\text{load}} \times (1 + \text{Headroom})}{\text{PF}_{\text{UPS}}}$$

To estimate backup duration from an external or internal battery bank, account for both inverter efficiency ($\eta_{\text{inv}} \approx 85\%\text{–}92\%$) and safe chemistry **Depth of Discharge (DoD)** (`50%` for AGM/sealed lead-acid vs. `85%` for LiFePO4):

$$\text{Runtime (hours)} = \frac{V_{\text{battery}} \times \text{Ah} \times \text{DoD} \times \eta_{\text{inv}}}{P_{\text{load}}}$$

Use the **UPS & Battery** tab above — including the one-click **Sync PC Wall Load** button — to size both your UPS VA rating and the exact battery Amp-hours required for your target outage window.
