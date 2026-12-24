---
title: "Calculadora de Préstamos Comerciales"
metaTitle: "Préstamos Comerciales 2026 — Cuota, TAE y DSCR"
description: "Calculadora de Préstamos Comerciales 2026: cuota mensual, TAE real tras comisiones de apertura, sistema francés vs. lineal, DSCR bancario, escudo fiscal IS y CSV."
metaDescription: "Calculadora de Préstamos Comerciales 2026: cuota mensual, TAE real tras comisiones de apertura, sistema francés vs. lineal, DSCR bancario, escudo fiscal IS y CSV."
faqs:
  - question: "¿Por qué la TAE de un préstamo empresarial supera al TIN ofertado por el banco?"
    answer: "El Tipo de Interés Nominal (TIN) solo mide el interés sobre el capital pendiente. La Tasa Anual Equivalente (TAE) suma la capitalización mensual más todas las comisiones iniciales obligatorias (apertura, estudio, notaría o aval SGR). Al recibir menos liquidez neta el día cero, la TAE real puede superar al TIN en más de un punto porcentual."
  - question: "¿Qué diferencia hay entre el sistema de amortización francés y el sistema lineal?"
    answer: "En el sistema francés (cuota constante), paga la misma mensualidad toda la vida del préstamo y amortiza más capital hacia el final. En el sistema lineal (cuota de capital constante), devuelve cada mes la misma fracción de principal más intereses decrecientes: las primeras cuotas son mayores, pero ahorra dinero en intereses totales."
  - question: "¿Qué ratio DSCR exigen los bancos para aprobar financiación a pymes?"
    answer: "Los comités de riesgo bancario exigen habitualmente un DSCR (flujo de caja disponible para el servicio de deuda dividido entre cuotas anuales totales) mínimo de 1,20x a 1,35x, asegurando un margen de solvencia del 20 % al 35 % frente a caídas temporales de facturación."
  - question: "¿Cómo afecta un periodo de carencia al coste total del préstamo comercial?"
    answer: "Durante los meses de carencia parcial (frecuentes en líneas ICO o proyectos industriales), la empresa abona solo intereses sin reducir capital. Esto alivia la tesorería inicial, pero eleva las cuotas amortizables posteriores y aumenta los intereses totales acumulados."
  - question: "¿Son deducibles los intereses y comisiones en el Impuesto sobre Sociedades?"
    answer: "Sí. Los intereses devengados y las comisiones bancarias de apertura son gastos financieros deducibles en el Impuesto sobre Sociedades (sujetos al límite general del 30 % del beneficio operativo). Con un IS del 25 %, el Estado asume una cuarta parte del coste financiero real. La devolución del principal nunca es gasto deducible."
  - question: "¿Cómo convierto un factor multiplicador (MCA) en una TAE real comparable?"
    answer: "Un adelanto de caja con factor 1,28 a 12 meses y 2 % de comisión con cobros diarios (252 días laborables) obliga a devolver 128.000 € tras recibir 98.000 € netos. Al amortizar capital a diario, su coste efectivo real alcanza el 55,84 % APR (74,68 % TAE anual), muy por encima de un préstamo bancario."
  - question: "¿Cuándo conviene elegir póliza de crédito o leasing en lugar de préstamo comercial?"
    answer: "Use préstamo comercial a plazo para activos fijos o expansión que requieran todo el capital desde el inicio; elija póliza de crédito para tensiones estacionales de circulante (solo paga por lo dispuesto) y leasing financiero para flotas o maquinaria con opción de compra y ventajas fiscales."
  - question: "¿Existen comisiones por amortización anticipada en préstamos para empresas?"
    answer: "Sí. A diferencia de los préstamos personales al consumo, los contratos mercantiles a tipo fijo suelen incorporar compensaciones por riesgo de tipo de interés (breakage cost) de entre el 1 % y el 3 % sobre el capital amortizado anticipadamente. Conviene negociar su exención antes de firmar."
---

Estructurar la financiación ajena de una pyme exige mirar mucho más allá de la cuota mensual anunciada. Antes de firmar un **préstamo comercial**, la dirección financiera debe comprobar la **TAE real tras comisiones**, confirmar que la tesorería supera el filtro bancario **DSCR (`1,25x`)**, calcular el **ahorro fiscal del Impuesto sobre Sociedades** y comparar ofertas bancarias frente a alternativas de corto plazo.

