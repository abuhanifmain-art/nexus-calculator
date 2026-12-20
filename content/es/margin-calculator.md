---
title: "Calculadora de Margen"
metaTitle: "Calculadora de Margen 2026 — Bruto, Neto y IVA"
description: "Calcula margen bruto, markup, PVP con IVA, erosión por descuentos, margen neto por unidad y ROAS de equilibrio."
metaDescription: "Calculadora de margen 2026: calcula margen bruto, markup, PVP con IVA, erosión por descuento, margen neto, ROAS de equilibrio y tabla de precios CSV."
metaKeywords: "calculadora de margen 2026, margen bruto vs markup, calcular pvp con iva, margen neto ecommerce, roas equilibrio, multiplicador de precios"
faqs:
  - question: "¿Cuál es la diferencia exacta entre Margen Bruto y Margen sobre Coste (Markup)?"
    answer: "El margen bruto mide el beneficio sobre el precio neto de venta sin IVA: (Precio neto − Coste) ÷ Precio neto. El markup o margen sobre coste mide el beneficio sobre el coste de compra: (Precio neto − Coste) ÷ Coste. Con un coste de 60 € y precio neto de 100 €, ganas 40 €: tu margen bruto es del 40,00 % y tu markup es del 66,67 %."
  - question: "¿El IVA del 21 % se incluye en el cálculo del margen comercial?"
    answer: "No. El IVA es un impuesto neutro que recaudas para Hacienda y no constituye ingreso propio. El margen comercial siempre se calcula sobre la base imponible sin IVA: Precio neto = PVP con IVA ÷ (1 + IVA). Por ejemplo, un artículo con coste de 45 € y PVP de 121 € (21 % IVA) tiene una base neta de 100 €, 21 € de IVA, 55 € de beneficio bruto y un 55,00 % de margen."
  - question: "¿Cómo convierto directamente un porcentaje de Markup a Margen Bruto?"
    answer: "Aplica las identidades exactas Margen = Markup ÷ (1 + Markup) y Markup = Margen ÷ (1 − Margen). Un markup del 100 % (factor ×2,00 o precio Keystone) equivale siempre a un 50,00 % de margen bruto, mientras que un markup del 50 % genera solo un 33,33 % de margen."
  - question: "¿Cuánto reduce mi beneficio un descuento del 10 % o del 20 % en rebajas?"
    answer: "Todo descuento sale íntegramente del beneficio porque el coste de proveedor no cambia. Sobre un producto de 100 € con coste de 60 € (40 % margen), rebajar un 10 % recorta el beneficio de 40 € a 30 € (−25 %) y obliga a vender un +33,3 % más de unidades para igualar ganancia. Un 20 % de descuento divide el beneficio a la mitad y exige vender el doble (+100 %)."
  - question: "¿Qué diferencia hay entre margen bruto, margen de contribución y margen neto?"
    answer: "El margen bruto solo descuenta el coste del producto (COGS). El margen de contribución resta además costes variables por pedido como comisiones de pago/marketplace, envío, embalaje y publicidad (CAC). El margen neto operativo descuenta por último los gastos fijos mensuales (alquiler, nóminas, software)."
  - question: "¿Cómo se calculan el CPA máximo y el ROAS de equilibrio en eCommerce?"
    answer: "Calcula primero la contribución antes de publicidad por unidad (Precio neto − COGS − Comisiones − Envío). Ese importe es tu CPA máximo permitido. Dividir el precio neto entre esa contribución da el ROAS de equilibrio: si vendes a 50 € con 28 € de contribución previa, tu CPA máximo es 28,00 € y tu ROAS de equilibrio es 1,79×."
  - question: "¿Qué margen bruto se considera saludable por sector en 2026?"
    answer: "Depende del volumen y estructura de costes: alimentación y distribución mayorista operan entre el 15 % y 25 %; comercio minorista tradicional apunta al 45 %–55 %; tiendas online DTC necesitan habitualmente un 60 %–75 % para absorber envío y publicidad; y el software SaaS alcanza el 75 %–88 %."
  - question: "¿Cómo uso el multiplicador de precios para fijar tarifas en tienda?"
    answer: "El multiplicador equivale a 1 ÷ (1 − Margen). Si buscas un 65 % de margen bruto sobre unas tazas con coste de 6,00 €, el multiplicador es 2,86× (185,71 % de markup), lo que fija un precio neto de 17,14 € (11,14 € de beneficio bruto) antes de añadir el IVA."
