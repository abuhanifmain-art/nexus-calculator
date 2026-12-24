---
title: "Calculadora de Cap Rate (Tasa de Capitalización)"
metaTitle: "Calculadora Cap Rate 2026 — NOI y Rentabilidad"
description: "Calculadora de Cap Rate 2026: calcula NOI, gastos operativos, Cap Rate todo incluido, MRB, valoración inversa, DSCR, Cash-on-Cash y tabla CSV."
metaDescription: "Calculadora de Cap Rate 2026: calcula NOI, gastos operativos, Cap Rate todo incluido, MRB, valoración inversa, DSCR, Cash-on-Cash y tabla CSV."
faqs:
  - question: "¿Qué nivel de Cap Rate se considera bueno en inversiones inmobiliarias en 2026?"
    answer: "Depende de la clase de activo, la ubicación y el coste de la financiación. En zonas prime y edificios residenciales Clase A, la tasa de capitalización suele oscilar entre el 3,75 % y el 5,00 %; en barrios consolidados Clase B entre el 5,25 % y el 6,75 %; y en activos Clase C, locales secundarios o inmuebles con reforma se exige del 7,00 % al 9,00 % o más."
  - question: "¿Por qué se excluyen las cuotas hipotecarias del Ingreso Operativo Neto (NOI)?"
    answer: "Porque el Cap Rate mide el rendimiento intrínseco del inmueble sin apalancamiento, como si se pagara íntegramente al contado. Al excluir intereses y amortización de deuda, dos inversores con hipotecas distintas obtienen exactamente el mismo NOI para valorar la misma propiedad de forma objetiva."
  - question: "¿Qué diferencia hay entre el Cap Rate nominal y el Cap Rate todo incluido?"
    answer: "El Cap Rate nominal divide el NOI únicamente entre el precio escriturado de compra. El Cap Rate todo incluido suma los gastos de adquisición (ITP o IVA, notaría, registro y adecuación inicial, que en España y Latinoamérica suelen representar entre el 6 % y el 12 %), evitando inflar artificialmente la rentabilidad real del primer año."
  - question: "¿Qué significa tener apalancamiento positivo frente a apalancamiento negativo?"
    answer: "Debe comparar el Cap Rate del inmueble con la constante de deuda anual de la hipoteca (servicio anual de deuda dividido entre el importe financiado). Si el Cap Rate supera a la constante de deuda, el apalancamiento es positivo y eleva el Cash-on-Cash; si es inferior, el apalancamiento es negativo y comprime la liquidez mensual."
  - question: "¿Qué DSCR (Ratio de Cobertura del Servicio de la Deuda) exigen los bancos?"
    answer: "Para financiación inmobiliaria comercial o de inversión, las entidades suelen exigir un DSCR (NOI dividido entre la cuota hipotecaria anual) igual o superior a 1,20x–1,25x en residencial estabilizado y de 1,25x–1,35x en terciario, asegurando un colchón operativo del 20 % al 35 % frente a imprevistos."
  - question: "¿Cuándo conviene usar el Multiplicador de Renta Bruta (MRB) frente al Cap Rate?"
    answer: "El MRB (Precio de compra dividido entre Renta Bruta Anual) sirve como filtro rápido para descartar anuncios caros cuando aún no conoce el IBI, la comunidad o los seguros. Sin embargo, la decisión definitiva siempre requiere el Cap Rate basado en NOI."
  - question: "¿Deben incluirse las grandes reformas (CapEx) dentro de los gastos operativos?"
    answer: "No. Las reparaciones recurrentes pertenecen a los gastos operativos (OpEx), mientras que las inversiones estructurales (cubierta, fachada, ascensor o rehabilitación integral) son CapEx que van por debajo del NOI o se suman al coste total de adquisición, aunque los analistas prudentes reservan un fondo anual de reposición."
  - question: "¿Cuánto valor inmobiliario genera cada 1.000 € de NOI adicional?"
    answer: "Dado que el Valor equivale a NOI dividido entre Cap Rate, en un mercado que capitaliza al 5,75 % cada incremento permanente de 1.000 € en el NOI añade aproximadamente 17.391 € al valor estimado del activo (y 16.000 € en un mercado al 6,25 %)."
---

La **tasa de capitalización (Cap Rate)** mide la rentabilidad operativa anual sin apalancamiento de un inmueble en alquiler: el porcentaje de retorno neto que produce la propiedad suponiendo una compra 100 % al contado. Inversores patrimoniales, fondos y tasadores utilizan el Cap Rate para eliminar el efecto de la hipoteca y comparar activos distintos bajo el mismo rasero de **Ingreso Operativo Neto (NOI / ION)**.

Nuestra **Calculadora de Cap Rate 2026** integra tres módulos profesionales en un mismo panel: el **Modo 1** obtiene Cap Rate nominal, Cap Rate todo incluido (sumando ITP, notaría y gastos de cierre), ratio de gastos operativos desglosados, Multiplicador de Renta Bruta (MRB) y tabla de sensibilidad de ±100 puntos básicos; el **Modo 2** calcula la **Valoración Inversa (Precio Máximo de Oferta)** y el multiplicador de valor por cada incremento de NOI; y el **Modo 3** analiza **Apalancamiento, Constante de Deuda, DSCR, Cash-on-Cash** y **Ocupación de Equilibrio** con exportación en formato CSV.

