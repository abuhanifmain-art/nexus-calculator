---
metaTitle: "Calculadora TIR 2026: VAN, TIRM, XIRR y Payback"
metaDescription: "Calculadora financiera 2026 de TIR, TIRM, XIRR y VAN: analiza flujos irregulares, múltiples TIR, WACC, Índice de Rentabilidad, MOIC y plazo de recuperación."
faqs:
  - question: "¿Qué es la Tasa Interna de Retorno (TIR) y cómo se vincula con el VAN?"
    answer: "La TIR es la tasa de descuento anual que iguala a cero el Valor Actual Neto (VAN) de todos los flujos de caja de un proyecto. Una inversión crea valor cuando su TIR supera tu costo de capital (WACC). En un proyecto de USD 100.000 que devuelve USD 30.000 a USD 50.000 en cinco años, la TIR es 25,75 por ciento con VAN de +USD 56.643,43 al 8 por ciento WACC."
  - question: "¿Por qué la TIR Modificada (TIRM / MIRR) es más realista que la TIR tradicional?"
    answer: "La TIR tradicional asume que cada flujo intermedio se reinvierte a la propia TIR del proyecto (por ejemplo 25,75 por ciento), inflando el rendimiento esperado. La TIRM reinvierte los flujos positivos a una tasa realista de mercado y descuenta los egresos a tu tasa de financiación, ajustando ese mismo proyecto al 18,14 por ciento TIRM al 8 por ciento."
  - question: "¿Cuándo conviene usar XIRR en lugar de la TIR periódica?"
    answer: "Usa XIRR siempre que los aportes de capital o distribuciones ocurran en fechas de calendario irregulares. XIRR aplica exponentes exactos base 365 días: aportes de -USD 100.000 (ene 2026) y -USD 25.000 (ago 2026) más tres cobros (+45k, +55k, +95k) arrojan 22,75 por ciento XIRR y +USD 32.831,68 XNPV al 10 por ciento."
  - question: "¿Por qué un proyecto puede presentar múltiples TIR según la Regla de Descartes?"
    answer: "Cuando los flujos cambian de signo más de una vez (por ejemplo un gasto final de desmantelamiento o CapEx tardío), la curva del VAN puede cruzar el cero varias veces. En flujos (-100.000, +230.000, -132.000) existen dos raíces exactas al 10,00 por ciento y 20,00 por ciento; en esos casos decide usando VAN (+USD 127,55 al 12 por ciento) y TIRM única (7,95 por ciento)."
  - question: "¿Cómo complementan el MOIC y el Índice de Rentabilidad (PI) a la TIR?"
    answer: "La TIR mide la velocidad de capitalización anual, el MOIC mide cuántas veces multiplicas tu dinero total (2,00x en el caso CapEx) y el Índice de Rentabilidad (PI = 1,57x) mide cuánto valor presente genera cada unidad invertida."
  - question: "¿Qué diferencia hay entre Payback Simple y Payback Descontado?"
    answer: "El Payback Simple cuenta los años nominales hasta recuperar el desembolso inicial (2,88 años en nuestro ejemplo de USD 100.000). El Payback Descontado descuenta cada flujo al WACC antes de acumular, mostrando la recuperación económica real (3,32 años al 8 por ciento)."
  - question: "¿Puede la TIR contradecir al VAN al comparar proyectos mutuamente excluyentes?"
    answer: "Sí. Un proyecto más pequeño o de cobro rápido puede exhibir mayor TIR porcentual mientras un proyecto más grande genera mucho más VAN absoluto. En finanzas corporativas, el VAN máximo siempre prevalece cuando los proyectos compiten entre sí."
  - question: "¿En qué se diferencia la TIR del CAGR en carteras de inversión?"
    answer: "El CAGR mide la tasa compuesta entre un saldo inicial y uno final sin movimientos intermedios. La TIR y el XIRR ponderan exactamente el monto y la fecha de cada depósito o retiro realizado durante el horizonte."
