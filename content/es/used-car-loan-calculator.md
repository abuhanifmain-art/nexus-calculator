---
title: "Calculadora de Préstamos de Autos Usados"
metaTitle: "Préstamo Auto Usado 2026 — Cuota, TAE y Regla 20/4"
description: "Calculadora de Préstamo Auto Usado 2026: cuota mensual, TAE efectiva, impuestos y trade-in, ratio LTV, regla 20/4/10, comparativa 36–72 meses y exportación CSV."
metaDescription: "Calculadora de Préstamo Auto Usado 2026: cuota mensual, TAE efectiva, impuestos y trade-in, ratio LTV, regla 20/4/10, comparativa 36–72 meses y exportación CSV."
faqs:
  - question: "¿Por qué los préstamos para autos usados tienen una tasa más alta que los de autos nuevos?"
    answer: "Los coches de ocasión carecen de las subvenciones directas de las financieras de marca y presentan mayor incertidumbre de valor residual ante impago. En 2026, la diferencia suele situarse entre 1,8 y 3,0 puntos porcentuales por encima de un vehículo nuevo equivalente."
  - question: "¿En qué consiste la regla 20/4/10 para financiar un coche usado?"
    answer: "Consiste en aportar al menos un 20 % de entrada o enganche (efectivo más valor de entrega), limitar el plazo a un máximo de 4 años (48 meses) y asegurarse de que la cuota más el seguro y el combustible no superen el 10 % de tus ingresos mensuales brutos."
  - question: "¿Qué límites de LTV, antigüedad y kilometraje imponen los bancos?"
    answer: "La mayoría de bancos y cooperativas fijan un tope de préstamo-valor (LTV) del 110 % al 120 % de la tasación de mercado (Ganvam/Eurotax o KBB), limitan el kilometraje a 160.000 km (100.000 millas) y exigen que el vehículo no supere los 10–12 años al liquidar la última cuota."
  - question: "¿Qué significa quedar 'bajo agua' (patrimonio negativo) en un préstamo de auto usado?"
    answer: "Ocurre cuando el saldo vivo del crédito supera el valor real de reventa del coche. Es muy habitual al financiar sin enganche a 60 o 72 meses con tasas superiores al 9 %, ya que el vehículo se deprecia más deprisa que la amortización inicial del capital."
  - question: "¿Cómo afecta entregar mi auto actual (trade-in) a los impuestos y al préstamo?"
    answer: "El valor neto de entrega (tasación menos deuda pendiente) reduce directamente el capital a financiar, y en muchas jurisdicciones el impuesto de venta se aplica únicamente sobre la diferencia neta. Si la deuda del coche anterior supera su valor de tasación, ese patrimonio negativo se suma al nuevo préstamo."
  - question: "¿Conviene financiar un seminuevo certificado (CPO) con tasa promocional o acudir al banco?"
    answer: "Compare siempre el coste total de bolsillo en el Modo 3. Si un seminuevo CPO cuesta 2.000 € más que un vehículo equivalente no certificado, una tasa promocional del 4,99 % puede seguir saliendo más cara que un préstamo bancario al 7,49 % sobre el coche más económico."
  - question: "¿Qué desventaja tiene la financiación con cuota final (globo / multiopción)?"
    answer: "Aunque reduce la mensualidad aparente, el importe de la cuota final permanece sin amortizarse durante todo el contrato generando intereses cada mes, lo que encarece los intereses totales en varios cientos de euros frente a un préstamo estándar al mismo plazo."
  - question: "¿Puedo amortizar anticipadamente mi préstamo de coche usado sin penalización?"
    answer: "En la Unión Europea la comisión por amortización anticipada en préstamos al consumo está limitada por ley al 1 % (o 0,5 % si falta menos de un año), y en gran parte de EE. UU. y Canadá los préstamos automotrices estándar no tienen penalización por abono anticipado."
---

Comprar un vehículo seminuevo de entre dos y cuatro años evita el tramo más brusco de la depreciación (`30 % a 40 %` del precio de fábrica), pero la financiación en el mercado de ocasión exige mayor disciplina numérica: las tasas de interés son más altas, los topes bancarios de **LTV (`<= 120 %`)** más estrictos y los plazos largos (`60–72` meses) disparan el riesgo de patrimonio negativo.

Esta **Calculadora de Préstamos de Autos Usados 2026** integra tres módulos especializados: el **Modo 1** obtiene cuota mensual o quincenal, impuestos y gastos de transferencia, valor neto de entrega (*trade-in* o patrimonio negativo), cuota final globo opcional, abonos extra, tabla comparativa `36/48/60/72` meses y exportación CSV; el **Modo 2** evalúa **LTV, edad/kilometraje, regla 20/4/10** y meses bajo agua; y el **Modo 3** enfrenta dos ofertas (seminuevo CPO vs. banco o préstamo estándar vs. cuota globo).

## Fórmulas clave: cuota amortizable, cuota globo y LTV bancario

La mensualidad de un préstamo automotriz (estándar con `B = 0` o con cuota final globo `B > 0`), el ratio préstamo-valor y la TAE efectiva responden a tres identidades directas:

$$M = \frac{(P - B) \cdot r(1 + r)^n}{(1 + r)^n - 1} + B \cdot r \qquad\Big|\qquad \text{LTV} = \frac{P}{\text{Valor de Tasación}} \times 100 \qquad\Big|\qquad \text{TAE} = \left(1 + \frac{\text{TIN}}{12}\right)^{12} - 1$$

