---
metaTitle: "Calculadora Regla del 72 2026: Tiempo Exacto"
metaDescription: "Compara la Regla del 72 con el logaritmo exacto ln(2)/ln(1+r), Regla del 69,3, 114/144 para triplicar, inflación (Regla del 70) y tasa requerida inversa."
faqs:
  - question: "¿Qué tan precisa es la Regla del 72 frente al cálculo logarítmico exacto?"
    answer: "La Regla del 72 alcanza su máxima precisión al 8,0 por ciento anual, estimando 9,00 años frente al tiempo logarítmico exacto de 9,01 años (un error de apenas -0,07 por ciento). En tasas extremas la desviación crece: al 4,5 por ciento sobreestima +0,25 años (16,00 vs 15,75 años) y al 24,0 por ciento subestima -0,22 años (3,00 vs 3,22 años, error del -6,90 por ciento)."
  - question: "¿Cuándo conviene usar la Regla del 69,3 o la Regla del 70 en lugar de la del 72?"
    answer: "Use la Regla del 69,3 (69,3 / r + 0,35) en capitalización continua o diaria, gobernada por ln(2) = 0,6931. Use la Regla del 70 (70 / inflación) en tasas bajas del 1 al 5 por ciento: con 3,0 por ciento de inflación el poder adquisitivo se reduce a la mitad en 23,33 años según la Regla del 70 frente a 23,45 años exactos."
  - question: "¿Cómo calculan la Regla del 114 y la Regla del 144 el tiempo para triplicar o cuadruplicar?"
    answer: "Divida 114 entre su tasa anual para estimar cuánto tarda en triplicarse su capital (3x) y 144 para cuadruplicarlo (4x). Al 10,0 por ciento anual, la Regla del 114 arroja 11,40 años frente a 11,53 años exactos; al 8,0 por ciento estima 14,25 años frente a 14,27 años exactos."
  - question: "¿Cómo afectan la inflación y los impuestos al tiempo real de duplicación?"
    answer: "Duplicar dinero nominal no equivale a duplicar poder adquisitivo. Al 8,0 por ciento anual con 15 por ciento de carga fiscal quedan 6,80 por ciento netos; al descontar 3,0 por ciento de inflación mediante la ecuación de Fisher, el crecimiento real neto baja al 3,69 por ciento y la duplicación real se alarga de 9,01 a 19,13 años."
  - question: "¿Cómo calcular a la inversa la rentabilidad necesaria para duplicar capital en 10 años?"
    answer: "Divida 72 entre el plazo objetivo (72 / 10 = 7,20 por ciento) o aplique la raíz geométrica exacta (2^(1/10) - 1) = 7,18 por ciento. Este cálculo inverso revela de inmediato si su meta financiera es realista o exige aumentar aportaciones."
  - question: "¿Cómo se aplica la Regla del 72 a deudas de tarjetas de crédito con alto interés?"
    answer: "El interés compuesto actúa igual en contra del deudor. Un saldo impagado al 24,0 por ciento TAE duplica la deuda en apenas 3,22 años exactos (3,00 años por la Regla del 72), demostrando por qué liquidar deuda cara supera casi cualquier inversión sin riesgo."
  - question: "¿Qué logra una escalera de múltiples duplicaciones en un horizonte de 30 años?"
    answer: "Invertir USD 20.000 al 8,0 por ciento anual produce aproximadamente 3,33 duplicaciones en 30 años, alcanzando USD 201.253,14 nominales. Incluso descontando un 2,5 por ciento de inflación anual, el poder adquisitivo real llega a USD 95.945,96."
  - question: "¿La capitalización mensual o diaria reduce el tiempo necesario para duplicar?"
    answer: "Sí, ligeramente. Al reinvertirse los intereses cada mes, una tasa nominal del 8,0 por ciento genera una tasa efectiva anual del 8,30 por ciento, reduciendo la duplicación de 9,01 años a 8,69 años."
---

# Calculadora de la Regla del 72 (2026): Duplicación Exacta, Reglas 69,3 / 70 / 114 e Inflación

La **Regla del 72** es el atajo mental más célebre de las finanzas personales para estimar cuántos años tarda una inversión, cuenta de ahorros o deuda en duplicarse (`72 / r`). Sin embargo, en la **planificación patrimonial de 2026**, limitarse a dividir `72` entre la tasa nominal oculta factores decisivos: el error en tasas bajas o tarjetas al `24%`, la frecuencia de capitalización, la **Regla del 70 para pérdida de poder adquisitivo**, la **Regla del 114 para triplicar** y el peso combinado de **impuestos e inflación** sobre la duplicación real neta.

