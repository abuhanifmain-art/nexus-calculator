---
title: "Calculadora HELOC y Ampliación Hipotecaria — Guía 2026"
metaTitle: "Calculadora HELOC 2026: Equidad, Cuotas y Estrés"
description: "Calcula tu línea HELOC o ampliación hipotecaria 2026: límite 80% LTV, salto de cuota (+99%), tipo mixto vs. rehipoteca, estrés de tipos, cuadro anual y CSV."
metaDescription: "Calcula tu línea HELOC o ampliación hipotecaria 2026: límite 80% LTV, salto de cuota (+99%), tipo mixto vs. rehipoteca, estrés de tipos, cuadro anual y CSV."
metaKeywords: "calculadora heloc 2026, linea credito hipotecaria, ampliacion hipoteca, salto cuota heloc, rehipoteca vs heloc"
lastUpdated: "2026-12-25"
faqs:
  - question: "¿Cuánto capital máximo puedo liberar bajo el límite del 80% LTV en España 2026?"
    answer: "La equidad financiable equivale a (Valor de Tasación x 80%) menos tu hipoteca pendiente. Sobre una vivienda de 400.000 € con 180.000 € de hipoteca restante, tu margen máximo es 140.000 €. Disponer de 60.000 € sitúa el LTV combinado en el 60,0% y deja 80.000 € libres."
  - question: "¿Qué es el salto de cuota entre la fase de carencia/disposición y la amortización?"
    answer: "Durante los 5 años de disposición (solo intereses) sobre 60.000 € al 4,65%, pagas 233 €/mes pero el capital no baja. Al comenzar los 15 años de amortización, la cuota salta un +99,4% (+231 €/mes) hasta 464 €/mes — casi el doble."
  - question: "¿Conviene más mantener mi primera hipoteca barata + HELOC/segunda carga o rehipotecar todo?"
    answer: "Si conservas una primera hipoteca al 2,25% sobre 180.000 €, rehipotecar los 240.000 € completos al 3,25% (con 1,5% gastos) cuesta 90.305 € en intereses y gastos. Mantener la 1ª hipoteca + HELOC al 4,65% logra un tipo mixto del 2,85% y ahorra 9.212 €; con un préstamo fijo secundario al 4,20% (tipo mixto 2,74%), el ahorro sube a 25.639 €."
  - question: "¿Cómo impacta una subida de +2% o +4% en los tipos variables sobre un HELOC?"
    answer: "Una subida de +2,0% (del 4,65% al 6,65%) eleva la cuota de disposición de 233 € a 333 €/mes y la de amortización a 528 €/mes (intereses totales: 54.922 €). Un escenario extremo de +4,0% (8,65%) lleva la amortización a 596 €/mes y 73.254 € en intereses."
  - question: "¿Cuánto ahorra amortizar capital voluntario durante la fase de disposición?"
    answer: "Aportar amortización voluntaria mensual durante los años de carencia reduce directamente el saldo que entra en la fase de amortización, suavizando el salto de cuota y recortando miles de euros en intereses."
  - question: "¿Qué alternativas equivalentes al HELOC existen en España en 2026?"
    answer: "En España, en lugar de líneas HELOC puras al estilo estadounidense, los bancos ofrecen ampliación de hipoteca (novación), segunda hipoteca o préstamo reforma con garantía hipotecaria, sujetos habitualmente al techo del 80% de tasación."
  - question: "¿Cómo se calcula el tipo de interés mixto ponderado?"
    answer: "Se pondera cada deuda por su saldo: (180.000 € x 2,25% + 60.000 € x 4,65%) / 240.000 € = 2,85%. Así compruebas al instante si resulta más barato que refinanciar toda la hipoteca a los tipos actuales."
  - question: "¿Puedo exportar el cuadro anual de disposición y amortización a Excel?"
    answer: "Sí. El botón Exportar CSV descarga año a año la fase (disposición o amortización), cuota mensual, intereses anuales, capital amortizado y saldo final en formato RFC-4180."
---

## Cómo funciona la Calculadora HELOC 2026

