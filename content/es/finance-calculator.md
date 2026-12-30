---
metaTitle: "Calculadora Financiera 2026 — TVM (FV, PV, PMT)"
metaDescription: "Calculadora financiera TVM 2026: calcule Valor Futuro (FV), Valor Presente (PV), Pago (PMT), Tasa (I/Y) y Períodos (N) con TAE, inflación y tabla CSV."
faqs:
  - question: "¿Cuáles son las cinco variables del Valor del Dinero en el Tiempo (TVM)?"
    answer: "Todo cálculo financiero TVM vincula cinco variables fundamentales: N (número total de períodos), I/Y (tasa de interés nominal anual), PV (Valor Presente o capital inicial), PMT (pago o aportación periódica constante) y FV (Valor Futuro o saldo final). Conociendo cuatro cualesquiera junto a P/Y, C/Y y modalidad vencida (END) o anticipada (BGN), nuestro motor resuelve la quinta con precisión de doble coma flotante."
  - question: "¿Por qué deben introducirse las salidas de dinero en negativo y las entradas en positivo?"
    answer: "Las calculadoras financieras profesionales (TI BA II Plus, HP 12C, Excel) aplican la convención de signos de flujo de caja para que la ecuación de equilibrio sume exactamente cero. Un depósito inicial (-25,000 EUR) o una aportación mensual (-1,000 EUR) salen de tu bolsillo y son negativos, mientras que el capital final rescatado (+638,826.69 EUR) o el préstamo recibido (+400,000 EUR) entran a tu cuenta y son positivos."
  - question: "¿Cuánto crecen 25,000 EUR más 1,000 EUR al mes en 20 años al 7.2 por ciento anual?"
    answer: "Con N = 240 meses, I/Y = 7.2 por ciento (7.442 por ciento TAE efectiva), PV = -25,000 EUR y PMT = -1,000 EUR (END), el Valor Futuro alcanza exactamente 638,826.69 EUR. De esa cifra, 265,000 EUR corresponden a tus aportaciones y 373,826.69 EUR son intereses compuestos —equivalentes a 389,857.37 EUR en poder adquisitivo real con 2.5 por ciento de inflación."
  - question: "¿Qué diferencia hay entre anualidad ordinaria (END) y anualidad anticipada (BGN)?"
    answer: "En una anualidad ordinaria (END), cada pago se realiza al final del período, como en hipotecas, préstamos de coche y bonos. En una anualidad anticipada (BGN), los pagos ocurren al inicio del período, habitual en alquileres y ahorro disciplinado el día 1. Pasar nuestro plan de 20 años de END a BGN agrega un período adicional de capitalización a cada cuota, elevando el Valor Futuro en 3,202.57 EUR hasta 642,029.26 EUR."
  - question: "¿Cómo calcula la calculadora la tasa de interés necesaria (I/Y) con capital inicial y pagos?"
    answer: "Cuando existen simultáneamente un capital inicial (PV) y pagos periódicos (PMT), no existe fórmula algebraica cerrada para despejar la tasa I/Y. Nuestro motor combina el método de Newton-Raphson con bisección acotada para hallar la raíz exacta: llevar 50,000 EUR más 500 EUR/mes hasta 500,000 EUR en 15 años (N = 180) exige exactamente un 11.2353 por ciento nominal anual (11.832 por ciento TAE)."
  - question: "¿Qué ocurre cuando P/Y (pagos al año) y C/Y (capitalizaciones al año) son diferentes?"
    answer: "Muchos contratos disocian la frecuencia de pago de la frecuencia de capitalización, como las hipotecas canadienses (P/Y = 12, C/Y = 2) o los modelos de capitalización continua. Nuestra calculadora convierte cualquier combinación a la tasa efectiva por período de pago: por ejemplo, 10,000 EUR al 6.0 por ciento en capitalización continua durante 10 años crecen exactamente a 18,221.19 EUR (6.184 por ciento TAE)."
  - question: "¿Cuántos años se necesitan para reunir 1,000,000 EUR con 50,000 EUR iniciales y 1,500 EUR/mes al 8 por ciento?"
    answer: "Resolviendo N con PV = -50,000 EUR, PMT = -1,500 EUR, FV = +1,000,000 EUR e I/Y = 8.0 por ciento (capitalización mensual, 8.300 por ciento TAE) se obtienen exactamente 224.83 meses, es decir, 18.74 años. Tú aportas 387,252.33 EUR de tu bolsillo y el interés compuesto genera los 612,747.67 EUR restantes."
  - question: "¿Sirve una calculadora TVM para calcular cuotas de hipoteca, coche y valor presente?"
    answer: "Sí. Con PV = +400,000 EUR, N = 360, I/Y = 6.5 por ciento y FV = 0, la cuota hipotecaria exacta es de -2,528.27 EUR/mes (510,177.95 EUR de intereses). Con PV = +35,000 EUR, N = 60 y 5.9 por ciento, la cuota de coche es -675.02 EUR/mes (5,501.31 EUR de intereses). Y para recibir 500 EUR/mes más 100,000 EUR al año 10 descontados al 8 por ciento, el Valor Presente exacto es -86,263.09 EUR."
