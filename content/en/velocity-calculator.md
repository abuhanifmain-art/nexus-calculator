---
title: "Velocity Calculator"
description: "Solve constant velocity (v = d/t), constant acceleration kinematics (v = v₀ + at, v² = v₀² + 2ad), and multi-leg average velocity with live x(t) & v(t) graphs and Mach/SI conversions."
metaTitle: "Velocity Calculator — v = d/t, Acceleration & Kinematics"
metaDescription: "Free Velocity Calculator: solve v = d/t, constant acceleration (v = v₀ + at), multi-leg average velocity & Mach conversions with live motion graphs & CSV."
metaKeywords: "velocity calculator, speed calculator, v = u + at calculator, kinematics calculator, average velocity calculator, distance time velocity, mach converter, kinetic energy"
features:
  - "Three complete 1D physics modes: Constant Velocity (v = Δd/Δt), Constant Acceleration Kinematics (SUVAT), and Multi-Leg Average Velocity vs. Speed"
  - "Full signed vector support (+ forward / − reverse) across 9 distance units, 6 time units (ms to yr), 7 speed units (m/s, km/h, mph, ft/s, knots, Mach, c), and acceleration in m/s², ft/s², or g"
  - "Simultaneous Position-Time x(t) and Velocity-Time v(t) Recharts kinematics plots plus normalized animated motion simulation"
  - "Optional Kinetic Energy (½mv²) and Linear Momentum (p = mv) solver alongside step-by-step algebraic derivations"
  - "True base-10 Logarithmic Speed Scale (0.1 m/s to c), planetary escape & 5-second freefall benchmarks, and 6 interactive kinematics practice problems"
faqs:
  - question: "What is the formula for velocity?"
    answer: "For constant or average motion, velocity equals net displacement divided by elapsed time: v = Δd / Δt. Under constant acceleration, final velocity is calculated with v = v₀ + a·t, or without time using v = √(v₀² + 2aΔx)."
  - question: "What is the difference between speed and velocity?"
    answer: "Speed is a scalar quantity measuring only how fast an object travels along its path (always ≥ 0). Velocity is a vector quantity that includes both magnitude and direction—meaning velocity can be negative (opposite direction) and equals zero on any closed round trip back to the starting point."
  - question: "How do I calculate velocity without knowing time?"
    answer: "Switch to the Accelerated (v = v₀ + at) tab and choose 'Final v (No Time)'. The solver evaluates the time-independent kinematics equation v² = v₀² + 2aΔx from initial velocity v₀, constant acceleration a, and displacement Δx, and automatically backs out the elapsed time t as well."
  - question: "How do you calculate average velocity vs. average speed across multiple trip legs?"
    answer: "Open the Multi-Leg Average tab and enter each segment's signed displacement and duration. Average Speed divides total path length by total time (Σ|Δd| / ΣΔt), whereas Average Velocity divides net vector displacement by total time (ΣΔd / ΣΔt)."
  - question: "How do you convert m/s to km/h, mph, and Mach?"
    answer: "Multiply meters per second (m/s) by 3.6 to get km/h, divide by 0.44704 (or multiply by 2.23694) to get mph, and divide by 343.0 m/s (dry air at 20°C) to get Mach number. Our Unit Conversions panel updates all seven speed units automatically."
  - question: "Can velocity be negative?"
    answer: "Yes. Because velocity is a signed vector in 1D kinematics, negative velocity indicates motion opposite to your chosen positive reference axis—for example, driving West at −30 km/h when East is defined as positive, or a falling object moving downward."
  - question: "What does the slope of a position-time graph and velocity-time graph represent?"
    answer: "On a position-time graph x(t), the slope equals instantaneous velocity (a straight line means constant velocity; a parabola indicates constant acceleration). On a velocity-time graph v(t), the slope equals acceleration and the area under the curve equals net displacement."
  - question: "How does velocity affect kinetic energy and braking distance?"
    answer: "Kinetic energy scales with the square of velocity: E_k = ½mv². Doubling a vehicle's speed from 30 mph to 60 mph quadruples its kinetic energy and quadruples its required stopping distance under constant braking deceleration."
---

## Three 1D Kinematics Modes in One Velocity Calculator

Whether you are solving physics homework, sizing vehicle braking distance, or converting Mach flight speeds, real motion falls into three core models—all built directly into this studio:

