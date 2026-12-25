---
title: "Calculadora Roth IRA"
description: "Proyecta tu jubilación libre de impuestos con los límites oficiales IRS 2026, compara Roth vs. IRA Tradicional vs. bróker gravado y verifica las franjas MAGI y Backdoor."
metaTitle: "Calculadora Roth IRA 2026 — Crecimiento y MAGI"
metaDescription: "Calculadora Roth IRA 2026: límites oficiales IRS de 7.500 USD y 8.600 USD (+50 años), valor real, Roth vs. Tradicional vs. bróker gravado, MAGI y CSV."
faqs:
  - question: "¿Cuáles son los límites oficiales de aportación al Roth IRA en 2026 según el IRS?"
    answer: "Según el IRS Notice 2025-67 para el año fiscal 2026, el límite anual base subió a `$7,500` USD para menores de 50 años. A partir de los 50 años se añade un complemento catch-up de `$1,100` USD, elevando el máximo anual a `$8,600` USD."
  - question: "¿Cuáles son los límites de ingresos MAGI para aportar directamente en 2026?"
    answer: "En 2026 la aportación directa se reduce progresivamente entre `$153,000` y `$168,000` USD para solteros o cabezas de familia, entre `$242,000` y `$252,000` USD para matrimonios en declaración conjunta y entre `$0` y `$10,000` USD en declaración separada conviviendo."
  - question: "¿Cuántos impuestos ahorra un Roth IRA frente a una cuenta de bróker gravada?"
    answer: "Empezando a los 30 años con `$10,000`, aportando `$7,500` al año más el extra de `$1,100` desde los 50 al 8,0 % anual, acumulas `$1,628,322` libres de impuestos a los 65 años frente a `$1,295,177` netos en bróker gravado (15 % plusvalías + 0,40 % arrastre): un ahorro fiscal de `$333,145`."
  - question: "¿Cuándo supera el Roth IRA a un IRA Tradicional con el mismo esfuerzo neto?"
    answer: "Incluso reinvirtiendo el 100 % de la deducción fiscal del IRA Tradicional en un fondo paralelo gravado, ese fondo paga impuestos sobre plusvalías. Con un tipo del 22 % hoy y 24 % al jubilarse, el Roth gana por `$105,858` (tipo fiscal de equilibrio del 17,5 %)."
  - question: "¿Cómo calcula el IRS la aportación parcial dentro de la franja MAGI 2026?"
    answer: "Bajo la Publicación 590-A del IRS, se multiplica el tope anual por la fracción restante de la franja, se redondea hacia arriba al múltiplo de `$10` y se aplica un mínimo legal de `$200`. Un soltero de 35 años con `$160,000` de MAGI puede aportar exactamente `$4,000` directamente."
  - question: "¿Qué es un Backdoor Roth IRA y cuándo afecta la regla Pro-Rata?"
    answer: "Quienes superan el límite MAGI realizan una aportación no deducible a un IRA Tradicional y la convierten enseguida a Roth (Formulario 8606). Con `$0` en cuentas IRA pre-impuestos la conversión es ~100 % libre de impuestos; si ya tienes `$50,000` previos, el 92,1 % de una conversión de `$4,300` tributa por la regla Pro-Rata."
  - question: "¿Cuáles son las reglas de los 59½ años y los 5 años para retirar sin impuestos?"
    answer: "Tus aportaciones originales pueden retirarse en cualquier momento sin impuestos ni multas. Para retirar las ganancias 100 % libres de impuestos debes cumplir al menos 59½ años y haber mantenido una cuenta Roth abierta durante 5 años fiscales."
  - question: "¿Tiene el Roth IRA distribuciones mínimas obligatorias (RMD)?"
    answer: "No. A diferencia de los IRA Tradicionales o 401(k) previos a impuestos, el titular original de un Roth IRA nunca está obligado a retirar RMD en vida, permitiendo acumular patrimonio exento para herederos."
---

