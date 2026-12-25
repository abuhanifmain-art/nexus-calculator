---
title: "Calculadora de Punto de Equilibrio (Break-Even)"
metaTitle: "Calculadora Punto de Equilibrio 2026: Unidades"
description: "Calcula punto de equilibrio en unidades y ventas, margen de contribución, margen de seguridad, mezcla multi-producto, neto sin IVA (21 %) y equilibrio de caja."
metaDescription: "Calculadora de punto de equilibrio 2026: unidades, ventas, margen de contribución, seguridad, neto sin IVA (21 %), mezcla multi-SKU, sensibilidad y CSV."
metaKeywords: "calculadora punto de equilibrio 2026, punto muerto empresa, margen de contribucion, margen de seguridad, equilibrio multi producto, flujo de caja"
faqs:
  - question: "¿Qué es el margen de contribución y por qué determina el punto de equilibrio?"
    answer: "El margen de contribución unitario es el precio de venta neto (sin IVA) menos el coste variable total por unidad (producto, envío y comisiones porcentuales). Indica cuántos euros aporta cada venta para cubrir los costes fijos. Con un precio neto de 60,00 € y 30,00 € de coste variable total, cada unidad aporta 30,00 € (50,0 %), exigiendo 480 unidades para cubrir 14.400 € de costes fijos mensuales."
  - question: "¿Por qué hay que restar el IVA (21 %) antes de calcular el punto muerto?"
    answer: "El IVA recaudado en ventas pertenece a Hacienda, no a tu empresa. Si introduces el PVP con 21 % de IVA (72,60 €) como si fuera ingreso neto, inflas artificialmente el margen de contribución en 12,60 € por unidad y subestimas peligrosamente las ventas necesarias para no perder dinero."
  - question: "¿Qué ocurre si el precio neto es igual o inferior al coste variable unitario?"
    answer: "El punto de equilibrio es matemáticamente inalcanzable porque cada unidad vendida amplía las pérdidas operativas en lugar de absorber estructura fija. En esa situación conviene subir el precio neto, renegociar proveedores o retirar el producto antes de invertir en publicidad."
  - question: "¿Cómo se calcula el punto de equilibrio cuando vendo varios productos (multi-SKU)?"
    answer: "Se obtiene el ratio de margen de contribución ponderado multiplicando el ratio de cada SKU por su porcentaje de participación en las ventas totales y sumándolos. Al dividir los costes fijos entre ese ratio ponderado (53,75 % en nuestro ejemplo multi-producto) resulta una facturación de equilibrio compuesta de 26.790,70 €."
  - question: "¿Por qué un descuento del 10 % puede empeorar drásticamente la rentabilidad?"
    answer: "Un descuento recorta íntegramente el margen de contribución mientras los costes variables apenas cambian. En nuestro caso base al 50 % de margen (60 € neto, 27,60 € coste directo y 4 % comisión), rebajar el precio un 10 % obliga a vender un 23,76 % más de unidades solo para volver a cubrir los mismos costes fijos."
  - question: "¿En qué se diferencia el punto de equilibrio contable del equilibrio de caja?"
    answer: "El equilibrio contable (EBIT = 0) incluye amortizaciones que no suponen salida de efectivo, pero omite las cuotas de amortización del principal de préstamos y el CapEx de mantenimiento. El equilibrio de tesorería elimina las amortizaciones contables y suma principal + CapEx, exigiendo 520 unidades frente a 480 contables (+40 unidades) para no quemar caja."
  - question: "¿Qué indica el Grado de Apalancamiento Operativo (DOL)?"
    answer: "Mide cuánto se amplifica el beneficio operativo ante una variación porcentual de las ventas (Margen de Contribución Total dividido entre EBIT). Un apalancamiento de 4,00x a 640 unidades significa que crecer un 10 % en ventas dispara el EBIT un 40 %, pero caer un 10 % también recorta el beneficio un 40 %."
  - question: "¿Qué Margen de Seguridad es recomendable mantener en 2026?"
    answer: "El Margen de Seguridad mide cuánto pueden caer tus ventas actuales antes de entrar en pérdidas. En servicios recurrentes se recomienda al menos un 20 %–30 %, mientras que en comercio electrónico, hostelería o negocios estacionales conviene apuntar a un 25 %–40 %."
---

El **punto de equilibrio** (o **punto muerto**) señala el volumen exacto de unidades o facturación neta en el que los ingresos cubren la totalidad de costes fijos y variables (`EBIT = 0`). Antes de firmar un local, contratar personal o lanzar campañas de pago, el análisis **Coste-Volumen-Utilidad (CVU)** fija el suelo mínimo que protege la liquidez del negocio.

