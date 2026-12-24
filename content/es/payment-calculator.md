---
title: "Calculadora de Pagos"
metaTitle: "Calculadora de Pagos 2026 — Cuota y Amortización"
description: "Calcula cuotas mensuales fijas, el plazo exacto para una cuota objetivo, el ahorro de pagos quincenales, amortización anticipada y cuadro de amortización CSV."
metaDescription: "Calculadora de pagos 2026: cuota mensual fija, cálculo inverso de plazo por presupuesto, pagos quincenales acelerados, abonos a capital y cuadro CSV."
metaKeywords: "calculadora de pagos 2026, calcular cuota mensual, pago mensual prestamo, plazo por cuota fija, pagos quincenales, cuadro amortizacion"
faqs:
  - question: "¿Por qué al principio del préstamo pago más intereses y menos capital?"
    answer: "En el sistema de amortización francés de cuota fija, el interés de cada mes se calcula sobre el capital vivo pendiente. Al comienzo del contrato la deuda es máxima, por lo que los intereses absorben una porción mayor; conforme cada cuota amortiza principal, los intereses bajan y el repago de capital se acelera."
  - question: "¿Cómo calcular cuántos meses tardaré en pagar un préstamo si ya sé mi cuota mensual máxima?"
    answer: "Utilice la pestaña «Plazo por Cuota Fija» e introduzca su cuota objetivo C. Siempre que C supere el interés del primer mes (P × r), el plazo exacto viene dado por n = ln(C ÷ (C − P × r)) ÷ ln(1 + r). También podrá comparar aumentos de cuota del +10 %, +25 % y +50 %."
  - question: "¿Cómo afecta a mi pago mensual elegir un plazo de devolución más largo?"
    answer: "Ampliar el plazo reduce la cuota mensual porque distribuye el capital entre más vencimientos, pero multiplica el coste financiero total. En 18.000 € al 7,20 % TIN, pasar de 36 a 72 meses rebaja la cuota de 557,44 € a 308,61 €, pero más que duplica los intereses totales (de 2.067,67 € a 4.220,19 €)."
  - question: "¿Qué diferencia existe entre el TIN y la TAE al calcular mis pagos?"
    answer: "El Tipo de Interés Nominal (TIN) es el porcentaje exacto con el que se calcula la cuota mensual de capital e intereses. La Tasa Anual Equivalente (TAE, o CAT en Latinoamérica) incorpora además la capitalización compuesta anual y todas las comisiones o gastos obligatorios."
  - question: "¿Qué ocurre con mis pagos si realizo un abono extraordinario a capital?"
    answer: "Al realizar una amortización anticipada parcial puede elegir entre reducir la cuota futura o recortar el plazo manteniendo la misma cuota. Recortar plazo elimina los últimos meses de devengo compuesto y maximiza el ahorro total de intereses."
  - question: "¿Conviene más hacer pagos quincenales acelerados que pagos mensuales estándar?"
    answer: "Dividir la cuota mensual en dos y abonar cada 14 días suma 26 medios pagos al año — equivalente a 13 mensualidades completas en lugar de 12. Esa mensualidad extra anual amortiza directamente capital y recorta varios meses de plazo e intereses."
  - question: "¿Cómo calcula la herramienta un crédito promocional al 0 % de interés?"
    answer: "Cuando el tipo de interés es 0 %, la fórmula francesa clásica provocaría una división entre cero. Nuestro motor conmuta automáticamente a amortización lineal exacta (Cuota = Capital ÷ Meses) con 0,00 € en intereses."
  - question: "¿Qué debo verificar en España o la UE antes de cancelar anticipadamente un préstamo?"
    answer: "La Ley de Contratos de Crédito al Consumo limita la compensación por amortización anticipada a un máximo del 1,0 % del capital amortizado si queda más de un año de plazo, o del 0,5 % si falta un año o menos."
---

Planificar cualquier compromiso de financiación —compra de un vehículo, reforma del hogar, equipamiento profesional o reunificación de deudas— exige conocer con exactitud tanto la **cuota periódica** como el **interés acumulado**. Nuestra **Calculadora de Pagos 2026** integra tres modos interactivos en tiempo real: **(1) Cuota a Plazo Fijo** (con entrada/pago inicial, tipo 0 %, abonos extraordinarios y exportación CSV), **(2) Cálculo Inverso de Plazo por Cuota Fija** y **(3) Acelerador de Pagos Quincenales**. También puede comparar escenarios completos en nuestra [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos), la [Calculadora de Préstamos Personales](/es/calculadoras/calculadora-prestamos-personales) o la [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion).

---

## 1. Fórmula de Amortización Francesa y Cálculo Inverso de Plazo

En el sistema francés de cuotas constantes, la mensualidad fija ($C$) y el número de meses ($n$) para un presupuesto mensual conocido se calculan mediante:

$$C = P \times \frac{r(1 + r)^n}{(1 + r)^n - 1}, \qquad n = \frac{\ln\left(\frac{C}{C - P \cdot r}\right)}{\ln(1 + r)}$$

- **$P$**: Capital neto financiado (`Importe − Pago Inicial`).
- **$r$**: Tasa periódica mensual (`TIN anual ÷ 12 ÷ 100`, o bien capitalización semestral canadiense `(1 + TIN/2)^(1/6) − 1`).
- **$n$**: Número total de mensualidades (`Años × 12`).

