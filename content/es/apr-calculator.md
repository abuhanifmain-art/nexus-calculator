---
title: "Calculadora TAE y APR"
description: "Calcula la Tasa Anual Equivalente (TAE oficial / CAT) y el APR estadounidense incluyendo comisiones de apertura, seguros vinculados, gastos financiados y comparativa Oferta A vs. B."
metaTitle: "Calculadora TAE y APR 2026 — Coste Real Préstamo"
metaDescription: "Calculadora TAE y APR 2026: calcula la Tasa Anual Equivalente (TAE/CAT) y APR real con comisiones, seguros mensuales, cancelación anticipada, Oferta A vs. B y CSV."
faqs:
  - question: "¿En qué se diferencia el Tipo de Interés Nominal (TIN) de la TAE oficial?"
    answer: "El TIN refleja solo el interés puro aplicado al capital prestado sin comisiones ni frecuencia de capitalización. La TAE (Tasa Anual Equivalente, regulada por el Banco de España y la Directiva Europea) integra la capitalización mensual, la comisión de apertura, los gastos obligatorios y los seguros vinculados en una única tasa anual comparable."
  - question: "¿Cuál es la diferencia exacta entre la TAE europea (o CAT) y el APR estadounidense?"
    answer: "Ambos parten de la misma tasa interna mensual (`r_m`) que iguala el capital neto recibido con el valor actual de las cuotas. El APR estadounidense multiplica `r_m × 12` (anualización simple), mientras que la TAE europea y el CAT mexicano componen mensualmente mediante `(1 + r_m)^12 - 1`."
  - question: "¿Por qué una hipoteca al 3,85 % TIN sin comisiones puede ser más barata que una al 3,50 % con seguro vinculado?"
    answer: "En una hipoteca de 200 000 € a 20 años, el 3,50 % TIN con 4 000 € de apertura/gastos y 35 €/mes de seguro vinculado eleva la TAE al 4,146 % (coste total 90 780,66 €). Otra oferta al 3,85 % TIN sin comisiones ni seguro tiene una TAE del 3,919 % y un coste total de 87 091 € — ahorrando 3 690 €."
  - question: "¿Puede un préstamo promocional al 0 % TIN tener una TAE elevada?"
    answer: "Sí. Si financias 20 000 € a 36 meses al 0,00 % TIN (555,56 €/mes) pero pagas una comisión de apertura de 1 000 €, solo recibes 19 000 € netos — lo que genera una TAE oficial del 3,411 % (APR nominal del 3,359 %)."
  - question: "¿Cómo afecta cancelar o subrogar el préstamo antes de tiempo a mi TAE real?"
    answer: "Cancelar o subrogar antes del vencimiento concentra las comisiones iniciales en menos años. En una hipoteca de 200 000 € al 3,50 % con 4 000 € de gastos iniciales y 35 €/mes de seguro, la TAE a 20 años es del 4,146 %, pero si cancelas a los 7 años sube al 4,194 %."
  - question: "¿Cambia la TAE si financio las comisiones dentro del capital del préstamo?"
    answer: "Financiar los 4 000 € iniciales dentro del principal aumenta la cuota mensual de 1 194,92 € a 1 218,12 €, mientras la TAE compuesta se mantiene prácticamente idéntica (4,135 % frente a 4,146 %) porque pagas intereses sobre la comisión financiada."
  - question: "¿Cómo pasar del TIN de una tarjeta revolving (24 % APR) a su TAE real?"
    answer: "Con capitalización mensual (`m = 12`), un 24,000 % nominal equivale a una TAE del 26,824 %. Si la entidad liquida intereses diariamente (`m = 365`), la tasa efectiva anual sube al 27,115 %."
  - question: "¿Qué gastos incluye y excluye la TAE oficial según la Ley 5/2019?"
    answer: "La TAE hipotecaria incluye intereses nominales, comisiones de apertura/estudio, seguros obligatorios de daños o vida exigidos para bonificar el tipo, gastos de mantenimiento de cuenta vinculada y tasación. Excluye gastos notariales o registrales asumidos por la entidad e impuestos de compraventa."
