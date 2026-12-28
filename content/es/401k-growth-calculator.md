---
title: "Calculadora de Crecimiento y Aportes 401(k)"
slug: "401k-growth-calculator"
category: "Financial"
locale: "es"
metaTitle: "Crecimiento 401(k) 2026: Hitos, Match y Topes IRS"
metaDescription: "Calculadora de crecimiento 401(k) 2026 con límites IRS (24,500 USD base y 11,250 USD super catch-up 60-63), match patronal, hitos de ahorro y tabla CSV."
lastUpdated: "2026-12-25"
faqs:
  - question: "Cuáles son los límites oficiales del IRS para el 401(k) en 2026?"
    answer: "Bajo el Aviso IRS 2025-67 para 2026, el límite base del empleado es de 24,500 USD para menores de 50 años. De 50 a 59 años y 64+ se añade un catch-up de 8,000 USD (32,500 USD en total), y de 60 a 63 años aplica el Super Catch-Up SECURE 2.0 de 11,250 USD (35,750 USD en total). El tope combinado empleado más empleador bajo la Sección 415(c) es de 72,000 USD antes de aportes catch-up."
  - question: "Cuánto patrimonio adicional genera la igualación del empleador a lo largo de una carrera?"
    answer: "En nuestro escenario base de EE. UU. (edad 28 a 65, 25,000 USD iniciales, salario de 85,000 USD con aumentos del 2.5 %, aporte del 9 % y retorno neto del 7.94 %), un match del 50 % hasta el 6 % aporta 152,322 USD directos que se capitalizan en 701,861 USD de riqueza adicional, elevando el saldo final de 2,527,950 USD a 3,229,811 USD."
  - question: "A qué edad alcanza el primer millón un ahorrador que comienza a los 28 años?"
    answer: "En nuestro caso base (9 % empleado más 3 % efectivo de match), la cuenta supera 100k USD a los 33 años, 250k USD a los 39, 500k USD a los 45, 1 millón USD a los 52, 2 millones a los 60 y 3 millones a los 65. Subir tu aporte un 3 % adelanta el millón a los 50 años."
  - question: "En qué consiste la regla obligatoria 2026 de Roth catch-up para salarios mayores a 150,000 USD?"
    answer: "A partir de 2026 bajo la ley SECURE 2.0, si tienes 50 años o más y tus salarios FICA del año anterior con tu empleador superaron 150,000 USD, todos tus aportes de recuperación (8,000 USD o 11,250 USD) deben ingresar obligatoriamente a una subcuenta Roth 401(k) después de impuestos."
  - question: "Por qué alcanzar el tope anual antes de diciembre puede hacerte perder match sin true-up?"
    answer: "Si tu empresa iguala aportes nómina por nómina y carece de ajuste anual true-up, llenar el tope de 32,500 USD en la nómina 22 de 26 (como en nuestro perfil de 165,000 USD al 24 %) deja 4 quincenas sin aporte y hace perder 1,269 USD anuales en dinero gratis de la empresa."
  - question: "Cuánto cuesta retrasar el inicio del 401(k) durante 5 o 10 años?"
    answer: "Retrasar 3 años el arranque (empezar a los 31 en vez de 28) reduce el saldo final en 726,466 USD; esperar 5 años cuesta 1,123,422 USD; y demorar 10 años elimina 1,878,763 USD de patrimonio final."
  - question: "Cómo afecta el calendario de vesting si cambias de empleo?"
    answer: "Tus aportes propios son siempre 100 % tuyos desde el día uno, pero el match del empleador suele consolidarse mediante un cliff de 3 años o una escala gradual de 2 a 6 años (20 % anual desde el Año 2). Salir tras el Año 2 en escala gradual implica perder el 80 % del match (4,131 USD en riesgo en nuestro perfil base)."
  - question: "Qué diferencia existe entre el saldo nominal y el poder adquisitivo real?"
    answer: "El saldo nominal (3,229,811 USD a los 65 años) es la cifra futura del estado de cuenta, mientras que el valor real ajustado por 2.5 % de inflación equivale a 1,295,371 USD de poder adquisitivo actual, financiando 4,318 USD mensuales reales bajo la regla del 4 %."
---

Un plan de jubilación **401(k)** multiplica el patrimonio a una velocidad difícil de igualar porque combina tres aceleradores simultáneos: **aportes automáticos de nómina**, **igualación patronal gratuita (*employer match*)** y **aumentos salariales anuales** que escalan ambos flujos durante décadas. Mientras nuestra [Calculadora 401(k)](/es/calculadoras/calculadora-401k) se centra en comparar la fiscalidad Tradicional frente a Roth, esta **Calculadora de Crecimiento 401(k) 2026** proyecta tu trayectoria profesional completa bajo el **Aviso IRS 2025-67**, calculando tus hitos hacia el millón, riesgo de *vesting* y *true-up*, escalera de impulso del ahorro y estrés de retornos bursátiles. Complementa tu análisis con la [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion) y nuestra [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto).

