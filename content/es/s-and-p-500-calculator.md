---
metaTitle: "Calculadora S&P 500 (2026) – Histórico y ETF DCA"
metaDescription: "Backtest real 1975–2025 del S&P 500 con dividendos (DRIP), simulador ETF DCA mensual, inflación real Fisher, comisiones TER e impuestos 2026."
metaKeywords: "calculadora sp500, rendimiento sp500, backtest historico sp500, invertir en sp500 etf, interes compuesto sp500, rentabilidad real fisher"
---

# Calculadora de Rendimiento S&P 500: Backtest 1975–2025, ETF DCA y Valor Real (2026)

Invertir periódicamente en un fondo indexado o ETF del **S&P 500** (`VOO`, `CSPX`, `VUAA`) constituye una de las estrategias más eficaces para construir patrimonio a largo plazo. Sin embargo, las calculadoras genéricas que solo proyectan un `10%` lineal ocultan cuatro variables decisivas: la **reinversión de dividendos (DRIP)**, la **inflación (IPC)**, las **comisiones anuales (`TER`)** y las **caídas bursátiles históricas**.

La herramienta interactiva superior integra tres motores profesionales: un **Simulador ETF / DCA** (con banda de sensibilidad ±2%, desglose de dividendos, arrastre de comisiones e impuestos), un **Backtest Histórico Auditado 1975–2025** (51 años reales del S&P 500 con Retorno Total, Solo Precio e IPC estadounidense) y un **Calculador de Objetivo Patrimonial** con renta real según la regla del 4%. Complemente su análisis con nuestra [Calculadora de Rendimiento Promedio](/es/calculadoras/calculadora-rendimiento-promedio), la [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto) y la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones).

## Fórmula de Capitalización Mensual y Poder Adquisitivo Real

Al combinar un capital inicial `P` con aportes mensuales (`PMT`) durante `t` años (`12t` meses) a una rentabilidad neta de comisiones `r_net = (1 + r)(1 − TER) − 1` y una inflación anual `π`, nuestro motor calcula la tasa efectiva mensual `i = (1 + r_net)^(1/12) − 1` y descuenta el patrimonio futuro a poder adquisitivo actual:

$$
FV_{\text{real}} = \frac{P(1 + i)^{12t} + PMT \cdot \frac{(1 + i)^{12t} - 1}{i}}{(1 + \pi)^{t}}
$$

La tasa real anual exacta se determina mediante la **Ecuación de Fisher** (`(1 + r_net)/(1 + π) − 1`), evitando la imprecisión de restar la inflación directamente. Compare tasas compuestas y valor temporal del dinero en nuestra [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr), la [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro), la [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente) y la [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion).

## Resultados Auditados del Backtest Histórico S&P 500 (1975–2025)

¿Cuánto rindió realmente el S&P 500 atravesando la burbuja puntocom (`2000–2002`), la crisis financiera (`-37,00%` en `2008`), el desplome de `2022` (`-18,11%`) y el rally `2023–2025` (`+26,29%`, `+25,02%`, `+17,88%`)? Todos los valores están verificados con nuestro motor (`0,03%` TER):

| Ventana Histórica Auditada | Estrategia Inicial / DCA | Aportado | Saldo Final DRIP | Solo Precio | Bono Dividendos | Valor Real (IPC) | CAGR Nom. / Real | Drawdown Máx. |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1975–2025 (51 Años)** | `10.000 €` Inicial | `10.000 €` | **`3.960.289,99 €`** | `983.214,33 €` | **`+2.977.075,66 €`** (`75,2%`) | `634.155,86 €` | `12,44%` / `8,48%` | `-37,66%` (`42+ / 9-`) |
| **1995–2025 (31 Años)** | `10.000 €` Inicial | `10.000 €` | **`261.886,87 €`** | `147.661,06 €` | **`+114.225,81 €`** (`43,6%`) | `120.953,68 €` | `11,11%` / `8,37%` | `-37,66%` (`25+ / 6-`) |
| **1995–2025 (31 Años DCA)** | `10.000 €` + `500 €/mes` | `196.000 €` | **`1.548.082,47 €`** | `1.030.769,48 €` | **`+517.312,99 €`** | `714.989,17 €` | `11,11%` / `8,37%` | `-37,66%` (`25+ / 6-`) |
| **2000–2025 (Pico Puntocom)** | `10.000 €` Inicial | `10.000 €` | **`74.699,58 €`** | `46.225,33 €` | **`+28.474,25 €`** | `38.783,28 €` | `8,04%` / `5,35%` | `-37,66%` (`20+ / 6-`) |
| **2006–2025 (Últimos 20 Años)** | `10.000 €` Inicial | `10.000 €` | **`80.129,48 €`** | `54.509,84 €` | **`+25.619,64 €`** | `48.653,92 €` | `10,97%` / `8,23%` | `-37,02%` (`17+ / 3-`) |