1. **Constant Velocity (`v = Δd / Δt`):** Solve for **Velocity (`v`)**, **Displacement (`Δd`)**, or **Time (`Δt`)** with signed vector support (`+` / `−`) and instant conversion across `m/s`, `km/h`, `mph`, `ft/s`, `knots`, `Mach`, and `% c`.
2. **Constant Acceleration Kinematics (`SUVAT`):** Solve for **Final Velocity (`v`)**, **Initial Velocity (`v₀`)**, **Acceleration (`a` in `m/s²`, `ft/s²`, or `g`)**, **Time (`t`)**, or **Time-Independent Final Velocity (`v = √(v₀² + 2aΔx)`)**, complete with parabolic `x(t)` and linear `v(t)` graphs.
3. **Multi-Leg Average Velocity vs. Speed:** Combine up to 8 trip segments with signed directions to contrast **Average Speed** ($\Sigma|\Delta d| / \Sigma\Delta t$) against **Vector Average Velocity** ($\Sigma\Delta d / \Sigma\Delta t$).

## Core Equations of 1D Motion

$$\text{Average Velocity: } v = \frac{\Delta d}{\Delta t} \qquad \text{Accelerated Velocity: } v = v_0 + a t$$

$$\text{Displacement: } \Delta x = v_0 t + \frac{1}{2} a t^2 \qquad \text{Time-Independent: } v^2 = v_0^2 + 2 a \Delta x$$

$$\text{Kinetic Energy: } E_k = \frac{1}{2} m v^2 \qquad \text{Linear Momentum: } p = m v$$

## Worked Real-World Physics Examples

### 1. The Commuter's Round Trip (Average Speed vs. Average Velocity)
Sarah drives `30 km` East to work in `0.5 h` (`60 km/h`) and drives `30 km` West home in `1.0 h` (`30 km/h`):
* **Total Path Distance:** `30 + 30 = 60 km` in `1.5 h` → **Average Speed = `40.0 km/h`** (not `(60 + 30) / 2 = 45 km/h` because she spent twice as long at the slower speed!).
* **Net Displacement:** `+30 km + (−30 km) = 0 km` → **Average Velocity = `0.0 km/h`**.

```mermaid
xychart-beta
    title "Round-Trip Commute: Displacement vs. Time"
    x-axis "Time (Hours)" [0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5]
    y-axis "Displacement from Home (km)" 0 --> 35
    line [0, 15, 30, 22.5, 15, 7.5, 0]
```

### 2. Usain Bolt's 100-Meter World Record (`v = Δd / Δt`)
Covering `100 m` in `9.58 s` produces an average velocity of **`10.44 m/s`** (`37.58 km/h` or `23.35 mph`). For a `94 kg` sprinter, that corresponds to **`5.12 kJ`** of kinetic energy and **`981.2 kg·m/s`** of linear momentum.

### 3. Highway Emergency Braking (`a = −7.5 m/s²`)
A `1,500 kg` car cruising at `30 m/s` (`108 km/h` / `67.1 mph`) brakes to a complete stop (`v = 0 m/s`) at `a = −7.5 m/s²`:
* **Stopping Time:** $t = (0 - 30) / (-7.5) = \mathbf{4.00\text{ s}}$
* **Braking Distance:** $\Delta x = \frac{1}{2}(30 + 0)(4.00) = \mathbf{60.0\text{ m}}$
* **Dissipated Kinetic Energy:** $E_k = \frac{1}{2}(1500)(30^2) = \mathbf{675.0\text{ kJ}}$

### 4. Free Fall Without Time (`v² = v₀² + 2gΔx`)
Dropping a ball from rest (`v₀ = 0`) from a `50 m` tower under Earth gravity (`a = 1 g = 9.80665 m/s²`) yields an impact velocity of $v = \sqrt{2 \times 9.80665 \times 50} = \mathbf{31.32\text{ m/s}}$ (`112.74 km/h` / `70.05 mph`) after **`3.19 s`**.

## Speed Conversion Cheat Sheet

| From Unit | To `m/s` | To `km/h` | To `mph` |
| :--- | :---: | :---: | :---: |
| **`1 m/s`** | `1` | `× 3.6` | `× 2.23694` |
| **`1 km/h`** | `÷ 3.6` (`× 0.27778`) | `1` | `× 0.62137` |
| **`1 mph`** | `× 0.44704` | `× 1.60934` | `1` |
| **`1 knot`** | `× 0.51444` | `× 1.852` | `× 1.15078` |
| **`1 Mach` (20°C air)** | `× 343.0` | `× 1,234.8` | `× 767.27` |
