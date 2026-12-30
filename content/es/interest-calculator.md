---
slug: interest-calculator
title: "Calculadora de Interés (2026): Simple, Compuesto, Continuo, TAE e Inflación"
metaTitle: "Calculadora de Interés 2026 — Simple y Compuesto"
metaDescription: "Calculadora de interés 2026: simula interés simple, compuesto y continuo con aportes periódicos, TAE efectiva, impuestos, inflación y matriz de 7 modos."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "¿En qué se diferencian el interés simple, el compuesto y la capitalización continua?"
    answer: "El interés simple se calcula únicamente sobre el capital inicial, el interés compuesto reinvierte los intereses en cada periodo (anual, trimestral, mensual o diario) y la capitalización continua representa el límite matemático P × e^(rt). En 10.000 USD al 5,00 % durante 10 años, el interés simple rinde 5.000,00 USD (15.000,00 total), el compuesto mensual 6.470,10 USD (16.470,10) y el continuo 6.487,21 USD (16.487,21)."
  - question: "¿Cuánta diferencia real existe entre capitalizar anual, mensual o diariamente?"
    answer: "El gran salto está al pasar de interés simple a compuesto anual (+1.288,95 USD en 10.000 USD al 5 % en 10 años). Pasar de anual (16.288,95 USD) a mensual (16.470,10 USD) suma 181,15 USD, y de mensual a diario (16.486,65 USD) añade solo 16,55 USD en toda una década."
  - question: "¿Cómo reducen los impuestos y la inflación el rendimiento compuesto real?"
    answer: "Pagar impuestos cada año merma el capital que sigue capitalizando y la inflación recorta el poder adquisitivo. En 10.000 USD más 250 USD/mes al 6,00 % mensual durante 15 años (55.000 USD aportados), el saldo bruto llega a 97.245,61 USD, un 24 % de impuestos lo baja a 84.458,02 USD (9.302,53 USD en impuestos) y un 2,5 % de inflación deja el poder adquisitivo real en 58.315,35 USD."
  - question: "¿Cómo se convierte un tipo nominal (TIN) en TAE efectiva anual?"
    answer: "Mediante TAE = (1 + r/n)^n - 1 (o e^r - 1 en modo continuo). Un 5,00 % nominal equivale a 5,000 % anual, 5,0625 % semestral, 5,0945 % trimestral, 5,1162 % mensual, 5,1267 % diario y 5,1271 % continuo."
  - question: "¿Qué diferencia hay entre la base Act/365 y la convención bancaria 30/360?"
    answer: "Act/365 divide los días reales entre 365, mientras que la base comercial 30/360 considera todos los meses de 30 días y el año de 360 días (180/360 = exactamente 0,5 años). En 50.000 EUR al 4,50 % simple durante 180 días bajo 30/360, los intereses suman exactamente 1.125,00 EUR."
  - question: "¿Qué precisión ofrecen la Regla del 72 y la Regla del 69,3 frente al tiempo exacto de duplicación?"
    answer: "Al 5,00 % mensual (5,1162 % TAE), la duplicación logarítmica exacta requiere 13,89 años. La Regla del 69,3 (13,86 años) se aproxima casi al milímetro en capitalización frecuente, mientras que la Regla del 72 (14,40 años) sirve como atajo mental."
  - question: "¿Conviene aportar al inicio o al final de cada mes en un plan de ahorro?"
    answer: "Aportar al principio del periodo (renta prepagable) concede a cada depósito un periodo adicional completo de intereses compuestos frente al aporte a final de mes."
  - question: "¿Cuándo usar esta Calculadora de Interés universal frente a herramientas específicas?"
    answer: "Esta calculadora es ideal para contrastar los 7 regímenes de capitalización a la vez, verificar convenciones de días Act/365 o 30/360 y medir el impacto conjunto de impuestos e inflación; usa calculadoras de ahorro, CD, bonos o préstamos cuando haya comisiones bancarias o cuadros de amortización."
---

Ya sea para proyectar un plan de ahorro con aportaciones mensuales, comprobar un depósito a 180 días bajo base comercial 30/360 o evaluar cuánto poder adquisitivo sobrevive tras impuestos e inflación, entender la matemática exacta del interés marca la diferencia entre una estimación optimista y una proyección financiera sólida.

