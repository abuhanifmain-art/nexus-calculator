---
metaTitle: "Pagos de Anualidades 2026: Renta y Duración"
metaDescription: "Calculadora de pagos de anualidades 2026: renta mensual a plazo fijo, duración del fondo y renta perpetua, inflación, fiscalidad, legado residual y CSV."
faqs:
  - question: "¿Qué renta mensual paga una anualidad de USD 500,000 durante 20 años al 5.5%?"
    answer: "Con un capital inicial de USD 500,000 al 5.5% anual durante 20 años (240 cobros mensuales vencidos y legado final de USD 0), la renta bruta es de USD 3,439.44/mes (USD 41,273.24/año) y USD 825,464.77 retirados en total (USD 325,464.77 de intereses). Tributando solo la ganancia (ratio de exclusión del 60.57%) al 22%, la renta neta mensual es USD 3,141.09."
  - question: "¿Qué es el umbral de renta perpetua y cuándo no se agota nunca un fondo de USD 500,000?"
    answer: "El umbral perpetuo equivale a Capital * (Rentabilidad Anual / 12), es decir, retirar únicamente los intereses sin tocar el principal. Sobre USD 500,000 al 5.5%, el límite perpetuo es USD 2,291.67/mes: retirar USD 2,200/mes mantiene el capital intacto para siempre, mientras retirar USD 3,500/mes agota el fondo exactamente en 19 años y 5 meses (232.57 meses)."
  - question: "¿Cuánto cambia la renta neta entre tributar solo plusvalías frente a tributar el 100% del rescate?"
    answer: "En rentas financiadas con capital ya tributado (no cualificadas), el 60.57% de cada cobro corresponde a devolución exenta de capital, dejando impuestos totales en USD 71,602.25 al 22% y USD 3,141.09/mes netos. En planes de pensiones diferidos donde tributa el 100% del cobro, la carga sube a USD 168,708.55 y la renta neta baja a USD 2,492.29/mes en el escenario con legado de USD 100,000."
  - question: "¿Cómo afecta dejar un legado residual de USD 100,000 a la renta mensual?"
    answer: "Reservar USD 100,000 de capital final al año 20 reduce ligeramente el principal consumido pero permite generar intereses sobre ese capital extra. Sobre USD 500,000 al 5.5% en 20 años (cobro anticipado), todavía obtienes USD 3,195.24/mes brutos (USD 38,342.85/año) dejando USD 100,000 intactos para herederos."
  - question: "¿Cuánto erosiona una inflación anual del 2.5% una renta mensual fija en 20 años?"
    answer: "Incluso un 2.5% de inflación recorta casi un 39% el poder adquisitivo en dos décadas: una renta fija de USD 3,439.44/mes conserva solo el 61.03% de su capacidad real en el año 20, equivaliendo a USD 2,098.99/mes de hoy. Empezar con una renta indexada de USD 2,784.21/mes creciente al 2.5% preserva tu nivel de vida."
  - question: "¿Qué capital inicial necesito para cobrar USD 4,000 al mes durante 25 años?"
    answer: "Según el Modo 3 (Buscador Inverso de Capital), generar USD 4,000/mes (USD 48,000/año y USD 1,200,000 en cobros totales) durante 25 años al 5.5% exige USD 651,372.98 iniciales (con USD 548,627.02 de intereses implícitos), mientras una renta perpetua infinita de USD 4,000/mes exige USD 872,727.27."
  - question: "¿Cómo cambia el capital necesario según la rentabilidad del fondo (3% frente a 7%)?"
    answer: "La rentabilidad anual transforma drásticamente el capital requerido para USD 4,000/mes durante 25 años: al 3% necesitas USD 843,505.81; al 4% USD 757,809.93; al 5% USD 684,240.19; al 6% USD 620,827.46; y al 7% solo USD 565,947.61 —una diferencia de USD 277,558."
  - question: "¿Puedo exportar la tabla anual de desacumulación y poder adquisitivo real a CSV?"
    answer: "Sí. Todos los modos generan una tabla anual completa con saldo inicial, retiro bruto, intereses, impuestos, renta neta, valor real ajustado por inflación y saldo final con exportación CSV en un clic."