---

Fijar precios correctamente decide la supervivencia de cualquier comercio, tienda online o empresa de servicios. Sin embargo, los errores más frecuentes al escandallar precios —confundir **margen bruto** con **markup**, calcular márgenes sobre el **PVP con IVA** o lanzar descuentos del 20 % sin medir el volumen extra necesario— erosionan silenciosamente la caja cada mes.

Esta **Calculadora de Margen 2026** reúne tres motores profesionales en una sola pantalla:

1. **Margen Bruto, Markup y PVP con IVA (3 vías):** Resuelve a partir de **Coste + Precio**, **Coste + Margen %** o **Coste + Markup %**, separa automáticamente el **IVA (`21 %`, `10 %`, `0 %` o personalizado)** de la base imponible y muestra la **tabla de erosión por descuentos (`5 %–25 %`)**.
2. **Margen Neto y Unit Economics (eCommerce / SaaS):** Integra COGS, comisiones de pasarela o marketplace, envío, publicidad (`CAC`) y gastos fijos mensuales para obtener **margen de contribución**, **margen neto**, **punto de equilibrio**, **CPA máximo** y **ROAS de equilibrio** con descarga CSV.
3. **Conversor Margen ↔ Markup y Escala de Precios:** Convierte al instante entre margen %, markup % y multiplicador, y exporta una tarifa completa del `15 %` al `80 %` con precio neto y PVP con IVA.

---

## 1. Fórmulas Exactas: Margen Bruto, Markup y Base sin IVA

Si $C$ es el coste unitario sin IVA y $R$ es el precio neto de venta (base imponible sin IVA):

$$\text{Beneficio Bruto} = R - C, \qquad \text{Margen Bruto} = \frac{R - C}{R} \times 100, \qquad \text{Markup} = \frac{R - C}{C} \times 100$$

$$R = \frac{C}{1 - m} = C \cdot (1 + u), \qquad u = \frac{m}{1 - m}, \qquad m = \frac{u}{1 + u}, \qquad \text{PVP}_{\text{IVA}} = R \cdot (1 + \text{IVA})$$

### Ejemplo Real con IVA del 21 % en España

Supón un artículo con coste mayorista de **`45,00 €` sin IVA** que vendes en tienda a un **PVP de `121,00 €` (IVA del 21 % incluido)**:

* **Precio neto (base imponible sin IVA):** `121,00 ÷ 1,21` = **`100,00 €`** (`21,00 €` de IVA repercutido).
* **Beneficio bruto real:** `100,00 − 45,00` = **`55,00 €`**.
* **Margen bruto real:** `55,00 ÷ 100,00` = **`55,00 %`**.
* **Markup (margen sobre coste):** `55,00 ÷ 45,00` = **`122,22 %`** (multiplicador **`2,22×`**).

Si hubieras dividido equivocadamente entre el PVP de `121 €`, habrías sobreestimado tu margen real. Para desglosar cuotas fiscales exactas en España y Europa, utiliza también nuestra [Calculadora de IVA](/es/calculadoras/calculadora-iva) y la [Calculadora de Impuesto sobre Ventas](/es/calculadoras/calculadora-impuesto-ventas).

---

## 2. Erosión del Margen en Rebajas y Promociones

Cada euro descontado se resta íntegro de tu beneficio bruto. En un producto de **`100,00 €` netos** con coste de **`60,00 €`** (`40,0 %` margen, `40,00 €` beneficio):

| Descuento | Precio Rebajado | Nuevo Beneficio | Nuevo Margen | Caída de Beneficio | Ventas Extra Necesarias |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **Sin descuento** | 100,00 € | 40,00 € | 40,0 % | — | Base |
| **-5 %** | 95,00 € | 35,00 € | 36,8 % | -12,5 % | **+14,3 % unidades** |
| **-10 %** | 90,00 € | 30,00 € | 33,3 % | -25,0 % | **+33,3 % unidades** |
| **-15 %** | 85,00 € | 25,00 € | 29,4 % | -37,5 % | **+60,0 % unidades** |
| **-20 %** | 80,00 € | 20,00 € | 25,0 % | -50,0 % | **+100,0 % (el doble)** |
| **-25 %** | 75,00 € | 15,00 € | 20,0 % | -62,5 % | **+166,7 % unidades** |