Nuestra **Calculadora de Interés 2026** compara en tiempo real los **7 modos de capitalización** (Simple, Anual, Semestral, Trimestral, Mensual, Diario y Continuo), permite operar en **Años, Meses o Días** (Act/365 y 30/360), añade aportaciones mensuales o anuales, calcula **TAE efectiva**, **saldo neto tras impuestos**, **poder adquisitivo real (Fisher)** y **tiempo exacto de duplicación**, con exportación en CSV.

## Fórmula Universal de Interés Compuesto con Aportes Periódicos

Con capital inicial `P`, tipo nominal anual `r`, `n` periodos de capitalización por año, horizonte `t` en años y aporte periódico `PMT` al final de cada periodo, el saldo final bruto `A` es:

$$A = P\left(1 + \frac{r}{n}\right)^{nt} + PMT \cdot \frac{\left(1 + \frac{r}{n}\right)^{nt} - 1}{r/n}$$

En interés simple el crecimiento es lineal (`P × (1 + r × t)`) y en capitalización continua converge a `P × e^(rt)`. Para análisis dedicados por régimen o despeje de tasas, utiliza también nuestra [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), la [Calculadora de Interés Simple](/es/calculadoras/calculadora-de-interes-simple), la [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes) y la [Calculadora TAE](/es/calculadoras/calculadora-tae).

## Matriz Comparativa de los 7 Modos (10.000 USD al 5,00 %, 10 Años)

A continuación comparamos los resultados exactos del motor (0 % impuestos, 2,5 % inflación anual):

| Modo de Capitalización | Periodos / Año | TAE Efectiva (EAR) | Interés Bruto | Saldo Final Bruto | Extra vs. Simple | Saldo Real (2,5 % IPC) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Interés Simple** | Ninguno | 5,0000 % | 5.000,00 USD | 15.000,00 USD | 0,00 USD | 11.717,98 USD |
| **Anual (1×)** | 1 | 5,0000 % | 6.288,95 USD | 16.288,95 USD | +1.288,95 USD | 12.724,90 USD |
| **Semestral (2×)** | 2 | 5,0625 % | 6.386,16 USD | 16.386,16 USD | +1.386,16 USD | 12.800,85 USD |
| **Trimestral (4×)** | 4 | 5,0945 % | 6.436,19 USD | 16.436,19 USD | +1.436,19 USD | 12.839,93 USD |
| **Mensual (12×)** | 12 | 5,1162 % | 6.470,10 USD | 16.470,10 USD | +1.470,10 USD | 12.866,41 USD |
| **Diaria (365×)** | 365 | 5,1267 % | 6.486,65 USD | 16.486,65 USD | +1.486,65 USD | 12.879,34 USD |
| **Continua (`e^(rt)`)** | Infinito | 5,1271 % | 6.487,21 USD | 16.487,21 USD | +1.487,21 USD | 12.879,78 USD |

Al 5,00 % mensual, el interés compuesto aporta **39,3 %** del saldo final y **+1.470,10 USD** adicionales sobre el interés simple, con un tiempo exacto de duplicación de **13,89 años** (contrastable en nuestra [Calculadora Regla del 72](/es/calculadoras/calculadora-regla-del-72)). Sin embargo, un 2,5 % de inflación erosiona **3.603,68 USD**, situando el saldo real en **12.866,41 USD**.

## Aportaciones Recurrentes, Impuestos e Inflación Real

Combinar depósitos mensuales con retención anual demuestra el verdadero rendimiento neto:

- **Plan 15 Años US (`10.000 USD` + `250 USD/mes`, `6,00 %` mensual, `24 %` imp., `2,5 %` IPC):** Aportes totales **55.000 USD** -> saldo bruto **97.245,61 USD** (bono compuesto de **+13.108,11 USD** frente al simple), tras **9.302,53 USD** en impuestos el neto queda en **84.458,02 USD** (**4,69 %** TAE neta) y el valor real en **58.315,35 USD** (**2,13 %** real).
- **Plan Europeo (`25.000 EUR` + `200 EUR/mes`, `4,00 %` anual, `10 años`, `26,375 %` imp., `2,0 %` IPC):** Aportes **49.000 EUR** -> bruto **66.345,29 EUR**, neto tras 4.381,37 EUR de impuestos **61.230,47 EUR** (**2,95 %** TAE neta) y real **50.230,31 EUR** (**+3.475,19 EUR** de ganancia real).
- **Depósito Corto 30/360 (`50.000 EUR`, `4,50 %` simple, `180 días`):** Exactamente **1.125,00 EUR** de interés (saldo final **51.125,00 EUR**).