---

# Calculadora de Pagos de Anualidades 2026: Renta a Plazo Fijo, Umbral Perpetuo, Inflación y Capital Necesario

Transformar un patrimonio acumulado en una nómina de jubilación fiable es el desafío técnico más delicado del retiro. Si retiras demasiado rápido, corres el riesgo de agotar el fondo antes de tiempo; si ignoras la inflación, una renta fija de `USD 3,439/mes` pierde casi el `39%` de su poder de compra en veinte años (`USD 2,099/mes` reales); y si descuidas el régimen fiscal, la factura tributaria puede variar en casi `USD 100,000`. Nuestra **Calculadora de Pagos de Anualidades 2026** resuelve las tres preguntas esenciales de desacumulación: **Renta a Plazo Fijo** (con ratio de exclusión fiscal, legado residual e indexación por inflación), **Duración del Fondo y Detector de Renta Perpetua**, y **Buscador Inverso de Capital Inicial** con matriz de sensibilidad del `3%` al `7%` y **exportación CSV**.

Integra tu fase de cobro con la fase de acumulación utilizando nuestra [Calculadora de Anualidad](/es/calculadoras/calculadora-anualidad), [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion), [Calculadora FIRE de Retiro Anticipado](/es/calculadoras/calculadora-fire-retiro-anticipado) y [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente).

## Fórmula de Renta a Plazo Fijo, Legado Residual y Umbral Perpetuo

Para un capital inicial `P`, legado objetivo `L_fin` al cabo de `N = m * t` períodos (`m` pagos al año), tasa periódica `i = r / m` e indicador de cobro `delta` (`0` vencido / fin de mes, `1` anticipado / inicio de mes), el pago periódico `W`, el umbral perpetuo `W_perp` y el porcentaje exento de devolución de capital `ER` se calculan exactamente así:

$$W = \frac{P - L_{\text{fin}}(1+i)^{-N}}{\dfrac{1 - (1+i)^{-N}}{i}\cdot(1+i)^{\delta}}, \qquad W_{\text{perp}} = \frac{P \cdot i}{(1+i)^{\delta}}, \qquad ER = \min\left(1,\; \frac{P - L_{\text{fin}}}{N \cdot W}\right)$$

Siempre que tu retiro deseado sea menor o igual que `W_perp`, los intereses cubren todos los pagos y el patrimonio dura **indefinidamente (renta perpetua)**. Si `W_obj > W_perp`, la duración exacta sigue `N = -ln(1 - P*i / W_obj) / ln(1 + i)`. Profundiza en el valor temporal del dinero en nuestra [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro), [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), [Calculadora de la Regla del 72](/es/calculadoras/calculadora-regla-del-72) y [Calculadora Financiera](/es/calculadoras/calculadora-financiera).

## Referencias Verificadas del Motor 2026 en los Tres Modos de Desacumulación

Todas las cifras de las tablas proceden directamente de nuestro motor verificado 2026 para un **fondo de `USD 500,000` al `5.5%` anual** (`2.5%` inflación, `22%` impuesto):

| Modo y Escenario 2026 | Parámetros Clave | Renta Bruta Mensual | Renta Neta Impuestos | Retiro Bruto / Interés Total | Impuesto Total | Valor Real Año 20 / Duración |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Modo 1: Capital Propio (`20 a.`)** | USD 500k · `5.5%` · `0` legado · Venc. | **USD 3,439.44/mes** (`USD 41,273/a.`) | **USD 3,141.09/mes** (`60.57%` ex.) | USD 825,464.77 / USD 325,464.77 | **USD 71,602.25** | **USD 2,098.99/mes** (`61.03%` real) |
| **Modo 1: Plan Pre-Imp. + `USD 100k`** | USD 500k · `5.5%` · `USD 100k` leg. · Ant. | **USD 3,195.24/mes** (`USD 38,343/a.`) | **USD 2,492.29/mes** (`100%` grav.) | USD 766,857.05 / USD 366,857.05 | **USD 168,708.55** | **USD 1,949.96/mes** + `USD 100k` |
| **Modo 2: Retiro Fijo (`USD 3,500`)** | USD 500k · `5.5%` · `USD 3,500/mes` | **USD 3,500.00/mes** | **USD 3,202.97/mes** | USD 814,003.03 / USD 314,003.03 | Base exenta | **`19 años, 5 meses`** (`232.57 m`) |
| **Modo 2: Perpetua (`USD 2,200`)** | USD 500k · `5.5%` · `<= USD 2,291.67` | **USD 2,200.00/mes** | **USD 1,716.00/mes** | Infinito (**Perpetua**) | Solo intereses | **Capital Conservado Siempre** |

