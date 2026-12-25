---
title: "Calculadora de Impuesto sobre Ventas"
metaTitle: "Calculadora Impuesto Ventas 2026: Sumar y Extraer"
description: "Calcula el impuesto sobre ventas o IVA (21 %, 10 %, 4 % e IGIC 7 %) de forma directa o inversa, separa tipos mixtos en facturas, descuentos previos y tasa efectiva."
metaDescription: "Calculadora de impuesto sobre ventas e IVA 2026: suma o extrae impuestos al instante, tipos 21 %/10 %/4 % e IGIC 7 %, 50 estados EE. UU., ticket mixto y CSV."
metaKeywords: "calculadora impuesto ventas 2026, extraer iva precio bruto, impuesto inverso, tipos iva espana 2026, alimentos basicos 4 por ciento, igic canarias"
faqs:
  - question: "¿Cómo se extrae el IVA o impuesto sobre ventas de un precio bruto (cálculo inverso)?"
    answer: "Divide el importe total pagado entre (1 + el tipo impositivo en decimal) para obtener la base imponible exacta, y resta esa base al total para hallar la cuota de impuesto. Sobre 250,00 € con 21 % de IVA, divide 250,00 entre 1,21: la base neta es 206,61 € y el IVA incluido es 43,39 €."
  - question: "¿Por qué es un error restar directamente el 21 % al precio final con IVA?"
    answer: "Porque el 21 % se calculó sobre la base imponible original, no sobre el total con impuesto incluido. Si restas el 21 % directamente a 250,00 € obtienes 197,50 € en lugar de los 206,61 € reales, cometiendo un desfase contable de 9,11 €."
  - question: "¿Qué tipos de IVA rigen en España en 2026 tras el fin de las rebajas antiinflación?"
    answer: "En 2026 rigen los tres tramos ordinarios: tipo general del 21 % (electrónica, ropa, servicios), tipo reducido del 10 % (hostelería, transporte de viajeros, alimentación general) y tipo superreducido del 4 % para alimentos básicos (pan, leche, huevos, frutas, verduras y legumbres), una vez expirada definitivamente la exención temporal del 0 % a finales de 2024. En Canarias se aplica el IGIC general del 7 %."
  - question: "¿Cómo se calcula un ticket o factura con productos a distintos tipos de IVA?"
    answer: "Cada línea debe tributar por separado según su tramo (21 %, 10 % o 4 %) y sumarse por bloques fiscales. Un ticket de 255,00 € con 180 € al 21 %, 45 € al 10 % y 30 € al 4 % desglosa 218,52 € de base neta y 36,48 € de IVA total (tipo medio efectivo del 16,70 %)."
  - question: "¿Cómo afectan los descuentos comerciales y cupones al cálculo del impuesto?"
    answer: "Un descuento comercial previo en tienda reduce la base imponible antes de aplicar el impuesto, ahorrando tanto en precio como en cuota fiscal. En cambio, un vale o cheque regalo aplicado tras el cierre del ticket se descuenta sobre el total bruto sin reducir el impuesto devengado."
  - question: "¿Cuál es la diferencia entre el Sales Tax de EE. UU. y el IVA europeo?"
    answer: "El Sales Tax estadounidense se cobra una sola vez en la venta final al consumidor y se añade al precio de etiqueta sumando tramos estatal y local (hasta 10,11 % en Luisiana en 2026, o 0 % en Oregón y Delaware). El IVA europeo se repercute en toda la cadena con derecho a deducción y suele mostrarse ya incluido en el PVP."
  - question: "¿Cómo hallar el porcentaje de impuesto aplicado si solo conozco base y total pagado?"
    answer: "Resta la base neta al total pagado, divide el resultado entre la base neta y multiplica por 100. Si una factura marca 100,00 € de base y 121,00 € de total, el tipo efectivo es exactamente el 21,000 %."
  - question: "¿Qué cambio relevante de IVA entró en vigor en Alemania en 2026?"
    answer: "Desde el 1 de enero de 2026, Alemania redujo de forma permanente al 7 % el Umsatzsteuer para toda la comida en restaurantes (tanto consumo en sala como para llevar), mientras que las bebidas mantienen el tipo general del 19 %."
---

