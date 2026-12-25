---
title: "Calculadora de Pago Anticipado de Hipoteca"
metaTitle: "Calculadora Pago Anticipado Hipoteca 2026: Ahorro"
description: "Calcula cuánto tiempo e intereses ahorras al amortizar capital extra, pagar quincenalmente, reducir plazo vs. cuota o subrogar tu hipoteca bajo la Ley 5/2019 LCCI."
metaDescription: "Calculadora de pago anticipado de hipoteca 2026: simula pagos extra, quincenal, reducir plazo vs. cuota, límites Ley 5/2019 LCCI, subrogación y CSV."
metaKeywords: "calculadora pago anticipado hipoteca 2026, amortizacion anticipada hipoteca, reducir plazo o cuota, comision amortizacion ley 5/2019 lcci, amortizar o invertir"
faqs:
  - question: "¿Conviene amortizar hipoteca para reducir plazo o para reducir la cuota mensual?"
    answer: "Reducir el plazo manteniendo la misma cuota mensual ahorra siempre muchos más intereses totales porque recorta años enteros de devengo sobre el capital vivo. En una hipoteca de 190.000 € al 3,40 % TIN (24 años pendientes), amortizar 15.000 € en el mes 12 ahorra 9.674,29 € más en intereses reduciendo plazo que reduciendo cuota, aunque reducir cuota baja tu recibo de 965,98 € a 887,57 € (+78,41 €/mes de liquidez)."
  - question: "¿Sigue vigente en 2026 la exención del 0 % de comisión en hipotecas variables en España?"
    answer: "No. La suspensión temporal aprobada por el Real Decreto-ley 19/2022 y prorrogada por el Real Decreto-ley 8/2023 expiró definitivamente el 31 de diciembre de 2024. Desde 2025 y durante todo 2026 vuelven a aplicarse los topes ordinarios de la Ley 5/2019 (LCCI), siempre que figuren en escritura y exista pérdida financiera real para el banco."
  - question: "¿Cuáles son las comisiones máximas por amortización anticipada en España según la Ley 5/2019 LCCI?"
    answer: "Para hipotecas firmadas desde junio de 2019, el tope legal en tipo fijo es del 2 % del capital amortizado los primeros 10 años y del 1,5 % a partir del año 11. En tipo variable el banco elige una sola opción en escritura: máximo 0,25 % durante los 3 primeros años o 0,15 % durante los 5 primeros años, y 0 % después. En todos los casos el cobro no puede superar la pérdida financiera acreditada de la entidad."
  - question: "¿Cómo funciona el esquema de pagos quincenales reales frente a la 13.ª cuota anual?"
    answer: "Con pagos quincenales reales abonas la mitad de tu cuota cada 14 días (26 medios pagos al año = 13 cuotas completas). Al reducir el principal a mitad de cada mes ahorras ligeramente más intereses que esperando a entregar una cuota extra al cierre del año. Si tu banco español solo admite domiciliación mensual, añadir un doceavo de la cuota cada mes reproduce casi idéntico efecto."
  - question: "¿Cuándo compensa invertir el dinero en lugar de amortizar anticipadamente la hipoteca?"
    answer: "Cada euro amortizado ofrece una rentabilidad garantizada y libre de impuestos igual al TIN de tu hipoteca. Para igualar un 3,40 % TIN con un producto gravado al 21 % en la base del ahorro del IRPF, la inversión necesita rendir al menos un 4,30 % bruto anual (3,40 % dividido entre 0,79). Si tu hipoteca fija antigua está al 1,5 % o 2 %, invertir en renta fija o fondos indexados suele superar claramente el ahorro hipotecario."
  - question: "¿En qué años de la hipoteca ahorra más intereses una amortización parcial?"
    answer: "Durante el primer tercio de la vida del préstamo bajo el sistema de amortización francés, cuando el capital vivo es mayor y los intereses concentran el grueso de cada recibo. Un abono de 15.000 € en el primer año evita más de dos décadas de intereses compuestos sobre ese capital."
  - question: "¿Cuándo conviene subrogar o refinanciar en lugar de hacer abonos extra?"
    answer: "La subrogación o refinanciación vence cuando consigues una rebaja sustancial del TIN y superas el punto de equilibrio donde recuperas los gastos de tasación y la eventual comisión de cancelación. Compara siempre el ahorro neto de refinanciar no solo contra el plan base, sino también contra tu plan de abonos extraordinarios sin costes de cierre."
  - question: "¿Qué normativa de amortización anticipada se aplica en Alemania, Francia o EE. UU.?"
    answer: "En Alemania el estándar permite un 5 % anual sin comisión (Sondertilgung) y cancelación gratuita a los 10 años según el § 489 Abs. 1 Nr. 2 BGB. En Francia el Art. R313-25 limita la penalización IRA al menor valor entre 6 meses de intereses o el 3 % del capital pendiente. En EE. UU. las hipotecas estándar (Conforming, FHA y VA) prohíben legalmente las comisiones por amortización anticipada."
