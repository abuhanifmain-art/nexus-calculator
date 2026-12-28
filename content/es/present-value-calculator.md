---
title: "Calculadora de Valor Presente"
metaTitle: "Calculadora Valor Presente 2026: VP, VAN y Rentas"
metaDescription: "Calculadora gratuita 2026 de Valor Presente (VP): descuenta capitales futuros, rentas, flujos DCF/VAN con payback descontado, perpetuidad Gordon y CSV."
lastUpdated: "2026-12-25"
faqs:
  - question: "¿Qué es el Valor Presente (VP) y por qué vale más un euro hoy que mañana?"
    answer: "El Valor Presente traduce flujos de dinero futuros a euros actuales aplicando una tasa de descuento (coste de oportunidad o WACC). Como el dinero hoy puede invertirse y evita inflación o riesgo, 40,000 € recibidos dentro de 10 años descontados al 5.5% valen hoy 23,417 € (factor de descuento 0.5854)."
  - question: "¿Qué diferencia hay entre Valor Presente (VP) y Valor Actual Neto (VAN)?"
    answer: "El Valor Presente bruto suma únicamente los flujos positivos futuros actualizados. El VAN resta además el desembolso inicial (C0). En un proyecto de 35,000 € cuyos flujos descontados suman 50,155 €, el VAN es +15,155 € (Índice de Rentabilidad 1.43x), confirmando creación de valor."
  - question: "¿Cómo afecta la frecuencia de descuento (anual vs. continua) al Valor Presente?"
    answer: "Cuanto más frecuente es la capitalización (semestral, trimestral, mensual o continua e^-rt), mayor es la tasa efectiva anual de descuento y ligeramente menor resulta el Valor Presente actual."
  - question: "¿En qué se diferencian una renta vencida y una renta anticipada?"
    answer: "En una renta ordinaria o vencida cada flujo se cobra al final del periodo (bonos o dividendos), mientras que en una renta prepagable o anticipada se cobra al inicio (alquileres). Al cobrarse un periodo antes, la renta anticipada vale exactamente (1 + r) veces la vencida."
  - question: "¿Qué tasa de descuento debo elegir en 2026 (WACC vs. bono soberano)?"
    answer: "Alinea la tasa con el riesgo de los flujos: utiliza la rentabilidad de la deuda pública (3%–4%) para pagos sin riesgo, el coste medio ponderado de capital WACC (5.5%–9%) para valoración empresarial DCF, y tasas superiores al 12% para proyectos de capital riesgo."
  - question: "¿Cómo funciona el modelo de perpetuidad creciente de Gordon?"
    answer: "Cuando un activo genera flujos indefinidos creciendo a una tasa constante g menor que la tasa de descuento r, su valor actual es VP = C1 / (r - g). Un flujo inicial de 3,500 € creciendo al 2.0% y descontado al 5.5% vale exactamente 100,000 €, frente a 63,636 € sin crecimiento."
  - question: "¿Qué indica el Payback Descontado en un análisis DCF?"
    answer: "A diferencia del payback simple, el Payback Descontado calcula los años exactos necesarios para que los flujos actualizados cubran la inversión inicial C0. En nuestro caso base de España (35,000 € al 5.5%), se recupera en 3.65 años."
  - question: "¿Puedo exportar la tabla de factores de descuento a Excel o CSV?"
    answer: "Sí. El botón Exportar CSV descarga la tabla periodo a periodo en formato RFC-4180 con flujo nominal, factor de descuento, valor presente individual y acumulados."
---

## Cómo Funciona el Valor Presente (VP), el VAN y el Descuento de Flujos en 2026

El **Valor Presente (VP)** es la piedra angular de las finanzas corporativas, la valoración de bonos, rentas vitalicias y proyectos de inversión. Responde a una pregunta esencial: **¿cuánto vale hoy en efectivo un capital o una serie de cobros que recibirás en el futuro?**