Una **línea de crédito con garantía hipotecaria (HELOC)** —o su equivalente europeo en forma de **ampliación de hipoteca / crédito con garantía inmobiliaria**— permite obtener liquidez respaldada por la equidad de tu vivienda en dos fases: **disposición (solo intereses)** y **amortización (capital + intereses)**.

Esta **Calculadora HELOC 2026** calcula tu **techo financiable `CLTV`** (`80%` en España y Alemania, `75%` en Francia, `85%` en EE. UU.), cuantifica el **salto de cuota al iniciar la amortización**, simula **amortización voluntaria en carencia**, compara el **tipo mixto frente a rehipotecar todo**, aplica **estrés de tipos (`−1%` a `+4%`)** y exporta el **cuadro anual CSV**.

### Fórmula de Equidad Financiable, Tipo Mixto y Cuota de Amortización

Para valor de vivienda `V`, hipoteca pendiente `M_1`, límite CLTV `L_{\max}`, saldo tras disposición `B_d`, tipo mensual `r` y meses de amortización `N_r`:

$$E_{\max} = \max(0,\, V L_{\max} - M_1), \qquad \text{Tipo}_{\text{mixto}} = \frac{M_1 r_1 + D r_2}{M_1 + D}, \qquad \text{Cuota}_{\text{amort}} = B_d \frac{r(1+r)^{N_r}}{(1+r)^{N_r} - 1}$$

Contrasta tu escenario con nuestra [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas), [Calculadora de Refinanciamiento Hipotecario](/es/calculadoras/calculadora-de-refinanciamiento-hipotecario) y [Calculadora de Asequibilidad de Vivienda](/es/calculadoras/calculadora-asequibilidad-vivienda).

---

## Caso Práctico España 2026 (`400.000 €` Vivienda, `180.000 €` Hipoteca, `60.000 €` al `4,65%`)

Con nuestro **perfil base España 2026** (`400.000 €` de tasación, `180.000 €` pendientes al `2,25%` a `20` años, límite `80%` CLTV, disposición de `60.000 €` al `4,65%` con `5` años de disposición y `15` de amortización):

| Estrategia (`240.000 €` Deuda Total) | Tipo Mixto | Cuota Combinada | Gastos | Intereses + Gastos | Ahorro vs. Rehip. |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **1ª Hipot. (`2,25%`) + HELOC (`4,65%`)** | **`2,85%`** | `1.165 € → 1.396 €` | `0 €` | `81.093 €` | **`+9.212 €`** |
| **1ª Hipot. (`2,25%`) + Préstamo Fijo (`4,20%`)** | **`2,74%`** | **`1.382 €`** (fija) | `0 €` | **`64.666 €`** | **`+25.639 €`** |
| **Rehipoteca Total (`3,25%`, `20` años)** | `3,25%` | `1.361 €` | `3.600 €` | `90.305 €` | Referencia |

### Salto de Cuota y Test de Estrés de Tipos (`3,65%` a `8,65%`)

| Tipo Variable HELOC | Variación | Cuota Disposición (`5` a.) | Cuota Amortización (`15` a.) | Intereses HELOC |
| :---: | :---: | :---: | :---: | :---: |
| **`3,65%`** | `−1,0%` | `183 €/mes` | `433 €/mes` | `28.955 €` |
| **`4,65%` (Base)** | `0,0%` | **`233 €/mes`** | **`464 €/mes`** (`+99,4%`) | **`37.400 €`** |
| **`6,65%`** | `+2,0%` | `333 €/mes` | `528 €/mes` | `54.922 €` |
| **`8,65%`** | `+4,0%` | **`433 €/mes`** | **`596 €/mes`** | **`73.254 €`** |