---

En una hipoteca bajo el sistema francés a 20 o 30 años, los intereses de la primera década absorben gran parte de cada recibo. Sin embargo, cada euro adelantado al capital reduce desde la cuota siguiente la base sobre la que se devengan intereses compuestos, acortando años del calendario sin necesidad de cambiar de banco.

Esta **Calculadora de Pago Anticipado de Hipoteca 2026** integra cuatro análisis esenciales en un motor exacto: **Pagos Extra y Plan Quincenal**, **Reducir Plazo vs. Reducir Cuota**, **Amortizar vs. Invertir a Igual Flujo de Caja** y **Subrogación vs. Pagos Extra**, actualizados a la normativa **Ley 5/2019 (LCCI)** vigente en 2026 tras la expiración del Real Decreto-ley 19/2022.

## Fórmulas de Amortización Acelerada y Umbral Fiscal

Para un capital pendiente `P`, tipo mensual `r = TIN / 12`, cuota ordinaria `C` y aportación mensual extra `E`, el plazo acortado `n_nuevo` y la rentabilidad bruta umbral `r_umbral` para igualar el ahorro hipotecario tras tributar al tipo del ahorro `t_ahorro` son:

$$C = P \cdot \frac{r(1 + r)^n}{(1 + r)^n - 1}, \qquad n_{\text{nuevo}} = \frac{-\ln\!\left(1 - \frac{P \cdot r}{C + E}\right)}{\ln(1 + r)}, \qquad r_{\text{umbral}} = \frac{\text{TIN} \cdot (1 - \tau_{\text{ded}})}{1 - t_{\text{ahorro}}}$$

Donde:
* **P**: saldo vivo pendiente de amortizar en el momento de la simulación.
* **C y E**: cuota mensual ordinaria y abono adicional mensual dirigido al principal.
* **n_nuevo**: número exacto de cuotas necesarias para cancelar la hipoteca a cero.
* **r_umbral**: rentabilidad bruta anual que necesita una inversión sujeta a impuestos (`t_ahorro = 19 %–28 %` en la base del ahorro del IRPF) para batir el ahorro garantizado y libre de impuestos de cancelar deuda (`tau_ded = 0` salvo deducción vigente o vivienda alquilada).

## Normativa Española 2026: Fin de la Exención Variable y Topes LCCI

La moratoria temporal que dejó al `0 %` las comisiones de amortización en hipotecas variables (Real Decreto-ley 19/2022 y prórroga del Real Decreto-ley 8/2023) **expiró el 31 de diciembre de 2024**. En **2026** rigen de nuevo los límites máximos legales de la **Ley 5/2019 (LCCI)**, exigibles **únicamente** si figuran en la escritura y sin superar jamás la pérdida financiera efectiva demostrada por la entidad:

* **Hipoteca a tipo fijo:** máximo **`2,00 %`** durante los primeros `10` años y **`1,50 %`** a partir del año `11`.
* **Hipoteca a tipo variable:** máximo **`0,25 %`** durante los primeros `3` años o **`0,15 %`** durante los primeros `5` años (una sola modalidad en escritura), y **`0 %`** transcurrido ese plazo.
* **Conversión de variable a fijo (novación o subrogación):** máximo **`0,05 %`** durante los `3` primeros años y **`0 %`** a partir del cuarto año.

## Ejemplo Práctico 2026: `190.000 €` al `3,40 %` TIN (`24` Años Restantes)