Esta **Calculadora de Préstamos Comerciales 2026** integra tres módulos profesionales en un mismo entorno: el **Modo 1** simula préstamos empresariales bajo **sistema francés o lineal**, comisiones de apertura y notaría descontadas o financiadas, carencia de intereses, amortización anticipada mensual, ahorro fiscal IS y exportación CSV; el **Modo 2** evalúa la solvencia **DSCR** y el importe máximo financiable; y el **Modo 3** compara ofertas bancarias frente a adelantos por **factor multiplicador (MCA)** revelando su TAE oculta.

## Fórmulas esenciales: cuota francesa, DSCR y coste neto tras impuestos

La matemática de un crédito mercantil, su cobertura de deuda bancaria y su coste financiero neto después de impuestos responden a tres ecuaciones fundamentales:

$$C = P \cdot \frac{r(1 + r)^n}{(1 + r)^n - 1} \qquad\Big|\qquad \text{DSCR} = \frac{\text{CFADS}}{\text{Servicio Anual de Deuda}} \qquad\Big|\qquad r_{\text{neto}} = \text{TIN} \cdot (1 - \tau_{\text{IS}})$$

- **Cuota constante (`C`) vs. sistema lineal:** Con nominal `P`, tasa mensual `r = TIN ÷ 12` y `n` cuotas amortizables, el sistema francés mantiene `C` fija; el sistema lineal amortiza `P ÷ n` cada mes con cuotas decrecientes.
- **TAE efectiva tras comisiones:** Si la entidad descuenta la comisión de apertura y los gastos de póliza al inicio (`P_neto = P − Comisiones`), la calculadora resuelve la TIR exacta de los flujos para obtener tanto el APR nominal como la **TAE efectiva anual** (verifique préstamos genéricos también en nuestra [Calculadora de TAE](/es/calculadoras/calculadora-tae)).
- **Flujo disponible (`CFADS`) y DSCR:** `EBITDA − Impuestos en efectivo − CAPEX de mantenimiento` dividido entre el servicio total anual de deuda (actual + nuevo préstamo). Un `DSCR ≥ 1,25x` refleja solvencia holgada.
- **Escudo fiscal del IS:** Intereses y comisiones deducibles reducen la factura fiscal en `Tipo IS × Coste Financiero Total`; combine este análisis con la amortización contable del activo en nuestra [Calculadora de Depreciación](/es/calculadoras/calculadora-depreciacion).

## Ejemplo práctico paso a paso: préstamo pyme de `120.000 €`

Suponga que una pyme logística contrata un préstamo comercial de **`120.000 €`** al **`6,60 %` TIN** fijo a **`5` años** (`60` meses), con **`1,50 %`** de comisión de apertura (`1.800 €`) más **`600 €`** de intervención notarial descontados en origen (`2.400 €` en gastos iniciales) y un Impuesto sobre Sociedades del **`25 %`**:

### Modo 1: Cuota mensual, TAE real y ahorro fiscal

1. **Liquidez neta recibida en cuenta:** `120.000 € − 2.400 € =` **`117.600,00 €`**.
2. **Cuota mensual constante (sistema francés):** **`2.353,56 €/mes`** (`28.242,75 €/año`).
3. **Desglose del Mes 1:** intereses de `660,00 €` (`120.000 × 0,0055`), amortización de capital de `1.693,56 €` y saldo vivo tras el primer pago de `118.306,44 €`.
4. **Total pagado y coste financiero bruto:** `141.213,76 €` en 60 cuotas (`21.213,76 €` en intereses + `2.400,00 €` en comisiones = **`23.613,76 €`** de coste financiero total).
5. **TAE real vs. TIN nominal:** Las comisiones iniciales elevan el coste desde el `6,60 %` TIN hasta un APR real del **`7,45 %`** y una **TAE efectiva anual del `7,71 %`**.
6. **Escudo fiscal del IS (`25 %`):** La deducción fiscal ahorra **`5.903,44 €`**, reduciendo el coste neto real tras impuestos a **`17.710,32 €`** (`4,95 %` TIN neto tras impuestos).

### Modo 2: Comprobación bancaria de DSCR (`1,25x`)

Si la pyme genera `60.000 €` de EBITDA anual, destina `12.000 €` a impuestos y mantenimiento (`CFADS = 48.000 €`) y paga `8.000 €/año` de deuda previa:

- **Servicio anual total de deuda:** `8.000,00 €` actual + `28.242,75 €` nuevo préstamo = **`36.242,75 €`**.
- **Ratio DSCR:** `48.000 ÷ 36.242,75 =` **`1,32x`** (**Financiable**, por encima del umbral bancario de `1,25x`, con `11.757 €` de colchón anual).
- **Préstamo máximo viable al `1,25x`:** Hasta **`129.165,88 €`** en esas mismas condiciones de tipo y plazo.

