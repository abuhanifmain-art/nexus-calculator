---
title: "Calculadora Alquilar vs. Comprar Vivienda — 2026"
metaTitle: "Alquilar o Comprar 2026: Punto de Equilibrio e ITP"
description: "Compara alquilar vs. comprar vivienda en 2026: alquiler de equilibrio, regla del 5%, ITP Madrid 6% vs Cataluña 10%, IRPF ETF y tabla a 30 años."
metaDescription: "Compara alquilar vs. comprar vivienda en 2026: alquiler de equilibrio, regla del 5%, ITP Madrid 6% vs Cataluña 10%, IRPF ETF y tabla a 30 años."
metaKeywords: "calculadora alquilar o comprar 2026, comprar o alquilar piso espana, itp madrid cataluna, regla del 5 por ciento vivienda, coste de oportunidad hipoteca"
lastUpdated: "2026-12-25"
faqs:
  - question: "¿Cuál es la fórmula exacta para comparar alquilar vs. comprar vivienda?"
    answer: "Nuestro motor 2026 compara el patrimonio neto después de impuestos del comprador (valor de la casa menos hipoteca restante y gastos de venta) frente al del inquilino que invierte la entrada, los gastos de compra (ITP y notaría) y el ahorro mensual en ETFs descontando el IRPF del ahorro sobre las ganancias."
  - question: "¿Qué es el alquiler mensual de equilibrio y cómo interpretarlo?"
    answer: "Es el alquiler inicial exacto con el que comprar y alquilar producen el mismo patrimonio neto al final de tu horizonte. En nuestro escenario base de España 2026 (vivienda de 320.000 € al 3,1% fijo), el alquiler de equilibrio a 10 años es de 1.144 €/mes: si alquilas por debajo, conviene alquilar; por encima, comprar."
  - question: "¿Cuánto retrasan el punto de equilibrio los distintos tipos de ITP en España en 2026?"
    answer: "En una vivienda de segunda mano de 320.000 € con un alquiler equivalente de 1.250 €/mes, comprar en Madrid (ITP general 6% + 1,5% gastos = 7,5%) alcanza el equilibrio en 5,5 años, frente a 6,9 años en la media española (ITP 8%) y 8,6 años en Cataluña (ITP 10% hasta 600.000 €)."
  - question: "¿Por qué la cuota hipotecaria no se puede comparar directamente con el alquiler?"
    answer: "Parte de la cuota hipotecaria amortiza capital (ahorro propio), mientras que intereses, ITP, IBI, comunidad, seguro, mantenimiento y el coste de oportunidad del efectivo inmovilizado en la entrada son gastos irrecuperables."
  - question: "¿Cómo funciona la regla del 5% (coste económico de uso) en 2026?"
    answer: "La regla del 5% estima los costes anuales irrecuperables de ser propietario como porcentaje del valor de la vivienda. Con hipotecas fijas en España cerca del 3,1% en 2026 y una revalorización del 3,0%, el coste económico neto anual se sitúa en torno al 4,38% (14.014 €/año sobre 320.000 €)."
  - question: "¿Cuántos años debo quedarme en un piso en España para que compense comprar?"
    answer: "Debido a que los gastos de compraventa en España rondan el 7,5% al 11,5% a fondo perdido desde el día uno, comprar suele necesitar entre 5,5 y 9 años para superar al alquiler con inversión indexada. Si prevés mudarte en menos de 5 años, alquilar suele ser superior."
  - question: "¿Incluye la calculadora los impuestos sobre las ganancias de la cartera del inquilino?"
    answer: "Sí. El motor registra cada mes el capital aportado por el inquilino y aplica el IRPF de la base del ahorro (21% por defecto en el tramo de 6.000 € a 50.000 €) exclusivamente sobre la plusvalía generada, nunca sobre el principal ahorrado."
  - question: "¿Qué ocurre si suben los tipos hipotecarios o la vivienda apenas se revaloriza?"
    answer: "El resultado cambia radicalmente: si el tipo hipotecario sube +1,5% (al 4,6%), la vivienda crece solo al 1,0%/año o la bolsa rinde +2,0% adicional (9,0%/año), el ganador a 10 años pasa de comprar (+19.206 €) a alquilar."