## Fórmulas clave y reglas contables del NOI

La valoración inmobiliaria por capitalización de rentas y la solvencia bancaria frente a deuda se conectan mediante tres ecuaciones directas:

$$\text{Cap Rate} = \frac{\text{NOI}}{\text{Precio de Compra}} \times 100 \qquad\Big|\qquad V_{\max} = \frac{\text{NOI}}{\text{Cap Rate Objetivo}} \qquad\Big|\qquad \text{DSCR} = \frac{\text{NOI}}{\text{Servicio Anual de Deuda}}$$

Para mantener la máxima precisión contable, depure cada partida en orden estricto:

- **Renta Bruta Potencial (GPR):** suma anual de los alquileres contractuales al `100 %` de ocupación.
- **Renta Bruta Efectiva (EGI):** renta potencial menos una provisión realista de vacancia y morosidad (`3 % a 8 %`), más ingresos accesorios como plazas de garaje o trasteros.
- **Gastos Operativos (OpEx):** costes recurrentes no repercutidos al inquilino — IBI o impuesto predial, cuotas ordinarias de comunidad, seguros de hogar e impago, gestión o administración (`5 % a 8 %`) y mantenimiento corriente.
- **Exclusiones obligatorias del NOI:** nunca reste cuotas ni intereses de hipoteca, amortización contable o depreciación fiscal (puede modelarla en nuestra [Calculadora de Depreciación](/es/calculadoras/calculadora-depreciacion)), IRPF/Impuesto de Sociedades ni reformas estructurales puntuales (CapEx).
- **Multiplicador de Renta Bruta (MRB):** `Precio de Compra ÷ Renta Bruta Potencial Anual`, equivalente a los años de alquiler bruto necesarios para igualar el precio.

## Ejemplo práctico paso a paso en euros

Suponga que evalúa la compra de una vivienda de dos dormitorios en alquiler residencial estable cuyo coste total de adquisición —incluyendo precio escriturado, ITP, notaría y registro— asciende a `320.000 €`, con un alquiler de `1.950 €/mes`.

### Modo 1: Cascada de ingresos, NOI y Cap Rate

1. **Renta Bruta Potencial (GPR):** `1.950 € × 12 = 23.400,00 €` anuales.
2. **Vacancia estimada (`5 %`):** `23.400 € × 0,05 = 1.170,00 €` → **Renta Bruta Efectiva (EGI) = `22.230,00 €`**.
3. **Gastos Operativos desglosados (OpEx):** IBI (`680 €`) + comunidad ordinaria (`1.080 €`) + seguros de hogar e impago (`720 €`) + gestión (`750 €`) + mantenimiento corriente (`600 €`) = **`3.830,00 €`** (`17,23 %` sobre la EGI).
4. **Ingreso Operativo Neto (NOI):** `22.230,00 € − 3.830,00 € =` **`18.400,00 €`** al año (`1.533,33 €/mes`).
5. **Cap Rate (Tasa de Capitalización):** `18.400 ÷ 320.000 =` **`5,75 %`**.
6. **Multiplicador de Renta Bruta (MRB):** `320.000 ÷ 23.400 =` **`13,68x`**.

### Modo 2: Valoración inversa y sensibilidad (±100 pb)

Manteniendo constante el NOI de `18.400 €`, pequeños cambios en la tasa exigida por el mercado transforman el valor objetivo del inmueble:

| Escenario de Mercado | Cap Rate (%) | Valoración Estimada | Diferencia frente a Base |
| :--- | :---: | :---: | :---: |
| Compresión fuerte (`−100 pb`) | `4,75 %` | `387.368 €` | `+67.368 €` |
| Compresión moderada (`−50 pb`) | `5,25 %` | `350.476 €` | `+30.476 €` |
| **Escenario Base de Compra** | **`5,75 %`** | **`320.000 €`** | **`0 €`** |
| Expansión moderada (`+50 pb`) | `6,25 %` | `294.400 €` | `−25.600 €` |
| Expansión exigente (`+100 pb`) | `6,75 %` | `272.593 €` | `−47.407 €` |

Si su estrategia exige una entrada mínima del `6,50 %`, el **Precio Máximo de Oferta** desciende a **`283.076,92 €`** (`−36.923 €` de margen de negociación). A la inversa, a un Cap Rate de mercado del `5,75 %`, cada `+1.000 €` permanentes de mejora en el NOI crean **`+17.391 €`** de valor patrimonial.

### Modo 3: Financiación, DSCR y Cash-on-Cash

Si financia el `70 %` LTV (`224.000 €`) con una hipoteca al `3,20 %` TIN a `25` años (verifique el cuadro mensual completo en nuestra [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas) o la [Calculadora de Amortización de Hipoteca](/es/calculadoras/calculadora-amortizacion-hipoteca)):