Partimos de una hipoteca fija original de **`220.000 €`** contratada hace `3` años (`13,6 %` ya amortizado), con **`190.000 €`** pendientes al **`3,40 %` TIN** y **`24` años (`288` cuotas)** restantes. La cuota ordinaria es **`965,98 €/mes`** y los intereses estándar pendientes suman **`88.202,16 €`**.

| Estrategia de Amortización (2026) | Esfuerzo Mensual / Extra | Nuevo Plazo | Tiempo Ahorrado | Intereses Totales | Ahorro Neto (Tras Tope LCCI) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Plan estándar sin abonos extra** | `965,98 €/mes` | `24a 0m` (`288` cuotas) | `0m` | `88.202,16 €` | `0,00 €` |
| **Pago puntual `15.000 €` mes 12 (Reducir Cuota)** | Baja a `887,57 €/mes` (`-78,41 €`) | `24a 0m` (`288` cuotas) | `0m` | `81.560,24 €` | `6.341,92 €` *(tras tope `300 €`)* |
| **Pago puntual `15.000 €` mes 12 (Reducir Plazo)** | Mantiene `965,98 €/mes` | `21a 4m` (`256` cuotas) | `2a 8m` | `71.885,96 €` | **`16.016,20 €`** |
| **Combinado (`+200 €/mes`, `+2.500 €/año`, `15.000 €` M12)** | `1.165,98 €/mes` + anual/puntual | `13a 4m` (`160` cuotas) | **`10a 8m`** | `43.803,04 €` | **`42.963,12 €`** *(bruto `44.399,12 €`)* |

Con la misma inyección puntual de `15.000 €` en el mes 12, **reducir plazo ahorra `9.674,29 €` más en intereses** que reducir cuota. Por otro lado, si tu objetivo es comparar contra invertir los mismos flujos con un impuesto del ahorro del `21 %`, la inversión necesita superar un **`4,30 %` bruto anual** (`3,40 % / 0,79`) en productos con tributación anual para igualar la rentabilidad sin riesgo de amortizar.

## Calculadoras Relacionadas de Hipotecas y Patrimonio

Complementa tu simulación con nuestra [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas), compara plazos cerrados en la [Calculadora de Hipoteca a 15 Años](/es/calculadoras/calculadora-de-hipoteca-a-15-anos) y la [Calculadora de Hipoteca a 30 Años](/es/calculadoras/calculadora-de-hipoteca-a-30-anos), o revisa cada recibo en la [Calculadora de Amortización de Hipoteca](/es/calculadoras/calculadora-amortizacion-hipoteca) y la [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion).

Para evaluar cambios de banco o nuevas compras, consulta la [Calculadora de Refinanciamiento Hipotecario](/es/calculadoras/calculadora-de-refinanciamiento-hipotecario), la [Calculadora de Pago Inicial](/es/calculadoras/calculadora-pago-inicial), la [Calculadora de Asequibilidad de Vivienda](/es/calculadoras/calculadora-asequibilidad-vivienda), la [Calculadora Alquilar vs. Comprar](/es/calculadoras/calculadora-alquilar-vs-comprar), la [Calculadora HELOC](/es/calculadoras/calculadora-heloc), la [Calculadora de Préstamo FHA](/es/calculadoras/calculadora-prestamo-fha), la [Calculadora de Hipotecas VA](/es/calculadoras/calculadora-de-hipotecas-va) y la [Calculadora de Hipotecas Jumbo](/es/calculadoras/calculadora-de-hipotecas-jumbo).

Antes de adelantar liquidez a la hipoteca, liquida deudas más caras con la [Calculadora de Pago de Tarjetas de Crédito](/es/calculadoras/pago-tarjetas-de-credito), la [Calculadora de Consolidación de Deuda](/es/calculadoras/calculadora-de-consolidacion-de-deuda), la [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos), la [Calculadora de TAE](/es/calculadoras/calculadora-tae) y la [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes). Luego contrasta el coste de oportunidad en la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), la [Calculadora de Rendimiento S&P 500](/es/calculadoras/calculadora-de-rendimiento-sp500), la [Calculadora 401(k)](/es/calculadoras/calculadora-401k) y la [Calculadora Roth IRA](/es/calculadoras/calculadora-roth-ira).

