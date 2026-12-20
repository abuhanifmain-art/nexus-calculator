---
title: "Calculadora de Alquiler"
metaTitle: "Calculadora de Alquiler 2026 — ¿Cuánto Puedo Pagar?"
description: "Calcula cuánto alquiler puedes pagar sobre tu salario neto o bruto con la regla del 30 %, filtro 40× y 3× neto, límite por deudas DTI, fianza y presupuesto 50/30/20."
metaDescription: "Calculadora de alquiler 2026: analiza regla del 30 % neto, filtro 40× y 3× solvencia, gastos de suministros, fianza inicial, presupuesto 50/30/20 y subidas IPC."
metaKeywords: "calculadora de alquiler 2026, cuánto alquiler puedo pagar, regla del 30 por ciento neto, tasa de esfuerzo alquiler, presupuesto 50 30 20, fianza alquiler"
faqs:
  - question: "¿La regla del 30 % del alquiler se calcula sobre el salario bruto o sobre el salario neto?"
    answer: "El filtro clásico estadounidense (30 % bruto o 40× anual) usa salario bruto, pero en España y Latinoamérica los impuestos y cotizaciones reducen el líquido real entre un 18 % y un 35 %. Nuestra calculadora convierte automáticamente entre bruto y neto y aplica la regla del 30 % y el presupuesto 50/30/20 sobre tu ingreso neto disponible."
  - question: "¿Qué diferencia existe entre la regla 40× anual y la regla europea de 3 veces el salario neto?"
    answer: "La regla 40× anual bruto equivale matemáticamente al 30 % del sueldo bruto mensual (12 / 40 = 0,30). En cambio, las aseguradoras de impago en España suelen exigir que el alquiler total no supere un tercio (33,3 %) del salario neto mensual, un filtro mucho más realista tras el IRPF."
  - question: "¿Debe incluirse el gasto de suministros, comunidad y seguro dentro del presupuesto de alquiler?"
    answer: "Sí. Electricidad, gas, agua, fibra óptica, comunidad y seguro del hogar suman fácilmente entre 150 € y 250 € al mes sobre la renta anunciada. La calculadora separa renta base y gastos para que conozcas el desembolso habitacional completo y tu tasa de esfuerzo real."
  - question: "¿Cómo reducen las deudas activas (coche, préstamos o tarjetas) mi alquiler máximo?"
    answer: "Las entidades y asesores vigilan el endeudamiento total (DTI): la suma de alquiler total más cuotas mensuales de deuda no debería superar el 36 % del bruto ni el 40 % del neto. Nuestra tarjeta de Techo Seguro con Deudas descuenta automáticamente tus cuotas mensuales."
  - question: "¿Cuánto dinero en efectivo necesito ahorrado antes de firmar un contrato de alquiler?"
    answer: "Entre 3 y 4 mensualidades de renta base. Por ejemplo, en un piso de 850 €/mes con 200 € de gastos, 2 meses de fianza/garantía (1.700 €) y 600 € de mudanza, necesitarás 3.350 € líquidos antes de recibir las llaves."
  - question: "¿Cómo funciona el reparto si comparto piso con pareja o compañeros?"
    answer: "Selecciona 2, 3 o 4 ocupantes en el selector Ocupantes / Reparto para dividir al instante renta base, suministros, fianza inicial y coste acumulado a 5 años, manteniendo tu prueba de solvencia individual exacta."
  - question: "¿Cómo afecta la actualización anual del alquiler (IPC / IRAV) a mi presupuesto en 5 años?"
    answer: "Un gasto total de 1.050 €/mes que sube un 3 % anual alcanza los 1.181,78 €/mes en el Año 5 (66.895,11 € acumulados en cinco años). Revisa la pestaña Subida 5 Años y CSV para comprobar si tu margen salarial absorbe futuras revisiones."
  - question: "¿Cuándo conviene comparar seguir alquilando frente a comprar vivienda con hipoteca?"
    answer: "Si proyectas permanecer más de 5 a 7 años en la misma ciudad y ya cuentas con el 20 %–30 % ahorrado para entrada y gastos de compraventa, contrasta ambos escenarios en nuestra Calculadora de Alquilar vs. Comprar."