## Fórmula de Capitalización Anual del 401(k) Neta de Comisiones

En cada año laboral `k`, el saldo previo `B_{k-1}` crece a la tasa neta `r_net` (`retorno bruto - comisión del fondo`), mientras los aportes quincenales del trabajador `E_k` y del empleador `M_k` devengan en promedio medio año de rendimiento:

$$B_k = B_{k-1}(1 + r_{\text{net}}) + (E_k + M_k)\left(1 + \frac{r_{\text{net}}}{2}\right)$$

Descontar la inflación (`2.5 %`) y las comisiones (`0.06 %` en fondos indexados) permite conocer la capacidad de compra real en la jubilación. Evalúa la pérdida de poder adquisitivo en nuestra [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion) o proyecta carteras privadas con la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones) y la [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro).

## Límites Oficiales IRS 401(k) 2026 (Aviso IRS 2025-67)

Nuestro motor aplica automáticamente los límites legales de 2026 (con opción de indexación por inflación):

| Tramo de Edad (al 31 dic. 2026) | Aporte Base Empleado | Aporte Catch-Up | Máximo Empleado | Tope Combinado Sec. 415(c) |
| :--- | :--- | :--- | :--- | :--- |
| **Menores de 50 años** | `$24,500` | `$0` | `$24,500` | `$72,000` |
| **Edades 50–59 y 64+** | `$24,500` | `$8,000` | `$32,500` | `$80,000` |
| **Edades 60–63 (SECURE 2.0 Super)** | `$24,500` | `$11,250` | **`$35,750`** | **`$83,250`** |

**Regla 2026 de Roth Catch-Up Obligatorio:** Si tienes 50+ años y tus ingresos FICA del año previo superaron **`$150,000`**, todo aporte *catch-up* en 2026 debe ir a un cubo **Roth 401(k)**. Compara cuentas libres de impuestos con la [Calculadora Roth IRA](/es/calculadoras/calculadora-roth-ira) y la [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos).

## Comparativa de Trayectorias 2026: Carrera (28 Años) vs. Catch-Up (52 Años)

| Indicador Clave | Carrera EE. UU. (`28 → 65`) | Alto Ingreso Catch-Up (`52 → 65`) |
| :--- | :--- | :--- |
| **Saldo Inicial / Salario** | `$25,000` / `$85,000` (`9 %` aporte) | `$350,000` / `$165,000` (`24 %` aporte) |
| **Aporte Año 1 / Match Empresa** | `$7,650` / `$2,550` (`3.0 %` efectivo) | `$32,500` (tope) / `$8,250` (`5.0 %` efectivo) |
| **Aportes Totales Empleado / Match** | `$456,965` / `$152,322` | `$508,508` (`$137,567` catch-up) / `$121,113` |
| **Ganancia por Interés Compuesto** | **`$2,595,525`** (`80.4 %` del saldo) | `$917,194` (`4` años de Super Catch-Up) |
| **Saldo Nominal Proyectado** | **`$3,229,811`** (`$10,766/mes` al `4 %`) | **`$1,896,814`** (`$6,323/mes` al `4 %`) |
| **Poder Adquisitivo Real (Hoy)** | **`$1,295,371`** (`$4,318/mes` reales) | **`$1,375,988`** (`$4,587/mes` reales) |
| **Riqueza Creada por el Match** | **`+$701,861`** (`$2.53M` sin match) | **`+$196,087`** (`$1.70M` sin match) |
| **Hito del Primer Millón (`$1M`)** | **Edad `52`** (`$100k` @ `33`, `$3M` @ `65`) | **Edad `60`** (Alerta Roth Catch-Up Activa) |

En el perfil de 52 años (`$165,000` al `24 %`), el tope de `$32,500` se alcanza en la **nómina `22` de `26`**: sin una cláusula de ajuste anual (*true-up*), se pierden `4` quincenas de match patronal (**`$1,269/año`**).

## Escalera de Aportes, Estrés Bursátil y Costo de Esperar

En el escenario base de 28 años (`7.94 %` neto), cada punto porcentual adicional transforma tu jubilación:

| Estrategia de Impulso | Tasa Aporte | Extra Mensual Año 1 | Saldo Nominal 65 Años | Riqueza Extra | Edad Millonaria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Plan Actual** | `9.0 %` | `$0/mes` | `$3,229,811` | `$0` | Edad `52` |
| **+1 % Automático** | `10.0 %` | `+$71/mes` | `$3,463,765` | **`+$233,954`** | Edad `52` |
| **+2 % Impulso** | `11.0 %` | `+$142/mes` | `$3,697,718` | **`+$467,907`** | Edad `51` |
| **+3 % Impulso** | `12.0 %` | `+$213/mes` | `$3,931,672` | **`+$701,861`** | **Edad `50`** |
| **Máximo IRS 2026 (`$24.5k`)** | `28.8 %` | `+$1,403/mes` | **`$7,862,094`** | **`+$4,632,283`** | **Edad `44`** |