Comprueba precios rebajados antes de activar campañas en la [Calculadora de Descuentos](/es/calculadoras/calculadora-descuento) y valida tu volumen mínimo en la [Calculadora de Punto de Equilibrio](/es/calculadoras/calculadora-de-punto-de-equilibrio).

---

## 3. Unit Economics y Margen Neto en eCommerce

Veamos una tienda online que vende **500 unidades/mes a `50,00 €` netos**:

* **Coste de producto (`14,00 €`):** Beneficio bruto = **`36,00 €/ud.`** (**`72,00 %` margen bruto**).
* **Comisión pasarela (`2,9 %` = `1,45 €`) + Envío/embalaje (`6,55 €`):** Contribución antes de anuncios = **`28,00 €/ud.`** → **CPA máximo `28,00 €`** y **ROAS de equilibrio `1,79×`**.
* **Publicidad (`12,00 €/ud.`):** Margen de contribución neto = **`16,00 €/ud.`** (**`32,00 %`**), es decir `8.000 €/mes`.
* **Gastos fijos mensuales (`3.500 €`):** **Punto de equilibrio = `219` unidades** (`10.950 €` de ingresos) y **beneficio neto mensual = `4.500,00 €`** (**`18,00 %` margen neto**).

---

## 4. Tabla Rápida de Equivalencia Margen ↔ Markup

| Margen Bruto % | Markup Equivalente % | Multiplicador | Ejemplo (Coste `25,00 €` → Neto) |
| :--- | ---: | ---: | ---: |
| **20,0 %** | 25,00 % | 1,25× | 31,25 € |
| **30,0 %** | 42,86 % | 1,43× | 35,71 € |
| **40,0 %** | 66,67 % | 1,67× | 41,67 € |
| **50,0 % (Keystone)** | 100,00 % | 2,00× | 50,00 € |
| **60,0 %** | 150,00 % | 2,50× | 62,50 € |
| **65,0 %** | 185,71 % | 2,86× | 71,43 € |
| **75,0 %** | 300,00 % | 4,00× | 100,00 € |
| **80,0 % (SaaS)** | 400,00 % | 5,00× | 125,00 € |

---

## Calculadoras Financieras y Empresariales Relacionadas

- **Precios, Impuestos y Ventas:** [Calculadora de IVA](/es/calculadoras/calculadora-iva) · [Impuesto sobre Ventas](/es/calculadoras/calculadora-impuesto-ventas) · [Calculadora de Descuentos](/es/calculadoras/calculadora-descuento) · [Calculadora de Porcentajes](/es/calculadoras/calculadora-de-porcentajes) · [Punto de Equilibrio](/es/calculadoras/calculadora-de-punto-de-equilibrio) · [Calculadora de Comisiones](/es/calculadoras/calculadora-de-comisiones) · [Conversor de Divisas](/es/calculadoras/calculadora-de-divisas)
- **Finanzas Corporativas y Rentabilidad:** [Préstamos Comerciales](/es/calculadoras/calculadora-prestamos-comerciales) · [Calculadora de ROI](/es/calculadoras/calculadora-de-roi) · [Calculadora TIR](/es/calculadoras/calculadora-tir) · [Calculadora CAGR](/es/calculadoras/calculadora-de-cagr) · [Calculadora de Depreciación](/es/calculadoras/calculadora-depreciacion) · [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto) · [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion)
- **Nóminas, Tasas y Crecimiento:** [Impuesto sobre la Renta](/es/calculadoras/calculadora-de-impuestos) · [Calculadora de Salario](/es/calculadoras/calculadora-de-salario) · [Salario por Hora a Anual](/es/calculadoras/calculadora-de-salario-por-hora-a-anual) · [Salario Quincenal](/es/calculadoras/calculadora-de-salario-quincenal) · [Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes) · [Calculadora de Interés](/es/calculadoras/calculadora-de-interes) · [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones) · [Valor Futuro](/es/calculadoras/calculadora-valor-futuro)
