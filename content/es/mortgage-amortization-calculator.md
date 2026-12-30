---
slug: mortgage-amortization-calculator
title: "Calculadora de Amortización de Hipoteca (2026): Cuadro Mensual y Pagos Extra"
metaTitle: "Amortización de Hipoteca 2026 — Cuadro Mensual"
metaDescription: "Calculadora de amortización de hipoteca 2026: genera tabla mensual y anual, simula pagos extra, calcula el punto de inflexión, compara 15–30 años y exporta CSV."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "¿Qué muestra un cuadro de amortización hipotecaria bajo el sistema francés?"
    answer: "El cuadro de amortización desglosa cada cuota mensual fija en intereses y amortización de capital desde el mes 1 hasta liquidar la deuda. Como los intereses se calculan cada mes sobre el capital pendiente, al inicio casi toda la cuota son intereses: en una hipoteca de 400.000 USD al 7,00 % a 30 años (cuota 2.661,21 USD), el mes 1 destina 2.333,33 USD (87,7 %) a intereses y solo 327,88 USD (12,3 %) a capital."
  - question: "¿En qué mes se alcanza el punto de inflexión de la amortización?"
    answer: "El punto de inflexión es el mes exacto en el que la parte de capital amortizado supera por primera vez a los intereses de la cuota. En un préstamo de 400.000 USD al 7,00 % a 30 años no llega hasta el mes 242 (más de 20 años después), mientras que en una hipoteca a 15 años se alcanza ya en el mes 62."
  - question: "¿Cuánto ahorra el pago quincenal acelerado en una hipoteca a 30 años?"
    answer: "Abonar media cuota cada dos semanas equivale a 26 medios pagos anuales (13 cuotas completas al año), lo que suma 221,77 USD/mes extra en una hipoteca de 400.000 USD al 7,00 %. Este ajuste reduce el plazo de 360 a 285 meses (6 años y 3 meses menos) y ahorra 136.565,95 USD en intereses totales."
  - question: "¿Qué impacto tienen las amortizaciones anticipadas mensuales y anuales?"
    answer: "Cada euro o dólar extra aplicado directamente a reducir capital elimina para siempre los intereses futuros asociados. Sumar 300 USD/mes más 2.000 USD anuales en una hipoteca de 400.000 USD al 7,00 % a 30 años acorta el préstamo a 237 meses (10 años y 3 meses menos), rebaja el saldo al año 10 de 343.249,53 USD a 263.390,48 USD y ahorra 218.437,98 USD en intereses."
  - question: "¿Cuándo conviene amortizar capital reduciendo plazo frente a reducir cuota?"
    answer: "Reducir plazo siempre ahorra muchos más intereses acumulados porque mantiene una devolución rápida del capital pendiente cada mes. Reducir cuota solo es preferible cuando priorizas aliviar la liquidez mensual ante una subida de tipos o un cambio de ingresos."
  - question: "¿Cuándo desaparece el seguro hipotecario PMI en préstamos con baja entrada?"
    answer: "En hipotecas convencionales estadounidenses con menos del 20 % de entrada, el prestatario puede solicitar la baja del PMI al bajar del 80 % de LTV sobre el valor original, y el banco debe cancelarlo automáticamente al alcanzar el 78 % LTV. Los pagos anticipados de capital adelantan varios años ese hito."
  - question: "¿En qué se diferencia la capitalización semestral canadiense del sistema mensual europeo y estadounidense?"
    answer: "En Europa y Estados Unidos el tipo mensual equivale a TIN / 12, mientras que en Canadá las hipotecas fijas capitalizan semestralmente mediante (1 + i/2)^(1/6) - 1. En 400.000 CAD al 5,50 % a 25 años, el tipo mensual efectivo baja al 0,4532 %, dejando una cuota de 2.441,57 CAD y un saldo de 356.750,00 CAD a los 5 años."
  - question: "¿Cómo funciona el modelo alemán de tasa de amortización inicial (Tilgungssatz)?"
    answer: "En Alemania se pacta una anualidad constante sumando tipo de interés más Tilgung inicial. En 350.000 EUR al 3,60 % con 2,0 % de Tilgung inicial (1.633,33 EUR/mes), el pago dura 344 meses y deja 265.891,66 EUR pendientes a los 10 años; elevar la Tilgung al 3,0 % más 5.000 EUR/año de amortización extra reduce ese saldo a 164.744,95 EUR."