En la prueba de estrés de 3 regímenes, el capital a los 65 años oscila entre **`$1,818,832`** (`5.5 %` conservador), **`$3,229,811`** (`8.0 %` base) y **`$5,270,019`** (`10.0 %` bolsa agresiva). Y postergar el inicio resulta devastador: esperar `3` años destruye **`$726,466`**, esperar `5` años cuesta **`$1,123,422`** y esperar `10` años elimina **`$1,878,763`**.

## Coordina Tu Plan de Retiro Integral

Para diseñar tu independencia financiera completa, combina este simulador con nuestra [Calculadora FIRE de Retiro Anticipado](/es/calculadoras/calculadora-fire-retiro-anticipado), la [Calculadora de Seguro Social](/es/calculadoras/calculadora-de-seguro-social) y la [Calculadora RMD](/es/calculadoras/calculadora-rmd) para distribuciones mínimas obligatorias. Si buscas rentas vitalicias garantizadas, consulta la [Calculadora de Anualidad](/es/calculadoras/calculadora-anualidad) y la [Calculadora de Pagos de Anualidades](/es/calculadoras/calculadora-de-pagos-de-anualidades).

Para medir rendimientos y reinversión de dividendos, utiliza la [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr), la [Calculadora de ROI](/es/calculadoras/calculadora-de-roi), la [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente), la [Calculadora de Reinversión de Dividendos](/es/calculadoras/calculadora-de-reinversion-de-dividendos) y la [Calculadora de Interés](/es/calculadoras/calculadora-de-interes). Organiza además tu nómina y finanzas personales con la [Calculadora de Salario](/es/calculadoras/calculadora-de-salario), la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), la [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto) y la [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto).

## Preguntas Frecuentes

### Cuáles son los límites oficiales del IRS para el 401(k) en 2026?

En 2026 (Aviso IRS 2025-67), el límite individual es **`$24,500`** para menores de 50 años, **`$32,500`** para edades 50–59 y 64+ (`+$8,000` catch-up) y **`$35,750`** para edades 60–63 (`+$11,250` Super Catch-Up). El tope conjunto Sección 415(c) es **`$72,000`** (`$80,000` en 50+; `$83,250` en 60–63).

### Cuánto patrimonio adicional genera la igualación del empleador a lo largo de una carrera?

En el escenario base (edad 28 a 65, `$85,000`, `9 %` aporte, `7.94 %` neto), un match del `50 %` hasta el `6 %` deposita `$152,322` y genera **`$701,861`** de riqueza extra al jubilarte (`$3,229,811` frente a `$2,527,950` sin match).

### A qué edad alcanza el primer millón un ahorrador que comienza a los 28 años?

Con el `9 %` de aporte más `3 %` de match efectivo, la cuenta cruza `$100k` a los `33` años, `$500k` a los `45`, **`$1M` a los `52`**, `$2M` a los `60` y `$3M` a los `65`. Aumentar `+3 %` el ahorro adelanta el millón a los `50` años.

### En qué consiste la regla obligatoria 2026 de Roth catch-up para salarios mayores a 150,000 USD?

Desde 2026 (SECURE 2.0), quienes tengan 50+ años y salarios FICA previos superiores a **`$150,000`** con el mismo empleador deben realizar sus aportes *catch-up* (`$8,000` o `$11,250`) exclusivamente en modalidad **Roth 401(k)**.

### Por qué alcanzar el tope anual antes de diciembre puede hacerte perder match sin true-up?

Si el empleador calcula el match por cada nómina sin ajuste anual *true-up*, completar el tope antes de fin de año detiene los aportes y el match restante. En el perfil de 52 años (`$165,000` al `24 %`), llegar al tope en la nómina `22/26` cuesta **`$1,269/año`** en match perdido.

### Cuánto cuesta retrasar el inicio del 401(k) durante 5 o 10 años?

Postergar `3` años reduce tu patrimonio a los 65 en **`$726,466`**, retrasar `5` años cuesta **`$1,123,422`** y esperar `10` años elimina **`$1,878,763`**.

### Cómo afecta el calendario de vesting si cambias de empleo?

Tus aportes personales siempre son `100 %` tuyos; el match patronal suele consolidarse por *cliff* de 3 años o escala gradual de 2 a 6 años (`20 %/año`). Renunciar tras el Año 2 en escala gradual supone perder el `80 %` del match (**`$4,131`** en nuestro caso base).

### Qué diferencia existe entre el saldo nominal y el poder adquisitivo real?

El saldo nominal (`$3,229,811`) muestra dólares futuros, mientras que el real (`$1,295,371` tras `2.5 %` de inflación) refleja poder adquisitivo actual, equivalente a **`$4,318/mes`** reales bajo la regla del `4 %`.