Complemente esta evaluación rápida con nuestra [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr), [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones) y [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion) para proyectar escenarios completos de largo plazo.

## Fórmula Logarítmica Exacta frente a las Reglas Heurísticas (72, 70, 69,3, 114, 144)

Mientras la Regla del 72 aproxima `t ≈ 72 / (100r)`, el plazo exacto `t` para multiplicar un capital por cualquier factor `k` (`k = 2` duplicar, `k = 3` triplicar, `k = 4` cuadruplicar) a una tasa anual efectiva `r_{\text{eff}}` y la tasa requerida inversa se calculan exactamente mediante logaritmos:

$$t_{\text{exacto}}(k, r_{\text{eff}}) = \frac{\ln(k)}{\ln(1 + r_{\text{eff}})}, \qquad r_{\text{req}}(k, t) = k^{1/t} - 1$$

Como `ln(2) ≈ 0,693147`, la capitalización continua obedece a **`69,3 / r`**. En capitalización anual discreta, la expansión de Taylor alrededor del `8%` produce `69,3 × (1 + r/2) ≈ 72,08`, motivo por el cual el número `72` logra un error casi nulo (`-0,07%`) exactamente en el `8,0%` y resulta divisible por `2, 3, 4, 6, 8, 9, 12, 18 y 24`.

## Referencias Verificadas 2026: Duplicación Nominal, Triplicación y Real Neta

Todos los resultados siguientes están verificados con nuestro motor logarítmico 2026 (suponiendo `3,0%` de inflación y `15%` de carga fiscal anual para el plazo real neto):

| Tasa Anual (`r`) | Regla del 72 (`72/r`) | Log Exacto (`2x`) | Error (`años` / `%`) | Regla del 114 (`3x`) | Log Exacto (`3x`) | Duplicación Real Neta (`3%` Infl, `15%` Imp.) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **4,5% (Ahorro / CD)** | `16,00 a` | **15,75 a** | `+0,25 a` (`+1,60%`) | `25,33 a` | **24,96 a** | **86,88 a** *(apenas supera inflación)* |
| **8,0% (Máx. Precisión)** | `9,00 a` | **9,01 a** | `-0,01 a` (`-0,07%`) | `14,25 a` | **14,27 a** | **19,13 a** *(más del doble del nominal)* |
| **10,0% (Renta Variable)** | `7,20 a` | **7,27 a** | `-0,07 a` (`-1,00%`) | `11,40 a` | **11,53 a** | **13,32 a** |
| **24,0% (Tarjeta Crédito)** | `3,00 a` | **3,22 a** | `-0,22 a` (`-6,90%`) | `4,75 a` | **5,11 a** | **4,44 a** *(riesgo de deuda compuesta)* |

Dos hallazgos destacan de inmediato:
1. **El impacto oculto de impuestos e inflación:** Un depósito al `4,5%` con `15%` de impuestos rinde `3,825%` neto; con `3,0%` de inflación el rendimiento real cae al `0,80%`, estirando la duplicación real de `15,75` a **`86,88` años**. Incluso con un `8,0%` en bolsa, duplicar poder adquisitivo neto exige **`19,13` años**, no `9,01`.
2. **Erosión del efectivo y cálculo inverso:** Con `3,0%` de inflación, el efectivo inactivo pierde la mitad de su valor en **`23,45` años exactos** (`23,33` años con la Regla del 70). A la inversa, duplicar capital en **`10` años** exige exactamente **`7,18%`** anual (`7,20%` según la Regla del 72). Invertir `USD 20.000` al `8,0%` durante `30` años alcanza **`USD 201.253,14` nominales** (`USD 95.945,96` reales con `2,5%` de inflación).

## Integra la Regla del 72 en tu Estrategia Financiera Completa