El **Roth IRA (Individual Retirement Account)** es la cuenta de jubilación con mayor eficiencia fiscal en Estados Unidos y una referencia matemática clave para inversores internacionales que comparan la tributación anticipada frente a cuentas gravadas. Con el **IRS Notice 2025-67**, los límites del año fiscal **2026** ascendieron a **`$7,500`** anuales (**`$8,600`** a partir de los 50 años), ampliando el capital capaz de componer al 100 % libre de impuestos.

Nuestra **Calculadora Roth IRA 2026** integra tres motores precisos: crecimiento mensual compuesto con incremento automático catch-up a los 50 años, comparativa a igual presupuesto neto (**Roth IRA vs. IRA Tradicional con fondo fiscal reinvertido vs. bróker gravado**) y verificador exacto de **elegibilidad MAGI 2026 y regla Pro-Rata Backdoor**. Planifica tu estrategia global junto a nuestra [Calculadora 401(k)](/es/calculadoras/calculadora-401k) y la [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion).

## Fórmula de Capitalización Exenta y Tipo de Equilibrio Fiscal

Para comparar con rigor un Roth IRA frente a un IRA Tradicional (cuyo saldo bruto tributa al tipo marginal en jubilación `t_ret`) bajo el mismo sacrificio neto, sumamos al IRA Tradicional el valor neto tras impuestos de reinvertir cada deducción anual (`S_fondo,neto`):

$$
VF_{\text{Roth}} = P_0 \left(1 + \frac{r}{12}\right)^{12n} + \sum_{k=1}^{12n} c_k \left(1 + \frac{r}{12}\right)^{12n - k}, \qquad t_{\text{eq}} = 1 - \frac{VF_{\text{Roth}} - S_{\text{fondo,neto}}}{VF_{\text{Trad,bruto}}}
$$

- **Salto Automático a los 50 Años (`c_k`):** Bajo **IRS Notice 2025-67 (2026)**, al cumplir 50 años tu tope anual suma **`+$1,100`** adicionales (de **`$7,500`** a **`$8,600`**).
- **Arrastre Fiscal en Bróker Gravado:** Una cuenta ordinaria soporta retención anual sobre dividendos (`0,35 %–0,45 %`) más el impuesto sobre plusvalías al reembolsar (`15 %` en EE. UU., `19 %–28 %` en la Base del Ahorro en España o `30 %` en el PFU francés). Explora el efecto puro del interés compuesto en la [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto).
- **Tipo Fiscal de Equilibrio (`t_eq`):** Si tu tipo marginal al jubilarte supera `t_eq`, el Roth IRA vence al IRA Tradicional incluso reinvirtiendo cada céntimo del ahorro fiscal inicial.

## Ejemplo Práctico 2026: Ahorrador de 30 Años al Máximo IRS

Supón un contribuyente soltero de **30 años** (`$125,000` MAGI, `22 %` tipo marginal actual, `24 %` en jubilación) con **`$10,000`** iniciales que aporta **`$7,500`** al año con el catch-up automático de **`$8,600`** desde los 50 años hasta los **65 años** (`35` años) al **`8,0 %`** nominal (`2,5 %` inflación):

1. **Aportaciones Totales y Extra Catch-Up:** Desembolsas **`$289,000`** acumulados (`$10,000` iniciales + `$262,500` base + **`$16,500`** en 15 años de catch-up).
2. **Patrimonio Roth Exento:** A los 65 años alcanzas **`$1,628,322`** nominales (**`$686,128`** en poder adquisitivo actual), de los cuales **`$1,339,322`** (**`82,3 %`**) son ganancias 100 % libres de impuestos (contrasta rentabilidades históricas en la [Calculadora de Rendimiento S&P 500](/es/calculadoras/calculadora-de-rendimiento-sp500)).
3. **Renta Segura del 4 % Libre de Impuestos:** Equivalente a **`$5,428`/mes** nominales (**`$2,287`/mes** reales) sin retenciones ni RMD obligatorios (simula RMD en cuentas tradicionales con la [Calculadora RMD](/es/calculadoras/calculadora-rmd)).
4. **Ahorro Fiscal vs. Bróker Gravado:** El mismo plan en bróker ordinario (`15 %` plusvalías + `0,40 %` arrastre) termina en **`$1,295,177`** netos: el Roth IRA te ahorra **`$333,145`** en impuestos.
5. **Roth vs. IRA Tradicional (`22 %` → `24 %`):** Incluso invirtiendo la deducción fiscal anual (`$284,939` netos), el IRA Tradicional combinado queda en **`$1,522,464`** (`$1,237,525` sin fondo paralelo). El Roth IRA lidera por **`+$105,858`** (`t_eq = 17,5 %`).