- **Servicio Anual de Deuda:** `13.028,17 €/año` (`1.085,68 €/mes`) → **Constante de Deuda = `5,82 %`**.
- **Margen de Apalancamiento:** `5,75 % Cap Rate − 5,82 % Constante = −0,07 %` (prácticamente neutro).
- **Flujo de Caja Anual Antes de Impuestos:** `18.400,00 € − 13.028,17 € =` **`5.371,83 €`**.
- **Capital Propio Invertido (`30 %`):** `96.000,00 €` → **Rentabilidad Cash-on-Cash = `5,60 %`**.
- **Ratio DSCR:** `18.400,00 ÷ 13.028,17 =` **`1,41x`** (holgadamente por encima del mínimo bancario de `1,25x`).
- **Ocupación de Equilibrio:** `(3.830 € + 13.028,17 €) ÷ 23.400 € =` **`72,0 %`** (soporta hasta un `28 %` de vacancia antes de entrar en flujo negativo).

## Referencias de Cap Rate por tipología en 2026

| Clase de Activo Inmobiliario | Rango Habitual Cap Rate | Ratio OpEx (% EGI) | Perfil de Riesgo y Liquidez |
| :--- | :---: | :---: | :--- |
| Residencial Prime (Clase A) | `3,75 % – 5,00 %` | `15 % – 24 %` | Máxima liquidez, vacancia mínima |
| Residencial Consolidado (Clase B) | `5,25 % – 6,75 %` | `18 % – 28 %` | Equilibrio entre flujo de caja y revalorización |
| Activos Secundarios / Valor Añadido (C) | `7,00 % – 9,00 %` | `25 % – 38 %` | Mayor rotación y necesidad de gestión |
| Locales Comerciales Consolidados | `5,75 % – 7,50 %` | `12 % – 25 %` | Dependiente de solvencia del inquilino |
| Naves Logísticas e Industriales | `5,50 % – 7,00 %` | `10 % – 18 %` | Contratos largos con gastos repercutidos |

## Errores frecuentes al evaluar operaciones por Cap Rate

1. **Ignorar los gastos de compra en el denominador:** Comprar en mercados con `8 % a 10 %` de impuestos de transmisión sin activar el cálculo todo incluido puede sobrestimar la rentabilidad real en más de medio punto porcentual.
2. **Confundir rentabilidad bruta con NOI:** Restar únicamente el IBI y olvidar comunidad, seguros, vacancia y pequeñas reparaciones produce rentabilidades irreales.
3. **Evaluar una reforma plurianual solo con Cap Rate:** El Cap Rate es una foto fija anual. Cuando una operación incluye obra inicial, revalorización y venta a 5 o 10 años, compleméntela siempre con la [Calculadora de TIR](/es/calculadoras/calculadora-tir) y la [Calculadora de Propiedad en Alquiler](/es/calculadoras/calculadora-propiedad-alquiler).

## Calculadoras inmobiliarias y financieras relacionadas

Complete su análisis patrimonial con nuestro ecosistema de herramientas especializadas:

- **Inversión Inmobiliaria y Rentabilidad:** [Calculadora de Propiedad en Alquiler](/es/calculadoras/calculadora-propiedad-alquiler), [Calculadora de Bienes Raíces](/es/calculadoras/calculadora-bienes-raices), [Calculadora de ROI](/es/calculadoras/calculadora-de-roi), [Calculadora de TIR](/es/calculadoras/calculadora-tir), [Calculadora de Alquiler](/es/calculadoras/calculadora-de-alquiler) y [Calculadora Alquilar vs. Comprar](/es/calculadoras/calculadora-alquilar-vs-comprar).
- **Hipotecas y Financiación:** [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas), [Calculadora de Amortización de Hipoteca](/es/calculadoras/calculadora-amortizacion-hipoteca), [Hipoteca a 30 Años](/es/calculadoras/calculadora-de-hipoteca-a-30-anos), [Hipoteca a 15 Años](/es/calculadoras/calculadora-de-hipoteca-a-15-anos), [Hipotecas Jumbo](/es/calculadoras/calculadora-de-hipotecas-jumbo), [Préstamo FHA](/es/calculadoras/calculadora-prestamo-fha), [Hipotecas VA](/es/calculadoras/calculadora-de-hipotecas-va) y [Calculadora HELOC](/es/calculadoras/calculadora-heloc).
- **Capital Inicial, TVM y Márgenes:** [Calculadora de Pago Inicial](/es/calculadoras/calculadora-pago-inicial), [Calculadora de Asequibilidad de Vivienda](/es/calculadoras/calculadora-asequibilidad-vivienda), [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), [Calculadora Financiera](/es/calculadoras/calculadora-financiera), [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion), [Calculadora de Tasa de Interés](/es/calculadoras/calculadora-tasa-de-interes), [Calculadora de Margen](/es/calculadoras/calculadora-de-margen) y [Calculadora de Depreciación](/es/calculadoras/calculadora-depreciacion).