---

Al comparar hipotecas, préstamos personales o financiación de vehículos, guiarse solo por el **Tipo de Interés Nominal (TIN)** es una trampa frecuente: una comisión de apertura o un seguro mensual vinculado pueden encarecer un préstamo aparentemente barato en varios miles de euros. La **Tasa Anual Equivalente (TAE)** —regulada por el Banco de España y equivalente al **CAT** mexicano y al **TAEG** europeo— unifica intereses, periodicidad de pagos y todos los gastos obligatorios en un único porcentaje comparable.

Nuestra **Calculadora TAE y APR 2026** emplea un motor numérico exacto por bisección acotada (sin errores `NaN` incluso al `0 %` TIN) que muestra simultáneamente la **TAE oficial compuesta** y el **APR nominal estadounidense**, dibuja la **curva de TAE real ante cancelación anticipada**, enfrenta la **Oferta A frente a la Oferta B** y convierte **TIN ↔ TAE / APY**. Contrasta tus cuotas con nuestra [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos) y la [Calculadora de Refinanciamiento Hipotecario](/es/calculadoras/calculadora-de-refinanciamiento-hipotecario).

## Fórmula Oficial de la TAE (Banco de España / UE) y APR

Dado el capital neto efectivamente recibido `P_neto`, el desembolso mensual total `M` (cuota francesa más seguros o comisiones mensuales obligatorias) y el saldo pendiente `B_H` en caso de cancelación en el mes `H`, el motor resuelve la tasa efectiva mensual exacta `r_m`:

$$
P_{\text{neto}} = \sum_{t=1}^{H} \frac{M}{(1 + r_m)^t} + \frac{B_H}{(1 + r_m)^H}, \qquad \text{TAE} = (1 + r_m)^{12} - 1, \qquad \text{APR}_{\text{EE. UU.}} = 12 r_m
$$

- **Capital Neto (`P_neto`):** Si abonas o te descuentan la comisión al inicio, `P_neto = Importe - GastosIniciales`. Si financias los gastos dentro del préstamo, recibes `Importe` íntegro pero pagas cuotas sobre `Importe + GastosIniciales`.
- **Por Qué la TAE Siempre Supera al TIN Incluso Sin Comisiones:** Incluso con `0 €` de gastos, un préstamo al `3,85 %` TIN con pagos mensuales arroja una **TAE del `3,919 %`** por el efecto de la capitalización mensual (`(1 + 0,0385/12)^12 - 1`). Analiza tipos nominales puros en nuestra [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes).
- **Impacto de Seguros Vinculados:** Añadir `35 €/mes` de seguro obligatorio suma `8 400 €` en 20 años y dispara la TAE en casi medio punto porcentual.

## Ejemplo Práctico 2026: Hipoteca `200 000 €` (`3,50 %` + Gastos vs. `3,85 %` Sin Gastos)

Compara dos ofertas vinculantes (FEIN) a **20 años (`240` meses)** por **`200 000 €`** con un horizonte previsto de **7 años**:

1. **Oferta A (`3,50 %` TIN, `4 000 €` apertura/gastos + `35 €/mes` seguro):** La cuota total asciende a **`1 194,92 €/mes`**, el capital neto disponible es **`196 000 €`**, los intereses suman **`78 380,66 €`** y los gastos/seguros alcanzan **`12 400 €`** (coste total **`90 780,66 €`**). La **TAE oficial es del `4,146 %`** (APR nominal `4,070 %`, `+57` puntos básicos sobre el TIN). Si cancelas al año 7, tu TAE real sube al **`4,194 %`**.
2. **Oferta B (`3,85 %` TIN, `0 €` comisiones, `0 €/mes` seguro):** La cuota es prácticamente igual (**`1 196,21 €/mes`**), pero la **TAE oficial baja al `3,919 %`** (APR `3,850 %`) y el coste total cae a **`87 091 €`**.
3. **Conclusión del Comparador:** Aunque la Oferta B anuncia un TIN `0,35 %` más alto, **la Oferta B vence en todos los horizontes** y ahorra **`3 690 €`** en el coste total del préstamo!
4. **Trampa del `0 %` TIN con Comisión (`20 000 €` a 36 meses + `1 000 €` apertura):** Cuota de **`555,56 €/mes`**, pero con una **TAE real del `3,411 %`** (`3,359 %` APR).