Revisa ahora el Modo 3 (**Capital Inicial Necesario** para cobrar **`USD 4,000/mes` = `USD 48,000/año` durante `25` años** = `USD 1,200,000` totales):

| Rentabilidad Anual Estimada | Capital Inicial Requerido (`25 años`) | Ahorro frente a Tasa `3%` | Capital Perpetuo (`5.5%`) |
| :--- | :--- | :--- | :--- |
| **`3.0%` Conservador / Depósito** | **USD 843,505.81** | Base | — |
| **`4.0%` Bonos / Renta Fija** | **USD 757,809.93** | `-USD 85,695.88` | — |
| **`5.0%` Cartera Equilibrada** | **USD 684,240.19** | `-USD 159,265.62` | — |
| **`5.5%` Referencia Base** | **USD 651,372.98** (`USD 548,627` int.) | `-USD 192,132.83` | **USD 872,727.27** |
| **`6.0%` Crecimiento Moderado** | **USD 620,827.46** | `-USD 222,678.35` | — |
| **`7.0%` Cartera Dinámica** | **USD 565,947.61** | **`-USD 277,558.20`** | — |

Tres lecciones estratégicas se desprenden inmediatamente:

- **La fiscalidad cambia el ingreso neto en USD 649 al mes:** Tributar únicamente sobre la ganancia (`60.57%` exento) deja `USD 3,141.09/mes` netos (`USD 71,602.25` de impuestos), mientras tributar el `100%` en planes diferidos con legado de `USD 100,000` reduce el neto a `USD 2,492.29/mes` (`USD 168,708.55` en impuestos).
- **La inflación recorta un 39% las rentas fijas en 20 años:** Al `2.5%` anual (`2.93%` rentabilidad real), `USD 3,439.44` nominales compran solo **`USD 2,098.99`** en el año 20; comenzar en **`USD 2,784.21/mes`** indexados mantiene tu poder adquisitivo estable.
- **Cuatro puntos de rentabilidad mueven el capital necesario en USD 277,558:** Reunir `USD 4,000/mes` durante `25` años cuesta `USD 843,505.81` al `3%` frente a `USD 565,947.61` al `7%`.

## Coordinación con Ahorro Pre-Jubilación, Renta Fija y Fiscalidad

Integra tus pagos periódicos con el resto de tu arquitectura patrimonial:

- **Cuentas de acumulación y dividendos:** Modela aportaciones y crecimiento previo con nuestra [Calculadora de Crecimiento 401(k)](/es/calculadoras/calculadora-de-crecimiento-401k), [Calculadora Roth IRA](/es/calculadoras/calculadora-roth-ira), [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones) y [Calculadora de Reinversión de Dividendos](/es/calculadoras/calculadora-de-reinversion-de-dividendos).
- **Alternativas de renta fija y liquidez:** Compara rentas garantizadas frente a escaleras de bonos o depósitos en nuestra [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos), [Calculadora de CD](/es/calculadoras/calculadora-de-cd), [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros) y [Calculadora de Cuenta de Ahorros de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento).
- **Métricas de rendimiento, inflación y patrimonio:** Audita resultados y carga tributaria con la [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr), [Calculadora TIR](/es/calculadoras/calculadora-tir), [Calculadora de ROI](/es/calculadoras/calculadora-de-roi), [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion), [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos) y [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto).

## Cinco Recomendaciones Prácticas para Diseñar tus Rentas en 2026

