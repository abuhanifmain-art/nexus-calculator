---
title: "Calculadora de Zakat"
description: "Calcula el Zakat anual (2,5 % lunar o 2,5775 % solar) en 14 divisas con Nisab en oro y plata, pureza de oro 24K–14K, inversiones, criptomonedas, Ushur agrícola y exportación CSV."
metaTitle: "Calculadora de Zakat 2026 — Nisab Oro y Plata"
metaDescription: "Calculadora de Zakat 2026: calcula el 2,5 % sobre ahorros, oro 24K–14K, plata, acciones, ETFs, criptomonedas y negocios descontando deudas exigibles + CSV."
faqs:
  - question: "¿Cuál es el umbral del Nisab en oro y plata en 2026?"
    answer: "El estándar clásico/AAOIFI fija el Nisab en 85 gramos de oro puro 24K o 595 gramos de plata 999, mientras la escuela Hanafi usa 87,48 g de oro (7,5 tolas) o 612,36 g de plata (52,5 tolas). A precios de referencia 2026 (110 €/g oro, 1,28 €/g plata), el Nisab clásico es 9 350 € en oro y 761,60 € en plata."
  - question: "¿Conviene usar el Nisab de oro o el Nisab de plata?"
    answer: "Dado que la plata cotiza hoy muy por debajo del oro, el Nisab de plata (~762 €) es mucho menor que el de oro (~9 350 €). La escuela Hanafi y organizaciones benéficas suelen recomendar la plata por precaución para ayudar a más necesitados, mientras muchos consejos contemporáneos usan el oro como medida realista de solvencia."
  - question: "¿Cómo se calcula el Zakat en joyas de oro de 22K, 21K, 18K o 14K?"
    answer: "Solo tributa el peso de oro fino 24K contenido, excluyendo aleaciones y piedras preciosas. Multiplica el peso bruto por la pureza (`22K = 91,67 %`, `18K = 75 %`, `14K = 58,33 %`): 40 g de oro 18K equivalen a 30 g de oro puro 24K (3 300 € a 110 €/g)."
  - question: "¿Por qué la tasa de Zakat del año solar es 2,5775 % en lugar de 2,5 %?"
    answer: "La tasa canónica del Zakat al-Maal es 1/40 (2,5 %) por año lunar islámico (Hawl, 354,36 días). Si liquidas el Zakat según el calendario solar gregoriano (365,25 días), se aplica el 2,5775 % para compensar los 11 días adicionales."
  - question: "¿Cómo tributan las acciones, ETFs a largo plazo y criptomonedas?"
    answer: "Las acciones de trading y criptomonedas tributan sobre el 100 % de su valor de mercado. En ETFs o fondos pasivos a largo plazo, la norma AAOIFI permite aplicar el 2,5 % solo sobre los activos circulantes zakatables de las empresas — aproximado habitualmente al 25 % del valor total (0,625 % efectivo)."
  - question: "¿Puedo restar el capital completo de mi hipoteca a 25 años?"
    answer: "No. Según el estándar AAOIFI n.º 35 y la mayoría de eruditos contemporáneos, únicamente se deducen las facturas impagadas, impuestos exigibles y cuotas de deuda a corto plazo del ciclo actual, nunca todo el saldo hipotecario plurianual."
  - question: "¿Qué tasa se aplica al Zakat agrícola (Ushur)?"
    answer: "El Zakat agrícola (Ushur) se calcula por separado al cosechar: 10 % para cultivos regados naturalmente por lluvia o manantial, 5 % para riego artificial (bombas/pozos) y 7,5 % para riego mixto."
  - question: "¿Quiénes son los ocho beneficiarios legítimos (Asnaf) del Zakat?"
    answer: "El Corán (Sura At-Tawbah 9:60) establece ocho categorías: los pobres (Al-Fuqara), los necesitados (Al-Masakin), administradores del Zakat, corazones por reconciliar, liberación de cautivos, personas endeudadas (Al-Gharimin), en el camino de Dios y viajeros en apuros (Ibn as-Sabil)."
---

El **Zakat al-Maal** (azaque patrimonial) es el tercer pilar del Islam: una contribución anual obligatoria equivalente al **2,5 %** (1/40) del patrimonio neto excedente mantenido por encima del umbral **Nisab** durante un año lunar completo (**Hawl**). Un cálculo fiel requiere convertir las joyas de oro según su quilataje en gramos de oro puro `24K`, diferenciar el trading activo de la inversión indexada a largo plazo y deducir exclusivamente deudas exigibles a corto plazo.