Evalúa tu tasa de esfuerzo, amortización anticipada y otras hipotecas con nuestra [Calculadora de Ratio Deuda-Ingreso](/es/calculadoras/calculadora-ratio-deuda-ingreso), [Calculadora de Pago de Hipoteca](/es/calculadoras/calculadora-pago-hipoteca), [Calculadora de Amortización de Hipoteca](/es/calculadoras/calculadora-amortizacion-hipoteca), [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion), [Calculadora de Hipotecas Jumbo](/es/calculadoras/calculadora-de-hipotecas-jumbo), [Calculadora Préstamo FHA](/es/calculadoras/calculadora-prestamo-fha), [Calculadora de Hipotecas VA](/es/calculadoras/calculadora-de-hipotecas-va), [Calculadora de Pago Inicial](/es/calculadoras/calculadora-pago-inicial), [Calculadora Alquilar vs. Comprar](/es/calculadoras/calculadora-alquilar-vs-comprar), [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos), [Calculadora TAE](/es/calculadoras/calculadora-tae) y [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes).

Comprueba la rentabilidad de tu reforma o inversión con nuestra [Calculadora de ROI](/es/calculadoras/calculadora-de-roi), [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr), [Calculadora de Propiedad en Alquiler](/es/calculadoras/calculadora-propiedad-alquiler), [Calculadora de Bienes Raíces](/es/calculadoras/calculadora-bienes-raices), [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto), [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto) y [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros).

---

## Preguntas Frecuentes

### ¿Cuánto capital máximo puedo liberar bajo el límite del 80% LTV en España 2026?

La equidad financiable equivale a `(Valor de Tasación × 80%)` menos tu hipoteca pendiente. Sobre una vivienda de `400.000 €` con `180.000 €` de hipoteca restante, tu margen máximo es **`140.000 €`**. Disponer de `60.000 €` sitúa el LTV combinado en el `60,0%` y deja `80.000 €` libres.

### ¿Qué es el salto de cuota entre la fase de carencia/disposición y la amortización?

Durante los `5` años de disposición (solo intereses) sobre `60.000 €` al `4,65%`, pagas `233 €/mes` pero el capital no baja. Al comenzar los `15` años de amortización, la cuota salta un **`+99,4%` (`+231 €/mes`)** hasta **`464 €/mes`** — casi el doble.

### ¿Conviene más mantener mi primera hipoteca barata + HELOC/segunda carga o rehipotecar todo?

Si conservas una primera hipoteca al `2,25%` sobre `180.000 €`, rehipotecar los `240.000 €` completos al `3,25%` (con `1,5%` gastos) cuesta `90.305 €` en intereses y gastos. Mantener la 1ª hipoteca + HELOC al `4,65%` logra un **tipo mixto del `2,85%`** y ahorra **`9.212 €`**; con un préstamo fijo secundario al `4,20%` (tipo mixto `2,74%`), el ahorro sube a **`25.639 €`**.

### ¿Cómo impacta una subida de +2% o +4% en los tipos variables sobre un HELOC?

Una subida de `+2,0%` (del `4,65%` al `6,65%`) eleva la cuota de disposición de `233 €` a `333 €/mes` y la de amortización a `528 €/mes` (intereses totales: `54.922 €`). Un escenario extremo de `+4,0%` (`8,65%`) lleva la amortización a **`596 €/mes`** y `73.254 €` en intereses.

### ¿Cuánto ahorra amortizar capital voluntario durante la fase de disposición?

Aportar amortización voluntaria mensual durante los años de carencia reduce directamente el saldo que entra en la fase de amortización, suavizando el salto de cuota y recortando miles de euros en intereses.

### ¿Qué alternativas equivalentes al HELOC existen en España en 2026?

En España, en lugar de líneas HELOC puras al estilo estadounidense, los bancos ofrecen ampliación de hipoteca (novación), segunda hipoteca o préstamo reforma con garantía hipotecaria, sujetos habitualmente al techo del `80%` de tasación.

### ¿Cómo se calcula el tipo de interés mixto ponderado?

Se pondera cada deuda por su saldo: `(180.000 € × 2,25% + 60.000 € × 4,65%) / 240.000 € = 2,85%`. Así compruebas al instante si resulta más barato que refinanciar toda la hipoteca a los tipos actuales.

### ¿Puedo exportar el cuadro anual de disposición y amortización a Excel?

Sí. El botón Exportar CSV descarga año a año la fase (disposición o amortización), cuota mensual, intereses anuales, capital amortizado y saldo final en formato RFC-4180.