---

# Calculadora TIR 2026: Tasa Interna de Retorno, TIRM, XIRR, VAN y Payback

La **Tasa Interna de Retorno (TIR / IRR)**, la **TIR Modificada (TIRM / MIRR)** y el **XIRR para fechas irregulares** son las métricas estándar para evaluar proyectos empresariales, capital privado e inversiones inmobiliarias. Sin embargo, mirar únicamente la TIR puede llevar a decisiones erróneas si no contrastas el resultado con el **Valor Actual Neto (VAN)** al WACC, la **tasa realista de reinversión**, las alertas de **múltiples TIR** y el **Payback descontado**.

Complementa este motor financiero con nuestra [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente), [Valor Futuro](/es/calculadoras/calculadora-valor-futuro), [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr) y [Calculadora de ROI](/es/calculadoras/calculadora-de-roi).

## Fórmula de TIR, XIRR y Valor Actual Neto (VAN)

La TIR resuelve la tasa anual exacta `r` que anula el VAN, mientras que **XIRR** pondera cada flujo de caja según los días reales transcurridos sobre una base de `365` días (idéntica a `=TIR.NO.PER()` en Excel):

$$\text{VAN}(r) = \sum_{i=0}^{n} \frac{\text{FC}_{i}}{(1 + r)^{(d_i - d_0)/365}} = 0$$

## Benchmarks Verificados 2026: CapEx, Inmobiliaria, Múltiples Raíces y XIRR

| Caso de Inversión (Motor 2026) | Flujos de Caja | WACC | TIR / XIRR | TIRM | VAN / XNPV | PI / MOIC | Payback Simple / Desc. |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Expansión CapEx (`USD 100k`)** | `-100k`, `+30k`, `+35k`, `+40k`, `+45k`, `+50k` | 8,0% | **25,75%** | **18,14%** | **+USD 56.643** | `1,57x` / `2,00x` | `2,88` a / `3,32` a |
| **Inmobiliaria Value-Add (`USD 250k`)** | `-250k`, `+18k`, `+20k`, `+22k`, `+24k`, `+320k` | 10,0% | **11,43%** | **10,76%** | **+USD 14.509** | `1,06x` / `1,62x` | `4,52` a / `4,93` a |
| **Flujos No Convencionales (`2` cambios)** | `-100k`, `+230k`, `-132k` | 12,0% | **10,0% y 20,0%** | **7,95%** | **+USD 128** | Alerta | Múltiples Raíces |
| **Capital Privado XIRR Irregular** | `Ene-26 -100k`, `Ago-26 -25k`, `Abr-27 +45k`, `Feb-28 +55k`, `Ene-29 +95k` | 10,0% | **22,75%** | — | **+USD 32.832** | `1,27x` / `1,56x` | Beneficio `+USD 70k` |

## Integra TIR y VAN con Análisis Inmobiliario, Empresarial y de Cartera

- **Inversión Inmobiliaria:** Evalúa la TIR apalancada junto al [Cap Rate](/es/calculadoras/calculadora-de-cap-rate), [Propiedad en Alquiler](/es/calculadoras/calculadora-propiedad-alquiler), [Bienes Raíces](/es/calculadoras/calculadora-bienes-raices) y [Alquilar vs. Comprar](/es/calculadoras/calculadora-alquilar-vs-comprar).
- **Finanzas Corporativas y Deuda:** Modela márgenes, escudos fiscales y cuotas con el [Punto de Equilibrio](/es/calculadoras/calculadora-de-punto-de-equilibrio), [Margen](/es/calculadoras/calculadora-de-margen), [Depreciación](/es/calculadoras/calculadora-depreciacion), [Préstamos Comerciales](/es/calculadoras/calculadora-prestamos-comerciales), [Amortización](/es/calculadoras/calculadora-de-amortizacion) y [Calculadora Financiera](/es/calculadoras/calculadora-financiera).
- **Comparativa con Mercados y Renta Fija:** Contrasta proyectos frente a activos públicos e inflación mediante [Inversiones](/es/calculadoras/calculadora-de-inversiones), [Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), [Bonos](/es/calculadoras/calculadora-de-bonos), [Reinversión de Dividendos](/es/calculadoras/calculadora-de-reinversion-de-dividendos), [Rendimiento Promedio](/es/calculadoras/calculadora-rendimiento-promedio), [Inflación](/es/calculadoras/calculadora-de-inflacion), [Crecimiento 401(k)](/es/calculadoras/calculadora-de-crecimiento-401k) y [Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto).

