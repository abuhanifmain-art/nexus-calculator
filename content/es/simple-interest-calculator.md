---
title: "Calculadora de Interés Simple"
slug: "simple-interest-calculator"
category: "Financial"
locale: "es"
metaTitle: "Calculadora Interés Simple 2026: I = Prt y 360/365"
metaDescription: "Calculadora de interés simple 2026 (I = Prt): despeja interés, capital, tasa o tiempo con base comercial 360 vs. 365, rendimiento neto, tabla y archivo CSV."
lastUpdated: "2026-12-25"
faqs:
  - question: "Cuál es la fórmula exacta del interés simple y del monto final?"
    answer: "El interés simple se calcula únicamente sobre el capital inicial mediante I = P × r × t, donde P es el capital, r la tasa anual decimal y t el tiempo en años. El monto final es A = P(1 + rt). Por ejemplo, 10,000 USD al 6.0 % durante 5 años producen 3,000 USD de interés y un saldo total de 13,000 USD."
  - question: "Cómo despejar el capital inicial, la tasa de interés o el plazo en interés simple?"
    answer: "Despejando A = P(1 + rt) obtienes: Capital P = A / (1 + rt), Tasa anual r = (A - P) / (P × t) y Tiempo t = (A - P) / (P × r). Selecciona cualquiera de los cuatro botones del motor para resolver al instante la variable desconocida."
  - question: "Qué diferencia hay entre el año civil de 365 días y el año comercial de 360 días?"
    answer: "La base exacta divide el año en 365 días, mientras la regla bancaria o comercial divide por 360 días (estándar en pagarés, letras del Tesoro y descuentos bancarios). Como 1/360 es 1.389 % mayor que 1/365, un bono de 25,000 USD a 180 días al 4.75 % genera 593.75 USD en base 360 frente a 585.62 USD en base 365 (+8.13 USD)."
  - question: "Cuánto dinero extra genera el interés compuesto frente al interés simple en 5 años?"
    answer: "El interés simple crece en línea recta. Con 10,000 USD al 6.0 % en 5 años, el interés simple llega a 13,000.00 USD (CAGR equivalente de 5.387 %), mientras la capitalización mensual alcanza 13,488.50 USD (+488.50 USD) y la diaria 13,498.26 USD (+498.26 USD)."
  - question: "Cómo reducen los impuestos el rendimiento neto del interés simple?"
    answer: "Los intereses en cuentas gravables tributan como renta del ahorro o ingreso ordinario. Con un impuesto del 22 % sobre nuestro pagaré de 10,000 USD a 5 años, se retienen 660.00 USD, reduciendo el interés neto a 2,340.00 USD y la tasa efectiva neta del 6.00 % al 4.68 %."
  - question: "Qué productos financieros reales aplican interés simple?"
    answer: "Se utiliza en préstamos automotrices de interés diario simple, pagarés comerciales a corto plazo, letras del Tesoro (T-Bills), créditos puente y depósitos a plazo que abonan intereses periódicos sin reinvertirlos."
  - question: "El interés simple conviene más al prestatario o al inversionista?"
    answer: "Favorece al prestatario porque los intereses no generan nuevos intereses sobre sí mismos, mientras que el inversionista de largo plazo prefiere el interés compuesto. En plazos cortos de 180 días la diferencia es mínima (5.91 USD sobre 25,000 USD)."
  - question: "Por qué disminuye la tasa compuesta equivalente (CAGR) del interés simple con el tiempo?"
    answer: "Al cobrarse siempre la misma cuota anual de interés (600 USD/año sobre 10,000 USD al 6 %), cada año representa un porcentaje menor sobre el saldo acumulado: en 5 años la CAGR equivalente baja del 6.00 % al 5.387 %."
---

El **interés simple** calcula los intereses exclusivamente sobre el capital inicial, sin capitalizar ganancias previas. Sin embargo, en la práctica bancaria y comercial es indispensable dominar las **bases de conteo de días (`365` civil vs. `360` comercial)**, el **despeje algebraico de 4 variables** (`I/A`, `P`, `r`, `t`), la **retención fiscal neta** y la brecha frente a la capitalización exponencial. Si buscas modelar reinversión automática, consulta nuestra [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto) o la [Calculadora de Interés](/es/calculadoras/calculadora-de-interes).

## Ecuación del Interés Simple y Despeje de 4 Variables

Con capital inicial `P`, tasa nominal anual `r` y plazo `t` expresado en años (`días / 365`, `días / 360` o `meses / 12`), el interés `I` y el saldo final `A` cumplen:

$$I = P \cdot r \cdot t, \quad A = P(1 + r t)$$

Despejando esta ecuación obtienes `P = A / (1 + rt)`, `r = (A - P) / (P × t)` y `t = (A - P) / (P × r)`. Para comparar tasas reales con comisiones bancarias, utiliza la [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes) y la [Calculadora TAE](/es/calculadoras/calculadora-tae).

## Ejemplos Verificados 2026: Base Civil `365` vs. Comercial `360`