---

## Cómo funciona la Calculadora Alquilar vs. Comprar 2026

Enfrentar la cuota de una hipoteca contra el precio del alquiler mensual es engañoso: la parte de amortización construye tu patrimonio, pero los **gastos de compra a fondo perdido (ITP, notaría, registro)**, los intereses, el IBI, la comunidad, el mantenimiento y el **coste de oportunidad** de invertir la entrada en bolsa inclinan la balanza según los años que permanezcas en la vivienda.

Esta **Calculadora Alquilar o Comprar 2026** simula mes a mes la amortización hipotecaria y una cartera indexada equivalente (descontando IRPF de la base del ahorro solo sobre ganancias) en cuatro módulos: **Cruce Patrimonial a 30 Años**, **Coste Económico de Uso (Regla del 5%)**, **Comparador Regional ITP 2026** y **Tests de Estrés**.

### Fórmula de Patrimonio Neto Después de Impuestos y Coste de Uso (Poterba)

Siendo `P` el precio de compra, `L_t` la deuda hipotecaria pendiente, `s` los gastos de venta, `V_t` la cartera de ETFs del inquilino (con base de coste `B_t` y tipo fiscal `tau_cg`), `I_1 + Tax_1 + Maint_1 + HOA_1` los costes anuales del propietario, `A_close` los gastos de compraventa amortizados, `O_1` el coste de oportunidad del efectivo inicial y `g_h P` la revalorización esperada:

$$\Delta W_t = \left[(P_t - L_t) - s P_t\right] - \left[V_t - \tau_{\text{cg}}\max(0, V_t - B_t) + \text{Fianza}\right], \qquad U_1 = I_1 + \text{Tax}_1 + \text{Maint}_1 + \text{HOA}_1 + A_{\text{close}} + O_1 - g_h P$$

Cuando `Delta W_t > 0`, comprar supera a alquilar en el año `t`. Complementa tus cálculos de financiación con la [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas) y la [Calculadora de Amortización de Hipoteca](/es/calculadoras/calculadora-amortizacion-hipoteca).

---

## Caso Práctico España 2026 (`320.000 €` vs. `1.250 €/mes` de Alquiler)

En nuestro **perfil base de España 2026** —vivienda de `320.000 €`, `20%` de entrada (`64.000 €`) más `9,5%` de gastos (`30.400 €` = **`94.400 €` de efectivo inicial**), hipoteca a `25` años al `3,10%` fijo (`1.227 €/mes`), `0,40%` IBI, `1,0%` mantenimiento, `110 €/mes` comunidad y seguro, `3,0%` revalorización, `3,0%` gastos de venta, alquiler `1.250 €/mes` creciendo `3,0%/año` e inversión indexada al `7,0%` (`21%` IRPF)— así evoluciona el patrimonio neto:

| Horizonte de Permanencia | Patrimonio Comprador (Neto) | Patrimonio Inquilino ETF (Neto) | Ventaja Comprar | Mejor Opción |
| :---: | :---: | :---: | :---: | :---: |
| **3 Años** | `104.507 €` | `127.752 €` | `-23.245 €` | **Alquilar + ETF** |
| **5 Años** | `140.521 €` | `152.041 €` | `-11.520 €` | **Alquilar + ETF** |
| **7 Años** | `178.774 €` | `178.202 €` | `+572 €` | **Comprar (`6,9 años` equilibrio)** |
| **10 Años** | **`240.658 €`** | **`221.452 €`** | **`+19.206 €`** | **Gana Comprar** |
| **15 Años** | `357.093 €` | `306.530 €` | `+50.564 €` | **Gana Comprar** |
| **20 Años** | `497.515 €` | `417.637 €` | `+79.878 €` | **Gana Comprar** |
| **30 Años** | `910.053 €` | `791.913 €` | `+118.140 €` | **Gana Comprar** |