Nuestra **Calculadora de Zakat 2026** incluye **14 divisas internacionales** con precios de referencia editables que se ajustan automáticamente al cambiar de moneda, selector entre **Nisab de oro y plata**, estándar **clásico (`85 g / 595 g`) o Hanafi (`87,48 g / 612,36 g`)**, tasa **lunar (`2,5 %`) o solar (`2,5775 %`)**, pureza de oro `24K–14K` y módulo separado de **Ushur agrícola (`10 % / 5 % / 7,5 %`)** con guía de reparto entre los **8 Asnaf**. Organiza tu balance familiar con la [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto) y la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros).

## Fórmula del Zakat, Pureza por Quilates y Criterio Lunar vs. Solar

Una vez que tu patrimonio neto zakatable `W_neto` iguala o supera el Nisab durante un *Hawl* completo, el importe anual a pagar resulta de:

$$
W_{\text{neto}} = \left(E + P_{\text{Au}} \sum_{k} g_k \frac{k}{24} + P_{\text{Ag}} g_{\text{Ag}} + I_{\text{act}} + p_{\text{LP}} I_{\text{LP}} + N\right) - D_{\text{cp}}, \qquad Z = r_{\text{cal}} \cdot W_{\text{neto}}
$$

- **Conversión de Quilates (`g_k × k/24`):** `24K` (`999`) = `100 %`, `22K` (`916`) = `91,67 %`, `21K` (`875`) = `87,50 %`, `18K` (`750`) = `75,00 %` y `14K` (`585`) = `58,33 %`. Las gemas y engastes quedan exentos.
- **Vivienda y Bienes Esenciales Exentos:** Tu vivienda habitual, vehículo personal, mobiliario y herramientas de trabajo no tributan (`0 %`); en inmuebles alquilados solo se computan los ingresos netos de alquiler ahorrados en la fecha del Zakat (analiza rentas en la [Calculadora de Propiedad de Alquiler](/es/calculadoras/calculadora-propiedad-alquiler)).

## Ejemplo Práctico 2026: Familia en Euros con Oro `18K` y ETFs

Considera un hogar que calcula su Zakat en 2026 con precios de referencia editables de **`110,00 €/g`** para oro `24K` y **`1,28 €/g`** para plata `999` bajo el Nisab clásico de oro (`85 g` = **`9 350,00 €`**):

1. **Efectivo y Ahorros Bancarios:** **`16 000,00 €`** en cuentas corrientes y de ahorro.
2. **Joyas de Oro `18K` (`40 g` Brutos):** `40 g × (18 / 24) = 30,00 g` de oro fino `24K` × `110,00 €/g` = **`3 300,00 €`**.
3. **Inversiones:** `5 000 €` en acciones activas (`100 %`) + `12 000 €` en ETFs a largo plazo aplicando la cuota zakatable del `25 %` (`3 000 €`) = **`8 000,00 €`** (sigue tus carteras en la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones)).
4. **Activos Brutos menos Pasivos a Corto Plazo:** Total bruto **`27 300,00 €`** menos `1 000 €` de facturas pendientes y `800 €` de impuestos exigibles (`1 800 €`) = **`25 500,00 €`** de patrimonio neto (supera el Nisab de `9 350,00 €`).
5. **Zakat Anual a Pagar:** Al **2,5 % lunar** corresponden **`637,50 €`** (`53,13 €/mes`), o **`657,26 €`** al **2,5775 % solar**.

## Tabla de Benchmarks 2026 por Divisa y Estándar

| Escenario (Precios Ref. 2026) | Nisab Activo | Oro Fino Equiv. | Patrimonio Neto | Zakat Lunar (2,5 %) | Zakat Solar (2,5775 %) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Familia EU (`110 €/g` Oro)** | `9 350,00 €` (Oro 85 g) | 30,00 g (`40 g` 18K) | `25 500,00 €` | **`637,50 €`** | `657,26 €` |
| **Familia DE (`110 €/g` Oro)** | `9 350,00 €` (Oro 85 g) | 45,00 g (`60 g` 18K) | `27 000,00 €` | **`675,00 €`** | `695,92 €` |
| **Familia EE. UU. (`$117`/g)** | `$9,945.00` (Oro 85 g) | 36,67 g (`40 g` 22K) | `$39,290.00` | **`$982.25`** | `$1,012.70` |
| **UK Hanafi (`£1.07`/g Plata)** | `£655.23` (Plata 612,36 g) | 45,83 g (`50 g` 22K) | `£22,123.67` | **`£553.09`** | `£570.24` |

**Referencia Ushur Agrícola:** Sobre una cosecha bruta de `10 000 €`, el riego natural por lluvia tributa `1 000,00 €` (`10 %`) y el riego artificial `500,00 €` (`5 %`).

## Notas Prácticas y Aviso

- **Conversión de Divisas:** Si posees saldos en euros, dólares, libras o dírhams, conviértelos al tipo vigente en tu fecha de Zakat con la [Calculadora de Divisas](/es/calculadoras/calculadora-de-divisas).
- **Aviso:** Los precios del oro y la plata precargados son referencias editables de 2026; actualízalos con la cotización real del día y consulta a un erudito cualificado ante estructuras empresariales complejas.

