---
title: "Calculadora Financiera"
metaTitle: "Calculadora Financiera 2026 — TVM (FV, PV, PMT)"
description: "Resuelva las 5 variables del Valor del Dinero en el Tiempo (TVM): Valor Futuro (FV), Valor Presente (PV), Cuota (PMT), Tasa (I/Y) y Períodos (N) con tablas y CSV."
metaDescription: "Calculadora financiera TVM 2026: calcule Valor Futuro (FV), Valor Presente (PV), Pago (PMT), Tasa (I/Y) y Períodos (N) con TAE, inflación y tabla CSV."
metaKeywords: "calculadora financiera 2026, valor del dinero en el tiempo, tvm calculadora, valor futuro, valor presente, cuota periodica, tasa interes"
faqs:
  - question: "¿Qué cinco variables resuelve esta Calculadora Financiera TVM?"
    answer: "Permite despejar cualquiera de las cinco variables del Valor del Dinero en el Tiempo: Valor Futuro (FV), Cuota Periódica (PMT), Tasa Nominal Anual (I/Y), Número de Períodos (N) y Valor Presente (PV). Introduzca cuatro valores conocidos y cambie de pestaña para obtener el quinto con doble precisión."
  - question: "¿Por qué los depósitos y cuotas se introducen con signo negativo (−)?"
    answer: "Las calculadoras financieras profesionales (TI BA II Plus, HP 12C y Excel) usan la convención de signos de flujo de caja: toda salida de dinero (inversión inicial o cuota mensual pagada) es negativa (−), mientras que toda entrada (principal recibido de un préstamo o capital rescatado) es positiva (+)."
  - question: "¿Qué diferencia existe entre pagos al final (END) y al inicio del período (BGN)?"
    answer: "En modalidad vencida (END), las cuotas se abonan al cierre del período (estándar en hipotecas y préstamos). En modalidad anticipada (BGN), se ingresan al principio (alquileres, leasing o planes de ahorro día 1), generando un período extra de capitalización: en 10.000 € + 200 €/mes al 6 % durante 15 años, BGN sube el saldo de 82.704,68 € a 82.995,50 € (+290,82 €)."
  - question: "¿Cómo gestiona la calculadora frecuencias distintas de pago (P/Y) y capitalización (C/Y)?"
    answer: "Cuando P/Y difiere de C/Y —por ejemplo, una hipoteca con pagos mensuales (P/Y = 12) y capitalización semestral (C/Y = 2)— el motor calcula la tasa periódica equivalente exacta r = (1 + I/Y / C/Y)^(C/Y / P/Y) − 1 y muestra automáticamente la TAE efectiva."
  - question: "¿Cómo calcula el motor la tasa de interés (I/Y) cuando existen pagos periódicos?"
    answer: "Con PMT = 0 existe raíz algebraica exacta; con cuotas periódicas no nulas, la ecuación TVM forma un polinomio de grado N que nuestro motor resuelve mediante Newton-Raphson analítico respaldado por bisección acotada con más de 12 decimales de precisión."
  - question: "¿Cómo afecta la inflación al Valor Futuro calculado?"
    answer: "Al activar el campo opcional de inflación anual, la calculadora descuenta el saldo futuro por (1 + inflación)^años para mostrar el poder adquisitivo real actual. Un ahorro de 82.704,68 € a 15 años con 2,0 % de inflación equivale a 61.450,79 € en euros de hoy."
  - question: "¿Sirve esta calculadora para préstamos personales, hipotecas y financiación de vehículos?"
    answer: "Sí. Introduzca el importe del préstamo como PV positivo, fije FV = 0, indique N meses y la tasa nominal anual I/Y, y seleccione la pestaña PMT. Para 35.000 € en 60 meses al 5,9 % TIN, la cuota exacta resulta −675,02 €/mes (5.501,31 € de intereses)."
  - question: "¿Cuál es la diferencia entre capitalización mensual, anual y continua?"
    answer: "Cuanto más frecuente es la capitalización (C/Y), mayor es la TAE efectiva. Un 7,20 % nominal equivale a 7,200 % TAE anual, 7,442 % TAE mensual y 7,466 % TAE en capitalización continua (e^rt)."
---

Toda decisión en finanzas personales, banca, inversión inmobiliaria o jubilación descansa sobre el **Valor del Dinero en el Tiempo (TVM)**. Esta **Calculadora Financiera (Estudio TVM)** replica la precisión de una **TI BA II Plus, HP 12C o Excel (`VF`, `VA`, `PAGO`, `NPER`, `TASA`)** directamente en el navegador: resuelve las cinco variables maestras (**`FV`**, **`PMT`**, **`I/Y`**, **`N`**, **`PV`**), pagos **vencidos (`END`)** o **anticipados (`BGN`)**, frecuencias independientes **`P/Y` y `C/Y`** (incluida capitalización continua), ajuste real por **inflación** y tablas descargables en **CSV**.

## Ecuación Maestra del Valor del Dinero en el Tiempo

