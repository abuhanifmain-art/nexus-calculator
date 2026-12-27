---
title: "Calculadora de Depreciación y Amortización — 2026"
metaTitle: "Calculadora Depreciación 2026: Lineal, LIS y VNC"
description: "Calcula la depreciación 2026: método lineal, doble decreciente con cambio óptimo, SYD, tablas AEAT LIS Art. 12, Pyme 2x, VAN escudo fiscal y CSV."
metaDescription: "Calcula la depreciación 2026: método lineal, doble decreciente con cambio óptimo, SYD, tablas AEAT LIS Art. 12, Pyme 2x, VAN escudo fiscal y CSV."
metaKeywords: "calculadora depreciacion 2026, amortizacion lineal degresiva, tablas amortizacion aeat lis, amortizacion acelerada pyme 2x, valor neto contable vnc"
lastUpdated: "2026-12-25"
faqs:
  - question: "¿Cuál es la fórmula exacta de depreciación lineal, decreciente y VAN del escudo fiscal?"
    answer: "El método lineal reparte (Coste menos Valor Residual) entre la Vida Útil. El doble saldo decreciente aplica (2 / Vida Útil) sobre el valor neto contable inicial y cambia automáticamente a lineal cuando la cuota lineal restante es superior, asegurando amortizar el 100%. El VAN del escudo fiscal descuenta cada año (Cuota por Tipo IS) al WACC."
  - question: "¿Cuáles son los coeficientes máximos oficiales de las tablas LIS Art. 12 en España 2026?"
    answer: "Las tablas oficiales de la Agencia Tributaria (Art. 12 Ley del Impuesto sobre Sociedades) fijan un 25% anual para equipos informáticos (4 años), 16% para vehículos (6,25 años), 12% para maquinaria general (8,33 años), 10% para mobiliario (10 años) y 2% para edificios (50 años)."
  - question: "¿Cómo funciona la amortización acelerada 2x para Pymes en España (Art. 103 LIS)?"
    answer: "Las Empresas de Reducida Dimensión (cifra de negocios inferior a 10 millones €) pueden multiplicar por 2 el coeficiente lineal máximo oficial en elementos nuevos del inmovilizado material. En una máquina de 50.000 € a 8 años (12,5% lineal), la deducción del Año 1 sube de 6.250 € a 12.500 € (3.125 € de ahorro fiscal al 25% IS)."
  - question: "¿Por qué el método decreciente necesita un cambio óptimo a lineal?"
    answer: "Aplicar un porcentaje fijo sobre un valor residual cada vez menor matemáticamente nunca llega a cero ni al valor residual exacto. Nuestro motor detecta el año exacto de cambio a lineal (Año 5 en un bien de 8 años al 200% DDB) para amortizar el 100% sin saltos contables."
  - question: "¿Cómo aumenta el VAN del escudo fiscal al acelerar la amortización?"
    answer: "Aunque el gasto deducible acumulado sea idéntico (50.000 €), deducirlo antes adelanta caja en el Impuesto sobre Sociedades. Al 25% IS y 6% de descuento sobre 50.000 € a 8 años, el VAN del escudo fiscal sube de 9.703 € (lineal) a 10.268 € (200% DDB) y 10.360 € (SYD)."
  - question: "¿Cómo se prorratea la depreciación si compro un activo a mitad de año?"
    answer: "Al elegir el mes de adquisición (del 1 al 12), el Año 1 prorratea exactamente por (13 menos mes de compra) / 12 y traslada los meses restantes al Año N+1 para que el 100% de la base amortizable quede deducida."
  - question: "¿Cuándo conviene aplicar el método de Unidades de Producción?"
    answer: "Es ideal cuando el desgaste depende del uso físico y no del calendario: flotas comerciales por kilómetros, prensas industriales por piezas o maquinaria pesada por horas de trabajo."
  - question: "¿Qué diferencia hay entre amortización contable y amortización fiscal?"
    answer: "La amortización contable refleja la depreciación económica real según el Plan General Contable (PGC), mientras que la fiscal sigue los límites del Impuesto sobre Sociedades (LIS). Cuando la fiscal es superior (como en el incentivo Pyme 2x), surge un pasivo por impuesto diferido que ahorra tesorería hoy."
---

## Cómo funciona la Calculadora de Depreciación 2026

La **amortización contable y fiscal** distribuye el coste de maquinaria, vehículos, equipos informáticos o inmuebles a lo largo de su vida útil, generando un **escudo fiscal** que reduce directamente el Impuesto sobre Sociedades (IS) o el IRPF de autónomos.