- **Alquiler Mensual de Equilibrio (10 años):** **`1.144 €/mes`**. Si puedes alquilar un piso equivalente por menos de `1.144 €/mes`, alquilar + invertir gana; por encima, comprar genera más patrimonio.
- **PER de Vivienda y Regla del 5%:** PER `21,3×` con un coste económico neto anual del **`4,38%`** (`14.014 €/año`). Estima tu alquiler máximo con la [Calculadora de Alquiler](/es/calculadoras/calculadora-de-alquiler) y tu capacidad de compra en la [Calculadora de Asequibilidad de Vivienda](/es/calculadoras/calculadora-asequibilidad-vivienda).

---

## Impacto del ITP 2026 por Comunidad Autónoma (Madrid vs. Cataluña)

El **Impuesto de Transmisiones Patrimoniales (ITP)** es el mayor coste hundido al comprar segunda mano en España. En `2026`, la brecha entre **Madrid (`6%` general)** y **Cataluña (`10%` hasta `600.000 €`, progresivo hasta `13%`)** desplaza el punto de equilibrio en **`3,1 años` completos**:

| Perfil Autonómico 2026 (`320.000 €`) | Gastos Compra Totales | Efectivo Inicial | Punto de Equilibrio | Ventaja Comprar (10 Años) |
| :--- | :---: | :---: | :---: | :---: |
| **Madrid (`6%` ITP + `1,5%` notaría/reg.)** | `7,5%` (`24.000 €`) | `88.000 €` | **`5,5 años`** | **`+30.496 €`** |
| **Media España (`8%` ITP + `1,5%`)** | `9,5%` (`30.400 €`) | `94.400 €` | **`6,9 años`** | **`+19.206 €`** |
| **Cataluña (`10%` ITP + `1,5%`)** | `11,5%` (`36.800 €`) | `100.800 €` | **`8,6 años`** | **`+7.916 €`** |

Planifica el ahorro de entrada y gastos con nuestra [Calculadora de Pago Inicial](/es/calculadoras/calculadora-pago-inicial) y analiza tu carga fiscal en la [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos).

---

## Pruebas de Estrés a 10 Años: Cuándo Cambia el Ganador

| Escenario de Estrés (10 Años) | Equilibrio | Ventaja Comprar | Ganador |
| :--- | :---: | :---: | :---: |
| **Escenario Base (`3,1%` hipoteca, `3,0%` casa, `7,0%` ETF)** | `6,9 años` | **`+19.206 €`** | **Comprar** |
| **Tipos Hipotecarios `+1,5%` (`4,6%`)** | `30+ años` | `-24.657 €` | **Alquilar** |
| **Vivienda Plana (`1,0%/año`)** | `30+ años` | `-49.093 €` | **Alquilar** |
| **Bolsa / ETF `+2,0%` (`9,0%/año`)** | `30+ años` | `-16.020 €` | **Alquilar** |

Compara el potencial bursátil con la [Calculadora S&P 500](/es/calculadoras/calculadora-de-rendimiento-sp500), la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones) y la [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto).

---

## Calculadoras Relacionadas de Vivienda, Hipotecas e Inversión

- **Hipotecas y Plazos:** [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas), [Calculadora de Amortización de Hipoteca](/es/calculadoras/calculadora-amortizacion-hipoteca), [Calculadora de Pago de Hipoteca](/es/calculadoras/calculadora-pago-hipoteca), [Calculadora de Refinanciamiento Hipotecario](/es/calculadoras/calculadora-de-refinanciamiento-hipotecario), [Hipoteca a 15 Años](/es/calculadoras/calculadora-de-hipoteca-a-15-anos), [Hipoteca a 30 Años](/es/calculadoras/calculadora-de-hipoteca-a-30-anos)
- **Compra y Financiación:** [Asequibilidad de Vivienda](/es/calculadoras/calculadora-asequibilidad-vivienda), [Calculadora de Pago Inicial](/es/calculadoras/calculadora-pago-inicial), [Préstamo FHA](/es/calculadoras/calculadora-prestamo-fha), [Hipoteca VA](/es/calculadoras/calculadora-de-hipotecas-va), [Calculadora HELOC](/es/calculadoras/calculadora-heloc)
- **Alquiler e Inversión Inmobiliaria:** [Calculadora de Alquiler](/es/calculadoras/calculadora-de-alquiler), [Calculadora de Bienes Raíces](/es/calculadoras/calculadora-bienes-raices), [Propiedad en Alquiler](/es/calculadoras/calculadora-propiedad-alquiler), [Calculadora de Cap Rate](/es/calculadoras/calculadora-de-cap-rate)
- **Alternativa Bursátil y Presupuesto:** [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), [Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), [Calculadora S&P 500](/es/calculadoras/calculadora-de-rendimiento-sp500), [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion), [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos), [Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto), [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto)