Los cinco modos parten de una única ecuación de equilibrio financiero con tasa periódica efectiva $r$ y parámetro de vencimiento $t \in \{0\ (\text{END}), 1\ (\text{BGN})\}$:

$$PV(1 + r)^N + \text{PMT}(1 + r \cdot t)\frac{(1 + r)^N - 1}{r} + FV = 0, \qquad r = \left(1 + \frac{I/Y}{C/Y}\right)^{C/Y / P/Y} - 1$$

En capitalización continua se aplica $r = e^{(I/Y)/(P/Y)} - 1$, y con tipo de interés cero ($r = 0$) la ecuación se simplifica exactamente a $PV + \text{PMT} \cdot N + FV = 0$.

## Ejemplos Verificados en los 5 Modos TVM

| Escenario (Modo) | Datos Principales (`P/Y = 12`) | Resultado Resuelto | Intereses Totales | TAE Efectiva |
| :--- | :--- | ---: | ---: | :---: |
| **Ahorro 15 Años (`FV`, `END`)** | `N=180`, `6,0%`, `PV=-10.000 €`, `PMT=-200 €`, `2%` infl | **+82.704,68 €** *(Real: 61.450,79 €)* | 36.704,68 € | 6,168 % |
| **Ahorro 15 Años (`FV`, `BGN`)** | `N=180`, `6,0%`, `PV=-10.000 €`, `PMT=-200 €`, inicio mes | **+82.995,50 €** *(+290,82 €)* | 36.995,50 € | 6,168 % |
| **Plan Jubilación (`FV`)** | `N=240`, `7,2%`, `PV=-25.000 €`, `PMT=-1.000 €`, `2,5%` infl | **+638.826,69 €** *(Real: 389.857,37 €)* | 373.826,69 € | 7,442 % |
| **Hipoteca 30 Años (`PMT`)** | `N=360`, `6,5%`, `PV=+400.000 €`, `FV=0 €` | **−2.528,27 € / mes** | 510.177,95 € | 6,697 % |
| **Financiación Auto (`PMT`)** | `N=60`, `5,9%`, `PV=+35.000 €`, `FV=0 €` | **−675,02 € / mes** | 5.501,31 € | 6,062 % |
| **Rentabilidad Exigida (`I/Y`)** | `N=180`, `PV=-50.000 €`, `PMT=-500 €`, `FV=+500.000 €` | **11,2353 % TIN** | 360.000,00 € | 11,832 % |
| **Plazo a 1 Millón (`N`)** | `8,0%`, `PV=-50.000 €`, `PMT=-1.500 €`, `FV=+1.000.000 €` | **224,83 meses (18,74 años)** | 612.747,67 € | 8,300 % |
| **Descuento de Flujos (`PV`)** | `N=120`, `8,0%`, `PMT=+500 €`, `FV=+100.000 €` | **−86.263,09 €** | 73.736,91 € | 8,300 % |

## Consejos Prácticos de Modelización TVM

- **Mantenga coherencia en los signos de caja:** Para despejar `I/Y` o `N`, las salidas (aportaciones o cuotas) y entradas (préstamo recibido o capital final) deben tener signos opuestos; utilice el botón **+/−** o la corrección automática ante cualquier conflicto.
- **Compare siempre por TAE efectiva:** La frecuencia `C/Y` modifica el rendimiento real; compare ofertas bancarias por TAE y ajuste la inflación para proyectar poder adquisitivo real.
- **Combine con calculadoras especializadas:** Para flujos irregulares use la [Calculadora TIR](/es/calculadoras/calculadora-tir), para préstamos con amortización anticipada la [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion) y para ahorros con retención fiscal la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros).

## Calculadoras Financieras, TVM y Préstamos Relacionadas

Explore nuestras herramientas especializadas conectadas al análisis del Valor del Dinero en el Tiempo:

- **TVM e Interés Compuesto:** [Valor Futuro](/es/calculadoras/calculadora-valor-futuro) · [Valor Presente](/es/calculadoras/calculadora-valor-presente) · [Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto) · [Calculadora de Interés](/es/calculadoras/calculadora-de-interes) · [Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes) · [Calculadora de Anualidad](/es/calculadoras/calculadora-anualidad)
- **Préstamos y Amortización:** [Calculadora de Pagos](/es/calculadoras/calculadora-de-pagos) · [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion) · [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos) · [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas) · [Préstamo de Auto](/es/calculadoras/calculadora-prestamo-auto) · [Préstamos Personales](/es/calculadoras/calculadora-prestamos-personales)
- **Inversión, Bonos y Ahorro:** [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones) · [Calculadora TIR](/es/calculadoras/calculadora-tir) · [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos) · [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion) · [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros) · [Cuenta de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento)
- **Inflación, Divisas y Deudas:** [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion) · [Conversor de Divisas](/es/calculadoras/calculadora-de-divisas) · [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto) · [Pago de Tarjetas de Crédito](/es/calculadoras/pago-tarjetas-de-credito)