Dos conclusiones sobresalen: primero, la **reinversión de dividendos multiplicó por cuatro** el patrimonio en `1975–2025` (aportando el `75,2%` del capital final). Segundo, incluso quien invirtió en el **peor momento histórico (enero de 2000)** multiplicó su capital `7,47×` (`74.699,58 €` nominales, `38.783,28 €` reales) manteniendo la inversión. Profundice en la acumulación de dividendos con nuestra [Calculadora de Reinversión de Dividendos](/es/calculadoras/calculadora-de-reinversion-de-dividendos), analice flujos de caja en la [Calculadora de TIR](/es/calculadoras/calculadora-tir) y mida la rentabilidad total con la [Calculadora de ROI](/es/calculadoras/calculadora-de-roi).

## Escenarios ETF DCA: Índice Bajo Coste (`0,03%–0,07%`) vs. Fondo Activo (`0,75%`)

Esta comparativa verificada refleja el impacto de las comisiones (`TER`), la inflación y la fiscalidad al reembolso:

| Escenario ETF DCA | Aportado | Saldo Nominal | Poder Adquisitivo Real | Impulso DRIP | Coste TER | Saldo Neto Imp. | Banda ±2% | Renta Real 4%/mes |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **ETF EE.UU. 20 Años** (`10k + 500/mes`, `10%`, `2,5%` IPC, `0,03%` TER, `15%` imp.) | `130.000 €` | **`424.608,97 €`** | `259.126,52 €` (`7,28%` real) | `+64.578,83 €` | `-1.795,64 €` | `380.417,62 €` | `329.772` / `549.657 €` | `864 €/mes` |
| **Fondo Activo 20 Años** (mismos datos, **`0,75%` TER**) | `130.000 €` | **`383.882,91 €`** | `234.272,59 €` (`6,51%` real) | `+57.503,91 €` | **`-42.521,70 €`** | `345.800,47 €` | `299.404` / `495.028 €` | `781 €/mes` |
| **ETF 30 Años** (`10k + 500/mes`, `10%`, `2,5%` IPC, `0,03%` TER, `15%` imp.) | `190.000 €` | **`1.197.786,77 €`** | `571.036,08 €` (`7,28%` real) | `+277.884,69 €` | `-8.128,91 €` | `1.046.618,76 €` | `799.731` / `1.812.807 €` | `1.903 €/mes` |
| **Plan ETF Europa 20 Años** (`10k + 300/mes`, `8%`, `2,2%` IPC, `0,07%` TER, `18,46%` imp.) | `82.000 €` | **`215.183,25 €`** | `139.248,51 €` (`5,60%` real) | `+33.171,88 €` | `-2.126,04 €` | `190.597,62 €` | `166.533` / `279.872 €` | `464 €/mes` |

Una diferencia de apenas `0,72%` en comisión anual destruye **`40.726 €`** en 20 años. Evalúe comisiones de fondos en la [Calculadora de Fondos Mutuos](/es/calculadoras/calculadora-fondos-mutuos) y simule su carga tributaria en la [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos).

## Cómo Alcanzar `1.000.000 €` Reales y Planificar la Jubilación

En el **Modo 3 (Objetivo Capital)**, reunir `1.000.000 €` nominales en 25 años (partiendo de `10.000 €` al `10%` con `0,03%` TER) exige **`727,32 €/mes`**, pero con un `2,5%` de inflación solo equivaldrá a `539.391 €` actuales. Para asegurar **`1.000.000 €` en poder adquisitivo real** (`1.853.944 €` nominales) necesita **`1.423,26 €/mes`** (`436.977 €` aportados y `76,4%` de interés compuesto), logrando **`3.333 €/mes`** reales bajo la regla del 4%.