- **Valor del Dinero en el Tiempo y Tasas:** Profundice sus cálculos con nuestra [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro), [Valor Presente](/es/calculadoras/calculadora-valor-presente), [Interés Simple](/es/calculadoras/calculadora-de-interes-simple) y [Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes).
- **Ahorro Seguro, Depósitos y Renta Fija:** Compare liquidez frente a la inflación con la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), [Cuenta de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento), [Certificado de Depósito (CD)](/es/calculadoras/calculadora-de-cd) y [Bonos](/es/calculadoras/calculadora-de-bonos).
- **Bolsa, Dividendos y Rentabilidad:** Analice crecimiento bursátil y proyectos en [Rendimiento S&P 500](/es/calculadoras/calculadora-de-rendimiento-sp500), [Reinversión de Dividendos](/es/calculadoras/calculadora-de-reinversion-de-dividendos), [Rendimiento Promedio](/es/calculadoras/calculadora-rendimiento-promedio), [ROI](/es/calculadoras/calculadora-de-roi) y [TIR (IRR)](/es/calculadoras/calculadora-tir).
- **Jubilación Fiscalmente Eficiente y Patrimonio:** Reduzca la fricción fiscal para acercar su duplicación real a la nominal con [Crecimiento 401(k)](/es/calculadoras/calculadora-de-crecimiento-401k), [Roth IRA](/es/calculadoras/calculadora-roth-ira), [Retiro Anticipado FIRE](/es/calculadoras/calculadora-fire-retiro-anticipado), [Jubilación](/es/calculadoras/calculadora-de-jubilacion) y [Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto).

## Preguntas Frecuentes

### ¿Qué tan precisa es la Regla del 72 frente al cálculo logarítmico exacto?

La Regla del 72 alcanza su máxima precisión al `8,0%` anual, estimando `9,00` años frente al tiempo logarítmico exacto de `9,01` años (un error de apenas `-0,07%`). En tasas extremas la desviación crece: al `4,5%` sobreestima `+0,25` años (`16,00` vs `15,75` años) y al `24,0%` subestima `-0,22` años (`3,00` vs `3,22` años, error del `-6,90%`).

### ¿Cuándo conviene usar la Regla del 69,3 o la Regla del 70 en lugar de la del 72?

Use la Regla del 69,3 (`69,3 / r + 0,35`) en capitalización continua o diaria, gobernada por `ln(2) = 0,6931`. Use la Regla del 70 (`70 / inflación`) en tasas bajas del `1%` al `5%`: con `3,0%` de inflación el poder adquisitivo se reduce a la mitad en `23,33` años según la Regla del 70 frente a `23,45` años exactos.

### ¿Cómo calculan la Regla del 114 y la Regla del 144 el tiempo para triplicar o cuadruplicar?

Divida `114` entre su tasa anual para estimar cuánto tarda en triplicarse su capital (`3x`) y `144` para cuadruplicarlo (`4x`). Al `10,0%` anual, la Regla del 114 arroja `11,40` años frente a `11,53` años exactos; al `8,0%` estima `14,25` años frente a `14,27` años exactos.

### ¿Cómo afectan la inflación y los impuestos al tiempo real de duplicación?

Duplicar dinero nominal no equivale a duplicar poder adquisitivo. Al `8,0%` anual con `15%` de carga fiscal quedan `6,80%` netos; al descontar `3,0%` de inflación mediante la ecuación de Fisher, el crecimiento real neto baja al `3,69%` y la duplicación real se alarga de `9,01` a `19,13` años.

### ¿Cómo calcular a la inversa la rentabilidad necesaria para duplicar capital en 10 años?

Divida `72` entre el plazo objetivo (`72 / 10 = 7,20%`) o aplique la raíz geométrica exacta `(2^(1/10) - 1) = 7,18%`. Este cálculo inverso revela de inmediato si su meta financiera es realista o exige aumentar aportaciones.

### ¿Cómo se aplica la Regla del 72 a deudas de tarjetas de crédito con alto interés?

El interés compuesto actúa igual en contra del deudor. Un saldo impagado al `24,0%` TAE duplica la deuda en apenas `3,22` años exactos (`3,00` años por la Regla del 72), demostrando por qué liquidar deuda cara supera casi cualquier inversión sin riesgo.

### ¿Qué logra una escalera de múltiples duplicaciones en un horizonte de 30 años?

Invertir `USD 20.000` al `8,0%` anual produce aproximadamente `3,33` duplicaciones en `30` años, alcanzando `USD 201.253,14` nominales. Incluso descontando un `2,5%` de inflación anual, el poder adquisitivo real llega a `USD 95.945,96`.

### ¿La capitalización mensual o diaria reduce el tiempo necesario para duplicar?

Sí, ligeramente. Al reinvertirse los intereses cada mes, una tasa nominal del `8,0%` genera una tasa efectiva anual del `8,30%`, reduciendo la duplicación de `9,01` años a `8,69` años.
