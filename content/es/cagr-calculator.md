---
title: "Calculadora de CAGR (Tasa de Crecimiento Anual Compuesto) — 2026"
metaTitle: "Calculadora CAGR 2026: Tasa Real y Proyección"
description: "Calcula la CAGR nominal, real tras inflación y neta tras impuestos 2026, tiempo de duplicación, arrastre de volatilidad, solver inverso, 5 benchmarks y CSV."
metaDescription: "Calcula la CAGR nominal, real tras inflación y neta tras impuestos 2026, tiempo de duplicación, arrastre de volatilidad, solver inverso, 5 benchmarks y CSV."
metaKeywords: "calculadora cagr 2026, tasa crecimiento anual compuesto, cagr real inflacion, solver inverso cagr, arrastre volatilidad media geometrica"
lastUpdated: "2026-12-25"
faqs:
  - question: "¿Cuál es la fórmula exacta de la CAGR y cómo se calcula la CAGR Real (Fisher)?"
    answer: "La CAGR nominal equivale a (Valor Final / Valor Inicial)^(1 / n) menos 1, donde n son los años del horizonte. Para medir el crecimiento real del poder adquisitivo, la ecuación exacta de Fisher divide (1 + CAGR nominal) entre (1 + inflación anual) y resta 1. Un 8,50% nominal con 2,0% de inflación produce un 6,37% de CAGR real."
  - question: "¿Por qué la CAGR geométrica es siempre inferior a la media aritmética (Arrastre de Volatilidad)?"
    answer: "La capitalización es multiplicativa, no aditiva: una caída del 20% exige subir un 25% solo para volver al punto inicial. En nuestra secuencia base de 5 años (+25%, -20%, +25%, +28%, +25%), la media aritmética es 16,60%, pero la CAGR real compuesta es 14,87% (-1,73% de arrastre de volatilidad con 20,5% de desviación típica)."
  - question: "¿Cómo afecta el IRPF de la Base del Ahorro en España 2026 a la CAGR tras impuestos?"
    answer: "Al liquidar plusvalías patrimoniales, la Base del Ahorro en España tributa por tramos (19% hasta 6.000 €, 21% de 6.000 € a 50.000 €, 23% hasta 200.000 €, 27% hasta 300.000 € y 30% por encima). Con nuestro tipo efectivo base del 21%, pasar de 100.000 € a 226.098 € en 10 años (8,50% nominal) genera 26.481 € de impuesto, dejando 199.617 € netos: una CAGR tras impuestos del 7,16% y real neta del 5,06%."
  - question: "¿Qué precisión tiene la Regla del 72 frente al tiempo exacto de duplicación?"
    answer: "El tiempo exacto para duplicar el capital es ln(2) / ln(1 + CAGR). Con un 8,50% de CAGR, la duplicación exacta toma 8,50 años frente a 8,47 años según la Regla del 72 (una desviación mínima de 0,03 años). Por encima del 20%, la Regla del 72 subestima el plazo y conviene usar el cálculo logarítmico exacto."
  - question: "¿Cómo calculo la CAGR entre dos fechas exactas del calendario?"
    answer: "Activa el selector de fechas exactas para dividir los días transcurridos entre 365,25. Por ejemplo, mantener un fondo del 15/01/2021 al 15/07/2026 equivale a 2.007 días o 5,495 años, eliminando sesgos por años incompletos en extractos de bróker o informes de ventas."
  - question: "¿Qué calcula el Solver Inverso de CAGR?"
    answer: "Despejando la fórmula obtienes tres proyecciones clave: valor final proyectado a una CAGR objetivo, capital inicial necesario hoy (221.143 € al 8,50% para alcanzar 500.000 € en 10 años) y años exactos hasta la meta (19,73 años desde 100.000 € hasta 500.000 € al 8,50%)."
  - question: "¿En qué se diferencian CAGR, ROI y TIR?"
    answer: "El ROI mide la rentabilidad acumulada total sin considerar el tiempo (+126,1% en 10 años). La CAGR anualiza una inversión única de principio a fin. La TIR (Tasa Interna de Retorno) es obligatoria cuando existen aportaciones periódicas, dividendos retirados o flujos de caja intermedios."
  - question: "¿Qué resultado ofrece la CAGR ante una pérdida total (-100%)?"
    answer: "Si el valor final llega a 0 € partiendo de un capital positivo, la tasa CAGR exacta es -100,00%, reflejando pérdida íntegra del capital sin distorsiones artificiales."
---

## Cómo funciona la Calculadora de CAGR 2026

La **Tasa de Crecimiento Anual Compuesto (CAGR)** mide el ritmo anual uniforme al que habría crecido una cartera de fondos indexados, una acción o la facturación de una empresa si hubiera capitalizado de forma constante desde el valor inicial hasta el valor final. Es el estándar financiero para comparar inversiones con plazos distintos sobre una misma base anual.