---

# Calculadora Financiera TVM (2026): Valor Futuro (FV), Valor Presente (PV), Cuota (PMT), Tasa (I/Y) y Períodos (N)

El principio del **Valor del Dinero en el Tiempo (TVM)** sustenta toda decisión financiera rigurosa, desde hipotecas y financiación de vehículos hasta planes de pensiones, valoración de bonos y proyectos empresariales. Un euro o dólar disponible hoy vale más que la misma suma dentro de una década porque puede capitalizarse de forma compuesta y protegerse de la pérdida inflacionaria.

Esta Calculadora Financiera TVM 2026 ofrece paridad completa con **TI BA II Plus**, **HP 12C** y las funciones financieras de Excel (`VF`, `VA`, `PAGO`, `NPER`, `TASA`) en un motor puro de doble precisión. Permite configurar independientemente los pagos anuales (**P/Y**) y las capitalizaciones anuales (**C/Y**, incluida la capitalización continua), alternar entre anualidad vencida (**END**) y anticipada (**BGN**), descontar la inflación para conocer el poder adquisitivo real y exportar tablas anuales o periódicas a CSV. Combínala con nuestra [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto) y nuestra [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion) para auditar cualquier flujo de efectivo.

## Ecuación Maestra del Valor del Dinero en el Tiempo

Los cinco parámetros TVM están unidos por una única identidad de conservación del valor futuro, donde **r** representa la tasa efectiva por período de pago y **k** vale **0** en modalidad vencida (**END**) o **1** en modalidad anticipada (**BGN**):

$$PV(1+r)^N + PMT \cdot \frac{(1+r)^N - 1}{r}(1 + r \cdot k) + FV = 0$$

Para despejar **FV**, **PV**, **PMT** o **N**, el algoritmo emplea soluciones analíticas exactas con protección automática ante tasa cero (`r = 0`). Cuando la incógnita es la tasa nominal **I/Y** con **PV** y **PMT** distintos de cero, el motor combina Newton-Raphson salvaguardado y bisección acotada para garantizar convergencia exacta. Si prefieres vistas dedicadas a una sola variable, accede directamente a la [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro), la [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente) o la [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes).

## Ejemplos Verificados 2026 en los Cinco Modos TVM

La tabla recoge resultados auditados directamente por nuestro motor TVM 2026 cubriendo los seis escenarios principales y la capitalización continua:

| Escenario Verificado 2026 | Incógnita | Datos (`N`, `I/Y`, `PV`, `PMT`, `FV`, Modalidad) | Resultado Exacto | TAE Efectiva (EAR) | Interés / Ganancia Total | Nota Real / Equivalencia |
| :--- | :--- | :--- | ---: | ---: | ---: | :--- |
| **Ahorro Jubilación (END)** | `FV` | `N=240`, `7.2%`, `PV=-25,000`, `PMT=-1,000` | **+638,826.69** | 7.442% | +373,826.69 | Real (2.5% IPC): **389,857.37** |
| **Ahorro Jubilación (BGN)** | `FV` | `N=240`, `7.2%`, `PV=-25,000`, `PMT=-1,000` (`BGN`) | **+642,029.26** | 7.442% | +377,029.26 | +3,202.57 por pago anticipado |
| **Hipoteca Fija a 30 Años** | `PMT` | `N=360`, `6.5%`, `PV=+400,000`, `FV=0` | **-2,528.27/mes** | 6.697% | 510,177.95 | En 300,000: -1,896.20/mes |
| **Préstamo Coche a 5 Años** | `PMT` | `N=60`, `5.9%`, `PV=+35,000`, `FV=0` | **-675.02/mes** | 6.062% | 5,501.31 | Total pagado: 40,501.31 |
| **Rentabilidad Exigida** | `I/Y` | `N=180`, `PV=-50,000`, `PMT=-500`, `FV=+500,000` | **11.2353% nom.** | 11.832% | +360,000.00 | Doblar en 10a: **6.9515%** |
| **Meta del Millón** | `N` | `I/Y=8.0%`, `PV=-50,000`, `PMT=-1,500`, `FV=+1,000,000` | **224.83 m (18.74 a)** | 8.300% | +612,747.67 | 10k+500/m→100k: **9.50 años** |
| **Valor Presente Flujo** | `PV` | `N=120`, `I/Y=8.0%`, `PMT=+500`, `FV=+100,000` | **-86,263.09** | 8.300% | +73,736.91 | Capital descontado exacto |
| **Capitalización Continua** | `FV` | `N=10`, `I/Y=6.0%`, `PV=-10,000`, `P/Y=1`, `C/Y=cont.` | **+18,221.19** | 6.184% | +8,221.19 | Crecimiento exponencial `e^0.6` |