---

Elegir vivienda guiándose únicamente por el salario bruto conduce con frecuencia a **sobrecarga habitacional**: cumples el filtro mínimo de la agencia, pero tras pagar IRPF, suministros y cuotas mensuales de préstamos te quedas sin capacidad de ahorro.

Esta **Calculadora de Alquiler 2026** convierte entre **sueldo bruto y neto real**, compara **cinco umbrales de asequibilidad simultáneos**, resta **suministros y deudas mensuales (DTI)**, evalúa cualquier piso anunciado frente a los filtros **40× bruto y 3× neto (seguro de impago)**, muestra un **gráfico circular 50/30/20 sobre neto**, calcula la **liquidez inicial de entrada (fianza + mudanza)** y proyecta **subidas anuales por IPC/IRAV** con descarga CSV.

## Fórmulas de asequibilidad neta, DTI y presupuesto 50/30/20

A partir del ingreso bruto mensual $I_b$, retención fiscal efectiva $\tau$, sueldo neto $I_n = I_b(1 - \tau)$, cuotas de deuda $D$ y suministros/comunidad $S$:

```text
Alquiler Recomendado (30 % Neto):  R_30n  = 0,30 × I_n       Renta Base = R_30n - S
Filtro Seguro Impago (3× Neto):    R_3x   = I_n / 3 ≈ 0,3333 × I_n
Techo 40× Anual / 30 % Bruto:      R_40x  = (12 × I_b) / 40 = 0,30 × I_b
Techo Seguro con Deudas (DTI):     R_dti  = min(0,36 × I_b - D,  0,40 × I_n - D)
Presupuesto 50/30/20 (sobre neto): Necesidades 50 % | Deseos 30 % | Ahorro 20 %
```

Para afinar primero tu sueldo líquido tras retenciones, utiliza nuestra [Calculadora de Salario](/es/calculadoras/calculadora-de-salario), [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos) y [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto).

## Ejemplo verificado paso a paso: 42.000 € brutos/año (2.730 € netos/mes)

Supongamos un salario bruto anual de **42.000 €** (`3.500 €/mes` brutos), retención combinada del **22 %** (`2.730,00 €/mes` líquidos), sin deudas activas, **200 €/mes** de suministros y comunidad, y un piso anunciado por **850 €/mes** de renta base (`2` meses de fianza/garantía, `600 €` de mudanza, subida anual del `3 %`):

1. **Umbrales de asequibilidad:**
   - **Recomendado (`30 %` Neto):** **`819 €` totales/mes** (`619 €` renta base + `200 €` suministros).
   - **Límite Seguro de Impago (`3×` Neto / `33,3 %`):** **`910,00 €` totales/mes** (`710 €` renta base).
   - **Filtro `40×` Bruto (`30 %` Bruto):** **`1.050 €`/mes**.
2. **Test de esfuerzo del piso de 850 € + 200 € suministros (`1.050 €` totales):**
   - Absorbe el **`38,46 %`** de tu ingreso neto (superando tanto el `30 %` neto como el `3×` neto). Conviene negociar renta, compartir gastos o ajustar el bloque de ocio.
3. **Presupuesto 50/30/20 real sobre 2.730 € netos:**
   - **Necesidades (`50 %`):** `1.365 €` · **Deseos (`30 %`):** `819 €` · **Ahorro (`20 %`):** `546 €/mes`.
4. **Liquidez inicial y coste a 5 años (`3 %` IPC):**
   - **Efectivo antes de firmar:** `1.050 €` primer mes + `1.700 €` fianza (`2×`) + `600 €` mudanza = **`3.350 €`**.
   - **Proyección a 5 años:** En el Año 5 el gasto mensual sube a **`1.181,78 €/mes`** (**`66.895,11 €`** acumulados).