Esta **Calculadora de Depreciación 2026** integra prorrateo exacto por mes de compra, **cambio óptimo automático a lineal** en métodos decrecientes (eliminando residuos sin amortizar), cálculo del **VAN del escudo fiscal**, **Tablas Oficiales AEAT (LIS Art. 12)**, incentivo **Pyme `2×` (Art. 103 LIS)** y exportación CSV.

### Fórmula Lineal, Doble Decreciente con Cambio Óptimo y VAN Fiscal

Para un coste de adquisición `C`, valor residual `S`, vida útil `L`, tipo impositivo `tau` y tasa de descuento `k` (WACC):

$$D_{\text{SL}} = \frac{C - S}{L}, \qquad D_{\text{DDB},t} = \max\!\left(\frac{2}{L}\,VNC_{t-1},\;\frac{VNC_{t-1} - S}{L - t + 1}\right), \qquad \text{VAN}_{\text{escudo}} = \sum_{t=1}^{N} \frac{\tau\,D_t}{(1 + k)^t}$$

Integra el ahorro fiscal en tus decisiones de inversión con nuestra [Calculadora TIR](/es/calculadoras/calculadora-tir), [Calculadora de Valor Presente](/es/calculadoras/calculadora-valor-presente) y [Préstamos Comerciales](/es/calculadoras/calculadora-prestamos-comerciales).

---

## Caso Práctico España 2026 (Maquinaria de `50.000 €`, Vida Útil 8 Años)

En nuestro **perfil base España 2026** —maquinaria de `50.000 €` sin valor residual, `8` años de vida útil (`12,50%` lineal), compra en enero, `25%` Impuesto sobre Sociedades y `6,0%` tasa de descuento— así se comparan los cuatro métodos:

| Método de Depreciación | Cuota Año 1 | Escudo Fiscal Año 1 | Primeros 3 Años | VAN Escudo Fiscal (`6%`) | Cambio a Lineal |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Lineal (LIS Art. 12 — `12,5%`)** | `6.250 €` | `1.563 €` | `18.750 €` | `9.703 €` | Ninguno |
| **Doble Decreciente (`200%` DDB)** | **`12.500 €`** | **`3.125 €`** | `28.906 €` | `10.268 €` | **Año `5`** |
| **Suma de Dígitos (SYD)** | `11.111 €` | `2.778 €` | **`29.167 €`** | **`10.360 €`** | Ninguno |
| **Pyme Acelerada `2×` (Art. 103 LIS)** | **`12.500 €`** | **`3.125 €`** | **`37.500 €`** | **`10.824 €`** | *(4 Años)* |

Acelerar la deducción fiscal mediante el incentivo **Pyme `2×`** duplica la cuota del Año 1 (`6.250 € → 12.500 €`) y eleva el valor actual neto del escudo fiscal en **`+1.121 €`** de liquidez pura! Compara comprar frente a arrendamiento en nuestra [Calculadora de Arrendamiento (Leasing)](/es/calculadoras/calculadora-de-arrendamiento) y [Punto de Equilibrio](/es/calculadoras/calculadora-de-punto-de-equilibrio).

---

## Tablas Oficiales de Amortización AEAT (LIS Art. 12) en 2026

- **Equipos para procesos de información:** coeficiente máximo `25%` (`4` años; hasta `50%` en Pyme `2×`).
- **Elementos de transporte (vehículos):** coeficiente máximo `16%` (`6,25` años).
- **Maquinaria e instalaciones:** coeficiente máximo `12%` (`8,33` años).
- **Mobiliario y enseres:** coeficiente máximo `10%` (`10` años).
- **Edificios comerciales e industriales:** `2%` a `3%` (`33–50` años sobre el valor de construcción, excluido el suelo). Complementa la fiscalidad con la [Calculadora de IVA](/es/calculadoras/calculadora-iva) y la [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos).

---

## Calculadoras Relacionadas de Empresa, Fiscalidad y Activos

