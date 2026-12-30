---
slug: bond-calculator
title: "Calculadora de Bonos (2026): Precio Limpio, TIR (YTM), Duración y YTC"
metaTitle: "Calculadora de Bonos 2026: Precio, TIR y Duración"
metaDescription: "Calcula en 2026 el precio limpio/sucio de un bono, TIR (YTM), Duración Modificada, convexidad, cupón corrido, bonos callable (YTC) y rentabilidad neta."
category: "Financial"
lastUpdated: "2026-12-25"
faqs:
  - question: "¿Cuál es la diferencia entre precio limpio y precio sucio de un bono?"
    answer: "El precio limpio (clean price) es la cotización ex-cupón que muestran los mercados secundarios. El precio sucio (dirty price) suma el cupón corrido acumulado desde el último pago de intereses y representa el desembolso efectivo al liquidar la compra. En un bono semestral de 1.000 USD al 5 % a 925,61 USD limpio con 60 días transcurridos, el cupón corrido es 8,22 USD y el precio sucio asciende a 933,83 USD."
  - question: "¿Por qué baja el precio de un bono cuando suben los tipos de interés?"
    answer: "Al tener un cupón fijo, cuando el mercado exige una TIR superior en emisiones nuevas, los bonos antiguos deben abaratarse hasta que sus flujos descontados igualen la nueva rentabilidad exigida. En un bono corporativo a 10 años al 5 % (Duración Modificada 7,67 y convexidad 71,79), una subida de +100 pb reduce su precio limpio un 7,32 %, mientras que una caída de -100 pb lo impulsa un +8,04 %."
  - question: "¿En qué se diferencian la TIR (YTM), el rendimiento corriente y la tasa efectiva anual?"
    answer: "El rendimiento corriente divide el cupón anual entre el precio limpio (50 / 951,27 = 5,26 % en un bono a 4 años al 5 % con TIR del 6,40 %), pero ignora la ganancia de capital al vencimiento. La TIR nominal (6,40 %) incorpora cupones más convergencia a la par, y la rentabilidad efectiva anual (EAY) capitaliza la frecuencia semestral hasta el 6,50 %."
  - question: "¿Cuándo conviene fijarse en el Yield to Call (YTC) y el Yield to Worst (YTW)?"
    answer: "Siempre que un bono rescatable (callable) cotice sobre la par (con prima), el emisor puede amortizarlo anticipadamente para refinanciarse más barato. En un bono municipal a 10 años al 5 % comprado a 1.068 USD con opción call al año 5 al 100 %, la TIR es del 4,16 %, pero el YTC cae al 3,51 %, que pasa a ser el Yield to Worst (YTW) real."
  - question: "¿Qué miden la Duración de Macaulay, la Duración Modificada y el DV01?"
    answer: "La Duración de Macaulay mide el plazo medio ponderado por valor actual de los flujos del bono (3,66 años en un bono semestral a 4 años al 5 % y 6,40 % TIR, o exactamente 10,00 años en un cupón cero a 10 años). La Duración Modificada (3,55) aproxima la caída porcentual por cada +1 % de tipos, y el DV01 (0,34 EUR por cada 1.000 EUR nominales) cuantifica el impacto por cada punto básico."
  - question: "¿Por qué aporta valor la convexidad positiva en una cartera de renta fija?"
    answer: "La convexidad positiva hace que el precio de un bono suba más cuando bajan los tipos de lo que cae cuando suben en igual magnitud. En un bono cupón cero a 10 años (convexidad 100,18), un recorte de -100 pb genera una plusvalía del +10,29 %, frente a una pérdida menor del -9,28 % ante un repunte de +100 pb."
  - question: "¿Cómo tributan los cupones y la ganancia al vencimiento en España en 2026?"
    answer: "En España, tanto los cupones periódicos como la diferencia entre precio de reembolso y adquisición tributan como rendimientos del capital mobiliario en la base del ahorro (tramo inicial del 19 % hasta 6.000 EUR). En un bono semestral a 4 años al 5 % con TIR bruta del 6,40 %, la retención del 19 % sitúa la TIR neta después de impuestos en el 5,20 %."
  - question: "¿Qué ventajas y riesgos presenta un bono cupón cero frente a uno con cupón?"
    answer: "Un bono cupón cero se compra con fuerte descuento (625,35 USD por cada 1.000 USD nominales a 10 años al 4,75 % TIR) y elimina el riesgo de reinversión de cupones intermedios. Sin embargo, al concentrar todo el cobro en el vencimiento final, su Duración Modificada (9,77) es muy superior y sufre mayor volatilidad si repuntan los tipos."