1. **Contrasta siempre la renta nominal frente al poder adquisitivo en el año 20:** Evita subestimar el impacto acumulado del `2.5%` de inflación (`USD 3,439.44 -> USD 2,098.99` reales).
2. **Conoce tu umbral perpetuo antes de fijar retiros:** Saber que `USD 2,291.67/mes` conservan `USD 500,000` al `5.5%` te permite decidir conscientemente cuánto capital consumir.
3. **Combina rescates exentos y tributables para suavizar tramos fiscales:** Alternar reembolsos de capital propio con planes diferidos evita saltos bruscos de tipo marginal.
4. **Prueba el Modo 3 con un escenario prudente del 4%:** Asegúrate de que tu colchón cubre gastos básicos incluso si las rentabilidades futuras bajan respecto a promedios históricos.
5. **Exporta el calendario anual a CSV para revisión fiscal:** Comparte con tu asesor el detalle anual de capital, intereses e impuestos antes de contratar una renta vitalicia o temporal.

## Preguntas Frecuentes

### ¿Qué renta mensual paga una anualidad de USD 500,000 durante 20 años al 5.5%?

Un capital de `USD 500,000` al `5.5%` durante `20` años (`240` cuotas vencidas, legado `USD 0`) genera **`USD 3,439.44/mes`** brutos (`USD 41,273.24/año`, `USD 825,464.77` totales). Con un `60.57%` exento por devolución de principal al `22%`, la renta neta mensual es **`USD 3,141.09/mes`**.

### ¿Qué es el umbral de renta perpetua y cuándo no se agota nunca un fondo de USD 500,000?

El umbral perpetuo es `USD 2,291.67/mes` (`USD 500,000 * 5.5% / 12`). Retirar `USD 2,200/mes` preserva el capital para siempre (`perpetuo`), mientras retirar `USD 3,500/mes` agota el fondo en **`19` años y `5` meses (`232.57` meses)**.

### ¿Cuánto cambia la renta neta entre tributar solo plusvalías frente a tributar el 100% del rescate?

Con devolución exenta del principal (`60.57%`), los impuestos suman `USD 71,602.25` (`USD 3,141.09/mes` netos); cuando tributa el `100%` del rescate en planes diferidos con legado de `USD 100,000`, los impuestos alcanzan `USD 168,708.55` y el neto baja a `USD 2,492.29/mes`.

### ¿Cómo afecta dejar un legado residual de USD 100,000 a la renta mensual?

Mantener `USD 100,000` al año 20 sobre `USD 500,000` al `5.5%` (cobro anticipado) ajusta la renta bruta a **`USD 3,195.24/mes`** (`USD 38,342.85/año`) garantizando el legado íntegro para tus herederos.

### ¿Cuánto erosiona una inflación anual del 2.5% una renta mensual fija en 20 años?

Al `2.5%` anual, en el año 20 conservas el `61.03%` del valor inicial —reduciendo `USD 3,439.44/mes` a **`USD 2,098.99/mes`** reales. Iniciar en **`USD 2,784.21/mes`** indexados al `2.5%` estabiliza el poder de compra.

### ¿Qué capital inicial necesito para cobrar USD 4,000 al mes durante 25 años?

Al `5.5%`, financiar `USD 4,000/mes` (`USD 1,200,000` brutos) durante `25` años exige **`USD 651,372.98`** (`USD 548,627.02` de intereses), mientras una renta perpetua de `USD 4,000/mes` exige **`USD 872,727.27`**.

### ¿Cómo cambia el capital necesario según la rentabilidad del fondo (3% frente a 7%)?

Para `USD 4,000/mes` en `25` años, necesitas **`USD 843,505.81`** al `3%`, `USD 757,809.93` al `4%`, `USD 684,240.19` al `5%`, `USD 620,827.46` al `6%` y **`USD 565,947.61`** al `7%` (`USD 277,558` de variación).

### ¿Puedo exportar la tabla anual de desacumulación y poder adquisitivo real a CSV?

Sí. Todos los modos exportan el calendario anual completo (bruto, interés, impuestos, neto, valor real y saldo final) en formato RFC-4180 CSV.