---

Entender cómo desciende realmente el capital pendiente de una hipoteca mes a mes es clave para ahorrar decenas de miles de euros o dólares. Bajo el **sistema de amortización francés** (cuota constante), la mayoría de los compradores se fijan únicamente en la mensualidad inicial sin advertir que, en los primeros años de un préstamo largo, la mayor parte del recibo paga intereses al banco y apenas construye patrimonio.

Nuestra **Calculadora de Amortización de Hipoteca 2026** genera el cuadro completo mensual y anual, identifica el **punto de inflexión** exacto, simula pagos extra mensuales, amortizaciones anuales (*Sondertilgung*), aportaciones puntuales y modalidad quincenal, incorpora la **capitalización semestral canadiense**, el modo de **Tilgung inicial alemán**, la baja automática del PMI al 78 % LTV y la exportación directa en formato CSV.

## Fórmula de Amortización de Cuota Constante (Sistema Francés)

La cuota fija mensual de capital e intereses (`M`) se calcula a partir del capital financiado `P`, el tipo de interés mensual `r` y el número total de mensualidades `n`:

$$M = P \cdot \frac{r(1+r)^n}{(1+r)^n - 1}$$

En España, la Eurozona y Estados Unidos, `r = TIN / 12`. En hipotecas canadienses a tipo fijo, la capitalización semestral fija `r = (1 + TIN / 2)^(1/6) - 1`. En cada cuota `k`, el banco cobra `Interés_k = Capital_pendiente × r`, y únicamente la diferencia `Amortización_k = M - Interés_k` reduce la deuda viva.

Si deseas comparar distintos tipos de préstamos o simular escenarios complementarios, utiliza también nuestra [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas), la [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion), la [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos) y la [Calculadora de Pagos](/es/calculadoras/calculadora-de-pagos).

## Escenarios Verificados de Amortización en 2026

La siguiente tabla muestra los resultados exactos del motor sobre una hipoteca base de 400.000 USD al 7,00 % nominal (vivienda de 500.000 USD, 80 % LTV), comparando plazos de 15 a 30 años y estrategias de aceleración:

| Escenario (400.000 USD al 7,00 %) | Cuota Mensual (+ Extra) | Mes 1: Capital / Interés | Mes de Inflexión (`k*`) | Saldo al Año 10 | Duración Real | Intereses Totales (Ahorro) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Base a 30 Años** | 2.661,21 USD | 327,88 / 2.333,33 USD | Mes 242 | 343.249,53 USD | 30 años 0 m | 558.035,59 USD (0 USD) |
| **Quincenal (Bi-Weekly)** | 2.661,21 (+221,77 eq.) | 327,88 + extra / 2.333,33 | Mes 167 | 304.864,95 USD | 23 años 9 m | 421.469,64 USD (136.565,95 USD) |
| **+300 USD/mes y +2.000 USD/año** | 2.961,21 (+2.000/año) | 627,88 / 2.333,33 USD | Mes 12 | 263.390,48 USD | 19 años 9 m | 339.597,61 USD (218.437,98 USD) |
| **Plazo Fijo a 25 Años** | 2.827,12 USD | 493,78 / 2.333,33 USD | Mes 182 | 314.533,59 USD | 25 años 0 m | 448.135,04 USD (109.900,56 USD) |
| **Plazo Fijo a 20 Años** | 3.101,20 USD | 767,86 / 2.333,33 USD | Mes 122 | 267.094,68 USD | 20 años 0 m | 344.286,98 USD (213.748,61 USD) |
| **Plazo Fijo a 15 Años** | 3.595,31 USD | 1.261,98 / 2.333,33 USD | Mes 62 | 181.570,48 USD | 15 años 0 m | 247.156,36 USD (310.879,24 USD) |

Observa la realidad del **año 10** en la hipoteca estándar a 30 años: tras abonar 319.345 USD en recibos durante una década completa, el propietario ha pagado **262.594,73 USD** en intereses y solo ha amortizado **56.750,47 USD** de capital, manteniendo **343.249,53 USD** pendientes. Con 300 USD extra al mes y 2.000 USD anuales, la deuda al año 10 cae a **263.390,48 USD** y se eliminan más de 10 años de pagos.