Esta **Calculadora de CAGR 2026** integra cuatro modos profesionales: **CAGR Nominal, Real (Ecuación de Fisher) y Neta tras Impuestos**, **cálculo por fechas exactas** (`días / 365,25`), **Solver Inverso de patrimonio y ventas**, **Analizador de Arrastre de Volatilidad** (media aritmética frente a media geométrica), **matriz de 5 clases de activos** y **exportación CSV**.

### Fórmula Exacta de CAGR Nominal, Real (Fisher) y Tras Impuestos

Para un capital inicial `V_0`, valor final `V_n`, plazo `n` años, inflación anual `i` y tipo impositivo sobre plusvalías `tau`:

$$\text{CAGR}_{\text{nom}} = \left(\frac{V_n}{V_0}\right)^{\!\frac{1}{n}} - 1, \qquad \text{CAGR}_{\text{real}} = \frac{1 + \text{CAGR}_{\text{nom}}}{1 + i} - 1, \qquad \text{CAGR}_{\text{net}} = \left(\frac{V_n - \tau\max(0,\,V_n - V_0)}{V_0}\right)^{\!\frac{1}{n}} - 1$$

Combina la tasa CAGR con nuestra [Calculadora de ROI](/es/calculadoras/calculadora-de-roi), [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto) y [Calculadora TIR](/es/calculadoras/calculadora-tir) cuando haya flujos de caja intermedios.

---

## Caso Práctico España 2026 (`100.000 €` a `226.098 €` en 10 Años)

En nuestro **perfil base España 2026** —una inversión global MSCI World que pasa de `100.000 €` a `226.098 €` en `10` años, con `2,0%` de inflación objetivo del BCE y `21,0%` de tipo efectivo medio en la *Base del ahorro* del IRPF:

| Indicador de Rentabilidad | Tasa Anualizada | Patrimonio Final | Interpretación Financiera |
| :--- | :---: | :---: | :--- |
| **CAGR Nominal** | **`8,50%`** | **`226.098 €`** | Multiplicador `2,26×` (`+126,1%` acumulado) |
| **CAGR Tras Impuestos (`21%` IRPF)** | **`7,16%`** | **`199.617 €`** | `26.481 €` de impuestos (`−1,34%` carga fiscal) |
| **CAGR Real (Fisher, `2,0%` IPC)** | **`6,37%`** | **`185.479 €`** | Poder adquisitivo real a precios de hoy |
| **CAGR Real Neta tras Impuestos** | **`5,06%`** | **`163.755 €`** | Crecimiento gastable neto real |
| **Tiempo Exacto de Duplicación** | **`8,50 años`** | `2,00×` | Regla del 72: `8,47 años` |

Si tu objetivo patrimonial es alcanzar **`500.000 €`** al mismo `8,50%` anual, el **Solver Inverso** indica que necesitarás **`19,73 años`** partiendo de `100.000 €`, o bien invertir **`221.143 €`** hoy para lograrlo en `10` años. Simula aportaciones mensuales y planes de largo plazo con nuestra [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), [Calculadora FIRE de Retiro Anticipado](/es/calculadoras/calculadora-fire-retiro-anticipado) y [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion).

---

## Media Aritmética vs. CAGR Geométrica (Arrastre de Volatilidad)

Evaluar un fondo por su **media aritmética** lleva a sobreestimar sistemáticamente la riqueza futura. Como las pérdidas y ganancias son asimétricas (`−20%` requiere `+25%` para recuperarse), la volatilidad reduce el rendimiento compuesto real según la aproximación `CAGR ≈ Media − (σ² / 2)`.

En nuestra secuencia de **5 años** (`+25%`, `−20%`, `+25%`, `+28%`, `+25%`) sobre `100.000 €`:

| Métrica de Secuencia | Valor | Impacto en Cartera |
| :--- | :---: | :--- |
| **Media Aritmética Simple** | `16,60%` | Promedio lineal engañoso (`+83% / 5`) |
| **CAGR Geométrica Real** | **`14,87%`** | Tasa exacta que lleva `100.000 €` a `200.000 €` (`2,00×`) |
| **Arrastre de Volatilidad** | **`−1,73%`** | Penalización anual causada por `20,5%` de volatilidad |
| **Caída Máxima (Drawdown)** | **`−20,0%`** | Retroceso del Año 2 desde `125.000 €` a `100.000 €` |

Controla el riesgo de secuencia en fases de retirada con nuestra [Calculadora de Anualidad](/es/calculadoras/calculadora-anualidad), [Calculadora 401(k)](/es/calculadoras/calculadora-401k) y [Calculadora Roth IRA](/es/calculadoras/calculadora-roth-ira).

---

## Matriz Comparativa de 5 Clases de Activos (`100.000 €` a 10 Años)

Compara la evolución de `100.000 €` durante `10` años con `2,0%` de inflación en cinco referencias clave:

| Activo / Benchmark | CAGR Nominal | Capital Nominal (10 A.) | Capital Real (Hoy) | Multiplicador |
| :--- | :---: | :---: | :---: | :---: |
| **Liquidez / Letras del Tesoro** | `3,5%` | `141.060 €` | `115.718 €` | `1,41×` |
| **Bonos Agregados** | `4,5%` | `155.297 €` | `127.398 €` | `1,55×` |
| **ETF MSCI World Global** | `8,5%` | `226.098 €` | `185.479 €` | `2,26×` |
| **S&P 500 Histórico** | `10,0%` | `259.374 €` | `212.777 €` | `2,59×` |
| **SaaS ARR Cuartil Superior** | `25,0%` | `931.323 €` | `764.009 €` | `9,31×` |

Profundiza en la pérdida de poder adquisitivo con nuestra [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion), compara depósitos en la [Calculadora de CD / Depósitos](/es/calculadoras/calculadora-de-cd), [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros) y [Calculadora de Interés Simple](/es/calculadoras/calculadora-de-interes-simple), o actualiza flujos mediante nuestra [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente), [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro) y [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes).

Para empresas, startups e inversión inmobiliaria, complementa tu análisis con nuestra [Calculadora de Margen](/es/calculadoras/calculadora-de-margen), [Calculadora de Punto de Equilibrio](/es/calculadoras/calculadora-de-punto-de-equilibrio), [Calculadora de Depreciación](/es/calculadoras/calculadora-depreciacion), [Calculadora de Propiedad en Alquiler](/es/calculadoras/calculadora-propiedad-alquiler), [Calculadora Alquilar vs. Comprar](/es/calculadoras/calculadora-alquilar-vs-comprar) y [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto).

---

## Preguntas Frecuentes

### ¿Cuál es la fórmula exacta de la CAGR y cómo se calcula la CAGR Real (Fisher)?

La CAGR nominal equivale a `(Valor Final / Valor Inicial)^(1 / n) − 1`, donde `n` son los años del horizonte. Para medir el crecimiento real del poder adquisitivo, la ecuación exacta de Fisher divide `(1 + CAGR nominal)` entre `(1 + inflación anual)` y resta `1`. Un `8,50%` nominal con `2,0%` de inflación produce un **`6,37%` de CAGR real**.

### ¿Por qué la CAGR geométrica es siempre inferior a la media aritmética (Arrastre de Volatilidad)?

La capitalización es multiplicativa, no aditiva: una caída del `20%` exige subir un `25%` solo para volver al punto inicial. En nuestra secuencia base de `5` años (`+25%, −20%, +25%, +28%, +25%`), la media aritmética es `16,60%`, pero la CAGR real compuesta es **`14,87%`** (**`−1,73%`** de arrastre de volatilidad con `20,5%` de desviación típica).

### ¿Cómo afecta el IRPF de la Base del Ahorro en España 2026 a la CAGR tras impuestos?

Al liquidar plusvalías patrimoniales, la Base del Ahorro en España tributa por tramos (`19%` hasta `6.000 €`, `21%` hasta `50.000 €`, `23%` hasta `200.000 €`, `27%` hasta `300.000 €` y `30%` por encima). Con nuestro tipo efectivo base del `21%`, pasar de `100.000 €` a `226.098 €` en `10` años (`8,50%` nominal) genera `26.481 €` de impuesto, dejando `199.617 €` netos: una **CAGR tras impuestos del `7,16%`** y **real neta del `5,06%`**.

### ¿Qué precisión tiene la Regla del 72 frente al tiempo exacto de duplicación?

El tiempo exacto para duplicar el capital es `ln(2) / ln(1 + CAGR)`. Con un `8,50%` de CAGR, la duplicación exacta toma **`8,50 años`** frente a `8,47 años` según la Regla del 72 (una desviación mínima de `0,03` años). Por encima del `20%`, la Regla del 72 subestima el plazo y conviene usar el cálculo logarítmico exacto.

### ¿Cómo calculo la CAGR entre dos fechas exactas del calendario?

Activa el selector de fechas exactas para dividir los días transcurridos entre `365,25`. Por ejemplo, mantener un fondo del `15/01/2021` al `15/07/2026` equivale a `2.007` días o **`5,495 años`**, eliminando sesgos por años incompletos en extractos de bróker o informes de ventas.

### ¿Qué calcula el Solver Inverso de CAGR?

Despejando la fórmula obtienes tres proyecciones clave: valor final proyectado a una CAGR objetivo, capital inicial necesario hoy (**`221.143 €`** al `8,50%` para alcanzar `500.000 €` en `10` años) y años exactos hasta la meta (**`19,73 años`** desde `100.000 €` hasta `500.000 €` al `8,50%`).

### ¿En qué se diferencian CAGR, ROI y TIR?

El ROI mide la rentabilidad acumulada total sin considerar el tiempo (`+126,1%` en `10` años). La CAGR anualiza una inversión única de principio a fin. La TIR (Tasa Interna de Retorno) es obligatoria cuando existen aportaciones periódicas, dividendos retirados o flujos de caja intermedios.

### ¿Qué resultado ofrece la CAGR ante una pérdida total (-100%)?

Si el valor final llega a `0 €` partiendo de un capital positivo, la tasa CAGR exacta es **`−100,00%`**, reflejando pérdida íntegra del capital sin distorsiones artificiales.