### Modo 3: Comparativa frente a financiación alternativa por factor (`1,28x`)

Compare un crédito bancario de `100.000 €` a `12` meses (`9,50 %` TIN, `2 %` apertura) frente a un adelanto alternativo con factor `1,28x`, `2 %` de comisión y `252` cobros diarios laborables:

| Indicador Financiero | Oferta A: Banco (`9,50 %`) | Oferta B: Factor MCA (`1,28x`) | Diferencia (`B − A`) |
| :--- | :---: | :---: | :---: |
| Liquidez neta inicial (`2 %` com.) | `98.000,00 €` | `98.000,00 €` | `0,00 €` |
| Pago contractual | `8.768,35 € / mes` | `507,94 € / día laborable` | Drenaje diario |
| Total reembolsado | `105.220,21 €` | `128.000,00 €` | `+22.779,79 €` |
| Coste financiero total | `7.220,21 €` | `30.000,00 €` | **`+22.779,79 €`** |
| **APR equivalente anual** | **`13,33 %`** | **`55,84 %`** | **`+42,51 pts`** |
| **TAE efectiva anual** | `14,18 %` | **`74,68 %`** | `+60,50 pts` |

## Comparativa de productos de financiación empresarial en 2026

| Producto Financiero | Plazo Habitual | Coste Habitual (TAE) | Garantía y Uso Recomendado |
| :--- | :---: | :---: | :--- |
| **Préstamo Comercial / ICO** | `3 – 10 años` | `5,0 % – 9,5 %` | Maquinaria, reformas, expansión (aval SGR/ICO) |
| **Póliza de Crédito** | `12 meses` renovable | `6,5 % – 11,0 %` | Circulante, nóminas y desfases de tesorería |
| **Leasing Financiero** | `3 – 8 años` | `5,5 % – 9,5 %` | Flotas y bienes de equipo (ver [Leasing](/es/calculadoras/calculadora-de-arrendamiento)) |
| **Financiación FinTech / Factor** | `6 – 24 meses` | `18,0 % – 80,0 %+` | Liquidez rápida de corto plazo; alto coste real |

## Tres errores críticos al negociar préstamos para empresas

1. **Desajustar plazo del préstamo y vida útil del activo:** Financiar ordenadores o furgonetas a 7 años deja cuotas vivas cuando el bien ya requiere reposición.
2. **Negociar solo el TIN olvidando comisiones y productos vinculados:** Seguros de vida obligatorios, comisiones de apertura del `2 %` o avales SGR pueden disparar la TAE real muy por encima de la oferta rival.
3. **Endeudarse sin validar la TIR del proyecto:** La deuda solo crea valor si la rentabilidad operativa del proyecto supera el coste neto tras impuestos. Compruebe siempre el retorno con nuestra [Calculadora de TIR](/es/calculadoras/calculadora-tir) y la [Calculadora de ROI](/es/calculadoras/calculadora-de-roi).

## Calculadoras financieras y empresariales relacionadas

Complete su planificación de tesorería y endeudamiento con nuestras herramientas verificadas:

- **Préstamos, Cuotas y Amortización:** [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos), [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion), [Calculadora de TAE](/es/calculadoras/calculadora-tae), [Préstamos Personales](/es/calculadoras/calculadora-prestamos-personales), [Calculadora de Pagos](/es/calculadoras/calculadora-de-pagos), [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes), [Calculadora de Interés](/es/calculadoras/calculadora-de-interes) y [Consolidación de Deuda](/es/calculadoras/calculadora-de-consolidacion-de-deuda).
- **Finanzas Corporativas, Márgenes e Impuestos:** [Calculadora Financiera](/es/calculadoras/calculadora-financiera), [Calculadora de TIR](/es/calculadoras/calculadora-tir), [Calculadora de ROI](/es/calculadoras/calculadora-de-roi), [Calculadora de Margen](/es/calculadoras/calculadora-de-margen), [Calculadora de IVA](/es/calculadoras/calculadora-iva), [Calculadora de Depreciación](/es/calculadoras/calculadora-depreciacion), [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto) y [Calculadora de Salario](/es/calculadoras/calculadora-de-salario).
- **Inmuebles Comerciales, Flotas y Capital:** [Calculadora de Cap Rate](/es/calculadoras/calculadora-de-cap-rate), [Calculadora de Arrendamiento (Leasing)](/es/calculadoras/calculadora-de-arrendamiento), [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas), [Préstamo de Auto](/es/calculadoras/calculadora-prestamo-auto), [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones) y [Calculadora de Valor Futuro](/es/calculadoras/calculadora-valor-futuro).