## Comparativa Internacional de TAE, TAEG, PAngV y APR

| Escenario de Préstamo | TIN / Plazo | Gastos Init. / Mens. | Cuota Mensual | APR Nominal | TAE / TAEG / PAngV | Tasa Real Horizonte |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **ES Hipoteca (`200k €`)** | 3,50 % / 20 años | `4 000 €` / `35 €` | `1 194,92 €` | 4,070 % | **4,146 % (TAE)** | 4,194 % (7a TAE) |
| **Préstamo 0 % (`20k €`)** | 0,00 % / 36 meses | `1 000 €` / `0 €` | `555,56 €` | 3,359 % | **3,411 % (TAE)** | 3,411 % (3a TAE) |
| **FR Crédit (`220k €`)** | 3,60 % / 20 años | `3 200 €` / `55 €` | `1 342,25 €` | 4,248 % | **4,331 % (TAEG)** | 4,298 % (7a TAEG) |
| **DE Darlehen (`100k €`)** | 5,00 % / 10 años | `2 500 €` / `0 €` | `1 060,66 €` | 5,552 % | **5,696 % (PAngV)** | 5,869 % (5a PAngV) |
| **EE. UU. Hipoteca (`$300k`)** | 6,25 % / 30 años | `$6,500` / `$0` | `$1,847.15` | **6,459 %** | 6,653 % | 6,655 % (7a APR) |

## Claves Prácticas y Aviso Informativo

- **Revisa Bonificaciones con Seguros Bancarios:** Antes de aceptar un descuento de `0,30 %` en el TIN a cambio de seguros de vida/hogar más caros con el banco, introduce la prima mensual real en la calculadora para comprobar si la **TAE** sube o baja.
- **Controla Tarjetas Revolving:** Un `24,000 %` nominal anual en tarjetas revolving equivale a **`26,824 %` TAE** mensual (`27,115 %` con capitalización diaria); planifica su liquidación en nuestra [Calculadora de Pago de Tarjetas de Crédito](/es/calculadoras/pago-tarjetas-de-credito) o [Calculadora de Consolidación de Deuda](/es/calculadoras/calculadora-de-consolidacion-de-deuda).
- **Aviso:** Los cálculos siguen la normativa estándar europea (TAE/TAEG/PAngV) y CFPB Regulation Z con fines educativos y no sustituyen la Ficha Europea de Información Normalizada (FEIN).

## Preguntas Frecuentes

### ¿En qué se diferencia el Tipo de Interés Nominal (TIN) de la TAE oficial?
El TIN refleja solo el interés puro aplicado al capital prestado sin comisiones ni frecuencia de capitalización. La TAE (Tasa Anual Equivalente, regulada por el Banco de España y la Directiva Europea) integra la capitalización mensual, la comisión de apertura, los gastos obligatorios y los seguros vinculados en una única tasa anual comparable.

### ¿Cuál es la diferencia exacta entre la TAE europea (o CAT) y el APR estadounidense?
Ambos parten de la misma tasa interna mensual (`r_m`) que iguala el capital neto recibido con el valor actual de las cuotas. El APR estadounidense multiplica `r_m × 12` (anualización simple), mientras que la TAE europea y el CAT mexicano componen mensualmente mediante `(1 + r_m)^12 - 1`.

### ¿Por qué una hipoteca al 3,85 % TIN sin comisiones puede ser más barata que una al 3,50 % con seguro vinculado?
En una hipoteca de 200 000 € a 20 años, el 3,50 % TIN con 4 000 € de apertura/gastos y 35 €/mes de seguro vinculado eleva la TAE al 4,146 % (coste total 90 780,66 €). Otra oferta al 3,85 % TIN sin comisiones ni seguro tiene una TAE del 3,919 % y un coste total de 87 091 € — ahorrando 3 690 €.