Nuestra calculadora 2026 integra **VP de capital único + rentas (vencidas o anticipadas)** en `5` frecuencias de descuento (incluida **capitalización continua `e^{-rt}`**), un módulo editable de **Flujos Irregulares (DCF / VAN)** con **Índice de Rentabilidad y Payback Descontado**, **Perpetuidad Creciente de Gordon** y exportación **CSV**.

$$VP = \frac{VF}{(1+r)^n} + \sum_{t=1}^{n} \frac{CF_t}{(1+r)^t}$$

---

## Caso Práctico 2026 en España (`40,000 €` VF + `2,000 €/año` al `5.5%`)

Con el perfil predeterminado **España 2026 (`Descuento 5.5%`)** —`40,000 €` de pago final en el Año `10` más una renta anual vencida de `2,000 €/año` descontada al `5.5%`:

| Componente de Valoración | Valor Hoy (VP) | Nominal Futuro | Lectura Financiera |
| :--- | :---: | :---: | :--- |
| **Capital Futuro (`40,000 €` Año 10)** | **`23,417 €`** | `40,000 €` | Factor de descuento Año 10: **`0.5854`** |
| **Renta 10 Años (`2,000 €/año`)** | **`15,075 €`** | `20,000 €` | Renta ordinaria vencida |
| **Valor Presente Total (VP)** | **`38,492 €`** | **`60,000 €`** | Retiene el **`64.2%`** (`-21,508 €` descuento temporal) |
| **DCF / VAN (`35,000 €` Inversión)** | **`+15,155 €` VAN** | `59,500 €` flujos | VP Bruto `50,155 €` · IR **`1.43×`** · Payback **`3.65` años** |
| **Perpetuidad Gordon (`3,500 €`, `g=2%`)** | **`100,000 €`** | Infinito | Sin crecimiento (`3,500 / 5.5%`): **`63,636 €`** |

---

## Sensibilidad a la Tasa de Descuento (`3.5%` a `7.5%`)

| Tasa de Descuento | Valor Presente Total | Variación vs. Base |
| :--- | :---: | :---: |
| **`3.50%` (`-2%`)** | **`44,990 €`** | `+6,498 €` |
| **`4.50%` (`-1%`)** | `41,583 €` | `+3,091 €` |
| **`5.50%` (Base)** | **`38,492 €`** | `0 €` |
| **`6.50%` (`+1%`)** | `35,687 €` | `-2,805 €` |
| **`7.50%` (`+2%`)** | **`33,136 €`** | `-5,356 €` |

---

## Calculadoras de Valoración, Inversión y Rentabilidad Relacionadas

Conecta el descuento de flujos con todo nuestro ecosistema financiero de 2026:

- **Valor Temporal y Capitalización:** Proyecta dinero al futuro en [Valor Futuro](/es/calculadoras/calculadora-valor-futuro), modela crecimiento exponencial en [Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), compara fórmulas en [Interés Simple](/es/calculadoras/calculadora-de-interes-simple) e [Interés](/es/calculadoras/calculadora-de-interes), despeja rendimientos en [Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes) y mide el IPC en [Inflación](/es/calculadoras/calculadora-de-inflacion).
- **Finanzas Corporativas y Retorno:** Halla tasas internas en la [Calculadora TIR](/es/calculadoras/calculadora-tir), ganancias netas en [ROI](/es/calculadoras/calculadora-de-roi), crecimiento compuesto en [CAGR](/es/calculadoras/calculadora-de-cagr), promedios en [Rendimiento Promedio](/es/calculadoras/calculadora-rendimiento-promedio), cálculos TVM en la [Calculadora Financiera](/es/calculadoras/calculadora-financiera) y modelos empresariales en [Depreciación](/es/calculadoras/calculadora-depreciacion) y [Punto de Equilibrio](/es/calculadoras/calculadora-de-punto-de-equilibrio).
- **Bonos, Rentas y Cartera:** Valora renta fija en la [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos), estima rentas en [Anualidad](/es/calculadoras/calculadora-anualidad) y [Pagos de Anualidades](/es/calculadoras/calculadora-de-pagos-de-anualidades), proyecta carteras en [Inversiones](/es/calculadoras/calculadora-de-inversiones) y simula dividendos en [Reinversión de Dividendos](/es/calculadoras/calculadora-de-reinversion-de-dividendos).
- **Jubilación e Inmuebles:** Planifica tu retiro en [Jubilación](/es/calculadoras/calculadora-de-jubilacion) y [FIRE Retiro Anticipado](/es/calculadoras/calculadora-fire-retiro-anticipado), o descuenta rentas inmobiliarias con [Cap Rate](/es/calculadoras/calculadora-de-cap-rate) y [Propiedad en Alquiler](/es/calculadoras/calculadora-propiedad-alquiler).