Tanto al emitir una factura profesional con **IVA (`21 %`, `10 %`, `4 %`)** o **IGIC canario (`7 %`)**, como al comprar o vender en Estados Unidos con impuestos estatales y locales combinados, distinguir con precisión entre cálculo directo e inverso evita descuadres fiscales y pérdidas de margen.

Esta **Calculadora de Impuesto sobre Ventas 2026** reúne cuatro modos en un motor exacto: **Sumar y Extraer Impuesto** (con desglose estatal/local y descuentos previos vs. cupones), **Ticket Mixto por Tramos Fiscales**, **Buscador de Tipo Efectivo** y **Comparativa Internacional** (incluidos los **50 estados de EE. UU. + DC** con datos 2026).

## Fórmulas de Impuesto Directo, Inverso y Tipo Efectivo

Para una base imponible neta `B`, un tipo impositivo combinado `t = t_estatal + t_local` (en decimal) y un total bruto con impuestos `T_bruto`:

$$T_{\text{bruto}} = B \cdot (1 + t), \qquad B = \frac{T_{\text{bruto}}}{1 + t}, \qquad I = T_{\text{bruto}} - B = \frac{T_{\text{bruto}} \cdot t}{1 + t}, \qquad t_{\text{ef}} = \frac{T_{\text{bruto}} - B}{B}$$

Donde:
* **B**: base imponible neta tras aplicar cualquier descuento comercial en factura.
* **t**: suma del tipo estatal/general y el posible recargo local o municipal.
* **T_bruto / (1 + t)**: fórmula inversa obligatoria; restar `t %` directamente al bruto genera siempre un error por exceso en la cuota fiscal.

## Ejemplos Prácticos 2026: España (`21 % / 10 % / 4 %` IVA) y EE. UU.

Tomando como referencia **`250,00 €`** al tipo general español del **`21 %` IVA** y un ticket mixto de tres tramos:

| Escenario Fiscal (2026) | Base Neta | Desglose de Impuesto | Cuota Total | Total Final |
| :--- | :--- | :--- | :--- | :--- |
| **Sumar IVA (`250,00 €` base al `21 %`)** | `250,00 €` | `21,00 %` IVA general | **`52,50 €`** | **`302,50 €`** |
| **Extraer IVA (`250,00 €` bruto al `21 %`)** | **`206,61 €`** | División `250 ÷ 1,21` | **`43,39 €`** | `250,00 €` *(evita `9,11 €` error)* |
| **Ticket mixto (`180 €` al `21 %`, `45 €` al `10 %`, `30 €` al `4 %`)** | `218,52 €` | `31,24 €` + `4,09 €` + `1,15 €` | **`36,48 €`** | **`255,00 €`** (`16,70 %` medio) |
| **Canarias IGIC (`250,00 €` base al `7 %`)** | `250,00 €` | `7,00 %` IGIC general | **`17,50 €`** | **`267,50 €`** (`35,00 €` menos) |

En **2026**, tras expirar el 31 de diciembre de 2024 las rebajas temporales antiinflación, los alimentos básicos en España tributan al **`4 %`** superreducido, la hostelería y transporte al **`10 %`** y el consumo general al **`21 %`**. En Estados Unidos, **Luisiana** encabeza 2026 con un **`10,11 %`** combinado tras subir su tipo estatal al `5,00 %`, frente al **`0 %`** estatal de Oregón, Delaware, Montana y Nuevo Hampshire.

## Calculadoras Relacionadas de Impuestos, Precios y Comercio

Compara reglas europeas de impuesto al valor añadido en la [Calculadora de IVA](/es/calculadoras/calculadora-iva), verifica tu rentabilidad comercial en la [Calculadora de Margen](/es/calculadoras/calculadora-de-margen) y la [Calculadora de Punto de Equilibrio](/es/calculadoras/calculadora-de-punto-de-equilibrio), y estima pagos de ventas en la [Calculadora de Comisiones](/es/calculadoras/calculadora-de-comisiones).

Planifica tu fiscalidad y presupuesto con la [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos), la [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto), la [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion) y la [Calculadora de Divisas](/es/calculadoras/calculadora-de-divisas).