## Punto de Inflexión y Palancas para Acelerar el Patrimonio

El **punto de inflexión** marca el instante en el que más del 50 % de tu cuota reduce deuda en lugar de pagar intereses. En un préstamo a 30 años al 7,00 %, ese cambio de tendencia tarda **20 años y 2 meses** (mes 242). Existen tres mecanismos efectivos para adelantarlo:

- **Contratar un plazo más corto:** Pasar de 30 a 15 años recorta **310.879,24 USD** de intereses a tipo idéntico (y aún más si el tipo a 15 años es más bajo), adelantando el punto de inflexión al mes 62. Evalúa este salto en detalle con la [Calculadora de Hipoteca a 15 Años](/es/calculadoras/calculadora-de-hipoteca-a-15-anos).
- **Amortización anticipada en los primeros años:** Como los intereses futuros dependen del capital vivo acumulado, amortizar en los primeros 5 a 10 años rinde mucho más ahorro que hacerlo al final del préstamo.
- **Entrada inicial y eliminación temprana del PMI:** Aportar al menos el 20 % reduce la base financiada y evita seguros adicionales. Verifica tus ahorros iniciales con la [Calculadora de Pago Inicial](/es/calculadoras/calculadora-pago-inicial) y analiza opciones públicas estadounidenses con la [Calculadora de Préstamo FHA](/es/calculadoras/calculadora-prestamo-fha) y la [Calculadora de Préstamos VA](/es/calculadoras/calculadora-de-prestamos-va).

## Estándares Internacionales: Canadá y Alemania (Tilgung)

Nuestro motor soporta además las dos convenciones más relevantes fuera del esquema clásico estadounidense y español:

- **Hipoteca Canadiense (capitalización semestral):** En 400.000 CAD a 25 años al 5,50 %, el tipo mensual efectivo es **0,4532 %** y la cuota asciende a **2.441,57 CAD** (intereses totales **332.469,78 CAD**, punto de inflexión mes 148). Al renovar a los 5 años quedan **356.750,00 CAD**; si el nuevo tipo sube al 6,50 %, la cuota escala a **2.641,74 CAD**. Amplía estos cálculos en la [Calculadora de Hipotecas Canadiense](/es/calculadoras/calculadora-de-hipotecas-canadiense).
- **Anualidad Alemana (Tilgungssatz y Zinsbindung):** Sobre 350.000 EUR al 3,60 % con **2,0 % de Tilgung inicial**, la cuota es **1.633,33 EUR/mes**, el saldo a los 10 años queda en **265.891,66 EUR** y el coste financiero total suma **211.411,50 EUR** (si el tipo sube al 5,0 % al renovar, la cuota sube a 1.828,20 EUR). Al elevar la Tilgung al **3,0 %** más **5.000 EUR/año** extra (1.925,00 EUR/mes), el saldo al año 10 cae a **164.744,95 EUR** y los intereses bajan a **116.923,68 EUR**.

## Refinanciación, Esfuerzo Financiero y Planificación Integral

Antes de destinar liquidez a amortizar hipoteca, conviene analizar el coste total real, la capacidad de pago y el impacto sobre tu patrimonio global:

- **Subrogación y liquidez sobre vivienda:** Comprueba si compensa cambiar tu hipoteca por una tasa inferior en la [Calculadora de Refinanciamiento Hipotecario](/es/calculadoras/calculadora-de-refinanciamiento-hipotecario) o compara líneas de crédito sobre capital acumulado con la [Calculadora HELOC](/es/calculadoras/calculadora-heloc).
- **Capacidad de compra y ratio de deuda:** Valida que tu vivienda encaje en tus ingresos con la [Calculadora de Asequibilidad de Vivienda](/es/calculadoras/calculadora-asequibilidad-vivienda), la [Calculadora Ratio Deuda-Ingreso](/es/calculadoras/calculadora-ratio-deuda-ingreso) y la [Calculadora Alquilar vs. Comprar](/es/calculadoras/calculadora-alquilar-vs-comprar).
- **Coste efectivo y salud financiera:** Contrasta TIN frente a TAE y dinámicas de capitalización usando la [Calculadora TAE](/es/calculadoras/calculadora-tae), la [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes), la [Calculadora de Interés Simple](/es/calculadoras/calculadora-de-interes-simple) y la [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto). Supervisa tu presupuesto y evolución patrimonial con la [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto), la [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto), la [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion) y la [Calculadora Financiera](/es/calculadoras/calculadora-financiera).