## Preguntas Frecuentes

### ¿Qué es la Tasa Interna de Retorno (TIR) y cómo se vincula con el VAN?

La TIR es la tasa de descuento anual que iguala a cero el Valor Actual Neto (VAN) de todos los flujos de caja de un proyecto. Una inversión crea valor cuando su TIR supera tu costo de capital (WACC). En un proyecto de `USD 100.000` que devuelve `USD 30.000` a `USD 50.000` en cinco años, la TIR es `25,75%` con VAN de `+USD 56.643,43` al `8%` WACC.

### ¿Por qué la TIR Modificada (TIRM / MIRR) es más realista que la TIR tradicional?

La TIR tradicional asume que cada flujo intermedio se reinvierte a la propia TIR del proyecto (por ejemplo `25,75%`), inflando el rendimiento esperado. La TIRM reinvierte los flujos positivos a una tasa realista de mercado y descuenta los egresos a tu tasa de financiación, ajustando ese mismo proyecto al `18,14%` TIRM al `8%`.

### ¿Cuándo conviene usar XIRR en lugar de la TIR periódica?

Usa XIRR siempre que los aportes de capital o distribuciones ocurran en fechas de calendario irregulares. XIRR aplica exponentes exactos base `365` días: aportes de `-USD 100.000` (ene 2026) y `-USD 25.000` (ago 2026) más tres cobros (`+45k`, `+55k`, `+95k`) arrojan `22,75%` XIRR y `+USD 32.831,68` XNPV al `10%`.

### ¿Por qué un proyecto puede presentar múltiples TIR según la Regla de Descartes?

Cuando los flujos cambian de signo más de una vez (por ejemplo un gasto final de desmantelamiento o CapEx tardío), la curva del VAN puede cruzar el cero varias veces. En flujos `(-100.000, +230.000, -132.000)` existen dos raíces exactas al `10,00%` y `20,00%`; en esos casos decide usando VAN (`+USD 127,55` al `12%`) y TIRM única (`7,95%`).

### ¿Cómo complementan el MOIC y el Índice de Rentabilidad (PI) a la TIR?

La TIR mide la velocidad de capitalización anual, el MOIC mide cuántas veces multiplicas tu dinero total (`2,00x` en el caso CapEx) y el Índice de Rentabilidad (`PI = 1,57x`) mide cuánto valor presente genera cada unidad invertida.

### ¿Qué diferencia hay entre Payback Simple y Payback Descontado?

El Payback Simple cuenta los años nominales hasta recuperar el desembolso inicial (`2,88` años en nuestro ejemplo de `USD 100.000`). El Payback Descontado descuenta cada flujo al WACC antes de acumular, mostrando la recuperación económica real (`3,32` años al `8%`).

### ¿Puede la TIR contradecir al VAN al comparar proyectos mutuamente excluyentes?

Sí. Un proyecto más pequeño o de cobro rápido puede exhibir mayor TIR porcentual mientras un proyecto más grande genera mucho más VAN absoluto. En finanzas corporativas, el VAN máximo siempre prevalece cuando los proyectos compiten entre sí.

### ¿En qué se diferencia la TIR del CAGR en carteras de inversión?

El CAGR mide la tasa compuesta entre un saldo inicial y uno final sin movimientos intermedios. La TIR y el XIRR ponderan exactamente el monto y la fecha de cada depósito o retiro realizado durante el horizonte.