---

## Preguntas Frecuentes

### ¿Cuál es la fórmula exacta para comparar alquilar vs. comprar vivienda?
Nuestro motor 2026 compara el patrimonio neto después de impuestos del comprador (valor de la casa menos hipoteca restante y gastos de venta) frente al del inquilino que invierte la entrada, los gastos de compra (ITP y notaría) y el ahorro mensual en ETFs descontando el IRPF del ahorro sobre las ganancias.

### ¿Qué es el alquiler mensual de equilibrio y cómo interpretarlo?
Es el alquiler inicial exacto con el que comprar y alquilar producen el mismo patrimonio neto al final de tu horizonte. En nuestro escenario base de España 2026 (vivienda de `320.000 €` al `3,1%` fijo), el alquiler de equilibrio a 10 años es de **`1.144 €/mes`**: si alquilas por debajo, conviene alquilar; por encima, comprar.

### ¿Cuánto retrasan el punto de equilibrio los distintos tipos de ITP en España en 2026?
En una vivienda de segunda mano de `320.000 €` con un alquiler equivalente de `1.250 €/mes`, comprar en Madrid (ITP general `6%` + `1,5%` gastos = `7,5%`) alcanza el equilibrio en **`5,5 años`**, frente a `6,9 años` en la media española (`ITP 8%`) y `8,6 años` en Cataluña (`ITP 10%` hasta `600.000 €`).

### ¿Por qué la cuota hipotecaria no se puede comparar directamente con el alquiler?
Parte de la cuota hipotecaria amortiza capital (ahorro propio), mientras que intereses, ITP, IBI, comunidad, seguro, mantenimiento y el coste de oportunidad del efectivo inmovilizado en la entrada son gastos irrecuperables.

### ¿Cómo funciona la regla del 5% (coste económico de uso) en 2026?
La regla del `5%` estima los costes anuales irrecuperables de ser propietario como porcentaje del valor de la vivienda. Con hipotecas fijas en España cerca del `3,1%` en 2026 y una revalorización del `3,0%`, el coste económico neto anual se sitúa en torno al **`4,38%`** (`14.014 €/año` sobre `320.000 €`).

### ¿Cuántos años debo quedarme en un piso en España para que compense comprar?
Debido a que los gastos de compraventa en España rondan el `7,5%` al `11,5%` a fondo perdido desde el día uno, comprar suele necesitar entre `5,5` y `9` años para superar al alquiler con inversión indexada. Si prevés mudarte en menos de `5` años, alquilar suele ser superior.

### ¿Incluye la calculadora los impuestos sobre las ganancias de la cartera del inquilino?
Sí. El motor registra cada mes el capital aportado por el inquilino y aplica el IRPF de la base del ahorro (`21%` por defecto en el tramo de `6.000 €` a `50.000 €`) exclusivamente sobre la plusvalía generada, nunca sobre el principal ahorrado.

### ¿Qué ocurre si suben los tipos hipotecarios o la vivienda apenas se revaloriza?
El resultado cambia radicalmente: si el tipo hipotecario sube `+1,5%` (al `4,6%`), la vivienda crece solo al `1,0%/año` o la bolsa rinde `+2,0%` adicional (`9,0%/año`), el ganador a 10 años pasa de comprar (`+19.206 €`) a alquilar.