## Tabla orientativa por ingresos brutos y netos (`22 %` retención)

| Ingreso Anual Bruto | Mensual Neto (`-22 %`) | Ideal 30 % Neto | Límite 3× Neto | Techo 40× Bruto | Necesidades (50 %) | Ahorro (20 %) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **24.000 €** | 1.560 € | **468 €** | 520 € | 600 € | 780 € | 312 € |
| **36.000 €** | 2.340 € | **702 €** | 780 € | 900 € | 1.170 € | 468 € |
| **42.000 €** | 2.730 € | **819 €** | 910 € | 1.050 € | 1.365 € | 546 € |
| **60.000 €** | 3.900 € | **1.170 €** | 1.300 € | 1.500 € | 1.950 € | 780 € |
| **84.000 €** | 5.460 € | **1.638 €** | 1.820 € | 2.100 € | 2.730 € | 1.092 € |

## Cuatro claves prácticas antes de firmar tu contrato

- **Separa renta anunciada y gasto total real:** Nunca evalúes un piso sin sumar luz, gas, agua, fibra y seguro del hogar.
- **Controla tus cuotas financieras previas:** Verifica tu ratio completo con nuestra [Calculadora de Ratio Deuda-Ingreso](/es/calculadoras/calculadora-ratio-deuda-ingreso).
- **Rentabiliza tu colchón de fianza y emergencia:** Mantén tu reserva inicial en liquidez remunerada calculada con nuestra [Calculadora de Cuenta de Alto Rendimiento (HYSA)](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento).
- **Evalúa comprar vs. alquilar a medio plazo:** Compara tu proyección a 5 años con la [Calculadora de Alquilar vs. Comprar](/es/calculadoras/calculadora-alquilar-vs-comprar) y la [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas).

## Calculadoras financieras relacionadas

- **Vivienda e Hipotecas:** [Calculadora Alquilar vs. Comprar](/es/calculadoras/calculadora-alquilar-vs-comprar) · [Calculadora de Asequibilidad de Vivienda](/es/calculadoras/calculadora-asequibilidad-vivienda) · [Calculadora de Hipotecas](/es/calculadoras/calculadora-de-hipotecas) · [Calculadora de Pago Inicial](/es/calculadoras/calculadora-pago-inicial) · [Calculadora de Amortización](/es/calculadoras/calculadora-de-amortizacion)
- **Salario, Impuestos y Presupuesto:** [Calculadora de Presupuesto](/es/calculadoras/calculadora-presupuesto) · [Calculadora de Salario](/es/calculadoras/calculadora-de-salario) · [Calculadora de Salario Quincenal](/es/calculadoras/calculadora-de-salario-quincenal) · [Calculadora de Salario por Hora](/es/calculadoras/calculadora-de-salario-por-hora-a-anual) · [Calculadora de Impuestos](/es/calculadoras/calculadora-de-impuestos)
- **Deudas y Financiación:** [Calculadora Ratio Deuda-Ingreso](/es/calculadoras/calculadora-ratio-deuda-ingreso) · [Calculadora de Consolidación de Deuda](/es/calculadoras/calculadora-de-consolidacion-de-deuda) · [Pago Mínimo de Tarjeta](/es/calculadoras/calculadora-de-pago-minimo-de-tarjeta-de-credito) · [Calculadora Préstamo de Auto](/es/calculadoras/calculadora-prestamo-auto) · [Préstamos Estudiantiles](/es/calculadoras/calculadora-prestamos-estudiantiles)
- **Ahorro e Inversión:** [Cuenta de Alto Rendimiento (HYSA)](/es/calculadoras/calculadora-de-cuenta-de-ahorros-de-alto-rendimiento) · [Calculadora de Ahorros](/es/calculadoras/calculadora-de-ahorros) · [Calculadora de Interés](/es/calculadoras/calculadora-de-interes) · [Calculadora de Inflación](/es/calculadoras/calculadora-de-inflacion) · [Calculadora de Inversiones](/es/calculadoras/calculadora-de-inversiones)