---

Valorar correctamente un bono soberano, corporativo o municipal exige superar el dato superficial del cupón facial y analizar la relación exacta entre **precio limpio**, **precio sucio** (con cupón corrido), **TIR al vencimiento (YTM)**, **rentabilidad efectiva anual (EAY)**, **Duración Modificada**, **convexidad**, **Yield to Worst (YTW)** en bonos rescatables y **rentabilidad neta tras impuestos**.

En 2026, con curvas de tipos normalizadas en Estados Unidos y la Eurozona, nuestra Calculadora de Bonos resuelve ambos sentidos con precisión institucional: calcula el precio justo a partir de una TIR objetivo o despeja la TIR exacta mediante cálculo numérico a partir de la cotización real de tu bróker, con soporte para cupones anuales, semestrales, trimestrales y mensuales.

## Fórmula de Valoración de Bonos

El precio limpio teórico de un bono de renta fija equivale a la suma del valor actual de todos sus cupones futuros más el valor actual del principal reembolsado al vencimiento:

$$P = \sum_{t=1}^{N} \frac{C}{(1 + y/m)^t} + \frac{F}{(1 + y/m)^N}$$

En esta expresión, `P` representa el precio limpio, `C = F × (cupón / m)` es el cupón por periodo, `F` es el valor nominal a la par, `y` es la TIR nominal anual, `m` es la frecuencia de pago anual (`1` habitual en bonos soberanos europeos y `2` en bonos estadounidenses y muchos corporativos) y `N = años × m` es el número total de periodos.

Este descuento de flujos conecta directamente la renta fija con el análisis financiero clásico que puedes ampliar con nuestra [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente), [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro) y [Calculadora de TIR](/es/calculadoras/calculadora-tir), ya que la YTM es exactamente la tasa interna de retorno de mantener el título hasta su amortización reinvirtiendo los cupones a la misma tasa.

## Escenarios Verificados de Renta Fija en 2026

A continuación comparamos cuatro perfiles calculados directamente con nuestro motor financiero sobre un nominal de 1.000 unidades monetarias, contrastando bonos europeos, corporativos estadounidenses, municipales rescatables y cupón cero:

| Perfil del Bono (Nominal 1.000) | Cupón / Plazo | Precio Limpio | TIR Nominal (EAY) | Dur. Mod. / Convexidad | Impacto +100 / -100 pb | TIR Neta / TEY |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Bono Semestral ES (EUR, 19 %)** | 5,00 % / 4 años | 951,27 EUR | 6,40 % (6,50 %) | 3,55 / 15,03 | -3,48 % / +3,63 % | 5,20 % / 7,90 % |
| **Corporativo US 10A (USD, 24 %)** | 5,00 % / 10 años | 925,61 USD | 6,00 % (6,09 %) | 7,67 / 71,79 | -7,32 % / +8,04 % | 4,59 % / 7,89 % |
| **Callable Muni US 10A (Call 5A)** | 5,00 % / 10 años | 1.068,00 USD | 4,16 % (YTC 3,51 %) | 7,90 / 75,17 | -7,54 % / +8,29 % | 2,62 % / 6,12 % |
| **Cupón Cero Strip 10A (USD)** | 0,00 % / 10 años | 625,35 USD | 4,75 % (4,81 %) | 9,77 / 100,18 | -9,28 % / +10,29 % | 3,79 % / 6,25 % |

En el ejemplo europeo de 4 años al 5 % semestral con TIR del 6,40 %, el precio limpio de **951,27 EUR** se descompone en **174,02 EUR** correspondientes al valor actual de los 8 cupones de 25 EUR y **777,25 EUR** del principal descontado. Quien mantiene el bono hasta vencimiento percibe 200,00 EUR en intereses más **48,73 EUR** de plusvalía por convergencia a la par, sumando **248,73 EUR** de retorno bruto.

## Precio Limpio, Precio Sucio y Cupón Corrido

Los mercados de renta fija cotizan en **precio limpio** (ex-cupón) para evitar saltos artificiales el día del pago del cupón. Sin embargo, al comprar un bono entre dos fechas de cobro, el comprador abona al vendedor la fracción de interés ya devengada:

- **Cálculo del cupón corrido:** `Cupón corrido = Cupón periódico × (Días transcurridos / Días del periodo)`.
- **Ejemplo real (60 días transcurridos):** En el bono corporativo de 1.000 USD al 5 % semestral (cupón de 25 USD en 182,5 días) que cotiza a 925,61 USD limpios, el cupón corrido suma **8,22 USD**, elevando el **precio sucio** de liquidación a **933,83 USD**.
- **Nota con gran descuento (45 días):** Un bono a 5 años al 5 % que cotiza a 800,00 USD limpios (TIR 10,21 %, EAY 10,47 %) incorpora **6,16 USD** de cupón corrido, fijando la liquidación en **806,16 USD**. El comprador recupera ese importe íntegro al cobrar el siguiente cupón completo.

Si deseas contrastar el devengo lineal de intereses frente a la capitalización compuesta, utiliza nuestra [Calculadora de Interés Simple](/es/calculadoras/calculadora-de-interes-simple) y la [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto).

## Duración Modificada, Convexidad y Riesgo DV01

La sensibilidad ante cambios en la política monetaria del BCE o la Reserva Federal se controla mediante tres métricas complementarias:

- **Duración de Macaulay:** Es el horizonte medio ponderado en años en el que recuperas tu inversión. En el bono europeo a 4 años es **3,66 años**; en el corporativo a 10 años, **7,90 años**; y en el cupón cero a 10 años coincide exactamente con el vencimiento (**10,00 años**).
- **Duración Modificada y DV01:** La Duración Modificada (`Macaulay / (1 + y/m)`) estima la variación porcentual del precio ante un cambio de 100 puntos básicos. El **DV01** traduce ese riesgo a dinero contante por cada 0,01 %: **0,34 EUR** en el bono de 4 años frente a **0,71 USD** en el corporativo de 10 años.
- **Ventaja de la convexidad positiva:** La curva precio-rentabilidad es convexa, no recta. Por eso, en el cupón cero a 10 años (convexidad 100,18), una bajada de tipos de -100 pb genera **+10,29 %** de beneficio, superando en 101 puntos básicos la caída de **-9,28 %** que produciría una subida simétrica de +100 pb.

## Bonos Rescatables (YTC/YTW) y Fiscalidad Neta

Dos errores frecuentes merman la rentabilidad real del ahorrador en renta fija:

- **Trampa del bono rescatable con prima:** Un bono municipal o corporativo que cotiza a **1.068 USD** con cupón del 5 % ofrece una TIR aparente del 4,16 %. No obstante, si el emisor tiene derecho a amortizarlo al 100 % en el año 5, el **Yield to Call (YTC)** cae al **3,51 %**. Utilizar siempre el **Yield to Worst (YTW)** evita pagar sobreprecios por rendimientos que desaparecerán al ejercerse la cláusula call.
- **Impacto fiscal y alternativas de ahorro:** En España, una retención del 19 % en la base del ahorro reduce la TIR del 6,40 % al **5,20 % neto**; para inversores estadounidenses en el tramo del 32 %, un bono municipal exento al 4,16 % equivale a un **6,12 % TEY** gravable. Contrasta la rentabilidad neta de tus bonos frente a depósitos y liquidez con la [Calculadora de CD](/es/calculadoras/calculadora-de-cd), la [Calculadora de Cuenta de Ahorros de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento), la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros) y la [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos).

## Integración de Bonos en una Cartera 2026

Una escalera de bonos (bond ladder) combinando vencimientos a 2, 4, 6 y 10 años equilibra liquidez periódica y protección frente a movimientos abruptos de tipos:

- **Crecimiento y poder adquisitivo:** Evalúa el rendimiento compuesto y el efecto de la inflación sobre tus cupones mediante la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), la [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr), la [Calculadora de ROI](/es/calculadoras/calculadora-de-roi), la [Calculadora Regla del 72](/es/calculadoras/calculadora-regla-del-72) y la [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion).
- **Tipos implícitos y financiación:** Comprueba tasas equivalentes y escenarios financieros globales en nuestra [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes) y la [Calculadora Financiera](/es/calculadoras/calculadora-financiera).
- **Planificación de jubilación y rentas:** Combina bonos individuales con fondos de acumulación o rentas periódicas en la [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion), la [Calculadora de Anualidad](/es/calculadoras/calculadora-anualidad), la [Calculadora de Pagos de Anualidades](/es/calculadoras/calculadora-de-pagos-de-anualidades), la [Calculadora de Reinversión de Dividendos](/es/calculadoras/calculadora-de-reinversion-de-dividendos), la [Calculadora de Crecimiento 401(k)](/es/calculadoras/calculadora-de-crecimiento-401k) y la [Calculadora Roth IRA](/es/calculadoras/calculadora-roth-ira).