- **Finanzas Corporativas:** [Préstamos Comerciales](/es/calculadoras/calculadora-prestamos-comerciales), [Punto de Equilibrio](/es/calculadoras/calculadora-de-punto-de-equilibrio), [Calculadora de Margen](/es/calculadoras/calculadora-de-margen), [Calculadora TIR](/es/calculadoras/calculadora-tir), [Calculadora Financiera](/es/calculadoras/calculadora-financiera)
- **Impuestos:** [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos), [Calculadora de IVA](/es/calculadoras/calculadora-iva), [Impuesto sobre Ventas](/es/calculadoras/calculadora-impuesto-ventas)
- **Valor Temporal y Capital:** [Valor Presente](/es/calculadoras/calculadora-valor-presente), [Valor Futuro](/es/calculadoras/calculadora-valor-futuro), [Interés Compuesto](/es/calculadoras/calculadora-interes-compuesto), [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones), [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion), [Patrimonio Neto](/es/calculadoras/calculadora-de-patrimonio-neto)
- **Vehículos, Leasing e Inmuebles:** [Calculadora de Arrendamiento](/es/calculadoras/calculadora-de-arrendamiento), [Préstamo Auto](/es/calculadoras/calculadora-prestamo-auto), [Auto Usado](/es/calculadoras/calculadora-de-prestamos-de-autos-usados), [Bienes Raíces](/es/calculadoras/calculadora-bienes-raices), [Propiedad en Alquiler](/es/calculadoras/calculadora-propiedad-alquiler), [Cap Rate](/es/calculadoras/calculadora-de-cap-rate), [Amortización Préstamos](/es/calculadoras/calculadora-de-amortizacion), [Calculadora de Préstamos](/es/calculadoras/calculadora-de-prestamos)

---

## Preguntas Frecuentes

### ¿Cuál es la fórmula exacta de depreciación lineal, decreciente y VAN del escudo fiscal?
El método lineal reparte `(Coste - Valor Residual) / Vida Útil`. El doble saldo decreciente aplica `(2 / Vida Útil)` sobre el valor neto contable inicial y cambia automáticamente a lineal cuando la cuota lineal restante es superior, asegurando amortizar el `100%`. El VAN del escudo fiscal descuenta cada año `(Cuota × Tipo IS)` al WACC.

### ¿Cuáles son los coeficientes máximos oficiales de las tablas LIS Art. 12 en España 2026?
Las tablas oficiales de la Agencia Tributaria (Art. 12 LIS) fijan un `25%` anual para equipos informáticos (`4` años), `16%` para vehículos (`6,25` años), `12%` para maquinaria general (`8,33` años), `10%` para mobiliario (`10` años) y `2%` para edificios (`50` años).

### ¿Cómo funciona la amortización acelerada 2x para Pymes en España (Art. 103 LIS)?
Las Empresas de Reducida Dimensión (cifra de negocios inferior a `10 millones €`) pueden multiplicar por `2` el coeficiente lineal máximo oficial en elementos nuevos del inmovilizado material. En una máquina de `50.000 €` a `8` años (`12,5%` lineal), la deducción del Año 1 sube de `6.250 €` a **`12.500 €`** (`3.125 €` de ahorro fiscal al `25%` IS).

### ¿Por qué el método decreciente necesita un cambio óptimo a lineal?
Aplicar un porcentaje fijo sobre un valor residual cada vez menor matemáticamente nunca llega a cero ni al valor residual exacto. Nuestro motor detecta el año exacto de cambio a lineal (**Año `5`** en un bien de 8 años al `200%` DDB) para amortizar el `100%` sin saltos contables.

### ¿Cómo aumenta el VAN del escudo fiscal al acelerar la amortización?
Aunque el gasto deducible acumulado sea idéntico (`50.000 €`), deducirlo antes adelanta caja en el Impuesto sobre Sociedades. Al `25%` IS y `6%` de descuento sobre `50.000 €` a `8` años, el VAN del escudo fiscal sube de `9.703 €` (lineal) a **`10.268 €`** (`200%` DDB) y **`10.360 €`** (SYD).

### ¿Cómo se prorratea la depreciación si compro un activo a mitad de año?
Al elegir el mes de adquisición (`1` a `12`), el Año 1 prorratea exactamente por `(13 - mes de compra) / 12` y traslada los meses restantes al Año `N+1` para que el `100%` de la base amortizable quede deducida.

### ¿Cuándo conviene aplicar el método de Unidades de Producción?
Es ideal cuando el desgaste depende del uso físico y no del calendario: flotas comerciales por kilómetros, prensas industriales por piezas o maquinaria pesada por horas de trabajo.

### ¿Qué diferencia hay entre amortización contable y amortización fiscal?
La amortización contable refleja la depreciación económica real según el Plan General Contable (PGC), mientras que la fiscal sigue los límites del Impuesto sobre Sociedades (LIS). Cuando la fiscal es superior (como en el incentivo Pyme `2×`), surge un pasivo por impuesto diferido que ahorra tesorería hoy.