## Tabla Comparativa de Escenarios y Límites MAGI 2026

| Perfil (2026) | Plazo / Retorno | Aporte Anual | Roth Proyectado (Nom. / Real) | Bróker Neto | Impuesto Ahorrado | Tipo Eq. Jub. |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **EE. UU. 30 Años (`$10k`)** | 35 años / 8,0 % | `$7,500` → `$8,600` | `$1,628,322` / `$686,128` | `$1,295,177` | **`$333,145`** | 17,5 % |
| **EE. UU. 50+ (`$120k`)** | 17 años / 7,5 % | `$8,600` | `$721,810` / `$474,370` | `$619,803` | **`$102,007`** | 20,6 % |
| **Ref. Europa 32 Años (`12k €`)** | 33 años / 7,5 % | `7 500 €` → `8 600 €` | `1 250 893 €` / `610 015 €` | `871 738 €` | **`379 154 €`** | 20,9 % |
| **Ref. ETF DE 35 Años (`15k €`)** | 30 años / 7,5 % | `7 500 €` → `8 600 €` | `1 013 828 €` / `527 761 €` | `815 614 €` | **`198 215 €`** | 28,2 % |

**Franjas MAGI Oficiales IRS 2026:** Soltero / Cabeza de Familia **`$153,000 – $168,000`** (con `$160,000` a los 35 años → `$4,000` directos + `$3,500` Backdoor); Casados Conjunta **`$242,000 – $252,000`** (con `$245,000` a los 50 años → `$6,020` directos + `$2,580` Backdoor); Casados Separada **`$0 – $10,000`**.

## Regla Pro-Rata, Residencia Fiscal y Aviso Legal

- **Cuidado con la Regla Pro-Rata en Backdoor Roth:** Si mantienes **`$50,000`** en un IRA Tradicional/SEP/SIMPLE antes de convertir **`$4,300`** no deducibles, el **`92,1 %`** (`$3,959`) tributa ese mismo año (`$950` de impuesto al `24 %`). Traspasar saldos previos a un 401(k) empresarial antes del 31 de diciembre elimina el impuesto Pro-Rata.
- **Residentes Fiscales Fuera de EE. UU.:** Si resides en España o Latinoamérica, revisa el convenio de doble imposición vigente antes de retirar fondos de un Roth IRA, ya que la exención estadounidense no siempre es reconocida localmente. Modela tu carga fiscal en la [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos) y la [Calculadora de Impuesto de Matrimonio](/es/calculadoras/calculadora-impuesto-matrimonio).
- **Aviso:** Esta herramienta ofrece simulaciones educativas basadas en IRS Notice 2025-67 y no constituye asesoramiento fiscal ni financiero regulado.

## Preguntas Frecuentes

### ¿Cuáles son los límites oficiales de aportación al Roth IRA en 2026 según el IRS?
Según el IRS Notice 2025-67 para el año fiscal 2026, el límite anual base subió a `$7,500` USD para menores de 50 años. A partir de los 50 años se añade un complemento catch-up de `$1,100` USD, elevando el máximo anual a `$8,600` USD.

### ¿Cuáles son los límites de ingresos MAGI para aportar directamente en 2026?
En 2026 la aportación directa se reduce progresivamente entre `$153,000` y `$168,000` USD para solteros o cabezas de familia, entre `$242,000` y `$252,000` USD para matrimonios en declaración conjunta y entre `$0` y `$10,000` USD en declaración separada conviviendo.