## Preguntas Frecuentes

### ¿Cuál es la diferencia entre precio limpio y precio sucio de un bono?

El precio limpio (clean price) es la cotización ex-cupón que muestran los mercados secundarios. El precio sucio (dirty price) suma el cupón corrido acumulado desde el último pago de intereses y representa el desembolso efectivo al liquidar la compra. En un bono semestral de 1.000 USD al 5 % a 925,61 USD limpio con 60 días transcurridos, el cupón corrido es 8,22 USD y el precio sucio asciende a 933,83 USD.

### ¿Por qué baja el precio de un bono cuando suben los tipos de interés?

Al tener un cupón fijo, cuando el mercado exige una TIR superior en emisiones nuevas, los bonos antiguos deben abaratarse hasta que sus flujos descontados igualen la nueva rentabilidad exigida. En un bono corporativo a 10 años al 5 % (Duración Modificada 7,67 y convexidad 71,79), una subida de +100 pb reduce su precio limpio un 7,32 %, mientras que una caída de -100 pb lo impulsa un +8,04 %.

### ¿En qué se diferencian la TIR (YTM), el rendimiento corriente y la tasa efectiva anual?

El rendimiento corriente divide el cupón anual entre el precio limpio (50 / 951,27 = 5,26 % en un bono a 4 años al 5 % con TIR del 6,40 %), pero ignora la ganancia de capital al vencimiento. La TIR nominal (6,40 %) incorpora cupones más convergencia a la par, y la rentabilidad efectiva anual (EAY) capitaliza la frecuencia semestral hasta el 6,50 %.

### ¿Cuándo conviene fijarse en el Yield to Call (YTC) y el Yield to Worst (YTW)?

Siempre que un bono rescatable (callable) cotice sobre la par (con prima), el emisor puede amortizarlo anticipadamente para refinanciarse más barato. En un bono municipal a 10 años al 5 % comprado a 1.068 USD con opción call al año 5 al 100 %, la TIR es del 4,16 %, pero el YTC cae al 3,51 %, que pasa a ser el Yield to Worst (YTW) real.

### ¿Qué miden la Duración de Macaulay, la Duración Modificada y el DV01?

La Duración de Macaulay mide el plazo medio ponderado por valor actual de los flujos del bono (3,66 años en un bono semestral a 4 años al 5 % y 6,40 % TIR, o exactamente 10,00 años en un cupón cero a 10 años). La Duración Modificada (3,55) aproxima la caída porcentual por cada +1 % de tipos, y el DV01 (0,34 EUR por cada 1.000 EUR nominales) cuantifica el impacto por cada punto básico.

### ¿Por qué aporta valor la convexidad positiva en una cartera de renta fija?

La convexidad positiva hace que el precio de un bono suba más cuando bajan los tipos de lo que cae cuando suben en igual magnitud. En un bono cupón cero a 10 años (convexidad 100,18), un recorte de -100 pb genera una plusvalía del +10,29 %, frente a una pérdida menor del -9,28 % ante un repunte de +100 pb.

### ¿Cómo tributan los cupones y la ganancia al vencimiento en España en 2026?

En España, tanto los cupones periódicos como la diferencia entre precio de reembolso y adquisición tributan como rendimientos del capital mobiliario en la base del ahorro (tramo inicial del 19 % hasta 6.000 EUR). En un bono semestral a 4 años al 5 % con TIR bruta del 6,40 %, la retención del 19 % sitúa la TIR neta después de impuestos en el 5,20 %.

### ¿Qué ventajas y riesgos presenta un bono cupón cero frente a uno con cupón?

Un bono cupón cero se compra con fuerte descuento (625,35 USD por cada 1.000 USD nominales a 10 años al 4,75 % TIR) y elimina el riesgo de reinversión de cupones intermedios. Sin embargo, al concentrar todo el cobro en el vencimiento final, su Duración Modificada (9,77) es muy superior y sufre mayor volatilidad si repuntan los tipos.