Fíjate en dos claves decisivas que revelan estos datos auditados:
1. **Efecto del Pago Anticipado (`BGN`):** Aportar 1,000 al inicio de cada mes en lugar del final durante 20 años al 7.2% suma **+3,202.57** adicionales (**642,029.26** frente a **638,826.69**) sin invertir un céntimo extra.
2. **Impacto Real de la Inflación:** Aunque el saldo nominal de **638,826.69** impresiona, una inflación del 2.5% anual durante dos décadas reduce su capacidad adquisitiva real a **389,857.37**, un contraste que puedes analizar a fondo en nuestra [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion) y en la [Calculadora de Interés Simple](/es/calculadoras/calculadora-de-interes-simple).

## Convención de Signos y Errores Frecuentes en TVM

El error más común al usar calculadoras financieras es teclear todos los importes con signo positivo, generando un conflicto de signos (`SIGN_CONFLICT`). Sigue siempre una regla única desde tu perspectiva personal:

- **Inversión y Ahorro:** El desembolso inicial (`PV`) y las cuotas periódicas (`PMT`) salen de tu cuenta (**negativo**); el capital rescatado al vencimiento (`FV`) ingresa en tu cuenta (**positivo**).
- **Préstamos e Hipotecas:** El capital prestado por el banco (`PV`) entra a tu favor (**positivo**); las cuotas mensuales (`PMT`) y un posible valor residual (`FV`) salen de tu bolsillo (**negativo**).
- **Tasa Nominal (TIN) frente a TAE (EAR):** Un préstamo al 6.5% nominal con capitalización mensual tiene una TAE del **6.697%**, mientras que un 6.0% con capitalización continua equivale al **6.184% TAE**.

Para auditar costes efectivos, retornos compuestos y proyectos con flujos irregulares, complementa tus cálculos TVM con la [Calculadora TAE](/es/calculadoras/calculadora-tae), la [Calculadora de Interés](/es/calculadoras/calculadora-de-interes), la [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr), la [Calculadora de ROI](/es/calculadoras/calculadora-de-roi), la [Calculadora TIR](/es/calculadoras/calculadora-tir) y la [Calculadora Regla del 72](/es/calculadoras/calculadora-regla-del-72).

## Aplicaciones Prácticas en Deuda, Renta Fija y Jubilación

Tras resolver el núcleo matemático de las cinco variables TVM, puedes profundizar por clase de activo:

1. **Préstamos y Amortización:** Convierte tu cuota `PMT` en cuadros completos con amortizaciones anticipadas usando la [Calculadora de Pagos](/es/calculadoras/calculadora-de-pagos), la [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos) y la [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas).
2. **Bonos y Rentas Vitalicias:** Calcula precios limpios, rendimiento al vencimiento (YTM) y duración en la [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos), o diseña pagos periódicos garantizados con la [Calculadora de Anualidad](/es/calculadoras/calculadora-anualidad) y la [Calculadora de Pagos de Anualidades](/es/calculadoras/calculadora-de-pagos-de-anualidades).
3. **Ahorro e Independencia Financiera:** Proyecta carteras diversificadas y horizontes de retiro en la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros) y la [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion).

## Preguntas Frecuentes

### ¿Cuáles son las cinco variables del Valor del Dinero en el Tiempo (TVM)?