- **Capital principal financiado (`P`):** `(Precio del auto + Impuestos + Registro/Gestoría) − Enganche − (Valor entrega − Deuda anterior)`. Calcule impuestos locales en nuestra [Calculadora de Impuesto sobre Ventas](/es/calculadoras/calculadora-impuesto-ventas) y la curva de pérdida de valor en la [Calculadora de Depreciación](/es/calculadoras/calculadora-depreciacion).
- **TAE efectiva vs. TIN nominal:** Incluso sin comisiones, la capitalización mensual eleva un `8,50 %` TIN a una **TAE efectiva del `8,84 %`** (compruebe comisiones de apertura en nuestra [Calculadora de TAE](/es/calculadoras/calculadora-tae)).

## Ejemplo práctico resuelto: SUV seminuevo de `22.000 €` a `48` meses

Suponga que negocia un SUV seminuevo de 3 años por **`22.000 €`**, entrega su coche anterior valorado en **`3.000 €`** (sin deuda), abona **`7 %`** de impuesto sobre la diferencia (`1.330 €`), **`370 €`** de registro/gestoría y aporta **`2.700 €`** de entrada en efectivo:

1. **Capital financiado (`P`):** `(22.000 − 3.000) + 1.330 + 370 − 2.700 =` **`18.000,00 €`** (`LTV = 83,7 %` sobre tasación de `21.500 €`).
2. **Cuota a `48` meses (`8,50 %` TIN / `8,84 %` TAE):** **`443,67 €/mes`**, con **`3.296,13 €`** de intereses totales y un desembolso al banco de **`21.296,13 €`**.
3. **Comparativa exacta de plazos (`36` a `72` meses sobre `18.000 €`):**

| Plazo del Préstamo | Tasa Habitual (TIN) | TAE Efectiva | Cuota Mensual | Intereses Totales | Desembolso Total |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **36 Meses (3 años)** | `7,90 %` | `8,19 %` | **`563,22 €`** | **`2.276,08 €`** | `20.276,08 €` |
| **48 Meses (4 años)** | `8,50 %` | `8,84 %` | **`443,67 €`** | **`3.296,13 €`** | `21.296,13 €` |
| **60 Meses (5 años)** | `9,25 %` | `9,65 %` | **`375,84 €`** | **`4.550,29 €`** | `22.550,29 €` |
| **72 Meses (6 años)** | `10,25 %` | `10,75 %` | **`335,74 €`** | **`6.173,19 €`** | `24.173,19 €` |

Estirar de `48` a `72` meses rebaja la cuota `107,93 €/mes`, pero **incrementa los intereses en `+2.877,06 €`** (`+87 %`) mientras el coche alcanza los 9 años de antigüedad.

## Cuatro trampas que encarecen la financiación de coches usados

1. **No llevar una oferta preaprobada del banco:** Los concesionarios suelen añadir entre `1,5` y `2,5` puntos de comisión de intermediación sobre la tasa base.
2. **Financiar seguros o garantías extendidas dentro del capital:** Sumar `1.800 €` en coberturas opcionales al capital implica pagar intereses compuestos sobre servicios de bajo valor.
3. **Alargar el plazo por encima de `48` meses sin entrada:** Conduce a meses "bajo agua" donde la deuda supera la tasación del vehículo.
4. **Superar el umbral saludable de endeudamiento familiar:** Verifique que la nueva cuota encaja en su economía con nuestra [Calculadora de Ratio Deuda-Ingreso](/es/calculadoras/calculadora-ratio-deuda-ingreso) y la [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto).

## Calculadoras automotrices y de préstamos relacionadas

Compare alternativas de compra, alquiler y financiación con nuestras herramientas verificadas:

- **Financiación de Vehículos:** [Calculadora de Préstamo de Auto](/es/calculadoras/calculadora-prestamo-auto), [Préstamos de Autos Nuevos](/es/calculadoras/calculadora-de-prestamos-de-autos-nuevos), [Calculadora de Arrendamiento (Leasing)](/es/calculadoras/calculadora-de-arrendamiento), [Reembolso vs. Bajo Interés](/es/calculadoras/calculadora-reembolso-vs-bajo-interes), [Préstamos de Motos](/es/calculadoras/calculadora-de-prestamos-de-motos), [Préstamos para Casas Rodantes](/es/calculadoras/calculadora-de-prestamos-para-casas-rodantes) y [Préstamo de Barco](/es/calculadoras/calculadora-prestamo-barco).
- **Créditos, TAE y Amortización:** [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos), [Préstamos Personales](/es/calculadoras/calculadora-prestamos-personales), [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion), [Calculadora de TAE](/es/calculadoras/calculadora-tae), [Calculadora de Pagos](/es/calculadoras/calculadora-de-pagos), [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes), [Calculadora de Interés](/es/calculadoras/calculadora-de-interes) y [Consolidación de Deuda](/es/calculadoras/calculadora-de-consolidacion-de-deuda).
- **Impuestos, Depreciación y Presupuesto:** [Calculadora de Depreciación](/es/calculadoras/calculadora-depreciacion), [Impuesto sobre Ventas](/es/calculadoras/calculadora-impuesto-ventas), [Ratio Deuda-Ingreso](/es/calculadoras/calculadora-ratio-deuda-ingreso), [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto), [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), [Calculadora Financiera](/es/calculadoras/calculadora-financiera) y [Pago de Tarjetas de Crédito](/es/calculadoras/pago-tarjetas-de-credito).