Integre su cartera del S&P 500 con su plan de retiro y liquidez mediante nuestra [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion), [Calculadora 401(k)](/es/calculadoras/calculadora-401k), [Calculadora Roth IRA](/es/calculadoras/calculadora-roth-ira), [Calculadora RMD](/es/calculadoras/calculadora-rmd), [Calculadora de Anualidad](/es/calculadoras/calculadora-anualidad), [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto), [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos), [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), [Calculadora de Cuenta de Ahorros de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento) y [Calculadora Financiera](/es/calculadoras/calculadora-financiera).

## Preguntas Frecuentes

### 1. ¿Cuál ha sido el rendimiento histórico real del S&P 500 hasta 2025?
En nuestro registro auditado de 51 años (`1975–2025`), el S&P 500 obtuvo un **`12,44%` nominal anual** con dividendos reinvertidos y un **`8,48%` real anual** tras un `524,5%` de inflación estadounidense acumulada. En los últimos 20 años (`2006–2025`), la CAGR nominal fue del **`10,97%`** (`8,23%` real).

### 2. ¿Cuánto peso tienen los dividendos reinvertidos (DRIP) en el S&P 500?
De `1975` a `2025`, `10.000 €` crecieron a `983.214,33 €` solo por precio frente a **`3.960.289,99 €`** reinvirtiendo dividendos: los dividendos generaron **`2.977.075,66 €` (`75,2%` del saldo final)**. Entre `1995` y `2025` aportaron `114.225,81 €` sobre una inversión única de `10.000 €`.

### 3. ¿Conviene proyectar un `10%` nominal o un `7%` real?
Nuestro simulador calcula ambos al instante: al introducir `10%` nominal, `2,5%` de inflación y `0,03%` de TER, obtiene una **CAGR nominal neta del `9,97%`** y una **CAGR real Fisher del `7,28%`**, mostrando `424.608,97 €` nominales y `259.126,52 €` en poder adquisitivo actual a 20 años.

### 4. ¿Qué ETF UCITS conviene a inversores europeos frente a VOO o SPY?
En Europa, los ETF UCITS domiciliados en Irlanda como `CSPX` o `VUAA` (`0,07%` TER) son acumulativos y reducen la retención en origen sobre dividendos estadounidenses del `30%` al `15%` gracias al convenio Irlanda–EE.UU., superando en eficiencia fiscal a fondos luxemburgueses físicos o fondos activos del `0,75%`.

### 5. ¿Qué ocurrió si invertiste justo antes del desplome puntocom de 2000?
El backtest `2000–2025` demuestra que `10.000 €` invertidos al comienzo del año 2000 —soportando caídas consecutivas en 2000, 2001, 2002 y el `-37,00%` de 2008— crecieron hasta **`74.699,58 €`** nominales (**`38.783,28 €`** reales, `8,04%` CAGR nominal) gracias a mantener la posición y reinvertir dividendos.

### 6. ¿Cómo tributan las ganancias del S&P 500 en España frente a EE.UU.?
En España, las plusvalías y dividendos tributan en la Base del Ahorro por tramos progresivos (`19%` hasta `6.000 €`, `21%` hasta `50.000 €`, `23%` hasta `200.000 €`, hasta el `28%` o `30%` en rentas muy altas), aunque los fondos indexados traspasables permiten diferir el impuesto hasta el reembolso definitivo. Use los botones fiscales del simulador para ajustar su tipo efectivo.

### 7. ¿Cuánto aportar al mes en el S&P 500 para alcanzar un millón?
Partiendo de `10.000 €` al `10%` (`0,03%` TER), aportar `500 €/mes` supera el millón nominal en 30 años (`1.197.786,77 €`). Para asegurar **`1.000.000 €` reales en 25 años** (`1.853.944 €` nominales con `2,5%` de inflación), el Modo 3 calcula **`1.423,26 €/mes`**.

### 8. ¿Con qué frecuencia cierra el S&P 500 un año en negativo?
En los `51` años naturales entre `1975` y `2025`, el índice S&P 500 Total Return cerró en positivo en **`42` años (`82,4%`)** y en negativo solo en **`9` años (`17,6%`)**, con `1995` (`+37,58%`) como mejor año y `2008` (`-37,00%`) como el peor.