## Preguntas Frecuentes

### ¿Cuál es el umbral del Nisab en oro y plata en 2026?
El estándar clásico/AAOIFI fija el Nisab en 85 gramos de oro puro 24K o 595 gramos de plata 999, mientras la escuela Hanafi usa 87,48 g de oro (7,5 tolas) o 612,36 g de plata (52,5 tolas). A precios de referencia 2026 (110 €/g oro, 1,28 €/g plata), el Nisab clásico es 9 350 € en oro y 761,60 € en plata.

### ¿Conviene usar el Nisab de oro o el Nisab de plata?
Dado que la plata cotiza hoy muy por debajo del oro, el Nisab de plata (~762 €) es mucho menor que el de oro (~9 350 €). La escuela Hanafi y organizaciones benéficas suelen recomendar la plata por precaución para ayudar a más necesitados, mientras muchos consejos contemporáneos usan el oro como medida realista de solvencia.

### ¿Cómo se calcula el Zakat en joyas de oro de 22K, 21K, 18K o 14K?
Solo tributa el peso de oro fino 24K contenido, excluyendo aleaciones y piedras preciosas. Multiplica el peso bruto por la pureza (`22K = 91,67 %`, `18K = 75 %`, `14K = 58,33 %`): 40 g de oro 18K equivalen a 30 g de oro puro 24K (3 300 € a 110 €/g).

### ¿Por qué la tasa de Zakat del año solar es 2,5775 % en lugar de 2,5 %?
La tasa canónica del Zakat al-Maal es 1/40 (2,5 %) por año lunar islámico (Hawl, 354,36 días). Si liquidas el Zakat según el calendario solar gregoriano (365,25 días), se aplica el 2,5775 % para compensar los 11 días adicionales.

### ¿Cómo tributan las acciones, ETFs a largo plazo y criptomonedas?
Las acciones de trading y criptomonedas tributan sobre el 100 % de su valor de mercado. En ETFs o fondos pasivos a largo plazo, la norma AAOIFI permite aplicar el 2,5 % solo sobre los activos circulantes zakatables de las empresas — aproximado habitualmente al 25 % del valor total (0,625 % efectivo).

### ¿Puedo restar el capital completo de mi hipoteca a 25 años?
No. Según el estándar AAOIFI n.º 35 y la mayoría de eruditos contemporáneos, únicamente se deducen las facturas impagadas, impuestos exigibles y cuotas de deuda a corto plazo del ciclo actual, nunca todo el saldo hipotecario plurianual.

### ¿Qué tasa se aplica al Zakat agrícola (Ushur)?
El Zakat agrícola (Ushur) se calcula por separado al cosechar: 10 % para cultivos regados naturalmente por lluvia o manantial, 5 % para riego artificial (bombas/pozos) y 7,5 % para riego mixto.

### ¿Quiénes son los ocho beneficiarios legítimos (Asnaf) del Zakat?
El Corán (Sura At-Tawbah 9:60) establece ocho categorías: los pobres (Al-Fuqara), los necesitados (Al-Masakin), administradores del Zakat, corazones por reconciliar, liberación de cautivos, personas endeudadas (Al-Gharimin), en el camino de Dios y viajeros en apuros (Ibn as-Sabil).

## Calculadoras Relacionadas de Patrimonio, Ahorro e Inversión

Gestiona tu patrimonio neto, ahorros, divisas y finanzas personales con nuestras herramientas verificadas:

- **Patrimonio y Ahorro:** [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto), [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), [Calculadora de Ahorros de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento), [Calculadora de Certificado de Depósito](/es/calculadoras/calculadora-de-certificado-de-deposito), [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto) y [Calculadora de Divisas](/es/calculadoras/calculadora-de-divisas).
- **Inversiones y Jubilación:** [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), [Calculadora de Rendimiento S&P 500](/es/calculadoras/calculadora-de-rendimiento-sp500), [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), [Calculadora de Reinversión de Dividendos](/es/calculadoras/calculadora-de-reinversion-de-dividendos), [Calculadora de Fondos Mutuos](/es/calculadoras/calculadora-fondos-mutuos), [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos), [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion), [Calculadora 401(k)](/es/calculadoras/calculadora-401k) y [Calculadora Roth IRA](/es/calculadoras/calculadora-roth-ira).
- **Inmuebles, Impuestos y Deudas:** [Calculadora de Bienes Raíces](/es/calculadoras/calculadora-bienes-raices), [Calculadora de Propiedad de Alquiler](/es/calculadoras/calculadora-propiedad-alquiler), [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos), [Calculadora de Salario](/es/calculadoras/calculadora-de-salario), [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion), [Calculadora de Consolidación de Deuda](/es/calculadoras/calculadora-de-consolidacion-de-deuda) y [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos).