---

## Preguntas Frecuentes

### ¿Qué es el Valor Presente (VP) y por qué vale más un euro hoy que mañana?
El Valor Presente traduce flujos de dinero futuros a euros actuales aplicando una tasa de descuento (coste de oportunidad o WACC). Como el dinero hoy puede invertirse y evita inflación o riesgo, `40,000 €` recibidos dentro de `10` años descontados al `5.5%` valen hoy `23,417 €` (factor de descuento `0.5854`).

### ¿Qué diferencia hay entre Valor Presente (VP) y Valor Actual Neto (VAN)?
El Valor Presente bruto suma únicamente los flujos positivos futuros actualizados. El VAN resta además el desembolso inicial (`C0`). En un proyecto de `35,000 €` cuyos flujos descontados suman `50,155 €`, el VAN es `+15,155 €` (Índice de Rentabilidad `1.43×`), confirmando creación de valor.

### ¿Cómo afecta la frecuencia de descuento (anual vs. continua) al Valor Presente?
Cuanto más frecuente es la capitalización (semestral, trimestral, mensual o continua `e^-rt`), mayor es la tasa efectiva anual de descuento y ligeramente menor resulta el Valor Presente actual.

### ¿En qué se diferencian una renta vencida y una renta anticipada?
En una renta ordinaria o vencida cada flujo se cobra al final del periodo (bonos o dividendos), mientras que en una renta prepagable o anticipada se cobra al inicio (alquileres). Al cobrarse un periodo antes, la renta anticipada vale exactamente `(1 + r)` veces la vencida.

### ¿Qué tasa de descuento debo elegir en 2026 (WACC vs. bono soberano)?
Alinea la tasa con el riesgo de los flujos: utiliza la rentabilidad de la deuda pública (`3%–4%`) para pagos sin riesgo, el coste medio ponderado de capital WACC (`5.5%–9%`) para valoración empresarial DCF, y tasas superiores al `12%` para proyectos de capital riesgo.

### ¿Cómo funciona el modelo de perpetuidad creciente de Gordon?
Cuando un activo genera flujos indefinidos creciendo a una tasa constante `g` menor que la tasa de descuento `r`, su valor actual es `VP = C1 / (r - g)`. Un flujo inicial de `3,500 €` creciendo al `2.0%` y descontado al `5.5%` vale exactamente `100,000 €`, frente a `63,636 €` sin crecimiento.

### ¿Qué indica el Payback Descontado en un análisis DCF?
A diferencia del payback simple, el Payback Descontado calcula los años exactos necesarios para que los flujos actualizados cubran la inversión inicial `C0`. En nuestro caso base de España (`35,000 €` al `5.5%`), se recupera en `3.65` años.

### ¿Puedo exportar la tabla de factores de descuento a Excel o CSV?
Sí. El botón Exportar CSV descarga la tabla periodo a periodo en formato RFC-4180 con flujo nominal, factor de descuento, valor presente individual y acumulados.