Todo cálculo financiero TVM vincula cinco variables fundamentales: N (número total de períodos), I/Y (tasa de interés nominal anual), PV (Valor Presente o capital inicial), PMT (pago o aportación periódica constante) y FV (Valor Futuro o saldo final). Conociendo cuatro cualesquiera junto a P/Y, C/Y y modalidad vencida (END) o anticipada (BGN), nuestro motor resuelve la quinta con precisión de doble coma flotante.

### ¿Por qué deben introducirse las salidas de dinero en negativo y las entradas en positivo?

Las calculadoras financieras profesionales (TI BA II Plus, HP 12C, Excel) aplican la convención de signos de flujo de caja para que la ecuación de equilibrio sume exactamente cero. Un depósito inicial (-25,000 EUR) o una aportación mensual (-1,000 EUR) salen de tu bolsillo y son negativos, mientras que el capital final rescatado (+638,826.69 EUR) o el préstamo recibido (+400,000 EUR) entran a tu cuenta y son positivos.

### ¿Cuánto crecen 25,000 EUR más 1,000 EUR al mes en 20 años al 7.2 por ciento anual?

Con N = 240 meses, I/Y = 7.2 por ciento (7.442 por ciento TAE efectiva), PV = -25,000 EUR y PMT = -1,000 EUR (END), el Valor Futuro alcanza exactamente 638,826.69 EUR. De esa cifra, 265,000 EUR corresponden a tus aportaciones y 373,826.69 EUR son intereses compuestos —equivalentes a 389,857.37 EUR en poder adquisitivo real con 2.5 por ciento de inflación.

### ¿Qué diferencia hay entre anualidad ordinaria (END) y anualidad anticipada (BGN)?

En una anualidad ordinaria (END), cada pago se realiza al final del período, como en hipotecas, préstamos de coche y bonos. En una anualidad anticipada (BGN), los pagos ocurren al inicio del período, habitual en alquileres y ahorro disciplinado el día 1. Pasar nuestro plan de 20 años de END a BGN agrega un período adicional de capitalización a cada cuota, elevando el Valor Futuro en 3,202.57 EUR hasta 642,029.26 EUR.

### ¿Cómo calcula la calculadora la tasa de interés necesaria (I/Y) con capital inicial y pagos?

Cuando existen simultáneamente un capital inicial (PV) y pagos periódicos (PMT), no existe fórmula algebraica cerrada para despejar la tasa I/Y. Nuestro motor combina el método de Newton-Raphson con bisección acotada para hallar la raíz exacta: llevar 50,000 EUR más 500 EUR/mes hasta 500,000 EUR en 15 años (N = 180) exige exactamente un 11.2353 por ciento nominal anual (11.832 por ciento TAE).

### ¿Qué ocurre cuando P/Y (pagos al año) y C/Y (capitalizaciones al año) son diferentes?

Muchos contratos disocian la frecuencia de pago de la frecuencia de capitalización, como las hipotecas canadienses (P/Y = 12, C/Y = 2) o los modelos de capitalización continua. Nuestra calculadora convierte cualquier combinación a la tasa efectiva por período de pago: por ejemplo, 10,000 EUR al 6.0 por ciento en capitalización continua durante 10 años crecen exactamente a 18,221.19 EUR (6.184 por ciento TAE).

### ¿Cuántos años se necesitan para reunir 1,000,000 EUR con 50,000 EUR iniciales y 1,500 EUR/mes al 8 por ciento?

Resolviendo N con PV = -50,000 EUR, PMT = -1,500 EUR, FV = +1,000,000 EUR e I/Y = 8.0 por ciento (capitalización mensual, 8.300 por ciento TAE) se obtienen exactamente 224.83 meses, es decir, 18.74 años. Tú aportas 387,252.33 EUR de tu bolsillo y el interés compuesto genera los 612,747.67 EUR restantes.

### ¿Sirve una calculadora TVM para calcular cuotas de hipoteca, coche y valor presente?

Sí. Con PV = +400,000 EUR, N = 360, I/Y = 6.5 por ciento y FV = 0, la cuota hipotecaria exacta es de -2,528.27 EUR/mes (510,177.95 EUR de intereses). Con PV = +35,000 EUR, N = 60 y 5.9 por ciento, la cuota de coche es -675.02 EUR/mes (5,501.31 EUR de intereses). Y para recibir 500 EUR/mes más 100,000 EUR al año 10 descontados al 8 por ciento, el Valor Presente exacto es -86,263.09 EUR.