Esta **Calculadora de Punto de Equilibrio 2026** integra cuatro herramientas profesionales: **CVU de Producto Único** con extractor automático de IVA (`21 %`), **Mezcla Multi-Producto (Multi-SKU)**, **Matriz de Sensibilidad `5 × 5`** con alerta de trampa de descuentos, y **Equilibrio Contable vs. Equilibrio de Tesorería (Caja)**.

## Ecuaciones CVU, Mezcla Ponderada y Equilibrio de Caja

Para unos costes fijos mensuales `F`, un precio neto sin IVA `P_neto = PVP / (1 + IVA)`, un coste variable total unitario `V` (coste directo más comisiones `%`) y una mezcla multi-producto con pesos de venta `w_i`:

$$Q_{\text{PE}} = \frac{F}{P_{\text{neto}} - V}, \qquad V_{\text{PE}}^{\text{mix}} = \frac{F}{\sum_{i} w_i \cdot \frac{P_i - V_i}{P_i}}, \qquad Q_{\text{caja}} = \frac{F - \text{Amort} + \text{Principal} + \text{CapEx}}{P_{\text{neto}} - V}$$

Donde:
* **P_neto − V**: margen de contribución unitario (`MC`), imprescindiblemente positivo para alcanzar equilibrio.
* **w_i**: participación porcentual de cada línea de producto en la facturación neta.
* **Amort, Principal, CapEx**: ajuste de tesorería que resta amortizaciones contables sin salida de caja y añade cuotas de principal bancario e inversiones recurrentes.

## Ejemplo Práctico 2026: Comercio Online en España (`72,60 €` PVP con `21 %` IVA)

Analicemos una tienda online con **`14.400 €`** de costes fijos mensuales (almacén, sueldos con Seguridad Social, software y `1.500 €` de amortización contable), un PVP de **`72,60 €`** con `21 %` IVA (`12,60 €` de IVA -> **`60,00 €` netos**), **`27,60 €`** de coste variable directo y **`4,0 %`** de comisiones de pasarela (`2,40 €` -> **`30,00 €`** de coste variable total).

| Indicador CVU (2026) | Resultado Exacto | Interpretación Operativa |
| :--- | :--- | :--- |
| **Margen de Contribución (`MC`)** | **`30,00 €`** (`50,0 %` Ratio MC) | `60,00 € − (27,60 € + 2,40 €)` netos por unidad |
| **Punto de Equilibrio Contable** | **`480` unidades** / **`28.800 €`** | `14.400 € ÷ 30,00 €` (sin IVA) |
| **Meta de Beneficio (`7.200 €/mes`)** | **`720` unidades** / **`43.200 €`** | `(14.400 € + 7.200 €) ÷ 30,00 €` |
| **Desempeño Actual (`640` ud./mes)** | **`4.800 €` EBIT** (`25,0 %` Seguridad) | Las ventas pueden caer `160` unidades antes de perder dinero |
| **Apalancamiento Operativo (`DOL`)** | **`4,00×`** | Cada `+10 %` en ventas eleva el beneficio operativo un `+40 %` |
| **Trampa del Descuento (`-10 %`)** | **`+23,76 %` más unidades (`595` ud.)** | Un descuento del `10 %` exige `115` ventas adicionales solo para empatar |
| **Equilibrio de Caja (`+2.100 €` principal, `+600 €` CapEx)** | **`520` unidades** / **`31.200 €`** | Obligaciones de caja = `15.600 €` (`+40` unidades sobre el contable) |

Al incorporar un Pack Profesional de mayor margen (`120 €` neto, `42 €` variable, `30 %` del mix) junto al Producto Base (`55 %`) y un Complemento (`15 %`), el **ratio de margen ponderado** sube al **`53,75 %`**, reduciendo la facturación de equilibrio compuesta a **`26.790,70 €`**.

## Calculadoras Relacionadas de Empresa, Precios y Finanzas

Afina tus precios con la [Calculadora de Margen](/es/calculadoras/calculadora-de-margen), comprueba el desglose fiscal en la [Calculadora de IVA](/es/calculadoras/calculadora-iva) y la [Calculadora de Impuesto sobre Ventas](/es/calculadoras/calculadora-impuesto-ventas), y modela incentivos en la [Calculadora de Comisiones](/es/calculadoras/calculadora-de-comisiones).

