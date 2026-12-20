---
title: "Calculadora de Amortización de Hipoteca"
metaTitle: "Amortización de Hipoteca 2026 — Cuadro Mensual"
description: "Calcula cuota fija, cuadro de amortización mensual y anual, amortizaciones anticipadas, punto de inflexión, comparativa 15–30 años y exportación CSV."
metaDescription: "Calculadora de amortización de hipoteca 2026: genera tabla mensual y anual, simula pagos extra, calcula el punto de inflexión, compara 15–30 años y exporta CSV."
metaKeywords: "calculadora amortización hipoteca 2026, cuadro de amortización mensual, tabla pagos hipoteca, sistema francés, amortización anticipada, punto de inflexión"
faqs:
  - question: "¿En qué momento de una hipoteca fija a 30 años empiezo a amortizar más capital que intereses?"
    answer: "Depende exclusivamente del plazo y del tipo nominal (TIN). En una hipoteca de 250.000 € a 30 años al 4,50 % TIN, el punto de inflexión exacto ocurre en el mes 176 (año 14 y 8 meses), cuando la amortización de capital (633,80 €) supera por primera vez a los intereses (632,92 €)."
  - question: "¿Qué diferencia existe entre el TIN del cuadro de amortización y la TAE hipotecaria?"
    answer: "El TIN (Tipo de Interés Nominal) calcula cada cuota y cada fila del cuadro de amortización. La TAE añade comisiones de apertura, tasación y seguros vinculados para comparar el coste real entre distintas entidades bancarias."
  - question: "¿Cuánto ahorra amortizar 150 € extra cada mes en una hipoteca a 30 años?"
    answer: "En una hipoteca de 250.000 € al 4,50 % TIN a 30 años, aportar 150 € adicionales al mes directamente a capital elimina 70 mensualidades (5 años y 10 meses) y ahorra exactamente 45.743,43 € en intereses."
  - question: "¿Ahorra más intereses amortizar hipoteca reduciendo plazo o reduciendo cuota?"
    answer: "Reducir plazo ahorra sustancialmente más intereses porque recorta mensualidades enteras del tramo final y reduce el tiempo total de devengo. Reducir cuota solo conviene si necesitas aliviar tu flujo de caja mensual inmediato."
  - question: "¿Cómo varía el cuadro en una hipoteca variable referenciada al Euríbor o la TIIE?"
    answer: "En cada revisión semestral o anual el banco recalcula la cuota sobre el saldo vivo pendiente, el plazo restante y el nuevo tipo vigente. Usa nuestro bloque Revisión de Saldo y Test de Tipos para simular el impacto de una subida de tipos al año 5, 10 o 15."
  - question: "¿Qué ocurre con el saldo pendiente si vendo la vivienda antes del vencimiento?"
    answer: "En la fecha de venta solo cancelas el capital vivo reflejado en ese mes del cuadro de amortización (más intereses devengados del mes en curso y la posible comisión contractual de cancelación anticipada), nunca los intereses futuros no transcurridos."
  - question: "¿Incluye el cuadro de amortización el IBI, seguro de hogar y comunidad?"
    answer: "El cuadro hipotecario puro refleja capital e intereses, pero nuestra sección desplegable Impuestos, Seguros y Comunidad (Opcional) te permite añadir IBI, seguro y comunidad para ver tu desembolso mensual total real."
  - question: "¿Puedo exportar la tabla de amortización mensual o anual a Excel / CSV?"
    answer: "Sí. En la pestaña Tabla y CSV puedes alternar entre la vista anual y los 360 recibos mensuales completos y descargar el archivo CSV con un solo clic para abrirlo en Excel o Google Sheets."
---

El **cuadro de amortización de una hipoteca** desglosa mes a mes y año a año cómo cada cuota extingue tu deuda inmobiliaria bajo el **sistema de amortización francés** (cuota constante a tipo fijo). Aunque el recibo mensual no cambia, los intereses dominan la primera mitad del préstamo mientras el capital amortizado crece progresivamente.

Esta **Calculadora de Amortización de Hipoteca 2026** calcula cuotas mensuales exactas (incluso al `0 %`), simula **amortizaciones anticipadas mensuales, anuales, puntuales o quincenales**, determina tu **punto de inflexión ($k^*$)** y **saldo vivo en el año 5–20**, incluye **test de estrés de tipos**, compara **15, 20, 25 y 30 años** y exporta el cuadro completo a CSV.

## Ecuaciones del sistema francés y punto de inflexión ($k^*$)

Con capital financiado $P$, tasa mensual $i = \text{TIN} / 1.200$ y $n = 12 \times \text{años}$ cuotas:

```text
Cuota Mensual Fija:  M   = P × [ i(1 + i)^n ] / [ (1 + i)^n - 1 ]
Interés del Mes k:   I_k = S_(k-1) × i
Capital Amortizado:  A_k = (M - I_k) + Extra_k
Punto de Inflexión:  k*  = ceil( n + 1 - ln(2) / ln(1 + i) )
```

Complementa tu análisis con nuestra [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas), [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion) y [Calculadora de Pago de Hipoteca](/es/calculadoras/calculadora-pago-hipoteca).

## Ejemplo verificado paso a paso: 250.000 € al 4,50 % TIN a 30 años

Para una hipoteca fija de **250.000,00 €** al **4,50 % TIN** durante **30 años** (`360` mensualidades, `i = 0,00375`):

1. **Cuota mensual fija (`M`):** **`1.266,71 €/mes`**.
2. **Desglose inicial y mitad del contrato:**
   - **Mes 1:** `937,50 €` intereses (`74,0 %`) + `329,21 €` capital → Saldo `249.670,79 €`.
   - **Mes 180 (Año 15):** Todavía se deben **`165.584,89 €`** (`66,2 %` del préstamo), tras haber pagado **`143.593,28 €`** de intereses (`69,7 %` del total).
3. **Punto de inflexión y coste total:**
   - En el **Mes `176`** (año 14 y 8 meses), el capital amortizado (`633,80 €`) supera por primera vez a los intereses (`632,92 €`).
   - Al cierre de los 30 años, el desembolso acumulado suma **`456.016,78 €`** (`206.016,78 €` en intereses).

## Comparativa de plazos: 15, 20, 25 y 30 años (`250.000 €` al `4,50 %` TIN)

| Plazo | Cuota Mensual | Interés Mes 1 | Capital Mes 1 | Punto de Inflexión | Intereses Totales | Desembolso Total |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **15 años (180)** | 1.912,48 € | 937,50 € | 974,98 € | Mes 1 | 94.246,98 € | 344.246,98 € |
| **20 años (240)** | 1.581,62 € | 937,50 € | 644,12 € | Mes 56 | 129.589,63 € | 379.589,63 € |
| **25 años (300)** | 1.389,58 € | 937,50 € | 452,08 € | Mes 116 | 166.874,36 € | 416.874,36 € |
| **30 años (360)** | 1.266,71 € | 937,50 € | 329,21 € | Mes 176 | 206.016,78 € | 456.016,78 € |

Añadir **150,00 € extra al mes** en la hipoteca a 30 años recorta **70 mensualidades** (5 años y 10 meses) y ahorra **`45.743,43 €`** en intereses. En el año 20 ya se habría pagado el **85,5 %** de todos los intereses (`176.235,49 €`), lo que confirma que amortizar anticipadamente rinde mucho más durante la primera década.

## Calculadoras hipotecarias y financieras relacionadas

- **Hipotecas y Amortización:** [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas) · [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion) · [Calculadora Pago de Hipoteca](/es/calculadoras/calculadora-pago-hipoteca) · [Refinanciamiento Hipotecario](/es/calculadoras/calculadora-de-refinanciamiento-hipotecario) · [Hipoteca a 15 Años](/es/calculadoras/calculadora-de-hipoteca-a-15-anos) · [Hipoteca a 30 Años](/es/calculadoras/calculadora-de-hipoteca-a-30-anos)
- **Modalidades Especiales:** [Calculadora Préstamo FHA](/es/calculadoras/calculadora-prestamo-fha) · [Calculadora Hipotecas VA](/es/calculadoras/calculadora-de-hipotecas-va) · [Hipotecas Canadiense](/es/calculadoras/calculadora-de-hipotecas-canadiense) · [Calculadora HELOC](/es/calculadoras/calculadora-heloc)
- **Compra y Alquiler:** [Asequibilidad de Vivienda](/es/calculadoras/calculadora-asequibilidad-vivienda) · [Calculadora de Pago Inicial](/es/calculadoras/calculadora-pago-inicial) · [Alquilar vs. Comprar](/es/calculadoras/calculadora-alquilar-vs-comprar) · [Calculadora de Alquiler](/es/calculadoras/calculadora-de-alquiler)
- **Tipos, Deuda y Ahorro:** [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos) · [Calculadora TAE](/es/calculadoras/calculadora-tae) · [Calculadora de Interés](/es/calculadoras/calculadora-de-interes) · [Ratio Deuda-Ingreso](/es/calculadoras/calculadora-ratio-deuda-ingreso) · [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto) · [Cuenta de Alto Rendimiento (HYSA)](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento)