Si desea incluir comisiones de apertura o contrastar la tasa efectiva anual real, consulte la [Calculadora de TAE](/es/calculadoras/calculadora-tae), la [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes) y la [Calculadora de Interés](/es/calculadoras/calculadora-de-interes).

---

## 2. Ejemplo Práctico Verificado: Préstamo de 18.000 € al 7,20 % TIN

Supongamos que financia **18.000,00 €** al **7,20 % TIN anual** durante **4 años (48 meses)**:

1. **Tasa mensual:** `r = 0,072 ÷ 12 = 0,006` (`0,60 %` mensual).
2. **Cuota mensual fija:** **432,70 €/mes**.
3. **Desglose del Mes 1:** Intereses = `108,00 €`, amortización de capital = `324,70 €`, saldo pendiente = `17.675,30 €`.
4. **Total desembolsado en 48 meses:** **20.769,82 €**, de los cuales **2.769,82 €** corresponden a intereses nominales (`15,39 %` del capital).

---

## 3. Tabla Comparativa Verificada: Plazos para 18.000 € al 7,20 % TIN

| Plazo | Cuotas ($n$) | Pago Mensual | Interés Total | Total Pagado | Sobrecosto Financiero |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **2 años** | 24 meses | 807,54 € | 1.380,95 € | 19.380,95 € | +7,67 % sobre capital |
| **3 años** | 36 meses | 557,44 € | 2.067,67 € | 20.067,67 € | +11,49 % sobre capital |
| **4 años** | 48 meses | 432,70 € | 2.769,82 € | 20.769,82 € | +15,39 % sobre capital |
| **5 años** | 60 meses | 358,12 € | 3.487,35 € | 21.487,35 € | +19,37 % sobre capital |
| **6 años** | 72 meses | 308,61 € | 4.220,19 € | 22.220,19 € | +23,45 % sobre capital |

Alargar el plazo de 36 a 72 meses reduce la mensualidad en **248,83 €**, pero **más que duplica** los intereses acumulados (de `2.067,67 €` a `4.220,19 €`).

---

## 4. Claves para Optimizar sus Pagos y Proteger su Liquidez

- **Controle su endeudamiento global por debajo del 35 %:** Antes de comprometer una nueva cuota, valide su capacidad de pago en la [Calculadora Ratio Deuda-Ingreso](/es/calculadoras/calculadora-ratio-deuda-ingreso), la [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto) y la [Calculadora de Salario](/es/calculadoras/calculadora-de-salario).
- **Evalúe reunificar tarjetas revolving de alto interés:** Compare el coste de tarjetas rotativas frente a cuotas fijas en la [Calculadora de Consolidación de Deuda](/es/calculadoras/calculadora-de-consolidacion-de-deuda), la [Calculadora de Pago de Deudas](/es/calculadoras/calculadora-pago-deudas), el [Pago Mínimo de Tarjeta](/es/calculadoras/calculadora-de-pago-minimo-de-tarjeta-de-credito) y el [Pago de Tarjetas de Crédito](/es/calculadoras/pago-tarjetas-de-credito).
- **Recorte plazo al realizar abonos extraordinarios:** Aplicar sus ahorros extraordinarios a reducir duración (en lugar de cuota) maximiza el interés ahorrado desde el primer mes.

---

## Calculadoras Financieras y de Préstamos Relacionadas

- **Préstamos, Tasas y Amortización:** [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos) · [Préstamos Personales](/es/calculadoras/calculadora-prestamos-personales) · [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion) · [Calculadora de TAE](/es/calculadoras/calculadora-tae) · [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes) · [Calculadora de Interés](/es/calculadoras/calculadora-de-interes) · [Calculadora Financiera](/es/calculadoras/calculadora-financiera)
- **Vehículos, Vivienda y Empresas:** [Préstamo de Auto](/es/calculadoras/calculadora-prestamo-auto) · [Calculadora de Leasing](/es/calculadoras/calculadora-de-arrendamiento) · [Préstamo Autocaravana](/es/calculadoras/calculadora-de-prestamos-para-casas-rodantes) · [Préstamo de Barco](/es/calculadoras/calculadora-prestamo-barco) · [Préstamo de Moto](/es/calculadoras/calculadora-de-prestamos-de-motos) · [Préstamos Estudiantiles](/es/calculadoras/calculadora-prestamos-estudiantiles) · [Préstamos Comerciales](/es/calculadoras/calculadora-prestamos-comerciales) · [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas)
- **Deudas, Presupuesto e Ingresos:** [Consolidación de Deuda](/es/calculadoras/calculadora-de-consolidacion-de-deuda) · [Pago de Deudas](/es/calculadoras/calculadora-pago-deudas) · [Pago Mínimo de Tarjeta](/es/calculadoras/calculadora-de-pago-minimo-de-tarjeta-de-credito) · [Pago de Tarjetas de Crédito](/es/calculadoras/pago-tarjetas-de-credito) · [Ratio Deuda-Ingreso](/es/calculadoras/calculadora-ratio-deuda-ingreso) · [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto) · [Calculadora de Salario](/es/calculadoras/calculadora-de-salario)