### ¿Puede un préstamo promocional al 0 % TIN tener una TAE elevada?
Sí. Si financias 20 000 € a 36 meses al 0,00 % TIN (555,56 €/mes) pero pagas una comisión de apertura de 1 000 €, solo recibes 19 000 € netos — lo que genera una TAE oficial del 3,411 % (APR nominal del 3,359 %).

### ¿Cómo afecta cancelar o subrogar el préstamo antes de tiempo a mi TAE real?
Cancelar o subrogar antes del vencimiento concentra las comisiones iniciales en menos años. En una hipoteca de 200 000 € al 3,50 % con 4 000 € de gastos iniciales y 35 €/mes de seguro, la TAE a 20 años es del 4,146 %, pero si cancelas a los 7 años sube al 4,194 %.

### ¿Cambia la TAE si financio las comisiones dentro del capital del préstamo?
Financiar los 4 000 € iniciales dentro del principal aumenta la cuota mensual de 1 194,92 € a 1 218,12 €, mientras la TAE compuesta se mantiene prácticamente idéntica (4,135 % frente a 4,146 %) porque pagas intereses sobre la comisión financiada.

### ¿Cómo pasar del TIN de una tarjeta revolving (24 % APR) a su TAE real?
Con capitalización mensual (`m = 12`), un 24,000 % nominal equivale a una TAE del 26,824 %. Si la entidad liquida intereses diariamente (`m = 365`), la tasa efectiva anual sube al 27,115 %.

### ¿Qué gastos incluye y excluye la TAE oficial según la Ley 5/2019?
La TAE hipotecaria incluye intereses nominales, comisiones de apertura/estudio, seguros obligatorios de daños o vida exigidos para bonificar el tipo, gastos de mantenimiento de cuenta vinculada y tasación. Excluye gastos notariales o registrales asumidos por la entidad e impuestos de compraventa.

## Calculadoras Relacionadas de Préstamos, Hipotecas y Tipos de Interés

Evalúa el coste real de financiación y cuadros de amortización con nuestras herramientas especializadas:

- **Tipos de Interés y Finanzas:** [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes), [Calculadora de Interés](/es/calculadoras/calculadora-de-interes), [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), [Calculadora de Interés Simple](/es/calculadoras/calculadora-de-interes-simple) y [Calculadora Financiera](/es/calculadoras/calculadora-financiera).
- **Préstamos Personales, Auto y Deudas:** [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos), [Calculadora de Préstamos Personales](/es/calculadoras/calculadora-prestamos-personales), [Calculadora de Préstamo de Auto](/es/calculadoras/calculadora-prestamo-auto), [Calculadora de Préstamos de Autos Usados](/es/calculadoras/calculadora-de-prestamos-de-autos-usados), [Calculadora de Préstamos Comerciales](/es/calculadoras/calculadora-prestamos-comerciales), [Calculadora de Préstamos Estudiantiles](/es/calculadoras/calculadora-prestamos-estudiantiles), [Calculadora de Pagos](/es/calculadoras/calculadora-de-pagos), [Calculadora de Arrendamiento](/es/calculadoras/calculadora-de-arrendamiento), [Calculadora de Consolidación de Deuda](/es/calculadoras/calculadora-de-consolidacion-de-deuda) y [Calculadora de Pago de Tarjetas de Crédito](/es/calculadoras/pago-tarjetas-de-credito).
- **Hipotecas y Amortización:** [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas), [Calculadora de Hipoteca a 30 Años](/es/calculadoras/calculadora-de-hipoteca-a-30-anos), [Calculadora de Hipoteca a 15 Años](/es/calculadoras/calculadora-de-hipoteca-a-15-anos), [Calculadora de Refinanciamiento Hipotecario](/es/calculadoras/calculadora-de-refinanciamiento-hipotecario), [Calculadora de Amortización de Hipoteca](/es/calculadoras/calculadora-amortizacion-hipoteca), [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion) y [Calculadora HELOC](/es/calculadoras/calculadora-heloc).