### ¿Cuántos impuestos ahorra un Roth IRA frente a una cuenta de bróker gravada?
Empezando a los 30 años con `$10,000`, aportando `$7,500` al año más el extra de `$1,100` desde los 50 al 8,0 % anual, acumulas `$1,628,322` libres de impuestos a los 65 años frente a `$1,295,177` netos en bróker gravado (15 % plusvalías + 0,40 % arrastre): un ahorro fiscal de `$333,145`.

### ¿Cuándo supera el Roth IRA a un IRA Tradicional con el mismo esfuerzo neto?
Incluso reinvirtiendo el 100 % de la deducción fiscal del IRA Tradicional en un fondo paralelo gravado, ese fondo paga impuestos sobre plusvalías. Con un tipo del 22 % hoy y 24 % al jubilarse, el Roth gana por `$105,858` (tipo fiscal de equilibrio del 17,5 %).

### ¿Cómo calcula el IRS la aportación parcial dentro de la franja MAGI 2026?
Bajo la Publicación 590-A del IRS, se multiplica el tope anual por la fracción restante de la franja, se redondea hacia arriba al múltiplo de `$10` y se aplica un mínimo legal de `$200`. Un soltero de 35 años con `$160,000` de MAGI puede aportar exactamente `$4,000` directamente.

### ¿Qué es un Backdoor Roth IRA y cuándo afecta la regla Pro-Rata?
Quienes superan el límite MAGI realizan una aportación no deducible a un IRA Tradicional y la convierten enseguida a Roth (Formulario 8606). Con `$0` en cuentas IRA pre-impuestos la conversión es ~100 % libre de impuestos; si ya tienes `$50,000` previos, el 92,1 % de una conversión de `$4,300` tributa por la regla Pro-Rata.

### ¿Cuáles son las reglas de los 59½ años y los 5 años para retirar sin impuestos?
Tus aportaciones originales pueden retirarse en cualquier momento sin impuestos ni multas. Para retirar las ganancias 100 % libres de impuestos debes cumplir al menos 59½ años y haber mantenido una cuenta Roth abierta durante 5 años fiscales.

### ¿Tiene el Roth IRA distribuciones mínimas obligatorias (RMD)?
No. A diferencia de los IRA Tradicionales o 401(k) previos a impuestos, el titular original de un Roth IRA nunca está obligado a retirar RMD en vida, permitiendo acumular patrimonio exento para herederos.

## Calculadoras Relacionadas de Jubilación, Inversión e Impuestos

Completa tu planificación patrimonial y fiscal con nuestras herramientas especializadas:

- **Jubilación y Rentas:** [Calculadora de Jubilación](/es/calculadoras/calculadora-de-jubilacion), [Calculadora 401(k)](/es/calculadoras/calculadora-401k), [Calculadora RMD](/es/calculadoras/calculadora-rmd), [Calculadora de Seguro Social](/es/calculadoras/calculadora-de-seguro-social), [Calculadora de Anualidad](/es/calculadoras/calculadora-anualidad) y [Calculadora de Pagos de Anualidades](/es/calculadoras/calculadora-de-pagos-de-anualidades).
- **Inversión e Interés Compuesto:** [Calculadora de Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), [Calculadora de Rendimiento S&P 500](/es/calculadoras/calculadora-de-rendimiento-sp500), [Calculadora de Reinversión de Dividendos](/es/calculadoras/calculadora-de-reinversion-de-dividendos), [Calculadora de Rendimiento Promedio](/es/calculadoras/calculadora-rendimiento-promedio), [Calculadora de Fondos Mutuos](/es/calculadoras/calculadora-fondos-mutuos) y [Calculadora de Bonos](/es/calculadoras/calculadora-de-bonos).
- **Ahorro, Inflación, Impuestos y Patrimonio:** [Calculadora de Ahorros de Alto Rendimiento](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento), [Calculadora de Certificado de Depósito](/es/calculadoras/calculadora-de-certificado-de-deposito), [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros), [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro), [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion), [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos), [Calculadora de Impuesto de Matrimonio](/es/calculadoras/calculadora-impuesto-matrimonio), [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto) y [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto).