| Indicador | Pagaré EE. UU. 5 Años (`$10k`) | T-Bill 180d (`$25k`, Base `360`) | Nota Europa 3 Años (`€15k`) | Comercial 270d `30/360` (`€20k`) |
| :--- | :--- | :--- | :--- | :--- |
| **Base / Tiempo (`t` años)** | `Exacto/365` (`5.000` años) | `Comercial 360` (`0.500` años) | `Exacto/365` (`3.000` años) | `30/360` (`0.750` años) |
| **Interés Simple Bruto (`I`)** | **`$3,000.00`** (`$50.00/mes`) | **`$593.75`** (`$3.30/día`) | **`€2,025.00`** (`€56.25/mes`) | **`€637.50`** (`€2.36/día`) |
| **Saldo Final Bruto (`A`)** | **`$13,000.00`** | **`$25,593.75`** | **`€17,025.00`** | **`€20,637.50`** |
| **Impuesto / Retención** | `22 %` (`-$660.00`) | `24 %` (`-$142.50`) | `30 %` (`-€607.50`) | `26.375 %` (`-€168.14`) |
| **Saldo Neto (Tasa Neta)** | **`$12,340.00`** (`4.68 %`) | **`$25,451.25`** (`3.61 %`) | **`€16,417.50`** (`3.15 %`) | **`€20,469.36`** (`3.13 %`) |
| **Capitalización Mensual** | `$13,488.50` (**`+$488.50`**) | `$25,599.66` (`+$5.91`) | `€17,163.72` (`+€138.72`) | `€20,646.61` (`+€9.11`) |
| **Diferencia Base `360` vs `365`** | `+$41.67` (`+1.389 %`) | **`+$8.13`** (`$593.75` vs `$585.62`) | `+€28.13` | **`+€8.73`** (`€637.50` vs `€628.77`) |

Estima el tiempo de duplicación bajo capitalización en nuestra [Calculadora Regla del 72](/es/calculadoras/calculadora-regla-del-72) y descuenta la pérdida de poder adquisitivo con la [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion).

## Aplicaciones en Préstamos, Depósitos y Renta Fija

El interés simple diario rige numerosos créditos con cuotas amortizadas; revisa tus pagos detallados con la [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos), la [Calculadora de Préstamo de Auto](/es/calculadoras/calculadora-prestamo-auto), la [Calculadora de Préstamos Personales](/es/calculadoras/calculadora-prestamos-personales), la [Calculadora de Préstamos Estudiantiles](/es/calculadoras/calculadora-prestamos-estudiantiles), la [Calculadora de Préstamos Comerciales](/es/calculadoras/calculadora-prestamos-comerciales), la [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion), la [Calculadora de Pagos](/es/calculadoras/calculadora-de-pagos) y la [Calculadora de Pago de Deudas](/es/calculadoras/calculadora-pago-deudas).

Para depósitos y renta fija, compara instrumentos usando la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), la [Calculadora de Cuenta de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento), la [Calculadora de CD](/es/calculadoras/calculadora-de-cd), la [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos), la [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro), la [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente), la [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr) y la [Calculadora de ROI](/es/calculadoras/calculadora-de-roi).

## Preguntas Frecuentes

### Cuál es la fórmula exacta del interés simple y del monto final?

Se aplica `I = P × r × t` y `A = P(1 + rt)`. Sobre `$10,000` al `6.0 %` durante `5` años, el interés bruto es **`$3,000.00`** y el monto final **`$13,000.00`**.

### Cómo despejar el capital inicial, la tasa de interés o el plazo en interés simple?

Desde `A = P(1 + rt)` despejas `P = A / (1 + rt)`, `r = (A - P) / (P × t)` o `t = (A - P) / (P × r)` seleccionando el modo deseado en el panel izquierdo.

### Qué diferencia hay entre el año civil de 365 días y el año comercial de 360 días?

La base comercial de `360` días aumenta el interés un **`+1.389 %`** frente a `365` días: en `$25,000` a `180` días al `4.75 %`, genera **`$593.75`** en base 360 frente a `$585.62` en base 365 (`+$8.13`).

### Cuánto dinero extra genera el interés compuesto frente al interés simple en 5 años?

Con `$10,000` al `6.0 %` en `5` años, el interés simple suma `$13,000.00`, mientras la capitalización mensual alcanza **`$13,488.50`** (`+$488.50`) y la diaria **`$13,498.26`** (`+$498.26`).

### Cómo reducen los impuestos el rendimiento neto del interés simple?

Una tasa impositiva del `22 %` sobre `$3,000.00` retiene `$660.00`, dejando **`$2,340.00`** netos y reduciendo la rentabilidad efectiva del `6.00 %` al **`4.68 %`**.

### Qué productos financieros reales aplican interés simple?

Préstamos automotrices de interés simple diario, pagarés comerciales, letras del Tesoro (T-Bills), créditos puente y depósitos con pago periódico sin capitalización.

### El interés simple conviene más al prestatario o al inversionista?

Beneficia al prestatario al evitar intereses sobre intereses; el ahorrador de largo plazo prefiere interés compuesto, aunque en `180` días la diferencia sea de apenas `$5.91`.

### Por qué disminuye la tasa compuesta equivalente (CAGR) del interés simple con el tiempo?

Porque el interés anual en dólares es fijo (`$600/año`), reduciendo su peso porcentual conforme crece el saldo hasta **`5.387 %`** CAGR en `5` años.