## Ahorro, Inversión y Préstamos Relacionados

Aplica estos cálculos a productos concretos con la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), la [Calculadora de Cuenta de Ahorros de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento), la [Calculadora de CD](/es/calculadoras/calculadora-de-cd) y la [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos). Evalúa carteras e inversión a largo plazo mediante la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), la [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro), la [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente), la [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr), la [Calculadora de ROI](/es/calculadoras/calculadora-de-roi) y la [Calculadora de TIR](/es/calculadoras/calculadora-tir). Mide fiscalidad, inflación, jubilación y créditos en la [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion), la [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos), la [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion), la [Calculadora de Anualidad](/es/calculadoras/calculadora-anualidad), la [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos), la [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion) y la [Calculadora Financiera](/es/calculadoras/calculadora-financiera).

## Preguntas Frecuentes

### ¿En qué se diferencian el interés simple, el compuesto y la capitalización continua?

El interés simple se calcula únicamente sobre el capital inicial, el interés compuesto reinvierte los intereses en cada periodo (anual, trimestral, mensual o diario) y la capitalización continua representa el límite matemático P × e^(rt). En 10.000 USD al 5,00 % durante 10 años, el interés simple rinde 5.000,00 USD (15.000,00 total), el compuesto mensual 6.470,10 USD (16.470,10) y el continuo 6.487,21 USD (16.487,21).

### ¿Cuánta diferencia real existe entre capitalizar anual, mensual o diariamente?

El gran salto está al pasar de interés simple a compuesto anual (+1.288,95 USD en 10.000 USD al 5 % en 10 años). Pasar de anual (16.288,95 USD) a mensual (16.470,10 USD) suma 181,15 USD, y de mensual a diario (16.486,65 USD) añade solo 16,55 USD en toda una década.

### ¿Cómo reducen los impuestos y la inflación el rendimiento compuesto real?

Pagar impuestos cada año merma el capital que sigue capitalizando y la inflación recorta el poder adquisitivo. En 10.000 USD más 250 USD/mes al 6,00 % mensual durante 15 años (55.000 USD aportados), el saldo bruto llega a 97.245,61 USD, un 24 % de impuestos lo baja a 84.458,02 USD (9.302,53 USD en impuestos) y un 2,5 % de inflación deja el poder adquisitivo real en 58.315,35 USD.

### ¿Cómo se convierte un tipo nominal (TIN) en TAE efectiva anual?

Mediante TAE = (1 + r/n)^n - 1 (o e^r - 1 en modo continuo). Un 5,00 % nominal equivale a 5,000 % anual, 5,0625 % semestral, 5,0945 % trimestral, 5,1162 % mensual, 5,1267 % diario y 5,1271 % continuo.

### ¿Qué diferencia hay entre la base Act/365 y la convención bancaria 30/360?

Act/365 divide los días reales entre 365, mientras que la base comercial 30/360 considera todos los meses de 30 días y el año de 360 días (180/360 = exactamente 0,5 años). En 50.000 EUR al 4,50 % simple durante 180 días bajo 30/360, los intereses suman exactamente 1.125,00 EUR.

### ¿Qué precisión ofrecen la Regla del 72 y la Regla del 69,3 frente al tiempo exacto de duplicación?

Al 5,00 % mensual (5,1162 % TAE), la duplicación logarítmica exacta requiere 13,89 años. La Regla del 69,3 (13,86 años) se aproxima casi al milímetro en capitalización frecuente, mientras que la Regla del 72 (14,40 años) sirve como atajo mental.

### ¿Conviene aportar al inicio o al final de cada mes en un plan de ahorro?

Aportar al principio del periodo (renta prepagable) concede a cada depósito un periodo adicional completo de intereses compuestos frente al aporte a final de mes.

### ¿Cuándo usar esta Calculadora de Interés universal frente a herramientas específicas?

Esta calculadora es ideal para contrastar los 7 regímenes de capitalización a la vez, verificar convenciones de días Act/365 o 30/360 y medir el impacto conjunto de impuestos e inflación; usa calculadoras de ahorro, CD, bonos o préstamos cuando haya comisiones bancarias o cuadros de amortización.