## Preguntas Frecuentes

### ¿Conviene amortizar hipoteca para reducir plazo o para reducir la cuota mensual?
Reducir el plazo manteniendo la misma cuota mensual ahorra siempre muchos más intereses totales porque recorta años enteros de devengo sobre el capital vivo. En una hipoteca de `190.000 €` al `3,40 %` TIN (`24` años pendientes), amortizar `15.000 €` en el mes `12` ahorra `9.674,29 €` más en intereses reduciendo plazo que reduciendo cuota, aunque reducir cuota baja tu recibo de `965,98 €` a `887,57 €` (`+78,41 €/mes` de liquidez).

### ¿Sigue vigente en 2026 la exención del 0 % de comisión en hipotecas variables en España?
No. La suspensión temporal aprobada por el Real Decreto-ley 19/2022 y prorrogada por el Real Decreto-ley 8/2023 expiró definitivamente el `31` de diciembre de `2024`. Desde `2025` y durante todo `2026` vuelven a aplicarse los topes ordinarios de la Ley 5/2019 (LCCI), siempre que figuren en escritura y exista pérdida financiera real para el banco.

### ¿Cuáles son las comisiones máximas por amortización anticipada en España según la Ley 5/2019 LCCI?
Para hipotecas firmadas desde junio de `2019`, el tope legal en tipo fijo es del `2 %` del capital amortizado los primeros `10` años y del `1,5 %` a partir del año `11`. En tipo variable el banco elige una sola opción en escritura: máximo `0,25 %` durante los `3` primeros años o `0,15 %` durante los `5` primeros años, y `0 %` después. En todos los casos el cobro no puede superar la pérdida financiera acreditada de la entidad.

### ¿Cómo funciona el esquema de pagos quincenales reales frente a la 13.ª cuota anual?
Con pagos quincenales reales abonas la mitad de tu cuota cada `14` días (`26` medios pagos al año = `13` cuotas completas). Al reducir el principal a mitad de cada mes ahorras ligeramente más intereses que esperando a entregar una cuota extra al cierre del año. Si tu banco español solo admite domiciliación mensual, añadir un doceavo de la cuota cada mes reproduce casi idéntico efecto.

### ¿Cuándo compensa invertir el dinero en lugar de amortizar anticipadamente la hipoteca?
Cada euro amortizado ofrece una rentabilidad garantizada y libre de impuestos igual al TIN de tu hipoteca. Para igualar un `3,40 %` TIN con un producto gravado al `21 %` en la base del ahorro del IRPF, la inversión necesita rendir al menos un `4,30 %` bruto anual (`3,40 % / 0,79`). Si tu hipoteca fija antigua está al `1,5 %` o `2 %`, invertir en renta fija o fondos indexados suele superar claramente el ahorro hipotecario.

### ¿En qué años de la hipoteca ahorra más intereses una amortización parcial?
Durante el primer tercio de la vida del préstamo bajo el sistema de amortización francés, cuando el capital vivo es mayor y los intereses concentran el grueso de cada recibo. Un abono de `15.000 €` en el primer año evita más de dos décadas de intereses compuestos sobre ese capital.

### ¿Cuándo conviene subrogar o refinanciar en lugar de hacer abonos extra?
La subrogación o refinanciación vence cuando consigues una rebaja sustancial del TIN y superas el punto de equilibrio donde recuperas los gastos de tasación y la eventual comisión de cancelación. Compara siempre el ahorro neto de refinanciar no solo contra el plan base, sino también contra tu plan de abonos extraordinarios sin costes de cierre.

### ¿Qué normativa de amortización anticipada se aplica en Alemania, Francia o EE. UU.?
En Alemania el estándar permite un `5 %` anual sin comisión (*Sondertilgung*) y cancelación gratuita a los `10` años según el `§ 489 Abs. 1 Nr. 2 BGB`. En Francia el `Art. R313-25` limita la penalización IRA al menor valor entre `6` meses de intereses o el `3 %` del capital pendiente. En EE. UU. las hipotecas estándar (Conforming, FHA y VA) prohíben legalmente las comisiones por amortización anticipada.
