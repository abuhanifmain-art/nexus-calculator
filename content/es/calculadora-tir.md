---
title: "Calculadora TIR y VAN"
description: "Calcula gratis la Tasa Interna de Retorno (TIR), TIR Modificada (TIRM), XIRR para fechas irregulares, Valor Actual Neto (VAN), Índice de Rentabilidad y Payback."
metaTitle: "Calculadora TIR y VAN 2026 — TIRM, XIRR y Payback"
metaDescription: "Calcula gratis la Tasa Interna de Retorno (TIR), TIR Modificada (TIRM), XIRR con fechas irregulares, VAN, Índice de Rentabilidad y tabla DCF."
metaKeywords: "calculadora tir, calcular la tir, calculadora tir y van, tasa interna de retorno, calculadora tirm mirr, xirr fechas irregulares, payback descontado"
faqs:
  - question: "¿Qué se considera una 'buena' Tasa Interna de Retorno (TIR)?"
    answer: "Una TIR es atractiva siempre que supere el coste de capital (WACC) o la tasa mínima exigida (hurdle rate) ajustada al riesgo. En inmuebles residenciales suele situarse entre el 8% y el 12%, en proyectos corporativos entre el 12% y el 18% y en capital riesgo (VC) por encima del 25%."
  - question: "¿Cuál es la diferencia entre TIR, TIRM (MIRR) y XIRR?"
    answer: "La TIR tradicional asume periodos regulares (anuales, trimestrales o mensuales) y supone que los flujos positivos se reinvierten a la propia TIR. La TIRM (TIR Modificada) corrige ese supuesto usando tasas realistas de financiación y reinversión. El XIRR calcula la rentabilidad anual exacta para fechas de calendario irregulares (base 365 días, idéntica a =TIR.NO.PER() en Excel)."
  - question: "¿Por qué pueden existir múltiples TIR en un mismo proyecto?"
    answer: "Según la regla de los signos de Descartes, si los flujos de caja cambian de signo más de una vez (por ejemplo, una inversión inicial y un gasto CapEx importante en el año 3), la ecuación del VAN puede cruzar cero en varios puntos. Nuestra calculadora detecta automáticamente múltiples cambios de signo y te muestra la TIRM y el VAN."
  - question: "¿En qué se diferencian la TIR, el VAN y el ROI?"
    answer: "El ROI mide el porcentaje total ganado sin considerar el valor del dinero en el tiempo. La TIR indica la tasa anual compuesta donde el VAN es cero, mientras que el VAN muestra el importe monetario exacto de riqueza creada hoy a tu tasa de descuento."
  - question: "¿Qué son el Índice de Rentabilidad (IR) y el Múltiplo de Capital (MOIC)?"
    answer: "El Índice de Rentabilidad (IR = VP de Entradas ÷ VP de Salidas) mide el valor actual generado por cada euro invertido (IR > 1 equivale a VAN positivo). El MOIC (Entradas Totales ÷ Salidas Totales) indica cuántas veces multiplicas el capital invertido."
  - question: "¿Afecta la tasa de descuento (WACC) al valor de la TIR?"
    answer: "No. La TIR depende exclusivamente del importe y momento de los flujos de caja. Sin embargo, la tasa de descuento determina directamente el VAN, el Índice de Rentabilidad, el Payback descontado y si el proyecto supera tu umbral de rentabilidad."
  - question: "¿Qué diferencia hay entre el Payback simple y el Payback descontado?"
    answer: "El Payback simple calcula los años exactos hasta recuperar el desembolso inicial con flujos nominales. El Payback descontado actualiza primero cada flujo futuro según tu WACC para medir la recuperación real en valor presente."
  - question: "¿Por qué aparece 'Sin Solución Real' en algunos flujos de caja?"
    answer: "Para que exista una TIR real se necesita al menos un flujo negativo (inversión) y al menos un flujo positivo (retorno). Si todos los flujos tienen el mismo signo, el VAN nunca cruza cero."
---

## Guía Completa de la Calculadora TIR, TIRM, XIRR y VAN (2026)

La **Tasa Interna de Retorno (TIR)** es el tipo de descuento compuesto anualizado que iguala a cero el **Valor Actual Neto (VAN)** de todos los flujos de caja de una inversión. Nuestra herramienta profesional combina un motor numérico híbrido sin divergencias con **TIR Modificada (TIRM)**, **XIRR para fechas irregulares**, **Índice de Rentabilidad (IR)**, **Múltiplo de Capital (MOIC)**, **Payback simple y descontado**, **Perfil del VAN**, pegado masivo desde Excel y exportación CSV.

### Fórmulas Fundamentales

1. **Tasa Interna de Retorno (TIR):** Halla la tasa $r$ que resuelve:
   $$\text{VAN}(r) = \sum_{t=0}^{n} \frac{CF_t}{(1+r)^t} = 0$$
2. **XIRR (Fechas Irregulares — Excel `=TIR.NO.PER`):** Usa días exactos $(d_i - d_0)/365$:
   $$\text{XNPV}(r) = \sum_{i=0}^{n} \frac{CF_i}{(1+r)^{(d_i - d_0)/365}} = 0$$
3. **TIR Modificada (TIRM / MIRR):** Aplica una tasa de financiación $r_f$ a los flujos negativos y una tasa de reinversión $r_r$ a los positivos:
   $$\text{TIRM} = \left(\frac{\text{VF}(\text{Flujos Positivos},\, r_r)}{-\text{VP}(\text{Flujos Negativos},\, r_f)}\right)^{\frac{1}{n}} - 1$$

### Ejemplo Práctico: Inversión Inmobiliaria a 5 Años (100.000 €)

Con una compra inicial de **100.000 €**, rentas netas de **8.000 €** del Año 1 al Año 4 y una venta en el Año 5 por **120.000 €** más la renta anual (`128.000 €`), con un coste de capital del **8 %**:
- **TIR:** **11,20 %** (supera el 8 % exigido en `+3,20` puntos porcentuales)
- **TIRM (8 % / 8 %):** **10,79 %**
- **VAN al 8 %:** **13.612 €** · **IR:** **1,14×** · **MOIC:** **1,60×**

### Calculadoras Financieras e Inmobiliarias Relacionadas

Complementa tu análisis de rentabilidad con nuestra [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente), [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), [Calculadora de Cap Rate](/es/calculadoras/calculadora-de-cap-rate) y [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion).