## Preguntas Frecuentes

### ¿Qué muestra un cuadro de amortización hipotecaria bajo el sistema francés?

El cuadro de amortización desglosa cada cuota mensual fija en intereses y amortización de capital desde el mes 1 hasta liquidar la deuda. Como los intereses se calculan cada mes sobre el capital pendiente, al inicio casi toda la cuota son intereses: en una hipoteca de 400.000 USD al 7,00 % a 30 años (cuota 2.661,21 USD), el mes 1 destina 2.333,33 USD (87,7 %) a intereses y solo 327,88 USD (12,3 %) a capital.

### ¿En qué mes se alcanza el punto de inflexión de la amortización?

El punto de inflexión es el mes exacto en el que la parte de capital amortizado supera por primera vez a los intereses de la cuota. En un préstamo de 400.000 USD al 7,00 % a 30 años no llega hasta el mes 242 (más de 20 años después), mientras que en una hipoteca a 15 años se alcanza ya en el mes 62.

### ¿Cuánto ahorra el pago quincenal acelerado en una hipoteca a 30 años?

Abonar media cuota cada dos semanas equivale a 26 medios pagos anuales (13 cuotas completas al año), lo que suma 221,77 USD/mes extra en una hipoteca de 400.000 USD al 7,00 %. Este ajuste reduce el plazo de 360 a 285 meses (6 años y 3 meses menos) y ahorra 136.565,95 USD en intereses totales.

### ¿Qué impacto tienen las amortizaciones anticipadas mensuales y anuales?

Cada euro o dólar extra aplicado directamente a reducir capital elimina para siempre los intereses futuros asociados. Sumar 300 USD/mes más 2.000 USD anuales en una hipoteca de 400.000 USD al 7,00 % a 30 años acorta el préstamo a 237 meses (10 años y 3 meses menos), rebaja el saldo al año 10 de 343.249,53 USD a 263.390,48 USD y ahorra 218.437,98 USD en intereses.

### ¿Cuándo conviene amortizar capital reduciendo plazo frente a reducir cuota?

Reducir plazo siempre ahorra muchos más intereses acumulados porque mantiene una devolución rápida del capital pendiente cada mes. Reducir cuota solo es preferible cuando priorizas aliviar la liquidez mensual ante una subida de tipos o un cambio de ingresos.

### ¿Cuándo desaparece el seguro hipotecario PMI en préstamos con baja entrada?

En hipotecas convencionales estadounidenses con menos del 20 % de entrada, el prestatario puede solicitar la baja del PMI al bajar del 80 % de LTV sobre el valor original, y el banco debe cancelarlo automáticamente al alcanzar el 78 % LTV. Los pagos anticipados de capital adelantan varios años ese hito.

### ¿En qué se diferencia la capitalización semestral canadiense del sistema mensual europeo y estadounidense?

En Europa y Estados Unidos el tipo mensual equivale a TIN / 12, mientras que en Canadá las hipotecas fijas capitalizan semestralmente mediante (1 + i/2)^(1/6) - 1. En 400.000 CAD al 5,50 % a 25 años, el tipo mensual efectivo baja al 0,4532 %, dejando una cuota de 2.441,57 CAD y un saldo de 356.750,00 CAD a los 5 años.

### ¿Cómo funciona el modelo alemán de tasa de amortización inicial (Tilgungssatz)?

En Alemania se pacta una anualidad constante sumando tipo de interés más Tilgung inicial. En 350.000 EUR al 3,60 % con 2,0 % de Tilgung inicial (1.633,33 EUR/mes), el pago dura 344 meses y deja 265.891,66 EUR pendientes a los 10 años; elevar la Tilgung al 3,0 % más 5.000 EUR/año de amortización extra reduce ese saldo a 164.744,95 EUR.