Si necesitas financiar inventario o maquinaria, compara condiciones en la [Calculadora de Préstamos Comerciales](/es/calculadoras/calculadora-prestamos-comerciales), la [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos), la [Calculadora de Pagos](/es/calculadoras/calculadora-de-pagos), la [Calculadora de TAE](/es/calculadoras/calculadora-tae) y la [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes).

Evalúa la rentabilidad de tus proyectos mediante la [Calculadora de ROI](/es/calculadoras/calculadora-de-roi), la [Calculadora de TIR](/es/calculadoras/calculadora-tir), la [Calculadora de CAGR](/es/calculadoras/calculadora-de-cagr), la [Calculadora de Depreciación](/es/calculadoras/calculadora-depreciacion), la [Calculadora Financiera](/es/calculadoras/calculadora-financiera) y la [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto). Controla también nóminas, impuestos y patrimonio con la [Calculadora de Salario](/es/calculadoras/calculadora-de-salario), la [Calculadora de Salario por Hora a Anual](/es/calculadoras/calculadora-de-salario-por-hora-a-anual), la [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos), la [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion), la [Calculadora de Divisas](/es/calculadoras/calculadora-de-divisas), la [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones) y la [Calculadora de Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto).

## Preguntas Frecuentes

### ¿Qué es el margen de contribución y por qué determina el punto de equilibrio?
El margen de contribución unitario es el precio de venta neto (sin IVA) menos el coste variable total por unidad (producto, envío y comisiones porcentuales). Indica cuántos euros aporta cada venta para cubrir los costes fijos. Con un precio neto de `60,00 €` y `30,00 €` de coste variable total, cada unidad aporta `30,00 €` (`50,0 %`), exigiendo `480` unidades para cubrir `14.400 €` de costes fijos mensuales.

### ¿Por qué hay que restar el IVA (21 %) antes de calcular el punto muerto?
El IVA recaudado en ventas pertenece a Hacienda, no a tu empresa. Si introduces el PVP con `21 %` de IVA (`72,60 €`) como si fuera ingreso neto, inflas artificialmente el margen de contribución en `12,60 €` por unidad y subestimas peligrosamente las ventas necesarias para no perder dinero.

### ¿Qué ocurre si el precio neto es igual o inferior al coste variable unitario?
El punto de equilibrio es matemáticamente inalcanzable porque cada unidad vendida amplía las pérdidas operativas en lugar de absorber estructura fija. En esa situación conviene subir el precio neto, renegociar proveedores o retirar el producto antes de invertir en publicidad.

### ¿Cómo se calcula el punto de equilibrio cuando vendo varios productos (multi-SKU)?
Se obtiene el ratio de margen de contribución ponderado multiplicando el ratio de cada SKU por su porcentaje de participación en las ventas totales y sumándolos. Al dividir los costes fijos entre ese ratio ponderado (`53,75 %` en nuestro ejemplo multi-producto) resulta una facturación de equilibrio compuesta de `26.790,70 €`.

### ¿Por qué un descuento del 10 % puede empeorar drásticamente la rentabilidad?
Un descuento recorta íntegramente el margen de contribución mientras los costes variables apenas cambian. En nuestro caso base al `50 %` de margen (`60 €` neto, `27,60 €` coste directo y `4 %` comisión), rebajar el precio un `10 %` obliga a vender un `23,76 %` más de unidades solo para volver a cubrir los mismos costes fijos.

### ¿En qué se diferencia el punto de equilibrio contable del equilibrio de caja?
El equilibrio contable (`EBIT = 0`) incluye amortizaciones que no suponen salida de efectivo, pero omite las cuotas de amortización del principal de préstamos y el CapEx de mantenimiento. El equilibrio de tesorería elimina las amortizaciones contables y suma principal + CapEx, exigiendo `520` unidades frente a `480` contables (`+40` unidades) para no quemar caja.

### ¿Qué indica el Grado de Apalancamiento Operativo (DOL)?
Mide cuánto se amplifica el beneficio operativo ante una variación porcentual de las ventas (Margen de Contribución Total dividido entre `EBIT`). Un apalancamiento de `4,00×` a `640` unidades significa que crecer un `10 %` en ventas dispara el `EBIT` un `40 %`, pero caer un `10 %` también recorta el beneficio un `40 %`.

### ¿Qué Margen de Seguridad es recomendable mantener en 2026?
El Margen de Seguridad mide cuánto pueden caer tus ventas actuales antes de entrar en pérdidas. En servicios recurrentes se recomienda al menos un `20 %`–`30 %`, mientras que en comercio electrónico, hostelería o negocios estacionales conviene apuntar a un `25 %`–`40 %`.