Al financiar compras o inventario empresarial, evalúa costes en la [Calculadora de Préstamos Comerciales](/es/calculadoras/calculadora-prestamos-comerciales), la [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos), la [Calculadora de Pagos](/es/calculadoras/calculadora-de-pagos), la [Calculadora de TAE](/es/calculadoras/calculadora-tae) y la [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes). Analiza retornos y activos mediante la [Calculadora de ROI](/es/calculadoras/calculadora-de-roi), la [Calculadora de TIR](/es/calculadoras/calculadora-tir), la [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr), la [Calculadora de Depreciación](/es/calculadoras/calculadora-depreciacion) y la [Calculadora Financiera](/es/calculadoras/calculadora-financiera). Completa tu planificación personal con la [Calculadora de Salario](/es/calculadoras/calculadora-de-salario), la [Calculadora de Salario por Hora a Anual](/es/calculadoras/calculadora-de-salario-por-hora-a-anual), la [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros) y la [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto).

## Preguntas Frecuentes

### ¿Cómo se extrae el IVA o impuesto sobre ventas de un precio bruto (cálculo inverso)?
Divide el importe total pagado entre `(1 + el tipo impositivo en decimal)` para obtener la base imponible exacta, y resta esa base al total para hallar la cuota de impuesto. Sobre `250,00 €` con `21 %` de IVA, divide `250,00` entre `1,21`: la base neta es `206,61 €` y el IVA incluido es `43,39 €`.

### ¿Por qué es un error restar directamente el 21 % al precio final con IVA?
Porque el `21 %` se calculó sobre la base imponible original, no sobre el total con impuesto incluido. Si restas el `21 %` directamente a `250,00 €` obtienes `197,50 €` en lugar de los `206,61 €` reales, cometiendo un desfase contable de `9,11 €`.

### ¿Qué tipos de IVA rigen en España en 2026 tras el fin de las rebajas antiinflación?
En 2026 rigen los tres tramos ordinarios: tipo general del `21 %` (electrónica, ropa, servicios), tipo reducido del `10 %` (hostelería, transporte de viajeros, alimentación general) y tipo superreducido del `4 %` para alimentos básicos (pan, leche, huevos, frutas, verduras y legumbres), una vez expirada definitivamente la exención temporal del `0 %` a finales de 2024. En Canarias se aplica el IGIC general del `7 %`.

### ¿Cómo se calcula un ticket o factura con productos a distintos tipos de IVA?
Cada línea debe tributar por separado según su tramo (`21 %`, `10 %` o `4 %`) y sumarse por bloques fiscales. Un ticket de `255,00 €` con `180 €` al `21 %`, `45 €` al `10 %` y `30 €` al `4 %` desglosa `218,52 €` de base neta y `36,48 €` de IVA total (tipo medio efectivo del `16,70 %`).

### ¿Cómo afectan los descuentos comerciales y cupones al cálculo del impuesto?
Un descuento comercial previo en tienda reduce la base imponible antes de aplicar el impuesto, ahorrando tanto en precio como en cuota fiscal. En cambio, un vale o cheque regalo aplicado tras el cierre del ticket se descuenta sobre el total bruto sin reducir el impuesto devengado.

### ¿Cuál es la diferencia entre el Sales Tax de EE. UU. y el IVA europeo?
El Sales Tax estadounidense se cobra una sola vez en la venta final al consumidor y se añade al precio de etiqueta sumando tramos estatal y local (hasta `10,11 %` en Luisiana en 2026, o `0 %` en Oregón y Delaware). El IVA europeo se repercute en toda la cadena con derecho a deducción y suele mostrarse ya incluido en el PVP.

### ¿Cómo hallar el porcentaje de impuesto aplicado si solo conozco base y total pagado?
Resta la base neta al total pagado, divide el resultado entre la base neta y multiplica por `100`. Si una factura marca `100,00 €` de base y `121,00 €` de total, el tipo efectivo es exactamente el `21,000 %`.

### ¿Qué cambio relevante de IVA entró en vigor en Alemania en 2026?
Desde el `1` de enero de `2026`, Alemania redujo de forma permanente al `7 %` el *Umsatzsteuer* para toda la comida en restaurantes (tanto consumo en sala como para llevar), mientras que las bebidas mantienen el tipo general del `19 %`.
